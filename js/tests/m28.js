export default {
/* == structured-concurrency == */
'structured-concurrency': [
  ["m", "When does the block of `async with asyncio.TaskGroup() as tg:` end?", ["As soon as the last line inside has run","When all tasks of the group have ended","When the first task has a result","When you call `tg.wait()`"], 1, "The group waits for its children, also for those that were started by other children."],
  ["m", "One task of a group raises ValueError. What does the group do first?", ["It raises the error at once","It waits until the others finish normally","It cancels the tasks that are still running","It starts the failed task again"], 2, "Cancel, then wait for the end of all tasks, then raise the parcel."],
  ["m", "What type of exception comes out of a TaskGroup when a single task raises KeyError?", ["ExceptionGroup with one KeyError inside","KeyError","CancelledError","RuntimeError"], 0, "The type does not depend on the number of errors. So `except KeyError` around the block never matches."],
  ["m", "Why should you keep the return value of `asyncio.create_task(...)`?", ["Without it the task never starts","Otherwise the task runs in another thread","Because a task has to be started with `.start()`","The loop holds only a weak reference, so the task may be collected before its end"], 3, "The documentation asks for a strong reference, for example a variable, a set or a TaskGroup."],
  ["m", "`await asyncio.gather(a(), b())`: `a` fails after one second, `b` needs three. What happens to `b`?", ["It is cancelled","It goes on running, but nobody waits for it","It starts only after `a`","Its result is added to the exception"], 1, "`gather` passes on the first error and leaves the siblings alone. That is the main difference to a TaskGroup."],
  ["m", "What does `gather(..., return_exceptions=True)` return when one of three jobs fails?", ["Only the two good results","An ExceptionGroup","A list of three elements, one of them the exception object","None for the failed one"], 2, "Errors become ordinary values in the list. You have to look for them, for example with `isinstance(x, Exception)`."],
  ["m", "The weather on a page is optional. Where do you catch its ConnectionError?", ["Inside the task of the weather","Around the TaskGroup with `except*`","In the handler of the event loop","Nowhere, the group ignores it"], 0, "Outside it would be too late: the group has already cancelled the flight and the hotel."],
  ["m", "How many tasks may run in one TaskGroup at the same time?", ["As many as the computer has cores","100 by default","1,000, then `create_task` waits","As many as you like, there is no limit"], 3, "A limit is your job: a Semaphore, or a fixed number of workers with a queue."],
  ["m", "When can you read `t.result()` of a task of the group safely?", ["Directly after `tg.create_task`","After the block","Only in a callback","Only after `await tg`"], 1, "Inside the block the task may still be running, and `result()` raises InvalidStateError. After the block all are done and successful."],
  ["m", "A child of a group is cancelled with `child.cancel()`. What does the group do?", ["It raises an ExceptionGroup with a CancelledError","It cancels all other children","It goes on with the others and raises nothing","It starts the child again"], 2, "A cancelled child is no error for the group. Only other exceptions bring it down."],
  ["m", "What does Python 3.15 add to TaskGroup?", ["`tg.cancel()`, which ends the block early without an exception","A parameter for the largest number of tasks","`tg.results()`, a list of all results","Automatic retries"], 0, "Before, people used a task that raises a private exception, or cancelled the tasks one by one."],
  ["m", "What does “structured” mean in structured concurrency?", ["The tasks run in the order of their creation","Every task has a name","Tasks may only call functions with type hints","The lifetime of a task is bound to a block in the code"], 3, "One entrance and one exit, as with `if` or a function call. Behind the block nothing of it runs any more."],
  ["m", "What can `except* OSError as eg:` do that `except OSError` cannot?", ["Catch errors of other threads","Take the matching errors out of an ExceptionGroup and let the rest travel on","Catch CancelledError as well","Try the block again"], 1, "`eg` is itself a group; the single errors are in `eg.exceptions`."],
  ["m", "A mail is sent after the request has been answered. Which parent does its task get?", ["The TaskGroup of the request","None, background tasks need none","A group that lives as long as the application","The garbage collector"], 2, "With the group of the request the customer would have to wait for the mail."],
  ["m", "A background task in the group of the application raises an error that nobody catches. What is the consequence?", ["The group cancels all its other tasks","Only this task ends","The error is logged and forgotten","The task is started again"], 0, "So long-lived tasks catch and log their own errors."],
  ["m", "Which tool gives you each result as soon as it is there?", ["`asyncio.gather`","`TaskGroup`","`asyncio.sleep(0)`","`asyncio.as_completed`"], 3, "Since 3.13 it also works with `async for`, and then it gives you the original task objects."],
  ["m", "A child of the group catches CancelledError and goes on with its loop. What follows?", ["The group kills it after five seconds","The group waits for it, perhaps for ever","The group raises a RuntimeError","The child gets a second loop"], 1, "The group really waits for its children. Nobody can end a task by force, it has to cooperate."],
  ["m", "The code inside the `async with` block itself waits with `await asyncio.sleep(60)`. A child fails after one second. What happens to the sleep?", ["It runs to its end","It is moved into a thread","It is cancelled, and the block ends","It raises the error of the child directly"], 2, "The parent is cancelled too, so that the group can react at once. The CancelledError is swallowed by the group and replaced by the ExceptionGroup."],
  ["m", "5,000 addresses are to be fetched, at most twenty at a time and with little memory. What is best?", ["Twenty workers in a group that take addresses from a queue","5,000 tasks with `gather`","5,000 threads","One task that awaits one address after the other"], 0, "A Semaphore also keeps the limit, but all 5,000 tasks exist from the start."],
  ["m", "Does a TaskGroup make calculations faster?", ["Yes, it spreads them over the cores","Yes, from Python 3.14 on","Only with `asyncio.run(debug=False)`","No, all its tasks run in one thread"], 3, "Only waiting overlaps. Calculations belong in processes or in the free-threaded build."],
  ["o", `import asyncio
async def f(x):
    await asyncio.sleep(0.01 * x)
    return x * 10
async def main():
    async with asyncio.TaskGroup() as tg:
        ts = [tg.create_task(f(x)) for x in (3, 1, 2)]
    print([t.result() for t in ts])
await main()`, ["[10, 20, 30]","[30, 10, 20]","[None, None, None]","asyncio.exceptions.InvalidStateError: Result is not set."], 1, "The list has the order in which the tasks were created, whichever ended first."],
  ["o", `import asyncio
async def bad():
    raise ValueError("x")
async def main():
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(bad())
    except ValueError:
        print("A")
    except ExceptionGroup as eg:
        print("B", len(eg.exceptions))
await main()`, ["A","A 1","B 1","ValueError: x"], 2, "The parcel is not a ValueError, even if it holds only one."],
  ["o", `import asyncio
log = []
async def slow():
    try:
        await asyncio.sleep(5)
        log.append("slept")
    finally:
        log.append("cleanup")
async def bad():
    await asyncio.sleep(0.01)
    raise OSError("disk")
async def main():
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(slow()); tg.create_task(bad())
    except* OSError:
        log.append("caught")
await main()
print(log)`, ["['cleanup', 'caught']","['caught', 'cleanup']","['slept', 'cleanup', 'caught']","['caught']"], 0, "The group waits for the cleanup of the cancelled sibling before it raises."],
  ["o", `import asyncio
async def job(n):
    if n == 2:
        raise ValueError(n)
    return n
async def main():
    r = await asyncio.gather(job(1), job(2), job(3), return_exceptions=True)
    print([x if isinstance(x, int) else type(x).__name__ for x in r])
await main()`, ["[1, 3]","['ValueError']","[1, None, 3]","[1, 'ValueError', 3]"], 3, "The error sits at its own place in the list, and nothing is raised."],
  ["o", `import asyncio
done = []
async def ok():
    await asyncio.sleep(0.03)
    done.append("ok")
async def bad():
    raise ValueError
async def main():
    try:
        await asyncio.gather(ok(), bad())
    except ValueError:
        print(done, end=" ")
    await asyncio.sleep(0.08)
    print(done)
await main()`, ["[] []","[] ['ok']","['ok'] ['ok']","ValueError"], 1, "`gather` raises at once, but `ok` goes on in the background."],
  ["o", `import asyncio
async def forever():
    await asyncio.sleep(100)
async def main():
    async with asyncio.TaskGroup() as tg:
        t = tg.create_task(forever())
        await asyncio.sleep(0)
        t.cancel()
    print(t.cancelled(), "after")
await main()`, ["False after","asyncio.exceptions.CancelledError","True after","ExceptionGroup: unhandled errors in a TaskGroup (1 sub-exception)"], 2, "A child that was cancelled on purpose is no error for the group."],
  ["o", `import asyncio
async def fail(e):
    raise e
async def main():
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(fail(ValueError("v")))
            tg.create_task(fail(KeyError("k")))
    except* ValueError:
        print("V", end=" ")
    except* KeyError:
        print("K", end=" ")
    print("end")
await main()`, ["V K end","V end","K end","V K"], 0, "Both tasks had already begun, so both errors are in the parcel, and both branches run."],
  ["o", `import asyncio
async def child(tg, n):
    print(n, end=" ")
    if n < 3:
        tg.create_task(child(tg, n + 1))
async def main():
    async with asyncio.TaskGroup() as tg:
        tg.create_task(child(tg, 1))
    print("end")
await main()`, ["1 end","1 end 2 3","RuntimeError: TaskGroup is finished","1 2 3 end"], 3, "A child may start further tasks. The group waits for the grandchildren as well."],
  ["o", `import asyncio
async def main():
    async with asyncio.TaskGroup() as tg:
        pass
    c = asyncio.sleep(0)
    try:
        tg.create_task(c)
    except RuntimeError:
        print("closed")
    c.close()
await main()`, ["nothing is printed","closed","end","AttributeError"], 1, "After its block a group takes no more tasks. That is the promise that nothing gets out."],
  ["o", `import asyncio
async def f(name, s):
    await asyncio.sleep(s)
    return name
async def main():
    out = []
    for c in asyncio.as_completed([f("a", 0.09), f("b", 0.01), f("c", 0.05)]):
        out.append(await c)
    print(out)
await main()`, ["['a', 'b', 'c']","['c', 'b', 'a']","['b', 'c', 'a']","['b', 'a', 'c']"], 2, "The order is that of finishing, not that of the arguments."],
  ["o", `import asyncio
async def opt():
    try:
        raise ConnectionError
    except ConnectionError:
        return None
async def must():
    await asyncio.sleep(0.01)
    return "hotel"
async def main():
    async with asyncio.TaskGroup() as tg:
        a, b = tg.create_task(opt()), tg.create_task(must())
    print(a.result(), b.result())
await main()`, ["None hotel","None None","ConnectionError","hotel"], 0, "The error is caught inside the task, so the group sees a task that ended normally."],
  ["o", `import asyncio
async def first(tg, name, s, out):
    await asyncio.sleep(s)
    out.append(name)
    tg.cancel()
async def main():
    out = []
    async with asyncio.TaskGroup() as tg:
        tg.create_task(first(tg, "slow", 0.5, out))
        tg.create_task(first(tg, "fast", 0.01, out))
    print(out, "no error")
await main()`, ["['fast', 'slow'] no error","asyncio.exceptions.CancelledError","[] no error","['fast'] no error"], 3, "`cancel()` ends all tasks of the group, and the block is left without an exception.", {"py":"3.15"}],
  ["t", "What is structured concurrency, and what does it promise?", "The lifetime of tasks is bound to a block of code: what is started inside has ended when the block is left. Three promises follow. No task is lost, because the block waits for all. No error is lost, because it comes out of the block. And cancelling the parent reaches all children, so nothing goes on running unseen. In Python this is `asyncio.TaskGroup` since 3.11. The idea was made popular by the nurseries of Trio; Kotlin and Java have similar scopes."],
  ["t", "Compare `TaskGroup` and `gather` in the error case.", "When one task fails, `gather` passes the first error on at once, and the others go on running without anybody waiting for them. Their later errors and results are lost, and they may still hold connections. A TaskGroup cancels the siblings, waits until they have cleaned up, and then raises an ExceptionGroup with all errors. For independent jobs where each may fail I use `gather(..., return_exceptions=True)`, which waits for all and gives me the errors as values. For work that belongs together I use the group."],
  ["t", "Why is “fire and forget” with `create_task` dangerous?", "For two reasons. The event loop holds only a weak reference to the task, so without a variable it can be collected by the garbage collector in the middle of its work. And its exception is stored in the task and reaches nobody; at best the log says much later “Task exception was never retrieved”. In addition nobody waits for the task at shutdown, so it is cut off. I give the task a parent: a long-lived TaskGroup, or a set with `add_done_callback(tasks.discard)`, and the task logs its own errors."],
  ["t", "A page needs three services. Two are required, one is optional. How do you build it?", "One TaskGroup with three tasks. The optional service is wrapped in a small coroutine that catches its expected errors, for example ConnectionError and TimeoutError, and returns None, so for the group it ends normally. The required ones do not catch anything: if one fails, the group cancels the others and raises. Around it I open the parcel with `except*` and turn it into one clear answer for the user. I also give the whole block a time limit with `asyncio.timeout`, so that a slow service does not hold the page for ever."],
  ["t", "Why does a TaskGroup raise an ExceptionGroup and not simply the first error?", "Several tasks can fail at nearly the same time, and a sibling may fail while it cleans up after being cancelled. If only the first error came out, the others would disappear, and one of them might be the real cause. A fixed type is also easier to handle than one that changes with the number of errors. The price is that a plain `except ValueError` does not match; you need `except*`. At the border of a module I often turn the parcel into one exception of my own, so that callers need not know that there were tasks inside."],
  ["t", "How do you limit the number of tasks that work at the same time?", "The TaskGroup has no parameter for it. The short way is a Semaphore: each task does `async with sem:` around the expensive part. All tasks exist from the beginning, though, which costs memory with very long lists. The other way is a fixed number of workers in the group that read from an `asyncio.Queue`; only as many tasks exist as there are workers, and with a `maxsize` the producer is slowed down too. In both cases each job catches its own expected errors, because otherwise a single failure cancels the whole run."],
  ["t", "Where do you start background work that has to outlive a request?", "In a group that lives as long as the application: it is opened when the server starts and closed at shutdown, for example in the lifespan function of the framework. Request handlers start tasks in it. Since one error would cancel all the others, each background task catches and logs everything itself. At shutdown the group waits, or cancels its tasks after a time limit. If the work must survive a crash, for example an invoice, a task in memory is not enough, and I put it into a database table or a message queue."],
  ["t", "A TaskGroup block does not end although one task has failed long ago. What do you look for?", "The group has cancelled the siblings and now waits for them. One of them does not end. Either it catches CancelledError and goes on, often through a bare `except:` or `except BaseException` in a loop, or it does long work in its `finally`, for example closes a connection to a server that no longer answers, or it blocks in synchronous code. I print the tasks with `asyncio.all_tasks()` and `task.print_stack()`, or use `python -m asyncio ps PID` from 3.14. The repair is to pass CancelledError on and to put a time limit on the cleanup."],
  ["t", "How do you end a TaskGroup early when you already have what you need?", "In Python 3.15 I call `tg.cancel()`: all tasks of the group are cancelled, and the block ends without an exception. In older versions I cancel the children one by one with `task.cancel()`, which the group accepts silently, or I use the documented trick: a task raises a private exception, and `except*` around the block swallows it. For the simple race “first answer wins” `asyncio.wait` with `FIRST_COMPLETED` also works, but then I have to cancel the rest and wait for it myself."],
  ["t", "What does the comparison with `goto` say about `create_task`?", "With `goto` the program could jump anywhere, so you could not understand a part without reading the whole. A bare `create_task` is similar: the function returns, but something of it goes on running, and the caller cannot see this. Questions like “is the file closed now?” have no local answer. With a TaskGroup a function that starts tasks also waits for them, so from outside it looks like an ordinary call: when it returns, it is finished. If it wants to leave something running, it has to ask for a group from its caller, and then the signature shows it."],
  ["c", "Fetch all or nothing", "Write `async def fetch_all(fetch, names)`. It calls `await fetch(name)` for all names at the same time and returns a dict name → result in the order of `names`. If one call fails, the others are cancelled and have ended before `fetch_all` raises; the first error comes out as itself, not as an ExceptionGroup.", `import asyncio
async def fetch_all(fetch, names):
    results = await asyncio.gather(*(fetch(n) for n in names))
    return dict(zip(names, results))`, `import asyncio
log, active = [], []
async def fetch(n):
    active.append(n)
    try:
        await asyncio.sleep(0.02 if n != "slow" else 0.2)
        if n == "bad":
            raise KeyError("bad")
        return n.upper()
    except asyncio.CancelledError:
        log.append(n)
        raise
    finally:
        active.remove(n)
r = await fetch_all(fetch, ["b", "a"])
assert list(r.items()) == [("b", "B"), ("a", "A")]
try:
    await fetch_all(fetch, ["slow", "bad"])
except KeyError as e:
    assert e.args == ("bad",)
else:
    raise AssertionError("the KeyError must come out")
assert log == ["slow"], "the slow one must be cancelled"
assert not active, "nothing may run on"
assert await fetch_all(fetch, []) == {}`, `import asyncio
async def fetch_all(fetch, names):
    try:
        async with asyncio.TaskGroup() as tg:
            tasks = {n: tg.create_task(fetch(n)) for n in names}
    except ExceptionGroup as eg:
        raise eg.exceptions[0] from None
    return {n: t.result() for n, t in tasks.items()}`],
  ["c", "At most n at a time", "Write `async def run_limited(jobs, limit)`. `jobs` is a list of functions without parameters that return a coroutine. At most `limit` of them run at the same time. Return a list in the order of `jobs`; a job that fails with an Exception leaves its exception object at its place and does not disturb the others.", `import asyncio
async def run_limited(jobs, limit):
    return await asyncio.gather(*(j() for j in jobs))`, `import asyncio
now = top = 0
def make(i):
    async def job():
        global now, top
        now += 1; top = max(top, now)
        try:
            await asyncio.sleep(0.01)
            if i == 3:
                raise ValueError(i)
            return i * i
        finally:
            now -= 1
    return job
r = await run_limited([make(i) for i in range(8)], 3)
assert top == 3, f"{top} at the same time"
assert isinstance(r[3], ValueError)
assert [x for i, x in enumerate(r) if i != 3] == [0, 1, 4, 16, 25, 36, 49]
assert await run_limited([], 2) == []`, `import asyncio
async def run_limited(jobs, limit):
    sem = asyncio.Semaphore(limit)
    async def one(job):
        async with sem:
            try:
                return await job()
            except Exception as e:
                return e
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(one(j)) for j in jobs]
    return [t.result() for t in tasks]`],
  ["c", "A home for background tasks", "Write `class Background`, an async context manager. `bg.start(coro)` starts a task and returns at once. A failing task disturbs nobody; its exception is added to the list `bg.errors`. When the block is left, all started tasks have ended.", `import asyncio
class Background:
    def __init__(self):
        self.errors = []
    async def __aenter__(self):
        return self
    async def __aexit__(self, *exc):
        pass
    def start(self, coro):
        asyncio.create_task(coro)`, `import asyncio
done = []
async def ok(n):
    await asyncio.sleep(0.02 * n)
    done.append(n)
async def bad():
    raise RuntimeError("mail server")
async with Background() as bg:
    bg.start(ok(2)); bg.start(bad()); bg.start(ok(1))
    assert done == [], "start must not wait"
assert done == [1, 2], "the block must wait for all"
assert [str(e) for e in bg.errors] == ["mail server"]`, `import asyncio
class Background:
    def __init__(self):
        self.errors = []
        self._tg = asyncio.TaskGroup()
    async def __aenter__(self):
        await self._tg.__aenter__()
        return self
    async def __aexit__(self, *exc):
        return await self._tg.__aexit__(*exc)
    def start(self, coro):
        self._tg.create_task(self._guard(coro))
    async def _guard(self, coro):
        try:
            await coro
        except Exception as e:
            self.errors.append(e)`],
],
/* == end structured-concurrency == */
/* == cancellation-timeouts == */
'cancellation-timeouts': [
  ["m", "What does `task.cancel()` do at the moment of the call?", ["It stops the task and frees its memory","It waits until the task has ended","It notes a request; the task gets a CancelledError at its next turn","It raises CancelledError in the calling code"], 2, "The task is still alive when `cancel()` returns. It ends later, and only if it cooperates."],
  ["m", "From which class is `asyncio.CancelledError` derived since Python 3.8?", ["BaseException","Exception","TimeoutError","OSError"], 0, "So an ordinary `except Exception` lets it pass, and retry loops no longer swallow it by accident."],
  ["m", "At which places can a task be hit by a cancel?", ["Between any two bytecodes","Only at the end of the coroutine","At every function call","At an `await` that really waits"], 3, "Only there the task gives control back to the loop. Everything between two such points runs through."],
  ["m", "A task runs `time.sleep(10)`. You cancel it after one second. When does it end?", ["After one second","After the sleep, at its next waiting `await`","Never, it raises a RuntimeError","After five seconds"], 1, "The whole loop stands still during `time.sleep`. Not even the call of `cancel()` could happen in this time."],
  ["m", "Which handler breaks cancelling?", ["`except Exception:`","`except ValueError:`","A bare `except:` that does not raise again","`finally:` with a cleanup"], 2, "A bare `except:` also catches BaseException, and so CancelledError."],
  ["m", "Where does the `try` belong that catches the TimeoutError of `asyncio.timeout(5)`?", ["Around the `async with` block","Inside the block, around the `await`","It makes no difference","Into the function that is called"], 0, "The error is made at the edge of the block. Inside you would see a CancelledError."],
  ["m", "What does `task.cancelling()` return?", ["True if the task has ended","The reason of the cancel","The number of cancelled children","The number of open requests to cancel this task"], 3, "Each `cancel()` adds one, `uncancel()` takes one back."],
  ["m", "Why does `asyncio.timeout` call `uncancel()`?", ["To start the task again","To take back its own request and to see whether somebody else has cancelled too","To stop the inner tasks","To set the clock back"], 1, "If a request of somebody else is still open, the CancelledError must travel on."],
  ["m", "The outer limit is 5 s, an inner block has 60 s. The work hangs. What comes out?", ["TimeoutError at the inner block after 60 s","Nothing, the larger limit wins","TimeoutError at the outer block after 5 s","Two TimeoutErrors"], 2, "The earliest limit wins. It passes through the inner block as a CancelledError."],
  ["m", "The outer task is cancelled while it is at `await asyncio.shield(inner)`. What is true?", ["The outer `await` raises CancelledError, `inner` goes on","Neither of the two is cancelled","Both are cancelled","`inner` is cancelled, the outer task goes on"], 0, "The shield keeps the request away from the inner task only."],
  ["m", "What do you have to do with a task behind a shield?", ["Nothing, the loop waits for it","Call `uncancel()` on it","Start it in a thread","Keep a reference and make sure that somebody waits for it"], 3, "Otherwise it is a lost task as in fire and forget."],
  ["m", "`async with asyncio.timeout(2): await asyncio.to_thread(slow)`. What happens after two seconds?", ["The thread is ended","The await ends, the thread goes on to the end of `slow`","The program waits until `slow` is ready","RuntimeError, threads cannot have a limit"], 1, "Python cannot stop a thread from outside. The limit has to be inside `slow` as well."],
  ["m", "What is the advantage of `await asyncio.wait([task])` over `await task` after a `cancel()`?", ["It is faster","It cancels the task a second time","It does not raise the error of the task, so your own cancel stays recognisable","It returns the result directly"], 2, "With `suppress(CancelledError)` around `await task` you could swallow a request that is meant for you."],
  ["m", "A task is cancelled before it had its first turn. What runs of its code?", ["Nothing, not even its `finally`","Everything up to the first `await`","Only the `finally`","All of it"], 0, "The coroutine never entered the `try`. So open resources inside the task, not before."],
  ["m", "What does Ctrl+C do in a program that runs with `asyncio.run()` since Python 3.11?", ["It ends the process at once","It is ignored","It raises KeyboardInterrupt at a random line of a task","It cancels the main task, so cleanup runs, and then raises KeyboardInterrupt"], 3, "Before, the interrupt could appear in the middle of the loop’s own code."],
  ["m", "Which call gives a limit that several functions can share without calculating?", ["`asyncio.wait_for(f(), 20)` in each of them","`asyncio.timeout_at(deadline)` with a point in time","`asyncio.sleep(20)`","`asyncio.shield(f())`"], 1, "A duration would begin again in each function. A deadline on the clock of the loop stays the same."],
  ["m", "How do you say “at most five seconds without new data”?", ["`asyncio.timeout(5)` around the whole download","`asyncio.shield` around each packet","`t.reschedule(loop.time() + 5)` whenever data arrives","`task.cancel()` after each packet"], 2, "The limit moves on with each packet. A fixed limit would also stop a download that works well but is long."],
  ["m", "Your cleanup calls `await conn.close()`, and the server no longer answers. What helps?", ["A small time limit around the cleanup","A bare `except:`","A second `cancel()` at the beginning","Leaving out the `finally`"], 0, "Without a limit everybody who waits for this task hangs: the group, the time limit, the shutdown."],
  ["m", "In which order do you shut down a service?", ["Cancel all tasks, then close the port","Close the database, then wait for the requests","Wait for all tasks without a limit, then exit","No new requests, let the old ones finish with a limit, cancel the rest, close the connections"], 3, "And the limit must be shorter than the time after which the platform kills the process."],
  ["m", "What is true about `asyncio.TimeoutError` since Python 3.11?", ["It has been removed","It is the same class as the built-in TimeoutError","It is derived from CancelledError","It is only raised by `wait_for`"], 1, "So `except TimeoutError` catches both, also the one of sockets."],
  ["o", `import asyncio
async def job():
    try:
        await asyncio.sleep(5)
    except Exception:
        print("E", end=" ")
    except asyncio.CancelledError:
        print("C", end=" ")
        raise
    finally:
        print("F", end=" ")
t = asyncio.create_task(job())
await asyncio.sleep(0)
t.cancel()
await asyncio.wait([t])
print(t.cancelled())`, ["E F False","C F False","C F True","E C F True"], 2, "CancelledError is no Exception. It is raised again, so the task counts as cancelled."],
  ["o", `import asyncio
async def job():
    try:
        print("start")
        await asyncio.sleep(5)
    finally:
        print("cleanup")
t = asyncio.create_task(job())
t.cancel()
await asyncio.wait([t])
print(t.cancelled())`, ["True","start","cleanup","False"], 0, "The task had no turn before it was cancelled, so its code never began."],
  ["o", `import asyncio
async def job():
    try:
        await asyncio.sleep(5)
    except asyncio.CancelledError:
        return "saved"
t = asyncio.create_task(job())
await asyncio.sleep(0)
print(t.cancel(), end=" ")
await asyncio.wait([t])
print(t.cancelled(), t.result())`, ["True True None","asyncio.exceptions.CancelledError","False False saved","True False saved"], 3, "The task swallowed the request and returned normally. So it does not count as cancelled."],
  ["o", `import asyncio
async def main():
    try:
        async with asyncio.timeout(0.02):
            try:
                await asyncio.sleep(1)
            except TimeoutError:
                print("inner")
            except asyncio.CancelledError:
                print("cancelled", end=" ")
                raise
    except TimeoutError:
        print("outer")
await main()`, ["inner","cancelled outer","outer","cancelled inner"], 1, "Inside it is a CancelledError, at the edge it becomes a TimeoutError."],
  ["o", `import asyncio
done = []
async def pay():
    await asyncio.sleep(0.04)
    done.append("paid")
async def request():
    await asyncio.shield(asyncio.ensure_future(pay()))
    done.append("mail")
t = asyncio.create_task(request())
await asyncio.sleep(0.01)
t.cancel()
await asyncio.sleep(0.1)
print(t.cancelled(), done)`, ["True ['paid']","True []","False ['paid', 'mail']","True ['paid', 'mail']"], 0, "The payment goes on behind the shield, the request itself is cancelled."],
  ["o", `import asyncio
async def main():
    async with asyncio.timeout(1) as t:
        await asyncio.sleep(0.01)
    print(t.expired(), end=" ")
    try:
        async with asyncio.timeout(0.01) as t:
            await asyncio.sleep(1)
    except TimeoutError:
        print(t.expired())
await main()`, ["True True","False False","False True","True False"], 2, "`expired()` says whether the clock of this block ran out."],
  ["o", `import asyncio
async def done():
    return 7
t = asyncio.create_task(done())
await t
print(t.cancel(), t.cancelled(), t.result())`, ["True True None","False False 7","True False 7","asyncio.exceptions.InvalidStateError: invalid state"], 1, "A finished task cannot be cancelled. `cancel()` returns False and changes nothing."],
  ["o", `import asyncio
async def main():
    me = asyncio.current_task()
    me.cancel(); me.cancel()
    print(me.cancelling(), end=" ")
    try:
        await asyncio.sleep(0)
    except asyncio.CancelledError:
        print(me.uncancel(), end=" ")
        print(me.uncancel())
await asyncio.create_task(main())`, ["1 0 0","2 2 2","0 1 2","2 1 0"], 3, "Two requests are open. Each `uncancel()` takes one back and returns the number that is left."],
  ["o", `import asyncio
async def job():
    await asyncio.sleep(5)
t = asyncio.create_task(job())
await asyncio.sleep(0)
t.cancel("user left")
try:
    await t
except asyncio.CancelledError as e:
    print(repr(e))`, ["CancelledError()","CancelledError('user left')","TimeoutError('user left')","None"], 1, "The message of `cancel` travels with the exception."],
  ["o", `import asyncio
async def main():
    try:
        await asyncio.wait_for(asyncio.sleep(1), 0.01)
    except TimeoutError as e:
        print(type(e) is asyncio.TimeoutError, isinstance(e, OSError))
await main()`, ["True True","True False","False True","False False"], 0, "They are one class since 3.11, and the built-in TimeoutError has always been a kind of OSError."],
  ["o", `import asyncio
n = 0
async def busy():
    global n
    for i in range(1000):
        n += 1
        if n % 100 == 0:
            await asyncio.sleep(0)
t = asyncio.create_task(busy())
await asyncio.sleep(0)
t.cancel()
await asyncio.wait([t])
print(n, t.cancelled())`, ["1000 False","1 True","1000 True","100 True"], 3, "The loop ran without a break up to its first `await`. Only there the request could reach it."],
  ["o", `import asyncio
async def main():
    out = []
    try:
        async with asyncio.timeout(0.3):
            try:
                async with asyncio.timeout(0.01):
                    await asyncio.sleep(5)
            except TimeoutError:
                out.append("inner")
            await asyncio.sleep(0.01)
            out.append("goes on")
    except TimeoutError:
        out.append("outer")
    print(out)
await main()`, ["['inner', 'outer']","['outer']","['inner', 'goes on']","['inner', 'goes on', 'outer']"], 2, "The inner limit is caught inside the outer block, and there is still time left."],
  ["t", "What exactly happens between `task.cancel()` and the end of the task?", "`cancel()` only notes the request, raises the counter `cancelling()` and wakes the task; if it is waiting for another future, that one is cancelled first. In the next round the loop throws a CancelledError into the coroutine, at the `await` where it was waiting. The exception travels up, `finally` and `async with` run, and these may wait themselves. When it leaves the coroutine, the task is marked as cancelled. If the code catches it and returns normally, the task ends with a result and does not count as cancelled. So the caller has to wait for the end."],
  ["t", "Why is CancelledError a BaseException, and what does that mean for your code?", "Until 3.7 it was an Exception, and every robust loop with `except Exception` swallowed it by accident: tasks could not be stopped, limits did not work. Since 3.8 it stands beside KeyboardInterrupt and SystemExit, because it is not an error but a request to end. In my code I can write `except Exception` for retries without a second thought. A bare `except:` and `except BaseException:` remain dangerous. If I catch it for the cleanup, the last line is `raise`. Mostly I do not mention it at all and use `finally`."],
  ["t", "Compare `asyncio.timeout` and `asyncio.wait_for`.", "`wait_for(aw, 5)` limits a single awaitable and returns its result. `async with asyncio.timeout(5)` limits a block, so several calls share one limit, and the object can be asked with `expired()` or moved with `reschedule()`. Both cancel the work and raise the built-in TimeoutError outside. `wait_for` ran its coroutine in a task of its own in older versions, which led to rare races; since 3.12 it is built on `timeout`. In new code I take the block. For a common deadline there is `timeout_at` with a point in time."],
  ["t", "How can `asyncio.timeout` tell its own cancel from one that comes from outside?", "By counting. At the start it remembers `task.cancelling()`. When the clock runs out, it calls `task.cancel()`, which adds one. When the CancelledError reaches the edge of the block, it calls `uncancel()`, which takes one off. If the count is now not higher than at the start, there was only its own request, and it raises TimeoutError. If it is higher, somebody else has cancelled as well, for example the user or a TaskGroup, and the CancelledError must go on. Without this counting an outer cancel could get lost in an inner limit."],
  ["t", "When do you use `shield`, and what are its traps?", "For a step whose interruption would leave an unclear state, for example a payment that is on its way. The outer task can be cancelled, the inner one goes on. The traps: the outer `await` still raises CancelledError, so the code after it does not run. The inner task has nobody who waits for it, so I keep a reference and wait for it in the `except`, or hand it to a group of the application. At the end of the program it is cancelled all the same. And it does not help against a crash, so for money I rather use idempotent requests with a stored state."],
  ["t", "A time limit of ten seconds is set, but the request takes forty. What may be the reasons?", "The limit works by cancelling, so the work has to cooperate. First: synchronous code blocks the loop, for example a calculation or a blocking library, then nobody can cancel at all. Second: a bare `except:` swallows the CancelledError and tries again. Third: the cleanup in `finally` waits for a server that does not answer. Fourth: the slow part runs in a thread; then the await ends in time, but the program waits for the thread at its end. I look with debug mode for slow callbacks and with `asyncio ps` where the tasks are waiting."],
  ["t", "How do you stop work that runs in a thread or in a database?", "Cancelling the await does not reach it. A thread cannot be stopped from outside, so the function needs a limit of its own: timeouts of the socket, the query, the lock, or an Event that it asks in its loop. For code that offers nothing like this I use a process, which can be ended. A query in the database goes on when the client stops listening, so I set a limit on the server, for example `statement_timeout` in PostgreSQL, or the driver sends a cancel. The inner limit should be a little shorter than the outer one, so that a clear error comes from inside."],
  ["t", "You call `task.cancel()` and then need to be sure that the task has ended. How?", "I wait for it. `await task` would raise its CancelledError in my code, and with `suppress(CancelledError)` I could also swallow a request that is meant for me. `await asyncio.wait([task])` only waits and raises nothing from the task. Afterwards I ask `task.cancelled()` and, if it is not cancelled, `task.exception()`. With `timeout=` I get back even if the task refuses, and can log it. If I can arrange the code in another way, I start the task in a TaskGroup, where the waiting is part of the block."],
  ["t", "Describe a clean shutdown of an asyncio service.", "On SIGTERM a handler sets an Event for which the main coroutine waits. Then the order is: close the listening port or report “not ready”, so that no new requests come; let the running ones finish with `asyncio.wait(tasks, timeout=20)`; cancel the rest and wait for them again; at last close the pools and connections, on which the tasks depended. The limit has to be shorter than the grace period of the platform, 30 seconds by default in Kubernetes. Consumers of a queue give unfinished messages back. A TaskGroup for the whole application does a part of it by itself."],
  ["t", "How do you test that a coroutine cleans up when it is cancelled?", "I start it as a task and bring it to a definite point: the fake service that it calls sets an Event when it is reached and then waits for ever. The test waits for this Event, so there is no guessing with sleep. Then it calls `task.cancel()`, waits with `asyncio.wait([task], timeout=1)`, and checks that the task is really cancelled and that nothing is left: no temporary file, no open connection, the lock is free. I repeat it for each important `await`. A second test covers the time limit and expects a TimeoutError outside."],
  ["c", "Try again within the limit", "Write `async def retry(func, tries, each, total)`. It calls `await func()` up to `tries` times. A call that takes longer than `each` seconds or raises ConnectionError counts as failed. After `total` seconds altogether, or when all tries have failed, raise TimeoutError. A cancel from outside must pass at once.", `import asyncio
async def retry(func, tries, each, total):
    for _ in range(tries):
        try:
            return await func()
        except:
            pass`, `import asyncio
calls = []
def script(*steps):
    it = iter(steps); calls.clear()
    async def f():
        s = next(it); calls.append(s)
        if s == "slow": await asyncio.sleep(5)
        if s == "down": raise ConnectionError
        if s == "bug": raise KeyError("bug")
        return s
    return f
assert await retry(script("down", "slow", "ok"), 3, 0.03, 2) == "ok"
assert calls == ["down", "slow", "ok"]
async def fails(exc, *a):
    try:
        async with asyncio.timeout(3):
            await retry(*a)
    except exc:
        return True
    raise AssertionError(f"expected {exc.__name__}")
await fails(TimeoutError, script("down", "down"), 2, 0.03, 2)
assert len(calls) == 2
loop = asyncio.get_running_loop(); t0 = loop.time()
await fails(TimeoutError, script(*["slow"] * 50), 50, 0.05, 0.12)
assert loop.time() - t0 < 1 and len(calls) < 10, "total must end it"
await fails(KeyError, script("bug", "ok"), 2, 1, 2)
t = asyncio.create_task(retry(script("slow", "ok"), 2, 5, 9))
await asyncio.sleep(0.02); t.cancel(); await asyncio.wait([t], timeout=1)
assert t.done() and t.cancelled(), "the cancel must pass"`, `import asyncio
async def retry(func, tries, each, total):
    async with asyncio.timeout(total):
        for _ in range(tries):
            try:
                async with asyncio.timeout(each):
                    return await func()
            except (TimeoutError, ConnectionError):
                pass
        raise TimeoutError(f"{tries} tries failed")`],
  ["c", "Stop them all", "Write `async def stop(tasks, grace)`. It lets the tasks run for up to `grace` seconds, then cancels those that are not done and waits until they have ended. Return a tuple `(finished, cancelled)` with the two numbers. It never raises because of a failed task; a failed task counts as finished.", `import asyncio
async def stop(tasks, grace):
    for t in tasks:
        t.cancel()
    return 0, len(tasks)`, `import asyncio
log = []
async def job(s, fail=False):
    try:
        await asyncio.sleep(s)
        if fail: raise ValueError
    finally:
        await asyncio.sleep(0.01)
        log.append(s)
ts = [asyncio.create_task(job(*a)) for a in ((0.01,), (0.02, True), (5,), (6,))]
assert await asyncio.wait_for(stop(ts, 0.2), 2) == (2, 2)
assert sorted(log) == [0.01, 0.02, 5, 6], "wait for the cleanup"
assert all(t.done() for t in ts)
t = asyncio.create_task(job(0.01))
loop = asyncio.get_running_loop(); t0 = loop.time()
assert await stop([t], 3) == (1, 0)
assert loop.time() - t0 < 1, "do not wait longer than necessary"
assert await stop([], 1) == (0, 0)`, `import asyncio
async def stop(tasks, grace):
    if not tasks:
        return 0, 0
    done, late = await asyncio.wait(tasks, timeout=grace)
    for t in late:
        t.cancel()
    if late:
        await asyncio.wait(late)
    gone = sum(t.cancelled() for t in tasks)
    return len(tasks) - gone, gone`],
  ["c", "Finish what you began", "Write `async def finish(coro)`. It runs the coroutine and returns its result. If the caller is cancelled in the meantime, the coroutine still runs to its end, and only then the CancelledError is raised.", `import asyncio
async def finish(coro):
    return await coro`, `import asyncio
book = []
async def pay(x):
    await asyncio.sleep(0.05)
    book.append(x)
    return x * 2
assert await finish(pay(1)) == 2
t = asyncio.create_task(finish(pay(5)))
await asyncio.sleep(0.01)
t.cancel()
await asyncio.wait([t])
assert book == [1, 5], "the payment must be completed before finish ends"
assert t.cancelled(), "the cancel must come out afterwards"
async def bad():
    raise KeyError("k")
try:
    await finish(bad())
except KeyError:
    pass
else:
    raise AssertionError("errors must come out")`, `import asyncio
async def finish(coro):
    task = asyncio.ensure_future(coro)
    try:
        return await asyncio.shield(task)
    except asyncio.CancelledError:
        if not task.done():
            await asyncio.wait([task])
        raise`],
],
/* == end cancellation-timeouts == */
};
