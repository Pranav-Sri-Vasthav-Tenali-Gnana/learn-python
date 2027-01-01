export default {
/* == gil-deep == */
'gil-deep': [
  ["m", "What does the GIL guarantee?", ["Thread-safe user code","Only one thread executes Python bytecode at a time per interpreter","No race conditions","Parallel CPU execution"], 1, "It protects interpreter internals."],
  ["m", "Why does CPython have a GIL?", ["Historical accident only","For security","For async","To make reference counting and interpreter internals safe and cheap, and C extensions simple"], 3, "Single-threaded speed and simplicity."],
  ["m", "Threads speed up which workloads in standard CPython?", ["I/O-bound work and C code that releases the GIL","Pure-Python CPU loops","All workloads","None"], 0, "While one thread waits, another may run, and so the waiting overlaps."],
  ["m", "Default switch interval (sys.getswitchinterval())?", ["1 ms","100 ms","5 ms","1 s"], 2, "sys.getswitchinterval() returns 0.005, and sys.setswitchinterval() changes it."],
  ["m", "Which releases the GIL?", ["A tight for loop","List comprehensions","Dict lookups","Blocking socket reads, time.sleep, many NumPy operations"], 3, "I/O and GIL-aware C extensions."],
  ["m", "Since Python 3.10 a test with `counter += 1` in four threads shows no lost updates any more. What follows from this?", ["+= is atomic by the language definition","Nothing you may rely on: the switch points are an implementation detail, and `counter += f()` still loses updates","Locks are no longer needed for counters","The GIL is never released in loops"], 1, "Switches come at loop jumps and function starts. That may change, and a free-threaded build has no such points."],
  ["m", "How do you get CPU parallelism for Python code?", ["More threads","asyncio","Multiple processes, native extensions releasing the GIL, or free-threaded builds","Bigger switch interval"], 2, "ProcessPoolExecutor is the usual answer."],
  ["m", "What did PEP 684 (3.12) introduce?", ["A per-interpreter GIL for sub-interpreters","No-GIL build","asyncio TaskGroup","JIT"], 0, "Isolated interpreters in one process."],
  ["m", "What did PEP 703 (3.13) introduce?", ["Removal of the GIL for everyone","An optional free-threaded CPython build","Green threads","Async generators"], 1, "A second build next to the normal one: python3.13t, supported officially since 3.14."],
  ["m", "How can you check at runtime whether the GIL is enabled (3.13+)?", ["sys.gil","threading.gil()","os.gil","sys._is_gil_enabled()"], 3, "Private API in 3.13."],
  ["m", "Free-threaded CPython uses which technique for refcounts?", ["Biased reference counting plus immortal objects","Global lock","No refcounts","Tracing GC only"], 0, "Owner thread uses non-atomic ops."],
  ["m", "At which places does a running thread look whether another one wants the GIL (3.10+)?", ["After each bytecode","Only when it ends","At the jump back of a loop and when a function starts","At each access to a global variable"], 2, "Between these places whole stretches of bytecode run without a switch."],
  ["m", "Does the free-threaded build make your races go away?", ["Yes","Only for lists","Only for asyncio","No: shared mutable state still needs synchronisation"], 3, "Two threads now really run at the same moment, so unprotected data fails more often."],
  ["m", "A CPU-bound job runs on 4 threads with one core pinned at 100%. Likely cause?", ["Disk","The GIL serialising bytecode","Network","GC"], 1, "Only the holder of the GIL runs, so all threads together use about one core."],
  ["m", "Which tool can show threads waiting on the GIL?", ["pip","black","py-spy (with --gil)","mypy"], 2, "It samples the process from outside; with --gil it shows only threads that hold the GIL."],
  ["m", "Do Jython and IronPython have a GIL?", ["No","Yes","Only Jython","Only IronPython"], 0, "They use the memory management of the JVM and of .NET. PyPy, however, has a GIL."],
  ["m", "Why can mixing CPU-heavy and latency-sensitive threads hurt latency?", ["Memory","CPU threads hold the GIL; I/O threads wait to reacquire it (convoy effect)","Disk","They cannot mix"], 1, "Separate them into processes."],
  ["m", "An asyncio service calculates for 200 ms in one coroutine. What do the other tasks do?", ["They run on other cores","They get a turn after 5 ms","They are cancelled","They all wait for 200 ms, because there is only one thread"], 3, "asyncio does not avoid the GIL, it has a single thread. Move the calculation into a process."],
  ["m", "NumPy matrix multiplication in threads can run in parallel because…", ["It releases the GIL inside optimised C/BLAS code","NumPy is pure Python","The GIL is disabled","Threads are processes"], 0, "Native code without Python objects."],
  ["m", "Best summary of the GIL for an interview?", ["Python cannot do threads","GIL makes Python safe","Real OS threads, but bytecode runs one at a time per interpreter; use processes/native code for CPU, threads/asyncio for I/O","GIL is removed in 3.12"], 2, "Workload-dependent answer."],
  ["o", `import sys
print(sys.getswitchinterval())`, ["0.001","5","0.1","0.005"], 3, "Default switch interval."],
  ["o", `import dis
def inc():
    global n
    n += 1
ops = [i.opname for i in dis.get_instructions(inc) if i.opname.endswith("_GLOBAL") or i.opname == "BINARY_OP"]
print(ops)`, ["['INPLACE_ADD']","['LOAD_GLOBAL', 'BINARY_OP', 'STORE_GLOBAL']","['LOAD_GLOBAL', 'STORE_GLOBAL']","[]"], 1, "Load, add and store are separate steps."],
  ["o", `import threading
lock = threading.Lock()
count = 0
def add(n):
    global count
    for _ in range(n):
        with lock:
            count += 1
add(1000)
print(count, lock.locked())`, ["1000 True","0 False","1000 False","RuntimeError"], 2, "with releases the lock."],
  ["o", `import sys
print(getattr(sys, "_is_gil_enabled", lambda: True)())`, ["True","False","None","AttributeError"], 0, "Standard builds have the GIL."],
  ["o", `import time
def cpu(n): return sum(map(abs, range(n)))
t = time.perf_counter()
r = [cpu(100_000) for _ in range(3)]
print(len(r), r[0])`, ["3 5000050000","3 4999950000","1 4999950000","3 0"], 1, "range(100_000) ends at 99,999, so the sum is 99,999 · 100,000 / 2."],
  ["o", `import threading
rl = threading.RLock()
def outer():
    with rl:
        return inner()
def inner():
    with rl:
        return "reentrant ok"
print(outer())`, ["deadlock","RuntimeError","None","reentrant ok"], 3, "RLock can be re-acquired by the same thread."],
  ["o", `import threading
l = threading.Lock()
l.acquire()
print(l.acquire(blocking=False), l.acquire(timeout=0.01))
l.release()`, ["False False","True True","True False","RuntimeError"], 0, "A plain Lock is not re-entrant."],
  ["o", `def thread():
    global n
    old = n
    yield
    n = old + 1
n = 0
a, b = thread(), thread()
next(a); next(b)
next(a, None); next(b, None)
print(n)`, ["2","0","1","StopIteration"], 2, "Both read 0 before one of them writes. This is the lost update, played with generators."],
  ["o", `import sysconfig
print(bool(sysconfig.get_config_var("Py_GIL_DISABLED")))`, ["True","None","KeyError","False"], 3, "In a normal build the variable is 0 or missing. It is 1 only in the free-threaded build."],
  ["o", `import queue
q = queue.Queue()
for i in range(3): q.put(i)
out = []
while not q.empty(): out.append(q.get())
print(out, q.qsize())`, ["[2, 1, 0] 0","[0, 1, 2] 0","[0, 1, 2] 3","Empty"], 1, "First in, first out; get() empties the queue, so qsize() is 0."],
  ["o", `import threading
e = threading.Event()
print(e.is_set(), e.wait(0.01))
e.set()
print(e.is_set(), e.wait(0.01))`, ["False True\nTrue True","True True\nTrue True","False False\nTrue True","RuntimeError"], 2, "Event flag semantics."],
  ["o", `def chunks(n, workers):
    size = -(-n // workers)
    return [(i, min(i + size, n)) for i in range(0, n, size)]
print(chunks(10, 4))`, ["[(0, 3), (3, 6), (6, 9), (9, 10)]","[(0, 2), (2, 4), (4, 6), (6, 10)]","[(0, 10)]","[(0, 3), (3, 6), (6, 10)]"], 0, "Ceil-divided chunks for a process pool."],
  ["t", "Explain the GIL precisely and its consequences for threads.", "The Global Interpreter Lock is a mutex in CPython that a thread must hold to execute Python bytecode or touch most interpreter state, so only one thread runs Python code at a time per interpreter. Threads are real OS threads; they release the GIL when blocking on I/O, when sleeping, when C extensions explicitly release it, and periodically (every 5 ms) so others can run. Consequences: I/O-bound programs benefit from threads (waits overlap); CPU-bound pure-Python code does not get faster with threads (and may slow down due to contention); C extensions like NumPy can run in parallel while they hold no Python objects. The GIL does not make compound operations thread-safe."],
  ["t", "Why does the GIL not make your code thread-safe?", "The GIL protects the interpreter: a list or dict does not break when two threads use it. Your own rules span several steps. `if key not in d: d[key] = compute()` looks and then acts, and `n += f()` reads, calls and writes; between these steps another thread may run. Since 3.10 a plain `n += 1` happens to contain no switch point, but that is an implementation detail and does not hold in free-threaded builds. Invariants over several objects, such as a transfer between accounts, are never protected. Use a lock around what belongs together, pass data through queues, share only immutable data, or give each thread its own."],
  ["t", "How would you speed up a CPU-bound Python pipeline on an 8-core machine?", "First profile to find the hot spot and see if an algorithmic or data-structure change removes the cost. Then vectorise with NumPy/pandas/Polars if the work is numeric (C loops that release the GIL). For custom logic use a ProcessPoolExecutor sized to the number of physical cores, splitting input into chunks large enough to amortise process start-up and pickling, sending small inputs (file paths, ids) rather than large objects, and combining results at the end. Alternatives: Cython/Rust extensions with nogil sections, Numba for numeric loops, PyPy for long-running pure-Python code, or the free-threaded build if dependencies support it."],
  ["t", "What changed with sub-interpreters (3.12) and free threading (3.13, 3.14)?", "PEP 684 (3.12) gave each sub-interpreter its own GIL, so several interpreters in one process run Python in parallel with isolated objects; since 3.14 they can be used from Python through concurrent.interpreters and InterpreterPoolExecutor. PEP 703 (3.13) added a separate build without a GIL, with biased reference counting, immortal objects, locks inside the built-in containers and mimalloc. It was experimental in 3.13 and is officially supported since 3.14 (PEP 779). Extensions must declare support, or the GIL is switched on again. A single thread is somewhat slower there, about 40 % in 3.13 and mostly below 10 % since 3.14."],
  ["t", "Compare threads, processes and asyncio for different workloads.", "Threads: good for blocking I/O with sync libraries and moderate concurrency, shared memory (needs locks), limited by the GIL for CPU work. Processes: true CPU parallelism and fault isolation, but higher memory, start-up cost and pickling overhead. asyncio: a single thread handling thousands of concurrent I/O operations with explicit await points; requires async libraries and suffers badly from any blocking call. Rule of thumb: CPU-bound → processes or native code; many network connections with async libraries → asyncio; a few dozen blocking calls → a thread pool; mixed → asyncio with run_in_executor for blocking or CPU tasks."],
  ["t", "Why does reference counting make removing the GIL hard?", "Every object’s reference count is modified constantly (assignments, function calls, container operations). Without the GIL, concurrent updates would need atomic instructions or locks on every increment and decrement, which are much slower and cause cache-line contention between cores, hurting single-threaded performance. The ecosystem of C extensions also assumes the GIL protects their internal state. PEP 703 addresses this with biased reference counting (cheap local updates for the owning thread), immortal objects for shared constants, deferred reference counting for some objects, and per-object locks for containers, plus an extension opt-in mechanism."],
  ["t", "How would you diagnose a GIL bottleneck in production?", "Symptoms: CPU usage stuck around 100% of one core despite many threads, latency spikes under CPU load, throughput not improving with more threads. Tools: `py-spy top/dump/record` to see what threads are executing (and `--gil` to show GIL holders), CPU profiles, and metrics comparing per-process CPU vs number of workers. Fixes depend on the hot spot: move CPU work to processes or native code, reduce Python-level work per request, or scale with more processes (gunicorn workers) instead of threads."],
  ["t", "What is the convoy effect with the GIL?", "When a CPU-bound thread and an I/O-bound thread share the GIL, the I/O thread wakes up (data arrived) but must wait to reacquire the GIL, which the CPU thread holds until the switch interval expires; after a short burst the I/O thread blocks again and the cycle repeats. Latency for I/O operations increases dramatically. The new GIL (3.2+) reduced but did not eliminate this. Mitigate by isolating CPU-heavy work in separate processes or native code that releases the GIL."],
  ["t", "Is list.append thread-safe? How should you answer?", "In current CPython, `list.append` executes as a single C function call while holding the GIL (and under a per-object lock in free-threaded builds), so concurrent appends will not corrupt the list. But this is an implementation detail, and real code usually combines operations (check length then append, append then read), which are not atomic together. The senior answer: do not rely on it for correctness; use queue.Queue for producer/consumer, collections.deque for thread-safe appends/pops at the ends (documented), or explicit locks for compound operations."],
  ["t", "Why does multiprocessing require pickling, and what are the implications?", "Separate processes have separate memory, so arguments, results and the function to call must be serialised and sent over pipes. Python uses pickle: functions are pickled by reference (module and qualified name), so lambdas and nested functions cannot be sent; large objects cost time and memory to copy; unpicklable objects (locks, sockets, open files, generators) fail. Implications: use top-level functions, send small inputs (paths, ids, offsets) and have workers load data themselves, batch work with chunksize, use shared memory (`multiprocessing.shared_memory`, NumPy memmap) for large arrays, and guard entry points with `if __name__ == \"__main__\"` under spawn."],
  ["c", "Thread-safe counter", "Write class `SafeCounter` with `increment(n=1)`, `value` property and `snapshot_and_reset()` (returns the value and sets it to 0 atomically), protected by a `threading.Lock`. It must expose the lock as `_lock` (a Lock instance).", `class SafeCounter:
    def __init__(self):
        self.count = 0
    def increment(self, n=1):
        self.count += n`, `import threading
c = SafeCounter()
for _ in range(100): c.increment()
c.increment(5)
assert c.value == 105
assert c.snapshot_and_reset() == 105 and c.value == 0
assert isinstance(c._lock, type(threading.Lock())) and not c._lock.locked()`, `import threading

class SafeCounter:
    def __init__(self):
        self._lock = threading.Lock()
        self._value = 0
    def increment(self, n=1):
        with self._lock:
            self._value += n
    @property
    def value(self):
        with self._lock:
            return self._value
    def snapshot_and_reset(self):
        with self._lock:
            v, self._value = self._value, 0
            return v`],
  ["c", "Chunk work for a process pool", "Write `split_work(items, workers, min_chunk=1)` returning a list of lists that partition `items` (preserving order) into at most `workers` chunks of nearly equal size (sizes differ by at most 1), never creating chunks smaller than `min_chunk` unless there are fewer items than that. Empty input returns [].", `def split_work(items, workers, min_chunk=1):
    return [items]`, `assert split_work(list(range(10)), 3) == [[0, 1, 2, 3], [4, 5, 6], [7, 8, 9]]
assert split_work(list(range(4)), 8) == [[0], [1], [2], [3]]
assert split_work(list(range(10)), 4, min_chunk=4) == [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9]]
assert split_work([], 4) == []
assert split_work([1, 2], 4, min_chunk=5) == [[1, 2]]`, `def split_work(items, workers, min_chunk=1):
    n = len(items)
    if n == 0:
        return []
    k = max(1, min(workers, n // min_chunk if n >= min_chunk else 1))
    base, extra = divmod(n, k)
    out, start = [], 0
    for i in range(k):
        size = base + (1 if i < extra else 0)
        out.append(items[start:start + size])
        start += size
    return out`],
  ["c", "Workload planner", "Write `plan(tasks, cores)` where each task is a dict with `kind` (\"io\" or \"cpu\") and `name`. Return a dict `{\"threads\": [...names of io tasks], \"processes\": [...names of cpu tasks], \"pool_size\": {\"threads\": min(32, 4 * cores, number of io tasks), \"processes\": min(cores, number of cpu tasks)}}`. Unknown kinds raise ValueError.", `def plan(tasks, cores):
    return {"threads": [t["name"] for t in tasks], "processes": [], "pool_size": {}}`, `tasks = [{"kind": "io", "name": "fetch"}, {"kind": "cpu", "name": "resize"}, {"kind": "io", "name": "db"}]
assert plan(tasks, 8) == {"threads": ["fetch", "db"], "processes": ["resize"], "pool_size": {"threads": 2, "processes": 1}}
many = [{"kind": "io", "name": str(i)} for i in range(100)]
assert plan(many, 4)["pool_size"]["threads"] == 16
try:
    plan([{"kind": "gpu", "name": "x"}], 4); raise AssertionError
except ValueError:
    pass`, `def plan(tasks, cores):
    io, cpu = [], []
    for t in tasks:
        if t["kind"] == "io":
            io.append(t["name"])
        elif t["kind"] == "cpu":
            cpu.append(t["name"])
        else:
            raise ValueError("unknown kind " + t["kind"])
    return {"threads": io, "processes": cpu,
            "pool_size": {"threads": min(32, 4 * cores, len(io)), "processes": min(cores, len(cpu))}}`],
],
/* == end gil-deep == */
/* == threads-processes == */
'threads-processes': [
  ["m", "What happens to an exception raised in a Thread’s target?", ["Re-raised at join()","Goes to threading.excepthook (printed); the caller is not notified","Crashes the process","Ignored silently always"], 1, "join() returns normally. A Future would bring the exception back to the caller."],
  ["m", "What does `t.join(timeout)` do?", ["Kills the thread","Starts it","Pauses it","Waits for it to finish (up to timeout)"], 3, "Check t.is_alive() after a timeout."],
  ["m", "Daemon threads…", ["are killed abruptly at interpreter exit without cleanup","keep the process alive","run with higher priority","cannot use locks"], 0, "Never for must-complete work."],
  ["m", "How do you stop a thread from outside?", ["t.kill()","t.stop()","Cooperatively: set an Event the thread checks","del t"], 2, "Python offers no forced stop, for the thread might hold a lock at that moment."],
  ["m", "What does `queue.Queue(maxsize=10).put()` do when full?", ["Raises","Drops the item","Grows","Blocks until space is available (backpressure)"], 3, "put_nowait raises Full."],
  ["m", "What does `q.join()` wait for?", ["The queue to be empty","task_done() to be called for every put item","Threads to exit","Nothing"], 1, "Unfinished task counter."],
  ["m", "RLock vs Lock?", ["Same","Lock is faster always and reentrant","RLock can be acquired again by the thread holding it","RLock is for processes"], 2, "It counts how often its owner has acquired it. A plain Lock would block its own thread."],
  ["m", "A Semaphore(5) is used to…", ["limit concurrent access to 5","protect one variable","signal events","join threads"], 0, "For example at most five connections to a database that allows no more."],
  ["m", "What does `future.result()` do if the task raised?", ["Returns None","Re-raises the exception","Returns the exception","Hangs"], 1, "The error of the worker is raised where you ask for the result."],
  ["m", "`executor.map(fn, items)` yields results…", ["as they finish","randomly","only on success","in input order"], 3, "as_completed yields by finish order."],
  ["m", "Default max_workers for ThreadPoolExecutor (3.8+)?", ["min(32, cpu_count + 4)","cpu_count","10","unlimited"], 0, "A few more than cores, because threads mostly wait, and never more than 32."],
  ["m", "Why must ProcessPoolExecutor targets be top-level functions?", ["Speed","Style","They are pickled by reference (module + name)","GIL"], 2, "Only module and name travel. A lambda has no name that the worker could import."],
  ["m", "What does the `spawn` start method do?", ["Copies the parent memory","Uses threads","Uses fork","Starts a fresh interpreter that re-imports the main module"], 3, "It is the default on macOS and Windows, and needs the guard `if __name__ == \"__main__\":`."],
  ["m", "Which start method does `ProcessPoolExecutor` use by default on Linux since Python 3.14?", ["fork","forkserver","spawn","threads"], 1, "fork copies locks that other threads hold, and the child may hang. forkserver forks from a clean helper process."],
  ["m", "Deadlock with two locks is prevented by…", ["more locks","sleeping","acquiring locks in a consistent global order (or using timeouts)","daemon threads"], 2, "A common order makes a circle of waiting threads impossible."],
  ["m", "What is `threading.local()` for?", ["Per-thread storage (e.g. a non-thread-safe client per thread)","Global data","Locks","Processes"], 0, "Each thread sees its own attributes."],
  ["m", "cancel_futures=True in executor.shutdown (3.9) does…", ["kills running tasks","cancels pending (not started) futures","nothing","restarts"], 1, "Running tasks continue."],
  ["m", "`for r in pool.map(fetch, million_urls): save(r)` fills the memory. What helps on Python 3.14?", ["pool.map(fetch, million_urls, timeout=1)","more workers","chunksize=1","pool.map(fetch, million_urls, buffersize=100)"], 3, "Without it map reads the whole input and creates a future for each item at once."],
  ["m", "A Condition variable is used to…", ["wait until a predicate becomes true, with notify from other threads","limit concurrency","kill threads","sleep"], 0, "Queue is built on it."],
  ["m", "Submitting tasks from inside a pool worker and waiting on them can…", ["speed up","nothing","deadlock when all workers wait for tasks that cannot be scheduled","crash Python"], 2, "Each worker waits for a free worker, and none is free. Submit from outside, or use a second pool."],
  ["o", `import queue
q = queue.Queue(maxsize=2)
q.put("a"); q.put("b")
try:
    q.put_nowait("c")
except queue.Full:
    print("full", q.qsize())`, ["full 3","c","Empty","full 2"], 3, "The queue holds at most two. put() would wait here, put_nowait() raises queue.Full."],
  ["o", `import queue
q = queue.Queue()
for x in ["a", "b", None]: q.put(x)
handled = []
while (item := q.get()) is not None:
    handled.append(item)
    q.task_done()
q.task_done()
q.join()
print(handled)`, ["['a', 'b', None]","['a', 'b']","[]","deadlock"], 1, "Sentinel stops the consumer; join returns."],
  ["o", `import queue
pq = queue.PriorityQueue()
for prio, job in [(3, "low"), (1, "urgent"), (2, "normal")]:
    pq.put((prio, job))
print([pq.get()[1] for _ in range(3)])`, ["['low', 'urgent', 'normal']","['low', 'normal', 'urgent']","['urgent', 'normal', 'low']","TypeError"], 2, "Smallest priority first."],
  ["o", `from concurrent.futures import Future
f = Future()
f.set_exception(ValueError("boom"))
try:
    f.result()
except ValueError as e:
    print("re-raised", e, f.done())`, ["re-raised boom True","boom False","None","TimeoutError"], 0, "Futures carry exceptions."],
  ["o", `from concurrent.futures import Future
f = Future()
seen = []
f.add_done_callback(lambda fut: seen.append(fut.result()))
f.set_result(42)
print(seen, f.cancel())`, ["[] True","[42] False","[42] True","TypeError"], 1, "Done futures cannot be cancelled."],
  ["o", `import threading
sem = threading.Semaphore(2)
print(sem.acquire(blocking=False), sem.acquire(blocking=False), sem.acquire(blocking=False))
sem.release(); sem.release()`, ["True False False","True True True","False False False","True True False"], 3, "Two permits were given out. The third attempt does not wait and returns False."],
  ["o", `import threading
b = threading.BoundedSemaphore(1)
b.acquire(); b.release()
try:
    b.release()
except ValueError:
    print("released too many times")`, ["released too many times","Nothing is printed","RuntimeError","None"], 0, "BoundedSemaphore notices that it is released more often than acquired."],
  ["o", `import threading
local = threading.local()
local.x = 1
def read():
    return getattr(local, "x", "unset")
print(read())`, ["unset","AttributeError","1","None"], 2, "The main thread wrote the value and reads it again. Another thread would not see it."],
  ["o", `import threading
cond = threading.Condition()
items = ["job"]
with cond:
    ok = cond.wait_for(lambda: len(items) > 0, timeout=0.01)
print(ok)`, ["False","None","RuntimeError","True"], 3, "Predicate already true."],
  ["o", `import pickle, operator
print(len(pickle.dumps(operator.mul)) > 0)   # importable by module + name
try:
    pickle.dumps(lambda x: x)
except (pickle.PicklingError, AttributeError) as e:
    print("lambda not picklable")`, ["True","True\nlambda not picklable","lambda not picklable","False"], 1, "Functions pickle by reference (module + qualified name); lambdas have no importable name."],
  ["o", `import queue
q = queue.Queue()
q.put("a")
q.shutdown()
try:
    q.put("b")
except queue.ShutDown:
    print("closed", end=" ")
print(q.get(), end=" ")
try:
    q.get()
except queue.ShutDown:
    print("empty")`, ["closed empty","a b empty","closed a empty","closed a b"], 2, "After shutdown (3.13) no put is allowed, the rest can still be taken, then get raises too."],
  ["o", `from concurrent.futures import Future, as_completed
fs = [Future() for _ in range(3)]
fs[2].set_result("c"); fs[0].set_result("a"); fs[1].set_result("b")
print(sorted(f.result() for f in as_completed(fs)))`, ["['a', 'b', 'c']","['c', 'a', 'b']","[]","TimeoutError"], 0, "as_completed over finished futures."],
  ["t", "Describe three strategies for dealing with shared state between threads, in order of preference.", "(1) Do not share: give each thread its own data (thread confinement) and combine results at the end, e.g. via futures returned from an executor. (2) Communicate: pass messages through a thread-safe `queue.Queue`, so only the queue is shared and each object is owned by one thread at a time. (3) Synchronise: protect shared mutable state with locks around minimal critical sections, use RLock for re-entrant cases, and Conditions/Events for coordination. Immutable data can be shared freely. The further down the list you go, the more care and testing you need."],
  ["t", "Explain producer/consumer with queue.Queue, including shutdown.", "Producers `put` work items into a bounded `Queue(maxsize)`; consumers loop on `get()`, process, and call `task_done()`. A bounded queue gives backpressure: fast producers block when consumers fall behind. The main thread can `q.join()` to wait until every item is processed. Shutdown: after producers finish, put one sentinel (`None`) per consumer so each loop exits (or use `q.shutdown()` in 3.13), then join the consumer threads. Handle exceptions inside consumers per item (log and continue) so one bad item does not kill a worker, and always call task_done in a finally."],
  ["t", "What are futures and why are executors preferable to raw threads?", "A Future represents a pending result: `submit(fn, *args)` returns one immediately; `result(timeout)` waits and returns the value or re-raises the worker’s exception; callbacks can be attached; `cancel` works before start. Executors manage a reusable pool of workers, bound concurrency, queue tasks, propagate exceptions, and shut down cleanly with a context manager. Raw threads lose exceptions (only printed), require manual result passing and joins, cannot be pooled, and make concurrency limits ad hoc."],
  ["t", "Explain how deadlocks happen and how to prevent them.", "A deadlock occurs when threads wait for each other in a cycle: thread A holds lock 1 and waits for lock 2 while thread B holds lock 2 and waits for lock 1. Other forms: a non-reentrant lock acquired twice by the same thread, a pool worker waiting on tasks that cannot run because all workers are blocked, or forked children inheriting held locks. Prevention: acquire multiple locks in a global consistent order, keep critical sections small and never call unknown code (callbacks, I/O) while holding a lock, use `acquire(timeout=...)` and back off, use RLock where re-entry is legitimate, prefer queues over locks, and avoid fork with threads."],
  ["t", "Compare the start methods fork, spawn and forkserver.", "`fork` (Unix) duplicates the running process: a quick start, memory shared by copy-on-write, but only the calling thread exists in the child, so a lock that another thread held stays locked forever, and sockets or database connections are shared by accident. `spawn` starts a fresh interpreter that imports the main module and receives its work by pickle: slower, but clean; it is the default on Windows and macOS. `forkserver` starts one clean helper process and forks the workers from it: nearly as safe as spawn and quicker for many workers. It is the default on Linux since Python 3.14; before that it was fork. With spawn and forkserver you need the guard `if __name__ == \"__main__\"`, and globals changed at run time do not reach the workers."],
  ["t", "How do you share large data with worker processes efficiently?", "Avoid pickling large objects for every task. Options: have workers load data themselves from files or databases given small identifiers; use `multiprocessing.shared_memory.SharedMemory` or NumPy arrays backed by shared memory or memmapped files; initialise each worker once with `initializer=`/`initargs=` to load read-only data; with fork, global read-only data is shared copy-on-write (but refcount updates touch pages; gc.freeze can help). Also batch tasks (chunksize) to reduce per-task overhead."],
  ["t", "What are the pitfalls of thread pools in web servers?", "Blocking calls without timeouts hold workers forever and exhaust the pool; unbounded queues of pending tasks hide overload until memory runs out; non-thread-safe clients shared across threads cause corruption; CPU-heavy tasks in the pool hit the GIL and starve I/O; thread-local state leaks between requests if not reset; and exceptions in fire-and-forget tasks are lost. Mitigate with timeouts everywhere, bounded queues and load shedding, per-thread clients or thread-safe sessions, process pools for CPU work, explicit context propagation (contextvars), and collecting futures’ errors."],
  ["t", "How do you implement cooperative cancellation for threads?", "Threads cannot be forcibly stopped safely, so the thread must check for a stop request. Pass a `threading.Event` to the worker; the loop checks `stop.is_set()` between units of work and uses `stop.wait(timeout)` instead of `time.sleep` so it wakes immediately when stopped. Blocking calls should use timeouts so the check happens regularly. For queue consumers, a sentinel item works too. On shutdown: set the event, join threads with a timeout, and log any thread that did not exit."],
  ["t", "When would you use threading.local or contextvars?", "`threading.local()` gives each thread its own attribute namespace: useful for non-thread-safe resources reused within a thread (a database connection, a requests.Session) in thread-pool servers. `contextvars.ContextVar` stores values per execution context: per thread and per asyncio task (tasks copy the context at creation), propagated by `asyncio.to_thread` and `contextvars.copy_context().run`. Use ContextVar for request-scoped data (request id, user, tracing span) in code that may be async; use threading.local for per-thread resources in purely threaded code."],
  ["t", "How would you design a parallel file processor that is robust to failures?", "List input files; process them with a ProcessPoolExecutor (CPU-bound parsing) or ThreadPoolExecutor (I/O-bound uploads) using `submit` and `as_completed`. Each task takes a path and returns a small result or raises; the main thread collects results and errors per file (with the exception and traceback), shows progress, and continues on failures. Write outputs atomically (write to temp then rename) so partial results are never visible; make tasks idempotent so a re-run skips completed files. Add a global timeout or cancellation via Event, bound memory by streaming within each task, and report a summary at the end."],
  ["c", "Bounded producer/consumer (single-threaded protocol)", "Write `drain(q, handler)` that consumes items from a `queue.Queue` until it gets the sentinel `None`, calls `handler(item)` for each, records failures as `(item, exception_type_name)` in a returned list without stopping, and calls `task_done()` for every item including the sentinel (so `q.join()` returns).", `def drain(q, handler):
    while True:
        handler(q.get())`, `import queue
q = queue.Queue()
for x in [1, 0, 2, "a", None]:
    q.put(x)
seen = []
errors = drain(q, lambda x: seen.append(10 // x))
q.join()
assert seen == [10, 5] and errors == [(0, "ZeroDivisionError"), ("a", "TypeError")], (seen, errors)`, `def drain(q, handler):
    errors = []
    while True:
        item = q.get()
        try:
            if item is None:
                return errors
            try:
                handler(item)
            except Exception as e:
                errors.append((item, type(e).__name__))
        finally:
            q.task_done()`],
  ["c", "Collect futures robustly", "Write `collect(futures_by_key)` that takes a dict key → Future and returns `(results, errors)` where results maps key → result for successful futures and errors maps key → exception type name, handling cancelled futures as `\"cancelled\"`. Use only the Future API.", `def collect(futures_by_key):
    return {k: f.result() for k, f in futures_by_key.items()}, {}`, `from concurrent.futures import Future
a, b, c = Future(), Future(), Future()
a.set_result(1); b.set_exception(KeyError("x")); c.cancel()
res, err = collect({"a": a, "b": b, "c": c})
assert res == {"a": 1} and err == {"b": "KeyError", "c": "cancelled"}, (res, err)`, `def collect(futures_by_key):
    results, errors = {}, {}
    for key, fut in futures_by_key.items():
        if fut.cancelled():
            errors[key] = "cancelled"
            continue
        exc = fut.exception()
        if exc is not None:
            errors[key] = type(exc).__name__
        else:
            results[key] = fut.result()
    return results, errors`],
  ["c", "Lazy thread-safe singleton factory", "Write `make_once(factory)` returning `get()` that calls `factory()` only once (double-checked locking with a `threading.Lock`) and returns the same object afterwards; `get.reset()` clears it. Works even if `factory` returns None (use a sentinel).", `def make_once(factory):
    def get():
        return factory()
    return get`, `calls = []
get = make_once(lambda: calls.append(1))
assert get() is None and get() is None and len(calls) == 1
obj = make_once(object)
assert obj() is obj()
get.reset(); get()
assert len(calls) == 2`, `import threading

def make_once(factory):
    lock = threading.Lock()
    missing = object()
    state = {"value": missing}
    def get():
        if state["value"] is missing:
            with lock:
                if state["value"] is missing:
                    state["value"] = factory()
        return state["value"]
    def reset():
        with lock:
            state["value"] = missing
    get.reset = reset
    return get`],
],
/* == end threads-processes == */
/* == async-patterns == */
'async-patterns': [
  ["m", "How do you cap the number of concurrent requests in asyncio?", ["time.sleep","asyncio.Semaphore around the call","threading.Lock","More tasks"], 1, "`async with sem:` lets only so many in at the same time; the others wait."],
  ["m", "Which pattern keeps memory flat for unbounded input?", ["gather everything","One task per item","Threads","asyncio.Queue(maxsize) + N worker tasks"], 3, "Only N items are being worked on, and put() waits when the queue is full."],
  ["m", "What does `asyncio.timeout(2)` do on expiry?", ["Cancels the block and raises TimeoutError at the boundary","Raises immediately everywhere","Logs","Retries"], 0, "`async with asyncio.timeout(2):` exists since 3.11 and covers the whole block."],
  ["m", "How should a coroutine call a blocking library function?", ["Directly","asyncio.run(fn)","await asyncio.to_thread(fn, ...)","Wrap in async def"], 2, "Keeps the loop responsive."],
  ["m", "How do you consume an async generator?", ["for x in agen","list(agen)","next(agen)","async for x in agen"], 3, "Or take single items with `await anext(agen)`."],
  ["m", "Why wrap an async generator in `contextlib.aclosing` when breaking early?", ["Speed","To run its cleanup (finally) deterministically instead of at GC time","Required syntax","Typing"], 1, "aclosing calls aclose()."],
  ["m", "Semaphore limits…", ["rate (requests per second)","memory","concurrency (requests in flight)","CPU"], 2, "Rate limiting needs a token bucket."],
  ["m", "Where should retries with backoff happen?", ["Around idempotent calls to transient-failing dependencies, in one layer","Everywhere","In the UI","Nowhere"], 0, "Otherwise all clients that failed together also come back together."],
  ["m", "What does `asyncio.Queue.join()` wait for?", ["Empty queue","task_done() for every item put","Workers to exit","Nothing"], 1, "Same semantics as queue.Queue."],
  ["m", "Is `asyncio.Queue` thread-safe?", ["Yes","Only put","Only on Linux","No"], 3, "Use janus or call_soon_threadsafe."],
  ["m", "Creating an aiohttp ClientSession at import time causes…", ["“attached to a different loop” or unclosed session problems","speed","nothing","deadlock always"], 0, "Create sessions inside the running loop."],
  ["m", "“Task exception was never retrieved” means…", ["a task succeeded","a timeout","a task failed and nobody awaited it or read its exception","a deadlock"], 2, "Fire-and-forget errors."],
  ["m", "Best practice for fire-and-forget background tasks?", ["create_task and forget","Use threads","Never use them","Keep references, add a done-callback that logs exceptions, cancel on shutdown"], 3, "Owner for every task."],
  ["m", "Total-deadline pattern means…", ["each call gets its own timeout","one asyncio.timeout block covering all calls for a request","no timeouts","retries only"], 1, "The calls share the time, so the person who waits never waits longer."],
  ["m", "Which is a sync → async bridge at a program entry point?", ["await main()","loop.run_forever()","asyncio.run(main())","threading"], 2, "Creates and closes the loop."],
  ["m", "Which call schedules a coroutine on a loop running in another thread?", ["asyncio.run_coroutine_threadsafe","asyncio.run","create_task","to_thread"], 0, "Returns a concurrent.futures.Future."],
  ["m", "What is jitter in retry backoff?", ["A bug","Randomising delays so many clients do not retry in sync","A timeout","A queue"], 1, "Prevents thundering herds."],
  ["m", "Async comprehension syntax?", ["[await x for x in it]","async [x for x]","not possible","[x async for x in agen]"], 3, "Also await inside comprehensions."],
  ["m", "What does `asyncio.as_completed(aws)` yield?", ["awaitables as they complete","results in order","tasks in input order","exceptions only"], 0, "So you can show progress or stop early, before the slowest one is done."],
  ["m", "Graceful shutdown of a worker pool should…", ["kill the process","ignore pending items","stop accepting work, drain or cancel workers, await them, close resources","sleep"], 2, "Signal handlers + cancellation."],
  ["o", `import asyncio
active = peak = 0
sem = asyncio.Semaphore(2)
async def job():
    global active, peak
    async with sem:
        active += 1; peak = max(peak, active)
        await asyncio.sleep(0.01)
        active -= 1
await asyncio.gather(*(job() for _ in range(6)))
print(peak)`, ["6","1","3","2"], 3, "The semaphore lets two in. All six are done, but never more than two at once."],
  ["o", `import asyncio
q = asyncio.Queue(maxsize=2)
results = []
async def worker():
    while True:
        x = await q.get()
        results.append(x * 10)
        q.task_done()
w = [asyncio.create_task(worker()) for _ in range(2)]
for i in range(5):
    await q.put(i)
await q.join()
for t in w: t.cancel()
print(sorted(results))`, ["[0, 10]","[0, 10, 20, 30, 40]","[]","[0, 10, 20]"], 1, "join() waits until each item has been reported by task_done()."],
  ["o", `import asyncio
async def pages(n):
    for i in range(n):
        await asyncio.sleep(0)
        yield i
print([p async for p in pages(4)])`, ["[]","<async_generator>","[0, 1, 2, 3]","TypeError"], 2, "An async comprehension collects what the async generator yields."],
  ["o", `import asyncio
from contextlib import aclosing
log = []
async def stream():
    try:
        for i in range(10):
            yield i
    finally:
        log.append("closed")
async with aclosing(stream()) as s:
    async for x in s:
        if x == 2: break
print(log)`, ["['closed']","[]","['closed', 'closed']","RuntimeError"], 0, "aclosing closes the generator when the block is left, and its finally runs at once."],
  ["o", `import asyncio
q = asyncio.Queue()
got = []
async def worker():
    while True:
        try: got.append(await q.get())
        except asyncio.QueueShutDown:
            got.append("end"); return
t = asyncio.create_task(worker())
for x in "ab": await q.put(x)
q.shutdown()
await t
print(got)`, ["['end']","['a', 'b', 'end']","['a', 'b']","['a', 'end', 'b']"], 1, "shutdown() (3.13) lets the worker empty the queue first, then get() raises QueueShutDown."],
  ["o", `import asyncio
async def call(attempts_log):
    attempts_log.append(1)
    if len(attempts_log) < 3: raise ConnectionError
    return "ok"
async def retry(fn, n):
    log = []
    for i in range(n):
        try:
            return await fn(log), len(log)
        except ConnectionError:
            await asyncio.sleep(0.001 * 2 ** i)
    return "failed", len(log)
print(await retry(call, 5), await retry(call, 2))`, ["('ok', 3) ('ok', 2)","('failed', 3) ('failed', 2)","ConnectionError","('ok', 3) ('failed', 2)"], 3, "Two errors, then it works at the third attempt. With only two attempts it gives up."],
  ["o", `import asyncio
async def get_user(): await asyncio.sleep(0.02); return "user"
async def get_orders(): await asyncio.sleep(0.05); return "orders"
async def page():
    async with asyncio.timeout(0.04):
        u = await get_user()
        o = await get_orders()
        return u, o
try:
    print(await page())
except TimeoutError:
    print("deadline exceeded")`, ["deadline exceeded","('user', 'orders')","user","CancelledError"], 0, "Both calls share the 40 ms. The first one uses 20, so the second one runs out of time."],
  ["o", `import asyncio
done = []
async def job(d):
    await asyncio.sleep(d)
    return d
for coro in asyncio.as_completed([job(0.03), job(0.01), job(0.02)]):
    done.append(await coro)
print(done)`, ["[0.03, 0.01, 0.02]","[]","[0.01, 0.02, 0.03]","TypeError"], 2, "as_completed gives the quickest first, whatever the order of the input."],
  ["o", `import asyncio
background = set()
async def work(n): await asyncio.sleep(0.01); return n
for i in range(3):
    t = asyncio.create_task(work(i))
    background.add(t)
    t.add_done_callback(background.discard)
await asyncio.sleep(0.05)
print(len(background))`, ["3","1","TypeError","0"], 3, "The callback takes each finished task out of the set again."],
  ["o", `import asyncio
async def agen():
    yield 1
    yield 2
g = agen()
print(await anext(g), await anext(g), await anext(g, "end"))`, ["1 2 StopAsyncIteration","1 2 end","1 1 end","TypeError"], 1, "anext() has a default value like next(), instead of StopAsyncIteration."],
  ["o", `import asyncio
async def fetch(u):
    await asyncio.sleep(0.01)
    if u == "bad": raise ValueError(u)
    return u
async def safe(u):
    try:
        return await fetch(u)
    except ValueError:
        return None
print(await asyncio.gather(*(safe(u) for u in ["a", "bad", "c"])))`, ["ValueError","['a', 'c']","['a', None, 'c']","[None, None, None]"], 2, "Each call catches its own error, so the others are not affected."],
  ["o", `import asyncio
import contextvars
request_id = contextvars.ContextVar("rid", default="-")
async def handler(rid):
    request_id.set(rid)
    await asyncio.sleep(0.01)
    return request_id.get()
print(await asyncio.gather(handler("r1"), handler("r2")))`, ["['r1', 'r2']","['r2', 'r2']","['-', '-']","LookupError"], 0, "Each task has a copy of the context, so they do not overwrite each other."],
  ["t", "Compare Semaphore-bounded gather with a Queue-based worker pool.", "With a Semaphore, you create a coroutine (and task, in gather) for every item and each acquires the semaphore before doing work: simple and good for moderately sized inputs, but all pending coroutines exist in memory at once and there is no backpressure on the producer. A worker pool creates N tasks that pull items from an `asyncio.Queue(maxsize)`: only N items are in flight, memory stays flat, producers block on put when consumers fall behind, and it works for unbounded streams (message queues, crawlers). Choose the semaphore for a known list of a few thousand items, the worker pool for large or streaming workloads."],
  ["t", "How should timeouts be applied in async services?", "Every network call needs a timeout, ideally both in the client library (connect/read timeouts) and an overall deadline per request: `async with asyncio.timeout(budget)` around the whole handler (or `timeout_at` with a deadline propagated from the caller), so the sum of downstream calls cannot exceed the user-facing latency budget. Timeouts work by cancellation, so code must not swallow CancelledError. Combine with retries only within the remaining budget, and return meaningful errors (504) when deadlines are exceeded."],
  ["t", "How do you handle blocking or CPU-heavy work in an asyncio application?", "Blocking I/O from sync libraries: `await asyncio.to_thread(fn, *args)` (default thread pool, copies contextvars) or a dedicated ThreadPoolExecutor via `loop.run_in_executor` sized for the dependency. CPU-heavy work: `run_in_executor` with a ProcessPoolExecutor, or chunk the work and `await asyncio.sleep(0)` between chunks if it must stay in-process. Prefer native async libraries (httpx/aiohttp, asyncpg, aiofiles) when available. Detect hidden blocking with debug mode (slow callback warnings) or py-spy."],
  ["t", "What are async generators and async context managers used for?", "Async generators (`async def` with `yield`) produce values lazily while awaiting between them: paginated API results, database cursors, websocket or SSE streams, reading lines from a socket. Consume with `async for` or async comprehensions; close deterministically with `aclosing` if you may stop early. Async context managers (`async with`) manage resources whose setup/teardown awaits: HTTP sessions, DB connections and transactions, asyncio.Lock/Semaphore, TaskGroups, timeouts. Build them with `__aenter__/__aexit__` or `@asynccontextmanager`, and combine many with `AsyncExitStack`."],
  ["t", "Design a polite, robust async web crawler.", "Components: a URL frontier as an `asyncio.Queue` with a seen-set to avoid duplicates; N worker tasks in a TaskGroup; a per-host Semaphore (and optionally a token-bucket rate limiter) to respect sites; robots.txt checks; per-request timeouts plus a global deadline; retries with exponential backoff and jitter for timeouts and 5xx, never for 4xx; a parser that yields links to enqueue (respecting depth limits); a single shared HTTP client session; structured logging and metrics (fetched, failed, queued). Shutdown: on deadline or signal, cancel the TaskGroup, drain, and persist the frontier so the crawl can resume."],
  ["t", "How do you bridge sync and async code safely?", "At the top level of a sync program, start async code with `asyncio.run(main())` once; do not call it repeatedly or from inside a running loop. Sync code running in a worker thread that needs to call into a running loop uses `asyncio.run_coroutine_threadsafe(coro, loop).result(timeout)`. Async code calling sync blocking code uses `to_thread`/`run_in_executor`. Avoid nested event loops (nest_asyncio) in production; in frameworks that already run a loop (Jupyter, FastAPI), just await. Libraries should ideally offer both sync and async APIs rather than wrapping one in the other."],
  ["t", "What are “fire-and-forget” tasks and how do you make them safe?", "Tasks started with create_task whose result nobody awaits (sending analytics, warming caches). Risks: the loop keeps only weak references, so unreferenced tasks may be garbage-collected mid-run; exceptions are only logged as “Task exception was never retrieved”; they are not cancelled on shutdown and may be cut off. Make them safe: keep references in a set and discard on completion, attach a done-callback that logs exceptions with context, apply timeouts, and on shutdown cancel and await them. Prefer a TaskGroup owned by a long-lived component, or a durable queue for work that must not be lost."],
  ["t", "Explain exponential backoff with jitter and why both parts matter.", "Exponential backoff waits longer after each failure (`base * 2**attempt`, capped), giving the failing dependency time to recover instead of hammering it. Jitter randomises the delay (full jitter: uniform between 0 and the computed delay, or ±50%), so many clients that failed at the same moment do not retry in synchronised waves (thundering herd) that cause repeated overload. Also cap total attempts and total time (deadline), honour Retry-After headers, and only retry idempotent operations on transient errors."],
  ["t", "How do contextvars behave with asyncio tasks?", "Each Task runs in a copy of the context that was current when the task was created. Setting a ContextVar inside a task affects only that task (and tasks it creates afterwards), not concurrently running tasks or the parent. `asyncio.to_thread` and `loop.run_in_executor` with `contextvars.copy_context().run` propagate context into threads. This makes ContextVar the right tool for request-scoped data (request id, user, locale, tracing span) in async servers, unlike globals or threading.local which would leak between concurrent requests on the same thread."],
  ["t", "How would you implement graceful shutdown for an asyncio service?", "Install signal handlers (`loop.add_signal_handler(SIGTERM, stop_event.set)`) that set an Event. The main coroutine stops accepting new work (close the server, stop consuming from the queue), waits for in-flight requests/tasks to finish up to a grace period (`asyncio.wait_for(drain(), timeout)`), then cancels remaining tasks and awaits them, closes client sessions and DB pools, and flushes logs/metrics. Frameworks (uvicorn, aiohttp) provide lifespan hooks; make background tasks part of a TaskGroup or tracked set so they are included in shutdown."],
  ["c", "Bounded concurrent map", "Write `async def bounded_map(fn, items, limit)` returning results in input order, running at most `limit` calls of `fn(item)` concurrently (use a Semaphore), and propagating the first exception after letting already-started calls finish.", `import asyncio

async def bounded_map(fn, items, limit):
    return await asyncio.gather(*(fn(x) for x in items))`, `import asyncio
active = peak = 0
async def work(x):
    global active, peak
    active += 1; peak = max(peak, active)
    await asyncio.sleep(0.01)
    active -= 1
    return x * x
assert await bounded_map(work, list(range(7)), 3) == [0, 1, 4, 9, 16, 25, 36]
assert peak <= 3, peak
peak = 0
assert await bounded_map(work, [], 2) == []`, `import asyncio

async def bounded_map(fn, items, limit):
    sem = asyncio.Semaphore(limit)
    async def run(x):
        async with sem:
            return await fn(x)
    return await asyncio.gather(*(run(x) for x in items))`],
  ["c", "Async token-bucket limiter", "Write class `AsyncRateLimiter(rate, burst, clock, sleep)` with `async acquire()` that waits (by awaiting the injected `sleep(seconds)`) until a token is available, refilling `rate` tokens per second up to `burst`. Use the injected clock so tests are deterministic.", `class AsyncRateLimiter:
    def __init__(self, rate, burst, clock, sleep):
        self.rate = rate
    async def acquire(self):
        return None`, `now = [0.0]
slept = []
async def fake_sleep(s):
    slept.append(round(s, 3)); now[0] += s
lim = AsyncRateLimiter(rate=2, burst=2, clock=lambda: now[0], sleep=fake_sleep)
for _ in range(4):
    await lim.acquire()
assert slept == [0.5, 0.5], slept
now[0] += 10
await lim.acquire(); await lim.acquire()
assert slept == [0.5, 0.5]`, `class AsyncRateLimiter:
    def __init__(self, rate, burst, clock, sleep):
        self.rate, self.burst, self.clock, self.sleep = rate, burst, clock, sleep
        self.tokens, self.last = float(burst), clock()
    def _refill(self):
        now = self.clock()
        self.tokens = min(self.burst, self.tokens + (now - self.last) * self.rate)
        self.last = now
    async def acquire(self):
        self._refill()
        while self.tokens < 1:
            await self.sleep((1 - self.tokens) / self.rate)
            self._refill()
        self.tokens -= 1`],
  ["c", "Paginated async stream", "Write async generator `iterate_pages(fetch_page, limit=None)` where `await fetch_page(cursor)` returns `{\"items\": [...], \"next\": cursor_or_None}` (start with cursor None). Yield items one by one, stop after `limit` items if given, and never fetch a page you do not need.", `async def iterate_pages(fetch_page, limit=None):
    page = await fetch_page(None)
    for item in page["items"]:
        yield item`, `pages = {None: {"items": [1, 2], "next": "p2"}, "p2": {"items": [3, 4], "next": "p3"}, "p3": {"items": [5], "next": None}}
fetched = []
async def fetch_page(cursor):
    fetched.append(cursor)
    return pages[cursor]
assert [x async for x in iterate_pages(fetch_page)] == [1, 2, 3, 4, 5]
fetched.clear()
assert [x async for x in iterate_pages(fetch_page, limit=3)] == [1, 2, 3]
assert fetched == [None, "p2"], fetched`, `async def iterate_pages(fetch_page, limit=None):
    cursor, count = None, 0
    while True:
        if limit is not None and count >= limit:
            return
        page = await fetch_page(cursor)
        for item in page["items"]:
            if limit is not None and count >= limit:
                return
            yield item
            count += 1
        cursor = page["next"]
        if cursor is None:
            return`],
],
/* == end async-patterns == */
/* == asyncio-internals == */
'asyncio-internals': [
  ["m", "What does calling an `async def` function return?", ["Its result","A coroutine object; the body has not started","A Task","A Future"], 1, "The body begins only when you await the object or make a Task of it."],
  ["m", "What does `asyncio.create_task(coro)` do?", ["Runs coro to completion now","Creates a thread","Nothing","Schedules it to run concurrently and returns a Task"], 3, "From then on two things are on their way at the same time."],
  ["m", "What is a Task?", ["A Future subclass that drives a coroutine","A thread","A process","A generator"], 0, "It calls send() on the coroutine and goes on whenever the awaited Future is done."],
  ["m", "When does the event loop switch between tasks?", ["Every 5 ms","Randomly","Only when the running task awaits something that is not ready","On every line"], 2, "Cooperative multitasking."],
  ["m", "What happens if you call `time.sleep(1)` inside a coroutine?", ["Other tasks run","It becomes async","It raises","The entire event loop blocks for 1 second"], 3, "Use await asyncio.sleep."],
  ["m", "What does `await asyncio.sleep(0)` do?", ["Nothing","Yields control once so other ready tasks can run","Blocks","Cancels"], 1, "Useful in a long calculation: the others get a turn in between."],
  ["m", "`asyncio.gather(*aws)` returns results…", ["in completion order","as a set","in argument order","as a generator"], 2, "No matter which one is ready first, the order is that of the arguments."],
  ["m", "If one task in `gather` (default) fails…", ["the exception propagates and the others keep running","all others are cancelled","it is ignored","all are retried"], 0, "Use TaskGroup to cancel siblings."],
  ["m", "TaskGroup on failure…", ["ignores errors","cancels remaining tasks and raises an ExceptionGroup","retries","returns partial results"], 1, "This is what “structured” means: nothing is left running (3.11)."],
  ["m", "What does `task.cancel()` cause?", ["Immediate kill","Nothing","A warning","CancelledError raised at the task’s current await"], 3, "The task gets an error at its await and can tidy up. It is not killed."],
  ["m", "CancelledError derives from…", ["BaseException (since 3.8)","Exception","RuntimeError","TimeoutError"], 0, "Not caught by except Exception."],
  ["m", "Correct handling of CancelledError?", ["Swallow it","Log and ignore","Clean up and re-raise","Convert to ValueError"], 2, "TaskGroup, timeout() and the shutdown rely on seeing this error."],
  ["m", "Why keep references to created tasks?", ["Speed","Required syntax","Pickling","The loop holds only weak references; unreferenced tasks may be garbage-collected"], 3, "Store in a set or use TaskGroup."],
  ["m", "What does `asyncio.shield(aw)` do?", ["Prevents errors","Protects the inner operation from cancellation of the outer await","Retries","Times out"], 1, "The outer await is cancelled all the same, only the inner work goes on."],
  ["m", "What does `asyncio.get_event_loop()` do in a plain script on Python 3.14, without a running loop?", ["It creates a new loop","It returns None","It raises RuntimeError","It returns the loop of the last run"], 2, "Use asyncio.run(main()) outside and asyncio.get_running_loop() inside a coroutine."],
  ["m", "Running `asyncio.run()` inside an already-running loop…", ["raises RuntimeError","works","nests loops","blocks"], 0, "Jupyter/Pyodide already run a loop."],
  ["m", "Are asyncio objects (Queue, Lock) thread-safe?", ["Yes","No; use call_soon_threadsafe or run_coroutine_threadsafe from other threads","Only Queue","Only on Linux"], 1, "Single-thread design."],
  ["m", "Can race conditions happen in asyncio?", ["No","Only with threads","Only in 3.12","Yes, between await points (read, await, write)"], 3, "asyncio.Lock exists for this."],
  ["m", "How do you enable asyncio debug mode?", ["asyncio.run(main(), debug=True) or PYTHONASYNCIODEBUG=1","asyncio.debug()","sys.debug","logging only"], 0, "It warns when a callback holds the loop for more than 100 ms."],
  ["m", "What is a Future in asyncio?", ["A thread result","A coroutine","A low-level awaitable placeholder resolved via set_result/set_exception","A task group"], 2, "A Task is a Future as well, one that drives a coroutine."],
  ["o", `import asyncio
async def hello():
    print("body runs")
    return 1
c = hello()
print("created", type(c).__name__)
print(await c)`, ["body runs\ncreated coroutine\n1","created coroutine\n1","TypeError","created coroutine\nbody runs\n1"], 3, "Nothing runs until awaited."],
  ["o", `import asyncio, time
async def job(d):
    await asyncio.sleep(d)
    return d
t = time.perf_counter()
r = [await job(0.2), await job(0.2)]
seq = time.perf_counter() - t
t = time.perf_counter()
r2 = await asyncio.gather(job(0.2), job(0.2))
par = time.perf_counter() - t
print(r == r2, seq > 0.38, par < seq)`, ["True False True","True True True","False True True","True True False"], 1, "Two awaits one after the other add up. With gather the two waits overlap."],
  ["o", `import asyncio
order = []
async def worker(name, d):
    order.append(name + " start")
    await asyncio.sleep(d)
    order.append(name + " end")
async with asyncio.TaskGroup() as tg:
    tg.create_task(worker("a", 0.02))
    tg.create_task(worker("b", 0.01))
print(order)`, ["['a start', 'a end', 'b start', 'b end']","['b start', 'a start', 'a end', 'b end']","['a start', 'b start', 'b end', 'a end']","[]"], 2, "Both start before the first one waits. b sleeps less and ends first."],
  ["o", `import asyncio
async def slow():
    try:
        await asyncio.sleep(10)
    except asyncio.CancelledError:
        print("cleanup")
        raise
t = asyncio.create_task(slow())
await asyncio.sleep(0.01)
t.cancel()
try:
    await t
except asyncio.CancelledError:
    print("cancelled:", t.cancelled())`, ["cleanup\ncancelled: True","cancelled: True","cleanup","TimeoutError"], 0, "finally or except may tidy up, then the error must go on."],
  ["o", `import asyncio
async def ok(): return "ok"
async def bad(): raise ValueError("bad")
r = await asyncio.gather(ok(), bad(), return_exceptions=True)
print(r[0], type(r[1]).__name__)`, ["ok bad","ok ValueError","ValueError","ok None"], 1, "With return_exceptions=True an error is an entry in the list like any other result."],
  ["o", `import asyncio
log = []
async def a():
    log.append("a1"); await asyncio.sleep(0); log.append("a2")
async def b():
    log.append("b1"); await asyncio.sleep(0); log.append("b2")
await asyncio.gather(a(), b())
print(log)`, ["['a1', 'a2', 'b1', 'b2']","['b1', 'b2', 'a1', 'a2']","['a1', 'b1', 'b2', 'a2']","['a1', 'b1', 'a2', 'b2']"], 3, "sleep(0) yields to the other task."],
  ["o", `import asyncio
async def job():
    print("job", end=" ")
t = asyncio.create_task(job(), eager_start=True)
print("after create_task", t.done(), end=" ")
u = asyncio.create_task(job())
print("again", u.done(), end=" ")
await u`, ["job after create_task True again False job","after create_task False job again False job","job after create_task True job again True","after create_task True again True job job"], 0, "An eager task (3.14) runs up to its first wait inside create_task. The normal one starts later."],
  ["o", `import asyncio
async def f():
    async with asyncio.timeout(0.02):
        await asyncio.sleep(1)
try:
    await f()
except TimeoutError:
    print("timed out")`, ["Nothing is printed","CancelledError","timed out","None"], 2, "Inside it is a cancellation, outside timeout() turns it into a TimeoutError."],
  ["o", `import asyncio
balance = 100
async def withdraw(x):
    global balance
    b = balance
    await asyncio.sleep(0)
    balance = b - x
await asyncio.gather(withdraw(30), withdraw(50))
print(balance)`, ["20","70","100","50"], 3, "Race between awaits: the second write wins."],
  ["o", `import asyncio
balance = 100
lock = asyncio.Lock()
async def withdraw(x):
    global balance
    async with lock:
        b = balance
        await asyncio.sleep(0)
        balance = b - x
await asyncio.gather(withdraw(30), withdraw(50))
print(balance)`, ["50","20","70","100"], 1, "Lock fixes the race."],
  ["o", `import asyncio
async def inner():
    await asyncio.sleep(0.05)
    return "inner done"
async def outer():
    return await asyncio.shield(inner_task)
inner_task = asyncio.create_task(inner())
o = asyncio.create_task(outer())
await asyncio.sleep(0.01)
o.cancel()
try:
    await o
except asyncio.CancelledError:
    print("outer cancelled")
print(await inner_task)`, ["inner done","outer cancelled","outer cancelled\ninner done","CancelledError"], 2, "shield keeps inner running."],
  ["o", `import asyncio
def toy(tasks):
    from collections import deque
    ready, out = deque(tasks), []
    while ready:
        t = ready.popleft()
        try:
            out.append(next(t)); ready.append(t)
        except StopIteration:
            pass
    return out
def gen(name, n):
    for i in range(n): yield f"{name}{i}"
print(toy([gen("a", 2), gen("b", 3)]))`, ["['a0', 'b0', 'a1', 'b1', 'b2']","['a0', 'a1', 'b0', 'b1', 'b2']","['b0', 'a0', 'b1', 'a1', 'b2']","[]"], 0, "One step for each in turn, which is just what the ready queue does."],
  ["t", "Explain what happens, step by step, when a coroutine awaits a network read in asyncio.", "The coroutine calls a stream/transport read that returns a Future (or awaits one internally). `await` delegates down the chain to that pending Future, which yields up to the Task driving the coroutine. The Task registers a done-callback on the Future and returns control to the event loop. The loop runs other ready callbacks, then calls the selector (epoll/kqueue) with a timeout; when the socket becomes readable, the protocol reads the data and calls `future.set_result(data)`. The Future’s callbacks schedule the Task’s next step, which resumes the coroutine with the data as the value of the await. Throughout, one thread did everything; concurrency came from interleaving at await points."],
  ["t", "Compare coroutines, Tasks and Futures.", "A coroutine object is a suspended `async def` call; it does nothing until something drives it (await it inline, or wrap it in a Task). A Future is a low-level placeholder for a result produced later by a callback (transports, executors, timers), with `set_result`/`set_exception` and done-callbacks. A Task is a Future subclass that owns a coroutine and steps it each time an awaited future completes; creating a Task schedules the coroutine to run concurrently. Application code mostly uses coroutines and tasks (create_task, TaskGroup); Futures appear in integrations and libraries."],
  ["t", "Why is “await in a for loop” a common performance bug, and how do you fix it?", "`for u in urls: result = await fetch(u)` awaits each request to completion before starting the next, so total time is the sum of latencies: the code is asynchronous but not concurrent. Concurrency requires multiple tasks to exist at the same time. Fix by creating tasks first and waiting for all: `await asyncio.gather(*(fetch(u) for u in urls))` or a TaskGroup, while bounding concurrency for large inputs with a Semaphore or a worker pool on an asyncio.Queue. Keep sequential awaits only when each step depends on the previous result."],
  ["t", "How does cancellation work in asyncio and what are the rules for handling it?", "`task.cancel()` marks the task; the next time it is resumed, CancelledError is raised at the await where it is suspended (or at the next await). It propagates up the coroutine stack, running finally blocks and async context manager exits, and the task ends in the cancelled state. Timeouts (asyncio.timeout, wait_for) and TaskGroup failure handling are implemented with cancellation. Rules: never swallow CancelledError (catch only to clean up, then re-raise); use try/finally or async with for cleanup; use shield for operations that must complete (commit) and accept that the outer await is still cancelled; avoid long synchronous sections, since cancellation can only be delivered at await points."],
  ["t", "Explain gather vs TaskGroup vs wait.", "`gather(*aws)` runs awaitables concurrently and returns results in input order; on the first exception it propagates while other tasks continue (unless gather itself is cancelled); `return_exceptions=True` collects errors as values. `TaskGroup` (3.11) scopes tasks to an async with block, waits for all, cancels the rest on the first failure, and raises an ExceptionGroup with all errors. `asyncio.wait(tasks, return_when=FIRST_COMPLETED/ALL_COMPLETED/FIRST_EXCEPTION, timeout=...)` returns (done, pending) sets for fine-grained control (e.g. racing replicas, processing as they finish). Default to TaskGroup for structured concurrency, gather(return_exceptions=True) for independent best-effort calls, wait for custom control."],
  ["t", "What does the event loop do in each iteration?", "It runs all callbacks currently in the ready queue (task steps scheduled by resolved futures, call_soon callbacks), then computes a timeout (zero if more callbacks are ready, otherwise until the earliest scheduled timer), calls the I/O selector with that timeout to find ready file descriptors, converts ready I/O events and expired timers into new ready callbacks, and repeats. This explains why a long synchronous callback delays every timer and I/O event, why sleep(0) gives others a turn, and why debug mode measures callback duration."],
  ["t", "Can race conditions occur in single-threaded asyncio code? Give an example and fix.", "Yes: any read-modify-write that spans an await can interleave with other tasks. Example: `bal = await db.get_balance(acct); await db.set_balance(acct, bal - x)` run concurrently for two withdrawals: both read 100, both write their own result, and one withdrawal is lost. Check-then-act on caches (`if key not in cache: cache[key] = await fetch(key)`) causes duplicate fetches. Fixes: hold an `asyncio.Lock` (per resource) across the read-modify-write; use atomic operations in the backing store (SQL UPDATE ... SET balance = balance - x, Redis INCRBY); or store in-flight futures in the cache so concurrent callers await the same fetch."],
  ["t", "How would you build a toy event loop to explain asyncio?", "Represent tasks as generators that yield instructions such as `(\"sleep\", seconds)` or `(\"wait_read\", sock)`. Keep a deque of ready tasks, a heap of timers `(wake_time, seq, task)`, and a selector for I/O. Loop: run each ready task with next() until it yields; handle the yielded instruction by scheduling a timer or registering with the selector; when nothing is ready, sleep until the next timer or I/O event (select with timeout); move woken tasks back to ready; finish when no tasks remain. Real asyncio replaces generators with coroutines and Futures, but the scheduling structure is the same."],
  ["t", "How do you safely call asyncio code from another thread and vice versa?", "From a non-loop thread, schedule a coroutine on a running loop with `fut = asyncio.run_coroutine_threadsafe(coro, loop)` and wait with `fut.result(timeout)`; schedule a plain callback with `loop.call_soon_threadsafe(cb, *args)`. Never call asyncio APIs (Queue, Event, create_task) directly from another thread. From async code, run blocking functions in a thread with `await asyncio.to_thread(fn, *args)` or `loop.run_in_executor(pool, fn, *args)`, which returns a Future the coroutine can await without blocking the loop."],
  ["t", "What are the most common asyncio bugs in code review?", "Sequential awaits in loops; blocking calls (requests, time.sleep, sync DB drivers, heavy CPU) inside coroutines; fire-and-forget create_task without keeping references or handling exceptions; swallowing CancelledError (`except Exception` is fine, `except BaseException` or bare except is not); missing timeouts on network calls; unbounded gather over user-controlled input; creating clients (aiohttp sessions) at import time or per request instead of per application; using asyncio objects across threads; and forgetting to await a coroutine (RuntimeWarning: never awaited)."],
  ["c", "Concurrent fetch with ordering", "Write `async def fetch_all(urls, fetch)` that runs `fetch(url)` for all urls concurrently using a `TaskGroup` and returns results in input order. It must finish in roughly the time of the slowest call, not the sum.", `async def fetch_all(urls, fetch):
    return [await fetch(u) for u in urls]`, `import asyncio, time
async def fetch(u):
    await asyncio.sleep(0.05)
    return u.upper()
t = time.perf_counter()
assert await fetch_all(["a", "b", "c", "d"], fetch) == ["A", "B", "C", "D"]
assert time.perf_counter() - t < 0.15, "not concurrent"
assert await fetch_all([], fetch) == []`, `import asyncio

async def fetch_all(urls, fetch):
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(fetch(u)) for u in urls]
    return [t.result() for t in tasks]`],
  ["c", "De-duplicating async cache", "Write class `AsyncCache(fetch)` with `async get(key)` so concurrent callers for the same key share ONE in-flight fetch (store futures/tasks), results are cached afterwards, and a failed fetch is not cached (next call retries).", `class AsyncCache:
    def __init__(self, fetch):
        self.fetch, self.data = fetch, {}
    async def get(self, key):
        if key not in self.data:
            self.data[key] = await self.fetch(key)
        return self.data[key]`, `import asyncio
calls = []
async def fetch(k):
    calls.append(k)
    await asyncio.sleep(0.02)
    if k == "bad" and calls.count("bad") == 1:
        raise ValueError
    return k * 2
c = AsyncCache(fetch)
r = await asyncio.gather(c.get("a"), c.get("a"), c.get("a"))
assert r == ["aa", "aa", "aa"] and calls == ["a"], calls
assert await c.get("a") == "aa" and calls == ["a"]
try:
    await c.get("bad")
except ValueError:
    pass
assert await c.get("bad") == "badbad" and calls.count("bad") == 2`, `import asyncio

class AsyncCache:
    def __init__(self, fetch):
        self.fetch = fetch
        self._tasks = {}
    async def get(self, key):
        task = self._tasks.get(key)
        if task is None:
            task = self._tasks[key] = asyncio.ensure_future(self.fetch(key))
        try:
            return await asyncio.shield(task)
        except Exception:
            if self._tasks.get(key) is task:
                del self._tasks[key]
            raise`],
  ["c", "First successful replica", "Write `async def first_success(coros_factories)` that starts all given zero-argument coroutine factories concurrently and returns the result of the first one to **succeed**, cancelling the rest. If all fail, raise the last exception. Use `asyncio.wait(..., return_when=FIRST_COMPLETED)` in a loop.", `import asyncio

async def first_success(factories):
    return await factories[0]()`, `import asyncio, time
async def replica(delay, fail=False, name=""):
    await asyncio.sleep(delay)
    if fail: raise ConnectionError(name)
    return name
t = time.perf_counter()
r = await first_success([lambda: replica(0.1, name="slow"), lambda: replica(0.01, fail=True, name="broken"), lambda: replica(0.03, name="fast")])
assert r == "fast" and time.perf_counter() - t < 0.09
try:
    await first_success([lambda: replica(0.01, True, "x"), lambda: replica(0.02, True, "y")])
    raise AssertionError
except ConnectionError:
    pass`, `import asyncio

async def first_success(factories):
    pending = {asyncio.create_task(f()) for f in factories}
    last_exc = None
    try:
        while pending:
            done, pending = await asyncio.wait(pending, return_when=asyncio.FIRST_COMPLETED)
            for t in done:
                if t.exception() is None:
                    return t.result()
                last_exc = t.exception()
        raise last_exc
    finally:
        for t in pending:
            t.cancel()`],
],
/* == end asyncio-internals == */
};
