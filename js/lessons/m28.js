import { lesson } from '../mk.js';

export default {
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
        flight = tg.create_task(load("flight", 0.06))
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
        await asyncio.gather(job("a", 0.02, done, fail=True), job("b", 0.05, done))
    except ValueError as e:
        print("gather raised", e, "- done so far:", done)
    await asyncio.sleep(0.08)
    print("a little later:", done)          # b went on, unseen

async def with_group():
    done = []
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(job("a", 0.02, done, fail=True))
            tg.create_task(job("b", 0.05, done))
    except* ValueError as eg:
        print("group raised", eg.exceptions)
    await asyncio.sleep(0.08)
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
};
