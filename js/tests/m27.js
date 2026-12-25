export default {
/* == multiprocessing-deep == */
'multiprocessing-deep': [
  ["m", "A function calculates in pure Python for a second. Eight threads bring no gain in the normal build. Why?", ["Threads can use only half of the memory","Only the thread that holds the GIL executes Python","Threads start too slowly","Python runs threads one after the other in the order of their start"], 1, "Processes have an interpreter and a GIL each, so they can calculate at the same time."],
  ["m", "A child process sets a global variable. The parent reads it after `join()`. What does it see?", ["Its own old value","The new value","None","A NameError"], 0, "The two processes have separate memory. Only what is sent comes back."],
  ["m", "What is the default start method on Linux since Python 3.14?", ["fork","spawn","forkserver","vfork"], 2, "Until 3.13 it was fork. Windows and macOS use spawn."],
  ["m", "What does a child have at the beginning with `spawn`?", ["A copy of all variables of the parent","All open files of the parent","Only the last thread of the parent","A new interpreter that imports the main file again and gets target and arguments through pickle"], 3, "That is slow, but clean, and it is the same on all systems."],
  ["m", "Why is `fork` quick, even if the parent uses 2 GB?", ["The child gets only the function","The memory pages are copied only when one side writes to them","The memory is compressed","The child runs in the memory of the parent"], 1, "This is called copy-on-write. Changing reference counts also writes, so pages get copied little by little."],
  ["m", "A parent has several threads and calls `os.fork()`. What is the danger?", ["All threads run twice","The child has no GIL","A lock may be copied in the locked state, while the thread that holds it is missing in the child","The parent loses its threads"], 2, "The child then waits for ever. This is why the default on Linux was changed."],
  ["m", "What does `if __name__ == \"__main__\":` achieve with spawn?", ["The code in the block does not run again when a child imports the main file","The children run faster","Functions become picklable","The parent waits for its children"], 0, "In the child the module is called `__mp_main__`. Without the guard Python stops with a RuntimeError."],
  ["m", "At the top level of the main file stands `table = load_big_table()`, 2 seconds. Eight children are spawned. What happens?", ["The table is loaded once and shared","The children get an empty table","`load_big_table` is skipped in the children","Each child loads the table again when it imports the file"], 3, "Only the block under the guard is skipped. Keep the top level light."],
  ["m", "What does pickle send for the function `photos.fingerprint`?", ["Its bytecode","The names of module and function","Its source text","The compiled machine code"], 1, "The child imports the module and looks the name up. So lambdas and inner functions fail."],
  ["m", "Which argument can be sent to a spawned child?", ["An open file","A `threading.Lock`","A dataclass object with a path and a number","A generator"], 2, "Data can be copied. Things that belong to this process cannot. Send the path and open the file in the child."],
  ["m", "A child gets a list as an argument and appends to it. What happens to the list of the parent?", ["Nothing, the child has a copy","It grows as well","It is locked until the child ends","It becomes a proxy"], 0, "Arguments travel through pickle, so a new object is built on the other side."],
  ["m", "Children put results of 1 MB into a `multiprocessing.Queue`. The parent calls `join()` first and `get()` afterwards. What happens?", ["The results are cut off","`join()` raises `queue.Full`","It works, only more slowly","A deadlock: the child waits until the pipe is read, the parent until the child ends"], 3, "First fetch, then join. With small results the mistake stays hidden."],
  ["m", "In which order do results come out of a queue that several children fill?", ["In the order of their start","In the order in which the children put them in","Sorted by process id","Always at random"], 1, "So put a key next to each result."],
  ["m", "A child raises a ValueError. What does `p.join()` do in the parent?", ["It raises the ValueError","It raises a ChildProcessError","It returns normally, and `p.exitcode` is 1","It waits for ever"], 2, "The traceback appears on stderr only. The parent has to check the exit code."],
  ["m", "On a Linux server a child has the exit code -9. What is the most likely reason?", ["It was killed with SIGKILL, often because the memory was full","It has raised nine exceptions","It has returned -9","It has been started nine times"], 0, "Negative means signal. Look into the log of the system for the “OOM killer”."],
  ["m", "Four processes execute `n.value += 1` a thousand times on a `Value(\"i\", 0)`, without a lock. What is true?", ["The result is always 4000, because Value has a lock","A TypeError is raised","The result is always 1000","The result may be smaller than 4000"], 3, "Only a single read or write is protected. Reading, adding and writing together need `with n.get_lock():`."],
  ["m", "Which task gains most from processes?", ["Waiting for 500 web pages","Compressing 200 large files with a Python algorithm, given as paths","Adding two numbers a million times, one call each","Copying a dictionary"], 1, "Much work, few bytes over the border. Web pages need threads or asyncio."],
  ["m", "What does `set_forkserver_preload([\"numpy\"])` do?", ["It installs numpy in the child","It shares all arrays between the processes","The helper process imports numpy once, so each forked child has it at once","It loads numpy in the parent only"], 2, "It has to be called before the first child is started."],
  ["m", "What is right for a library that needs `spawn`?", ["`ctx = multiprocessing.get_context(\"spawn\")` and then `ctx.Process(...)`","`multiprocessing.set_start_method(\"spawn\")` on import","Setting an environment variable","Changing `sys.platform`"], 0, "`set_start_method` holds for the whole program and may be called only once."],
  ["m", "What does `daemon=True` mean for a `Process`?", ["It runs on after the end of the parent","It has a higher priority","It may start as many children as it wants","It is ended when the parent ends, and may not have children itself"], 3, "It is cut off without cleaning up. It is not a service in the sense of Linux."],
  ["o", `import multiprocessing as mp
found = []
def work():
    found.append(1)
if __name__ == "__main__":
    p = mp.Process(target=work)
    p.start(); p.join()
    print(found, p.exitcode)`, ["[1] 0","[] 0","[1] 1","[] 1"], 1, "The child has filled its own list. It ended without an error.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp, sys
def work(code):
    sys.exit(code)
if __name__ == "__main__":
    ps = [mp.Process(target=work, args=(c,)) for c in (0, 4)]
    for p in ps: p.start()
    for p in ps: p.join()
    print([p.exitcode for p in ps])`, ["[0, 0]","[None, None]","[0, 4]","SystemExit: 4"], 2, "The value of `sys.exit` is the exit code. Nothing is raised in the parent.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp
def work(items, out):
    items.append(3)
    out.put(items)
if __name__ == "__main__":
    items, out = [1, 2], mp.Queue()
    p = mp.Process(target=work, args=(items, out))
    p.start()
    print(out.get(), items)
    p.join()`, ["[1, 2, 3] [1, 2]","[1, 2, 3] [1, 2, 3]","[1, 2] [1, 2]","[3] [1, 2]"], 0, "The child has a copy and sends its copy back. The original stays.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp
def work(out):
    out.put(__name__)
if __name__ == "__main__":
    ctx = mp.get_context("spawn")
    out = ctx.Queue()
    p = ctx.Process(target=work, args=(out,))
    p.start()
    print(out.get())
    p.join()`, ["__main__","work","multiprocessing.spawn","__mp_main__"], 3, "Under this name a spawned child imports the main file. So the guard is false there.", {"local":"starts processes"}],
  ["o", `import pickle
try:
    pickle.dumps(lambda: 1)
    print("sent")
except (pickle.PicklingError, AttributeError):
    print("no name")`, ["sent","no name","TypeError","nothing is printed"], 1, "Pickle would send the name, and `<lambda>` cannot be found in any module."],
  ["o", `import pickle
from math import factorial
data = pickle.dumps(factorial)
print(b"factorial" in data, len(data) < 60, pickle.loads(data) is factorial)`, ["True False False","False True True","True True True","True True False"], 2, "Only the names of module and function are inside. Loading looks them up again."],
  ["o", `import pickle
a = [1, [2, 3]]
b = pickle.loads(pickle.dumps(a))
b[1].append(4)
print(a == b, a)`, ["False [1, [2, 3]]","True [1, [2, 3, 4]]","False [1, [2, 3, 4]]","True [1, [2, 3]]"], 0, "Pickle builds a deep copy, and that is what arrives in another process."],
  ["o", `import multiprocessing as mp
def work(n):
    for _ in range(500):
        with n.get_lock():
            n.value += 1
if __name__ == "__main__":
    n = mp.Value("i", 0)
    ps = [mp.Process(target=work, args=(n,)) for _ in range(2)]
    for p in ps: p.start()
    for p in ps: p.join()
    print(n.value)`, ["500","0","a number between 500 and 1000","1000"], 3, "The value lies in shared memory, and the lock covers all three steps.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp, threading
if __name__ == "__main__":
    p = mp.Process(target=threading.Event().wait)
    print(p.exitcode, p.is_alive(), p.pid)`, ["0 False None","None False None","None True 0","1 False None"], 1, "A Process object exists before the process. Without `start()` there is no exit code and no pid.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp
def work(conn):
    conn.send(conn.recv() * 2)
    conn.close()
if __name__ == "__main__":
    here, there = mp.Pipe()
    p = mp.Process(target=work, args=(there,))
    p.start()
    here.send([1, 2])
    print(here.recv())
    p.join()`, ["[2, 4]","[1, 2]","[1, 2, 1, 2]","EOFError"], 2, "A list times two is the list repeated. The pipe works in both directions.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp
def work():
    pass
if __name__ == "__main__":
    p = mp.Process(target=work)
    p.start(); p.join()
    try:
        p.start()
    except AssertionError as e:
        print(e)`, ["cannot start a process twice","nothing is printed","process is still alive","None"], 0, "As with threads: a new run needs a new object.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp
level = "old"
def work(out):
    out.put(level)
if __name__ == "__main__":
    level = "new"
    ctx = mp.get_context("spawn")
    out = ctx.Queue()
    p = ctx.Process(target=work, args=(out,))
    p.start()
    print(out.get())
    p.join()`, ["new","None","NameError","old"], 3, "The child imports the file itself and skips the guarded block. With fork it would print “new”.", {"local":"starts processes"}],
  ["t", "Explain the three start methods and say which one you would choose.", "Spawn starts a new interpreter that imports the main module and gets target and arguments through pickle. It is clean and the same everywhere, but slow. Fork copies the running process; it is quick and needs no pickle, but it copies locks without the threads that hold them, so it can hang. Forkserver forks from a small clean helper and has been the default on Linux since 3.14. I write code that works with spawn and leave the default as it is."],
  ["t", "Why does a program with multiprocessing need the `__main__` guard, and what else belongs into it?", "With spawn and forkserver the child has to import the main file to find the target. Everything at the top level runs again there. If the start of the processes stands there too, each child would start more children, and Python stops with a RuntimeError. Under the guard belongs all that only the program itself should do: reading arguments, loading large data, starting processes, printing. Outside stay imports, constants and functions."],
  ["t", "A colleague says: “After the update to 3.14 our Linux service raises PicklingErrors.” What do you tell them?", "The default start method changed from fork to forkserver. With fork the child was a copy, so nothing was pickled, and lambdas, open connections and changed globals were simply there. Now target and arguments are pickled. The good repair: functions at module level, data as arguments, connections opened in the child or in an initializer. As a quick step `get_context(\"fork\")` brings back the old behaviour, but the danger of deadlocks with threads remains."],
  ["t", "How can fork lead to a deadlock although your own code has no locks?", "Fork copies the whole memory but only the calling thread. Libraries start threads and use locks inside: logging, the memory allocator, mathematics libraries, gRPC. If one of these threads holds a lock at the moment of the fork, the child has a locked copy and no thread that will ever release it. The first use of the library in the child then waits for ever. It is rare and depends on timing, so tests hardly ever show it. Python warns since 3.12."],
  ["t", "How do you get results back from processes, and which two traps are there?", "Through a Queue or a Pipe: the child puts pairs of key and value, the parent reads them. First trap: calling `join()` before reading. If the pipe is full, the child cannot end, and both wait. So read first. Second trap: a child dies before its put, and the parent waits for a result that never comes. So use a timeout and check the exit codes. A ProcessPoolExecutor takes care of both, so I normally use that."],
  ["t", "What does the parent learn about an exception in a child process?", "With a plain Process almost nothing: the traceback goes to stderr, and the exit code is 1. `join()` does not raise. So the parent has to check `exitcode`, or the child catches the exception and sends it through the queue. With ProcessPoolExecutor the exception is pickled and raised by `result()`, with the original traceback as its cause. A negative exit code means that the process was ended by a signal, for example -9 when memory ran out."],
  ["t", "When does multiprocessing make a program slower?", "When the work per call is small compared with the transport. Each call costs pickling, a pipe, unpickling, and the same for the result, together perhaps a tenth of a millisecond or more. Starting a process costs 50 milliseconds and more with imports. Large arguments make it worse. So I send paths instead of contents, group small jobs into chunks and keep the processes alive in a pool. And I measure the version with one process first."],
  ["t", "Compare threads and processes in five points.", "Memory: threads share everything, processes nothing. Parallel Python: threads only in the free-threaded build, processes always. Cost: a thread starts in a fraction of a millisecond, a process needs tens of milliseconds and its own interpreter in memory. Transport: threads pass references, processes pickle. Failure: a crash in C code takes all threads with it, but only one process. So I use threads for waiting and processes for calculating or for isolation."],
  ["t", "How would you show a progress number that many processes update?", "The simplest way: the parent counts the results it receives, for example with `as_completed`, and no sharing is needed. If the children must report steps inside a long job, I use `Value(\"i\", 0)` with `with n.get_lock(): n.value += 1` and let the parent read it now and then. Each child should add in larger steps, say every 1,000 rows, because the lock belongs to the operating system and is slow. A queue with progress messages is the third way."],
  ["t", "How do you end a child process in an orderly way?", "First I ask: an Event that the child checks in its loop, or a special value in its queue. Then it finishes its present job and cleans up. If it does not react, `join(timeout=…)`, then `terminate()`, which sends SIGTERM and on Windows ends the process at once, and as the last step `kill()`. After a hard end I no longer use queues and locks that the child had in its hands, since they may be damaged. At the very end I check the exit code."],
  ["c", "A map with processes", "Write `pmap(f, items, workers=2)`. It runs `f` on all items with that many `multiprocessing.Process` objects (no pool, no executor) and returns the results in the order of the items. `f` is a function at module level. An empty list gives an empty list, and no child may be left at the end. Results may be large.", `import multiprocessing as mp

def pmap(f, items, workers=2):
    return []`, `import os
def square(x): return x * x
def big(x): return str(x) * 300_000
def pid(x): return os.getpid()
if __name__ == "__main__":
    assert pmap(square, [3, 1, 2, 5, 4], 2) == [9, 1, 4, 25, 16]
    assert pmap(square, []) == []
    assert [len(s) for s in pmap(big, [1, 2, 3], 2)] == [300_000] * 3, "large results"
    assert os.getpid() not in pmap(pid, [1, 2], 2), "f must run in a child"
    assert mp.active_children() == [], "children are left"`, `import multiprocessing as mp

def _loop(f, part, out):
    for i, item in part:
        out.put((i, f(item)))

def pmap(f, items, workers=2):
    jobs = list(enumerate(items))
    if not jobs:
        return []
    out = mp.Queue()
    team = [mp.Process(target=_loop, args=(f, jobs[k::workers], out)) for k in range(min(workers, len(jobs)))]
    for p in team:
        p.start()
    results = dict(out.get() for _ in jobs)      # first fetch, then join
    for p in team:
        p.join()
    return [results[i] for i, _ in jobs]`, {"local":"starts processes"}],
  ["c", "Run it apart", "Write `run_apart(f, *args, timeout=10)`. It runs `f(*args)` in a child process and returns the result. If `f` raises an exception, raise a `RuntimeError` in the parent whose text contains the name of the exception type and its message. If the time is over, end the child and raise a `TimeoutError`. If the child dies without an answer, raise a `RuntimeError` as well.", `def run_apart(f, *args, timeout=10):
    return f(*args)`, `import multiprocessing as mp, os, time
def add(a, b): return a + b
def bad(): raise KeyError("lamp")
def slow(): time.sleep(30)
def die(): os._exit(7)
def pid(): return os.getpid()
def caught(kind, f, **kw):
    try:
        run_apart(f, **kw)
    except kind as e:
        return str(e) or "-"
    raise AssertionError(f"{f.__name__}: no {kind.__name__}")
if __name__ == "__main__":
    assert run_apart(pid) != os.getpid(), "it must run in a child"
    assert run_apart(add, 2, 3) == 5
    text = caught(RuntimeError, bad)
    assert "KeyError" in text and "lamp" in text, text
    t = time.monotonic()
    caught(TimeoutError, slow, timeout=1)
    assert time.monotonic() - t < 8 and mp.active_children() == [], "the child must be ended"
    caught(RuntimeError, die)`, `import multiprocessing as mp

def _call(conn, f, args):
    try:
        answer = (True, f(*args))
    except Exception as e:
        answer = (False, f"{type(e).__name__}: {e}")
    conn.send(answer)
    conn.close()

def run_apart(f, *args, timeout=10):
    here, there = mp.Pipe(duplex=False)
    p = mp.Process(target=_call, args=(there, f, args))
    p.start()
    there.close()                       # so that EOFError tells us about a dead child
    try:
        if not here.poll(timeout):
            raise TimeoutError(f"no answer after {timeout} s")
        good, value = here.recv()
    except EOFError:
        p.join()
        raise RuntimeError(f"the child died, exit code {p.exitcode}") from None
    finally:
        if p.is_alive():
            p.join(0.5)
            if p.is_alive():
                p.terminate()
        p.join()
        here.close()
    if not good:
        raise RuntimeError(value)
    return value`, {"local":"starts processes"}],
  ["c", "What may travel?", "Write `sendable(**things)`. It returns two sorted lists of names: those whose value survives a trip through pickle, there and back, and those that fail. Any exception counts as a failure. It must not matter which kind of exception it is.", `def sendable(**things):
    return sorted(things), []`, `import threading
class Heavy:
    def __reduce__(self): raise OSError("disk")
class Half:                                     # can be written, but not read
    def __reduce__(self): return (int, ("no number",))
def inner():
    def f(): pass
    return f
good, bad = sendable(number=1, data={"a": [1, 2]}, func=len, lock=threading.Lock(), fun=lambda: 1, inner=inner(), gen=(i for i in [1]), heavy=Heavy(), half=Half())
assert good == ["data", "func", "number"], good
assert bad == ["fun", "gen", "half", "heavy", "inner", "lock"], bad
assert sendable() == ([], [])`, `import pickle

def sendable(**things):
    good, bad = [], []
    for name, value in sorted(things.items()):
        try:
            pickle.loads(pickle.dumps(value))
        except Exception:
            bad.append(name)
        else:
            good.append(name)
    return good, bad`],
],
/* == end multiprocessing-deep == */
/* == process-pools == */
'process-pools': [
  ["m", "What is the advantage of a process pool over one process per job?", ["The jobs may use lambdas","The processes are started once and then do many jobs","The processes share their memory","No pickle is needed"], 1, "The start is expensive. A pool pays for it only once per worker."],
  ["m", "`pool.map(f, [a, b, c])`: b is ready first. Which result does the iterator give first?", ["That of a","That of b","The smallest","It is not defined"], 0, "`map` keeps the order of the input. For the order of finishing use `as_completed`."],
  ["m", "What does `submit(lambda: 1)` do on a ProcessPoolExecutor?", ["It raises a PicklingError at once","It works like with threads","It returns a Future, and `result()` raises a PicklingError","It starts a thread instead"], 2, "The pickling is done later by a helper thread, so the error lands in the Future."],
  ["m", "A job takes 5 microseconds, and there are a million of them. What do you change first?", ["`max_workers=64`","`submit` instead of `map`","A larger timeout","`chunksize`, for example 1000"], 3, "Transport costs more than the work. A chunk spreads this cost over many jobs."],
  ["m", "Which chunk size does `ProcessPoolExecutor.map` use if you give none?", ["One that fits the number of workers","1","100","The length of the input"], 1, "`multiprocessing.Pool.map` chooses one by itself, the executor does not."],
  ["m", "What is the disadvantage of a very large chunk size?", ["Results come in the wrong order","The memory of the main program is copied","At the end some workers may be idle while one still has a heavy parcel","It is limited to 61"], 2, "Four to twenty chunks per worker are a good start."],
  ["m", "When does the `initializer` run?", ["Once in each worker, when it starts","Once in the main program","Before each job","After each job"], 0, "So it is the place for tables, models and connections that cannot or should not be sent."],
  ["m", "The initializer raises an exception. What do you see in the main program?", ["The exception itself","Nothing, the worker goes on without it","An empty result","`BrokenProcessPool` for the jobs, and the real reason only on stderr"], 3, "A worker that cannot be prepared makes the pool useless."],
  ["m", "A job raises a ValueError. What happens to the worker process?", ["It ends and is replaced","It lives on and takes the next job","The pool is broken","It waits for `result()`"], 1, "The exception is pickled and sent back. Only the death of a process breaks the pool."],
  ["m", "How can you see where in the worker an exception came from?", ["It is not possible","By `future.traceback()`","The original traceback hangs as text on `exception.__cause__` and is printed with it","Only with `max_workers=1`"], 2, "Traceback objects cannot be pickled, so the text is sent."],
  ["m", "A worker is killed by the system because the memory is full. What does the executor do?", ["All open Futures get `BrokenProcessPool`, and the pool accepts nothing more","It starts a new worker and repeats the job","Only the job of this worker fails","It waits for ever"], 0, "`multiprocessing.Pool` replaces the worker, but there the lost job never ends."],
  ["m", "`future.result(timeout=10)` raises a TimeoutError. What is true?", ["The job was ended","The job is put back into the queue","The Future is cancelled","The job goes on running, only the waiting is over"], 3, "At the end of the `with` block the program waits for it all the same."],
  ["m", "Which jobs can `future.cancel()` stop?", ["All of them","Only those that have not yet been handed over to the workers","Only those that are running","Only failed ones"], 1, "For a running or handed-over job it returns False."],
  ["m", "What is new in 3.14 for jobs that never end?", ["`future.kill()`","`pool.map(timeout=…)`","`pool.terminate_workers()` and `pool.kill_workers()`","`max_tasks_per_child`"], 2, "They end the processes. The pool cannot be used afterwards."],
  ["m", "What does `shutdown(cancel_futures=True)` do?", ["Running jobs are finished, waiting ones are cancelled","All jobs are ended at once","All jobs are finished, but the results are thrown away","The workers are replaced"], 0, "This is what you want after the first serious error or after Ctrl+C."],
  ["m", "What is `max_tasks_per_child=100` good for?", ["It allows a hundred jobs at the same time","It is a chunk size","It makes the start quicker","Each worker is replaced after 100 jobs, which limits leaks of memory"], 3, "It does not work together with fork."],
  ["m", "Which form gives you the key for each finished job?", ["`list(pool.map(f, items))`","`jobs = {pool.submit(f, x): x for x in items}` and then `jobs[f]` in the loop over `as_completed(jobs)`","`pool.submit(f, items).key`","`wait(items)`"], 1, "Futures are hashable. The dict leads from the Future back to the input."],
  ["m", "An asyncio server must calculate for half a second. What is right?", ["Call the function directly","Create a pool in each handler","One pool for the program and `await loop.run_in_executor(pool, f, x)`","`await asyncio.sleep(0)` before the call"], 2, "The event loop stays free, and the processes are started only once."],
  ["m", "Which exception class can cause trouble when it is raised in a worker?", ["One whose `__init__` takes two arguments but gives only one to `super().__init__`","Any subclass of ValueError","One without a message","One with a long name"], 0, "Pickle builds it again from `args`. If this fails in the main program, the pool breaks."],
  ["m", "What is different at the end of `with multiprocessing.Pool() as p:`?", ["It waits for all jobs, like the executor","It raises an exception if jobs are open","Nothing happens, the workers live on","The workers are ended at once, even if jobs are still open"], 3, "So fetch all results inside the block, or call `close()` and `join()`."],
  ["o", `from concurrent.futures import ProcessPoolExecutor
def f(x):
    return x * x
if __name__ == "__main__":
    with ProcessPoolExecutor(2) as pool:
        print(list(pool.map(f, [3, 1, 2])))`, ["[1, 4, 9]","[9, 1, 4]","[3, 1, 2]","the order is random"], 1, "The results follow the order of the input.", {"local":"starts processes"}],
  ["o", `from concurrent.futures import ProcessPoolExecutor
def f(x):
    if x == 2:
        raise ValueError("two")
    return x
if __name__ == "__main__":
    out = []
    with ProcessPoolExecutor(1) as pool:
        try:
            for r in pool.map(f, range(5)):
                out.append(r)
        except ValueError as e:
            print(out, e)`, ["[0, 1, 3, 4] two","[] two","[0, 1] two","ValueError: two"], 2, "The iterator raises when it comes to the failed job, and is then finished.", {"local":"starts processes"}],
  ["o", `from concurrent.futures import ProcessPoolExecutor
def f(x):
    if x == 3:
        raise ValueError
    return x
if __name__ == "__main__":
    out = []
    with ProcessPoolExecutor(1) as pool:
        try:
            for r in pool.map(f, range(6), chunksize=2):
                out.append(r)
        except ValueError:
            print(out)`, ["[0, 1]","[0, 1, 2]","[0, 1, 2, 4, 5]","[]"], 0, "2 and 3 travel in one parcel. If one job of it fails, the whole parcel has no results.", {"local":"starts processes"}],
  ["o", `from concurrent.futures import ProcessPoolExecutor
def load(n):
    global base
    base = n
def f(x):
    return base + x
if __name__ == "__main__":
    base = 0
    with ProcessPoolExecutor(1, initializer=load, initargs=(100,)) as pool:
        print(pool.submit(f, 1).result(), base)`, ["1 0","101 100","NameError","101 0"], 3, "`load` sets the global in the worker. The variable in the main program is another one.", {"local":"starts processes"}],
  ["o", `from concurrent.futures import ProcessPoolExecutor
if __name__ == "__main__":
    with ProcessPoolExecutor(1) as pool:
        future = pool.submit(lambda: 1)
        print("submitted", end=" ")
        print(type(future.exception()).__name__)`, ["PicklingError","submitted PicklingError","submitted NoneType","submitted 1"], 1, "The error appears only when the Future is asked.", {"local":"starts processes"}],
  ["o", `import os
from concurrent.futures import ProcessPoolExecutor
if __name__ == "__main__":
    pool = ProcessPoolExecutor(1)
    print(type(pool.submit(os._exit, 0).exception()).__name__)`, ["NoneType","SystemExit","BrokenProcessPool","it waits for ever"], 2, "`os._exit` ends the process without an answer, even with code 0.", {"local":"starts processes"}],
  ["o", `from concurrent.futures import ProcessPoolExecutor
def f(d):
    d["x"] = 1
    return len(d)
if __name__ == "__main__":
    d = {}
    with ProcessPoolExecutor(1) as pool:
        print(pool.submit(f, d).result(), len(d))`, ["1 0","1 1","0 0","0 1"], 0, "The worker changes its copy.", {"local":"starts processes"}],
  ["o", `from concurrent.futures import ProcessPoolExecutor
if __name__ == "__main__":
    pool = ProcessPoolExecutor(1)
    pool.shutdown()
    try:
        pool.submit(abs, -1)
    except RuntimeError as e:
        print(e)`, ["nothing is printed","1","the pool is broken","cannot schedule new futures after shutdown"], 3, "After `shutdown` nothing new is accepted.", {"local":"starts processes"}],
  ["o", `from concurrent.futures import ProcessPoolExecutor
if __name__ == "__main__":
    with ProcessPoolExecutor(2) as pool:
        print(list(pool.map(pow, [2, 3, 4], [5, 2])))`, ["[32, 9, 4]","[32, 9]","TypeError","[32, 9, 1]"], 1, "Several iterables work as in the built-in `map`: the shortest decides.", {"local":"starts processes"}],
  ["o", `from concurrent.futures import ProcessPoolExecutor
def f(x):
    return 10 // x
if __name__ == "__main__":
    with ProcessPoolExecutor(1) as pool:
        fs = [pool.submit(f, x) for x in (5, 0, 2)]
    print([type(x.exception()).__name__ for x in fs])`, ["['ZeroDivisionError', 'ZeroDivisionError', 'ZeroDivisionError']","['NoneType', 'ZeroDivisionError', 'CancelledError']","['NoneType', 'ZeroDivisionError', 'NoneType']","['int', 'ZeroDivisionError', 'int']"], 2, "One failed job does not disturb the others. The Futures can be asked after the block, too.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp
def f(a, b):
    return a - b
if __name__ == "__main__":
    with mp.Pool(2) as pool:
        print(pool.starmap(f, [(5, 1), (9, 4)]))`, ["[4, 5]","[-4, -5]","TypeError","[(5, 1), (9, 4)]"], 0, "`starmap` unpacks each tuple into arguments and keeps the order.", {"local":"starts processes"}],
  ["o", `from concurrent.futures import ProcessPoolExecutor
class Lost(Exception):
    def __init__(self, book, page):
        super().__init__(book, page)
        self.page = page
def f():
    raise Lost("emma", 7)
if __name__ == "__main__":
    with ProcessPoolExecutor(1) as pool:
        e = pool.submit(f).exception()
        print(e.args, e.page)`, ["('emma',) 7","BrokenProcessPool","('emma', 7) None","('emma', 7) 7"], 3, "All arguments are in `args`, so pickle can build the exception again by calling the class.", {"local":"starts processes"}],
  ["t", "Your process pool is slower than the simple loop. How do you look for the reason?", "First the size of a job: below about a millisecond the transport wins, and `chunksize` helps. Then the size of the data: large arguments and results are pickled and copied, so I send paths or use shared memory. Then setup: is a table loaded in each job? That belongs into the initializer. Then the kind of work: waiting for the network needs no processes, and NumPy may already use all cores. At last I count the start of the processes, about 50 ms and more each, which does not pay for a run of one second."],
  ["t", "Explain the path of a job through a ProcessPoolExecutor.", "`submit` creates a Future and stores function and arguments in a dict of the main program. A helper thread takes jobs from there, pickles them and moves them into a queue to the workers, only a few more than there are workers. A worker unpickles, calculates and sends the pickled result or exception back. The helper thread sets the Future. So pickle errors appear in the Future and not at `submit`, and jobs that are already in the queue can no longer be cancelled."],
  ["t", "What do you do if a job sometimes runs for ever?", "`result(timeout=…)` alone is not enough, since it ends only the waiting. The best way is a limit in the job itself, for example a check of the clock in the loop. If I cannot change the code, I need a process that I can end: since 3.14 `terminate_workers()` ends all workers of a pool, then I create a new pool and submit what is missing. For single dangerous jobs a process of their own is better, since then the good ones are not hit."],
  ["t", "Compare `map`, `as_completed` and `wait`.", "`map` gives the results in the order of the input and is the shortest form, but the first exception ends the loop. `as_completed` gives each Future as soon as it is ready; with a dict from Future to key I can show progress and handle each error alone. `wait` blocks until all are done, or the first, or the first error, and returns the sets done and not_done. I use `map` for simple tables, `as_completed` for real programs, and `wait` for stopping early or for a limit on open jobs."],
  ["t", "A job needs a machine learning model of 500 MB. How do you give it to the workers?", "Not as an argument, since it would be pickled for each job. I load it in the initializer, once per worker, into a global variable of the worker. With eight workers that is 4 GB, so I may take fewer workers. If the model is made of arrays, I can put them into shared memory or open the file with memory mapping, so that all processes use the same pages. On Linux forking after loading also shares pages, but fork is dangerous with threads."],
  ["t", "What does `BrokenProcessPool` tell you, and how do you react?", "A worker has died without an answer: killed because the memory was full, a crash in C code, or `os._exit`. Or the initializer has failed. The pool cannot know which job was the reason and gives up. I look at stderr and at the log of the system, since 3.15 also at the exit code in the error. In the program I keep the finished results, create a new pool and submit the rest, with a limit on retries, and at last each suspicious job alone."],
  ["t", "Why is ProcessPoolExecutor often better than multiprocessing.Pool?", "The most important reason is the death of a worker: the executor raises `BrokenProcessPool`, while `Pool` replaces the process and waits for ever for the lost result. Then the interface: it is the same for threads, processes and interpreters, and it works with asyncio through `run_in_executor`. `Pool` still has advantages: `imap_unordered`, `starmap` and an automatic chunk size. If I use it, I set a timeout with `get(timeout=…)`."],
  ["t", "How do you use a process pool in a FastAPI service?", "I create one pool when the application starts and close it when it ends, in the lifespan function. In the handler I write `await loop.run_in_executor(pool, f, data)`, so the event loop stays free. A semaphore limits the number of open jobs, and if it is full, the answer is 503. I count the processes: with several server workers each has its own pool. Work that takes more than a few seconds or must not be lost goes into a real job queue instead."],
  ["t", "How do you choose the number of workers and the chunk size?", "For calculation the number of cores I may use: `os.process_cpu_count()`. In a container I also look at the limit of the container, since the number of the machine may be much larger. If each worker needs much memory, memory decides: 8 GB and 2 GB per worker mean at most four. For the chunk size I start with the number of jobs divided by workers times ten, so that no worker is idle at the end, and then measure with real data."],
  ["t", "What must a function fulfil to run well in a process pool?", "It stands at module level, so that it can be found by its name. Arguments and results can be pickled and are small. It does not rely on globals that the main program has changed. It is long enough, at least some milliseconds, or is sent in chunks. Its exceptions survive pickle and name the job. And best of all it has no side effects or can be repeated, because after a broken pool the same job may run a second time."],
  ["c", "Results and failures", "Write `run_all(f, items, workers=2)`. It runs `f` on all items in a process pool and returns two dicts: `good` from item to result, and `bad` from item to the exception. One failed job must not stop the others. Jobs that cannot be pickled count as failed too. Items are hashable and different.", `def run_all(f, items, workers=2):
    return {x: f(x) for x in items}, {}`, `import os
def div(x):
    return 12 // x
def pid(x):
    return os.getpid()
def odd(x):
    return (i for i in range(x)) if x == 1 else x      # a generator cannot be sent back
if __name__ == "__main__":
    good, bad = run_all(div, [3, 0, 4])
    assert good == {3: 4, 4: 3}, good
    assert list(bad) == [0] and isinstance(bad[0], ZeroDivisionError), bad
    good, bad = run_all(odd, [1, 2])
    assert good == {2: 2} and list(bad) == [1]
    assert os.getpid() not in run_all(pid, [1, 2])[0].values(), "f must run in another process"
    assert run_all(div, []) == ({}, {})`, `from concurrent.futures import ProcessPoolExecutor, as_completed

def run_all(f, items, workers=2):
    good, bad = {}, {}
    with ProcessPoolExecutor(workers) as pool:
        jobs = {pool.submit(f, x): x for x in items}
        for future in as_completed(jobs):
            try:
                good[jobs[future]] = future.result()
            except Exception as e:
                bad[jobs[future]] = e
    return good, bad`, {"local":"starts processes"}],
  ["c", "Survive a crash", "Write `stubborn_map(f, items)`. It returns the results of `f` in the order of the items. If a job kills its worker, its result is the string `\"crashed\"`, and all other jobs still get their right result. Normal exceptions do not occur. The number of processes is up to you, and items may be equal.", `from concurrent.futures import ProcessPoolExecutor

def stubborn_map(f, items):
    with ProcessPoolExecutor(2) as pool:
        return list(pool.map(f, items))`, `import os
def work(x):
    if x < 0:
        os._exit(3)
    return x * 10
if __name__ == "__main__":
    assert stubborn_map(work, [1, 2]) == [10, 20]
    assert stubborn_map(work, [1, -1, 2, 2]) == [10, "crashed", 20, 20]
    assert stubborn_map(work, [-1, 5, -2]) == ["crashed", 50, "crashed"]
    assert stubborn_map(work, []) == []`, `from concurrent.futures import ProcessPoolExecutor
from concurrent.futures.process import BrokenProcessPool

def stubborn_map(f, items):
    items, results = list(items), {}
    with ProcessPoolExecutor(2) as pool:             # first all together
        jobs = [pool.submit(f, x) for x in items] if items else []
        for i, future in enumerate(jobs):
            try:
                results[i] = future.result()
            except BrokenProcessPool:
                pass                                  # guilty, or only nearby
    pool = None
    for i, x in enumerate(items):                    # then the rest one at a time
        if i in results:
            continue
        pool = pool or ProcessPoolExecutor(1)
        try:
            results[i] = pool.submit(f, x).result()
        except BrokenProcessPool:
            results[i], pool = "crashed", None
    if pool:
        pool.shutdown()
    return [results[i] for i in range(len(items))]`, {"local":"starts processes"}],
  ["c", "Parcels", "Write a generator `parcels(items, size)` that cuts any iterable into lists of `size` elements, the last one may be shorter, and reads no more than needed. Then write `best_size(jobs, workers, per_worker=10)`: a chunk size so that each worker gets about `per_worker` parcels, rounded up, and at least 1. A size below 1 is a `ValueError`, raised already when `parcels` is called.", `def parcels(items, size):
    yield list(items)

def best_size(jobs, workers, per_worker=10):
    return 1`, `import itertools
assert list(parcels(range(7), 3)) == [[0, 1, 2], [3, 4, 5], [6]]
assert list(parcels([], 3)) == []
endless = itertools.count()
p = parcels(endless, 4)
assert next(p) == [0, 1, 2, 3] and next(endless) == 4, "it reads too much"
try:
    parcels([1], 0)
except ValueError:
    pass
else:
    raise AssertionError("size 0 must be refused at once")
assert best_size(1_000_000, 8) == 12_500
assert best_size(1001, 10) == 11, "rounded up"
assert best_size(5, 8) == 1 and best_size(0, 8) == 1`, `from itertools import islice

def parcels(items, size):
    if size < 1:
        raise ValueError("size must be at least 1")
    def cut(it):
        while part := list(islice(it, size)):
            yield part
    return cut(iter(items))

def best_size(jobs, workers, per_worker=10):
    return max(1, -(-jobs // (workers * per_worker)))`],
],
/* == end process-pools == */
};
