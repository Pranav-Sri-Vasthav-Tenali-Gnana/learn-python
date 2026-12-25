export default {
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
    for c in asyncio.as_completed([f("a", 0.4), f("b", 0.01), f("c", 0.2)]):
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
/* == async-sync-primitives == */
'async-sync-primitives': [
  ["m", "Where can a second asyncio task change shared data while the first one is in the middle of a function?", ["Anywhere, as with threads","Only at the end of the function","Only at an `await` (or `async for`, `async with`) that really waits","Nowhere, there is only one thread"], 2, "Between two such places the task cannot be interrupted. That is why you can read the gaps off the code."],
  ["m", "Two tasks run `count += 1` on a shared int in a loop without any `await`. What do you need?", ["Nothing, the line cannot be interrupted by another task","An `asyncio.Lock`","A `threading.Lock`","An `asyncio.Semaphore(2)`"], 0, "No `await`, no switch. With threads the answer would be another one."],
  ["m", "Fifty tasks run `if token is None: token = await login()`. How many logins may happen?", ["One","Two","None","Fifty"], 3, "While the first one waits for its login, all the others look too and find None."],
  ["m", "Why do you look a second time after `async with lock:`?", ["Because the lock might be broken","Because the task that was in before may already have done the work","Because `async with` can return without the lock","To bind the lock to the loop"], 1, "Without the second look all fifty would still log in, only one after the other."],
  ["m", "What is the single flight pattern?", ["Only one request per second","A queue with one place","All tasks await one shared Task that does the work once","A lock that is never released"], 2, "The first caller creates the task and stores it without an `await` before. The others find it and wait for the same result."],
  ["m", "What happens when a task that holds an `asyncio.Lock` tries to take it again?", ["It waits for itself for ever","It works, the lock counts","RuntimeError: already acquired","The lock is released"], 0, "The lock is not reentrant, and asyncio has no RLock."],
  ["m", "A coroutine holds a `threading.Lock` and awaits a request. Another task wants the lock with `with lock:`. What follows?", ["The second task waits, the loop goes on","RuntimeError","The lock passes to the second task","The whole thread stops, and the first task can never release it"], 3, "The thread lock puts the thread to sleep, and the holder needs just this thread."],
  ["m", "In which order do waiting tasks get an `asyncio.Lock`?", ["By chance","In the order in which they began to wait","The youngest first","By the name of the task"], 1, "The asyncio lock is fair. The locks of `threading` promise nothing of the kind."],
  ["m", "What does `asyncio.Semaphore(5)` limit?", ["The number of requests per second","The number of tasks that may exist","The number of tasks that are inside its block at the same time","The waiting time to five seconds"], 2, "Fast requests may still add up to hundreds per second. For a rate you need a clock."],
  ["m", "A function contains `limit = asyncio.Semaphore(5)` as its first line and then `async with limit:`. It is started 100 times. How many run at once?", ["100","5","20","1"], 0, "Each call has a semaphore of its own. The limit must be one common object."],
  ["m", "What does `await q.put(x)` do on a queue with `maxsize=100` that is full?", ["It raises QueueFull","It throws away the oldest entry","It enlarges the queue","It waits until a place is free"], 3, "That is the back pressure: the producer is slowed down to the speed of the consumers."],
  ["m", "A producer runs `for x in big: await q.put(x)` on a queue without `maxsize`. What is the danger?", ["The entries come out in the wrong order","`put` never waits, so the producer holds the loop and fills the memory","`put` raises QueueFull after 1,000 entries","The consumers get each entry twice"], 1, "An `await` that has nothing to wait for does not give the turn away."],
  ["m", "What happens after `q.shutdown()` (Python 3.13)?", ["All entries are thrown away","`get` returns None for ever","`put` raises QueueShutDown, `get` first hands out the rest","The workers are cancelled"], 2, "With `immediate=True` the rest is thrown away and waiting getters wake up at once."],
  ["m", "`await q.join()` never returns, although the queue is empty. What is the likely reason?", ["An entry was taken, but `task_done()` was not called for it","The queue has no `maxsize`","`join` waits for `shutdown`","A producer uses `put_nowait`"], 0, "`join` counts `put` against `task_done()`. A worker that died in between leaves the counter above zero."],
  ["m", "Who may call `event.set()` of an `asyncio.Event`?", ["Any thread","Only the task that created it","Only the waiting task","Code in the thread of the loop; other threads use `loop.call_soon_threadsafe(event.set)`"], 3, "The objects of asyncio are not safe for threads."],
  ["m", "What does `event.set()` do with the tasks that wait for it?", ["It runs them at once, before the next line","It marks them as ready; they run when the present task waits","It cancels them","It wakes only the first one"], 1, "Like everything in asyncio: a switch only at an `await`."],
  ["m", "A service allows ten requests per second. Which tool fits?", ["`asyncio.Semaphore(10)`","`asyncio.Barrier(10)`","A token bucket that is filled by the clock","`asyncio.Queue(maxsize=10)`"], 2, "A semaphore gives the place back when the request ends, however fast this is."],
  ["m", "Four server processes each use an `asyncio.Lock` around the refresh of a token. How many refreshes happen at worst?", ["Four, each process has its own lock","One","None","One per task"], 0, "For a common lock the processes need a common place, for example the database or Redis."],
  ["m", "Which primitive lets a group of tasks go on only when all of them have arrived?", ["Event","Semaphore","Condition","Barrier (3.11)"], 3, "`await barrier.wait()` returns when the number given at its creation has been reached."],
  ["m", "A worker thread wants to run a coroutine on the loop of the main thread and get its result. What does it use?", ["`await coro`","`asyncio.run(coro)`","`asyncio.run_coroutine_threadsafe(coro, loop).result()`","`loop.create_task(coro)`"], 2, "It hands the coroutine over safely and gives back a `concurrent.futures.Future`. `create_task` may only be called in the thread of the loop."],
  ["o", `import asyncio
n = 0
async def add():
    global n
    x = n
    await asyncio.sleep(0)
    n = x + 1
async def main():
    await asyncio.gather(*(add() for _ in range(10)))
    print(n)
await main()`, ["10","0","1","9"], 2, "All ten read 0 before the first one writes. The `await` lies between reading and writing."],
  ["o", `import asyncio
n = 0
lock = asyncio.Lock()
async def add():
    global n
    async with lock:
        x = n
        await asyncio.sleep(0)
        n = x + 1
async def main():
    await asyncio.gather(*(add() for _ in range(10)))
    print(n, lock.locked())
await main()`, ["10 False","1 False","10 True","1 True"], 0, "The lock makes reading and writing one step for all who use it."],
  ["o", `import asyncio
loads = 0
async def load():
    global loads
    loads += 1
    await asyncio.sleep(0.01)
    return "v"
cache = None
lock = asyncio.Lock()
async def get():
    global cache
    async with lock:
        cache = await load()
    return cache
async def main():
    await asyncio.gather(get(), get(), get())
    print(loads)
await main()`, ["1","0","2","3"], 3, "The second look is missing. The lock only makes them load one after the other."],
  ["o", `import asyncio
order = []
lock = asyncio.Lock()
async def t(name):
    async with lock:
        order.append(name)
        await asyncio.sleep(0)
async def main():
    await lock.acquire()
    ts = [asyncio.create_task(t(c)) for c in "CAB"]
    await asyncio.sleep(0)
    lock.release()
    await asyncio.wait(ts)
    print("".join(order))
await main()`, ["ABC","CAB","BAC","CBA"], 1, "First come, first served, in the order in which they began to wait."],
  ["o", `import asyncio
async def main():
    q = asyncio.Queue(maxsize=2)
    q.put_nowait(1); q.put_nowait(2)
    try:
        q.put_nowait(3)
    except asyncio.QueueFull:
        print("full", q.qsize(), end=" ")
    print(await q.get(), q.full())
await main()`, ["full 2 1 False","full 3 1 True","1 False","full 2 2 False"], 0, "`put_nowait` does not wait but raises QueueFull. After one `get` there is a place again."],
  ["o", `import asyncio
async def main():
    q = asyncio.Queue()
    q.put_nowait("a"); q.put_nowait("b")
    q.shutdown()
    out = []
    try:
        while True:
            out.append(await q.get())
    except asyncio.QueueShutDown:
        print(out, "closed")
await main()`, ["[] closed","['a'] closed","['a', 'b'] closed","asyncio.queues.QueueShutDown"], 2, "What is inside still comes out. Only then `get` raises."],
  ["o", `import asyncio
async def main():
    q = asyncio.Queue()
    q.put_nowait("a"); q.put_nowait("b")
    q.shutdown(immediate=True)
    try:
        print(await q.get())
    except asyncio.QueueShutDown:
        print("closed", q.qsize())
await main()`, ["a","closed 2","b","closed 0"], 3, "The emergency exit empties the queue and raises at once."],
  ["o", `import asyncio
top = now = 0
sem = asyncio.Semaphore(2)
async def job():
    global top, now
    async with sem:
        now += 1; top = max(top, now)
        await asyncio.sleep(0.005)
        now -= 1
async def main():
    await asyncio.gather(*(job() for _ in range(7)))
    print(top, now, sem.locked())
await main()`, ["7 0 False","2 0 False","2 0 True","1 0 False"], 1, "Never more than two are inside, and at the end all places are free again."],
  ["o", `import asyncio
log = []
async def waiter(e, n):
    await e.wait()
    log.append(n)
async def main():
    e = asyncio.Event()
    ts = [asyncio.create_task(waiter(e, i)) for i in range(2)]
    await asyncio.sleep(0)
    e.set()
    log.append("set")
    e.clear()
    await asyncio.wait(ts)
    print(log)
await main()`, ["['set', 0, 1]","[0, 1, 'set']","['set']","['set', 0]"], 0, "`set` only marks the two as ready. They run later, and the `clear` no longer matters to them."],
  ["o", `import asyncio
async def producer(q):
    for i in range(3):
        await q.put(i)
        print(f"p{i}", end=" ")
async def consumer(q):
    for _ in range(3):
        x = await q.get()
        print(f"c{x}", end=" ")
async def main():
    q = asyncio.Queue()
    await asyncio.gather(producer(q), consumer(q))
await main()`, ["p0 c0 p1 c1 p2 c2","c0 c1 c2 p0 p1 p2","p0 p1 p2 c0 c1 c2","p0 p1 c0 c1 p2 c2"], 2, "On a queue without a limit `put` never waits, so the producer runs to its end first."],
  ["o", `import asyncio
async def main():
    s = asyncio.BoundedSemaphore(1)
    async with s:
        print(s.locked(), end=" ")
    try:
        s.release()
    except ValueError:
        print("too often")
await main()`, ["False too often","True too often","True","ValueError: BoundedSemaphore released too many times"], 1, "The bounded kind notices a release for which there was no acquire. A plain Semaphore would silently get two places."],
  ["o", `import asyncio
async def main():
    lock = asyncio.Lock()
    async with lock:
        try:
            async with asyncio.timeout(0.02):
                async with lock:
                    print("in")
        except TimeoutError:
            print("stuck", lock.locked())
await main()`, ["in","stuck False","RuntimeError","stuck True"], 3, "The lock is not reentrant. Without the time limit the task would wait for itself for ever."],
  ["t", "asyncio runs in one thread. Why can there still be races?", "A task gives its turn away at each `await` that really waits. If it has read shared data before and acts on it afterwards, another task may have changed the data in between. The classic case is `if cache is None: cache = await load()`: fifty tasks look before the first one has finished, and all load. What cannot happen is a switch in the middle of a line without `await`, so `count += 1` is safe. I search the code for shared state on both sides of an `await`, and only there I use a lock or a shared task."],
  ["t", "Compare `asyncio.Lock` and `threading.Lock`.", "`threading.Lock` puts a thread to sleep, `asyncio.Lock` suspends a task while the thread goes on with others. The asyncio lock is a plain Python object: fair, not reentrant, bound to one loop, and not safe for threads. A thread lock around an `await` leads to a hang: the second task puts the thread to sleep in which the first one would have to release the lock. In coroutines I take the asyncio lock, and a thread lock only for tiny blocks without `await` that are shared with real threads. An asyncio lock has no timeout parameter; I put `asyncio.timeout` around it."],
  ["t", "What is a cache stampede, and how do you prevent it in asyncio?", "An entry expires, and all requests that need it in this moment find it missing and load it at the same time. The slow source gets a hundred equal queries. Inside one process I use a lock per key with a second look, or single flight: the first request stores the running task under the key, the others await the same task. If it fails, the entry is removed, so that the next one tries again. Between several processes this is not enough; there I use a lock in Redis, serve the old value while one refreshes it, or let the lifetimes differ by a random amount."],
  ["t", "What does `maxsize` of an `asyncio.Queue` do for the whole program?", "It gives back pressure. When the queue is full, `put` waits, and so the producer runs only as fast as the consumers. The memory stays small and the waiting time of an entry stays limited. Without `maxsize`, `put` never waits; a fast producer fills the memory, and since it never gives its turn away, the consumers may not even begin. For the size I take a small multiple of the number of workers. If waiting is not allowed, for example with measurements that come from outside, I use `put_nowait` and decide on QueueFull what is thrown away."],
  ["t", "How do you end a group of workers that read from a queue?", "From 3.13 the producer calls `q.shutdown()` when it is done. `get` hands out the rest and then raises QueueShutDown, which each worker catches around its loop in order to return. Workers and producer are in one TaskGroup, so the block ends when all are done, and an error comes out. In older versions I put one sentinel per worker into the queue, or I wait for `q.join()` and cancel the workers. For `join`, `task_done()` has to be in a `finally`, otherwise a single failure makes it wait for ever. For an emergency there is `shutdown(immediate=True)`."],
  ["t", "Semaphore or worker pool with a queue: how do you decide?", "A semaphore is the smallest change: the tasks exist already, and only one step, for example a request to a certain service, has to be limited. But each task exists from the start, so a million addresses mean a million tasks. A queue with n workers creates only n tasks, takes the work bit by bit and slows the producer down. So for long lists, for files and for endless streams I take the queue, for a few hundred jobs or for a limit across different parts of the program the semaphore. Both can be combined: twenty workers, but only five connections to one host."],
  ["t", "Explain a token bucket and how you would write it for asyncio.", "The bucket holds at most `size` tokens and is refilled with `rate` tokens per second. Each request takes one. So short bursts up to `size` are allowed, and in the long run it is `rate` per second. I store the number and the time of the last look, and calculate on each call what has been added; no background task is needed. If less than one token is there, the task sleeps for the missing time. An `asyncio.Lock` around it keeps the order and prevents that all wake up for the same token. It counts for one process; for several I would keep the bucket in Redis."],
  ["t", "A crawler hangs after a few hours. All workers were started with `create_task`, the main function waits in `q.join()`. What do you suspect?", "One or more workers have died with an exception, and because of the bare `create_task` nobody saw it. The entry they held was never marked with `task_done()`, so `join()` waits for ever. I would look at the tasks with `python -m asyncio ps` or `asyncio.all_tasks()` and count the workers. The repair: start the workers in a TaskGroup, so that an unexpected error becomes visible; `task_done()` in a `finally`; expected errors of one address caught in the loop; a time limit around each request, because a worker that waits for ever looks the same from outside."],
  ["t", "How do threads and an event loop work together safely?", "The objects of asyncio belong to the thread of their loop. Another thread may touch them only through two doors: `loop.call_soon_threadsafe(f, *args)` for a plain function, for example `event.set` or `q.put_nowait`, and `asyncio.run_coroutine_threadsafe(coro, loop)`, which returns a `concurrent.futures.Future` with the result. In the other direction the loop hands blocking work to a thread with `asyncio.to_thread`. A direct `q.put_nowait` from a thread may look fine for a long time, but the loop does not wake up from its sleep, and the data can be damaged."],
  ["t", "When do you not need a lock in async code, although data is shared?", "If there is no `await` between reading and writing. `stats[key] += 1`, adding to a list, swapping two attributes: in one thread with one loop nobody can come in between. The same holds if only one task writes and the others read complete values. A lock there costs little, but it misleads the reader, who looks for a danger that does not exist. What I do is keep such steps in a small synchronous method, since a function without `async` cannot contain an `await`. So the protection stays when somebody changes the code later."],
  ["c", "Load once", "Write `class Cache` with `Cache(load)` and `async def get(key)`. `load(key)` is a coroutine function. Tasks that ask for the same key at the same time share one call; different keys load side by side. A finished value is kept. If a load fails, all who wait get the error, and the next `get` tries again.", `import asyncio
class Cache:
    def __init__(self, load):
        self.load, self.data = load, {}
    async def get(self, key):
        if key not in self.data:
            self.data[key] = await self.load(key)
        return self.data[key]`, `import asyncio
calls, now, top, broken = [], 0, 0, True
async def load(k):
    global now, top
    calls.append(k); now += 1; top = max(top, now)
    await asyncio.sleep(0.02)
    now -= 1
    if k == "bad" and broken:
        raise ConnectionError(k)
    return k.upper()
c = Cache(load)
assert await asyncio.gather(*(c.get("a") for _ in range(20))) == ["A"] * 20
assert calls == ["a"], f"{len(calls)} loads"
assert await c.get("a") == "A" and calls == ["a"]
await asyncio.gather(c.get("x"), c.get("y"))
assert top == 2, "different keys must load side by side"
r = await asyncio.gather(c.get("bad"), c.get("bad"), return_exceptions=True)
assert [type(e) for e in r] == [ConnectionError] * 2 and calls.count("bad") == 1
broken = False
assert await c.get("bad") == "BAD", "an error must not be kept"`, `import asyncio
class Cache:
    def __init__(self, load):
        self._load, self._tasks = load, {}
    async def get(self, key):
        task = self._tasks.get(key)
        if task is None:
            task = self._tasks[key] = asyncio.create_task(self._load(key))
        try:
            return await asyncio.shield(task)
        except Exception:
            if self._tasks.get(key) is task:
                del self._tasks[key]
            raise`],
  ["c", "Workers with an end", "Write `async def crawl(urls, fetch, workers)`. `workers` tasks take the addresses from a queue with `maxsize=workers` and call `await fetch(url)`. Return `(results, errors)`: two dicts, url → value and url → exception. An Exception costs only its address. When it returns, no worker is left. `urls` may be a long generator: never read more than about 2 × `workers` + 2 addresses ahead.", `import asyncio
async def crawl(urls, fetch, workers):
    results = {}
    for u in urls:
        results[u] = await fetch(u)
    return results, {}`, `import asyncio
now = top = done = read = ahead = 0
async def fetch(u):
    global now, top, done
    now += 1; top = max(top, now)
    await asyncio.sleep(0.002)
    now -= 1; done += 1
    if u % 10 == 3:
        raise ValueError(u)
    return u * 2
def urls():
    global read, ahead
    for i in range(60):
        read += 1; ahead = max(ahead, read - done)
        yield i
before = len(asyncio.all_tasks())
res, err = await asyncio.wait_for(crawl(urls(), fetch, 4), 15)
assert top == 4, f"{top} at once"
assert sorted(err) == [3, 13, 23, 33, 43, 53] and isinstance(err[3], ValueError)
assert len(res) == 54 and res[59] == 118
assert ahead <= 10, f"{ahead} addresses read ahead"
assert len(asyncio.all_tasks()) == before, "a worker is left"
assert await asyncio.wait_for(crawl([], fetch, 3), 2) == ({}, {})`, `import asyncio
async def crawl(urls, fetch, workers):
    q, results, errors = asyncio.Queue(maxsize=workers), {}, {}
    async def worker():
        while True:
            try:
                url = await q.get()
            except asyncio.QueueShutDown:
                return
            try:
                results[url] = await fetch(url)
            except Exception as e:
                errors[url] = e
    async with asyncio.TaskGroup() as tg:
        for _ in range(workers):
            tg.create_task(worker())
        for url in urls:
            await q.put(url)
        q.shutdown()
    return results, errors`],
  ["c", "A lock for each key", "Write `class KeyLock` so that `async with locks.hold(key):` lets only one task in per key, while different keys do not disturb each other. When nobody holds or waits for a key any more, nothing of it may stay in memory: `len(locks)` returns the number of keys in use.", `import asyncio
from contextlib import asynccontextmanager
class KeyLock:
    def __init__(self):
        self.lock = asyncio.Lock()
    @asynccontextmanager
    async def hold(self, key):
        async with self.lock:
            yield
    def __len__(self):
        return 0`, `import asyncio
locks, now, top, both = KeyLock(), {}, {}, 0
async def job(k):
    global both
    async with locks.hold(k):
        now[k] = now.get(k, 0) + 1
        top[k] = max(top.get(k, 0), now[k])
        both = max(both, sum(now.values()))
        await asyncio.sleep(0.005)
        now[k] -= 1
ts = [asyncio.create_task(job(k)) for k in "aabbab"]
await asyncio.sleep(0)
assert len(locks) == 2, f"{len(locks)} keys in use"
await asyncio.wait_for(asyncio.gather(*ts), 5)
assert top == {"a": 1, "b": 1}, "one at a time per key"
assert both == 2, "different keys must run side by side"
assert len(locks) == 0, "free keys must disappear"
try:
    async with locks.hold("e"):
        raise ValueError
except ValueError:
    pass
assert len(locks) == 0`, `import asyncio
from contextlib import asynccontextmanager
class KeyLock:
    def __init__(self):
        self._locks = {}                 # key -> [lock, users]
    @asynccontextmanager
    async def hold(self, key):
        entry = self._locks.setdefault(key, [asyncio.Lock(), 0])
        entry[1] += 1
        try:
            async with entry[0]:
                yield
        finally:
            entry[1] -= 1
            if not entry[1]:
                del self._locks[key]
    def __len__(self):
        return len(self._locks)`],
],
/* == end async-sync-primitives == */
/* == streams-protocols == */
'streams-protocols': [
  ["m", "What does TCP guarantee to the receiver?", ["Each `write` arrives as one `read`","The bytes arrive in the right order, but without borders between messages","Messages of up to 64 KiB stay together","Each message is confirmed to your program"], 1, "The network may join pieces or cut them. The borders are the business of your protocol."],
  ["m", "What does `asyncio.start_server(handle, host, port)` do for each new connection?", ["It starts a thread","It starts a process","It runs `handle(reader, writer)` in a new task","It puts the connection into a queue"], 2, "So a thousand connections are a thousand tasks in one thread."],
  ["m", "`await reader.readline()` returns `b\"\"`. What has happened?", ["The other side has closed its direction of the connection","An empty line has arrived","The time limit has run out","The line was too long"], 0, "An empty line would be `b\"\\n\"`. `b\"\"` ends the usual loop `while line := await reader.readline()`."],
  ["m", "Which method raises IncompleteReadError when the connection ends too early?", ["`read(n)`","`readline()`","`drain()`","`readexactly(n)`"], 3, "It cannot give you less than you have asked for. The rest is in `e.partial`."],
  ["m", "Why is `writer.write(data)` not a coroutine?", ["Because it sends the data in a thread","It only puts the data into a buffer (or sends at once what is possible) and never waits","Because it blocks until everything has been sent","It is a coroutine, you have to await it"], 1, "That is why the waiting has a call of its own: `await writer.drain()`."],
  ["m", "When does `await writer.drain()` really wait?", ["Always until the buffer is empty","Until the client has confirmed","When the buffer has risen above its high mark, until it is below the low mark","Only after `close()`"], 2, "By default 64 KiB and 16 KiB. Below the high mark it returns at once."],
  ["m", "A server sends large files with `write` in a loop and without `drain`. What is the consequence with a slow client?", ["The unsent data pile up in the memory of the server","Data are lost","`write` raises BufferError","The client gets the data in the wrong order"], 0, "On your own computer you do not notice it, since every client is fast there."],
  ["m", "How do you find out for certain that the other side has processed your message?", ["`await writer.drain()`","`await writer.wait_closed()`","`writer.is_closing()`","It has to answer in your protocol, for example with `ok`"], 3, "`drain` and `close` only say something about your own buffer."],
  ["m", "What does `writer.write_eof()` do?", ["It closes the connection in both directions","It writes the byte 0","It closes the sending direction; you can still receive","It empties the buffer without sending"], 2, "The other side reads `b\"\"` and can still send its answer."],
  ["m", "A device loses its power. What does the server notice, if it only waits in `readline()`?", ["ConnectionResetError at once","`b\"\"` after a few seconds","Nothing, it waits on","IncompleteReadError"], 2, "Nobody says goodbye. So each read needs a time limit, or the partners exchange signs of life."],
  ["m", "Which attack uses many connections that send a byte every few seconds?", ["Slowloris","SQL injection","Cross-site scripting","Replay"], 0, "It costs the attacker nearly nothing. Limits for time and for the number of connections help."],
  ["m", "A message has its length in four bytes in front. What must you do before reading the rest?", ["Send the length back","Wait for `drain()`","Turn the length into text","Compare the length with a maximum"], 3, "Otherwise a client says “four gigabytes” and your server collects them in memory."],
  ["m", "What does `struct.pack(\">I\", 5)` give?", ["`b\"5\"`","`b\"\\x00\\x00\\x00\\x05\"`","`b\"\\x05\\x00\\x00\\x00\"`","`5`"], 1, "`>` means the big end first, the usual order in the network, `I` an unsigned number of four bytes."],
  ["m", "Which statement about `asyncio.Protocol` is right?", ["Its methods are coroutines","You call `data_received` to get data","The loop calls its ordinary methods when something happens","It replaces the transport"], 2, "`connection_made`, `data_received`, `connection_lost`: everything comes to you, and nothing in there may wait."],
  ["m", "What do you have to do yourself in `data_received(data)` that a StreamReader does for you?", ["Collect the pieces and cut complete messages out of them","Decrypt the data","Confirm the packets to TCP","Start a new task for each byte"], 0, "`data` is any piece, half a line or three lines. You keep the rest for the next call."],
  ["m", "Why are uvicorn, aiohttp and asyncpg built on protocols and not on streams?", ["Streams cannot do TLS","Streams exist only on Linux","Protocols run in several threads","There are fewer turns of the loop and fewer tasks per packet, so they are faster"], 3, "For your own small server this hardly matters, and streams are much easier to read."],
  ["m", "You need UDP in asyncio. What do you use?", ["`asyncio.open_connection(udp=True)`","`loop.create_datagram_endpoint` with a DatagramProtocol","`asyncio.start_server`","A StreamReader for each packet"], 1, "UDP has packets and no connection, so the streams have no form for it."],
  ["m", "You start a program with `stdout=PIPE` and call `await proc.wait()` before you read. When does this hang?", ["Always","Only on Windows","When the program writes more than fits into the pipe","When the program writes nothing"], 2, "The program waits for a reader, you wait for its end. `communicate()` does both at the same time."],
  ["m", "What does port 0 mean in `start_server(handle, \"127.0.0.1\", 0)`?", ["The operating system chooses a free port","The server accepts nothing","All ports are opened","It is the standard port 80"], 0, "Good for tests: you ask for the number with `server.sockets[0].getsockname()[1]`."],
  ["m", "`handle` raises a KeyError for one client. What happens to the server?", ["It stops","It closes all connections","It raises the KeyError in `serve_forever`","The error is logged, the others go on; the connection stays open unless you close it"], 3, "So put `writer.close()` into a `finally`."],
  ["o", `import asyncio
async def main():
    r = asyncio.StreamReader()
    r.feed_data(b"berl")
    r.feed_data(b"in 21\\nro")
    r.feed_eof()
    print(await r.readline(), await r.readline(), await r.readline())
await main()`, ["b'berl' b'in 21\\n' b'ro'","b'berlin 21' b'ro' b''","b'berlin 21\\n' b'' b''","b'berlin 21\\n' b'ro' b''"], 3, "The pieces are put together. The last line has no `\\n`, because the connection ended in the middle."],
  ["o", `import asyncio
async def main():
    r = asyncio.StreamReader()
    r.feed_data(b"abc")
    r.feed_eof()
    try:
        await r.readexactly(5)
    except asyncio.IncompleteReadError as e:
        print(e.partial, e.expected)
await main()`, ["b'abc' 5","b'' 5","b'abc' 2","None 5"], 0, "Five bytes were expected, three have come. They are in `partial`."],
  ["o", `import asyncio
async def main():
    r = asyncio.StreamReader()
    r.feed_data(b"one two three")
    print(await r.read(3), await r.read(100))
await main()`, ["b'one' b'two three'","b'one two three' b''","b'one' b' two three'","b'one' b''"], 2, "`read(n)` returns at most n bytes, and as soon as anything is there. It does not wait for 100."],
  ["o", `import asyncio
async def main():
    r = asyncio.StreamReader(limit=8)
    r.feed_data(b"a very long line\\n")
    try:
        print(await r.readline())
    except ValueError:
        print("too long")
await main()`, ["b'a very l'","too long","b'a very long line\\n'","b''"], 1, "The limit protects the memory. The default is 64 KiB."],
  ["o", `import asyncio
async def main():
    r = asyncio.StreamReader()
    r.feed_data(b"x=1;y=2;z")
    print(await r.readuntil(b";"), end=" ")
    r.feed_eof()
    print(await r.read(), r.at_eof())
await main()`, ["b'x=1' b'y=2;z' True","b'x=1;' b'y=2;' False","b'x=1;y=2;' b'z' True","b'x=1;' b'y=2;z' True"], 3, "`readuntil` returns the end sign as well. `read()` without a number reads up to the end."],
  ["o", `import asyncio
class Lines(asyncio.Protocol):
    def __init__(self):
        self.rest, self.lines = b"", []
    def data_received(self, data):
        *full, self.rest = (self.rest + data).split(b"\\n")
        self.lines += full
p = Lines()
for piece in (b"a", b"b\\nc\\nd", b"e"):
    p.data_received(piece)
print(p.lines, p.rest)`, ["[b'ab', b'c'] b'de'","[b'a', b'b', b'c', b'd', b'e'] b''","[b'b', b'c', b'd'] b'e'","[b'ab', b'c', b'de'] b''"], 0, "The incomplete rest stays in the buffer until the next piece arrives."],
  ["o", `import struct
wire = struct.pack(">I", 3) + b"abc" + struct.pack(">I", 1) + b"z"
out, pos = [], 0
while pos < len(wire):
    n, = struct.unpack_from(">I", wire, pos)
    out.append(wire[pos + 4:pos + 4 + n])
    pos += 4 + n
print(len(wire), out)`, ["4 [b'abc', b'z']","8 [b'abc', b'z']","12 [b'abc', b'z']","12 [b'abcz']"], 2, "Two heads of four bytes each, and 3 + 1 bytes of data."],
  ["o", `import struct
print(struct.pack(">I", 258), struct.pack("<I", 258))`, ["b'258' b'852'","b'\\x00\\x00\\x01\\x02' b'\\x02\\x01\\x00\\x00'","b'\\x02\\x01\\x00\\x00' b'\\x00\\x00\\x01\\x02'","b'\\x01\\x02' b'\\x02\\x01'"], 1, "258 is 1 × 256 + 2. With `>` the big end is in front. Both sides have to agree on it."],
  ["o", `import asyncio
async def handle(r, w):
    data = await r.read()
    w.write(str(len(data)).encode())
    w.close()
async def main():
    s = await asyncio.start_server(handle, "127.0.0.1", 0)
    r, w = await asyncio.open_connection(*s.sockets[0].getsockname())
    w.write(b"abc"); w.write(b"de")
    w.write_eof()
    print(await r.read())
    w.close(); s.close()
await main()`, ["b'3'","b'abcde'","b''","b'5'"], 3, "`read()` without a number waits for the end, which `write_eof` announces. The answer still comes back.", {"local":"opens a socket"}],
  ["o", `import asyncio
async def handle(r, w):
    while line := await r.readline():
        w.write(line[::-1].strip() + b"\\n")
    w.close()
async def main():
    s = await asyncio.start_server(handle, "127.0.0.1", 0)
    r, w = await asyncio.open_connection(*s.sockets[0].getsockname())
    w.write(b"ab\\ncd\\n")
    print(await r.readline(), await r.readline())
    w.close(); s.close()
await main()`, ["b'ba\\n' b'dc\\n'","b'dc\\nba\\n' b''","b'ab\\n' b'cd\\n'","b'ba\\n' b''"], 0, "Two lines in one piece are still two lines for `readline`.", {"local":"opens a socket"}],
  ["o", `import asyncio, sys
async def main():
    p = await asyncio.create_subprocess_exec(sys.executable, "-c", "print(input()[::-1]); raise SystemExit(3)",
        stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE)
    out, err = await p.communicate(b"abc\\n")
    print(out.strip(), err, p.returncode)
await main()`, ["b'cba' b'' 3","cba None 0","b'cba' None 3","b'cba' None None"], 2, "`stderr` was not redirected, so it is None. The output comes as bytes, and the exit code is known after `communicate`.", {"local":"starts a process"}],
  ["o", `import asyncio
async def handle(r, w):
    try:
        async with asyncio.timeout(0.05):
            await r.readline()
    except TimeoutError:
        w.write(b"bye\\n")
    finally:
        w.close()
async def main():
    s = await asyncio.start_server(handle, "127.0.0.1", 0)
    r, w = await asyncio.open_connection(*s.sockets[0].getsockname())
    print(await r.readline(), await r.readline())
    w.close(); s.close()
await main()`, ["b'' b''","b'bye\\n' b''","TimeoutError","b'bye\\n' b'bye\\n'"], 1, "The silent client is sent away after 50 ms. After that the connection is closed, so `b\"\"`.", {"local":"opens a socket"}],
  ["t", "What is framing, and which kinds do you know?", "TCP delivers a stream of bytes without borders, so the partners have to agree on where a message ends. One way is an end sign, for example a line break, as in Redis or in the headers of HTTP; it is easy to read, but the sign must not appear in the data. The second is a length in front, as in PostgreSQL and Kafka; it fits any bytes, and the receiver knows how much is coming. The third is one message per connection. With a length I always check a maximum, with lines a limit for the length of the line, so that nobody fills my memory."],
  ["t", "What does `drain()` do, and what happens if you leave it out?", "`write()` puts data into the send buffer and never waits. If the client reads more slowly than the server produces, the buffer grows without a limit, and some slow clients are enough to bring the server down. `await writer.drain()` waits when the buffer has risen above the high mark, 64 KiB by default, and returns when it is below the low mark. So the producer is slowed down to the speed of the client. It is not a receipt: the data may still be in the buffer or on the way. In tests on one computer the mistake never shows."],
  ["t", "Which limits does a TCP server need that is open to the internet?", "Three. Time: each read gets an `asyncio.timeout`, because a client that has lost its power never says goodbye, and an attacker keeps connections open on purpose. Number: at most so many connections altogether and per address, otherwise the file descriptors run out. Size: a maximum for a line or a message, checked before reading. In addition `drain` after each `write`, so that slow readers do not fill the memory, and a `finally` with `close`. In front of it I would normally put a proven proxy that knows all this already."],
  ["t", "Explain transport and protocol in asyncio and their relation to streams.", "The transport is the object of asyncio that moves bytes: socket, TLS or pipe. The protocol is a class with methods that the loop calls: `connection_made`, `data_received`, `eof_received`, `connection_lost`. They are ordinary functions without `await`, and the pieces that arrive have any size, so the protocol keeps a buffer and a state. Streams are a layer on top: a ready-made protocol fills the StreamReader, and `drain` is built on `pause_writing` and `resume_writing`. I take streams for my own dialogues, protocols for libraries, for UDP, or if a measurement shows that the tasks cost too much."],
  ["t", "A server works in the test, but at the customer some messages are cut in half. What is wrong?", "Very probably the code takes one `read(1024)` for one message. On one computer small messages mostly arrive in one piece. In a real network TCP cuts and joins them as it likes. The repair is a clear framing: `readline` or `readuntil` with an end sign, or a length and `readexactly`. I would write a test that sends the message one byte at a time, and another that sends three messages in one `write`. Both are easy with a StreamReader that the test fills with `feed_data`, without any network."],
  ["t", "How do you shut down a stream server cleanly?", "`server.close()` stops accepting new connections. The running handlers go on, and `await server.wait_closed()` waits for them since 3.12. I put a time limit around it. What is left after that I end with `server.close_clients()` or `abort_clients()` from 3.13, or by cancelling the tasks that my handler has put into a set. Each handler closes its writer in a `finally` and waits for `wait_closed()`, with ConnectionError ignored, since the client may already be gone. If the protocol allows it, the server tells its clients beforehand that it is leaving, so that they connect elsewhere."],
  ["t", "You start `ffmpeg` from asyncio and it sometimes hangs. What do you check?", "First the pipes. If `stdout` or `stderr` is a PIPE and I wait for the end with `proc.wait()` without reading, the program stops as soon as the pipe is full, and both wait. `ffmpeg` writes a lot to `stderr`, so exactly this one is often forgotten. `communicate()` reads both while it waits. Second: the program may be waiting for input on `stdin`; then DEVNULL helps. Third, a time limit: on TimeoutError I call `proc.kill()` and wait for the process again, so that no zombie stays. And I limit with a semaphore how many run at the same time."],
  ["t", "Why does `wait_closed()` exist, when there is already `close()`?", "`close()` only begins: the buffer is still to be sent, then the socket is closed. If the program ends directly after it, the last data may be lost, and with TLS the proper goodbye is missing. `await writer.wait_closed()` waits until the transport has really been closed. Errors of the last moment also appear here, for example ConnectionResetError. So both stand in a `finally`, and around `wait_closed` I ignore ConnectionError, since it no longer matters to me. In a server that closes thousands of connections, it also keeps the number of open sockets under control."],
  ["t", "How can one thread serve ten thousand connections?", "Most of them wait nearly all the time. The loop asks the operating system, with epoll on Linux or completion ports on Windows, which sockets have something to do, and gets only these. Then it runs their short pieces of code one after the other. A connection costs a socket, some buffers and a task, a few kilobytes, instead of a thread with its own stack. The condition is that no handler holds up the loop: no blocking calls, no long calculations. If all ten thousand want to calculate at the same time, asyncio does not help, and I need several processes."],
  ["t", "How do you test network code without a network?", "I separate it into layers. The function that reads a message takes a StreamReader, and the test fills one with `feed_data` and `feed_eof`: all at once, byte by byte, cut off in the middle. For a Protocol I call `data_received` directly and give it a fake transport that collects what is written. The logic behind it takes messages and returns messages and does not know the network at all. In addition there are a few real tests with a server on port 0 and a client in the same loop, for closing, time limits and slow clients."],
  ["c", "Read the frames", "Write `async def frames(reader, limit=1000)`, an async generator. Each message has its length in front as four bytes, big end first. It yields the messages one after the other and ends when the connection ends between two messages. If it ends in the middle of a message, IncompleteReadError comes out; a length above `limit` raises ValueError before the data are read.", `import asyncio, struct
async def frames(reader, limit=1000):
    while data := await reader.read(limit):
        yield data[4:]`, `import asyncio, struct
def pack(b): return struct.pack(">I", len(b)) + b
def feed(wire, step=1, eof=True):
    r = asyncio.StreamReader()
    async def go():
        for i in range(0, len(wire), step):
            r.feed_data(wire[i:i + step]); await asyncio.sleep(0)
        if eof: r.feed_eof()
    r.task = asyncio.create_task(go())
    return r
async def read(r, **k):
    return [m async for m in frames(r, **k)]
msgs = [b"hello", b"", b"a\\nb" * 20]
wire = b"".join(map(pack, msgs))
for step in (1, 7, 10_000):
    assert await asyncio.wait_for(read(feed(wire, step)), 5) == msgs, f"pieces of {step}"
assert await read(feed(b"")) == []
for cut in (wire[:2], wire[:6]):
    try:
        await asyncio.wait_for(read(feed(cut)), 5)
    except asyncio.IncompleteReadError:
        pass
    else:
        raise AssertionError("a cut message must raise")
try:
    await asyncio.wait_for(read(feed(struct.pack(">I", 51), eof=False), limit=50), 2)
except ValueError:
    pass
else:
    raise AssertionError("too long must raise")`, `import asyncio, struct
async def frames(reader, limit=1000):
    while True:
        try:
            head = await reader.readexactly(4)
        except asyncio.IncompleteReadError as e:
            if e.partial:
                raise
            return
        n, = struct.unpack(">I", head)
        if n > limit:
            raise ValueError(f"message of {n} bytes")
        yield await reader.readexactly(n)`],
  ["c", "A key-value server", "Write `async def handle(reader, writer)` for a small store. Commands are lines: `SET key value` answers `OK`, `GET key` answers the value or `NONE`, anything else `ERROR`. Each answer is a line. All clients share the dict `store`. When the client stops sending, the connection is closed.", `import asyncio
store = {}
async def handle(reader, writer):
    data = await reader.read(1024)
    writer.write(b"OK\\n")`, `import asyncio
server = await asyncio.start_server(handle, "127.0.0.1", 0)
addr = server.sockets[0].getsockname()
async def talk(*pieces):
    r, w = await asyncio.open_connection(*addr)
    for p in pieces:
        w.write(p); await asyncio.sleep(0.01)
    w.write_eof()
    out = await asyncio.wait_for(r.read(), 3)
    w.close()
    return out.decode().splitlines()
assert await talk(b"SET a 1\\nGET a\\n") == ["OK", "1"]
assert await talk(b"GE", b"T a\\nGET", b" zz\\n") == ["1", "NONE"], "commands may arrive in pieces"
assert await talk(b"SET t hello big world\\n", b"GET t\\n") == ["OK", "hello big world"]
assert await talk(b"DEL a\\n", b"SET x\\n", b"\\n") == ["ERROR"] * 3
assert await asyncio.gather(*(talk(f"SET k{i} {i}\\n".encode()) for i in range(20))) == [["OK"]] * 20
assert store["k7"] == "7"
server.close()`, `import asyncio
store = {}
def answer(line):
    match line.split(" ", 2):
        case ["SET", key, value]:
            store[key] = value
            return "OK"
        case ["GET", key]:
            return store.get(key, "NONE")
    return "ERROR"
async def handle(reader, writer):
    try:
        while line := await reader.readline():
            writer.write((answer(line.decode().rstrip("\\r\\n")) + "\\n").encode())
            await writer.drain()
    finally:
        writer.close()`, {"local":"opens a socket"}],
  ["c", "A protocol by hand", "Write `class Calc(asyncio.Protocol)`. Each line is a sum such as `2+3`; the answer is the result as a line. Lines may arrive in any pieces. For a line that is not a sum of whole numbers write `error\\n` and close the transport; the rest is then ignored.", `import asyncio
class Calc(asyncio.Protocol):
    def connection_made(self, transport):
        self.transport = transport
    def data_received(self, data):
        a, b = data.split(b"+")
        self.transport.write(b"%d\\n" % (int(a) + int(b)))`, `class Fake:
    def __init__(self): self.sent, self.closed = b"", False
    def write(self, b): assert not self.closed; self.sent += b
    def close(self): self.closed = True
    def is_closing(self): return self.closed
def run(*pieces):
    p, t = Calc(), Fake()
    p.connection_made(t)
    for x in pieces: p.data_received(x)
    return t.sent, t.closed
assert run(b"2+3\\n") == (b"5\\n", False)
assert run(b"2+", b"3", b"\\n10+1\\n4") == (b"5\\n11\\n", False)
assert run(b"1+1+1\\n") == (b"3\\n", False)
assert run(b"1+1\\nabc\\n5+5\\n", b"6+6\\n") == (b"2\\nerror\\n", True)
assert run(*[bytes([c]) for c in b"12+30\\n"]) == (b"42\\n", False)`, `import asyncio
class Calc(asyncio.Protocol):
    def connection_made(self, transport):
        self.transport, self.rest = transport, b""
    def data_received(self, data):
        if self.transport.is_closing():
            return
        *lines, self.rest = (self.rest + data).split(b"\\n")
        for line in lines:
            try:
                total = sum(int(x) for x in line.split(b"+"))
            except ValueError:
                self.transport.write(b"error\\n")
                self.transport.close()
                return
            self.transport.write(b"%d\\n" % total)`],
],
/* == end streams-protocols == */
/* == async-iterators-context == */
'async-iterators-context': [
  ["m", "What does `async for x in it` do before each element?", ["It starts a new task","It calls `next(it)` in a thread","It awaits `it.__anext__()`","It awaits `it.__aiter__()`"], 2, "`__aiter__` is called once at the start and is an ordinary method. The waiting is in `__anext__`."],
  ["m", "How do you call an async generator function `orders()`?", ["`await orders()`","`orders()` without `await`, and then `async for` over it","`asyncio.run(orders())`","`asyncio.create_task(orders())`"], 1, "The call gives you a generator, not a coroutine. `await` on it is a TypeError."],
  ["m", "`async for o in orders(): await save(o)` with 100 orders, `save` takes 10 ms. How long does the saving take?", ["About one second, one after the other","About 10 ms, all at the same time","About 100 ms, ten at a time","It depends on the number of cores"], 0, "The body runs to its end before the next element is asked for. To overlap you need tasks."],
  ["m", "What ends an `async for` loop normally?", ["StopIteration","GeneratorExit","CancelledError","StopAsyncIteration"], 3, "An async generator raises it by itself when its function ends."],
  ["m", "You leave a loop over an async generator with `break`. What is true?", ["Its `finally` has run before the next line","It stays at its `yield` until somebody calls `aclose()` or the loop closes it later","It runs on in the background to its end","It raises GeneratorExit in your code"], 1, "Cleaning up may need an `await`, and the garbage collector cannot await."],
  ["m", "What does `contextlib.aclosing(gen)` do?", ["It closes the event loop","It makes `gen` thread-safe","On leaving the `async with` block it calls `await gen.aclose()`","It prevents a `break`"], 2, "So the end of the generator happens at a place that you can see, in your own task."],
  ["m", "How many `yield` does a function with `@asynccontextmanager` run through?", ["Exactly one","At most two","As many as you like","None"], 0, "What stands before it is the opening, what comes after it the closing. A second one raises a RuntimeError."],
  ["m", "Why does the closing in an `@asynccontextmanager` belong in a `finally`?", ["Because `await` is allowed only there","Because the code after `yield` never runs otherwise","To make it faster","An error in the block appears at the `yield`, and without `finally` the closing would be skipped"], 3, "A CancelledError also arrives at the `yield`, so the `finally` helps there as well."],
  ["m", "Which tool opens a number of resources that is known only at run time?", ["Nested `async with` lines","`AsyncExitStack` with `await stack.enter_async_context(cm)`","`aclosing`","`asyncio.gather`"], 1, "It closes them in reverse order, and also when opening one of them fails."],
  ["m", "In which order does an AsyncExitStack close?", ["In the order of opening","All at the same time","The last one opened is closed first","By chance"], 2, "As with nested blocks: what was built on top goes first."],
  ["m", "Why should an async generator not `yield` inside its own TaskGroup?", ["The code of the caller runs inside the open group and can be cancelled by it","It is a SyntaxError","The tasks of the group do not start","The results arrive in the wrong order"], 0, "The group cancels the task that is at work in its block. That is the caller, who knows nothing of it."],
  ["m", "In which kind of function is a `yield` inside a TaskGroup all right?", ["In every async generator","In an ordinary generator","In a coroutine","In a function with `@asynccontextmanager`"], 3, "There the block of the caller really lies inside the group, with a clear start and end."],
  ["m", "Two tasks call `anext()` on the same async generator while it is waiting. What happens?", ["Each gets every second element","RuntimeError: asynchronous generator is already running","Both get the same element","The second one waits"], 1, "A generator has one reader. For several workers put a queue in between."],
  ["m", "How do you read only the first element, with None if there is none?", ["`next(it, None)`","`await it[0]`","`await anext(it, None)`","`it.first()`"], 2, "`anext` is a built-in since 3.10. If the generator holds something, close it afterwards."],
  ["m", "What is NOT possible in an async generator?", ["`return value`","`await`","`try` and `finally`","a bare `return`"], 0, "It is a SyntaxError. `yield from` does not exist there either."],
  ["m", "A pipeline of async generators: who sets the pace?", ["The source","The slowest generator in the middle","The event loop","The last consumer, which pulls one element after the other"], 3, "Nothing runs ahead. If you want to load ahead, you need a task and a queue."],
  ["m", "You want to load two pages ahead while the report is working. What do you need?", ["`async for` twice","A second task and a `Queue(maxsize=2)`","`aclosing`","An async comprehension"], 1, "The loader puts, the report takes. The limit of the queue says how far ahead it may run."],
  ["m", "What is `[x async for x in it if x.ok]`?", ["A SyntaxError","A list that is filled in parallel","An async comprehension: it reads `it` to the end and returns a list","A generator"], 2, "It is allowed inside a coroutine, and it waits element by element."],
  ["m", "A class offers a connection with `async with`. Which methods does it have?", ["`__aenter__` and `__aexit__`, both awaited","`__enter__` and `__exit__`","`__aiter__` and `__anext__`","`__await__` and `close`"], 0, "They correspond to the ordinary pair but may wait when opening and closing."],
  ["m", "Why is it often better if a generator gets the connection from outside?", ["It is faster","Because generators may not open connections","Because of the type hints","The caller owns it with `async with`, so a generator that is left open does no harm"], 3, "Context managers own things, generators hand things out."],
  ["o", `import asyncio
async def g():
    for i in range(3):
        await asyncio.sleep(0)
        yield i * i
print([x async for x in g()])`, ["[0, 1, 2]","[0, 1, 4]","<async_generator object g>","TypeError: 'async_generator' object is not iterable"], 1, "The comprehension awaits one element after the other."],
  ["o", `import asyncio
from contextlib import aclosing
async def g():
    try:
        yield 1
        yield 2
    finally:
        print("closed", end=" ")
async def main():
    async with aclosing(g()) as it:
        async for x in it:
            print(x, end=" ")
            break
    print("next")
await main()`, ["1 next closed","1 2 closed next","1 next","1 closed next"], 3, "`aclosing` waits for the cleanup before the program goes on."],
  ["o", `async def g():
    yield 1
async def main():
    it = g()
    print(await anext(it), await anext(it, "end"), end=" ")
    try:
        await anext(it)
    except StopAsyncIteration:
        print("stop")
await main()`, ["1 end stop","1 None","1 1","StopIteration"], 0, "With a default there is no exception, without one it is StopAsyncIteration."],
  ["o", `async def g():
    yield 1
try:
    for x in g():
        print(x)
except TypeError as e:
    print(e)`, ["1","'async for' requires an object with __aiter__ method, got list","'async_generator' object is not iterable","coroutine 'g' was never awaited"], 2, "The word `async` is missing in front of `for`."],
  ["o", `from contextlib import asynccontextmanager
@asynccontextmanager
async def cm(name):
    print("+" + name, end=" ")
    try:
        yield name
    finally:
        print("-" + name, end=" ")
async def main():
    try:
        async with cm("a") as a, cm("b"):
            print(a, end=" ")
            raise ValueError
    except ValueError:
        print("E")
await main()`, ["+a +b a E -b -a","+a +b a -b -a E","+a +b a -a -b E","+a a -a E"], 1, "Both are closed, the inner one first, and only then does the `except` get its turn."],
  ["o", `from contextlib import asynccontextmanager
@asynccontextmanager
async def cm():
    print("open", end=" ")
    yield
    print("close", end=" ")
async def main():
    try:
        async with cm():
            raise KeyError
    except KeyError:
        print("error")
await main()`, ["open close error","open error close","KeyError","open error"], 3, "The error appears at the `yield`. Without `try` and `finally` the closing is left out."],
  ["o", `import asyncio
async def numbers():
    for i in range(6):
        yield i
async def even(src):
    async for x in src:
        if x % 2 == 0:
            yield x
async def pairs(src):
    buf = []
    async for x in src:
        buf.append(x)
        if len(buf) == 2:
            yield tuple(buf)
            buf = []
    if buf:
        yield tuple(buf)
print([p async for p in pairs(even(numbers()))])`, ["[(0, 2), (4,)]","[(0, 1), (2, 3), (4, 5)]","[(0, 2)]","[(0, 2, 4)]"], 0, "0, 2 and 4 get through the filter. The last group is incomplete and is handed out after the loop."],
  ["o", `import asyncio
log = []
async def g():
    for i in range(3):
        log.append(f"g{i}")
        yield i
async def main():
    async for x in g():
        log.append(f"u{x}")
    print(*log)
await main()`, ["g0 g1 g2 u0 u1 u2","g0 u0 g1 u1 g2 u2","u0 g0 u1 g1 u2 g2","g0 u0 g1 g2 u1 u2"], 1, "The generator goes on only when the next element is wanted."],
  ["o", `import asyncio
async def g():
    await asyncio.sleep(0.01)
    yield 1
async def main():
    it = g()
    r = await asyncio.gather(anext(it), anext(it), return_exceptions=True)
    print([type(x).__name__ for x in r])
await main()`, ["['int', 'int']","['int', 'StopAsyncIteration']","['int', 'RuntimeError']","['RuntimeError', 'RuntimeError']"], 2, "The first one is still waiting inside the generator when the second one wants to go in."],
  ["o", `from contextlib import AsyncExitStack
out = []
async def note(x):
    out.append(x)
async def main():
    async with AsyncExitStack() as s:
        for x in "abc":
            s.push_async_callback(note, x)
        out.append("work")
    print(out)
await main()`, ["['a', 'b', 'c', 'work']","['work', 'a', 'b', 'c']","['work']","['work', 'c', 'b', 'a']"], 3, "The stack runs its callbacks when the block is left, the last one first."],
  ["o", `class Count:
    def __init__(self, n): self.n = n
    def __aiter__(self): return self
    async def __anext__(self):
        if self.n == 0:
            raise StopAsyncIteration
        self.n -= 1
        return self.n
async def main():
    c = Count(3)
    print([x async for x in c], [x async for x in c])
await main()`, ["[2, 1, 0] []","[2, 1, 0] [2, 1, 0]","[3, 2, 1] []","[0, 1, 2] []"], 0, "It is its own iterator, so after the first round it is used up."],
  ["o", `import asyncio
from contextlib import aclosing
async def g():
    try:
        while True:
            yield "x"
    except GeneratorExit:
        print("exit", end=" ")
        raise
    finally:
        print("finally")
async def main():
    async with aclosing(g()) as it:
        await anext(it)
await main()`, ["nothing is printed","finally","exit finally","RuntimeError: async generator ignored GeneratorExit"], 2, "`aclose()` throws a GeneratorExit in at the `yield`. It is not an error for the caller."],
  ["t", "What does `async for` do step by step, and in what does it differ from `for`?", "It calls `__aiter__()` once, an ordinary method that returns the iterator. Then it calls `__anext__()` for each element and awaits the result, until StopAsyncIteration is raised. Compared with `for` there is a possible pause before each element, in which the event loop can run other tasks. That does not make the loop parallel: the body runs to its end before the next element is asked for. You can use it only inside `async def`, and only on objects with these two methods, mostly async generators."],
  ["t", "What happens to an async generator when its loop is left early, and what do you do about it?", "It stays suspended at its `yield`. Its cleanup may need an `await`, so the garbage collector cannot run it, but hands the generator to a hook of the event loop, which closes it later in a task of its own. Until then a connection or a lock stays taken, and the cleanup runs outside my time limits and with another context. So I wrap it in `async with aclosing(gen) as it`, which awaits `aclose()` on leaving. Or I change the design: the caller opens the resource with `async with`, and the generator only uses it."],
  ["t", "Why is a `yield` inside a TaskGroup or `asyncio.timeout` of an async generator a mistake?", "Both blocks work by cancelling the task that has entered them. At the `yield` control goes to the caller while the block is still open. If a child of the group fails or the time runs out, the task is cancelled in the middle of the caller’s code, which has nothing to do with it. And if the generator is closed later by another task, the block is left in a task that never entered it, which is a RuntimeError. PEP 789 describes this. The way out is an `@asynccontextmanager` that owns the group and gives the caller a simple generator that reads from a queue."],
  ["t", "How do you write a good async context manager?", "Mostly as a function with `@asynccontextmanager`: open, then `try: yield resource`, then `finally:` with the closing. So the closing runs after an error and after a cancel. The opening stands before the `try`, because what has not been opened need not be closed. The cleanup is short and has a time limit of its own, since it runs during a cancel too. I do not swallow errors. If it opens several things, I use nested `async with` or an AsyncExitStack, so that nothing stays open if the second opening fails."],
  ["t", "A stream of a million rows is to be written to an API, ten at a time. How do you use an async generator here?", "As the producer only. The generator hides the pages of the database. One task reads it with `async for` and puts the rows into a `Queue(maxsize=20)`; ten workers take them out and send them, all in one TaskGroup. The limit of the queue slows the reading down to the speed of the API, so the memory stays small. At the end the producer calls `shutdown()`, and the workers return when the queue is empty. Several workers may not read the generator directly, because it can have only one reader at a time."],
  ["t", "What is an AsyncExitStack good for?", "For a number of resources that is only known when the program runs, for example one connection per country. `enter_async_context` opens one and remembers its closing; on leaving, all are closed in reverse order, and also when one of the openings fails. I also use it in classes: in `__aenter__` I open everything into a local stack, and when all has worked, I take it over with `pop_all()` and close it in `__aexit__`. Without this, a failure of the second opening would leave the first open. For simple cleanups there is `push_async_callback`."],
  ["t", "Compare an async generator with a coroutine that returns a list.", "The coroutine returns when everything is there: simple, but the first result comes late, and all of it lies in memory. The generator hands out element after element, so the consumer starts at once, and only one page is in memory. If the consumer stops early, the rest is never fetched. The price: the source stays open for as long as the consumer works, for example a transaction in the database, and the end needs care. For small results I return a list. For large or endless ones I take the generator, with a clear owner of the resource."],
  ["t", "How do you merge several async sources into one stream?", "With one task per source and a common queue. A context manager opens a TaskGroup and starts for each source a loader that reads it with `async for` and puts the elements into a `Queue(maxsize=n)`. A counter or a small task that waits for all loaders calls `shutdown()` at the end. The caller gets a simple generator that reads from the queue. If he leaves early, the context manager cancels the loaders. The order between the sources is then that of arrival. If a source fails, the group ends everything, unless the loader handles the error itself."],
  ["t", "How do you test an async generator?", "The source is an argument, so the test gives it a tiny one: an async generator over three prepared pages. The first test collects everything with an async comprehension and compares. The second leaves early inside `aclosing` and checks that the `finally` has run and that not more pages were fetched than necessary. The third lets the source fail in the middle and checks that the elements before arrive, the error comes out and everything is closed. I also test zero elements and an incomplete last group. No network and no waiting is needed for any of this."],
  ["t", "Why does the ordinary garbage collection not suffice for async generators?", "When an ordinary generator is no longer referred to, Python calls `close()`, which runs the `finally` at once. In an async generator there may be an `await` in it, and an `await` needs a running loop that gets the turn. The garbage collector runs in the middle of any line and cannot wait. So asyncio installs hooks with `sys.set_asyncgen_hooks`: the generator is handed to the loop, which starts a task for `aclose()`. When the loop ends, `shutdown_asyncgens()` closes the rest. All this is a safety net and comes at a time that you do not control."],
  ["c", "Page after page", "Write the async generator `rows(fetch, limit=None)`. `await fetch(n)` returns page n as a list, beginning with 1; an empty list means the end. Yield the rows one by one, at most `limit` of them, and never fetch a page that is not needed.", `async def rows(fetch, limit=None):
    page, data = 1, []
    while part := await fetch(page):
        data += part
        page += 1
    for r in data[:limit]:
        yield r`, `from contextlib import aclosing
asked = []
def source(*pages):
    asked.clear()
    async def fetch(n):
        asked.append(n)
        return pages[n - 1] if n <= len(pages) else []
    return fetch
async def read(*a):
    return [r async for r in rows(*a)]
P = ([1, 2], [3, 4], [5])
assert await read(source(*P)) == [1, 2, 3, 4, 5] and asked == [1, 2, 3, 4]
assert await read(source()) == [] and asked == [1]
assert await read(source(*P), 3) == [1, 2, 3] and asked == [1, 2], asked
assert await read(source(*P), 2) == [1, 2] and asked == [1], "page 2 was not needed"
assert await read(source(*P), 0) == [] and asked == [], asked
async with aclosing(rows(source(*P))) as it:
    assert await anext(it) == 1 and asked == [1], "do not load ahead"`, `async def rows(fetch, limit=None):
    if limit == 0:
        return
    page = 1
    while part := await fetch(page):
        for row in part:
            yield row
            if limit is not None:
                limit -= 1
                if limit == 0:
                    return
        page += 1`],
  ["c", "Groups of n, closed properly", "Write the async generator `batched(source, n)`. It takes an async generator and yields lists of `n` elements, the last one may be shorter. When it is closed early, or an error happens, `source` has been closed (`aclose`) before `batched` ends.", `async def batched(source, n):
    group = []
    async for x in source:
        group.append(x)
        if len(group) == n:
            yield group`, `from contextlib import aclosing
closed = []
async def numbers(k, fail=False):
    try:
        for i in range(k):
            yield i
        if fail:
            raise ValueError("source")
    finally:
        closed.append(k)
assert [g async for g in batched(numbers(5), 2)] == [[0, 1], [2, 3], [4]]
assert [g async for g in batched(numbers(4), 2)] == [[0, 1], [2, 3]], "no empty group"
assert [g async for g in batched(numbers(0), 2)] == []
closed.clear()
src = numbers(100)
async with aclosing(batched(src, 3)) as it:
    async for g in it:
        break
assert g == [0, 1, 2] and closed == [100], "the source must be closed as well"
got = []
try:
    async for g in batched(numbers(3, fail=True), 2):
        got.append(g)
except ValueError:
    pass
else:
    raise AssertionError("the error must come out")
assert got == [[0, 1]]`, `from contextlib import aclosing
async def batched(source, n):
    group = []
    async with aclosing(source):
        async for x in source:
            group.append(x)
            if len(group) == n:
                yield group
                group = []
        if group:
            yield group`],
  ["c", "Several sources, one stream", "Write the context manager `merge(*sources)`: `async with merge(a, b) as it:` gives an async iterator over the elements of all sources in the order of their arrival. The sources run side by side. When the block is left early, no task is left and all sources are closed.", `from contextlib import asynccontextmanager
@asynccontextmanager
async def merge(*sources):
    async def read():
        for s in sources:
            async for x in s:
                yield x
    yield read()`, `import asyncio
closed = []
async def tick(name, s, n):
    try:
        for i in range(n):
            await asyncio.sleep(s)
            yield f"{name}{i}"
    finally:
        closed.append(name)
async def all_of(*src):
    async with merge(*src) as it:
        return [x async for x in it]
r = await asyncio.wait_for(all_of(tick("a", 0.1, 2), tick("b", 0.06, 1)), 5)
assert r == ["b0", "a0", "a1"], r
assert sorted(closed) == ["a", "b"]
assert await asyncio.wait_for(all_of(), 2) == []
closed.clear(); before = len(asyncio.all_tasks())
async with asyncio.timeout(5):
    async with merge(tick("x", 0.001, 10_000), tick("y", 0.001, 10_000)) as it:
        async for v in it:
            break
assert len(asyncio.all_tasks()) == before, "a task is left"
assert sorted(closed) == ["x", "y"], "the sources must be closed"`, `import asyncio
from contextlib import aclosing, asynccontextmanager
@asynccontextmanager
async def merge(*sources):
    q = asyncio.Queue(maxsize=10)
    open_sources = len(sources)
    async def load(source):
        nonlocal open_sources
        async with aclosing(source):
            async for x in source:
                await q.put(x)
        open_sources -= 1
        if not open_sources:
            q.shutdown()
    async def read():
        try:
            while True:
                yield await q.get()
        except asyncio.QueueShutDown:
            return
    if not sources:
        q.shutdown()
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(load(s)) for s in sources]
        yield read()
        for t in tasks:
            t.cancel()`],
],
/* == end async-iterators-context == */
/* == anyio-trio-uvloop == */
'anyio-trio-uvloop': [
  ["m", "What is uvloop?", ["A replacement for the module asyncio","A library for processes","An event loop for asyncio, written in Cython on top of libuv","A debugger for coroutines"], 2, "Tasks, streams, locks and your code stay as they are. Only the engine below is exchanged."],
  ["m", "How do you start a program with uvloop today?", ["`uvloop.run(main())` or `asyncio.run(main(), loop_factory=uvloop.new_event_loop)`","`import uvloop` is enough","`asyncio.set_event_loop_policy(...)` in every module","`python -X uvloop app.py`"], 0, "Event loop policies are deprecated since 3.14, so the older `uvloop.install()` is on its way out."],
  ["m", "A request takes 20 ms, 0.2 ms of them in the event loop. What does a loop bring that is three times as fast?", ["13 ms less","A third of the time","Nothing, uvloop is slower with requests","About 0.13 ms less"], 3, "Only the time in the loop itself gets shorter. Waiting and your own Python code remain."],
  ["m", "For which program does uvloop bring the most?", ["A service with long database queries","A proxy that passes on very many small packets","A program that calculates pictures","A script with one request"], 1, "There the work between the operating system and the tasks is a large part of the whole."],
  ["m", "On which system does uvloop not run?", ["Linux","macOS","Windows","It runs everywhere"], 2, "For Windows there is a relative, winloop."],
  ["m", "How do you start a task in Trio?", ["`trio.create_task(f())`","`nursery.start_soon(f, x)` in an open nursery","`await trio.run(f)`","`trio.gather(f)`"], 1, "There is no way without a nursery. So every task has a parent."],
  ["m", "Which part of asyncio came from the idea of Trio’s nursery?", ["`asyncio.Queue`","`asyncio.gather`","`asyncio.Lock`","`asyncio.TaskGroup`"], 3, "It has existed since 3.11, together with ExceptionGroup."],
  ["m", "What is a checkpoint in Trio?", ["A place where a task can be cancelled and others get their turn; every `await` of a Trio function is one","A saved state on the disk","A breakpoint of the debugger","The end of a nursery"], 0, "In asyncio an `await` on data that are already there may run straight on."],
  ["m", "What does “edge-triggered” mean for cancelling in asyncio?", ["Only tasks at the edge of the tree are cancelled","The cancel comes at the end of the block","The CancelledError is thrown in once; if you catch it, the next `await` works normally","Each `await` raises the error again"], 2, "Trio and AnyIO are level-triggered: the state lasts until the scope is left."],
  ["m", "A `finally` with `await conn.close()` runs in a cancelled AnyIO scope. What happens?", ["It works as always","It waits five seconds","The scope becomes valid again","The `await` is cancelled at once, unless a shielded scope surrounds it"], 3, "`with anyio.CancelScope(shield=True):`, best with a time limit as well."],
  ["m", "What is the difference between `move_on_after(5)` and `fail_after(5)`?", ["The first is for tasks, the second for threads","After the time the first simply goes on behind the block, the second raises TimeoutError","The first cancels nothing","The second is only in Trio"], 1, "With the first you ask `scope.cancelled_caught` whether the time was over."],
  ["m", "How do you start a program with AnyIO?", ["`anyio.run(main())`","`await anyio.main()`","`anyio.run(main)`","`asyncio.run(anyio)`"], 2, "You pass the function, not the coroutine. With `backend=\"trio\"` it runs on Trio."],
  ["m", "What is AnyIO?", ["A layer with one API that works on asyncio and on Trio","A faster event loop","A successor of asyncio in the standard library","A plugin of pytest"], 0, "It finds out by itself which loop is running. It also has a pytest plugin, but that is a side matter."],
  ["m", "When does `async for x in receive` end with an AnyIO memory stream?", ["When the buffer is empty","After a time limit","When the first sender is closed","When all sending ends, clones included, are closed and the buffer is empty"], 3, "That settles the question of who closes the queue."],
  ["m", "What is the buffer size of `anyio.create_memory_object_stream()` without an argument?", ["Unlimited","0: `send` waits until somebody receives","1","100"], 1, "An asyncio Queue without an argument is unlimited, which is the exact opposite."],
  ["m", "What does `await tg.start(serve)` do?", ["It starts `serve` in a thread","It waits until `serve` has ended","It starts the task and waits until it calls `task_status.started(...)`","It starts all tasks of the group"], 2, "So the parent goes on only when the port is open. The value of `started` is the result."],
  ["m", "Why does a library with `asyncio.create_task` fail under Trio?", ["No asyncio loop is running there","Trio does not know `async def`","Trio runs in several threads","Trio needs Python 3.15"], 0, "RuntimeError: no running event loop. The lowest layer has to fit the loop."],
  ["m", "Which function runs under every event loop?", ["One that awaits `asyncio.sleep`","One that uses `asyncio.Lock`","None","One that only awaits other functions and calls nothing of a loop itself"], 3, "Only the lowest layer is tied: sleeping, sockets, locks, starting tasks."],
  ["m", "Which well-known framework is built on AnyIO?", ["Django","Starlette, and so FastAPI","Flask","Celery"], 1, "httpx uses it as well. So it is installed in many projects that never mention it."],
  ["m", "Which choice is usual for a normal web application?", ["Trio with uvloop","AnyIO on Trio","asyncio, with uvloop if the server brings it along","An event loop of your own"], 2, "All drivers and frameworks support asyncio. AnyIO is above all for libraries."],
  ["o", `import types
@types.coroutine
def ask(q):
    return (yield q)
async def f():
    a = await ask("x?")
    b = await ask("y?")
    return a + b
c = f()
print(c.send(None), c.send(3), end=" ")
try:
    c.send(4)
except StopIteration as e:
    print(e.value)`, ["x? y? None","x? y? 7","None 3 4","3 4 7"], 1, "That is what every loop does: it takes the signs that come out and sends the answers in."],
  ["o", `async def a():
    return 1
async def b():
    return await a() + 1
c = b()
try:
    c.send(None)
except StopIteration as e:
    print("done", e.value)`, ["done 2","done None","RuntimeError: no running event loop","done 1"], 0, "Nothing in it has to wait, so it runs through without any event loop."],
  ["o", `import asyncio
log = []
async def job():
    for _ in range(3):
        try:
            await asyncio.sleep(0.01)
            log.append("ok")
        except asyncio.CancelledError:
            log.append("c")
async def main():
    t = asyncio.create_task(job())
    await asyncio.sleep(0)
    t.cancel()
    await asyncio.wait([t])
    print(log)
await main()`, ["['c', 'c', 'c']","['c']","['ok', 'ok', 'ok']","['c', 'ok', 'ok']"], 3, "In asyncio the error comes once. After it has been swallowed, everything goes on as usual."],
  ["o", `import anyio, asyncio
log = []
async def job():
    for _ in range(3):
        try:
            await anyio.sleep(0.05)
            log.append("ok")
        except asyncio.CancelledError:
            log.append("c")
async def main():
    with anyio.move_on_after(0.01):
        await job()
    print(log)
anyio.run(main)`, ["['c', 'c', 'c']","['c', 'ok', 'ok']","['c']","[]"], 0, "The scope stays cancelled, so each new `await` raises again.", {"lib":"AnyIO 4"}],
  ["o", `import anyio
async def main():
    with anyio.move_on_after(0.01) as s:
        await anyio.sleep(5)
        print("slept")
    print("on", s.cancelled_caught, end=" ")
    with anyio.move_on_after(5) as s:
        await anyio.sleep(0)
    print("on", s.cancelled_caught)
anyio.run(main)`, ["slept on True on False","TimeoutError","on True on False","on False on False"], 2, "No exception in either case. `cancelled_caught` tells you whether the time was over.", {"lib":"AnyIO 4"}],
  ["o", `import anyio
async def main():
    send, receive = anyio.create_memory_object_stream(5)
    async with send:
        for i in range(3):
            await send.send(i)
    async with receive:
        print([x async for x in receive])
anyio.run(main)`, ["[]","[0, 1, 2]","[2, 1, 0]","the program hangs"], 1, "The sending end is closed, so the loop ends after the last element.", {"lib":"AnyIO 4"}],
  ["o", `import anyio
async def main():
    send, receive = anyio.create_memory_object_stream()
    with send, receive:
        try:
            send.send_nowait(1)
        except anyio.WouldBlock:
            print("nobody is there")
anyio.run(main)`, ["1","nothing is printed","anyio.EndOfStream","nobody is there"], 3, "Without an argument the buffer is 0: an element is only handed from hand to hand.", {"lib":"AnyIO 4"}],
  ["o", `import anyio
async def serve(*, task_status=anyio.TASK_STATUS_IGNORED):
    print("open", end=" ")
    task_status.started(80)
    await anyio.sleep_forever()
async def main():
    async with anyio.create_task_group() as tg:
        port = await tg.start(serve)
        print("port", port, end=" ")
        tg.cancel_scope.cancel()
    print("end")
anyio.run(main)`, ["open port 80 end","port None open end","open port 80","port 80 open end"], 0, "`start` comes back only when `started` has been called. The cancelled scope ends the server without an error.", {"lib":"AnyIO 4"}],
  ["o", `import asyncio
async def main():
    f = asyncio.get_running_loop().create_future()
    async def serve():
        f.set_result(8080)
        await asyncio.sleep(60)
    t = asyncio.create_task(serve())
    print(f.done(), await f, t.done())
    t.cancel()
await main()`, ["True 8080 False","False None False","False 8080 False","False 8080 True"], 2, "This is how you build `tg.start` in asyncio: a Future says that the task is ready."],
  ["o", `import asyncio
async def f(x):
    return x
async def main():
    async with asyncio.TaskGroup() as tg:
        try:
            tg.create_task(f)
        except TypeError:
            print("wants f(1), not f", end=" ")
        t = tg.create_task(f(1))
    print(t.result())
await main()`, ["1","wants f(1), not f 1","wants f(1), not f None","RuntimeError: no running event loop"], 1, "asyncio takes the coroutine `f(1)`. Trio and AnyIO take the function and its arguments: `start_soon(f, 1)`."],
  ["o", `import asyncio
async def main():
    out = []
    try:
        async with asyncio.timeout(0.01):
            try:
                await asyncio.sleep(5)
            finally:
                await asyncio.sleep(0.01)
                out.append("closed")
    except TimeoutError:
        out.append("T")
    print(out)
await main()`, ["['T']","['T', 'closed']","['closed']","['closed', 'T']"], 3, "In asyncio the cleanup may wait, since the error comes only once. In an AnyIO scope it would need a shield."],
  ["o", `import asyncio
async def main():
    q = asyncio.Queue()
    for i in range(3):
        q.put_nowait(i)
    ran = []
    asyncio.get_running_loop().call_soon(ran.append, "other")
    for _ in range(3):
        ran.append(await q.get())
    print(ran)
await main()`, ["[0, 1, 2]","['other', 0, 1, 2]","[0, 'other', 1, 2]","[0, 1, 2, 'other']"], 0, "The data are there already, so no `await` gives the turn away. In Trio each of them would be a checkpoint."],
  ["t", "Explain the difference between uvloop, Trio and AnyIO.", "They lie on different levels. uvloop is an event loop for asyncio, an engine written in Cython on libuv; the API and your code stay the same. Trio is a library of its own beside asyncio, with other rules: tasks only in nurseries, each `await` a checkpoint, cancelling as a state of a block. Code for asyncio does not run on it. AnyIO is a layer above both: one API with Trio’s ideas that works on asyncio and on Trio. So uvloop competes with the standard loop, Trio with asyncio, and AnyIO with nobody."],
  ["t", "What is the difference between edge-triggered and level-triggered cancelling?", "In asyncio a cancel is an event: one CancelledError is thrown in at one `await`. If the code catches it, the following awaits work normally. That makes a cleanup with `await` easy, but a swallowed error is a lost cancel. In Trio and AnyIO it is a state of a scope: each `await` in it raises again until the block has been left. A swallowed error comes back at once, so the block does end. In return a cleanup that has to wait needs a shielded scope, best with a time limit, otherwise it is cut off as well."],
  ["t", "When does uvloop pay off, and how do you find out?", "It speeds up what happens in the loop itself: asking for ready sockets, reading, writing, callbacks and timers. So it pays off in programs that do hardly anything else, for example proxies, gateways or chat servers with many small messages. In an ordinary web service most of the time goes into waiting for the database and into Python code, and there you hardly notice it. I look with py-spy how large the share of the loop is, and measure before and after under a realistic load. It needs a compiled package for my platform and does not run on Windows."],
  ["t", "Why should a library not use `asyncio.create_task` if it wants to serve everybody?", "It ties the library to asyncio; under Trio there is no running asyncio loop, so there is a RuntimeError. In addition the task has no parent: the user cannot wait for it, its errors get lost, and it may still run when the call has long returned. With AnyIO I open a task group inside the function, so everything has ended when it returns, and it runs on both engines. If work has to go on for longer, I offer a context manager, or let the user hand in the group."],
  ["t", "What did asyncio take over from Trio, and what is still different?", "TaskGroup is the nursery, ExceptionGroup and `except*` came from the need to report several errors, and `asyncio.timeout` is a small cancel scope with a clock. Different is that asyncio still has the free `create_task`, so structure is a choice and not a rule. Cancelling throws one error once and is aimed at a task, not at a block, for which it has to count with `cancelling` and `uncancel`. And an `await` is not always a checkpoint. asyncio cannot change this without breaking old programs, whereas Trio could begin anew."],
  ["t", "How do AnyIO’s memory streams differ from `asyncio.Queue`?", "A stream has two ends as separate objects, one for sending and one for receiving, so it is clear who does what. Closing is built in: when all senders are closed, `async for` over the receiving end stops; when all receivers are gone, `send` raises BrokenResourceError. With several producers each gets a clone and closes its own. The size is 0 by default, so sending waits for a receiver, while the queue is unlimited by default. `asyncio.Queue` got `shutdown()` only in 3.13, and before that one had to help oneself with sentinels."],
  ["t", "In a FastAPI application the connection is sometimes not given back when clients break off. What may be the reason?", "Starlette runs on AnyIO, and when the client breaks off, a cancel scope around the request is cancelled. In it every `await` raises CancelledError, also the one in the `finally` that wants to give the connection back. Code written for plain asyncio expects that the error comes only once. I put `with anyio.CancelScope(shield=True):` around the cleanup, with a time limit so that it cannot hang. I check it with a test that breaks off in the middle and then looks at the number of free connections in the pool."],
  ["t", "What does `tg.start()` solve, and how would you do it with asyncio?", "It solves the gap between “task started” and “service ready”. `await tg.start(serve)` returns only when `serve` has called `task_status.started(value)`, for example after opening the port, and gives me the value. If the start fails, the error comes out at this line. In asyncio I create a Future, give it to the task, and the task sets the result when it is ready. I must also think of the error: if the task fails before that, I would wait for ever, so I wait for both with `asyncio.wait` and `FIRST_COMPLETED`."],
  ["t", "What does `await` really hand over to the event loop?", "At the bottom of each chain of awaits there is a `yield`. What it yields travels through all coroutines up to whoever called `coro.send()`. With asyncio this is a Future, and the Task adds a callback to it so that it is called again when it is done. Trio uses signs of its own. That is why coroutines and loops can be combined freely in the language, but the lowest functions must fit the loop. A function that only awaits others is independent of it, and one that never waits even runs with a single `send(None)`."],
  ["t", "You start a new project. asyncio, Trio or AnyIO?", "For an application asyncio: it is in the standard library, drivers for databases and frameworks support it, and new colleagues know it. I use its structured part, TaskGroup and `timeout`. If the project uses FastAPI, AnyIO is there anyway, and its memory streams and scopes may be mixed in as long as asyncio runs below. For a library that others are to use, I write the lowest layer with AnyIO and test it on both engines. Trio I would take for a self-contained program in which correct cancelling is the heart of the matter."],
  ["c", "Drive it by hand", "Write `drive(coro, handle)`. It runs a coroutine without asyncio: each sign that comes out goes to `handle(sign)`, and its result is sent back in. If `handle` raises an exception, it is thrown into the coroutine at this place. Return the result of the coroutine.", `def drive(coro, handle):
    coro.send(None)`, `import types
@types.coroutine
def ask(x):
    return (yield x)
async def add():
    return await ask(1) + await ask(2)
async def outer():
    try:
        await ask("bad")
    except KeyError as e:
        return ["caught", await ask(5), await add()]
async def nothing():
    return "n"
def handle(s):
    seen.append(s)
    if s == "bad": raise KeyError(s)
    return s * 10
seen = []
assert drive(add(), handle) == 30 and seen == [1, 2]
assert drive(nothing(), handle) == "n"
assert drive(outer(), handle) == ["caught", 50, 30]
async def fails():
    await ask("bad")
try:
    drive(fails(), handle)
except KeyError:
    pass
else:
    raise AssertionError("an error that is not caught must come out")`, `def drive(coro, handle):
    step, value = coro.send, None
    while True:
        try:
            sign = step(value)
        except StopIteration as e:
            return e.value
        try:
            step, value = coro.send, handle(sign)
        except Exception as e:
            step, value = coro.throw, e`],
  ["c", "move_on_after for asyncio", "Write the async context manager `move_on_after(seconds)`: `async with move_on_after(5) as scope:`. When the time is over, the block ends without an exception, and `scope.timed_out` is True, otherwise False. A TimeoutError that the block raises itself and a cancel from outside must come out.", `import asyncio
from contextlib import asynccontextmanager
class Scope:
    timed_out = False
@asynccontextmanager
async def move_on_after(seconds):
    yield Scope()`, `import asyncio
async def first():
    async with move_on_after(0.02) as s:
        await asyncio.sleep(3)
        raise AssertionError("too late")
    assert s.timed_out is True
    async with move_on_after(3) as s:
        await asyncio.sleep(0)
    assert s.timed_out is False
await asyncio.wait_for(first(), 1)
async def own():
    async with move_on_after(3):
        raise TimeoutError("database")
try:
    await own()
except TimeoutError as e:
    assert str(e) == "database"
else:
    raise AssertionError("the TimeoutError of the block must come out")
async def outside():
    async with move_on_after(3):
        await asyncio.sleep(3)
t = asyncio.create_task(outside())
await asyncio.sleep(0.01)
t.cancel()
await asyncio.wait([t], timeout=1)
assert t.cancelled(), "a cancel from outside must pass"`, `import asyncio
from contextlib import asynccontextmanager
class Scope:
    timed_out = False
@asynccontextmanager
async def move_on_after(seconds):
    scope, limit = Scope(), asyncio.timeout(seconds)
    try:
        async with limit:
            yield scope
    except TimeoutError:
        if not limit.expired():
            raise
        scope.timed_out = True`],
  ["c", "Ready when it says so", "Write `async def start(tg, serve)` for an asyncio TaskGroup. `serve(started)` is a coroutine function that calls `started(value)` when it is ready. `start` begins it as a task of the group and returns the value as soon as it is there; the task goes on running. If `serve` ends without having called `started`, `start` raises RuntimeError.", `import asyncio
async def start(tg, serve):
    tg.create_task(serve(lambda value: None))
    await asyncio.sleep(0.01)`, `import asyncio
log = []
async def server(started):
    await asyncio.sleep(0.05)
    log.append("open")
    started(8080)
    try:
        await asyncio.sleep(60)
    finally:
        log.append("closed")
async def main():
    async with asyncio.TaskGroup() as tg:
        before = asyncio.all_tasks()
        port = await start(tg, server)
        assert port == 8080 and log == ["open"], (port, log)
        new = asyncio.all_tasks() - before
        assert len(new) == 1, "the server must go on running"
        new.pop().cancel()
    assert log == ["open", "closed"]
await asyncio.wait_for(main(), 5)
async def silent(started):
    await asyncio.sleep(0)
async def second():
    async with asyncio.TaskGroup() as tg:
        try:
            await start(tg, silent)
        except RuntimeError:
            return "ok"
assert await asyncio.wait_for(second(), 2) == "ok"`, `import asyncio
async def start(tg, serve):
    ready = asyncio.get_running_loop().create_future()
    def started(value=None):
        if not ready.done():
            ready.set_result(value)
    task = tg.create_task(serve(started))
    await asyncio.wait([ready, task], return_when=asyncio.FIRST_COMPLETED)
    if ready.done():
        return ready.result()
    raise RuntimeError("the task ended without calling started()")`],
],
/* == end anyio-trio-uvloop == */
/* == asyncio-debugging == */
'asyncio-debugging': [
  ["m", "`save(order)` is called without `await`, and `save` is a coroutine function. What happens?", ["The order is saved in the background","SyntaxError","Nothing is saved; later there is a RuntimeWarning “was never awaited”","The call blocks the loop"], 2, "The call only makes a coroutine object. It is thrown away without having run a single line."],
  ["m", "Why is `if is_paid(order):` with a coroutine function so dangerous?", ["The condition is always true, since a coroutine object is true","It raises a TypeError","It is always false","It waits for ever"], 0, "No error, only a late warning. A type checker finds it at once."],
  ["m", "Which message does debug mode write for a step that has blocked the loop for 0.3 s?", ["“Task was destroyed but it is pending”","“coroutine was never awaited”","“Event loop is closed”","“Executing <Task …> took 0.300 seconds”"], 3, "The threshold is `loop.slow_callback_duration`, 0.1 seconds by default."],
  ["m", "How do you switch on debug mode without changing the code?", ["`python -O app.py`","`PYTHONASYNCIODEBUG=1` or `python -X dev`","`python -m asyncio app.py`","`pip install asyncio-debug`"], 1, "In code it is `asyncio.run(main(), debug=True)`."],
  ["m", "Which of these calls blocks the event loop?", ["`await asyncio.sleep(1)`","`await asyncio.to_thread(f)`","`requests.get(url)` in a coroutine","`await queue.get()`"], 2, "A blocking library keeps the thread until the answer is there. Nobody else gets a turn."],
  ["m", "What is loop lag?", ["How much later than planned the loop gets to a waiting task","The time a request needs in the network","The number of waiting tasks","The time for starting the loop"], 0, "You measure it with a task that sleeps and compares the clock. High lag means: somebody blocks."],
  ["m", "The response times rise, but the loop lag stays at 1 ms. Where is the cause probably?", ["In a large `json.loads`","In a blocking library","In the garbage collector","In something the tasks are waiting for, for example the database"], 3, "The loop is on time, so no step is too long. The tasks simply wait for longer."],
  ["m", "What does `python -m asyncio ps 4711` do (Python 3.14)?", ["It starts a program in debug mode","It lists the tasks of the running process 4711 and where they wait","It ends hanging tasks","It shows all Python processes"], 1, "The process needs no preparation and goes on working. `pstree` shows the same as a tree."],
  ["m", "What do you need for `python -m asyncio ps PID`?", ["Debug mode in the process","A restart of the process","The same Python version and the right to read the memory of the process","An open port for the debugger"], 2, "On Linux this is root or the ptrace right, in containers often an extra permission."],
  ["m", "Forty tasks stand at `Lock.acquire`, one at `StreamReader.read`. Whom do you look at first?", ["The one at `StreamReader.read`, it probably holds the lock","The first of the forty","The event loop","All forty, one by one"], 0, "The forty are victims. The one who stands elsewhere holds what they are waiting for."],
  ["m", "Why should tasks get names?", ["Without a name they cannot be cancelled","Named tasks run first","The garbage collector spares them","In logs, in `ps` and in `all_tasks()` you see `request-7` instead of `Task-183`"], 3, "`create_task(f(), name=\"request-7\")` costs nothing."],
  ["m", "When does “Task exception was never retrieved” appear?", ["As soon as the task fails","When a failed task is deleted and nobody has asked for its exception","When a task is cancelled","When `await` is missing"], 1, "If you keep the failed task in a list, the message does not come at all."],
  ["m", "What is `loop.set_exception_handler(f)` for?", ["To catch errors in awaited coroutines","To swallow CancelledError","To decide what happens with errors that nobody else has handled","To restart failed tasks"], 2, "It is the last safety net, for example to report to Sentry. A TaskGroup is better, since nothing gets that far."],
  ["m", "What does `unittest.IsolatedAsyncioTestCase` offer?", ["Test methods with `async def`, each in a fresh event loop","Tests that run in parallel","A fake network","Tests without assertions"], 0, "`asyncSetUp` and `asyncTearDown` belong to it as well, and debug mode is on."],
  ["m", "pytest-asyncio, a fixture for the whole session opens a connection, and the test says “attached to a different loop”. What is the cause?", ["The connection is closed","The test is missing an `await`","Debug mode is on","Each test has a loop of its own, and the connection belongs to another one"], 3, "Give both the same `loop_scope`, or open the connection for each test."],
  ["m", "What is the advantage of `assert_awaited_once()` over `assert_called_once()`?", ["It is faster","It also notices when the call was made but the `await` was forgotten","It works without a mock","It checks the result"], 1, "`fetch(7)` without `await` counts as called, but not as awaited."],
  ["m", "What does `AsyncMock(side_effect=[ConnectionError, 5])` do?", ["It returns the list","It always raises ConnectionError","The first await raises ConnectionError, the second returns 5","It returns 5 and then raises"], 2, "Just right for testing a retry. A third call would raise StopAsyncIteration."],
  ["m", "Why is `await asyncio.sleep(0.1)` in a test a bad sign?", ["It guesses that the other task will be ready by then","`sleep` is forbidden in tests","It blocks the loop","It switches debug mode off"], 0, "On a busy server the guess is wrong now and then. An Event says when it is really so far."],
  ["m", "How do you test a retry that waits 1, 2 and 4 seconds, in milliseconds?", ["With a faster computer","By leaving out the test","With `time.sleep`","The function takes `sleep` as a parameter, and the test passes in a fake that notes the numbers"], 3, "So the test also checks that the waiting times are right."],
  ["m", "What does a TaskGroup have to do with finding errors?", ["It logs all steps","An error in one of its tasks comes out of the block and cannot stay hidden","It switches on debug mode","It names the tasks"], 1, "With a bare `create_task` the exception waits in the task until somebody asks."],
  ["o", `import asyncio, inspect
async def paid():
    return False
c = paid()
print(bool(c), inspect.iscoroutine(c))
c.close()`, ["False True","False False","True True","None True"], 2, "The coroutine object is true. The False inside would only come out with `await`."],
  ["o", `import asyncio
async def job():
    await asyncio.sleep(1)
async def main():
    t = asyncio.create_task(job(), name="mail")
    await asyncio.sleep(0)
    print("mail" in {x.get_name() for x in asyncio.all_tasks()}, t.done())
    t.cancel()
await asyncio.create_task(main())`, ["True False","False False","True True","False True"], 0, "`all_tasks()` holds all tasks that are not yet done, with their names."],
  ["o", `import asyncio
async def bad():
    raise KeyError("x")
async def main():
    t = asyncio.create_task(bad())
    await asyncio.sleep(0.01)
    print(t.done(), t.cancelled(), repr(t.exception()))
await main()`, ["False False None","True True KeyError('x')","KeyError: 'x'","True False KeyError('x')"], 3, "The error does not come out by itself. It lies in the task until you ask for it.", {"local":"the loop of the browser prints the error itself"}],
  ["o", `import asyncio
from unittest.mock import AsyncMock
async def main():
    f = AsyncMock(side_effect=[ConnectionError, 5])
    out = []
    for _ in range(2):
        try:
            out.append(await f(1))
        except ConnectionError:
            out.append("again")
    print(out, f.await_count)
await main()`, ["[5, 5] 2","['again', 5] 2","['again', 5] 1","['again', 'again'] 2"], 1, "The list is used up one by one: classes of exceptions are raised, other values returned."],
  ["o", `import asyncio
from unittest.mock import AsyncMock
async def main():
    f = AsyncMock(return_value=7)
    c = f("a")
    print(f.call_count, f.await_count, end=" ")
    print(await c, f.await_count)
await main()`, ["0 0 7 1","1 1 7 1","1 0 7 1","1 0 None 1"], 2, "Called is not awaited. That is why there are two families of `assert_…`."],
  ["o", `import asyncio
order = []
async def a(go):
    order.append("a1")
    await go.wait()
    order.append("a2")
async def main():
    go = asyncio.Event()
    t = asyncio.create_task(a(go))
    await asyncio.sleep(0)
    order.append("b")
    go.set()
    await t
    print(order)
await main()`, ["['a1', 'b', 'a2']","['b', 'a1', 'a2']","['a1', 'a2', 'b']","['a1', 'b']"], 0, "The Event fixes the order. This test has the same result on every computer."],
  ["o", `import asyncio
waits = []
async def fake_sleep(s):
    waits.append(s)
async def retry(f, sleep):
    for n in range(4):
        try:
            return f(n)
        except ValueError:
            await sleep(2 ** n)
def f(n):
    if n < 3:
        raise ValueError
    return "ok"
print(await retry(f, fake_sleep), waits)`, ["ok []","ok [2, 4, 8]","None [1, 2, 4, 8]","ok [1, 2, 4]"], 3, "The clock is a parameter, so the test does not wait but checks the waiting times."],
  ["o", `import asyncio
async def main():
    loop = asyncio.get_running_loop()
    print(loop.get_debug(), loop.slow_callback_duration)
asyncio.run(main(), debug=True)`, ["False 0.1","True 0.1","True 1.0","True 0.01"], 1, "100 ms is the threshold for “took … seconds”. You may set it lower.", {"local":"needs its own event loop"}],
  ["o", `import asyncio
async def main():
    asyncio.get_running_loop().set_exception_handler(
        lambda loop, ctx: print(type(ctx["exception"]).__name__, ctx["message"][:14], end=" "))
    async def bad():
        raise OSError
    t = asyncio.create_task(bad())
    await asyncio.sleep(0.01)
    del t
    print("end")
asyncio.run(main())`, ["OSError Task exception end","end","OSError end","end OSError Task exception"], 0, "With `del t` the last reference goes, so the handler is called at once, before “end”.", {"local":"needs its own event loop"}],
  ["o", `import asyncio, unittest, io
class T(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.x = 1
    async def test_ok(self):
        await asyncio.sleep(0)
        self.assertEqual(self.x, 1)
    async def test_bad(self):
        self.assertEqual(self.x, 2)
r = unittest.TextTestRunner(stream=io.StringIO()).run(unittest.defaultTestLoader.loadTestsFromTestCase(T))
print(r.testsRun, len(r.failures), len(r.errors))`, ["2 0 0","2 0 1","1 1 0","2 1 0"], 3, "Both tests really run, each in its own loop. In an ordinary TestCase both would be green, since nothing is awaited.", {"local":"needs its own event loop"}],
  ["o", `import asyncio, time
async def lag():
    loop = asyncio.get_running_loop()
    t = loop.time()
    await asyncio.sleep(0.01)
    return loop.time() - t - 0.01
async def main():
    t = asyncio.create_task(lag())
    await asyncio.sleep(0)
    time.sleep(0.1)
    print(await t > 0.05)
await main()`, ["False","True","None","TimeoutError"], 1, "While `time.sleep` blocks, the loop cannot wake up the task. It comes about 90 ms late.", {"local":"the loop of the browser cannot be blocked like this"}],
  ["o", `import asyncio
async def inner():
    await asyncio.sleep(1)
async def outer():
    await inner()
async def main():
    t = asyncio.create_task(outer())
    await asyncio.sleep(0)
    g = asyncio.capture_call_graph(t)
    print([f.frame.f_code.co_name for f in g.call_stack])
    t.cancel()
await main()`, ["['outer', 'inner', 'sleep']","['main', 'outer', 'inner']","['sleep', 'inner', 'outer']","['outer']"], 2, "The innermost frame comes first: there the task is waiting. `asyncio ps` shows the same chain.", {"py":"3.14"}],
  ["t", "Your async service has become slow. How do you go about it?", "First I ask whether the loop is late or whether the tasks are waiting. For this I look at the loop lag. If it is high, one step blocks all others: debug mode reports it with the name of the task, py-spy shows the line in production. Usual culprits are blocking libraries, large JSON and hashing. If the lag is low, the tasks are waiting for something: `python -m asyncio ps PID` shows for what, for example a connection of the pool or a lock. Then I look for the one who holds it. If nothing is waiting at all, perhaps a background task has died."],
  ["t", "What does asyncio debug mode do, and why is it not always on?", "It reports steps that last longer than `slow_callback_duration`, 100 ms by default. It remembers where coroutines and tasks were created, so that “never awaited” names the place. It raises an error when `call_soon` is called from a foreign thread, and logs slow polling. For this it stores a stack for each task and measures each step, and this costs noticeable time with many small tasks. So I use it in development and in all tests, and in production at most on one server for a short time. There I rely on loop lag and on `asyncio ps`."],
  ["t", "How do you prevent a forgotten `await` from reaching production?", "With three nets. The type checker: mypy has the error code `unused-coroutine`, Pyright reports a coroutine whose value is not used, and a coroutine in an `if` is noticed as well. The tests: warnings are errors, so that “coroutine … was never awaited” fails the test; in pytest that is `filterwarnings = [\"error\"]`. And the mocks: `assert_awaited_once_with` instead of `assert_called_once_with`. In addition I avoid functions that have the same name in a sync and an async form, because there the mistake is easily made."],
  ["t", "What does `python -m asyncio pstree PID` show, and when does it help?", "It reads the tasks of a running process from outside, since Python 3.14, and shows as a tree which task waits for which, with the names of the coroutines in between. The process need not be prepared. It helps with hangs: the thread itself has only the event loop on its stack, so ordinary tools show nothing. In the tree I look for places where many are waiting and for the one task that stands elsewhere, because it often holds the lock or the connection. It needs the same Python version and the right to read the foreign memory, which must be allowed in containers."],
  ["t", "How do you test code with time limits and retries without slow tests?", "I make time a parameter: the function takes `sleep` or a clock, and the test gives it a fake that only notes the values. So I check in a millisecond that it waited 1, 2 and 4 seconds. The partner is an AsyncMock with a list as `side_effect`: two errors, then an answer. For a time limit I use a partner that waits at an Event which is never set, and a very small limit. Around the whole test I put `asyncio.timeout(5)`, so that a mistake gives a failure and not a hanging build."],
  ["t", "How do you test that two tasks do not get in each other’s way?", "I build the bad order by hand. The fake service sets an Event `started` when it has been called and then waits at a second Event `go`. The test starts task A, waits for `started`, starts task B, lets it run as far as it can, and then sets `go`. In the end I check the state, for example that there was one login and not two. Without the lock the test fails every time, with it never. With `sleep` or a mock that answers at once the race would not show, since with the latter no `await` ever gives the turn away."],
  ["t", "What is wrong with a test that is written as `async def` in an ordinary TestCase?", "The test runner calls the method and gets a coroutine object that nobody awaits. The body never runs, and unittest reports the test as passed, with a warning that is easily missed. So a whole file of tests can be green without testing anything. With unittest the class must be derived from `IsolatedAsyncioTestCase`, with pytest a plugin such as pytest-asyncio or AnyIO is needed, together with the marker or the automatic mode. To be safe I make warnings errors, and I let a new test fail once on purpose."],
  ["t", "How do you measure in production whether the event loop is blocked?", "A small background task sleeps for 100 ms, looks at the clock and reports the difference as a metric, the loop lag. Normal are a few milliseconds; an alarm starts at 50 or 100. To find the guilty one I let a thread watch the pulse: if it stops for longer than half a second, the thread writes the stack of the main thread with `sys._current_frames()` or `faulthandler` into the log. This shows the line that is blocking right now. From outside `py-spy dump --pid` does the same. Libraries for monitoring often have such a pulse built in."],
  ["t", "Where can errors in asyncio get lost, and how do you prevent it?", "In a task that nobody awaits: the exception stays in the object, and the message “never retrieved” comes only when it is deleted. In `gather`, where only the first error comes out and the others are dropped. In a callback of the loop, whose error goes only to the exception handler. And in a bare `except` that also catches CancelledError. I start tasks in a TaskGroup, so every error comes out. Long-lived tasks catch and log their errors themselves, the health check looks whether they still live, and `set_exception_handler` reports the rest."],
  ["t", "What do you have to watch out for with event loops in tests?", "Each test usually gets a fresh loop. Objects such as connections, locks and sessions are bound to the loop in which they were first used. If a fixture for the whole session opens a pool and the tests run in other loops, there are errors such as “attached to a different loop” or “Event loop is closed”. Either the pool is opened per test, which is slower but clean, or fixture and tests get the same `loop_scope` in pytest-asyncio. I also check at the end of a test that no task is left, because it could disturb the next one or hide an error."],
  ["c", "The pulse", "Write `async def pulse(report, every, stop)`. Until the Event `stop` is set, it sleeps `every` seconds again and again and calls `report(lag)` each time with the delay in seconds, never negative. When `stop` is set it ends at once, without waiting for the rest of the time.", `import asyncio
async def pulse(report, every, stop):
    while not stop.is_set():
        await asyncio.sleep(every)
        report(0)`, `import asyncio, time
lags, stop = [], asyncio.Event()
t = asyncio.create_task(pulse(lags.append, 0.05, stop))
await asyncio.sleep(0.18)
assert len(lags) >= 2, f"{len(lags)} reports"
lags.clear()
time.sleep(0.4)
await asyncio.sleep(0.03)
assert lags and max(lags) > 0.25, f"the block must be seen: {lags}"
assert min(lags) >= 0
stop.set()
await asyncio.wait_for(t, 2)
stop = asyncio.Event()
t = asyncio.create_task(pulse(lags.append, 30, stop))
await asyncio.sleep(0.01)
stop.set()
await asyncio.wait_for(t, 1)`, `import asyncio
async def pulse(report, every, stop):
    loop = asyncio.get_running_loop()
    while not stop.is_set():
        start = loop.time()
        try:
            async with asyncio.timeout(every):
                await stop.wait()
        except TimeoutError:
            report(max(0.0, loop.time() - start - every))`, {"local":"the loop of the browser cannot be blocked like this"}],
  ["c", "Nothing gets lost", "Write `watch(task, report)`. When the task ends with an exception, `report(name, exception)` is called once, with the name of the task. For a normal end or a cancel nothing is reported. `watch` is an ordinary function and returns the task.", `def watch(task, report):
    task.add_done_callback(lambda t: report(t.get_name(), t.exception()))
    return task`, `import asyncio
seen = []
async def ok(): return 1
async def bad(): raise KeyError("k")
async def long(): await asyncio.sleep(60)
problems = []
loop = asyncio.get_running_loop()
loop.set_exception_handler(lambda l, c: problems.append(c["message"]))
rep = lambda n, e: seen.append((n, type(e).__name__))
a = watch(asyncio.create_task(ok(), name="a"), rep)
b = watch(asyncio.create_task(bad(), name="b"), rep)
c = watch(asyncio.create_task(long(), name="c"), rep)
assert isinstance(a, asyncio.Task)
await asyncio.sleep(0.01)
c.cancel()
await asyncio.sleep(0.01)
loop.set_exception_handler(None)
assert seen == [("b", "KeyError")], seen
assert not problems, "the callback itself failed"`, `def watch(task, report):
    def ended(t):
        if not t.cancelled() and t.exception() is not None:
            report(t.get_name(), t.exception())
    task.add_done_callback(ended)
    return task`],
  ["c", "A service you can stop anywhere", "Write `class FakeService` for tests. `await svc.call(x)` notes `x` in `svc.calls`, then waits until the test lets it go on, and returns the answer. `await svc.reached(n)` waits until n calls have arrived. `svc.answer(value)` lets the oldest waiting call return `value`; if `value` is an exception, the call raises it.", `class FakeService:
    def __init__(self):
        self.calls = []
    async def call(self, x):
        self.calls.append(x)
        return x
    async def reached(self, n):
        pass
    def answer(self, value):
        pass`, `import asyncio
svc = FakeService()
a = asyncio.create_task(svc.call("a"))
b = asyncio.create_task(svc.call("b"))
await asyncio.wait_for(svc.reached(2), 1)
assert svc.calls == ["a", "b"]
await asyncio.sleep(0.01)
assert not a.done() and not b.done(), "the calls must wait"
svc.answer(1)
assert await asyncio.wait_for(a, 1) == 1 and not b.done()
svc.answer(ConnectionError("x"))
try:
    await asyncio.wait_for(b, 1)
except ConnectionError:
    pass
else:
    raise AssertionError("the error must be raised")
r = asyncio.create_task(svc.reached(3))
await asyncio.sleep(0.01)
assert not r.done(), "only two calls so far"
c = asyncio.create_task(svc.call("c"))
await asyncio.wait_for(r, 1)
svc.answer(None)
assert await asyncio.wait_for(c, 1) is None`, `import asyncio
from collections import deque
class FakeService:
    def __init__(self):
        self.calls, self._waiting = [], deque()
        self._news = asyncio.Condition()
    async def call(self, x):
        self.calls.append(x)
        f = asyncio.get_running_loop().create_future()
        self._waiting.append(f)
        async with self._news:
            self._news.notify_all()
        return await f
    async def reached(self, n):
        async with self._news:
            await self._news.wait_for(lambda: len(self.calls) >= n)
    def answer(self, value):
        f = self._waiting.popleft()
        if isinstance(value, BaseException):
            f.set_exception(value)
        else:
            f.set_result(value)`],
],
/* == end asyncio-debugging == */
};
