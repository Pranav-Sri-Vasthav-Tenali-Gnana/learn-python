import { lesson } from '../mk.js';

export default {
/* == cancellation-timeouts == */
'cancellation-timeouts': lesson({
  min: 32,
  learn: ["Say what `task.cancel()` does, and when the task notices it","Clean up on cancelling without swallowing it","Set time limits with `asyncio.timeout`, nested and with a deadline","Explain `cancelling()` and `uncancel()` in two sentences","Protect a step with `shield` and know its limits","Shut a service down cleanly"],
  met: ["Input", "Operation", "Result"],
  boxes: [["user","User","user","presses “Cancel”"],["task","Export task","bolt","reads, writes, waits"],["limit","Time limit","clock","asyncio.timeout"],["clean","Cleanup","shield","finally, async with"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The cancel button", h: "How do you stop work that has begun?", 
      p: ["A shop offers an export: all orders of a year as a file. It takes half a minute. The page shows a progress bar and a button “Cancel”. What should happen when the user presses it? The export should stop soon, the half-written file should disappear, the database connection should go back into the pool, and nobody should see an error message, since nothing went wrong. Four wishes, and each one needs a little thought.",
          "The same task has other enemies. The user closes the browser. The whole request may take at most twenty seconds. The server gets a new version and has to shut down. In asyncio all these cases use one mechanism: somebody cancels the task. A time limit is nothing but a cancel with a clock, and a TaskGroup stops its children in the same way. If you understand this one mechanism, you understand all of them."],
      c: ["key","Button, time limit, group, shutdown: they all cancel a task."], on: ["user"], o: {"mem":{"l":"The cancel button","c":["an export runs, 30 s","“Cancel”","stop, tidy up, no error message"],"hl":[2]}},
      f: [["user","mem","good","“Cancel”"]], note: "task.cancel()", m: ["an export runs, 30 s","“Cancel”","stop, tidy up, no error message"] },
    { tag: "THEORY", n: "A polite request", h: "What does `cancel()` really do?", 
      p: ["`task.cancel()` does not stop anything. It makes a note: when this task gets its next turn, throw a `CancelledError` into it. The call returns at once with True, and the task is still running at that moment. In the next round of the event loop the exception appears inside the coroutine, at exactly the `await` where it was waiting, as if that line had raised it. From there it travels upwards like any other exception.",
          "So the task has the chance to tidy up, and it also has the chance to refuse. That is why cancelling is a request and not an order. `CancelledError` is derived from `BaseException` since 3.8, not from `Exception`, so a normal `except Exception` lets it pass. You may give a reason with `task.cancel(\"user\")`, which arrives as the argument of the exception. If the task has already ended, `cancel()` returns False and does nothing."],
      c: ["key","`cancel()` throws a CancelledError into the task, at the `await` where it is waiting."], on: ["task"], o: {"mem":{"l":"A polite request","c":["task.cancel()","next round of the loop","CancelledError at the await"],"hl":[2]}},
      f: [["task","mem","good","next round of the loop"]], note: "task.cancel(\"user\")   # returns True, at once", m: ["task.cancel()","next round of the loop","CancelledError at the await"] },
    { tag: "THEORY", n: "Where it lands", h: "At which lines can it hit you?", 
      p: ["The error can only appear at an `await` that really waits, because only there the task gives control back to the loop. Between two such points your code cannot be interrupted. This is a great advantage over threads: `count += 1; save_locally(count)` cannot be torn apart. It is also a limit. A loop that calculates for ten seconds without any `await` cannot be cancelled during this time, and neither can `time.sleep(10)`.",
          "A long calculation can offer the chance itself with `await asyncio.sleep(0)` every few thousand steps. One case surprises many: if you cancel a task before it has had its first turn, its code never begins, not even the `try`. The cleanup in `finally` does not run either, since nothing has been opened yet. So open files and connections inside the task that will close them, not before you start it."],
      c: ["key","Only a waiting `await` can be hit. Everything between two of them is safe."], on: ["task"], o: {"mem":{"l":"Where it lands","c":["await read()","a calculation","await write()"],"hl":[2]}},
      f: [["task","mem","good","a calculation"]], note: "await asyncio.sleep(0)   # a chance to be cancelled", m: ["await read()","a calculation","await write()"] },
    { tag: "PROBLEM", n: "The swallowed request", h: "Why does the export run on?", 
      p: ["The export reads page after page, and somebody made it robust: `while True: try: ... except: log(\"retry\")`. The user presses “Cancel”, the CancelledError comes up at the `await`, the bare `except` catches it, writes “retry” and begins again. The button seems to be broken. With a time limit it is worse: the limit runs out, the task goes on, and the caller waits for a block that never ends. At shutdown the server hangs.",
          "The rule is short. Do not catch CancelledError at all, or catch it, tidy up, and raise it again with a plain `raise`. A bare `except:` and `except BaseException:` are the usual culprits. Since 3.8 `except Exception` is harmless in this respect. Also look at `return` inside a `finally`: it swallows any exception, and since 3.14 Python prints a SyntaxWarning for it. Libraries that retry on every error deserve a look into their source."],
      c: ["warn","Whoever catches CancelledError and does not raise it again breaks buttons, limits and groups."], bad: ["task"], o: {"mem":{"l":"The swallowed request","c":["CancelledError comes up","a bare except catches it","“retry”, for ever"],"hl":[2]}},
      f: [["task","mem","bad","a bare except catches it"]], note: "except asyncio.CancelledError: ...; raise", m: ["CancelledError comes up","a bare except catches it","“retry”, for ever"] },
    { tag: "CONCEPT", n: "Tidying up", h: "Who deletes the half-written file?", 
      p: ["Cancelling is an exception, so the usual tools work. `finally` runs, `async with` closes the connection, a transaction is rolled back. You need nothing special for it. In the export the temporary file is deleted in a `finally`, or better: the file is written under another name and renamed only at the very end. Then a half-finished file never has the right name, whatever happens, even if somebody pulls the plug.",
          "You may use `await` in a `finally`, for example to say goodbye to the server. It works normally, because the request to cancel is used up when the error has been thrown. But this await can take long, and a second `cancel()` can hit it, and then the cleanup is itself interrupted. So keep the cleanup short and give it its own limit: `async with asyncio.timeout(2): await conn.close()`. If it does not succeed in time, give up the connection."],
      c: ["key","`finally` and `async with` do the work. Keep it short, and set a limit for it."], on: ["clean"], o: {"mem":{"l":"Tidying up","c":["CancelledError","finally: delete, close","then it travels on"],"hl":[2]}},
      f: [["clean","mem","good","finally: delete, close"]], note: "finally: await conn.close()", m: ["CancelledError","finally: delete, close","then it travels on"] },
    { tag: "SOLUTION", n: "A time limit", h: "How do you say “at most twenty seconds”?", v: "Python 3.11", 
      p: ["`async with asyncio.timeout(20):` puts a clock on a block. If the time runs out, the block cancels its own task, the CancelledError travels up through your code and runs the cleanup, and at the edge of the block it is turned into a `TimeoutError`. So inside you see a CancelledError, outside a TimeoutError. Therefore the `try` belongs around the `async with`, not into it. This is the most common mistake with this tool.",
          "The older `asyncio.wait_for(coro, 20)` does the same for a single awaitable, and since 3.12 it uses `timeout` inside. The block is more flexible: several calls share one limit. `asyncio.TimeoutError` is the built-in `TimeoutError` since 3.11. With `async with asyncio.timeout(20) as t` you can ask `t.expired()` afterwards. Remember that the limit is only as good as the task inside: if it blocks or swallows the error, it lasts longer."],
      c: ["key","Inside the block a CancelledError, outside a TimeoutError. So the `try` goes around it."], on: ["limit"], o: {"mem":{"l":"A time limit","c":["20 seconds are over","cancel inside","TimeoutError outside"],"hl":[2]}},
      f: [["limit","mem","good","cancel inside"]], note: "async with asyncio.timeout(20):", m: ["20 seconds are over","cancel inside","TimeoutError outside"] },
    { tag: "THEORY", n: "Whose cancel was it?", h: "How does the limit know that it was itself?", v: "Python 3.11", 
      p: ["Imagine that the time limit runs out and the user presses “Cancel” in the same moment. The block sees a CancelledError at its edge. May it turn it into a TimeoutError? If the user cancelled, then no: the request of the user would be lost, and the export would go on with the next part. For this every task counts: `task.cancelling()` says how many requests to cancel are open. Each `cancel()` adds one.",
          "The block remembers the count at the start. When its clock runs out, it calls `cancel()` once, and at the edge it takes this one back with `task.uncancel()`. If the count is now the same as at the start, the cancel was its own, and it raises TimeoutError. If more are open, somebody else wants to stop the task too, and the CancelledError travels on. TaskGroup works in the same way. In your own code you hardly ever need `uncancel`; whoever builds such a block does."],
      c: ["key","Each `cancel()` counts up. A block takes back only its own and lets the others pass."], on: ["limit"], o: {"mem":{"l":"Whose cancel was it?","c":["cancelling() = 2","uncancel() → 1","one is left: CancelledError travels on"],"hl":[2]}},
      f: [["limit","mem","good","uncancel() → 1"]], note: "if task.uncancel() <= before: raise TimeoutError", m: ["cancelling() = 2","uncancel() → 1","one is left: CancelledError travels on"] },
    { tag: "CONCEPT", n: "Limits inside limits", h: "How do you share out twenty seconds?", 
      p: ["The export makes three calls, and the whole may take twenty seconds. If each call has a limit of its own of ten, it can last thirty. So put one block around everything, and smaller ones inside for the single calls. Whichever runs out first wins. If it is the inner one, you get a TimeoutError in the middle and can try again. If it is the outer one, the error passes through the inner block as a CancelledError and comes out only at the outer edge.",
          "For several functions a deadline is handier than a duration. `asyncio.timeout_at(when)` takes a point on the clock of the loop, `loop.time() + 20`. You pass `when` down, and nobody has to subtract. A limit can also be moved: `t.reschedule(when)` gives more time as long as data still arrives, `asyncio.timeout(None)` begins without a limit. This is how you say “at most five seconds of silence” instead of “at most five seconds”."],
      c: ["key","One limit around everything, smaller ones inside. The earliest wins."], on: ["limit"], o: {"mem":{"l":"Limits inside limits","c":["20 s for all, 5 s for each","the inner one runs out","try again, within the 20 s"],"hl":[2]}},
      f: [["limit","mem","good","the inner one runs out"]], note: "async with asyncio.timeout_at(deadline):", m: ["20 s for all, 5 s for each","the inner one runs out","try again, within the 20 s"],
      table: [["You want","Write"],["a block with a limit","async with asyncio.timeout(5)"],["one single call","await asyncio.wait_for(f(), 5)"],["a common deadline","asyncio.timeout_at(loop.time() + 20)"],["5 s without any data","t.reschedule(loop.time() + 5) at each packet"]] },
    { tag: "CONCEPT", n: "A shield", h: "What if one step must not be cut off?", 
      p: ["The payment has been sent, the answer is on its way, and now the user leaves. If you cancel here, you do not know whether money was booked. `await asyncio.shield(pay())` puts a shield in front of the inner task. If the outer task is cancelled, the `await` ends with a CancelledError as always, but the inner task goes on. So the shield does not protect the outer code, only the work behind it.",
          "And who waits for this inner task now? Nobody, unless you care. Keep it in a variable, and in the `except CancelledError` you wait for it once more, store the result, and then raise. Or give it to the group of the application, which lives longer than the request. The shield does not help against the end of the program: when the loop closes, `asyncio.run` cancels everything that is left. For money, idempotent requests and a stored state are safer than any shield."],
      c: ["warn","`shield` protects the inner task, not the code that waits for it."], on: ["clean"], o: {"mem":{"l":"A shield","c":["user leaves during pay()","the outer await is cancelled","pay() runs on"],"hl":[2]}},
      f: [["clean","mem","good","the outer await is cancelled"]], note: "await asyncio.shield(payment)", m: ["user leaves during pay()","the outer await is cancelled","pay() runs on"] },
    { tag: "PROBLEM", n: "Work that hears nothing", h: "Why does a thread run on?", 
      p: ["A part of the export uses an old library that blocks, so it runs with `await asyncio.to_thread(render, data)`. After twenty seconds the limit runs out. The `await` ends, your code goes on, everything looks right. But the thread goes on rendering, since Python cannot stop a thread from outside. A hundred such requests, and all the threads of the default pool are busy with work for which nobody waits any more.",
          "So the limit must reach into the function itself. Many blocking calls have their own parameter: a timeout for the connection, for the query, for the lock. Set it a little lower than the one outside. For loops of your own pass a `threading.Event` and ask it in each round. If neither is possible, take a process: that one can be ended by force. The same holds for a query in the database. If the client only stops listening, the server goes on counting."],
      c: ["warn","Cancelling ends the waiting, not the thread behind it."], bad: ["task"], o: {"mem":{"l":"Work that hears nothing","c":["timeout around to_thread","the await ends","the thread works on"],"hl":[2]}},
      f: [["task","mem","bad","the await ends"]], note: "await asyncio.to_thread(render, data)", m: ["timeout around to_thread","the await ends","the thread works on"] },
    { tag: "CASE", n: "Stop and wait", h: "What comes after `cancel()`?", 
      p: ["The code behind the button calls `task.cancel()` and then deletes the folder of the export. Sometimes this fails, because the task is still writing. `cancel()` is only a note, remember. You have to wait until the task has really ended: `await task`. This raises the CancelledError in your own code, so people wrap it in `contextlib.suppress(asyncio.CancelledError)`. It works, but there is a trap: if you yourself are cancelled at this moment, that request is swallowed too.",
          "Cleaner is `await asyncio.wait([task])`. It waits until the task has ended, whatever the reason, and does not raise its error. Afterwards you ask `task.cancelled()` and `task.exception()`. With a time limit, `asyncio.wait([task], timeout=5)` comes back even if the task refuses, and you can write a warning into the log. Or avoid the question: in a TaskGroup the waiting is built in."],
      c: ["key","First `cancel()`, then wait for the end, then touch its things."], on: ["task"], o: {"mem":{"l":"Stop and wait","c":["task.cancel()","await asyncio.wait([task])","now the folder is free"],"hl":[2]}},
      f: [["task","mem","good","await asyncio.wait([task])"]], note: "task.cancel(); await asyncio.wait([task])", m: ["task.cancel()","await asyncio.wait([task])","now the folder is free"] },
    { tag: "INTERVIEW", n: "The server goes home", h: "How do you shut a service down?", 
      p: ["A new version is rolled out, and the old process gets the signal SIGTERM. It should take no new requests, finish those that are nearly done, stop the others after a while, and close its connections. With asyncio you install a handler: `loop.add_signal_handler(SIGTERM, stop.set)`, where `stop` is an Event for which the main coroutine waits. Then it closes the port, waits for the running tasks with `asyncio.wait(tasks, timeout=20)`, and cancels what is left.",
          "For Ctrl+C there is help since 3.11: `asyncio.run` cancels the main task instead of throwing a KeyboardInterrupt into the middle of any line, so your `finally` blocks run. In the interview name the order: no new work, let the old work finish, a limit, cancel, wait, close the connections. And the numbers must match: if Kubernetes kills the process after thirty seconds, your own limit has to be shorter."],
      c: ["key","No new work → let it finish → limit → cancel → wait → close."], on: ["clean"], o: {"mem":{"l":"The server goes home","c":["SIGTERM","20 s to finish","cancel the rest, close, exit"],"hl":[2]}},
      f: [["clean","mem","good","20 s to finish"]], note: "loop.add_signal_handler(signal.SIGTERM, stop.set)", m: ["SIGTERM","20 s to finish","cancel the rest, close, exit"] },
    { tag: "RECAP", n: "The button works", h: "What do you keep in mind?", 
      p: ["The export now has one block with a limit of twenty seconds, smaller limits for each call, and a temporary file that is renamed at the end. When the user presses “Cancel”, the task gets a CancelledError at its next `await`, the `finally` deletes the file, the connection goes back into the pool, and the page says “cancelled”. No line of the export mentions CancelledError, and that is a good sign.",
          "When you review such code, search for `except:` and `except BaseException` in coroutines, for `create_task` after a shield, for limits around `to_thread`, and for a `cancel()` after which nobody waits. Test it too: start the task, let it run to its `await`, cancel it, and check that nothing is left behind. Such a test takes three lines, and most programs do not have it."],
      c: ["key","Let CancelledError pass, tidy up in `finally`, and wait after `cancel()`."], on: ["user"], o: {"mem":{"l":"The button works","c":["“Cancel”","finally deletes the file","the page says “cancelled”"],"hl":[2]}},
      f: [["user","mem","good","finally deletes the file"]], note: "async with asyncio.timeout(20): await export()", m: ["“Cancel”","finally deletes the file","the page says “cancelled”"],
      table: [["You see","Danger","Better"],["except: in a loop","cancel is swallowed","except Exception"],["try inside the timeout block","TimeoutError is not caught","try around it"],["cancel() and go on","the task is still at work","await asyncio.wait([task])"],["shield(pay()) without a variable","nobody waits for it","keep the task"],["timeout around to_thread","the thread works on","a timeout inside as well"]] },
  ],
  code: { title: 'PYTHON', name: "cancel_button.py", src: `import asyncio

files = set()

async def export(robust=False):
    files.add("orders.tmp")
    try:
        for page in range(1, 4):
            try:
                await asyncio.sleep(0.02)          # read one page
                print("page", page)
            except BaseException as e:             # far too much!
                if not robust:
                    raise
                print("swallowed:", type(e).__name__)
        return "done"
    finally:
        files.discard("orders.tmp")                # runs in every case

async def press_cancel(robust):
    task = asyncio.create_task(export(robust))
    await asyncio.sleep(0.03)                      # during page 2
    print("cancel() says", task.cancel("user"), "- done?", task.done())
    await asyncio.wait([task])                     # waits, raises nothing
    print("cancelled:", task.cancelled(), "files:", files)

await press_cancel(robust=False)
print("---")
await press_cancel(robust=True)`, out: `page 1
cancel() says True - done? False
cancelled: True files: set()
---
page 1
cancel() says True - done? False
swallowed: CancelledError
page 3
cancelled: False files: set()
` },
  codes: [{ title: 'PYTHON', name: "time_limits.py", src: `import asyncio

async def call(name, seconds):
    try:
        await asyncio.sleep(seconds)
        return name
    except asyncio.CancelledError:
        print(f"  {name}: CancelledError inside")
        raise

async def nested(inner, outer):
    try:
        async with asyncio.timeout(outer):
            try:
                async with asyncio.timeout(inner):
                    await call("query", 0.5)
            except TimeoutError:
                print("  inner limit, second try")
                return await call("cache", 0.01)
    except TimeoutError:
        return "outer limit: give up"

print(await nested(inner=0.02, outer=0.3))
print(await nested(inner=0.3, outer=0.02))

async def pay(book):
    await asyncio.sleep(0.05)
    book.append("paid")

async def checkout(book):
    payment = asyncio.create_task(pay(book))
    try:
        await asyncio.shield(payment)
    except asyncio.CancelledError:
        await payment                              # wait for it all the same
        raise

book = []
request = asyncio.create_task(checkout(book))
await asyncio.sleep(0.01)
request.cancel()
await asyncio.wait([request])
print("request cancelled:", request.cancelled(), "book:", book)`, out: `  query: CancelledError inside
  inner limit, second try
cache
  query: CancelledError inside
outer limit: give up
request cancelled: True book: ['paid']
` }, { title: 'PYTHON', name: "whose_cancel.py", src: `import asyncio

async def work(limit):
    me = asyncio.current_task()
    try:
        async with asyncio.timeout(limit):
            try:
                await asyncio.sleep(1)
            except asyncio.CancelledError:
                print("open requests:", me.cancelling())
                raise
    except TimeoutError:
        print("it was the clock, still open:", me.cancelling())

async def main():
    await work(0.02)                               # the clock runs out

    task = asyncio.create_task(work(5))            # somebody else cancels
    await asyncio.sleep(0.02)
    task.cancel()
    await asyncio.wait([task])
    print("it was somebody else:", task.cancelled())

    async with asyncio.timeout(0.4) as t:          # 0.4 s without data
        for _ in range(4):
            await asyncio.sleep(0.15)
            t.reschedule(asyncio.get_running_loop().time() + 0.4)
    print("0.6 s of work, expired:", t.expired())

await main()`, out: `open requests: 1
it was the clock, still open: 0
open requests: 1
it was somebody else: True
0.6 s of work, expired: False
` }],
  quiz: [["Where does the CancelledError appear after `task.cancel()`?",["At the line that called `cancel()`","At the `await` where the task is waiting","At any line of the task"],1,"The loop throws it into the coroutine when it gets its next turn. Code between two awaits is never hit."],["`async with asyncio.timeout(5):` runs out. Where do you catch the TimeoutError?",["Inside the block","Around the block","In the event loop"],1,"Inside there is a CancelledError. It becomes a TimeoutError at the edge of the block."],["What does `await asyncio.shield(pay())` do when the outer task is cancelled?",["Nothing is cancelled","The await is cancelled, but pay() goes on","Both are cancelled"],1,"The shield protects the inner task only. Somebody still has to wait for it."]],
  cheat: ["`task.cancel()` → CancelledError at the next waiting `await`; returns at once. Then `await asyncio.wait([task])`.","Tidy up in `finally` / `async with`; if you catch CancelledError, end with `raise`. Never a bare `except:`.","`async with asyncio.timeout(5):` (3.11) → inside CancelledError, outside `TimeoutError`: the `try` goes around it.","`asyncio.timeout_at(loop.time() + 20)` for a common deadline · `t.reschedule(...)` · `t.expired()`.","`asyncio.wait_for(f(), 5)` for a single call.","`shield(t)`: the outer await is cancelled, `t` goes on. Keep `t` and wait for it.","`to_thread` cannot be cancelled: the thread runs on. Set a limit inside as well.","Shutdown: no new work → `asyncio.wait(tasks, timeout=20)` → cancel → wait → close."],
}),
/* == end cancellation-timeouts == */
/* == structured-concurrency == */
'structured-concurrency': lesson({
  min: 30,
  learn: ["Say what a lost task is and how it comes about","Use `asyncio.TaskGroup` and read the results afterwards","Predict what happens to the other tasks when one fails","Handle an ExceptionGroup with `except*`","Choose between TaskGroup, gather and as_completed","Keep background work alive without losing its errors"],
  met: ["Input", "Operation", "Result"],
  boxes: [["page","Trip page","user","needs three answers"],["task","Tasks","bolt","flight, hotel, weather"],["group","TaskGroup","shield","waits for all its tasks"],["err","Errors","x","must arrive somewhere"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The trip page", h: "Who looks after the tasks?", 
      p: ["A travel site shows a page for one trip: the flight, the hotel, the weather. Each of the three answers comes from another service and takes about a second. One after the other means three seconds, so you start three tasks and the page is there after one. That is easy with asyncio. The hard questions come later: what if the hotel service answers with an error? What if the user closes the browser? Who stops the other two?",
          "In many programs nobody does. A task is started somewhere, and the function that started it returns while the task still runs. Its error is written to a log hours later, or never. Structured concurrency is a simple rule against this: a task may not outlive the block in which it was started. Since Python 3.11 the class `asyncio.TaskGroup` enforces the rule for you. This lesson shows what you gain and where it is in the way."],
      c: ["key","The question is not how to start tasks, but who waits for them and who gets their errors."], on: ["page"], o: {"mem":{"l":"The trip page","c":["three services, 1 s each","three tasks at once","who stops them when one fails?"],"hl":[2]}},
      f: [["page","mem","good","three tasks at once"]], note: "flight, hotel, weather = ...", m: ["three services, 1 s each","three tasks at once","who stops them when one fails?"] },
    { tag: "PROBLEM", n: "The lost task", h: "What happens to a task that nobody awaits?", 
      p: ["`asyncio.create_task(send_mail())` starts the work and gives you a Task object. If you do not keep it, two things can go wrong. The event loop itself holds only a weak reference to its tasks. When nothing else refers to it, the garbage collector may remove the task in the middle of its work, and the documentation warns about exactly this. The mail is then never sent, and no error appears. It happens rarely, so nobody finds the reason.",
          "The second problem is the error. If `send_mail` fails, the exception is stored in the Task object and waits there for somebody to ask. When nobody does, asyncio logs “Task exception was never retrieved” at the moment the object is deleted, which may be much later. Your program goes on as if all were well. This style is called fire and forget, and the second word is the problem."],
      c: ["warn","`create_task` without a variable: the task may vanish, and its error reaches nobody."], bad: ["task"], o: {"mem":{"l":"The lost task","c":["create_task(send_mail())","the result is not kept","error seen by nobody"],"hl":[2]}},
      f: [["task","mem","bad","the result is not kept"]], note: "asyncio.create_task(send_mail())", m: ["create_task(send_mail())","the result is not kept","error seen by nobody"] },
    { tag: "THEORY", n: "The rule of the block", h: "What does “structured” mean?", 
      p: ["Think of `if`, `for` and function calls. Each has one entrance and one exit, and when you are behind it, it is finished. That is why you can read a program from top to bottom. A bare `create_task` breaks this: you are three lines further, and something from above still runs. In the sixties people discussed the same about `goto`, and in 2018 Nathaniel Smith, the author of Trio, compared the two in a well-known article.",
          "The structured way gives tasks a block of their own. All tasks that are started inside end before the block ends, whether by a result, by an error or by being cancelled. So tasks form a tree: each has a parent that waits for it. From this follow three promises. No task is lost, no error is lost, and if you stop the parent, all children stop too. Trio calls the block a nursery, Kotlin a scope, Java a task scope, Python a TaskGroup."],
      c: ["key","When the block is over, all its tasks are over. Tasks form a tree, not a heap."], on: ["group"], o: {"mem":{"l":"The rule of the block","c":["a block with tasks inside","leave the block","everything inside has ended"],"hl":[2]}},
      f: [["group","mem","good","leave the block"]], note: "async with ... : # nothing gets out", m: ["a block with tasks inside","leave the block","everything inside has ended"] },
    { tag: "SOLUTION", n: "Three at once", h: "How do you use a TaskGroup?", v: "Python 3.11", 
      p: ["You write `async with asyncio.TaskGroup() as tg:` and start each task with `tg.create_task(load_flight())`. The call returns a normal Task at once, and the work begins as soon as the loop gets its turn. At the end of the block the group waits until all tasks have finished. Below the block you read the values with `flight.result()`. This never waits and never fails there, because you only get to this line if all of them went well.",
          "Three seconds become one, since the waiting overlaps. You do not need to await the tasks yourself. It is allowed, for example when one needs the result of another, but the end of the block does it anyway. You may also start tasks later: hand `tg` to a function or to a child, and it can add more of them, as long as the group is still open. The order of the results is your own, by the names of your variables."],
      c: ["key","Start with `tg.create_task`, read with `.result()` after the block."], on: ["group"], o: {"mem":{"l":"Three at once","c":["three create_task","the block waits","results after 1 s, not 3"],"hl":[2]}},
      f: [["group","mem","good","the block waits"]], note: "async with asyncio.TaskGroup() as tg:", m: ["three create_task","the block waits","results after 1 s, not 3"] },
    { tag: "CONCEPT", n: "One fails", h: "What happens to the others?", 
      p: ["The hotel service answers with an error after 0.2 seconds. The flight and the weather still run. The page cannot be shown without the hotel, so their work is now useless. The group reacts at once: it cancels all tasks that are still running, waits until they have really ended, and then raises the error at the end of the block. If the code inside the block is itself waiting for something at this moment, it is cancelled as well.",
          "Note the order: first cancel, then wait, then raise. When your `except` begins to work, no task of the group is active any more. A connection which one of them held has been given back, provided it uses `async with` or `finally`. This is called fail fast: no time is wasted on answers that nobody needs. If you want the others to go on in spite of the error, the group is the wrong tool in its plain form, and a later step shows the way."],
      c: ["key","The first error cancels the siblings. Then the group waits for them, and only then it raises."], bad: ["err"], o: {"mem":{"l":"One fails","c":["hotel fails after 0.2 s","flight and weather are cancelled","then the error comes out"],"hl":[2]}},
      f: [["err","mem","bad","flight and weather are cancelled"]], note: "raise ConnectionError(\"hotel\")", m: ["hotel fails after 0.2 s","flight and weather are cancelled","then the error comes out"] },
    { tag: "THEORY", n: "A parcel of errors", h: "Why `except*`?", v: "Python 3.11", 
      p: ["Two tasks can fail in the same moment, or one fails while it cleans up after being cancelled. So the group cannot raise “the” error. It raises an ExceptionGroup, a parcel with all errors inside, and it does so even if there is only one. A plain `except ConnectionError` does not match, since the parcel is not a ConnectionError. This surprises nearly everybody who moves from `gather` to a group.",
          "For this there is `except* ConnectionError as eg:`. It looks into the parcel, takes out all the fitting errors and gives them to you as a smaller group in `eg.exceptions`. What does not fit travels on. Several `except*` branches may run for one parcel, each with its share. CancelledError of the siblings is not in it, because these cancellations are the business of the group. If the page has only one kind of error outside, catch the parcel at the border and raise a single clear one."],
      c: ["key","A TaskGroup always raises an ExceptionGroup, also for one error. Open it with `except*`."], on: ["err"], o: {"mem":{"l":"A parcel of errors","c":["one or more errors","ExceptionGroup","except* takes out what fits"],"hl":[2]}},
      f: [["err","mem","good","ExceptionGroup"]], note: "except* ConnectionError as eg:", m: ["one or more errors","ExceptionGroup","except* takes out what fits"] },
    { tag: "CONCEPT", n: "A friendly failure", h: "How does the page survive without the weather?", 
      p: ["The weather is nice to have. The page should appear without it. So the weather task must not fail in the eyes of the group. Put the `try` inside the task: a small coroutine `weather_or_none()` calls the service, catches the errors that you expect, and returns None. For the group all is well, the other tasks go on, and the page shows a grey field instead of the sun.",
          "This is the general pattern: whoever knows what an error means should catch it. The task knows that the weather is optional, the group does not. Catch only what you expect, for example `ConnectionError` and `TimeoutError`, not everything, otherwise a typing mistake in your code looks like bad weather. Never catch `CancelledError` here in order to go on. If you need all the results and all the errors as a list, for example for a thousand addresses, let each task return either a value or its error object."],
      c: ["key","Optional work catches its own expected errors, inside the task."], on: ["task"], o: {"mem":{"l":"A friendly failure","c":["weather service is down","caught inside the task","None, the page appears"],"hl":[2]}},
      f: [["task","mem","good","caught inside the task"]], note: "except (ConnectionError, TimeoutError): return None", m: ["weather service is down","caught inside the task","None, the page appears"] },
    { tag: "TRADE-OFF", n: "And gather?", h: "When is `gather` still right?", 
      p: ["`await asyncio.gather(a(), b(), c())` is older and shorter, and it returns the results as a list in the order of the arguments. The difference shows in the error case. `gather` passes on the first error at once, but the other tasks go on running. Nobody waits for them any longer, and that is how lost tasks arise. With `return_exceptions=True` it waits for all and puts the errors into the list as ordinary values, where you have to look for them yourself.",
          "So use a group for work that belongs together, and `gather(..., return_exceptions=True)` for independent jobs where each one may fail. If you want each result as soon as it is there, `asyncio.as_completed` is right, and since 3.13 you can walk through it with `async for`. `asyncio.wait` with `FIRST_COMPLETED` is the lowest level, for races between tasks. In new code the group is the default choice, and the documentation recommends it too."],
      c: ["key","`gather` leaves the siblings running after an error. A TaskGroup never does."], on: ["task"], o: {"mem":{"l":"And gather?","c":["one of three fails","gather raises, two go on","nobody waits for them"],"hl":[2]}},
      f: [["task","mem","good","gather raises, two go on"]], note: "await asyncio.gather(*jobs, return_exceptions=True)", m: ["one of three fails","gather raises, two go on","nobody waits for them"],
      table: [["Tool","One fails","You get"],["TaskGroup","the others are cancelled","ExceptionGroup"],["gather(...)","the others go on","the first error"],["gather(..., return_exceptions=True)","the others go on, it waits","list of values and errors"],["as_completed(...)","you decide at each result","one after the other"]] },
    { tag: "CASE", n: "A thousand at once", h: "Does the group limit anything?", 
      p: ["The site wants to refresh the prices of 5,000 hotels at night. A loop calls `tg.create_task(refresh(h))` 5,000 times. The group takes them all, and all of them start at once: 5,000 open connections, the service refuses, the first error arrives, and the group cancels everything else. A TaskGroup keeps order among tasks, but it does not limit their number. There is no parameter for it.",
          "Two ways help. With a `Semaphore(20)` each task waits at the entrance until one of twenty places is free. This is short, but all 5,000 tasks exist from the start and take memory. With twenty workers and a queue only twenty tasks exist, and each takes the next hotel when it is done. That is better for long lists or for lists that do not fit into memory. Either way each single hotel should catch its own errors, otherwise one bad address stops the whole night."],
      c: ["warn","A TaskGroup has no upper limit. You must bring the limit yourself."], bad: ["group"], o: {"mem":{"l":"A thousand at once","c":["5,000 create_task","all start at once","the service refuses"],"hl":[2]}},
      f: [["group","mem","bad","all start at once"]], note: "async with limit: await refresh(hotel)", m: ["5,000 create_task","all start at once","the service refuses"] },
    { tag: "CONCEPT", n: "The long-lived ones", h: "What about work that outlives a request?", 
      p: ["After a booking a mail should go out, but the customer should not wait for it. The task has to outlive the request. That is allowed, it only needs another parent that lives longer. Open one group when the server starts, keep it for the whole life of the application, and hand it to whoever needs it. The mail tasks belong to it, and at shutdown the server waits for them or cancels them.",
          "But remember the first rule of a group: one error cancels all the others. A failed mail would tear down the server. So a background task must catch and log everything itself, with `except Exception` and `log.exception`. Without a group you do it by hand: put the task into a set, and remove it with `task.add_done_callback(tasks.discard)`. And if the mail must not be lost when the server crashes, neither way is enough. Then it belongs in a real queue outside the process."],
      c: ["key","Background work also needs a parent: one that lives as long as the application."], on: ["task"], o: {"mem":{"l":"The long-lived ones","c":["a mail after the booking","group of the application","request ends, mail goes on"],"hl":[2]}},
      f: [["task","mem","good","group of the application"]], note: "app.background.create_task(send_mail(b))", m: ["a mail after the booking","group of the application","request ends, mail goes on"] },
    { tag: "CASE", n: "Stop the group", h: "How do you leave early without an error?", 
      p: ["You ask three mirrors for the same file, and the first answer is enough. The group waits for all by default. There is no error, so nobody is cancelled. In older versions people used a trick from the documentation: a task that raises a private exception, and an `except*` around the block that swallows it. It works, but whoever reads it for the first time is puzzled.",
          "Python 3.15 has `tg.cancel()`. It cancels all tasks of the group, and the block ends without any exception. You call it from inside the block or from one of the tasks, for example right after the first answer has been stored. In all versions you can also cancel single tasks with `task.cancel()`. The group accepts this silently: a cancelled child is not an error for it. So three mirrors can be handled by hand with `asyncio.wait` and a loop of `cancel()`."],
      c: ["key","3.15: `tg.cancel()` ends the block quietly. Before: cancel the tasks one by one."], on: ["group"], o: {"mem":{"l":"Stop the group","c":["three mirrors","the first answer is there","the rest is cancelled, no error"],"hl":[2]}},
      f: [["group","mem","good","the first answer is there"]], note: "tg.cancel()   # Python 3.15", m: ["three mirrors","the first answer is there","the rest is cancelled, no error"] },
    { tag: "INTERVIEW", n: "Why not just gather?", h: "What do you answer in the interview?", 
      p: ["“What is structured concurrency?” A good answer has three sentences. Tasks are bound to a block, and the block ends only when all of them have ended. An error in one cancels the others and comes out of the block, so nothing runs on unseen. And cancelling the parent reaches every child. Then give the example of a page that needs three services, and say what `gather` would do when the second one fails.",
          "The follow-up is mostly about limits. A group does not run anything in parallel on several cores, it is still one thread. It does not limit the number of tasks. It raises an ExceptionGroup, so the callers have to be prepared. And a task that swallows CancelledError keeps the whole block waiting, because the group really waits for its children. Whoever says this last sentence has worked with it."],
      c: ["key","No lost tasks, no lost errors, and cancelling reaches everybody."], on: ["group"], o: {"mem":{"l":"Why not just gather?","c":["“why not gather?”","the hotel fails","gather leaves two tasks alone"],"hl":[2]}},
      f: [["group","mem","good","the hotel fails"]], note: "one entrance, one exit", m: ["“why not gather?”","the hotel fails","gather leaves two tasks alone"] },
    { tag: "RECAP", n: "The page is ready", h: "Which tool for which work?", 
      p: ["The trip page now has one group with three tasks. The flight and the hotel must succeed, the weather catches its own errors. If the hotel fails, the flight is cancelled, and the user sees a clear message after 0.2 seconds instead of a page that hangs. If the user goes away, the server cancels the request, and with it all three tasks. The mail after the booking belongs to the group of the application.",
          "In a review you can look for few things. A `create_task` whose result is not kept is a bug. A `gather` without `return_exceptions` deserves the question what happens to the others. A group around a long list needs a limit. An `except*` should name the expected errors, and somewhere at the border the parcel should be opened. The next lesson looks at the other half of the story: what cancelling really does."],
      c: ["key","Every task needs a parent that waits for it."], on: ["page"], o: {"mem":{"l":"The page is ready","c":["three tasks, one block","errors come out at one place","nothing runs on unseen"],"hl":[2]}},
      f: [["page","mem","good","errors come out at one place"]], note: "async with asyncio.TaskGroup() as tg:", m: ["three tasks, one block","errors come out at one place","nothing runs on unseen"],
      table: [["You want","Use"],["all of them, or none","TaskGroup"],["each may fail, collect everything","gather(..., return_exceptions=True)"],["each result as soon as it is there","as_completed"],["at most 20 at a time","Semaphore(20), or 20 workers and a queue"],["work that outlives the request","the group of the application, errors caught inside"]] },
  ],
  code: { title: 'PYTHON', name: "trip_page.py", src: `import asyncio

log = []

async def load(name, seconds, error=None):
    try:
        await asyncio.sleep(seconds)
        if error:
            raise error
        return f"{name} ok"
    except asyncio.CancelledError:
        log.append(f"{name} cancelled")
        raise                              # always pass it on

async def weather_or_none():
    try:                                   # optional: catches its own error
        return await load("weather", 0.01, ConnectionError("rain service"))
    except ConnectionError:
        return None

async def page(hotel_error=None):
    async with asyncio.TaskGroup() as tg:
        flight = tg.create_task(load("flight", 0.3))
        hotel = tg.create_task(load("hotel", 0.03, hotel_error))
        weather = tg.create_task(weather_or_none())
    return [flight.result(), hotel.result(), weather.result()]

async def main():
    print(await page())
    try:
        await page(ConnectionError("hotel service"))
    except* ConnectionError as eg:
        print("no page:", [str(e) for e in eg.exceptions])
    print(log)

await main()`, out: `['flight ok', 'hotel ok', None]
no page: ['hotel service']
['flight cancelled']
` },
  codes: [{ title: 'PYTHON', name: "gather_or_group.py", src: `import asyncio

async def job(name, seconds, done, fail=False):
    await asyncio.sleep(seconds)
    if fail:
        raise ValueError(name)
    done.append(name)
    return name

async def with_gather():
    done = []
    try:
        await asyncio.gather(job("a", 0.02, done, fail=True), job("b", 0.25, done))
    except ValueError as e:
        print("gather raised", e, "- done so far:", done)
    await asyncio.sleep(0.4)
    print("a little later:", done)          # b went on, unseen

async def with_group():
    done = []
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(job("a", 0.02, done, fail=True))
            tg.create_task(job("b", 0.25, done))
    except* ValueError as eg:
        print("group raised", eg.exceptions)
    await asyncio.sleep(0.4)
    print("a little later:", done)          # b was cancelled

async def collect():
    done = []
    print(await asyncio.gather(job("a", 0.01, done, fail=True), job("b", 0.02, done),
                               return_exceptions=True))

await with_gather()
await with_group()
await collect()`, out: `gather raised a - done so far: []
a little later: ['b']
group raised (ValueError('a'),)
a little later: []
[ValueError('a'), 'b']
` }, { title: 'PYTHON', name: "first_mirror.py", py: "3.15", src: `import asyncio

async def mirror(name, seconds, tg, found):
    await asyncio.sleep(seconds)
    found.append(name)
    tg.cancel()                            # enough: end the block quietly

async def main():
    found = []
    async with asyncio.TaskGroup() as tg:
        for name, seconds in [("berlin", 0.3), ("paris", 0.02), ("rome", 0.3)]:
            tg.create_task(mirror(name, seconds, tg, found))
    print("no exception, found:", found)

await main()`, out: `no exception, found: ['paris']
` }],
  quiz: [["One of three tasks in a TaskGroup fails. What happens to the other two?",["They go on running","They are cancelled, and the group waits until they have ended","They are started again"],1,"First cancel, then wait, then raise. After the block nothing of the group runs any more."],["A task in a group raises ValueError. Which line catches it around the block?",["`except ValueError:`","`except* ValueError:`","None, the group swallows it"],1,"The group always raises an ExceptionGroup, even with a single error inside."],["What is wrong with `asyncio.create_task(send_mail())` on a line of its own?",["Nothing","The task may be collected before it ends, and its error reaches nobody","It blocks the loop"],1,"The loop keeps only a weak reference. Keep the task, or give it to a group."]],
  cheat: ["`async with asyncio.TaskGroup() as tg:` (3.11) · `t = tg.create_task(f())` · after the block: `t.result()`.","One error → siblings are cancelled → the group waits → `ExceptionGroup`. Catch with `except* ValueError as eg`.","Optional work: catch the expected errors inside the task and return None.","`gather` raises the first error, the others go on. `gather(..., return_exceptions=True)` waits for all.","No built-in limit: `Semaphore(n)` or n workers with a queue.","Never `create_task(...)` without keeping the task: the loop has only a weak reference.","Background work: a group that lives as long as the application, each task logs its own errors.","3.15: `tg.cancel()` ends the block early, without an exception."],
}),
/* == end structured-concurrency == */
/* == streams-protocols == */
'streams-protocols': lesson({
  min: 32,
  learn: ["Write a TCP server and a client with asyncio streams","Cut a stream of bytes into messages, by line and by length","Explain what `drain()` waits for","Protect a server from slow and silent clients","Say when a Protocol class is better than streams","Run other programs without a deadlock on their pipes"],
  met: ["Input", "Operation", "Result"],
  boxes: [["station","Weather station","user","sends “berlin 21”"],["reader","StreamReader","doc","collects incoming bytes"],["writer","StreamWriter","bolt","sends, with a buffer"],["proto","Transport, Protocol","gear","the layer below"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The weather stations", h: "How do you talk to a thousand devices?", 
      p: ["A thousand small weather stations report their temperature. Each opens a TCP connection, sends a line such as `berlin 21` every few minutes, and expects `ok` as the answer. No HTTP, no JSON, only bytes on a wire. With one thread for each station you would need a thousand threads that do almost nothing but wait. This is what asyncio was made for: one thread, a thousand open connections, and a task for each of them.",
          "You will seldom write such a server at work, since there are ready-made ones for HTTP, databases and queues. But all of them stand on the same few ideas, and their problems come from here: half messages, a client that reads too slowly, a client that says nothing at all, a connection that nobody closes. Whoever has built a small server understands the settings of the big ones, and many interviewers like to ask about exactly this layer."],
      c: ["key","One task for each connection. Waiting costs almost nothing."], on: ["station"], o: {"mem":{"l":"The weather stations","c":["1,000 stations","one thread, 1,000 tasks","a line comes, an answer goes"],"hl":[2]}},
      f: [["station","mem","good","one thread, 1,000 tasks"]], note: "b\"berlin 21\\n\" → b\"ok\\n\"", m: ["1,000 stations","one thread, 1,000 tasks","a line comes, an answer goes"] },
    { tag: "THEORY", n: "No messages, only bytes", h: "What does TCP promise you?", 
      p: ["The station sends `berlin 21\\n` and then `rome 30\\n`. What arrives at the server? Perhaps exactly these two pieces. Perhaps `berlin 21\\nrome 30\\n` in one, or `berl` and a moment later the rest. TCP promises that all bytes arrive in the right order, and nothing else. It knows no messages. Whoever takes one `read` for one message has a program that works on his own computer and fails in the network of the customer.",
          "So both sides have to agree on where a message ends. There are three usual ways. An end sign: each message is one line, as in Redis, SMTP or the headers of HTTP. A length in front: first four bytes with the number, then exactly that many bytes, as in PostgreSQL or Kafka. Or one message for each connection, and closing it is the end. This agreement is called framing, and it is the first decision of every protocol."],
      c: ["warn","One `write` is not one `read`. TCP keeps the order of the bytes, not the borders."], bad: ["reader"], o: {"mem":{"l":"No messages, only bytes","c":["write(\"berlin 21\"), write(\"rome 30\")","the network cuts as it likes","\"berl\", \"in 21rome 30\""],"hl":[2]}},
      f: [["reader","mem","bad","the network cuts as it likes"]], note: "data = await reader.read(1024)   # any piece", m: ["write(\"berlin 21\"), write(\"rome 30\")","the network cuts as it likes","\"berl\", \"in 21rome 30\""] },
    { tag: "SOLUTION", n: "A server in ten lines", h: "What does `start_server` do?", 
      p: ["`server = await asyncio.start_server(handle, \"127.0.0.1\", 8888)` opens the port. For each new connection asyncio calls your coroutine `handle(reader, writer)` in a new task. In it you read with `await reader.readline()` and answer with `writer.write(...)`. As long as the client is silent, only this one task waits. `async with server: await server.serve_forever()` keeps the whole thing running until it is cancelled.",
          "The client looks nearly the same: `reader, writer = await asyncio.open_connection(host, port)`. Port 0 asks the operating system for any free port, which is handy in tests; `server.sockets[0].getsockname()` tells you which one it is. Think of the errors: if `handle` raises, the error is only written to the log, and the server lives on. So put the closing of the connection into a `finally`, or it stays open for as long as the client likes."],
      c: ["key","`start_server` starts one task for each connection and gives it a reader and a writer."], on: ["station"], o: {"mem":{"l":"A server in ten lines","c":["a station connects","a new task: handle(reader, writer)","the others are not disturbed"],"hl":[2]}},
      f: [["station","mem","good","a new task: handle(reader, writer)"]], note: "server = await asyncio.start_server(handle, host, port)", m: ["a station connects","a new task: handle(reader, writer)","the others are not disturbed"] },
    { tag: "CONCEPT", n: "Reading in pieces", h: "Which `read` is the right one?", 
      p: ["The StreamReader collects what comes in and gives you the pieces you ask for. `readline()` waits for a line, `readuntil(b\"\\r\\n\")` for any end sign, `readexactly(4)` for exactly four bytes, `read(1000)` returns as soon as anything is there, at most 1000. All of them have to deal with the end of the connection. `read` and `readline` then return `b\"\"`, and in a loop this is the sign to stop.",
          "`readexactly` cannot return less than you wanted, so it raises `IncompleteReadError`, with the rest in `e.partial`. Be careful with `readline`: if the connection breaks in the middle of a line, you get the beginning without `\\n`, and it looks like a short line. Check the end if it matters. There is also a limit of 64 KiB for a line. A longer one raises ValueError, so that a client cannot fill your memory with one endless line. The parameter `limit` changes it."],
      c: ["key","`b\"\"` means: the other side has closed. An empty line would be `b\"\\n\"`."], on: ["reader"], o: {"mem":{"l":"Reading in pieces","c":["readline()","bytes until \\n","b\"\" at the end of the connection"],"hl":[2]}},
      f: [["reader","mem","good","bytes until \\n"]], note: "while line := await reader.readline():", m: ["readline()","bytes until \\n","b\"\" at the end of the connection"],
      table: [["Call","Returns","At the end of the connection"],["read(n)","what is there, at most n","b\"\""],["readline()","up to and including \\n","the rest without \\n, then b\"\""],["readexactly(n)","exactly n bytes","IncompleteReadError"],["readuntil(sep)","up to and including sep","IncompleteReadError"]] },
    { tag: "PROBLEM", n: "The slow reader", h: "Where do bytes go that nobody collects?", 
      p: ["A client asks for the measurements of a whole year, 200 MB, over a bad mobile connection. The server loops over the data and calls `writer.write(row)`. This call is not a coroutine and never waits. What the network does not accept at once is put into a buffer in the memory of the server. The loop is done after a second, the client has received one megabyte, and 199 MB lie in memory. With ten such clients the server is dead.",
          "The answer is one more line: `await writer.drain()` after the `write`. It waits when too much lies in the buffer, and goes on when the client has taken enough of it. So the server produces only as fast as the client reads. It is the same idea as `maxsize` for a queue: back pressure. Whoever forgets `drain` notices nothing in the test, because on the own computer every client is fast."],
      c: ["warn","`write` never waits. Without `drain` a slow client fills the memory of the server."], bad: ["writer"], o: {"mem":{"l":"The slow reader","c":["write() × 200,000","the client reads slowly","199 MB in the buffer"],"hl":[2]}},
      f: [["writer","mem","bad","the client reads slowly"]], note: "writer.write(row); await writer.drain()", m: ["write() × 200,000","the client reads slowly","199 MB in the buffer"] },
    { tag: "THEORY", n: "High water, low water", h: "When exactly does `drain` wait?", 
      p: ["`drain` does not wait until everything has been sent. There are two marks. If the buffer rises above the high mark, 64 KiB by default, the transport says “stop”, and from now on `drain` waits. If it falls below the low mark, 16 KiB, it says “go on”, and `drain` returns. Below the high mark it returns at once, without giving the turn away. So a call after each `write` costs almost nothing.",
          "The two marks lie apart on purpose: otherwise the server would switch between stop and go with every single packet. You can move them with `writer.transport.set_write_buffer_limits(high=...)`. And note what follows from this: after `drain` you do not know that the client has received anything. You do not even know it after `close`. If you need to be sure, the other side has to answer, as our server does with its `ok`."],
      c: ["key","Above 64 KiB `drain` waits, until it has fallen below 16 KiB."], on: ["writer"], o: {"mem":{"l":"High water, low water","c":["buffer > 64 KiB","drain() waits","goes on below 16 KiB"],"hl":[2]}},
      f: [["writer","mem","good","drain() waits"]], note: "writer.transport.get_write_buffer_size()", m: ["buffer > 64 KiB","drain() waits","goes on below 16 KiB"] },
    { tag: "CONCEPT", n: "Saying goodbye", h: "How do you close a connection?", 
      p: ["`writer.close()` begins the closing: what is still in the buffer is sent, then the connection is closed. It returns at once. `await writer.wait_closed()` waits until it has really happened, and it is also the place where a late error appears, for example a ConnectionResetError because the client has already gone. The usual ending is therefore a `finally` with both lines, and around `wait_closed` a `suppress(ConnectionError)`.",
          "A connection has two directions, and you can close one of them alone. `writer.write_eof()` says “I send no more, but I am still listening”; the other side then reads `b\"\"` and can still answer. For the whole server, `server.close()` stops accepting. The connections that exist go on, and since 3.12 `await server.wait_closed()` waits for them. If you cannot wait that long, 3.13 has `server.close_clients()` and, harder, `server.abort_clients()`."],
      c: ["key","`close()` begins, `wait_closed()` waits. Both belong in a `finally`."], on: ["writer"], o: {"mem":{"l":"Saying goodbye","c":["writer.close()","the rest is sent","wait_closed(): now it is over"],"hl":[2]}},
      f: [["writer","mem","good","the rest is sent"]], note: "finally: writer.close(); await writer.wait_closed()", m: ["writer.close()","the rest is sent","wait_closed(): now it is over"] },
    { tag: "PROBLEM", n: "The silent client", h: "What does an open connection cost?", 
      p: ["A station loses its power. It cannot say goodbye, so no end sign comes. For the server the connection looks open, and `await reader.readline()` waits, for hours, for days. After some weeks thousands of dead connections are there, and the operating system gives out no more. Others do it on purpose: they open connections, send one byte every ten seconds, and block the server with a single laptop. This attack is known as Slowloris.",
          "So every `await` on the network needs a limit. `async with asyncio.timeout(60): line = await reader.readline()` ends a silent connection. If stations may be silent for a long time, agree on a sign of life: a short “ping” each minute, and the server closes when two are missing. Also limit the number of connections, with a counter or a semaphore, and the length of a message. The three limits, time, number and size, belong to every server that is open to the world."],
      c: ["warn","No network read without a time limit. A dead partner does not say that he is dead."], bad: ["station"], o: {"mem":{"l":"The silent client","c":["the station loses power","readline() waits for ever","thousands of dead connections"],"hl":[2]}},
      f: [["station","mem","bad","readline() waits for ever"]], note: "async with asyncio.timeout(60): line = await reader.readline()", m: ["the station loses power","readline() waits for ever","thousands of dead connections"] },
    { tag: "CONCEPT", n: "The length first", h: "How do you send a picture?", 
      p: ["The new stations have a camera. A picture is bytes, and among them there may be a `\\n`, so the end sign no longer works. Now each message gets a head: four bytes with the length. `struct.pack(\">I\", len(data))` turns the number into four bytes, with the big end first, as is usual in the network. The receiver reads `head = await reader.readexactly(4)`, takes the number out, and then `await reader.readexactly(n)`.",
          "Do not trust the number. A client may write “four gigabytes” into the head, and your server would wait and collect. So compare it with a maximum before you read, and close the connection if it is higher. This pair of functions, `send(writer, data)` and `receive(reader)`, is a good exercise for the whiteboard. If you need more, versions, types, several streams in one connection, take a finished protocol such as HTTP/2, WebSocket or gRPC instead of inventing the next one."],
      c: ["key","Four bytes of length, then exactly that many bytes. And check the length first."], on: ["reader"], o: {"mem":{"l":"The length first","c":["00 00 00 05 + \"hello\"","readexactly(4) → 5","readexactly(5) → b\"hello\""],"hl":[2]}},
      f: [["reader","mem","good","readexactly(4) → 5"]], note: "n, = struct.unpack(\">I\", await reader.readexactly(4))", m: ["00 00 00 05 + \"hello\"","readexactly(4) → 5","readexactly(5) → b\"hello\""] },
    { tag: "THEORY", n: "One floor below", h: "What are transports and protocols?", 
      p: ["Streams are a comfortable layer on top of something older. Below them are two objects. The transport belongs to asyncio and knows how bytes travel: a socket, a TLS connection, a pipe. The protocol is a class of yours with methods which the loop calls: `connection_made(transport)`, `data_received(data)`, `eof_received()`, `connection_lost(exc)`. There is no `await` in them. They are ordinary functions, and you never ask for data, the data come to you.",
          "This turns everything around. With streams your code says “give me a line”, and it waits. With a protocol the loop says “here are 700 bytes”, and you have to remember yourself where you were: put them into a buffer, cut out the complete lines, keep the rest. The StreamReader does exactly that for you; inside, it is such a protocol with a buffer. For sending, `transport.write()` is the same, and instead of `drain` the methods `pause_writing` and `resume_writing` are called."],
      c: ["key","Transport: how bytes travel. Protocol: what they mean. The loop calls you."], on: ["proto"], o: {"mem":{"l":"One floor below","c":["700 bytes arrive","data_received(data)","your buffer, your lines"],"hl":[2]}},
      f: [["proto","mem","good","data_received(data)"]], note: "class Lines(asyncio.Protocol): def data_received(self, data): ...", m: ["700 bytes arrive","data_received(data)","your buffer, your lines"] },
    { tag: "TRADE-OFF", n: "Streams or protocol?", h: "Which of the two should you take?", 
      p: ["Streams read like a normal program, from top to bottom, with loops and time limits. A dialogue with several steps, hello, password, question, answer, is easy to write and to read. The price is a little speed: each `await` of data that has not yet arrived means a turn of the loop. For most programs this does not matter, because the database behind it is a hundred times slower.",
          "Protocols have no tasks and no waiting, so they save work with each packet. That is why libraries use them: uvicorn, aiohttp and asyncpg are built on them. They also exist where there is no stream at all, for UDP with `create_datagram_endpoint`. The logic becomes harder to read, since it is spread over methods and states. So the rule is simple: streams for your own small server, a protocol if a measurement demands it, and for HTTP neither of them but a library."],
      c: ["key","Streams for a dialogue in your own code, protocols for libraries and UDP."], on: ["proto"], o: {"mem":{"l":"Streams or protocol?","c":["a dialogue of five steps","with streams: five lines","with a protocol: five states"],"hl":[2]}},
      f: [["proto","mem","good","with streams: five lines"]], note: "await loop.create_server(Lines, host, port)", m: ["a dialogue of five steps","with streams: five lines","with a protocol: five states"] },
    { tag: "CASE", n: "Programs are streams too", h: "Why does the other program hang?", 
      p: ["The pictures are to be made smaller by a program of its own. `await asyncio.create_subprocess_exec(\"convert\", ..., stdout=PIPE)` starts it, and its output is a StreamReader, just like a connection. So you can read it line by line while the program is still running, and the loop goes on meanwhile. For the simple case, send something in and take everything out, there is `out, err = await proc.communicate(data)`.",
          "The well-known trap: you write `await proc.wait()` and only then read the output. A pipe holds a limited number of bytes, on Linux 64 KiB. If the program writes more, it stops and waits for somebody to read. You wait for its end, it waits for you: a deadlock. `communicate` reads and waits at the same time and so avoids it. On a time limit, end the program with `proc.kill()` and then wait for it once more, otherwise it stays behind as a zombie."],
      c: ["warn","`proc.wait()` with an unread pipe hangs as soon as the output is large. Use `communicate()`."], on: ["reader"], o: {"mem":{"l":"Programs are streams too","c":["the program writes 100 KB","the pipe is full, you wait","both wait for ever"],"hl":[2]}},
      f: [["reader","mem","good","the pipe is full, you wait"]], note: "out, err = await proc.communicate(picture)", m: ["the program writes 100 KB","the pipe is full, you wait","both wait for ever"] },
    { tag: "RECAP", n: "The server is running", h: "What makes a good server?", 
      p: ["The weather server has thirty lines. Each station has its task. A message is a line of at most a thousand bytes, pictures have their length in front. Each read has a limit of time, each `write` its `drain`, and in the `finally` the connection is closed. When the server is to stop, it accepts nobody new, waits ten seconds, and then closes the rest. In the test it runs on port 0, and the client in the test cuts its messages into pieces of one byte.",
          "This last test is worth gold: a server that survives it has understood that TCP has no messages. In the interview explain the way of the bytes: the operating system reports data, the transport reads them, the protocol sorts them, the StreamReader collects them, your task wakes up. And name the three limits without being asked. Whoever talks about slow and silent clients has run a server before."],
      c: ["key","Framing, `drain`, limits for time, number and size, and a clean goodbye."], on: ["station"], o: {"mem":{"l":"The server is running","c":["one byte at a time","readline() puts it together","the answer is right"],"hl":[2]}},
      f: [["station","mem","good","readline() puts it together"]], note: "asyncio.start_server(handle, \"0.0.0.0\", 8888)", m: ["one byte at a time","readline() puts it together","the answer is right"],
      table: [["Problem","Answer"],["half messages","readline, readexactly: agree on the framing"],["slow reader","await writer.drain()"],["silent client","asyncio.timeout around each read, ping"],["endless line, huge length","limit, compare with a maximum"],["connection stays open","finally: close, wait_closed"],["other program hangs","communicate() instead of wait()"]] },
  ],
  code: { title: 'PYTHON', name: "weather_server.py", local: "opens a socket", src: `import asyncio

readings = {}

async def handle(reader, writer):              # one task for each station
    try:
        async with asyncio.timeout(5):
            while line := await reader.readline():
                city, _, value = line.decode().strip().partition(" ")
                if value.lstrip("-").isdigit():
                    readings[city] = int(value)
                    writer.write(b"ok\\n")
                else:
                    writer.write(b"error: city number\\n")
                await writer.drain()           # slow reader? then we wait
    except TimeoutError:
        writer.write(b"bye: too slow\\n")
    finally:
        writer.close()

async def station(port, *pieces):
    reader, writer = await asyncio.open_connection("127.0.0.1", port)
    for piece in pieces:
        writer.write(piece)
        await writer.drain()
        await asyncio.sleep(0.01)              # so that the pieces travel alone
    writer.write_eof()                         # I am done, but I still listen
    answer = await reader.read()
    writer.close()
    await writer.wait_closed()
    return answer.decode().split("\\n")[:-1]

async def main():
    server = await asyncio.start_server(handle, "127.0.0.1", 0)
    port = server.sockets[0].getsockname()[1]
    async with server:
        print(await asyncio.gather(
            station(port, b"berlin 21\\nrome 30\\n"),   # two messages in one piece
            station(port, b"os", b"lo -", b"4\\n"),    # one message in three
            station(port, b"hello\\n")))
    print(sorted(readings.items()))

await main()`, out: `[['ok', 'ok'], ['ok'], ['error: city number']]
[('berlin', 21), ('oslo', -4), ('rome', 30)]
` },
  codes: [{ title: 'PYTHON', name: "length_first.py", src: `import asyncio, struct

LIMIT = 1000

def pack(data):
    return struct.pack(">I", len(data)) + data        # four bytes of length

async def receive(reader):
    try:
        head = await reader.readexactly(4)
    except asyncio.IncompleteReadError as e:
        if not e.partial:
            return None                               # a clean end
        raise
    n, = struct.unpack(">I", head)
    if n > LIMIT:
        raise ValueError(f"message of {n} bytes refused")
    return await reader.readexactly(n)

async def main():
    reader = asyncio.StreamReader()                   # filled by hand, no network
    wire = pack(b"hello") + pack(b"") + pack(b"two\\nlines")
    print(wire[:9])
    async def network():
        for i in range(len(wire)):                    # one byte at a time
            reader.feed_data(wire[i:i + 1])
            await asyncio.sleep(0)
        reader.feed_eof()
    task = asyncio.create_task(network())
    while (data := await receive(reader)) is not None:
        print(data)
    await task

    bad = asyncio.StreamReader()
    bad.feed_data(struct.pack(">I", 4_000_000_000))
    try:
        await receive(bad)
    except ValueError as e:
        print(e)

await main()`, out: `b'\\x00\\x00\\x00\\x05hello'
b'hello'
b''
b'two\\nlines'
message of 4000000000 bytes refused
` }, { title: 'PYTHON', name: "one_floor_below.py", local: "opens sockets and starts a process", src: `import asyncio, sys

class Upper(asyncio.Protocol):                 # the loop calls these methods
    def connection_made(self, transport):
        self.transport, self.rest = transport, b""

    def data_received(self, data):
        *lines, self.rest = (self.rest + data).split(b"\\n")
        for line in lines:                     # only complete lines
            self.transport.write(line.upper() + b"\\n")

    def connection_lost(self, exc):
        print("connection lost:", exc)

async def main():
    loop = asyncio.get_running_loop()
    server = await loop.create_server(Upper, "127.0.0.1", 0)
    async with server:
        reader, writer = await asyncio.open_connection(*server.sockets[0].getsockname())
        writer.write(b"hel")
        await asyncio.sleep(0.05)
        writer.write(b"lo\\nworld\\nrest")
        print(await reader.readline(), await reader.readline())
        writer.close()
        await writer.wait_closed()
        await asyncio.sleep(0.05)

    program = "import sys; data = sys.stdin.read(); print(len(data)); print('x' * 200_000)"
    proc = await asyncio.create_subprocess_exec(
        sys.executable, "-c", program,
        stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE)
    out, _ = await proc.communicate(b"picture")   # reads and waits at the same time
    first, second = out.split()
    print("program got", first.decode(), "bytes, sent", len(second), "- exit code", proc.returncode)

await main()`, out: `b'HELLO\\n' b'WORLD\\n'
connection lost: None
program got 7 bytes, sent 200000 - exit code 0
` }],
  quiz: [["The client calls `write(b\"a\")` and `write(b\"b\")`. What can one `await reader.read(100)` on the server return?",["Always `b\"a\"`","`b\"a\"` or `b\"ab\"`","Always `b\"ab\"`"],1,"TCP keeps the order of the bytes, but knows no messages. Both cases happen."],["What does `await writer.drain()` wait for?",["Until the client has received everything","Until the send buffer has fallen below its low mark, if it was too full","For the next answer"],1,"With a small buffer it returns at once. It is back pressure, not a receipt."],["`readline()` returns `b\"\"`. What does it mean?",["An empty line","The other side has closed the connection","Nothing has arrived yet"],1,"An empty line is `b\"\\n\"`. If nothing has arrived, the call waits."]],
  cheat: ["Server: `await asyncio.start_server(handle, host, port)`, `async def handle(reader, writer)`: one task per connection.","Client: `reader, writer = await asyncio.open_connection(host, port)`.","`readline()` · `readexactly(n)` · `readuntil(sep)` · `read(n)`; `b\"\"` = the other side has closed.","TCP has no messages: end sign or length in front (`struct.pack(\">I\", n)`), and check the length.","`writer.write(x)` never waits → `await writer.drain()` (stops above 64 KiB, goes on below 16 KiB).","`finally: writer.close(); await writer.wait_closed()` · `write_eof()` closes one direction.","Every read needs a time limit; also limit the number of connections and the size of a message.","Protocol: `connection_made`, `data_received`, `connection_lost`; the loop calls you, no `await`.","Subprocess: `await proc.communicate()`, never `wait()` with an unread pipe."],
}),
/* == end streams-protocols == */
/* == async-sync-primitives == */
'async-sync-primitives': lesson({
  min: 32,
  learn: ["Find the places where asyncio code can have a race","Protect a step with `asyncio.Lock` and check again inside","Say why `threading.Lock` does not belong in a coroutine","Limit work with a Semaphore, and tell number from rate","Build workers with a bounded queue and close it properly","Pick the right primitive in a review or an interview"],
  met: ["Input", "Operation", "Result"],
  boxes: [["crawl","Price crawler","search","50 tasks at the same time"],["state","Shared token","db","valid for ten minutes"],["lock","Lock, Semaphore","lock","one, or at most n"],["queue","Queue","layers","work with a limit"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One thread and still a race", h: "Why do we need locks here at all?", 
      p: ["A crawler collects the prices of hotels. Fifty tasks run in one thread. For each request they need an access token, a kind of ticket that is valid for ten minutes. When it has expired, somebody has to fetch a new one. One morning the service blocks the crawler: “too many logins”. The log shows it. Every ten minutes not one task logs in, but all fifty at once.",
          "“asyncio has only one thread, so there are no races” is half true. No line is ever torn apart, and `count += 1` is safe. But a task that waits lets the others run, and when it goes on, the world may have changed. This lesson shows where the gaps are and how to close them. Then come two tools that you need even more often: something that lets in at most five, and a queue with a limit."],
      c: ["key","One thread protects single lines, not steps with an `await` in between."], on: ["crawl"], o: {"mem":{"l":"One thread and still a race","c":["token expired","50 tasks notice it","50 logins at once"],"hl":[2]}},
      f: [["crawl","mem","good","50 tasks notice it"]], note: "if token.expired: token = await login()", m: ["token expired","50 tasks notice it","50 logins at once"] },
    { tag: "THEORY", n: "The gap is an await", h: "Where can another task come in?", 
      p: ["With threads the switch can come at almost any place. With asyncio it comes only where the task really waits, and you can see these places: they are marked with `await`, `async for` or `async with`. So you can read a function like a map. Everything between two marks is one step that nobody can disturb. If you read a shared value, change it and write it back without a mark in between, no lock is needed.",
          "Dangerous is the pattern “look, await, act”. What you saw before the `await` may be wrong after it. Not every `await` gives the turn away, though. `await helper()` runs on directly if the helper itself has nothing to wait for, and `await queue.put(x)` on a queue without a limit never lets anybody else in. Do not build on that in either direction: a small change in the helper, and the gap is there. Treat each `await` as a possible gap."],
      c: ["key","Shared state, then `await`, then an action on the old knowledge: that is the race."], on: ["state"], o: {"mem":{"l":"The gap is an await","c":["look at the token","await: others run","act on old knowledge"],"hl":[2]}},
      f: [["state","mem","good","await: others run"]], note: "x = shared; await something(); shared = x + 1", m: ["look at the token","await: others run","act on old knowledge"] },
    { tag: "PROBLEM", n: "Fifty logins", h: "What goes wrong with the token?", 
      p: ["The code is short: `if token is None: token = await login()`. Task 1 finds no token and begins to log in, which takes 200 ms. While it waits, task 2 gets its turn, also finds None, and logs in as well. So it goes on until task 50. After 200 ms fifty tokens arrive, each overwrites the one before. With some services a new login even makes the older tokens invalid, and then 49 tasks get errors.",
          "The same happens with every cache that is filled on demand: a page expires, and in the same second a hundred tasks load it again. People call this a cache stampede. It does not show in a test with one task. The repair needs more than a flag `loading = True`, because the others then need a way to wait until the token is there. This is exactly what a lock gives you: a place to wait."],
      c: ["warn","Checking and filling a cache with an `await` in between runs once per waiting task."], bad: ["state"], o: {"mem":{"l":"Fifty logins","c":["50 tasks see None","each awaits login()","50 tokens, 49 of them useless"],"hl":[2]}},
      f: [["state","mem","bad","each awaits login()"]], note: "if token is None: token = await login()", m: ["50 tasks see None","each awaits login()","50 tokens, 49 of them useless"] },
    { tag: "SOLUTION", n: "One goes, all wait", h: "How does the lock help?", 
      p: ["`lock = asyncio.Lock()` and then `async with lock:` around looking and fetching. The first task goes in and logs in. The others arrive at the lock and wait, without blocking the thread. When the first one is done, the second goes in and has to look again: now there is a token, so it leaves at once. This second look is the heart of the matter. Without it the fifty logins would still happen, only one after the other.",
          "To save the lock in the normal case, you may look once before it and once inside. In asyncio this is safe. There is also a way without any lock: store the task instead of the result. The first one writes `self.task = asyncio.create_task(login())`, without an `await` before it, and all of them `await self.task`. If the login fails, all get the same error, so forget the stored task then. This pattern is called single flight."],
      c: ["key","Take the lock, look again, and only then fetch."], on: ["lock"], o: {"mem":{"l":"One goes, all wait","c":["the first one logs in","49 wait at the lock","they look again: the token is there"],"hl":[2]}},
      f: [["lock","mem","good","49 wait at the lock"]], note: "async with lock: if token is None: token = await login()", m: ["the first one logs in","49 wait at the lock","they look again: the token is there"] },
    { tag: "THEORY", n: "What the lock is like", h: "What is different from a thread lock?", 
      p: ["An `asyncio.Lock` is a small Python object with a flag and a list of waiting tasks. It is fair: whoever came first goes first. It costs almost nothing, and if it is free, `acquire()` does not even give the turn away. It has no owner, so any task may release it, and it is not reentrant: a task that already holds it and takes it again waits for itself for ever. There is no RLock in asyncio.",
          "It knows nothing of threads. Its methods must be called from the thread in which the loop runs. When tasks first have to wait at it, it binds itself to the loop of that moment; if you use it later under another loop, for example in a second `asyncio.run`, you get a RuntimeError. Until 3.9 it happened when the object was made, so locks as global variables caused trouble in old code. For a limit on the waiting use `asyncio.timeout`; `acquire` has no such parameter."],
      c: ["key","Fair, cheap, not reentrant, only for tasks of one loop."], on: ["lock"], o: {"mem":{"l":"What the lock is like","c":["lock taken","the waiting line: B, C, D","B is next, in order of arrival"],"hl":[2]}},
      f: [["lock","mem","good","the waiting line: B, C, D"]], note: "async with asyncio.timeout(2): await lock.acquire()", m: ["lock taken","the waiting line: B, C, D","B is next, in order of arrival"] },
    { tag: "PROBLEM", n: "The wrong lock", h: "What does a `threading.Lock` do in a coroutine?", 
      p: ["Somebody writes `with self.lock:` with a `threading.Lock` and an `await` inside. Task A takes the lock and waits for the network. The loop goes on with task B, which wants the same lock. A thread lock does not know tasks: it puts the whole thread to sleep until the lock is free. But only task A can free it, and A needs this very thread in order to go on. The program stands still for ever, without any error message.",
          "A thread lock is allowed in async code if there is no `await` inside the block and the block is tiny, for example around a counter that real threads change as well. In the other direction it is just as bad: an `asyncio.Lock` used from several threads protects nothing and can damage its own waiting line. If threads and tasks must work together, let the thread hand its work to the loop with `asyncio.run_coroutine_threadsafe` or `loop.call_soon_threadsafe`."],
      c: ["warn","Never hold a `threading.Lock` across an `await`."], bad: ["lock"], o: {"mem":{"l":"The wrong lock","c":["A holds the lock and awaits","B wants it: the thread sleeps","A can never go on"],"hl":[2]}},
      f: [["lock","mem","bad","B wants it: the thread sleeps"]], note: "with threading_lock: await fetch()   # hangs", m: ["A holds the lock and awaits","B wants it: the thread sleeps","A can never go on"] },
    { tag: "CONCEPT", n: "Five at a time", h: "How do you spare the service?", 
      p: ["The hotel service allows five connections at the same time. A `Semaphore(5)` is a lock with five places. `async with limit:` takes one, and at the end of the block gives it back; the sixth task waits. Take `BoundedSemaphore`, which raises a ValueError if somebody releases too often. The semaphore must be one common object for all tasks. A new one inside the function would give each task its own five places, and that is a popular mistake.",
          "Do not confuse number with rate. Five at a time says nothing about requests per second: if each takes 10 ms, that makes 500 per second. If the service demands “at most ten per second”, you need a limit over time, for example a token bucket, where a place comes back with the clock and not with the end of the request. Many services set both limits. A library such as `aiolimiter` does it, or twenty lines of your own."],
      c: ["key","A semaphore limits how many run at once, not how many per second."], on: ["lock"], o: {"mem":{"l":"Five at a time","c":["50 tasks, 5 places","the sixth waits","never more than 5 inside"],"hl":[2]}},
      f: [["lock","mem","good","the sixth waits"]], note: "limit = asyncio.BoundedSemaphore(5)", m: ["50 tasks, 5 places","the sixth waits","never more than 5 inside"] },
    { tag: "CONCEPT", n: "Waiting for something", h: "When do you need an Event or a Condition?", 
      p: ["An `asyncio.Event` is a flag for which many can wait: “the configuration has been loaded”, “please stop”. `await event.wait()` lets the others work, and `event.set()` wakes all of them. A Condition is for a state that changes again and again; `await cond.wait_for(lambda: free >= 2)` waits until it is true. A Barrier, since 3.11, lets a group go on when all have arrived. They look like their cousins in `threading`, only with `await`.",
          "In practice you need them less than with threads. Changing a state needs no lock as long as no `await` lies in between, and for one single result a Future is simpler: one awaits it, the other calls `set_result`. Note that `event.set()` does not switch at once. It only marks the waiting tasks as ready; they run when the present task waits the next time. If you call `clear()` directly after it, they wake up all the same."],
      c: ["key","Event: it has happened. Condition: something is true. Future: one single result."], on: ["lock"], o: {"mem":{"l":"Waiting for something","c":["ten tasks wait","event.set()","all ten go on, at the next await"],"hl":[2]}},
      f: [["lock","mem","good","event.set()"]], note: "await ready.wait()", m: ["ten tasks wait","event.set()","all ten go on, at the next await"] },
    { tag: "THEORY", n: "A queue with a limit", h: "What does `maxsize` do?", 
      p: ["The crawler reads addresses from a file with a million lines and hands them to twenty workers. An `asyncio.Queue()` without a limit accepts everything: the reader puts in a million entries in no time, and they lie in memory. With `asyncio.Queue(maxsize=100)` the reader has to wait at `await q.put(url)` when a hundred are in it. It goes on when a worker has taken one. So the slow side sets the pace of the fast one. This is called back pressure.",
          "There is a second effect that is easy to miss. `await q.put(x)` on an unlimited queue never waits, so it never gives the turn away. A reader that only puts would hold the loop until the file is at its end, and no worker could begin. With `maxsize` the turns come by themselves. If you would rather lose something than wait, use `put_nowait` and handle `asyncio.QueueFull`. PriorityQueue and LifoQueue exist as well."],
      c: ["key","`maxsize` makes the fast producer wait for the slow consumers."], on: ["queue"], o: {"mem":{"l":"A queue with a limit","c":["queue is full, 100 entries","put() waits","a worker takes one, on it goes"],"hl":[2]}},
      f: [["queue","mem","good","put() waits"]], note: "q = asyncio.Queue(maxsize=100)", m: ["queue is full, 100 entries","put() waits","a worker takes one, on it goes"] },
    { tag: "SOLUTION", n: "Closing time", h: "How do the workers know that it is over?", v: "Python 3.13", 
      p: ["The file is at its end, but the twenty workers still wait at `await q.get()`, and the TaskGroup around them waits for the workers. The program does not end. Since 3.13 the queue can be closed: `q.shutdown()`. After that, `put` raises `asyncio.QueueShutDown`. `get` still hands out what is left and raises the same error only when the queue is empty. Each worker catches it around its loop and returns, and the group is done.",
          "With `q.shutdown(immediate=True)` the rest is thrown away and all waiting tasks wake up at once; this is the emergency exit. Before 3.13 there were two ways, and you will still meet them. Either put one `None` per worker into the queue as a sign, and whoever reads it stops. Or wait with `await q.join()` until everything is done, and then cancel the workers. Both are correct, but easy to get wrong when a worker dies."],
      c: ["key","`q.shutdown()`: no more in, the rest still comes out, then QueueShutDown."], on: ["queue"], o: {"mem":{"l":"Closing time","c":["the reader is done","q.shutdown()","workers empty the queue and return"],"hl":[2]}},
      f: [["queue","mem","good","q.shutdown()"]], note: "except asyncio.QueueShutDown: return", m: ["the reader is done","q.shutdown()","workers empty the queue and return"] },
    { tag: "PROBLEM", n: "The join that never ends", h: "Why does the crawler hang?", 
      p: ["`await q.join()` waits until `task_done()` has been called as often as `put`. A worker takes an address, the request fails with an error that nobody catches, the worker ends, and `task_done()` was never called. The counter never reaches zero, and `join` waits for ever. If the workers were started with a bare `create_task`, you do not even see the error. Nineteen workers finish the rest, then everything stands still.",
          "Three habits prevent it. Start the workers in a TaskGroup, so that a dead worker brings down the whole and shows its error. Put `task_done()` into a `finally`, directly after the `get`. And catch the expected errors of a single address inside the loop, so that a bad address costs only itself. With `shutdown` you often need neither `join` nor `task_done`: the end of the group already says that everything has been worked off."],
      c: ["warn","A worker that dies without `task_done()` makes `join()` wait for ever."], bad: ["queue"], o: {"mem":{"l":"The join that never ends","c":["a worker dies","one task_done() is missing","join() never returns"],"hl":[2]}},
      f: [["queue","mem","bad","one task_done() is missing"]], note: "finally: q.task_done()", m: ["a worker dies","one task_done() is missing","join() never returns"] },
    { tag: "INTERVIEW", n: "Ten per second", h: "How do you build a rate limiter?", 
      p: ["A favourite task at the whiteboard. Take a token bucket: it holds up to ten tokens, and every 100 ms a new one drops in. Each request takes one; if the bucket is empty, it waits until the next one is due. You do not need a background task for this. Store the number and the time of the last look, and calculate on each call how many have been added since: `tokens = min(10, tokens + elapsed * rate)`.",
          "The interesting part is the waiting. If fifty tasks find the bucket empty, all of them calculate the same time, wake up together, and forty-nine go wrong. So put an `asyncio.Lock` around looking and waiting. Then only the first in the line sleeps, the others wait in fair order at the lock. And say what it does not do: it counts for this process only. With four server processes you need a common place, for example Redis."],
      c: ["key","A token bucket is arithmetic with a clock, and a lock that keeps the line in order."], on: ["lock"], o: {"mem":{"l":"Ten per second","c":["bucket empty","the first sleeps, holding the lock","the others follow in order"],"hl":[2]}},
      f: [["lock","mem","good","the first sleeps, holding the lock"]], note: "tokens = min(size, tokens + elapsed * rate)", m: ["bucket empty","the first sleeps, holding the lock","the others follow in order"] },
    { tag: "RECAP", n: "One login", h: "What does the crawler look like now?", 
      p: ["One reader puts addresses into a queue with a hundred places. Twenty workers in a TaskGroup take them out. The token is fetched by one task, under a lock and with a second look. A semaphore keeps the five connections, a bucket the ten requests per second. At the end the reader calls `shutdown()`, the workers empty the queue, and the group ends. The service has not complained since, and the log shows one login every ten minutes.",
          "In a review go from `await` to `await` and ask at each one: which shared knowledge do I have in my hand, and is it still true afterwards? If no `await` lies between looking and acting, leave the lock out; it would only confuse. If you find a lock from `threading`, look for an `await` in its block. And ask of each queue: does it have a limit, and who closes it?"],
      c: ["key","Look for `await` between looking and acting. Only there you need a lock."], on: ["crawl"], o: {"mem":{"l":"One login","c":["1 reader, 20 workers, 1 token","limits at every place","one login every ten minutes"],"hl":[2]}},
      f: [["crawl","mem","good","limits at every place"]], note: "async with lock, limit: ...", m: ["1 reader, 20 workers, 1 token","limits at every place","one login every ten minutes"],
      table: [["You want","Use"],["one at a time across an await","asyncio.Lock"],["at most n at a time","BoundedSemaphore(n)"],["at most n per second","token bucket, aiolimiter"],["hand over work, slow down the producer","Queue(maxsize=n), shutdown()"],["“it has happened”","Event"],["one single result","Future, or a shared Task"],["threads and tasks together","run_coroutine_threadsafe"]] },
  ],
  code: { title: 'PYTHON', name: "one_login.py", src: `import asyncio

class Service:
    def __init__(self):
        self.logins, self.token, self.lock = 0, None, asyncio.Lock()

    async def login(self):
        self.logins += 1
        n = self.logins
        await asyncio.sleep(0.02)
        return f"token-{n}"

    async def naive(self):
        if self.token is None:                 # look
            self.token = await self.login()    # others run here
        return self.token

    async def locked(self):
        if self.token is None:
            async with self.lock:
                if self.token is None:         # look again!
                    self.token = await self.login()
        return self.token

class SingleFlight(Service):
    task = None
    async def shared(self):
        if self.task is None:                  # no await before the next line
            self.task = asyncio.create_task(self.login())
        return await self.task

async def main():
    for cls, name in [(Service, "naive"), (Service, "locked"), (SingleFlight, "shared")]:
        s = cls()
        got = await asyncio.gather(*(getattr(s, name)() for _ in range(50)))
        print(f"{name:7} logins: {s.logins:2}  different tokens: {len(set(got))}")

await main()`, out: `naive   logins: 50  different tokens: 50
locked  logins:  1  different tokens: 1
shared  logins:  1  different tokens: 1
` },
  codes: [{ title: 'PYTHON', name: "crawler.py", src: `import asyncio

inside = most = 0

async def fetch(url, limit):
    global inside, most
    async with limit:
        inside += 1
        most = max(most, inside)
        await asyncio.sleep(0.005)
        inside -= 1
    if url == 7:
        raise ConnectionError(url)
    return url * 10

async def reader(q, n):
    for url in range(n):
        await q.put(url)                       # waits while the queue is full
    q.shutdown()                               # 3.13: nothing more will come

async def worker(q, limit, prices, failed):
    try:
        while True:
            url = await q.get()
            try:
                prices[url] = await fetch(url, limit)
            except ConnectionError:
                failed.append(url)             # costs only this address
    except asyncio.QueueShutDown:
        return

async def main():
    q, limit = asyncio.Queue(maxsize=4), asyncio.BoundedSemaphore(3)
    prices, failed = {}, []
    async with asyncio.TaskGroup() as tg:
        tg.create_task(reader(q, 30))
        for _ in range(6):
            tg.create_task(worker(q, limit, prices, failed))
    print("prices:", len(prices), "failed:", failed, "most at once:", most)
    try:
        q.put_nowait(99)
    except asyncio.QueueShutDown:
        print("the queue is closed")

await main()`, out: `prices: 29 failed: [7] most at once: 3
the queue is closed
` }, { title: 'PYTHON', name: "token_bucket.py", src: `import asyncio

class Bucket:
    def __init__(self, size, rate):
        self.size, self.rate, self.tokens = size, rate, size
        self.lock, self.last = asyncio.Lock(), None

    async def take(self):
        now = asyncio.get_running_loop().time
        async with self.lock:                  # one sleeps, the others stand in line
            while True:
                t = now()
                if self.last is not None:
                    self.tokens = min(self.size, self.tokens + (t - self.last) * self.rate)
                self.last = t
                if self.tokens >= 1:
                    self.tokens -= 1
                    return
                await asyncio.sleep((1 - self.tokens) / self.rate)

async def main():
    bucket, order = Bucket(size=3, rate=20), []

    async def request(i):
        await bucket.take()
        order.append(i)

    start = asyncio.get_running_loop().time()
    await asyncio.gather(*(request(i) for i in range(9)))
    seconds = asyncio.get_running_loop().time() - start
    print("in order:", order == list(range(9)))
    print("3 at once, 6 more at 20 per second:", 0.25 < seconds < 0.9)

await main()`, out: `in order: True
3 at once, 6 more at 20 per second: True
` }],
  quiz: [["`if cache is None: cache = await load()` runs in 50 tasks. How often is `load()` called?",["Once","Up to 50 times","Never"],1,"Each task looks before the first one has finished. The gap is the `await`."],["What happens with `with threading.Lock():` and an `await` inside, when a second task wants the lock?",["It waits, others go on","The whole thread sleeps, and the holder can never go on","RuntimeError"],1,"A thread lock knows no tasks. Use `asyncio.Lock`, or no `await` in the block."],["What does `await q.get()` do after `q.shutdown()`?",["It raises at once","It still gives out the rest, then it raises QueueShutDown","It returns None"],1,"Only `shutdown(immediate=True)` throws the rest away."]],
  cheat: ["A race in asyncio: shared knowledge → `await` → act on it. Without an `await` in between no lock is needed.","`async with lock:` then look again. Or store the task: `self.task = asyncio.create_task(load())`, all await it.","`asyncio.Lock`: fair, not reentrant, one loop, one thread. Never `threading.Lock` across an `await`.","`BoundedSemaphore(5)`: at most 5 at once, one common object. Per second: token bucket.","`Queue(maxsize=100)`: `put` waits when it is full, so the producer is slowed down.","`q.shutdown()` (3.13): the rest still comes out, then `asyncio.QueueShutDown`. `immediate=True` throws it away.","`task_done()` in `finally`, otherwise `join()` hangs. Workers belong in a TaskGroup.","From a thread: `asyncio.run_coroutine_threadsafe(coro, loop)`."],
}),
/* == end async-sync-primitives == */
/* == async-iterators-context == */
'async-iterators-context': lesson({
  min: 30,
  learn: ["Say what `async for` and `async with` do step by step","Write an async generator for a paged source","Close generators in time with `aclosing`","Build context managers with `asynccontextmanager` and `AsyncExitStack`","Connect generators to a pipeline, and make it faster with a queue","Explain why a `yield` inside a TaskGroup or a timeout is dangerous"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","Order service","db","gives 100 orders per page"],["gen","Async generator","bolt","waits and yields"],["ctx","async with","shield","opens and closes"],["use","Report","chart","takes order after order"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The endless list", h: "How do you read what comes in portions?", 
      p: ["A report goes over all orders of a year. The service gives them out in pages of a hundred, and each page is a request that takes 50 ms. The code that writes the report does not want to know about pages. It wants to say: for each order, do this. With an ordinary generator that is easy, but an ordinary generator cannot `await`. While it fetched the next page, the whole loop would stand still.",
          "If you load all pages first and return a list, the report waits a minute for its first line and holds a million orders in memory. What we need is a loop that may wait between two elements. That is `async for`. And its sister, `async with`, is a block that may wait when it is entered and left, for example to open a connection. Both look harmless. The hard part is the end: who closes the connection when somebody leaves the loop early?"],
      c: ["key","`async for`: may wait before each element. `async with`: may wait at the start and at the end."], on: ["src"], o: {"mem":{"l":"The endless list","c":["pages of 100, 50 ms each","order after order","without holding up the loop"],"hl":[2]}},
      f: [["src","mem","good","order after order"]], note: "async for order in orders(2026):", m: ["pages of 100, 50 ms each","order after order","without holding up the loop"] },
    { tag: "THEORY", n: "What the loop does", h: "How does `async for` work inside?", 
      p: ["You know the ordinary `for`: it calls `iter(x)` and then `next(it)` again and again, until StopIteration comes. `async for` is the same with other names. It calls `x.__aiter__()`, which is an ordinary method, and then `await it.__anext__()` for each element, until StopAsyncIteration comes. The difference is the word `await`: before each element the task may wait, and the loop can run others.",
          "So any class with these two methods can be used. In practice you hardly ever write them, because an async generator does it for you, as the next step shows. But you need the names to read error messages: “'async for' requires an object with __aiter__ method, got list” means that you used `async for` on something that is an ordinary list. The other way round, “'async_generator' object is not iterable” says that the `async` is missing in front of the `for`."],
      c: ["key","`async for x in it` is a loop around `x = await it.__anext__()`."], on: ["use"], o: {"mem":{"l":"What the loop does","c":["__aiter__()","await __anext__(), again and again","StopAsyncIteration ends it"],"hl":[2]}},
      f: [["use","mem","good","await __anext__(), again and again"]], note: "order = await anext(it)", m: ["__aiter__()","await __anext__(), again and again","StopAsyncIteration ends it"] },
    { tag: "SOLUTION", n: "A generator that waits", h: "How do you hide the pages?", 
      p: ["Write `async def` and use `yield` inside: this is an async generator. `async def orders(year): page = 1; while rows := await fetch(year, page): for r in rows: yield r; page += 1`. The report simply says `async for order in orders(2026)`. The generator runs up to the first `yield`, hands over an order and sleeps until the next one is wanted. Only when the hundred orders of a page are used up does it fetch the next page.",
          "So at any moment there is only one page in memory, and the first line of the report appears after 50 ms. Note the call: `orders(2026)` has no `await`, since it gives you a generator and not a result. An `await` belongs only to coroutines. And an async generator cannot `return` a value; a bare `return` ends it. There is also no `yield from`: to pass on another async generator you write a small loop."],
      c: ["key","`async def` with `yield` is an async generator. Call it without `await`, read it with `async for`."], on: ["gen"], o: {"mem":{"l":"A generator that waits","c":["fetch page 1","yield 100 times","fetch page 2, only when it is needed"],"hl":[2]}},
      f: [["gen","mem","good","yield 100 times"]], note: "async def orders(year): ... yield order", m: ["fetch page 1","yield 100 times","fetch page 2, only when it is needed"] },
    { tag: "PROBLEM", n: "It is not faster", h: "Does `async for` run in parallel?", 
      p: ["Many people read “async” and expect speed. `async for order in orders(): await save(order)` handles one order after the other. The next element is asked for only when the body of the loop is done. If fetching takes 50 ms and saving 10 ms, a page with a hundred orders needs a bit more than a second, no matter how much `async` there is in it. Only other tasks profit, since they can run while this one waits.",
          "That is not a mistake but the meaning of a loop: one after the other, in order. If you want to save several at the same time, you have to say so, with tasks. For a small number you can start them in a TaskGroup, for a long stream you use workers with a queue. The generator is then the producer: `async for order in orders(): await q.put(order)`. A later step does exactly this."],
      c: ["warn","`async for` waits politely, but it handles one element after the other."], bad: ["use"], o: {"mem":{"l":"It is not faster","c":["100 orders, 10 ms each","async for ... await save()","one second, one by one"],"hl":[2]}},
      f: [["use","mem","bad","async for ... await save()"]], note: "async for o in orders(): await save(o)   # sequential", m: ["100 orders, 10 ms each","async for ... await save()","one second, one by one"] },
    { tag: "PROBLEM", n: "Left early", h: "Who closes the connection after a `break`?", 
      p: ["The generator opens a connection and closes it in a `finally`. The report looks for the first unpaid order and then does `break`. Now the generator stands at its `yield`, half finished. With an ordinary generator Python closes it as soon as nobody refers to it any more. An async one needs an `await` for its cleanup, and the garbage collector cannot wait. So it hands the generator over to the event loop, which closes it some time later, in a task of its own.",
          "“Some time later” is the trouble. Your next line runs while the connection is still open. The cleanup runs in another task, so a ContextVar has another value there, and a time limit no longer applies. If the generator is still stored in a variable, for example because of an exception with its traceback, it stays open for longer. At the end `asyncio.run` closes the rest, but in a server the end comes only with the next release."],
      c: ["warn","After `break` an async generator is not closed at once. Its `finally` runs later, elsewhere."], bad: ["gen"], o: {"mem":{"l":"Left early","c":["break after the first hit","the generator stands at its yield","the connection stays open"],"hl":[2]}},
      f: [["gen","mem","bad","the generator stands at its yield"]], note: "async for o in orders(): if o.unpaid: break", m: ["break after the first hit","the generator stands at its yield","the connection stays open"] },
    { tag: "SOLUTION", n: "Close it yourself", h: "How do you make the end certain?", v: "Python 3.10", 
      p: ["`async with aclosing(orders(2026)) as it:` from the module `contextlib` solves it. Inside you write your `async for order in it`. When the block is left, by `break`, by `return`, by an error or at its normal end, `aclosing` calls `await it.aclose()`. This throws a GeneratorExit into the generator at its `yield`, the `finally` runs, and only when it is done does your program go on. Everything happens in your own task and at a place that you can see.",
          "Do you always need it? If the loop runs to the end, no, since the generator then cleans up after itself. If it can be left early, yes, as soon as the generator holds something: a connection, a file, a lock, a cursor. A second way is often even nicer: the generator does not open anything itself. The caller opens the connection with `async with` and hands it in. Then the owner is clear, and an open generator does no harm."],
      c: ["key","Whoever may leave the loop early wraps the generator in `aclosing`."], on: ["ctx"], o: {"mem":{"l":"Close it yourself","c":["async with aclosing(gen) as it","break","aclose() runs now, in your task"],"hl":[2]}},
      f: [["ctx","mem","good","break"]], note: "async with aclosing(orders(2026)) as it:", m: ["async with aclosing(gen) as it","break","aclose() runs now, in your task"] },
    { tag: "THEORY", n: "A door that waits", h: "How does `async with` work?", 
      p: ["`async with x as y:` calls `y = await x.__aenter__()`, runs the block, and then calls `await x.__aexit__(...)`, in the case of an error too. It is the ordinary `with`, but opening and closing may wait: getting a connection from the pool, starting a transaction, saying goodbye to a server. If `__aexit__` returns something true, the error is swallowed. You have used it already: Lock, Semaphore, TaskGroup and `timeout` are all such objects.",
          "Mostly you write it as a function: `@asynccontextmanager` above an async generator with exactly one `yield`. What stands before it opens, what comes after it closes. The `yield` must be in a `try`, and the closing in a `finally`, or it is left out after an error. Cancelling comes in here too, as a CancelledError at the `yield`. So a well-built context manager makes cancelling harmless for everybody who uses it."],
      c: ["key","Before the `yield` open, after it close, and the closing in a `finally`."], on: ["ctx"], o: {"mem":{"l":"A door that waits","c":["__aenter__: get a connection","your block","__aexit__: give it back, in any case"],"hl":[2]}},
      f: [["ctx","mem","good","your block"]], note: "@asynccontextmanager", m: ["__aenter__: get a connection","your block","__aexit__: give it back, in any case"] },
    { tag: "CONCEPT", n: "A stack of doors", h: "What if you do not know how many?", 
      p: ["The report writes one file for each country, and which countries there are you only know when the program runs. You cannot write down the `async with` lines in advance. An `AsyncExitStack` collects them: `conn = await stack.enter_async_context(connect(c))` opens one and remembers its closing. When the block of the stack is left, everything is closed, the last one first. If opening the third fails, the first two are still closed properly.",
          "There are more uses. `stack.push_async_callback(f, x)` remembers any cleanup, even without a context manager. `stack.pop_all()` hands everything over to a new stack, for example when the opening has succeeded and the resources should live on in an object. This is how you write a class that opens several things in its `__aenter__` without a leak: everything goes into a local stack first, and only when all has worked is it moved to `self`."],
      c: ["key","`AsyncExitStack` opens as many as you like and closes them in reverse order."], on: ["ctx"], o: {"mem":{"l":"A stack of doors","c":["open de, fr, it","an error somewhere","close it, fr, de"],"hl":[2]}},
      f: [["ctx","mem","good","an error somewhere"]], note: "conn = await stack.enter_async_context(connect(c))", m: ["open de, fr, it","an error somewhere","close it, fr, de"] },
    { tag: "CASE", n: "A line of generators", h: "How do you connect small steps?", 
      p: ["Reading, picking out, putting into groups of fifty, writing. Each step can be a small async generator that takes another one as its input: `unpaid(orders(2026))`, and around it `batched(…, 50)`. The last one, the report, pulls. It asks for a group, `batched` asks for orders until it has fifty, `unpaid` asks until one fits, `orders` fetches a page. Nothing runs ahead, and each part can be tested alone with a tiny source.",
          "You have to write the helpers yourself, since `itertools` does not know `async for`, and `itertools.batched` works for ordinary iterables only. Short comprehensions do exist: `[o async for o in it if o.unpaid]`. Remember the closing: `aclosing` around the last generator closes only this one. The inner ones are left to the garbage collector, unless each stage closes its source itself. So long chains with resources are often better served by queues and tasks."],
      c: ["key","Each stage pulls from the one before. The last one sets the pace."], on: ["gen"], o: {"mem":{"l":"A line of generators","c":["report wants 50","batched pulls, unpaid filters","orders fetches a page"],"hl":[2]}},
      f: [["gen","mem","good","batched pulls, unpaid filters"]], note: "async for group in batched(unpaid(orders(2026)), 50):", m: ["report wants 50","batched pulls, unpaid filters","orders fetches a page"] },
    { tag: "PROBLEM", n: "A yield in the wrong place", h: "Why must you not `yield` inside a TaskGroup?", 
      p: ["An idea that nearly everybody has once: a generator that opens a TaskGroup inside, starts loaders in it and yields the results as they come. It seems to work. But at the `yield` the generator is left while the group is still open. The group believes that the code in its block is the generator. In truth the code of the caller is running at this moment. If a loader fails, the group cancels the task of the caller, somewhere, in the middle of a line that has nothing to do with it.",
          "The same goes for `async with asyncio.timeout(5): yield x`. The clock runs on while the caller is busy with the element, and then the caller is hit by a CancelledError. If the generator is closed by the garbage collector in another task, the block is left in a task that never entered it, and you get a RuntimeError. PEP 789 describes the problem in detail. In a function with `@asynccontextmanager` it is allowed, because there the block of the caller really lies inside."],
      c: ["warn","No `yield` inside a TaskGroup or a `timeout` of an async generator."], bad: ["gen"], o: {"mem":{"l":"A yield in the wrong place","c":["yield inside the group","the caller’s code runs","a loader fails: the caller is cancelled"],"hl":[2]}},
      f: [["gen","mem","bad","the caller’s code runs"]], note: "async with asyncio.TaskGroup() as tg: yield x   # don’t", m: ["yield inside the group","the caller’s code runs","a loader fails: the caller is cancelled"] },
    { tag: "SOLUTION", n: "Loading ahead", h: "How does the pipeline get faster?", 
      p: ["While the report writes, the next page could already be on its way. For this you need a second task and a queue between the two: the loader puts, the report takes. With `Queue(maxsize=2)` it stays at most two pages ahead. And who owns the task? Not the generator, as we have just seen, but a context manager: `async with prefetch(orders(2026)) as it:`. Its block encloses the TaskGroup, and leaving it ends the loader.",
          "Inside, the loader runs `async for x in source: await q.put(x)` and then `q.shutdown()`. The generator for the caller only reads from the queue and holds nothing. So the caller may leave early: the context manager cancels the loader, and everything is closed. The same form serves to mix several sources into one stream, one loader for each. Look at the second program: with a page time of 50 ms and work of 50 ms, the time falls nearly to half."],
      c: ["key","A context manager owns the tasks, a simple generator hands out the results."], on: ["use"], o: {"mem":{"l":"Loading ahead","c":["loader → queue(2) → report","load and write overlap","nearly half the time"],"hl":[2]}},
      f: [["use","mem","good","load and write overlap"]], note: "async with prefetch(orders(2026)) as it:", m: ["loader → queue(2) → report","load and write overlap","nearly half the time"] },
    { tag: "INTERVIEW", n: "Generator or coroutine?", h: "What do they ask about it?", 
      p: ["“What is the difference between `async def` with `return` and with `yield`?” The first is a coroutine function: you await it and get one value. The second is an async generator function: you do not await it, but walk over it. Forget the difference, and you get “'async_generator' object can't be awaited”. “And when is it cleaned up?” Now you can tell the story of the `break`, and of `aclosing`. Few candidates know it.",
          "A third favourite: “How do you read the first element only?” With `await anext(it)`, since 3.10, or `await anext(it, None)` with a default, and then `aclose()`. And: “Can two tasks read from the same generator?” No. If one calls `anext` while another is still waiting in it, there is a RuntimeError: “asynchronous generator is already running”. Several readers need a queue in between. That is also the answer for sharing the work."],
      c: ["key","Coroutine: one value, `await`. Async generator: many values, `async for`, one reader."], on: ["gen"], o: {"mem":{"l":"Generator or coroutine?","c":["await orders()","TypeError","async for, or anext()"],"hl":[2]}},
      f: [["gen","mem","good","TypeError"]], note: "first = await anext(it, None)", m: ["await orders()","TypeError","async for, or anext()"] },
    { tag: "RECAP", n: "The report is ready", h: "Which form for which purpose?", 
      p: ["The report now reads like a sentence. `orders` hides the pages, `prefetch` loads two pages ahead, `aclosing` closes when the search ends early, and the connection belongs to the caller. In the review there are two questions. Can this loop be left before its end? Then somebody must close the generator. Is there a `yield` inside a group, a timeout or a lock? Then the caller’s code runs inside it, and that is hardly ever intended.",
          "Remember the picture of ownership. A context manager owns things and has a clear end. A generator hands things out and may stand still for a long time. If a generator starts to own connections and tasks, turn it into a context manager that gives you a generator. This little shift solves most of the trouble with async generators, and libraries such as httpx do the same with `async with client.stream(...) as r`."],
      c: ["key","Context managers own, generators hand out."], on: ["use"], o: {"mem":{"l":"The report is ready","c":["may the loop be left early?","who owns the connection?","aclosing, or a context manager"],"hl":[2]}},
      f: [["use","mem","good","who owns the connection?"]], note: "async with client.stream(\"GET\", url) as r: async for line in r.aiter_lines():", m: ["may the loop be left early?","who owns the connection?","aclosing, or a context manager"],
      table: [["You want","Use"],["element after element, with waiting","async for over an async generator"],["only the first one","await anext(it, None), then aclose()"],["leave early","async with aclosing(gen) as it"],["open and close with waiting","@asynccontextmanager"],["an unknown number of resources","AsyncExitStack"],["load ahead, mix sources","context manager + TaskGroup + Queue"]] },
  ],
  code: { title: 'PYTHON', name: "orders.py", src: `import asyncio
from contextlib import aclosing

log = []

async def fetch(page):
    await asyncio.sleep(0.005)
    log.append(f"page {page}")
    return [page * 10 + i for i in range(3)] if page <= 3 else []

async def orders():
    log.append("open")
    try:
        page = 1
        while rows := await fetch(page):
            for row in rows:
                yield row
            page += 1
    finally:
        await asyncio.sleep(0)                 # closing may wait, too
        log.append("closed")

async def main():
    print([o async for o in orders()])
    print(log)

    log.clear()
    async with aclosing(orders()) as it:
        async for o in it:
            if o == 11:
                break
    log.append("next line")
    print(log)                                 # closed before the next line

    log.clear()
    it = orders()
    async for o in it:
        if o == 11:
            break
    log.append("next line")
    print(log)                                 # still open!
    await it.aclose()
    print(log[-1])

await main()`, out: `[10, 11, 12, 20, 21, 22, 30, 31, 32]
['open', 'page 1', 'page 2', 'page 3', 'page 4', 'closed']
['open', 'page 1', 'closed', 'next line']
['open', 'page 1', 'next line']
closed
` },
  codes: [{ title: 'PYTHON', name: "prefetch.py", src: `import asyncio, time
from contextlib import asynccontextmanager

async def pages(n, seconds):
    for page in range(n):
        await asyncio.sleep(seconds)           # the request
        yield page

@asynccontextmanager
async def prefetch(source, ahead=2):
    q = asyncio.Queue(maxsize=ahead)

    async def load():
        async for x in source:
            await q.put(x)
        q.shutdown()

    async def read():                          # owns nothing, may be left early
        try:
            while True:
                yield await q.get()
        except asyncio.QueueShutDown:
            return

    async with asyncio.TaskGroup() as tg:      # yield here is fine: a context manager
        loader = tg.create_task(load())
        yield read()
        loader.cancel()                        # nothing more is needed

async def report(it):
    out = []
    async for page in it:
        await asyncio.sleep(0.05)              # the work with one page
        out.append(page)
    return out

async def main():
    t = time.perf_counter()
    print(await report(pages(6, 0.05)))
    slow = time.perf_counter() - t

    t = time.perf_counter()
    async with prefetch(pages(6, 0.05)) as it:
        print(await report(it))
    fast = time.perf_counter() - t
    print("overlapping is faster:", fast < slow * 0.8)

    async with prefetch(pages(1000, 0.001)) as it:
        async for page in it:
            if page == 3:
                break
    print("left early, tasks running:", len(asyncio.all_tasks()))

await main()`, out: `[0, 1, 2, 3, 4, 5]
[0, 1, 2, 3, 4, 5]
overlapping is faster: True
left early, tasks running: 1
` }, { title: 'PYTHON', name: "many_doors.py", src: `import asyncio
from contextlib import AsyncExitStack, asynccontextmanager

@asynccontextmanager
async def connect(country):
    if country == "xx":
        raise ConnectionError(country)
    print("open", country)
    try:
        yield country.upper()
    finally:
        await asyncio.sleep(0)
        print("close", country)

async def open_all(countries):
    async with AsyncExitStack() as stack:
        conns = [await stack.enter_async_context(connect(c)) for c in countries]
        stack.push_async_callback(asyncio.sleep, 0)
        print("work with", conns)

async def main():
    await open_all(["de", "fr"])
    print("---")
    try:
        await open_all(["de", "fr", "xx"])     # the third one fails
    except ConnectionError as e:
        print("failed:", e)

await main()`, out: `open de
open fr
work with ['DE', 'FR']
close fr
close de
---
open de
open fr
close fr
close de
failed: xx
` }],
  quiz: [["`async for x in gen(): await save(x)`: how many `save` calls run at the same time?",["As many as there are elements","One","Ten"],1,"The next element is asked for only when the body is done. For more you need tasks."],["A loop over an async generator is left with `break`. When does its `finally` run?",["Immediately, before the next line","Later, when the event loop closes the generator, unless you use `aclosing`","Never"],1,"The garbage collector cannot await, so it hands the generator to the loop."],["Why is `async with asyncio.TaskGroup() as tg: ... yield x` in an async generator dangerous?",["It is a SyntaxError","The caller’s code runs inside the open group and may be cancelled by it","The tasks never start"],1,"The group cancels the task that is at work in its block, and that is the caller."]],
  cheat: ["`async for x in it` = `x = await it.__anext__()` until StopAsyncIteration. One after the other, not parallel.","Async generator: `async def` + `yield`. Call it without `await`. No `return value`, no `yield from`.","`async with aclosing(gen()) as it:` (3.10) when the loop may be left early.","`first = await anext(it, None)` · `[x async for x in it if ok(x)]`.","`@asynccontextmanager`: open, `try: yield x`, `finally:` close.","`AsyncExitStack`: `await stack.enter_async_context(cm)`, closes in reverse order.","No `yield` inside a TaskGroup or timeout, except in a context manager.","Loading ahead: context manager owns TaskGroup + `Queue(maxsize=n)`, a plain generator reads from it."],
}),
/* == end async-iterators-context == */
/* == asyncio-debugging == */
'asyncio-debugging': lesson({
  min: 30,
  learn: ["Find a forgotten `await` and a lost error","Switch on debug mode and read its messages","Measure how long the event loop stands still","See with `asyncio ps` and `pstree` where each task is waiting","Write tests that await, with `AsyncMock` for the partners","Test time limits and races without `sleep`"],
  met: ["Input", "Operation", "Result"],
  boxes: [["svc","Order service","user","slow, sometimes hangs"],["loop","Event loop","clock","runs one step at a time"],["tool","Tools","tool","debug mode, ps, pstree"],["test","Tests","check","await, fakes, events"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "It just stands there", h: "Where do you begin to look?", 
      p: ["The order service answers slowly, and now and then a request never comes back. The processor has nothing to do, the log shows no error, and a restart helps for some hours. With threads you would look at the stacks of all threads. Here there is one thread, and its stack shows only that the event loop is waiting. The two hundred tasks that are waiting for something do not appear in it, because a waiting task is not on any stack.",
          "So asyncio needs its own tools. This lesson goes through the typical diseases one by one: a forgotten `await`, a call that holds up everybody, a task that waits for ever, an error that nobody sees. For each there is a tool that shows it in a minute, if you know it. The second half is about tests, for the best moment to find such a mistake is before the customer does."],
      c: ["key","A waiting task is on no stack. You need tools that know the tasks."], on: ["svc"], o: {"mem":{"l":"It just stands there","c":["200 tasks are waiting","the stack of the thread","shows only the event loop"],"hl":[2]}},
      f: [["svc","mem","good","the stack of the thread"]], note: "the loop waits in select()", m: ["200 tasks are waiting","the stack of the thread","shows only the event loop"] },
    { tag: "PROBLEM", n: "The forgotten word", h: "What happens if you forget `await`?", 
      p: ["`save(order)` without `await` runs without an error, and nothing is saved. The call of a coroutine function only makes a coroutine object, and as nobody uses it, it is thrown away. Python notices this when the object is deleted, and prints “RuntimeWarning: coroutine 'save' was never awaited”. A warning, not an error, somewhere among other lines of the log. The program goes on, and the tests are green if they do not look into the database.",
          "A sister of it is even quieter: `if is_paid(order):` with a coroutine function. A coroutine object is always true, so every order counts as paid. A type checker finds both, mypy with the rule `unused-coroutine` and Pyright with `reportUnusedCoroutine`. In the tests turn the warning into an error, in pytest with `filterwarnings = [\"error\"]`. So a forgotten `await` can no longer reach the main branch, and you never have to search for it again."],
      c: ["warn","A coroutine without `await` does nothing, and an `if` takes it for True."], bad: ["svc"], o: {"mem":{"l":"The forgotten word","c":["save(order)","only an object","“was never awaited”, and nothing is saved"],"hl":[2]}},
      f: [["svc","mem","bad","only an object"]], note: "if is_paid(order):   # always true!", m: ["save(order)","only an object","“was never awaited”, and nothing is saved"] },
    { tag: "SOLUTION", n: "The strict mode", h: "What does debug mode tell you?", 
      p: ["`asyncio.run(main(), debug=True)` or the variable `PYTHONASYNCIODEBUG=1` switches it on; `python -X dev` does it too, together with other checks. Now the loop looks more closely. It reports each step that has held it up for more than 100 ms, with the name of the task and the line. It remembers where each coroutine was created, so the warning about the forgotten `await` also shows the place. And it raises an error if another thread calls `loop.call_soon` directly.",
          "The threshold is an attribute: `loop.slow_callback_duration = 0.05`. Debug mode costs speed, since it notes a stack for every task. So it belongs on your own computer, in the tests, and perhaps for an hour on one server of many, but not everywhere for ever. The messages come through the logger `asyncio`. If you have set your log level to ERROR, you do not see them, because slow steps are reported as a warning."],
      c: ["key","Debug mode reports slow steps, forgotten awaits with their origin, and calls from a foreign thread."], on: ["tool"], o: {"mem":{"l":"The strict mode","c":["PYTHONASYNCIODEBUG=1","a step takes 151 ms","“Executing <Task name='report' …> took 0.151 seconds”"],"hl":[2]}},
      f: [["tool","mem","good","a step takes 151 ms"]], note: "python -X dev app.py", m: ["PYTHONASYNCIODEBUG=1","a step takes 151 ms","“Executing <Task name='report' …> took 0.151 seconds”"] },
    { tag: "THEORY", n: "One holds up all", h: "Why does a health check time out?", 
      p: ["The loop runs one step after the other: a step goes from one `await` to the next. While `json.loads` works on 40 MB, or `requests.get` waits for an answer, or a password is hashed, nobody else gets a turn. A hundred requests that would need 2 ms each now wait for half a second. The health check does not get through either, the platform takes the server for dead and restarts it. The one who caused it looks harmless in the statistics: one slow request among many.",
          "The usual culprits: a library without asyncio such as `requests` or an old database driver, `time.sleep`, large JSON files, regular expressions with an explosion of attempts, hashing, templates with thousands of rows, and also a `print` or log into a slow terminal. The way out is `await asyncio.to_thread(f)` for blocking calls, a process pool for calculations, and small portions with `await asyncio.sleep(0)` for long loops. First find the place, then repair it."],
      c: ["warn","From one `await` to the next the loop belongs to one task alone."], bad: ["loop"], o: {"mem":{"l":"One holds up all","c":["one step takes 500 ms","100 others wait","the health check times out"],"hl":[2]}},
      f: [["loop","mem","bad","100 others wait"]], note: "requests.get(url)   # in a coroutine: all stand still", m: ["one step takes 500 ms","100 others wait","the health check times out"] },
    { tag: "CONCEPT", n: "The pulse", h: "How do you measure it in production?", 
      p: ["A small task can feel the pulse of the loop. It sleeps for 100 ms, looks at the clock, and compares. If 140 ms have passed, the loop was 40 ms late, because others held it up. This number is called loop lag, and it belongs into your monitoring beside the response time. A healthy service stays below a few milliseconds. If the lag rises together with the response time, the cause is in your own process. If only the response time rises, it is outside, for example in the database.",
          "The code is five lines long, and the cost is nothing. When the lag is high, a second step helps: a watcher in an ordinary thread, which notices that the pulse has stopped, and at this very moment writes down the stack of the main thread with `faulthandler.dump_traceback()` or `sys._current_frames()`. So you see the guilty line at work, and not only that something was slow. Profilers such as py-spy do the same from outside."],
      c: ["key","Loop lag: how much later than planned a sleeping task wakes up."], on: ["loop"], o: {"mem":{"l":"The pulse","c":["sleep(0.1)","140 ms have passed","40 ms lag: somebody blocks"],"hl":[2]}},
      f: [["loop","mem","good","140 ms have passed"]], note: "lag = loop.time() - start - 0.1", m: ["sleep(0.1)","140 ms have passed","40 ms lag: somebody blocks"] },
    { tag: "SOLUTION", n: "Looking in from outside", h: "What is every task waiting for?", v: "Python 3.14", 
      p: ["A request hangs in production, and you have built in nothing. Since Python 3.14 you can still look inside: `python -m asyncio ps 4711` lists all tasks of the running process with number 4711. For each you see its name, the chain of coroutines in which it stands, and who is waiting for it. `python -m asyncio pstree 4711` shows the same as a tree. The process need not be prepared or stopped for it, and it goes on working.",
          "Three conditions. The command must be run with the same version of Python as the process. You need the right to read the memory of the other process: root on Linux or the ptrace right, in a container often an extra permission, administrator or the same user on Windows. And the names help only if you give some: `create_task(handle(r), name=f\"request-{r.id}\")`. A list with two hundred times “Task-183” tells you little, one with “request-7” tells you a lot."],
      c: ["key","`python -m asyncio ps PID` shows every task and what it is waiting for, without a restart."], on: ["tool"], o: {"mem":{"l":"Looking in from outside","c":["process 4711 hangs","python -m asyncio pstree 4711","request-7 → order → query → sleep"],"hl":[2]}},
      f: [["tool","mem","good","python -m asyncio pstree 4711"]], note: "python -m asyncio pstree 4711", m: ["process 4711 hangs","python -m asyncio pstree 4711","request-7 → order → query → sleep"] },
    { tag: "CONCEPT", n: "From the inside", h: "How does a program describe itself?", 
      p: ["The same can be had from within. `asyncio.all_tasks()` returns the set of all tasks that are not yet done, `task.get_name()` and `task.get_coro()` say who it is, and `task.print_stack()` where it is waiting. Since 3.14 `asyncio.print_call_graph(task)` also shows the chain of those who are waiting for it, across tasks. A hidden page in your service, open only from inside, that prints all tasks with their age, has saved many a night.",
          "For the age keep a note of the start: a ContextVar or a dict from task to time, filled by a task factory. `loop.set_task_factory(f)` calls your function for every new task, so nobody has to think of it. A simpler watch is a time limit in the log: if a request has been running for more than thirty seconds, write its call graph into the log once. Then the trace of the hang is there already when somebody asks you about it the next morning."],
      c: ["key","`all_tasks()` lists, names identify, `print_call_graph` shows who waits for whom."], on: ["tool"], o: {"mem":{"l":"From the inside","c":["asyncio.all_tasks()","request-7, for 42 s","print_call_graph: it waits for a lock"],"hl":[2]}},
      f: [["tool","mem","good","request-7, for 42 s"]], note: "for t in asyncio.all_tasks(): print(t.get_name())", m: ["asyncio.all_tasks()","request-7, for 42 s","print_call_graph: it waits for a lock"] },
    { tag: "CASE", n: "Reading the tree", h: "Which task is guilty?", 
      p: ["The tree shows forty requests, and all of them stand at `Lock.acquire`. They are victims, not culprits. One task holds the lock, so look for the one that stands somewhere else. There it is: “refresh-token”, in `StreamReader.read`, in a call to the login service. Beside it no `timeout` is to be seen in the chain. The login service has accepted the connection and never answered. One missing time limit holds up forty requests, and tomorrow all of them.",
          "Read such pictures in this order. First group: how many stand at the same place? Then ask what this place is waiting for: a lock, a queue, a pool, the network. Then find the one who should fulfil the wish. If all workers wait at `queue.get` and the producer at `queue.join`, nobody has work, and a counter is wrong. If everybody waits for a connection of the pool, look for the ones that hold a connection and wait for something else."],
      c: ["key","Where many are waiting, there are the victims. Look for the one who stands elsewhere."], on: ["tool"], o: {"mem":{"l":"Reading the tree","c":["40 × Lock.acquire","1 × StreamReader.read","it holds the lock, without a time limit"],"hl":[2]}},
      f: [["tool","mem","good","1 × StreamReader.read"]], note: "refresh-token: read ← login ← refresh", m: ["40 × Lock.acquire","1 × StreamReader.read","it holds the lock, without a time limit"] },
    { tag: "PROBLEM", n: "The error that nobody sees", h: "Where do exceptions of tasks go?", 
      p: ["A background task has died with a KeyError. The exception lies in the task object. When the object is deleted, the loop calls its exception handler, and this writes “Task exception was never retrieved” into the log. If somebody keeps the task in a list for ever, not even that happens. The service then runs without its background task, and nobody notices until the data are three days old.",
          "So make it loud. Best is a TaskGroup, for there an error cannot stay hidden. For single tasks add a callback that looks at `task.exception()` and logs it at once. `loop.set_exception_handler(f)` replaces the last safety net, for example to send the message to Sentry with all details. And in the health check of a service look at the long-lived tasks too: if `task.done()` is true for something that should run for ever, the service is not healthy."],
      c: ["warn","The error of a task stays in the task until somebody asks for it."], bad: ["svc"], o: {"mem":{"l":"The error that nobody sees","c":["a background task dies","nobody asks","data three days old"],"hl":[2]}},
      f: [["svc","mem","bad","nobody asks"]], note: "loop.set_exception_handler(report)", m: ["a background task dies","nobody asks","data three days old"] },
    { tag: "SOLUTION", n: "Tests that can wait", h: "How do you test a coroutine?", 
      p: ["An ordinary test function cannot `await`. If you write `async def test_x()` without help, the test program only creates the coroutine and never runs it. unittest even reports it as green, with a warning; pytest skipped it for a long time and lets it fail since 8.4. In the standard library there is `unittest.IsolatedAsyncioTestCase`: each test method may be `async def`, gets a fresh event loop, and `asyncSetUp` and `asyncTearDown` prepare and clean up. It switches debug mode on by itself.",
          "With pytest you take the plugin pytest-asyncio. In its strict mode you mark each test with `@pytest.mark.asyncio`, with `asyncio_mode = \"auto\"` in the configuration all async tests run by themselves. Each test has a loop of its own. A connection that was opened in a fixture for the whole session therefore belongs to another loop, and you see “attached to a different loop”. Then give both the same scope with `loop_scope=\"session\"`. Those who use AnyIO have a plugin of its own with `@pytest.mark.anyio`."],
      c: ["key","Each test gets its own loop. What lives longer than a test needs the same `loop_scope`."], on: ["test"], o: {"mem":{"l":"Tests that can wait","c":["async def test_x()","plugin or IsolatedAsyncioTestCase","runs in a fresh loop"],"hl":[2]}},
      f: [["test","mem","good","plugin or IsolatedAsyncioTestCase"]], note: "class TestShop(unittest.IsolatedAsyncioTestCase):", m: ["async def test_x()","plugin or IsolatedAsyncioTestCase","runs in a fresh loop"] },
    { tag: "CONCEPT", n: "Fake partners", h: "How do you replace the slow service?", 
      p: ["`unittest.mock.AsyncMock` is a mock whose call you can await. `fetch = AsyncMock(return_value={\"id\": 7})` answers at once, `side_effect=[ConnectionError, {\"id\": 7}]` fails the first time and works the second time, which is just right for a test of a retry. Afterwards you check with `fetch.assert_awaited_once_with(7)`. Note the word “awaited”: `assert_called` is also satisfied if somebody has forgotten the `await`, `assert_awaited` is not.",
          "`patch` recognises coroutine functions and puts an AsyncMock in their place by itself. For whole services a small hand-written class is often clearer than a mock: `class FakeShop: async def order(self, id): ...`. It has a dict inside and behaves like the real one, including its errors. Mocks that answer at once hide one thing, though: with them no `await` ever waits, so other tasks never come in between, and races remain invisible. The next step helps with that."],
      c: ["key","`AsyncMock` can be awaited. Check with `assert_awaited…`, not only with `assert_called…`."], on: ["test"], o: {"mem":{"l":"Fake partners","c":["side_effect=[ConnectionError, order]","the retry calls twice","await_count == 2"],"hl":[2]}},
      f: [["test","mem","good","the retry calls twice"]], note: "fetch.assert_awaited_with(7)", m: ["side_effect=[ConnectionError, order]","the retry calls twice","await_count == 2"] },
    { tag: "PROBLEM", n: "Tests that sleep", h: "Why are they slow and still fail?", 
      p: ["`await asyncio.sleep(0.1)` in a test means “until then the other task will surely have done it”. On your computer that is right, on the busy build server now and then not, and the test fails once a week. If you raise it to a second, the test suite takes ten minutes. Sleeping is a guess. Replace it by a signal: the fake service sets an Event when it has been reached, and waits at a second one until the test lets it go on.",
          "So you decide the order yourself: start A, wait until it is in the middle, start B, let A go on. A race happens every time, or never again. For time limits and waiting times pass the clock in as a parameter, `sleep=asyncio.sleep`, and give the test a function that only notes the numbers. So a test of “wait 1, 2, 4 seconds” takes a millisecond. And put `asyncio.timeout(5)` around the whole test, so that a hang becomes a failure and not an endless build."],
      c: ["warn","`sleep` in a test is a guess. An Event is knowledge."], bad: ["test"], o: {"mem":{"l":"Tests that sleep","c":["started.set() in the fake","the test acts now","go.set(): on it goes"],"hl":[2]}},
      f: [["test","mem","bad","the test acts now"]], note: "await started.wait(); task.cancel()", m: ["started.set() in the fake","the test acts now","go.set(): on it goes"] },
    { tag: "RECAP", n: "The service is awake again", h: "In which order do you search?", 
      p: ["The guilty one was the refresh of the token without a time limit, found with `pstree` in two minutes. Since then the service has names for its tasks, a pulse in the monitoring, a TaskGroup for the background work, and a test in which the login service never answers. Debug mode is on in all tests, and warnings are errors. The next forgotten `await` did not survive its first pull request.",
          "In an interview they like to ask: “Your async service has become slow, what do you do?” Begin with the question whether the loop is late or whether the tasks are waiting. If it is late, look for the blocking step with debug mode or py-spy. If the tasks are waiting, look with `asyncio ps` at what they are waiting for. If nothing is waiting and nothing is running, a task has died, and the exception handler knows about it."],
      c: ["key","Is the loop late, are the tasks waiting, or has one of them died? Three questions, three tools."], on: ["svc"], o: {"mem":{"l":"The service is awake again","c":["slow or hanging","lag, ps, exception handler","the line of code"],"hl":[2]}},
      f: [["svc","mem","good","lag, ps, exception handler"]], note: "python -m asyncio ps PID", m: ["slow or hanging","lag, ps, exception handler","the line of code"],
      table: [["You see","Cause","Tool"],["“was never awaited”","forgotten await","type checker, warnings as errors"],["all requests slow, lag high","a blocking step","debug mode, py-spy"],["requests hang, lag low","waiting without a limit","asyncio ps, pstree (3.14)"],["background work is missing","a task has died","TaskGroup, exception handler"],["a test fails once a week","sleep instead of a signal","Event, clock as a parameter"]] },
  ],
  code: { title: 'PYTHON', name: "debug_mode.py", local: "needs its own event loop", src: `import asyncio, logging, re, time, warnings

class Short(logging.Handler):                      # the messages, without addresses
    def emit(self, record):
        text = record.getMessage()
        name = re.search(r"name='([^']+)'", text)
        what = "slow step" if "took" in text else text.splitlines()[0]
        print(f"[{record.levelname}] {what}: {name and name[1]}")

log = logging.getLogger("asyncio")
log.addHandler(Short())
log.propagate = False
warnings.showwarning = lambda message, *a, **k: print("[warning]", str(message).splitlines()[0])

async def save(order):
    pass

async def report():
    time.sleep(0.15)                               # blocks everybody

async def cleanup():
    raise KeyError("old data")

async def lag(seconds):
    loop = asyncio.get_running_loop()
    start = loop.time()
    await asyncio.sleep(seconds)
    return loop.time() - start - seconds

async def main():
    pulse = asyncio.create_task(lag(0.02), name="pulse")
    await asyncio.sleep(0)
    await asyncio.create_task(report(), name="report")
    print("the loop was late:", await pulse > 0.1)
    save(7)                                        # await is missing
    task = asyncio.create_task(cleanup(), name="cleanup")
    await asyncio.sleep(0)
    await asyncio.sleep(0)
    del task                                       # nobody has asked for the error

asyncio.run(main(), debug=True)`, out: `[WARNING] slow step: report
the loop was late: True
[warning] coroutine 'save' was never awaited
[ERROR] Task exception was never retrieved: cleanup
` },
  codes: [{ title: 'PYTHON', name: "who_waits.py", py: "3.14", local: "needs its own event loop", src: `import asyncio

async def read_answer():
    await asyncio.sleep(60)                        # the login service never answers

async def refresh(lock):
    async with lock:
        await read_answer()

async def request(lock):
    async with lock:
        pass

def chain(task):                                   # what \`asyncio ps\` shows, in short
    graph = asyncio.capture_call_graph(task)
    names = [f.frame.f_code.co_qualname for f in graph.call_stack]
    return " <- ".join(names)

async def main():
    lock = asyncio.Lock()
    tasks = [asyncio.create_task(refresh(lock), name="refresh-token")]
    await asyncio.sleep(0)
    tasks += [asyncio.create_task(request(lock), name=f"request-{i}") for i in range(3)]
    await asyncio.sleep(0.01)
    for t in sorted(asyncio.all_tasks() - {asyncio.current_task()}, key=lambda t: t.get_name()):
        print(f"{t.get_name():14}", chain(t))
    for t in tasks:
        t.cancel()

asyncio.run(main())`, out: `refresh-token  sleep <- read_answer <- refresh
request-0      Lock.acquire <- _ContextManagerMixin.__aenter__ <- request
request-1      Lock.acquire <- _ContextManagerMixin.__aenter__ <- request
request-2      Lock.acquire <- _ContextManagerMixin.__aenter__ <- request
` }, { title: 'PYTHON', name: "test_retry.py", local: "runs a test suite", src: `import asyncio, io, unittest
from unittest.mock import AsyncMock

async def load(fetch, id, tries=3, sleep=asyncio.sleep):
    for n in range(tries):
        try:
            return await fetch(id)
        except ConnectionError:
            if n == tries - 1:
                raise
            await sleep(2 ** n)

class TestLoad(unittest.IsolatedAsyncioTestCase):
    async def test_second_try(self):
        fetch = AsyncMock(side_effect=[ConnectionError, ConnectionError, "order 7"])
        sleep = AsyncMock()                        # no real waiting
        self.assertEqual(await load(fetch, 7, sleep=sleep), "order 7")
        fetch.assert_awaited_with(7)
        self.assertEqual([c.args[0] for c in sleep.await_args_list], [1, 2])

    async def test_cancel_in_the_middle(self):
        started = asyncio.Event()
        async def fetch(id):
            started.set()
            await asyncio.Event().wait()           # never answers
        task = asyncio.create_task(load(fetch, 7))
        async with asyncio.timeout(5):             # a hang becomes a failure
            await started.wait()                   # no guessing with sleep
            task.cancel()
            await asyncio.wait([task])
        self.assertTrue(task.cancelled())

    async def test_debug_mode_is_on(self):
        self.assertTrue(asyncio.get_running_loop().get_debug())

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestLoad)
result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
print("tests:", result.testsRun, "failures:", len(result.failures) + len(result.errors))`, out: `tests: 3 failures: 0
` }],
  quiz: [["`if is_paid(order):` where `is_paid` is a coroutine function. What happens?",["TypeError","The condition is always true","The coroutine runs in the background"],1,"A coroutine object is true, like most objects. The `await` is missing."],["All requests get slow at the same time, and the loop lag is 400 ms. What do you look for?",["A slow database","A step that blocks the loop","A missing index"],1,"A slow database makes tasks wait, but the loop stays on time. Lag means that a step runs for too long."],["How do you see what the tasks of a running process are waiting for (3.14)?",["`python -m asyncio ps PID`","`python -m pdb PID`","Only with a restart in debug mode"],0,"It reads the tasks from outside. `pstree` shows who is waiting for whom."]],
  cheat: ["Debug mode: `asyncio.run(main(), debug=True)`, `PYTHONASYNCIODEBUG=1` or `python -X dev`; `loop.slow_callback_duration = 0.1`.","Forgotten await: “was never awaited”; type checker, and warnings as errors in the tests.","Lag: `start = loop.time(); await asyncio.sleep(0.1); lag = loop.time() - start - 0.1`.","3.14: `python -m asyncio ps PID` · `pstree PID` · `asyncio.print_call_graph(task)`.","Give names: `create_task(f(), name=\"request-7\")` · `asyncio.all_tasks()`.","Lost errors: TaskGroup, `loop.set_exception_handler(f)`, watch long-lived tasks with `task.done()`.","Tests: `IsolatedAsyncioTestCase`, or pytest-asyncio with `asyncio_mode = \"auto\"`.","`AsyncMock(side_effect=[ConnectionError, 7])` · `assert_awaited_once_with(...)`.","No `sleep` in tests: Events decide the order, the clock is a parameter, `asyncio.timeout(5)` around it."],
}),
/* == end asyncio-debugging == */
/* == anyio-trio-uvloop == */
'anyio-trio-uvloop': lesson({
  min: 30,
  learn: ["Say which part uvloop replaces, and when that helps","Describe Trio’s model: nurseries, checkpoints, cancel scopes","Tell edge cancellation from level cancellation","Write code with AnyIO that runs on asyncio and on Trio","Pass data through memory streams that close properly","Decide which of them a project needs"],
  met: ["Input", "Operation", "Result"],
  boxes: [["lib","Your library","layers","shall work for everybody"],["any","AnyIO","globe","one API for both"],["aio","asyncio","bolt","the standard, with uvloop if you like"],["trio","Trio","shield","another model"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A library for everybody", h: "What if your users have another loop?", 
      p: ["You write a small client for a parcel service. The first users are happy. Then somebody opens an issue: “RuntimeError: no running event loop”. They use Trio, not asyncio, and your library starts its tasks with `asyncio.create_task`. A second user asks whether the client would be faster with uvloop. A third sees in the traceback of their web framework the word `anyio` and wants to know what it is and who brought it in.",
          "All three talk about the world around asyncio. The word `async` belongs to the language Python, but the loop does not: it is a library, and there are several. Three names you should know. uvloop is a faster engine under the same bonnet. Trio is a different car, with other rules. AnyIO is a driving licence for both. This lesson shows what each does, and why the ideas of Trio have changed asyncio itself over the last years."],
      c: ["key","`async` and `await` are part of Python. The event loop is a library, and you can exchange it."], on: ["lib"], o: {"mem":{"l":"A library for everybody","c":["a library with asyncio.create_task","a user with Trio","RuntimeError"],"hl":[2]}},
      f: [["lib","mem","good","a user with Trio"]], note: "RuntimeError: no running event loop", m: ["a library with asyncio.create_task","a user with Trio","RuntimeError"] },
    { tag: "THEORY", n: "The language and the loop", h: "Who really understands `await`?", 
      p: ["A coroutine is only a function that can pause. At the very bottom of every chain of awaits something is handed up to whoever drives the coroutine: “wake me when this future is done”. That is an agreement between the lowest function and the loop. asyncio hands up Future objects, Trio has its own signs. If you await `asyncio.sleep(1)` under Trio, a sign arrives that Trio does not know, and there is an error.",
          "So a function that only awaits other functions belongs to nobody. It works everywhere. Only the lowest layer is tied: sleeping, sockets, locks, starting tasks. That is the key to code for both worlds. Keep the logic free of the loop, and get the lowest layer from a place that knows both. You can try it out without any library: `coro.send(None)` drives a coroutine by hand, and what comes back is exactly this sign."],
      c: ["key","Only the lowest layer, sleep, socket, lock, task, is tied to a loop. The logic above is free."], on: ["aio"], o: {"mem":{"l":"The language and the loop","c":["coro.send(None)","a Future comes out","the loop has to understand it"],"hl":[2]}},
      f: [["aio","mem","good","a Future comes out"]], note: "signal = coro.send(None)", m: ["coro.send(None)","a Future comes out","the loop has to understand it"] },
    { tag: "SOLUTION", n: "A faster engine", h: "What does uvloop replace?", 
      p: ["uvloop is an event loop for asyncio, written in Cython on top of libuv, the library that also drives Node.js. Your code stays the same, with all its tasks, streams and locks. You start it with `uvloop.run(main())`, or with `asyncio.run(main(), loop_factory=uvloop.new_event_loop)`, since Python 3.12. The older `uvloop.install()` sets a global policy; policies are deprecated since 3.14 and are to disappear in 3.16. So use one of the first two ways.",
          "What gets faster is the work between the operating system and your task: asking which sockets are ready, reading and writing them, calling back, timers. In tests that only send bytes to and fro, uvloop is two to four times as fast. Servers such as uvicorn take it by themselves if it is installed (`uvicorn[standard]`). It runs on Linux and macOS, not on Windows; there exists a relative called winloop."],
      c: ["key","uvloop replaces the engine, not the API. One line at the start of the program."], on: ["aio"], o: {"mem":{"l":"A faster engine","c":["asyncio.run(main())","uvloop.run(main())","the same code, a faster loop"],"hl":[2]}},
      f: [["aio","mem","good","uvloop.run(main())"]], note: "asyncio.run(main(), loop_factory=uvloop.new_event_loop)", m: ["asyncio.run(main())","uvloop.run(main())","the same code, a faster loop"] },
    { tag: "TRADE-OFF", n: "Does it help me?", h: "When do you notice the faster loop?", 
      p: ["Take a request that needs 20 ms: 15 ms of them waiting for the database, 4.8 ms Python code for objects and JSON, and 0.2 ms in the loop. If the loop is three times as fast, you save 0.13 ms. Nobody notices. Take a proxy instead, which passes small packets on and does hardly anything else. There the loop is half of the work, and uvloop makes nearly a third of the servers unnecessary.",
          "So measure before you promise anything. `py-spy record` shows how much of the time lies in the loop itself and how much in your functions. The costs of uvloop are small, but not zero: a compiled package that has to exist for your version of Python and your platform, and small differences in rare cases. In a web service you mostly leave it in, because the server brings it along. As a cure for a slow service it is nearly always the wrong medicine."],
      c: ["warn","A faster loop only speeds up the time in the loop. Mostly that is a small part."], bad: ["aio"], o: {"mem":{"l":"Does it help me?","c":["20 ms per request","0.2 ms of it in the loop","0.13 ms saved"],"hl":[2]}},
      f: [["aio","mem","bad","0.2 ms of it in the loop"]], note: "py-spy record --pid 4711", m: ["20 ms per request","0.2 ms of it in the loop","0.13 ms saved"] },
    { tag: "THEORY", n: "Another model", h: "What is different in Trio?", 
      p: ["Trio was published in 2017 by Nathaniel Smith, with the question: which rules would make it hard to write wrong programs? The first answer: there is no `create_task`. A task can only be started in a nursery, `async with trio.open_nursery() as nursery: nursery.start_soon(f, x)`, and the block waits for all its children. You know this from TaskGroup, which took the idea over in Python 3.11. In Trio it is not one possibility among several but the only one.",
          "The second answer: checkpoints. Every `await` of a Trio function is one: there the task can be cancelled, and there others get their turn, always, even if the data are already there. In asyncio an `await` on a filled queue may run straight on, and a loop can hold up everybody without your noticing. The third: errors are never swallowed; whatever fails comes out at the nursery as an ExceptionGroup. That costs a little speed and saves a lot of searching."],
      c: ["key","Tasks only in nurseries, and every `await` is a real checkpoint."], on: ["trio"], o: {"mem":{"l":"Another model","c":["open_nursery()","start_soon(f, x)","the block waits, no task gets lost"],"hl":[2]}},
      f: [["trio","mem","good","start_soon(f, x)"]], note: "async with trio.open_nursery() as nursery:", m: ["open_nursery()","start_soon(f, x)","the block waits, no task gets lost"] },
    { tag: "THEORY", n: "Once or for as long as it takes", h: "How does cancelling differ?", 
      p: ["In asyncio a cancel is an event. `task.cancel()` throws one CancelledError into the task, at one `await`. If the task catches it, for example in a cleanup that waits, or by mistake in a bare `except`, the matter is over, and the next `await` works as usual. This is called edge-triggered: the signal comes once. Whoever misses it runs on, and whoever cancelled waits.",
          "In Trio a cancel is a state. A block of code, a cancel scope, is cancelled from now on, and every `await` inside it raises `trio.Cancelled` again, until the block has been left. This is level-triggered. A loop that swallows the error does not get far, since the next `await` raises it once more. The other side: a cleanup that needs an `await` would be cancelled as well. It has to ask for permission, with a shielded scope: `with trio.CancelScope(shield=True): await conn.close()`, best with a time limit."],
      c: ["key","asyncio: one error, once. Trio: the block is cancelled, and every `await` in it says so."], on: ["trio"], o: {"mem":{"l":"Once or for as long as it takes","c":["a bare except swallows the cancel","asyncio: runs on","Trio: the next await raises again"],"hl":[2]}},
      f: [["trio","mem","good","asyncio: runs on"]], note: "with trio.CancelScope(shield=True): await conn.close()", m: ["a bare except swallows the cancel","asyncio: runs on","Trio: the next await raises again"] },
    { tag: "CONCEPT", n: "Scopes instead of tasks", h: "What is a cancel scope?", 
      p: ["In asyncio you cancel a task. In Trio and AnyIO you cancel a piece of code. `with anyio.move_on_after(5) as scope:` gives a block five seconds. If they are over, the block ends, and the program simply goes on behind it, without an exception; `scope.cancelled_caught` tells you whether it was so. `anyio.fail_after(5)` does the same but raises a TimeoutError. Note that it is `with`, not `async with`: entering waits for nothing.",
          "A scope can also be cancelled by hand, `scope.cancel()`, and it may be anywhere in the tree: around a single call, around half a function, around a whole group. Each task group has one, `tg.cancel_scope`. With this the question “who was meant?” does not arise, for which asyncio has to count with `uncancel`. Since 3.11 asyncio has something similar in small: `asyncio.timeout` is a scope with a clock. But it still works with the single error."],
      c: ["key","A scope cancels a block of code, not a task. `move_on_after` goes on, `fail_after` raises."], on: ["any"], o: {"mem":{"l":"Scopes instead of tasks","c":["move_on_after(5)","the time is over","the block ends, no exception"],"hl":[2]}},
      f: [["any","mem","good","the time is over"]], note: "with anyio.move_on_after(5) as scope:", m: ["move_on_after(5)","the time is over","the block ends, no exception"] },
    { tag: "SOLUTION", n: "One API for both", h: "What does AnyIO do for you?", 
      p: ["AnyIO is a layer with Trio’s ideas and two engines below it: asyncio and Trio. You write `await anyio.sleep(1)`, `async with anyio.create_task_group() as tg: tg.start_soon(f, x)`, `await anyio.connect_tcp(host, port)`, `await anyio.to_thread.run_sync(f)`, and it finds out by itself which loop is running. The user of your library notices nothing. You start a program of your own with `anyio.run(main)`, note: the function, not `main()`, and with `backend=\"trio\"` on the other engine.",
          "You need not change your whole program for it. AnyIO works in the middle of an ordinary asyncio application, and you may mix the calls as long as only asyncio runs below. That is why you have it already without knowing it: Starlette and FastAPI are built on it, httpx and the Python SDK for MCP use it. For the tests there is a plugin: `@pytest.mark.anyio` runs each test on both engines."],
      c: ["key","AnyIO asks which loop is running and does the right thing. The code above stays the same."], on: ["any"], o: {"mem":{"l":"One API for both","c":["await anyio.sleep(1)","asyncio or Trio?","works under both"],"hl":[2]}},
      f: [["any","mem","good","asyncio or Trio?"]], note: "anyio.run(main, backend=\"trio\")", m: ["await anyio.sleep(1)","asyncio or Trio?","works under both"] },
    { tag: "CONCEPT", n: "A pipe with two ends", h: "What replaces the queue?", 
      p: ["AnyIO has no queue but a pair: `send, receive = anyio.create_memory_object_stream(10)`. Whoever produces gets the one end, whoever consumes the other. So the types already say who does what. If you close the sending end, the loop `async for item in receive` ends by itself when everything has been taken out. If you close the receiving end, the producer gets a BrokenResourceError, instead of filling a queue for ever that nobody reads.",
          "For several producers you make copies, `send.clone()`, and each closes its own. Only when the last one is closed is the stream at its end. That settles the question “who closes the queue?”, for which asyncio got `shutdown` only in 3.13. Note the number: without an argument the buffer is 0, and `send` waits until somebody receives. Use each end with `async with`, or you get a ResourceWarning about an unclosed stream."],
      c: ["key","Two ends instead of one queue. The stream ends when the last sender has closed."], on: ["any"], o: {"mem":{"l":"A pipe with two ends","c":["three workers, three clones","each closes its own","after the last one the loop ends"],"hl":[2]}},
      f: [["any","mem","good","each closes its own"]], note: "send, receive = anyio.create_memory_object_stream(10)", m: ["three workers, three clones","each closes its own","after the last one the loop ends"] },
    { tag: "CONCEPT", n: "Ready when it is ready", h: "How do you wait for a server to be up?", 
      p: ["You start a server as a task and connect to it in the next line. Sometimes this fails, because the server has not opened its port yet. With asyncio people take an Event or, alas, a `sleep`. Trio and AnyIO have a form of their own: `port = await tg.start(serve)`. It starts the task and waits until the task itself says “I am ready”, with `task_status.started(port)`, and hands over the value.",
          "If the server fails before that, for example because the port is taken, the error comes out right at `tg.start`, and not somewhere later. The function gets a parameter for it: `async def serve(*, task_status=anyio.TASK_STATUS_IGNORED)`. Because of the default it can also be started with `start_soon` or simply awaited. It is a small thing, but one that you miss as soon as you have known it. In asyncio you build it with a Future: the task sets the result, the parent awaits it."],
      c: ["key","`await tg.start(f)` waits until the task reports itself ready, and gives you its value."], on: ["any"], o: {"mem":{"l":"Ready when it is ready","c":["tg.start(serve)","task_status.started(8080)","port == 8080, now connect"],"hl":[2]}},
      f: [["any","mem","good","task_status.started(8080)"]], note: "port = await tg.start(serve)", m: ["tg.start(serve)","task_status.started(8080)","port == 8080, now connect"] },
    { tag: "PROBLEM", n: "Two worlds in one house", h: "Where does mixing hurt?", 
      p: ["AnyIO on asyncio brings Trio’s cancelling into an asyncio program. In an AnyIO scope that is cancelled, every `await` raises CancelledError again and again, also the `await` in a `finally` from an old library that knows nothing of it. Its cleanup is then cut off, the connection does not go back properly. If you see this, put a shielded scope around the cleanup. Since FastAPI runs on AnyIO, you can meet this in every web project when a client breaks off.",
          "Further traps. `asyncio.create_task` in a library with AnyIO breaks it for Trio, and such a task belongs to no group. A scope must be left in the task in which it was entered, and in the right order; a `yield` in between is the mistake you know from the lesson on async generators. And `except Exception` inside `move_on_after` is harmless, but a bare `except` in a loop is now an endless loop at full speed, since each round raises at once."],
      c: ["warn","In a cancelled AnyIO scope every `await` fails, in the `finally` too. Shield the cleanup."], bad: ["any"], o: {"mem":{"l":"Two worlds in one house","c":["the client breaks off","finally: await conn.close()","cancelled at once, connection lost"],"hl":[2]}},
      f: [["any","mem","bad","finally: await conn.close()"]], note: "with anyio.CancelScope(shield=True): await conn.close()", m: ["the client breaks off","finally: await conn.close()","cancelled at once, connection lost"] },
    { tag: "INTERVIEW", n: "Which one do I take?", h: "How do you decide?", 
      p: ["For an application: asyncio. It is in the standard library, all drivers and frameworks support it, and since 3.11 it has groups and time limits. Add uvloop if the server brings it along or if a measurement speaks for it. For a library that others are to use: AnyIO, as long as you need tasks, locks or sockets. If you need only HTTP, take httpx, and the question is settled. Trio for programs in which correctness counts above all and whose few libraries exist for it.",
          "In the interview it is enough to know what is being compared. uvloop competes with the loop of asyncio, not with asyncio. Trio competes with asyncio. AnyIO competes with nobody, it lies on top. A good last sentence: the most important ideas of Trio have arrived in asyncio, TaskGroup, `timeout`, ExceptionGroup; what remains different is cancelling, once there and for as long as it takes here."],
      c: ["key","Application: asyncio. Library: AnyIO. uvloop is an engine, Trio a different model."], on: ["lib"], o: {"mem":{"l":"Which one do I take?","c":["application or library?","who are the users?","asyncio, or AnyIO on top"],"hl":[2]}},
      f: [["lib","mem","good","who are the users?"]], note: "application → asyncio · library → AnyIO", m: ["application or library?","who are the users?","asyncio, or AnyIO on top"],
      table: [["","It is","Changes your code?","Cancelling"],["uvloop","a faster loop for asyncio","no, one line","as in asyncio"],["Trio","a different library","yes, everything","state of a block"],["AnyIO","a layer on top of both","for new code","state of a block, on both"],["asyncio","the standard","–","one error, once"]] },
    { tag: "RECAP", n: "One client, all users", h: "What has become of the library?", 
      p: ["The client for the parcel service now uses AnyIO in four places: a task group, a time limit, a memory stream, and a connection. All the rest was free of the loop anyway. The Trio user is content, the tests run on both engines, and in FastAPI it fits in without another dependency, since AnyIO is there already. The user with uvloop got an honest answer: install it, it does no harm, but your time goes into the database.",
          "With this the module ends. You can start tasks and get none lost, cancel without leaving a mess, share data between tasks, read and write bytes, hand out results one by one, and find the one who holds up the loop. The rest of asyncio is the application of these six things. If you remember one sentence from all seven lessons, take this one: every task has a parent, every wait a limit, and every resource an owner."],
      c: ["key","Every task a parent, every wait a limit, every resource an owner."], on: ["lib"], o: {"mem":{"l":"One client, all users","c":["logic without a loop","the lowest layer from AnyIO","runs everywhere"],"hl":[2]}},
      f: [["lib","mem","good","the lowest layer from AnyIO"]], note: "anyio.run(main)", m: ["logic without a loop","the lowest layer from AnyIO","runs everywhere"],
      table: [["asyncio","AnyIO","Trio"],["TaskGroup, tg.create_task(f(x))","create_task_group, tg.start_soon(f, x)","open_nursery, nursery.start_soon(f, x)"],["asyncio.timeout(5)","fail_after(5), move_on_after(5)","fail_after(5), move_on_after(5)"],["Queue(10)","create_memory_object_stream(10)","open_memory_channel(10)"],["to_thread(f, x)","to_thread.run_sync(f, x)","to_thread.run_sync(f, x)"],["shield(task)","CancelScope(shield=True)","CancelScope(shield=True)"]] },
  ],
  code: { title: 'PYTHON', name: "who_drives.py", src: `import types

@types.coroutine
def pause(signal):                 # the lowest layer: hands a sign to the driver
    return (yield signal)

async def parcel(name):            # the logic: knows no loop
    place = await pause(("where is", name))
    await pause(("sleep", 1))
    return f"{name} is in {place}"

def run(coro, answers):            # a tiny loop, not asyncio and not Trio
    value = None
    while True:
        try:
            signal = coro.send(value)
        except StopIteration as e:
            return e.value
        print("the coroutine wants:", signal)
        value = answers.get(signal)

print(run(parcel("P7"), {("where is", "P7"): "Rome"}))

import asyncio
c = asyncio.sleep(0)               # one of asyncio’s own lowest functions
print("asyncio.sleep(0) wants:", c.send(None), "- its sign for “let the others run”")
c.close()`, out: `the coroutine wants: ('where is', 'P7')
the coroutine wants: ('sleep', 1)
P7 is in Rome
asyncio.sleep(0) wants: None - its sign for “let the others run”
` },
  codes: [{ title: 'PYTHON', name: "parcels.py", lib: "AnyIO 4", src: `import anyio

async def track(name, send):                       # one of several producers
    async with send:                               # closes its own clone
        for place in ("Rome", "Milan"):
            await anyio.sleep(0.01)
            await send.send(f"{name}: {place}")

async def serve(*, task_status=anyio.TASK_STATUS_IGNORED):
    await anyio.sleep(0.01)                        # opens the port ...
    task_status.started(8080)                      # ... and reports itself ready
    await anyio.sleep_forever()

async def main():
    send, receive = anyio.create_memory_object_stream(10)
    async with anyio.create_task_group() as tg:
        for name in ("P1", "P2", "P3"):
            tg.start_soon(track, name, send.clone())
        send.close()                               # only the clones count now
        async with receive:
            news = [x async for x in receive]      # ends after the last sender
    print(len(news), sorted(news)[:2])

    async with anyio.create_task_group() as tg:
        print("ready on port", await tg.start(serve))
        tg.cancel_scope.cancel()                   # cancels a block, not a task

    with anyio.move_on_after(0.02) as scope:
        await anyio.sleep(5)
    print("time over, no exception:", scope.cancelled_caught)

anyio.run(main)                                    # backend="trio" works as well`, out: `6 ['P1: Milan', 'P1: Rome']
ready on port 8080
time over, no exception: True
` }, { title: 'PYTHON', name: "once_or_always.py", lib: "AnyIO 4", src: `import asyncio, anyio

async def stubborn(log):
    for n in range(3):
        try:
            await asyncio.sleep(0.05)
            log.append("slept")
        except asyncio.CancelledError:             # swallowed, very bad
            log.append("cancelled")

async def cleanup(log, shield):
    try:
        await anyio.sleep(5)
    finally:
        with anyio.CancelScope(shield=shield):
            await anyio.sleep(0.01)                # say goodbye to the server
            log.append("connection closed")

async def main():
    log = []
    task = asyncio.create_task(stubborn(log))
    await asyncio.sleep(0.01)
    task.cancel()
    await asyncio.wait([task])
    print("asyncio, once:   ", log)

    log = []
    with anyio.move_on_after(0.01):
        await stubborn(log)
    print("AnyIO, always:   ", log)

    for shield in (False, True):
        log = []
        with anyio.move_on_after(0.01):
            await cleanup(log, shield)
        print(f"shield={shield!s:5}     ", log)

anyio.run(main)`, out: `asyncio, once:    ['cancelled', 'slept', 'slept']
AnyIO, always:    ['cancelled', 'cancelled', 'cancelled']
shield=False      []
shield=True       ['connection closed']
` }, { title: 'PYTHON', name: "trio_uvloop.py", norun: true, src: `# Trio: a different library, not a loop for asyncio
import trio

async def track(name, seconds):
    await trio.sleep(seconds)
    print(name, "arrived")

async def main():
    with trio.move_on_after(5):
        async with trio.open_nursery() as nursery:     # the only way to start tasks
            nursery.start_soon(track, "P1", 1)
            nursery.start_soon(track, "P2", 2)

trio.run(main)

# uvloop: your asyncio program with another engine (Linux, macOS)
import asyncio, uvloop

async def server():
    ...

uvloop.run(server())
# the same: asyncio.run(server(), loop_factory=uvloop.new_event_loop)` }],
  quiz: [["What does uvloop replace?",["asyncio with all its functions","Only the event loop below asyncio","The `await` of Python"],1,"Tasks, streams and locks stay the same. Only the engine is another one."],["A task in a cancelled AnyIO scope swallows the CancelledError. What happens at the next `await`?",["It works as usual","It raises CancelledError again","The program ends"],1,"The scope stays cancelled until it is left. In plain asyncio the error comes only once."],["Your library is to work for users of asyncio and of Trio. What do you use?",["`asyncio.create_task`","AnyIO for tasks, time limits and sockets","uvloop"],1,"AnyIO recognises the running loop. The logic above it knows no loop at all."]],
  cheat: ["uvloop: `uvloop.run(main())` or `asyncio.run(main(), loop_factory=uvloop.new_event_loop)`; Linux and macOS.","A faster loop helps only where much time is spent in the loop: proxies, many small packets.","Trio: tasks only in nurseries, each `await` is a checkpoint, errors come as an ExceptionGroup.","Cancelling: asyncio once (edge), Trio and AnyIO as long as the scope lives (level).","`with anyio.move_on_after(5) as scope:` goes on · `with anyio.fail_after(5):` raises TimeoutError.","`async with anyio.create_task_group() as tg: tg.start_soon(f, x)` · `port = await tg.start(serve)`.","`send, receive = anyio.create_memory_object_stream(10)`; `send.clone()` for each producer.","Cleanup: `with anyio.CancelScope(shield=True): await conn.close()`.","Application: asyncio. Library: AnyIO. Start: `anyio.run(main)`, without brackets."],
}),
/* == end anyio-trio-uvloop == */
};
