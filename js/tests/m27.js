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
/* == parallel-frameworks == */
'parallel-frameworks': [
  ["m", "20 percent of a program cannot be divided. What is the largest gain that any number of cores can bring?", ["20 times","5 times","80 times","There is no limit"], 1, "Amdahl’s law: 1 / 0.2 = 5. So first make the part smaller that cannot be divided."],
  ["m", "What does `delayed(f)(x)` of joblib return?", ["The result of `f(x)`","A running process","A note: function, arguments and keyword arguments","A Future"], 2, "`Parallel` takes these notes and carries them out."],
  ["m", "What can joblib send to its workers that a ProcessPoolExecutor cannot?", ["Lambdas and functions defined in a notebook","Open files","Database connections","Running threads"], 0, "It uses cloudpickle, which packs the code itself and not only its name."],
  ["m", "What does `n_jobs=-2` mean in joblib?", ["Two workers with low priority","No parallel work","Two threads for each core","All cores but one"], 3, "`-1` is all cores. One free core keeps the computer usable."],
  ["m", "What is `joblib.Memory` good for?", ["It limits the memory of the workers","It stores results of function calls on disk, so they survive a new start","It shares variables between workers","It measures the use of memory"], 1, "After a crash the finished calls are read from disk."],
  ["m", "`@memory.cache` stands above `train`, and `train` calls `clean`. You change `clean`. What happens?", ["The cache is cleared by itself","An error is raised","The old results are still used","Only new arguments raise an error"], 2, "Only the source of `train` itself is checked. Clear the cache or pass a version as an argument."],
  ["m", "A worker of joblib gets a large NumPy array and writes into it: `ValueError: assignment destination is read-only`. Why?", ["joblib has put the array into a common file and opened it read-only","NumPy arrays cannot be changed in processes","The array has been deleted","The worker has no rights on the disk"], 0, "So all workers share one copy. Make a copy if you must change it."],
  ["m", "What has happened after `total = add(load(1), load(2))` with Dask’s `delayed` functions?", ["Both files are loaded","The sum is calculated in the background","One of two loads is running","Nothing but a graph of the calls has been built"], 3, "Only `compute()` starts the work."],
  ["m", "What is the most frequent mistake with Dask in notebooks?", ["Too few partitions","Calling `compute()` in a loop, so that the common beginning runs again each time","Forgetting the import","Using lambdas"], 1, "Collect the goals and call `dask.compute(*goals)` once."],
  ["m", "What does a Dask dataframe consist of?", ["One large pandas table on disk","A list of Python rows","Many pandas tables, the partitions","A table in a database"], 2, "Each partition is small enough for the memory of a worker."],
  ["m", "Which operation on a partitioned table is expensive?", ["A join of two large tables that are not sorted by the key","A filter on one column","A sum of one column","Counting rows"], 0, "Rows with the same key lie in different partitions and have to travel. This is a shuffle."],
  ["m", "What is `scheduler=\"synchronous\"` for in Dask?", ["For the highest speed","For clusters","For asyncio","For debugging: everything runs in one thread, in order"], 3, "Breakpoints and tracebacks work as in a normal program."],
  ["m", "What does `train.remote(\"north\")` return in Ray?", ["The result","A reference to a result that will come","A Dask graph","True or False"], 1, "The task starts at once. `ray.get(ref)` waits for the result."],
  ["m", "What is an actor in Ray?", ["A function with several return values","The machine that plans the work","An object with state that lives in a worker process","A task with high priority"], 2, "Such as a loaded model. Its method calls are carried out one after the other."],
  ["m", "8 processes run on 8 cores, and each calls NumPy with 8 BLAS threads. What helps?", ["`OMP_NUM_THREADS=1` before the start, or fewer processes","More processes","A larger chunk size","`n_jobs=64`"], 0, "64 threads for 8 cores disturb each other. Divide at one level only."],
  ["m", "Data of 50 GB in Parquet files, one query, a computer with 32 GB. What do you try first?", ["A Spark cluster","Ray with ten machines","pandas with `read_parquet` for everything","Polars or DuckDB on this one machine"], 3, "They read only the needed columns and can work through the data in pieces."],
  ["m", "Work of 33 core hours has to be done once tonight. What is usually the simplest way?", ["Build a cluster with 8 machines","Rent one machine with 64 cores for an hour and use a process pool","Rewrite everything in C","Use asyncio"], 1, "The code stays as it is. No network, no distributed logs."],
  ["m", "What does a Dask cluster do when a worker is lost?", ["It stops with an error in every case","It ignores the missing results","It calculates the lost results again, since the graph knows how","It asks the user"], 2, "So tasks should be repeatable and have no side effects."],
  ["m", "Where do the results of Ray tasks lie?", ["In the object store, a shared memory on each machine","In the main program","In a database","In a file for each task"], 0, "Workers on the same machine can read NumPy arrays from it without a copy."],
  ["m", "What should you measure before you choose a framework?", ["The number of stars on GitHub","The size of the source code","The version of Python","The time of one job, the number of jobs and the size of the data"], 3, "With three numbers you can say how many core hours you need and whether one machine is enough."],
  ["o", `def gain(p, n):
    return 1 / ((1 - p) + p / n)
print(round(gain(0.5, 2), 2), round(gain(0.5, 1_000_000), 2))`, ["2.0 1000000.0","1.33 2.0","1.5 500000.0","1.33 1000000.0"], 1, "If half of the work cannot be divided, twice as quick is the limit."],
  ["o", `jobs, seconds = 7200, 10
print(jobs * seconds / 3600, jobs * seconds / 3600 / 8)`, ["72.0 9.0","2.0 0.25","20.0 2.5","20.0 160.0"], 2, "20 core hours. With 8 cores that is two and a half hours, plus some transport."],
  ["o", `def delayed(f):
    return lambda *a, **k: (f, a, k)
notes = [delayed(pow)(x, 2) for x in (3, 4)]
print(len(notes), [f(*a, **k) for f, a, k in notes])`, ["2 [9, 16]","2 [8, 16]","0 []","2 [3, 4]"], 0, "This is all that joblib’s `delayed` does: it notes down a call."],
  ["o", `calls = []
def load():
    calls.append("load")
    return 5
goals = [lambda: load() + 1, lambda: load() + 2]
print([g() for g in goals], len(calls))`, ["[6, 7] 1","[5, 5] 2","[6, 7] 0","[6, 7] 2"], 3, "Each goal begins from the start, as with `compute()` in a loop. A common graph would load once."],
  ["o", `parts = [[3, 1], [2, 2, 2], [4]]
means = [sum(p) / len(p) for p in parts]
pairs = [(sum(p), len(p)) for p in parts]
print(round(sum(means) / 3, 2), round(sum(s for s, _ in pairs) / sum(n for _, n in pairs), 2))`, ["2.33 2.33","2.67 2.33","2.33 2.67","2.67 2.67"], 1, "The average of averages is wrong if the parts have different sizes. Send sum and count."],
  ["o", `from graphlib import TopologicalSorter
plan = {"clean": {"load"}, "train": {"clean"}, "report": {"train", "load"}}
print(*TopologicalSorter(plan).static_order())`, ["clean train report load","report train clean load","load clean train report","load train clean report"], 2, "A task may only run when all those before it are done. Here there is only one order."],
  ["o", `from joblib import Parallel, delayed
print(Parallel(n_jobs=2)(delayed(lambda x: x * 2)(i) for i in range(3)))`, ["[0, 2, 4]","PicklingError","[0, 1, 2]","the order is random"], 0, "loky sends lambdas with cloudpickle. The results keep the order of the input.", {"lib":"joblib"}],
  ["o", `import tempfile
from joblib import Memory
calls = []
memory = Memory(tempfile.mkdtemp(), verbose=0)
@memory.cache
def f(x):
    calls.append(x)
    return x + 1
print(f(1), f(1), f(2), calls)`, ["2 2 3 [1, 1, 2]","2 2 3 []","2 3 3 [1, 2]","2 2 3 [1, 2]"], 3, "The second call with 1 reads the result from disk. The body does not run.", {"lib":"joblib"}],
  ["o", `import dask
seen = []
@dask.delayed
def load(x):
    seen.append(x)
    return x
a = load(7)
print(len(seen), a.compute(scheduler="synchronous"), len(seen))`, ["1 7 1","0 7 1","0 7 0","1 7 2"], 1, "The call only builds a node. The work happens at `compute()`.", {"lib":"Dask"}],
  ["o", `import dask
seen = []
@dask.delayed
def load(x):
    seen.append(x)
    return x
@dask.delayed
def add(a, b):
    return a + b
d = load(5)
print(add(d, d).compute(scheduler="synchronous"), seen)`, ["10 [5, 5]","5 [5]","10 [5]","10 []"], 2, "The node is used twice but stands in the graph only once.", {"lib":"Dask"}],
  ["o", `import dask.bag as db
bag = db.from_sequence(range(6), npartitions=3)
total = bag.filter(lambda x: x % 2).map(lambda x: x * 10).sum()
print(bag.npartitions, total.compute(scheduler="synchronous"))`, ["3 90","6 90","3 150","1 60"], 0, "1, 3 and 5 remain. Each partition adds up its part, then the partial sums are added.", {"lib":"Dask"}],
  ["o", `from concurrent.futures import Future
ref = Future()
print(ref.done(), end=" ")
ref.set_result(42)
print(ref.done(), ref.result())`, ["True True 42","False False 42","False True None","False True 42"], 3, "A reference in Ray works like this: it exists at once, the value comes later."],
  ["t", "When do you choose joblib instead of ProcessPoolExecutor?", "When I work on one machine and near to science or machine learning: it sends lambdas and functions from notebooks, chooses the size of the parcels by itself, shares large NumPy arrays through memory mapping, and has a cache on disk, so that a second run goes on where the first one stopped. scikit-learn uses it, so it is often installed. In a web service or a library without scientific packages I stay with the standard library, since it needs no dependency and works with asyncio."],
  ["t", "Explain Amdahl’s law and what follows from it in practice.", "The gain is 1 / ((1 - p) + p / n), with p the share that can be divided and n the number of cores. With 95 percent the limit is 20, however many cores I buy; 64 cores already give 15. So first I make the serial part smaller: reading, putting together, writing. Then I check whether the algorithm is good. And I measure with 1, 2, 4 and 8 workers; the curve shows early where the end is. Transport between workers makes it even worse than the formula."],
  ["t", "What is the difference between the graphs of Dask and the tasks of Ray?", "Dask builds a graph first and carries it out at `compute()`. It knows the whole plan, so it can combine steps, calculate common nodes once and free memory early. That fits tables and arrays in partitions. Ray starts each task at the moment of the call, and the graph grows while the program runs. This fits programs in which the next step depends on a result, such as a search for good parameters. Ray also has actors with state and handles GPUs, which Dask does less naturally."],
  ["t", "Somebody wants a Spark or Dask cluster for 100 GB of data. What do you ask?", "What is the question to the data, and how often? In which format does it lie? 100 GB of CSV may be 20 GB in Parquet, and a query often needs only a few columns. DuckDB or Polars can do this on one machine in minutes. Then I ask about growth, about large joins, and about who will run the cluster. If the data grows to many terabytes, or a platform is already there, a cluster is right. Otherwise a larger machine is cheaper and simpler."],
  ["t", "What is a shuffle, and how do you avoid it?", "For a join, a sort or a groupby with many keys, rows with the same key must come together in one worker. As they lie in different partitions, nearly all data travels over the network and through the disk. I avoid it by filtering rows and columns first, by joining with a small table that is sent to every worker, by storing the data already divided by the key, and by reducing early to partial sums. The dashboard shows it: much red means transport."],
  ["t", "Why can more processes make a NumPy program slower?", "NumPy uses BLAS libraries for matrix operations, and these start threads by themselves, one per core. If I start 8 processes on 8 cores, there are 64 threads. They take turns, and their data pushes that of the others out of the caches. Memory traffic can also be the limit: all cores wait for the same memory. I limit the inner threads with OMP_NUM_THREADS=1, or use one process and let BLAS divide the work, and I measure both."],
  ["t", "How do you design a run of 30 hours so that a crash is not a disaster?", "I cut the work into jobs with a clear key, make each job repeatable, and store each result at once under its key: in a file, a table, or with joblib’s Memory. At the start the program looks which keys are missing. Files are written under a temporary name and renamed when they are complete. Failed jobs go into a list with their error and do not stop the others. I log the progress and the time left, and test the restart on purpose by killing the program."],
  ["t", "What does a cluster cost besides the price of the machines?", "Transport over the network, which makes small tasks useless. The same environment on every machine, usually with containers. Failures that must be handled, so tasks have to be repeatable. Harder debugging, since logs and tracebacks lie in many places. Rights and access to the data from every machine. Time to start, and money when nobody switches it off. And knowledge in the team. So I use it only when one large machine is not enough."],
  ["t", "How do you parallelise a calculation on many partitions so that the result is right, for example an average or a median?", "The operation must be possible in two steps: a partial result per partition, then putting them together. For the average each partition returns sum and count, never its own average. Counts, sums, minimum and maximum are simple. A median cannot be put together from medians; one needs a sort, which is a shuffle, or an approximate method such as t-digest. The putting together should not depend on the order, because partitions are ready in any order."],
  ["t", "50 million documents, 20 ms each. How do you plan it?", "50 million times 0.02 seconds is one million seconds, 278 core hours. With 64 cores that is about 4.3 hours, if reading the documents is quick enough. If it is a single run, I take one large machine for a night. I first profile one document, since a factor of two saves half the money. Then a sample of ten thousand with 1, 4 and 16 workers. Results are written in parts, so that a restart goes on. If it has to be ready within ten minutes every day, then a cluster is worth it."],
  ["c", "A small Dask", "Write `class Node`: `Node(f, *args)` notes down a call; arguments may be other nodes. `node.compute()` calculates it, each node at most once per `compute()`, even if it is used several times. A second `compute()` begins again. Write also `compute(*nodes)`, which returns a list and calculates common nodes only once.", `class Node:
    def __init__(self, f, *args):
        self.value = f(*args)
    def compute(self):
        return self.value

def compute(*nodes):
    return [n.compute() for n in nodes]`, `calls = []
def load(x):
    calls.append(x)
    return x
def add(a, b): return a + b
n = Node(load, 5)
total = Node(add, n, Node(add, n, 1))
assert calls == [], "nothing may run before compute()"
assert total.compute() == 11 and calls == [5], calls
assert total.compute() == 11 and calls == [5, 5], "a second compute begins again"
calls.clear()
assert compute(Node(add, n, 1), Node(add, n, 2), n) == [6, 7, 5] and calls == [5]
empty = Node(load, None)
calls.clear()
assert compute(empty, empty) == [None, None] and calls == [None], "None is a result, too"
chain = Node(load, 0)
for _ in range(100):
    chain = Node(add, chain, chain)
assert chain.compute() == 0, "a chain of doubled nodes must be quick"`, `class Node:
    def __init__(self, f, *args):
        self.f, self.args = f, args
    def _run(self, done):
        if self not in done:
            done[self] = self.f(*[a._run(done) if isinstance(a, Node) else a for a in self.args])
        return done[self]
    def compute(self):
        return self._run({})

def compute(*nodes):
    done = {}
    return [n._run(done) for n in nodes]`],
  ["c", "Go on after a crash", "Write a decorator factory `remember(folder)`. The result of a call is stored in a file in `folder` (use pickle), and a later call with equal arguments, also from a new program, reads it. Positional and keyword arguments and the name of the function belong to the key. An exception is not stored. A broken file, left by a crash, counts as missing. Write files so that a crash cannot leave half a result under the final name.", `def remember(folder):
    def deco(f):
        return f
    return deco`, `import os, tempfile
folder = tempfile.mkdtemp()
calls = []
def make():
    @remember(folder)
    def f(x, *, k=1):
        calls.append((x, k))
        if x == "bad": raise ValueError(x)
        return None if x == "none" else [x, k]
    return f
f = make()
assert f("a") == ["a", 1] and f("a") == ["a", 1] and calls == [("a", 1)], calls
g = make()                                        # like a new start of the program
assert g("a") == ["a", 1] and len(calls) == 1, "read it from disk"
assert g("a", k=2) == ["a", 2] and len(calls) == 2
assert f("none") is None and f("none") is None and len(calls) == 3, "None is a result, too"
for _ in range(2):
    try: f("bad")
    except ValueError: pass
assert len(calls) == 5, "errors are not stored"
@remember(folder)
def other(x): return "other"
assert other("a") == "other", "the function name belongs to the key"
for name in os.listdir(folder):
    open(os.path.join(folder, name), "wb").close()     # broken files
assert f("a") == ["a", 1] and len(calls) == 6
assert f.__name__ == "f"`, `import functools
import hashlib
import os
import pickle

def remember(folder):
    def deco(f):
        @functools.wraps(f)
        def inner(*args, **kwargs):
            key = pickle.dumps((f.__qualname__, args, sorted(kwargs.items())))
            path = os.path.join(folder, hashlib.sha256(key).hexdigest())
            try:
                with open(path, "rb") as file:
                    return pickle.load(file)
            except (OSError, EOFError, pickle.UnpicklingError):
                pass
            value = f(*args, **kwargs)
            temporary = f"{path}.{os.getpid()}.tmp"
            with open(temporary, "wb") as file:
                pickle.dump(value, file)
            os.replace(temporary, path)              # all or nothing
            return value
        return inner
    return deco`],
  ["c", "Average over partitions", "Write `reduce_parts(parts, first, combine)`: `first(part)` gives a partial result for each partition, then partial results are combined in pairs like in a tree: neighbours first, level by level, until one is left. An empty input raises a `ValueError`. Then write `mean_and_max(parts)` with it, which returns `(mean, maximum)` over all numbers; empty partitions are allowed, but if there are no numbers at all, raise a `ValueError`.", `def reduce_parts(parts, first, combine):
    return [first(p) for p in parts]

def mean_and_max(parts):
    means = [sum(p) / len(p) for p in parts]
    return sum(means) / len(means), max(map(max, parts))`, `seen = []
def both(a, b):
    seen.append((a, b))
    return a + b
assert reduce_parts(["a", "b", "c", "d", "e"], str.upper, both) == "ABCDE"
assert seen == [("A", "B"), ("C", "D"), ("AB", "CD"), ("ABCD", "E")], seen
assert reduce_parts([[1, 2]], sum, both) == 3
assert mean_and_max([[3, 1], [2, 2, 2], [4]]) == (14 / 6, 4)
assert mean_and_max([[], [-5], []]) == (-5.0, -5)
for wrong in ([], [[], []]):
    try:
        mean_and_max(wrong)
    except ValueError:
        pass
    else:
        raise AssertionError("ValueError expected")`, `def reduce_parts(parts, first, combine):
    level = [first(p) for p in parts]
    if not level:
        raise ValueError("no partitions")
    while len(level) > 1:
        pairs = [level[i:i + 2] for i in range(0, len(level), 2)]
        level = [combine(*p) if len(p) == 2 else p[0] for p in pairs]
    return level[0]

def mean_and_max(parts):
    nothing = float("-inf")
    total, count, largest = reduce_parts(
        parts,
        lambda p: (sum(p), len(p), max(p, default=nothing)),
        lambda a, b: (a[0] + b[0], a[1] + b[1], max(a[2], b[2])))
    if not count:
        raise ValueError("no numbers")
    return total / count, largest`],
],
/* == end parallel-frameworks == */
/* == shared-memory == */
'shared-memory': [
  ["m", "A table of 800 MB is passed as an argument to eight pool jobs. What is expensive?", ["The creation of the Futures","Pickling, moving and rebuilding the table for each job","The search for the function name","The GIL of the main program"], 1, "Each worker gets its own copy. Shared memory or a file avoids that."],
  ["m", "What can lie in a `SharedMemory` block?", ["Any Python objects","Only strings","Only bytes, for example C numbers one after the other","Everything that can be pickled, as objects"], 2, "Objects contain addresses and reference counts, which make sense only in one process. Pickled bytes would fit, but then they are bytes."],
  ["m", "What do you send to a worker so that it can use the block?", ["The name of the block, and shape and type of the data","The `buf` of the block","The address of the first byte","The whole block with pickle"], 0, "With the name the worker attaches to the same memory. Nothing is copied."],
  ["m", "Why should you not take the number of your values from `shm.size`?", ["`size` counts in bits","`size` changes while the program runs","`size` exists only on Windows","The block may be rounded up to whole pages"], 3, "Send the length along and cut the buffer: `shm.buf[:n * 8]`."],
  ["m", "What is the difference between `close()` and `unlink()`?", ["None, both free the memory","`close()`: this process lets go. `unlink()`: the block itself is to disappear","`close()` is for readers, `unlink()` for writers","`unlink()` is called by every worker"], 1, "`close()` in each process, `unlink()` once by the owner."],
  ["m", "A program on Linux creates a block and is killed with SIGKILL, together with its helper processes. What happens to the block?", ["It disappears with the program","It is written to disk","It stays in `/dev/shm` and uses memory until somebody removes it","The next program gets it by chance"], 2, "Normally the resource tracker cleans up. If it is killed too, the block stays."],
  ["m", "On Windows a worker cannot find the block, although the name is right. What is the likely reason?", ["The creator had already closed it, and nobody else had it open","Names must begin with a slash","`unlink()` was not called","Windows has no shared memory"], 0, "There the block disappears with its last user. So keep it open until all workers are done."],
  ["m", "`shm.close()` raises `BufferError: cannot close exported pointers exist`. What do you do?", ["Call `close()` again","Call `unlink()` first","Ignore it, the memory is free","Release all views of `shm.buf` first"], 3, "A `memoryview` or a slice still looks at the block. Use `with` or `release()`."],
  ["m", "`a` is a NumPy array on a block. Which line can other processes see?", ["`a = a + 1`","`a[:] = a + 1`","`b = a + 1`","`a = np.add(a, 1)`"], 1, "The others bind a name to a new private array. Only assigning into the array or in-place operators write into the block."],
  ["m", "Is writing to shared memory protected?", ["Yes, by the GIL","Yes, `buf` has a lock","No, you need own regions or a `multiprocessing.Lock`","Only for numbers of 8 bytes"], 2, "Each process has its own GIL. They really write at the same time."],
  ["m", "Which plan needs no lock?", ["Each worker writes only into its own region, and nobody reads it until the worker is done","All workers add to one sum","One writes and all read at the same time","Each worker reads and writes the first cell"], 0, "Clear regions are the usual design of fast programs."],
  ["m", "What is `track=False` (3.13) for?", ["It switches off the lock","It makes the block faster","It hides the block from other users","A separate program that only visits a block does not remove it at its end"], 3, "Otherwise the resource tracker of this program would take care of it, and take it away from the owner."],
  ["m", "What does a `Manager` do?", ["It shares memory between processes","It keeps objects in an extra process, and all others use them through proxies","It starts and stops workers","It copies a dict to all processes after each change"], 1, "Each access is a message and an answer. Comfortable, but slow."],
  ["m", "`d = manager.dict(a=[1])`, then `d[\"a\"].append(2)`. Why is there no effect?", ["Managed dicts are read-only","`append` needs a lock","`d[\"a\"]` gives a copy of the list, and only the copy is changed","The change arrives later"], 2, "Assign the list again, or put a `manager.list()` inside."],
  ["m", "Two processes execute `d[\"n\"] += 1` on a managed dict many times. What is true?", ["Counts can be lost, since reading and writing are two messages","It is safe, because the manager has one GIL","It raises a RuntimeError","Each process has its own counter"], 0, "Take a `manager.Lock()` around the line, or let the main program add up."],
  ["m", "A loop reads a managed list a million times. How do you make it quicker?", ["With more workers","With `list.sort()`","With a larger manager","Fetch it once as a normal list, `local = shared[:]`, and work on that"], 3, "One large message instead of a million small ones."],
  ["m", "A large `.npy` file is only read by all workers. What is the simplest good way?", ["A `Manager().list()`","`np.load(path, mmap_mode=\"r\")` in each worker","Send the array as an argument","One worker reads it to the others"], 1, "The system loads each page once and shows it to all. No name and no `unlink` are needed."],
  ["m", "A video program moves pictures of 6 MB between processes. What travels through the queue in a good design?", ["The picture, compressed","The path of a temporary file for each picture","The number of the place in a shared ring","A lock for each picture"], 2, "The data stays in the block. Who has the number may use the place."],
  ["m", "Why may a NumPy array on a block not live longer than its `SharedMemory` object?", ["When the object is collected, the block is closed, and the next access can crash the process","NumPy would copy it","The array would change its type","`unlink` would be called twice"], 0, "Keep both together in one object, or return a copy."],
  ["m", "What is the special quality of `multiprocessing.Array(\"d\", 10)` compared with SharedMemory?", ["It can grow","It can hold strings of any length","It is visible to programs of other languages by its name","It brings a lock along and knows its element type"], 3, "Good for a few numbers. It is given to the children when they are started."],
  ["o", `from multiprocessing.shared_memory import SharedMemory
shm = SharedMemory(create=True, size=8)
shm.buf[0] = 65
print(bytes(shm.buf[:2]))
shm.close(); shm.unlink()`, ["b'65'","b'AA'","b'A\\x00'","b'A'"], 2, "A new block is filled with zeros. 65 is the letter A.", {"local":"needs shared memory of the system"}],
  ["o", `from multiprocessing.shared_memory import SharedMemory
a = SharedMemory(create=True, size=8)
b = SharedMemory(name=a.name)
b.buf[1] = 7
print(a.buf[1], a.buf is b.buf)
b.close(); a.close(); a.unlink()`, ["7 False","0 False","7 True","FileNotFoundError"], 0, "Two objects, two views, one memory.", {"local":"needs shared memory of the system"}],
  ["o", `from multiprocessing.shared_memory import SharedMemory
shm = SharedMemory(create=True, size=16)
view = shm.buf[:8]
try:
    shm.close()
    print("closed")
except BufferError:
    print("still in use")
view.release()
shm.close(); shm.unlink()`, ["closed","still in use","nothing is printed","FileNotFoundError"], 1, "A slice of a memoryview is a view of its own.", {"local":"needs shared memory of the system"}],
  ["o", `from multiprocessing.shared_memory import SharedMemory
shm = SharedMemory(create=True, size=16)
with shm.buf[:16].cast("d") as v:
    v[1] = 2.5
    print(len(v), v.tolist())
shm.close(); shm.unlink()`, ["16 [0.0, 2.5]","2 [2.5, 0.0]","8 [0, 2]","2 [0.0, 2.5]"], 3, "16 bytes are two C doubles of 8 bytes.", {"local":"needs shared memory of the system"}],
  ["o", `from multiprocessing.shared_memory import SharedMemory
shm = SharedMemory(create=True, size=8)
name = shm.name
shm.close(); shm.unlink()
try:
    SharedMemory(name=name)
except FileNotFoundError:
    print("gone")`, ["nothing is printed","PermissionError","gone","a new empty block"], 2, "Without `create=True` the block has to exist already.", {"local":"needs shared memory of the system"}],
  ["o", `from multiprocessing.shared_memory import ShareableList
s = ShareableList(["ab", 1, None])
s[1] = 5
print(list(s), hasattr(s, "append"))
s.shm.close(); s.shm.unlink()`, ["['ab', 5, None] False","['ab', 1, None] False","['ab', 5, None] True","['ab', 5] False"], 0, "A ShareableList has a fixed length. It holds only simple values such as numbers, str, bytes, bool and None.", {"local":"needs shared memory of the system"}],
  ["o", `import multiprocessing as mp
if __name__ == "__main__":
    with mp.Manager() as m:
        d = m.dict(a=[1])
        d["a"].append(2)
        x = d["a"]
        x.append(3)
        d["a"] = x
        print(d["a"])`, ["[1, 2, 3]","[1, 3]","[1]","[1, 2]"], 1, "The 2 went into a copy that was thrown away. The 3 was assigned back.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp
if __name__ == "__main__":
    with mp.Manager() as m:
        d = m.dict(a=m.list([1]))
        d["a"].append(2)
        print(list(d["a"]), isinstance(d, dict))`, ["[1] False","[1, 2] True","[1] True","[1, 2] False"], 3, "The inner proxy sends `append` to the manager. A proxy is no dict, it only behaves like one.", {"local":"starts processes"}],
  ["o", `import multiprocessing as mp
from multiprocessing.shared_memory import SharedMemory
def work(name, i):
    shm = SharedMemory(name=name)
    shm.buf[i] = i * 10
    shm.close()
if __name__ == "__main__":
    shm = SharedMemory(create=True, size=4)
    ps = [mp.Process(target=work, args=(shm.name, i)) for i in (1, 3)]
    for p in ps: p.start()
    for p in ps: p.join()
    print(list(shm.buf[:4]))
    shm.close(); shm.unlink()`, ["[0, 0, 0, 0]","[10, 0, 30, 0]","[0, 10, 0, 30]","the result is not defined"], 2, "Each child writes its own cell of the same memory, so the order does not matter.", {"local":"starts processes"}],
  ["o", `from multiprocessing.shared_memory import SharedMemory
shm = SharedMemory(create=True, size=4)
try:
    shm.buf[0] = 300
except ValueError:
    print("too large", shm.buf[0])
shm.close(); shm.unlink()`, ["too large 0","too large 44","nothing is printed","too large 255"], 0, "`buf` holds single bytes from 0 to 255. For larger numbers use `cast`.", {"local":"needs shared memory of the system"}],
  ["o", `import multiprocessing as mp
def work(a):
    with a.get_lock():
        a[0] += 1.5
if __name__ == "__main__":
    a = mp.Array("d", 2)
    ps = [mp.Process(target=work, args=(a,)) for _ in range(2)]
    for p in ps: p.start()
    for p in ps: p.join()
    print(a[:], len(a))`, ["[1.5, 0.0] 2","[0.0, 0.0] 2","[3.0] 1","[3.0, 0.0] 2"], 3, "The array lies in shared memory, and the lock covers reading and writing.", {"local":"starts processes"}],
  ["o", `buf = memoryview(bytearray(24))
v = buf.cast("d")
part = v[1:3]
part[0] = 9.0
print(v.tolist(), len(buf))`, ["[9.0, 0.0, 0.0] 24","[0.0, 9.0, 0.0] 24","[0.0, 0.0, 0.0] 24","[0.0, 9.0, 0.0] 3"], 1, "Slices of a memoryview look at the same memory. This is how regions of a block work, too."],
  ["t", "How do you give a large NumPy array to eight processes?", "First I ask whether a file is enough: `np.load(path, mmap_mode=\"r\")` in each worker shares the pages without extra work. If the data is made in memory or is written by many, I create a `SharedMemory` block, build an array on `shm.buf`, copy the data in once, and send name, shape and dtype. Each worker attaches, works on its own region, drops its array and closes. The owner calls `unlink()` once in a `finally`."],
  ["t", "Why can you not simply share a Python list between processes?", "A list holds addresses of objects, and these addresses are valid only in one process. Each object also has a reference count and a type pointer, and the interpreter changes the count all the time. Two interpreters with two GILs would do this at the same moment and damage it. So only flat bytes can be shared. For real objects there is the Manager, which keeps them in one process and lets the others send messages."],
  ["t", "Describe the life of a shared memory block and typical mistakes.", "The owner creates it, sends the name, the workers attach, everybody closes, and the owner unlinks once. Mistakes: no `unlink`, then on Linux the block stays in /dev/shm until the tracker cleans up. Closing too early, then on Windows the block is gone before the worker comes. Closing while a view still exists, that is a BufferError. An array that lives longer than the block, that can crash the process. A `try`/`finally` around the whole use avoids most of it."],
  ["t", "What is the resource tracker, and what has changed in 3.13?", "On Linux and macOS it is a helper process that writes down shared memory blocks and named semaphores. When the program ends and something is left, it removes it and warns about leaked objects. Processes started by multiprocessing share one tracker. A separate program that only attached had its own tracker, which removed the block of the owner at its end. Since 3.13 such a visitor passes `track=False`. On Windows the system itself counts the users."],
  ["t", "How do you keep several processes from damaging shared data?", "By a plan without conflicts: each process writes only its own region, and the main program reads after all are done. Or a place changes hands through a queue: only who holds its number may touch it. If several must change the same cell, I use a `multiprocessing.Lock` around reading, calculating and writing. The lock is given to the pool through the initializer. The GIL does not help, since each process has its own."],
  ["t", "When is a Manager a good choice and when not?", "It is good for small mixed state that changes seldom: which jobs are done, a common configuration, a list of errors. It works with a pool, since proxies can be pickled, and even over the network. It is bad for large data and for loops, because each access is a message to another process, perhaps a thousand times slower than a normal dict. There are also traps: inner lists are copies, and `+=` is not atomic. Often return values of the workers are simpler."],
  ["t", "What does a ring of shared places look like, and why is it quick?", "At the start one block is created with, say, 16 places of equal size. Two queues hold numbers of places: free and ready. The producer takes a free number, writes the picture into this place, and puts the number into ready. The consumer takes it, works in the place, and puts it back into free. Only a small number travels, the picture is never copied, no block is created during the run, and an empty free queue slows down the producer by itself."],
  ["t", "What is memory mapping, and how does it compare with SharedMemory?", "The system shows a file as if it were memory and loads a page only when somebody touches it. Several processes that map the same file use the same pages. For data that is only read this is ideal: there is a file already, no name has to be sent, nobody must unlink, and data larger than the memory works, too. SharedMemory is better when the data has no file, when results are written by many processes, or when the disk should not be involved."],
  ["t", "A worker changes `arr = arr / arr.max()` on a shared array, and nothing arrives. Explain and repair.", "The right side creates a new private array, and `arr = …` binds the local name to it. The shared block was only read. To write into the block one needs `arr[:] = arr / arr.max()` or `arr /= arr.max()`, or a function with `out=arr`. In-place division needs a float array, on integers it is a TypeError. In review I look for every plain assignment to the name of a shared array, since there is no error message, only old values in the other process."],
  ["t", "Would threads be better than shared memory for calculations on one large array?", "Often yes. NumPy releases the GIL in many long operations, so a ThreadPoolExecutor with one slice per thread already uses several cores, without names, copies and unlink. In the free-threaded build this also works for pure Python code. Processes with shared memory are better if the work is mostly Python code in the normal build, if a library is not safe for threads, or if a crash must not take the whole program with it. I would measure threads first."],
  ["c", "A block that cleans up after itself", "Write a context manager `shared(size)` that creates a block of at least `size` bytes and gives the `SharedMemory` object. At the end of the `with`, also after an exception, the block is closed and removed. Write also `visit(name)`, which attaches to a block and only closes it at the end. Neither hides exceptions.", `from contextlib import contextmanager
from multiprocessing.shared_memory import SharedMemory

@contextmanager
def shared(size):
    yield SharedMemory(create=True, size=size)

@contextmanager
def visit(name):
    yield SharedMemory(name=name)`, `def exists(name):
    try:
        SharedMemory(name=name).close()
        return True
    except FileNotFoundError:
        return False
with shared(10) as shm:
    name = shm.name
    shm.buf[3] = 9
    with visit(name) as other:
        assert other.buf[3] == 9
        other.buf[4] = 8
    assert shm.buf[4] == 8 and exists(name), "a visitor must not remove the block"
    assert other.buf is None, "the visitor must close"
assert not exists(name), "the block is still there"
try:
    with shared(4) as shm:
        name = shm.name
        raise KeyError("x")
except KeyError:
    pass
else:
    raise AssertionError("the exception was hidden")
assert not exists(name), "also after an exception"`, `from contextlib import contextmanager
from multiprocessing.shared_memory import SharedMemory

@contextmanager
def shared(size):
    shm = SharedMemory(create=True, size=size)
    try:
        yield shm
    finally:
        shm.close()
        shm.unlink()

@contextmanager
def visit(name):
    shm = SharedMemory(name=name)
    try:
        yield shm
    finally:
        shm.close()`, {"local":"needs shared memory of the system"}],
  ["c", "Doubles in a block", "Write `class Doubles` around any writable buffer: `Doubles(buf, n)`. It behaves like an array of `n` floats that lie at the beginning of the buffer: `len(a)`, `a[i]` and `a[i] = x` (negative indices too), iteration, and `a.region(start, stop)` returns a new `Doubles` that writes into the same memory. If the buffer is too small, raise a `ValueError`. `a.release()` lets go of the buffer.", `class Doubles:
    def __init__(self, buf, n):
        self.data = [0.0] * n
    def __len__(self):
        return len(self.data)`, `raw = bytearray(50)                     # like a block that is larger than needed
a = Doubles(raw, 4)
assert len(a) == 4 and list(a) == [0.0] * 4
a[0] = 1.5; a[-1] = 4
assert list(a) == [1.5, 0.0, 0.0, 4.0]
b = a.region(1, 3)
assert len(b) == 2
b[0] = 7
assert a[1] == 7.0, "a region must use the same memory"
import struct
assert struct.unpack_from("4d", raw) == (1.5, 7.0, 0.0, 4.0)
try:
    a[4]
except IndexError:
    pass
else:
    raise AssertionError("index out of range")
try:
    Doubles(bytearray(15), 2)
except ValueError:
    pass
else:
    raise AssertionError("buffer too small")
b.release(); a.release()
raw.append(1)                           # only possible when nobody looks at it any more`, `class Doubles:
    def __init__(self, buf, n):
        if len(memoryview(buf).cast("B")) < n * 8:
            raise ValueError("buffer too small")
        with memoryview(buf).cast("B") as whole, whole[:n * 8] as part:
            self._v = part.cast("d")
    @classmethod
    def _of(cls, view):
        self = cls.__new__(cls)
        self._v = view
        return self
    def __len__(self):
        return len(self._v)
    def __getitem__(self, i):
        return self._v[i]
    def __setitem__(self, i, x):
        self._v[i] = x
    def __iter__(self):
        return iter(self._v)
    def region(self, start, stop):
        return self._of(self._v[start:stop])
    def release(self):
        self._v.release()`],
  ["c", "Fill it together", "Write `fill(f, n, workers=2)`: returns the list `[f(0), …, f(n-1)]` as floats. The values are calculated by `workers` processes that write directly into one shared block of doubles, each only into its own region. No results go through a queue or a pool. For `n == 0` return an empty list. The block must be removed at the end.", `def fill(f, n, workers=2):
    return [float(f(i)) for i in range(n)]`, `import os
from multiprocessing import shared_memory as _sm, active_children
def half(i): return i / 2
def pid(i): return os.getpid()
if __name__ == "__main__":
    made, real = [], _sm.SharedMemory.__init__
    def spy(self, *a, **k):
        real(self, *a, **k); made.append(self.name)
    _sm.SharedMemory.__init__ = spy
    assert fill(half, 7, 3) == [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]
    assert made, "use a SharedMemory block"
    pids = fill(pid, 6, 2)
    assert os.getpid() not in pids and len(set(pids)) == 2, "two children, one region each"
    assert fill(half, 0) == [] and fill(half, 1, 4) == [0.0]
    assert active_children() == []
    for name in set(made):
        try:
            _sm.SharedMemory(name=name)
        except FileNotFoundError:
            continue
        raise AssertionError("the block is still there")`, `import multiprocessing as mp
from multiprocessing.shared_memory import SharedMemory

def _part(f, name, start, stop):
    shm = SharedMemory(name=name)
    try:
        with shm.buf[start * 8:stop * 8].cast("d") as region:
            for i in range(start, stop):
                region[i - start] = f(i)
    finally:
        shm.close()

def fill(f, n, workers=2):
    if n == 0:
        return []
    workers = min(workers, n)
    cuts = [n * k // workers for k in range(workers + 1)]
    shm = SharedMemory(create=True, size=n * 8)
    try:
        team = [mp.Process(target=_part, args=(f, shm.name, a, b)) for a, b in zip(cuts, cuts[1:])]
        for p in team:
            p.start()
        for p in team:
            p.join()
        with shm.buf[:n * 8].cast("d") as values:
            return values.tolist()
    finally:
        shm.close()
        shm.unlink()`, {"local":"starts processes"}],
],
/* == end shared-memory == */
/* == subinterpreters == */
'subinterpreters': [
  ["m", "What does a subinterpreter have of its own?", ["A process number and open files","Modules, their global variables and, since 3.12, a GIL","Only its own stack","Its own working directory"], 1, "What belongs to the operating system is common to the whole process."],
  ["m", "Since which version can subinterpreters execute Python in parallel?", ["3.8, with `concurrent.interpreters`","3.10","3.12, when each got its own GIL (PEP 684)","Never, the GIL belongs to the process"], 2, "The module for normal users, `concurrent.interpreters`, came in 3.14 (PEP 734)."],
  ["m", "In which thread does `interp.call(f)` run?", ["In the thread that calls it, which waits","In a new thread","In the main thread","In a new process"], 0, "An interpreter is a place, not a worker. For parallel work use `call_in_thread` or the pool."],
  ["m", "What is an `InterpreterPoolExecutor`?", ["A pool of processes with a quick start","A pool of threads that share one interpreter","A pool for asyncio tasks","A pool of threads, each with an interpreter of its own"], 3, "It has the same interface as the other executors, so you can simply exchange the class."],
  ["m", "Why may two interpreters not share a normal list, although the memory is the same?", ["The addresses are different","Both would change its reference count under different GILs at the same time","Lists are always stored on disk","The operating system forbids it"], 1, "Counts would be lost, and objects would be freed too early. So a copy is made."],
  ["m", "How does a dict reach another interpreter?", ["By its address","It cannot be sent","As a copy, by pickle","As a proxy"], 2, "Simple values such as int and str take a quicker way, but they are not common objects either."],
  ["m", "What do both interpreters really see in common?", ["The bytes behind a `memoryview`","A dict given to `call`","All global variables","The modules in `sys.modules`"], 0, "And the queue from `create_queue()`. For the bytes you must take care of regions yourself."],
  ["m", "`interp.call(f)` fails with a ValueError inside. What do you have to catch?", ["`ValueError`","`RuntimeError`","Nothing, it returns None","`interpreters.ExecutionFailed`"], 3, "The original exception object stays over there. `e.excinfo` describes it."],
  ["m", "And what does `future.result()` of an InterpreterPoolExecutor raise in this case?", ["`ExecutionFailed`","`ValueError`, with `ExecutionFailed` as its cause","`BrokenExecutor`","`CancelledError`"], 1, "The worker pickles the exception and sends it back."],
  ["m", "An import works in the main interpreter and raises an ImportError in a subinterpreter. Why?", ["`sys.path` is always empty there","The GIL is locked","The C extension keeps static data and does not declare support for subinterpreters","Imports are forbidden there"], 2, "Test each library before you decide for interpreters. Pure Python modules always work."],
  ["m", "A C extension crashes in a subinterpreter. What happens to the others?", ["The whole process ends","Only this interpreter ends","The pool starts a new interpreter","The main program gets an ExecutionFailed"], 0, "It is one process. If jobs may crash, processes are the right choice."],
  ["m", "Is a subinterpreter a safe place for code from strangers?", ["Yes, it cannot see any of your objects","Yes, since 3.14","Only with `daemon=True`","No, it is the same process and the same memory"], 3, "The documentation warns of this use. For separation you need at least a process with few rights."],
  ["m", "`os.chdir(\"/tmp\")` is executed in a subinterpreter. What is the effect?", ["None in the main program","The working directory changes for the whole process","A RuntimeError","Only new interpreters are affected"], 1, "The working directory belongs to the operating system’s process."],
  ["m", "What is the main advantage over a process pool?", ["Lists are shared without a copy","Every library works","Quicker start, less memory, and bytes can be shared directly","Jobs can be ended from outside"], 2, "The speed of the calculation itself is the same."],
  ["m", "Your main file defines `class Price`. A function returns a `Price` from the subinterpreter, and you get a `NotShareableError`. What helps?", ["Move the class into a module that both sides import","Make the class a dataclass","Use `call_in_thread`","Give the class `__slots__`"], 0, "In the other interpreter the main file has an artificial name, which your side cannot find."],
  ["m", "What is missing in the queue from `interpreters.create_queue()`?", ["`put` with a timeout","`maxsize`","`qsize`","`task_done`, `join` and `shutdown`"], 3, "End a helper with a special value such as None."],
  ["m", "What is an actor in this context?", ["A thread that shares all objects","An interpreter with its own state that talks to others only by messages","A class with a lock","The main interpreter"], 1, "No common state means no races on it. What remains is the order of the messages."],
  ["m", "Which of these raises a `NotShareableError` as an argument of `interp.call`?", ["A dict of lists","A tuple of strings","A `threading.Lock`","A bytes object"], 2, "It can neither be handed over directly nor be pickled."],
  ["m", "How does the free-threaded build differ in its idea?", ["Threads share all objects there and need locks, interpreters share almost nothing","It starts more processes","It works only with subinterpreters","It copies all objects between threads"], 0, "Two answers to the same question. Both exist side by side."],
  ["m", "Four jobs wait for a web server most of the time. Which pool is right?", ["InterpreterPoolExecutor, since it is the newest","ProcessPoolExecutor","None, it cannot be done in parallel","ThreadPoolExecutor or asyncio"], 3, "While waiting, a thread releases the GIL. More interpreters would only cost memory."],
  ["o", `from concurrent import interpreters
n = 0
def count():
    global n
    n += 1
    return n
if __name__ == "__main__":
    i = interpreters.create()
    i.call(count)
    print(i.call(count), n)
    i.close()`, ["2 2","2 0","1 0","1 1"], 1, "The state stays in the subinterpreter between the calls. The main program has its own `n`.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `from concurrent import interpreters
def change(items):
    items.append(3)
    return items
if __name__ == "__main__":
    items = [1]
    i = interpreters.create()
    print(i.call(change, items), items)
    i.close()`, ["[1, 3] [1, 3]","[1] [1]","[1, 3] [1]","NotShareableError"], 2, "A copy goes there, a copy comes back.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `from concurrent import interpreters
data = bytearray(3)
i = interpreters.create()
i.prepare_main(buf=memoryview(data))
i.exec("buf[1] = 5")
print(list(data))
i.close()`, ["[0, 5, 0]","[0, 0, 0]","[5, 0, 0]","BufferError"], 0, "The bytes behind a memoryview are really common.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `from concurrent import interpreters
i = interpreters.create()
i.prepare_main(a=1, b="x")
i.exec("a += 2")
i.exec("print(b * a)")
i.close()`, ["x","NameError","xx","xxx"], 3, "`prepare_main` sets globals in `__main__` over there, and they stay from one `exec` to the next.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `from concurrent import interpreters
def f():
    return 1 / 0
if __name__ == "__main__":
    i = interpreters.create()
    try:
        i.call(f)
    except ZeroDivisionError:
        print("A")
    except interpreters.ExecutionFailed as e:
        print("B", e.excinfo.type.__name__)
    i.close()`, ["A","B ExecutionFailed","B ZeroDivisionError","ZeroDivisionError: division by zero"], 2, "The exception does not cross the border itself. Only a description does.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `from concurrent.futures import InterpreterPoolExecutor
def f(x):
    return 10 // x
if __name__ == "__main__":
    with InterpreterPoolExecutor(1) as pool:
        try:
            pool.submit(f, 0).result()
        except ZeroDivisionError as e:
            print("caught", type(e.__cause__).__name__)`, ["caught ExecutionFailed","caught NoneType","caught ZeroDivisionError","nothing is printed"], 0, "The pool gives you the original type, unlike `interp.call`.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `from concurrent import interpreters
print([interpreters.is_shareable(x) for x in (1, "a", (1, "a"), [1], None)])`, ["[True, True, True, True, True]","[True, True, True, False, True]","[True, True, False, False, True]","[True, True, True, False, False]"], 1, "False does not mean impossible. A list is sent with pickle.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `import json
from concurrent import interpreters
i = interpreters.create()
i.exec("import json; json.mark = 1")
print(hasattr(json, "mark"))
i.close()`, ["True","ImportError","AttributeError","False"], 3, "Each interpreter loads its own copy of a module.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `import os
from concurrent.futures import InterpreterPoolExecutor
def where():
    return os.getpid()
if __name__ == "__main__":
    with InterpreterPoolExecutor(2) as pool:
        print(pool.submit(where).result() == os.getpid())`, ["True","False","None","NotShareableError"], 0, "All interpreters live in one process.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `from concurrent import interpreters
i = interpreters.create()
i.close()
try:
    i.exec("print(1)")
except interpreters.InterpreterError as e:
    print(type(e).__name__)`, ["1","ExecutionFailed","InterpreterNotFoundError","nothing is printed"], 2, "It is a subclass of InterpreterError.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `import queue
from concurrent import interpreters
q = interpreters.create_queue(maxsize=1)
q.put([1])
try:
    q.put([2], timeout=0.01)
except queue.Full:
    print("full", q.get())`, ["full [2]","[1]","it waits for ever","full [1]"], 3, "`QueueFull` is a subclass of `queue.Full`. The first entry is still there.", {"py":"3.14","local":"starts other interpreters"}],
  ["o", `import threading
from concurrent import interpreters
def f(lock):
    return "ok"
if __name__ == "__main__":
    i = interpreters.create()
    try:
        print(i.call(f, threading.Lock()))
    except TypeError as e:
        print(type(e).__name__)
    i.close()`, ["ok","NotShareableError","PicklingError","TypeError"], 1, "`NotShareableError` is a subclass of TypeError. A lock cannot be pickled.", {"py":"3.14","local":"starts other interpreters"}],
  ["t", "What is a subinterpreter, and what is it good for?", "It is a second Python interpreter in the same process, with its own modules, globals, builtins and, since 3.12, its own GIL. If several threads each go into an interpreter of their own, they execute Python in parallel. That is good for calculations in pure Python, with a quicker start and less memory than processes. It is also good for helpers with a state of their own that talk by messages. In 3.14 it came into the standard library with `concurrent.interpreters` and `InterpreterPoolExecutor`."],
  ["t", "Compare the three executors.", "All have the same interface. ThreadPoolExecutor: one interpreter, common objects, no parallel Python in the normal build, right for waiting. InterpreterPoolExecutor: one process, an interpreter per thread, parallel, objects are copied, C libraries must allow it, a crash hits everything. ProcessPoolExecutor: separate processes, parallel, objects are pickled, every library works, a dead worker is reported and can be ended from outside. Start and memory grow from the first to the last."],
  ["t", "Why are objects copied between interpreters although they live in the same memory?", "Each use of an object changes its reference count, and this is only safe while one GIL protects it. Two interpreters have two GILs, so two threads could change the count at once, and the object would be freed too early or never. Type objects and modules also differ on both sides. Therefore each object belongs to exactly one interpreter. Simple immutable values are copied by a quick way, others with pickle, and only raw bytes and the special queue are common."],
  ["t", "How do errors come back from a subinterpreter?", "With `interp.call` and `exec` an `ExecutionFailed` is raised. It contains the original traceback as text, and `excinfo` with the name of the type and the message, but not the exception object. So `except ValueError` does not catch it. The InterpreterPoolExecutor is more comfortable: its worker pickles the exception, and `result()` raises the original type with ExecutionFailed as its cause. With `call_in_thread` nobody gets the error, it is only printed."],
  ["t", "Which libraries work in subinterpreters, and how do you find out?", "Pure Python modules and the usual C modules of the standard library work. A C extension has to keep its data per interpreter and to declare this; otherwise the import raises an ImportError that it does not support loading in subinterpreters. Large packages such as NumPy needed a long time for this. I test it with `interp.exec(\"import name\")` for each dependency, in the versions that we really use, and put this test into CI. Libraries that start daemon threads fail as well."],
  ["t", "How would you move an existing ProcessPoolExecutor to interpreters?", "First check that all libraries can be imported in a subinterpreter. Then exchange the class and run the tests. Functions already stand at module level, and data can be pickled, so little changes. I look for things that belong to the process: working directory, environment, signals, `max_tasks_per_child`, killing workers. Classes from the main file go into a module. Then I measure start, memory and time. The process pool stays as a setting, so that we can go back."],
  ["t", "What is the actor model, and how do you build it with interpreters?", "An actor has a state that only it can touch, a mailbox, and a loop that handles one message after the other. With interpreters: create one, create two queues, and start `call_in_thread(serve, questions, answers)`. The function keeps its state in local variables and ends at a None. No lock is needed, since nothing is common. The messages are copied, so they should be small. Dangers: a full or empty queue on which both wait, and errors in the loop that nobody sees."],
  ["t", "Is it possible to share large data between interpreters without copying?", "Yes, as raw bytes. I put a `bytearray` or another object with a buffer into a `memoryview` and give it to the other interpreter with `prepare_main` or as an argument. Both see the same memory, without a system block with a name as with processes. With `cast(\"d\")` the bytes become numbers. There is no protection: each interpreter writes only its own region, or a queue says whose turn it is. Lists and dicts cannot be shared like this."],
  ["t", "When would you still choose processes?", "When a library does not load in subinterpreters. When jobs may crash, use much memory or run for ever: a process can be killed and limited, an interpreter cannot. When the code should be separated for reasons of safety. When the Python version is older than 3.14. And when the work may later be spread over several machines, since the step from processes is smaller. The slower start hardly counts if a pool lives as long as the program."],
  ["t", "An interviewer asks: “Free threading or subinterpreters, which one will win?” What do you answer?", "They solve different problems. Free threading lets normal threads run in parallel on common objects; this is comfortable for large common data, but needs locks and libraries built for it. Subinterpreters share nothing, so there are no races on objects, but data has to be copied or be bytes. I expect both to stay. In practice the libraries decide: I look at which of them support which way, measure, and keep the code behind the executor interface, so that a change is cheap."],
  ["c", "A safe call", "Write `call_apart(f, *args)`. It runs `f(*args)` in a fresh interpreter and returns a pair `(\"ok\", result)`, or `(\"error\", name)` with the name of the exception type if `f` raises. If an argument cannot be sent, let the `NotShareableError` through. In every case the interpreter must be closed at the end.", `def call_apart(f, *args):
    try:
        return "ok", f(*args)
    except Exception as e:
        return "error", type(e).__name__`, `import threading
from concurrent import interpreters
n = 0
def add(a, b):
    global n
    n += 1
    return a + b + n
def bad(): raise LookupError("x")
if __name__ == "__main__":
    before = len(interpreters.list_all())
    assert call_apart(add, 1, 2) == ("ok", 4)
    assert call_apart(add, 1, 2) == ("ok", 4), "a fresh interpreter each time"
    assert n == 0, "it must not run in the main interpreter"
    assert call_apart(bad) == ("error", "LookupError")
    try:
        call_apart(add, threading.Lock(), 1)
    except interpreters.NotShareableError:
        pass
    else:
        raise AssertionError("NotShareableError expected")
    assert len(interpreters.list_all()) == before, "interpreters are left"`, `from concurrent import interpreters

def call_apart(f, *args):
    interp = interpreters.create()
    try:
        return "ok", interp.call(f, *args)
    except interpreters.ExecutionFailed as e:
        return "error", e.excinfo.type.__name__
    finally:
        interp.close()`, {"local":"starts other interpreters"}],
  ["c", "An actor that counts", "Write `class Counter`. It runs in an interpreter of its own, with a thread and two queues. `c.add(word)` sends a word and does not wait for an answer. `c.get(word)` returns how often the word has been added. `c.close()` ends the loop, waits for the thread and closes the interpreter; a second `close()` does nothing. The counts must be kept in the other interpreter.", `class Counter:
    def __init__(self):
        self.seen = {}
    def add(self, word):
        self.seen[word] = self.seen.get(word, 0) + 1
    def get(self, word):
        return self.seen.get(word, 0)
    def close(self):
        pass`, `from concurrent import interpreters as _ip
import threading as _th
if __name__ == "__main__":
    before, threads = len(_ip.list_all()), _th.active_count()
    c, d = Counter(), Counter()
    assert len(_ip.list_all()) == before + 2, "each counter has its own interpreter"
    for w in "to be or not to be to".split():
        c.add(w)
    d.add("be")
    assert [c.get(w) for w in ("to", "be", "or", "lamp")] == [3, 2, 1, 0]
    assert d.get("be") == 1 and d.get("to") == 0
    c.close(); c.close(); d.close()
    assert len(_ip.list_all()) == before and _th.active_count() == threads`, `from concurrent import interpreters

def _serve(questions, answers):
    seen = {}
    while (message := questions.get()) is not None:
        kind, word = message
        if kind == "add":
            seen[word] = seen.get(word, 0) + 1
        else:
            answers.put(seen.get(word, 0))

class Counter:
    def __init__(self):
        self._q, self._a = interpreters.create_queue(), interpreters.create_queue()
        self._interp = interpreters.create()
        self._thread = self._interp.call_in_thread(_serve, self._q, self._a)
    def add(self, word):
        self._q.put(("add", word))
    def get(self, word):
        self._q.put(("get", word))
        return self._a.get(timeout=10)
    def close(self):
        if self._interp is None:
            return
        self._q.put(None)
        self._thread.join()
        self._interp.close()
        self._interp = None`, {"local":"starts other interpreters"}],
  ["c", "Choose the pool", "Write `best_pool(modules)`. It returns the class `InterpreterPoolExecutor` if every module name in the list can be imported in one fresh subinterpreter, otherwise `ProcessPoolExecutor`. A module that does not exist at all in the main program is a mistake of the caller: raise `ModuleNotFoundError`, without importing anything into the main program. Close the interpreter.", `from concurrent.futures import InterpreterPoolExecutor, ProcessPoolExecutor

def best_pool(modules):
    return InterpreterPoolExecutor`, `import os, sys, tempfile
from concurrent import interpreters
from concurrent.futures import InterpreterPoolExecutor, ProcessPoolExecutor
folder = tempfile.mkdtemp()
with open(os.path.join(folder, "only_main_xyz.py"), "w") as f:      # refuses to load elsewhere, like an old C extension
    f.write("from concurrent import interpreters as i\\nif i.get_current() != i.get_main(): raise ImportError('does not support loading in subinterpreters')\\n")
sys.path.insert(0, folder)
os.environ["PYTHONPATH"] = folder
if __name__ == "__main__":
    before = len(interpreters.list_all())
    assert best_pool(["json", "decimal"]) is InterpreterPoolExecutor
    assert best_pool([]) is InterpreterPoolExecutor
    assert best_pool(["json", "only_main_xyz"]) is ProcessPoolExecutor
    assert "only_main_xyz" not in sys.modules, "nothing may be imported here"
    try:
        best_pool(["no_such_module_xyz"])
    except ModuleNotFoundError:
        pass
    else:
        raise AssertionError("ModuleNotFoundError expected")
    assert len(interpreters.list_all()) == before, "close the interpreter"`, `import sys
from concurrent import interpreters
from concurrent.futures import InterpreterPoolExecutor, ProcessPoolExecutor
from importlib.util import find_spec

def best_pool(modules):
    for name in modules:
        if find_spec(name) is None:
            raise ModuleNotFoundError(f"No module named {name!r}")
    interp = interpreters.create()
    try:
        interp.exec(f"import sys; sys.path[:] = {sys.path!r}")
        for name in modules:
            interp.exec(f"import {name}")
        return InterpreterPoolExecutor
    except interpreters.ExecutionFailed:
        return ProcessPoolExecutor
    finally:
        interp.close()`, {"local":"starts other interpreters"}],
],
/* == end subinterpreters == */
};
