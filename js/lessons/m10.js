import { lesson } from '../mk.js';
export default {
/* == gil-deep == */
'gil-deep': lesson({
  min: 36,
  learn: ["Explain what the GIL is and why CPython has it","Say exactly what the GIL does and does not protect","Predict which workloads threads speed up (I/O) and which they do not (CPU)","Explain how and when the GIL is handed over","Describe the per-interpreter GIL (3.12) and free threading (3.13, supported since 3.14)","Choose threads, processes, asyncio or native code for a workload"],
  met: ["Input", "Operation", "Result"],
  boxes: [["t1","Thread 1","play","Python code"],["t2","Thread 2","play","Python code"],["gil","GIL","lock","one holder at a time"],["io","I/O / C ext","globe","GIL released"],["cpu","CPU cores","chip","mostly idle"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The question", h: "Why do four threads not make my code faster?", 
      p: ["A classic surprise: split a CPU-bound loop (counting primes, parsing, pure-Python maths) across 4 threads on a 4-core machine and it runs **no faster**, sometimes slower, than one thread. Split a job that downloads 100 URLs across 20 threads and it runs nearly 20x faster. The difference is the **Global Interpreter Lock**: a mutex inside CPython that allows only **one thread at a time to execute Python bytecode** in a given interpreter.",
          "Interviewers ask about the GIL to see whether you understand **what kind of work** your code does. “Python is slow because of the GIL” is the wrong answer; “the GIL serialises bytecode execution, so threads help when work waits on I/O or runs in C code that releases the lock, and processes or native code help for CPU-bound Python” is the right one."],
      c: ["key","GIL: one thread at a time runs Python bytecode in an interpreter. Threads help when the work waits, not when it calculates in Python."], on: ["cpu"], o: {"mem":{"l":"The question","c":["4 threads, pure Python, 4 cores","one of them holds the GIL","about as fast as one thread"],"hl":[2]}},
      f: [["cpu","mem","good","one of them holds the GIL"]], note: "4 threads calculating: about 1x;  20 threads downloading: nearly 20x", m: ["4 threads, pure Python, 4 cores","one of them holds the GIL","about as fast as one thread"] },
    { tag: "THEORY", n: "Why it exists", h: "What would break without it?", 
      p: ["CPython manages memory with **reference counting**: every object has an `ob_refcnt` field incremented and decremented on almost every operation. If two threads updated the same count without synchronisation, counts would be corrupted, causing leaks or use-after-free crashes. Protecting every refcount with fine-grained locks or atomics was historically much slower for single-threaded programs (which most programs were). One big lock made the interpreter simple, single-thread fast, and C extensions easy to write, since extension authors could assume no other Python code runs while they hold the GIL.",
          "That last point is why the GIL lasted 30 years: a huge ecosystem of C extensions relies on it implicitly. Removing it requires not just interpreter changes but a migration of extensions, which is exactly the path the free-threaded build has been taking since 3.13 (a later step). Two earlier attempts failed because single-threaded programs became much slower."],
      c: ["key","The GIL protects reference counts and the inner workings of the interpreter at a low price, and it keeps C extensions simple."], on: ["gil"], o: {"mem":{"l":"Why it exists","c":["two threads do refcount + 1 at the same time","both read 5, both write 6","one reference lost: freed too early"],"hl":[2]}},
      f: [["gil","mem","good","both read 5, both write 6"]], note: "Py_INCREF(obj):  obj->ob_refcnt++   // not atomic, the GIL makes it safe", m: ["two threads do refcount + 1 at the same time","both read 5, both write 6","one reference lost: freed too early"] },
    { tag: "CONCEPT", n: "When it is released", h: "When does a thread let go of it?", 
      p: ["A thread releases the GIL: (1) around **blocking system calls**: socket reads and writes, file I/O, `time.sleep`, `select`, waiting on a lock or queue; (2) inside **C extensions that release it explicitly** (`Py_BEGIN_ALLOW_THREADS`): NumPy on large arrays, `hashlib` on big buffers, `zlib`, image libraries; (3) on a **forced switch**: every `sys.getswitchinterval()` seconds (default 0.005, 5 ms) the running thread is asked to drop the GIL so others can run.",
          "So threads overlap **waiting**, and they can overlap **C work** that releases the lock, but two threads running pure-Python loops just take turns every 5 ms, paying switch overhead on top. Not every C function lets go, though: `sum(range(10**9))` is one long C call that keeps the GIL the whole time, and every other thread stands still."],
      c: ["key","It is released while waiting, by C code that does so on purpose, and after 5 ms if somebody else wants it."], on: ["io"], o: {"mem":{"l":"When it is released","c":["sha256 of 100 MB in one thread","the C code releases the GIL","the other thread goes on calculating"],"hl":[2]}},
      f: [["io","mem","good","the C code releases the GIL"]], note: "sys.getswitchinterval()  →  0.005", m: ["sha256 of 100 MB in one thread","the C code releases the GIL","the other thread goes on calculating"] },
    { tag: "THEORY", n: "The handover", h: "What happens when two threads want it?", 
      p: ["A waiting thread does not simply take the GIL. It waits for 5 ms, and if nothing has changed, it sets a flag: “please drop it”. The running thread looks at this flag only at certain places: at the **jump back of a loop**, and when a **function starts**. There it lets go, wakes the other one, and waits until the other one has really taken it. In between, whole stretches of bytecode run without a check. That is why a switch never comes in the middle of a simple line, and why a long C call cannot be interrupted at all.",
          "Until Python 3.9 the check came at many more instructions, and every textbook showed `counter += 1` losing updates. Since 3.10 you can run that experiment for hours without one loss. But do not draw the wrong conclusion: `counter += price()` or `counter = counter + len(x.items)` with a property contain a call between reading and writing, and there the switch can happen. The places are a detail of the implementation. They have changed twice, and in the free-threaded build they do not exist."],
      c: ["key","The running thread checks for a switch at loop jumps and function starts. What “never goes wrong” there is luck, not a guarantee."], on: ["gil"], o: {"mem":{"l":"The handover","c":["n += f() in two threads","the switch happens in f()","both had read the old n: one update lost"],"hl":[2]}},
      f: [["gil","mem","good","the switch happens in f()"]], note: "LOAD n  →  CALL f (here the switch is possible)  →  BINARY_OP +=  →  STORE n", m: ["n += f() in two threads","the switch happens in f()","both had read the old n: one update lost"] },
    { tag: "PROBLEM", n: "Not thread-safety", h: "Is my code safe because of the GIL?", 
      p: ["The GIL protects the interpreter, not your program. It makes sure that a list does not break while two threads append. It knows nothing of the rule that `len(seats)` must not exceed 100, or that money taken from one account must arrive in the other. Every step that first **looks** and then **acts** is open: `if key not in cache: cache[key] = load(key)` loads twice, and `if seats > 0: seats -= sell()` sells a seat twice. The gap between looking and acting can be a whole database call.",
          "Some operations on built-ins are atomic in practice because they are a single C call holding the GIL: `list.append`, `dict[key] = value`, `deque.popleft()`. Relying on that is fragile (it is an implementation detail, and free-threaded builds use per-object locks with different guarantees). Use `threading.Lock`, `queue.Queue` or immutable data for shared state. The module “Threads in Depth” takes races apart one by one."],
      c: ["warn","GIL does not mean thread-safe. Protect what belongs together with one lock, or hand it over through a queue."], bad: ["t1"], o: {"mem":{"l":"Not thread-safety","c":["1 seat left, two threads see 1","both pass the check","sold twice, without any error"],"hl":[2]}},
      f: [["t1","mem","bad","both pass the check"]], note: "with lock:  if seats > 0: seats -= 1; sold.append(name)", m: ["1 seat left, two threads see 1","both pass the check","sold twice, without any error"] },
    { tag: "PROBLEM", n: "The convoy", h: "Why does one busy thread slow all the others?", 
      p: ["A web server has eight threads. Seven only wait for the database, the eighth calculates a report in pure Python. An answer arrives, thread 3 wakes up and needs the GIL for perhaps 50 microseconds. But the report thread holds it, so thread 3 waits for up to **5 ms**. It works for a moment, waits for the network again, and next time it stands at the back of the queue once more. If a request waits twenty times, that is 100 ms more, and nothing in the program got slower by itself.",
          "This is called the **convoy effect**. You see it as latency that rises for everybody as soon as one heavy request is running. A smaller `sys.setswitchinterval` makes the handover quicker, but costs total speed, and it only moves the problem. The real remedy is separation: calculating work goes into another process, a task queue or C code that releases the GIL. For the same reason web servers start several worker **processes** and not only more threads."],
      c: ["warn","One thread that calculates costs every waiting thread up to 5 ms at each wake-up. Move the calculating out of the process."], bad: ["io"], o: {"mem":{"l":"The convoy","c":["20 wake-ups per request beside a busy thread","up to 5 ms waiting each time","up to 100 ms more latency"],"hl":[2]}},
      f: [["io","mem","bad","up to 5 ms waiting each time"]], note: "gunicorn --workers 4 --threads 8   # several processes, several GILs", m: ["20 wake-ups per request beside a busy thread","up to 5 ms waiting each time","up to 100 ms more latency"] },
    { tag: "CASE", n: "Measuring", h: "How do you prove that it is the GIL?", 
      p: ["Benchmark it yourself (on your computer, since the browser has no real threads): `def cpu(n): return sum(i * i for i in range(n))` run 4 times sequentially vs in a `ThreadPoolExecutor(4)` shows almost no gain; with `ProcessPoolExecutor(4)` you get close to 4x on 4 cores, minus process start-up and pickling costs. Replace the body with `time.sleep(0.2)` (or a real HTTP call) and threads give a 4x speed-up immediately.",
          "Always measure wall time and CPU utilisation: a CPU-bound job using threads shows ~100% of **one** core in `top` no matter how many threads exist. That observation alone diagnoses a GIL bottleneck in production. Profilers like `py-spy` show threads waiting on the GIL (`--gil` flag) directly. The ratio of `time.process_time()` to the elapsed time says it too: near 1 means one core."],
      c: ["key","Many threads and one core at 100 %: that is the GIL. `py-spy dump` or `top --gil` shows who holds it."], on: ["cpu"], o: {"mem":{"l":"Measuring","c":["CPU seconds / elapsed seconds of 4 threads","4.0 s / 4.0 s","about 1 core in use, not 4"],"hl":[2]}},
      f: [["cpu","mem","good","4.0 s / 4.0 s"]], note: "py-spy top --gil --pid 4711", m: ["CPU seconds / elapsed seconds of 4 threads","4.0 s / 4.0 s","about 1 core in use, not 4"] },
    { tag: "CONCEPT", n: "Escapes", h: "How do you use all the cores all the same?", 
      p: ["Options for CPU-bound Python: (1) **multiprocessing / ProcessPoolExecutor**: separate interpreters, separate GILs, true parallelism; costs are start-up time, memory per process and pickling arguments/results between processes. (2) **Native code that releases the GIL**: NumPy, pandas, Polars, PyTorch do the heavy loops in C/C++/Rust; your threads then genuinely run in parallel during those calls. (3) **Cython/Rust (PyO3)/C extensions** with `nogil` sections for your own hot loops. (4) **Algorithmic fixes**: a better data structure often beats parallelism entirely.",
          "For mixed workloads a common architecture is: asyncio or threads for I/O, a process pool for CPU tasks (`loop.run_in_executor(process_pool, fn, arg)`), and vectorised libraries where possible. Distributed task queues (Celery, RQ, Dramatiq) are the multi-machine version of the process pool. The order of the list is also the order of effort: look first for a library that already does it."],
      c: ["key","Calculating: processes, native libraries or your own extension. Waiting: threads or asyncio."], on: ["cpu"], o: {"mem":{"l":"Escapes","c":["8 images, 8 cores","ProcessPoolExecutor().map(resize, paths)","8 GILs, 8 cores busy"],"hl":[2]}},
      f: [["cpu","mem","good","ProcessPoolExecutor().map(resize, paths)"]], note: "with ProcessPoolExecutor() as pool: results = list(pool.map(resize, paths))", m: ["8 images, 8 cores","ProcessPoolExecutor().map(resize, paths)","8 GILs, 8 cores busy"] },
    { tag: "VERSION", n: "3.12 sub-interpreters", h: "Can one process have several GILs?", v: "Python 3.12", 
      p: ["Python 3.12 moved most of the global state into per-interpreter structures, so each **sub-interpreter** can have **its own GIL** (PEP 684). Several interpreters in one process then run bytecode truly in parallel, isolated nearly as well as processes. In 3.12 only C code could use it. Since 3.14 there is the module `concurrent.interpreters` (PEP 734), and for everyday use `InterpreterPoolExecutor` in `concurrent.futures`, with the same interface as the two pools you know.",
          "The model is “share nothing by default”: objects cannot be passed directly between interpreters, only data that can be copied or specifically shareable types. Think of it as multiprocessing without separate OS processes. Many C extensions must opt in (declare multi-phase init and per-interpreter state) before they can be imported in sub-interpreters. The lesson “Subinterpreters in Practice” of the module Processes & Parallelism works with them."],
      c: ["key","Since 3.12 each interpreter can have a GIL of its own, since 3.14 you can use it from Python. Nothing is shared by default."], on: ["gil"], o: {"mem":{"l":"3.12 sub-interpreters","c":["InterpreterPoolExecutor(4)","4 interpreters in one process, 4 GILs","4 cores calculate"],"hl":[2]}},
      f: [["gil","mem","good","4 interpreters in one process, 4 GILs"]], note: "from concurrent.futures import InterpreterPoolExecutor   # 3.14", m: ["InterpreterPoolExecutor(4)","4 interpreters in one process, 4 GILs","4 cores calculate"] },
    { tag: "VERSION", n: "3.13 free-threading", h: "What does a Python without a GIL look like?", v: "Python 3.14", 
      p: ["Python 3.13 brought a second, **free-threaded build** (`python3.13t`) as an experiment; since 3.14 it is officially supported (PEP 779), but still a separate download. To be safe without a GIL it uses **biased reference counting** (the thread that created an object counts cheaply, others count atomically), **immortal objects** such as None and small ints, whose count never changes, **locks inside each list and dict**, and the allocator mimalloc.",
          "The price: a single thread was about 40 % slower in 3.13, and is below 10 % in most measurements since 3.14. C extensions have to declare that they can cope; if one does not, the GIL is switched on again with a warning while it is being imported. Since 3.15 the stable ABI `abi3t` allows one binary for several free-threaded versions, which makes it easier for package authors. Your races stay races, and there are more of them, because now two threads really run at the same moment."],
      c: ["key","A build of its own without a GIL: threads calculate in parallel. Your own shared data needs locks more than ever."], on: ["t1"], o: {"mem":{"l":"3.13 free-threading","c":["4 threads, pure Python, python3.14t","no GIL, 4 cores","nearly 4 times as fast"],"hl":[2]}},
      f: [["t1","mem","good","no GIL, 4 cores"]], note: "python3.14t -c \"import sys; print(sys._is_gil_enabled())\"  →  False", m: ["4 threads, pure Python, python3.14t","no GIL, 4 cores","nearly 4 times as fast"] },
    { tag: "TRADE-OFF", n: "Choosing a model", h: "Threads, processes or asyncio?", 
      p: ["**Threads**: easy to add to existing blocking code (requests, DB drivers), share memory, good for tens to low hundreds of concurrent I/O operations; costs are races and ~8 MB virtual stack each. **asyncio**: one thread, thousands of concurrent sockets, explicit `await` points make races rarer; requires async libraries end to end, and one blocking call stalls everything. **Processes**: true CPU parallelism and crash isolation; higher memory, pickling overhead, no shared objects.",
          "Decision rule: CPU-bound → processes or native code; many slow network calls with async libraries available → asyncio; blocking libraries or a modest number of concurrent calls → a thread pool; mixed → asyncio plus `run_in_executor` for the CPU or blocking parts. Write that table in an interview and you have answered most concurrency questions."],
      c: ["key","Calculating → processes or native code. Thousands of sockets → asyncio. Blocking libraries, some dozen calls → thread pool."], on: ["t2"], o: {"mem":{"l":"Choosing a model","c":["20 REST calls with a blocking library","ThreadPoolExecutor(20)","done in the time of the slowest"],"hl":[2]}},
      f: [["t2","mem","good","ThreadPoolExecutor(20)"]], note: "10,000 URLs: asyncio;  1,000 images: ProcessPoolExecutor;  20 APIs: ThreadPoolExecutor", m: ["20 REST calls with a blocking library","ThreadPoolExecutor(20)","done in the time of the slowest"] },
    { tag: "PROBLEM", n: "Two wrong ideas", h: "“asyncio avoids the GIL”, “the GIL makes Python slow”", 
      p: ["Two sentences you will hear in every second interview, both wrong. “With asyncio I get around the GIL.” No: an event loop is **one** thread, so it never needed a second holder. It is quick with sockets because it has thousands of them waiting at once, and a calculation of 200 ms stops all of them, worse than with threads, where the others get a turn after 5 ms. “More workers in the thread pool will help.” Not if they calculate.",
          "“The GIL makes Python slow.” A single thread would not be faster without it; the free-threaded build is even a bit slower there. Python is slow in loops because every `+` looks up types and creates objects. The GIL only prevents that **more cores** hide this. So the first question is always what the program does in its time: does it wait, does it calculate in Python, or does it calculate in C? If you answer that before you name a tool, you are ahead of most candidates."],
      c: ["warn","asyncio has one thread and so the same limit. And the GIL costs a single thread next to nothing."], bad: ["gil"], o: {"mem":{"l":"Two wrong ideas","c":["await in one task, 200 ms of calculation in another","one thread for both","everybody waits for 200 ms"],"hl":[2]}},
      f: [["gil","mem","bad","one thread for both"]], note: "first ask: waiting | Python code | C code", m: ["await in one task, 200 ms of calculation in another","one thread for both","everybody waits for 200 ms"] },
    { tag: "INTERVIEW", n: "Interview answers", h: "“Does Python support multithreading?”", 
      p: ["“Does Python support multithreading?” Yes: real OS threads, scheduled by the OS, but in standard CPython only one runs Python bytecode at a time per interpreter, so they help with I/O and GIL-releasing C code. “Is `list.append` thread-safe?” It is atomic in CPython today because it runs as one C call under the GIL (and under a per-object lock in free-threaded builds), but do not build correctness on that; use a Queue. “Do other Pythons have a GIL?” Jython and IronPython never had one; PyPy has one.",
          "“Why not just remove it?” Because single-threaded performance and the C-extension ecosystem depended on it; PEP 703 is doing exactly that, carefully and optionally. “How would you speed up a CPU-heavy pipeline?” Profile first, vectorise, then use a process pool sized to cores, batching work to amortise pickling. Then name the numbers that you would measure first."],
      c: ["key","What it is, why it exists, what it means for this workload, what I would do. In this order."], on: ["gil"], o: {"mem":{"l":"Interview answers","c":["“Is list.append thread-safe?”","one C call, in practice yes","“but I would use a Queue, for the next line is not”"],"hl":[2]}},
      f: [["gil","mem","good","one C call, in practice yes"]], note: "what → why → my workload → my decision", m: ["“Is list.append thread-safe?”","one C call, in practice yes","“but I would use a Queue, for the next line is not”"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["The GIL is a lock in CPython: whoever wants to run bytecode must hold it. It exists because reference counts are changed constantly, and because one large lock is cheaper than millions of small ones. It is let go while waiting, by C code that does so on purpose, and after 5 ms on request, at loop jumps and function starts. So threads overlap waiting, and they do not overlap calculating in Python.",
          "It protects the interpreter and not your data: looking and acting need a lock of your own. One busy thread delays all the others, so calculating work belongs into another process. Since 3.12 there are interpreters with a GIL of their own, and since 3.13 a build without one, officially supported since 3.14. Both will change what you choose, but not the question that comes first: what does my program do in its time? The next lesson builds with threads, pools and processes."],
      c: ["key","First find out whether the program waits or calculates. Then the tool follows by itself."], on: ["gil"], o: {"mem":{"l":"Recap","c":["“it is slow”","waiting or calculating?","threads or asyncio, processes or native code"],"hl":[2]}},
      f: [["gil","mem","good","waiting or calculating?"]], note: "waiting → overlap it;  calculating → other cores or C", m: ["“it is slow”","waiting or calculating?","threads or asyncio, processes or native code"],
      table: [["Point","Detail"],["What","one thread runs bytecode per interpreter"],["Why","cheap safe refcounting, simple C extensions"],["Released","blocking I/O, C extensions, every 5 ms"],["Not","a guarantee of thread safety for your operations"],["CPU work","processes, NumPy-style native code, nogil extensions"],["3.12","per-interpreter GIL"],["3.13+","optional free-threaded build (PEP 703)"],["3.14","free threading officially supported, InterpreterPoolExecutor"]] },
  ],
  code: { title: 'PYTHON', name: "lost_update.py", src: `import dis, sys

print("switch interval:", sys.getswitchinterval())
print("GIL enabled:", getattr(sys, "_is_gil_enabled", lambda: True)())

def bump():
    global counter
    counter += price()
print([i.opname for i in dis.get_instructions(bump) if i.opname in ("LOAD_GLOBAL", "CALL", "BINARY_OP", "STORE_GLOBAL")])

# Two "threads" as generators. Each yield is a place where the GIL may change hands.
def thread(name, log):
    global counter
    old = counter                        # LOAD_GLOBAL counter
    log.append(f"{name} reads {old}")
    yield                                # CALL price(): a function starts, a switch is possible
    counter = old + 10                   # BINARY_OP, STORE_GLOBAL
    log.append(f"{name} writes {old + 10}")

def run(order):
    global counter
    counter, log = 0, []
    threads = {name: thread(name, log) for name in "AB"}
    for name in order:
        next(threads[name], None)
    return counter, log

print("A A B B:", run("AABB"))
print("A B A B:", run("ABAB"))`, out: `switch interval: 0.005
GIL enabled: True
['LOAD_GLOBAL', 'LOAD_GLOBAL', 'CALL', 'BINARY_OP', 'STORE_GLOBAL']
A A B B: (20, ['A reads 0', 'A writes 10', 'B reads 10', 'B writes 20'])
A B A B: (10, ['A reads 0', 'B reads 0', 'A writes 10', 'B writes 10'])
` },
  codes: [{ title: 'PYTHON', name: "who_lets_go.py", local: "needs real threads", src: `import hashlib, threading, time

def ticks_during(job):
    """How often does the main thread get a turn while another one is busy in C?"""
    started, done = threading.Event(), threading.Event()
    def work():
        started.set()
        job()
        done.set()
    threading.Thread(target=work).start()
    started.wait()
    ticks = 0
    while not done.is_set():
        time.sleep(0.01)
        ticks += 1
    return ticks

data = bytes(300_000_000)
print("while hashing  (releases the GIL): many turns?", ticks_during(lambda: hashlib.sha256(data)) >= 8)
print("while sum(range) (keeps the GIL):  many turns?", ticks_during(lambda: sum(range(40_000_000))) >= 8)

def elapsed(job, n):
    threads = [threading.Thread(target=job) for _ in range(n)]
    wall, cpu = time.perf_counter(), time.process_time()
    for t in threads: t.start()
    for t in threads: t.join()
    return time.perf_counter() - wall, time.process_time() - cpu

wall, _ = elapsed(lambda: time.sleep(0.4), 4)
print("4 threads wait 0.4 s each: together less than 1 s?", wall < 1)
def calculate():
    total = 0
    for i in range(3_000_000): total += i * i
wall, cpu = elapsed(calculate, 4)
print("4 threads calculate: more than 1.5 cores used?", cpu / wall > 1.5)`, out: `while hashing  (releases the GIL): many turns? True
while sum(range) (keeps the GIL):  many turns? False
4 threads wait 0.4 s each: together less than 1 s? True
4 threads calculate: more than 1.5 cores used? False
` }],
  quiz: [["4 threads run a pure-Python CPU loop on 4 cores. Expected speed-up?",["About 4×","About 1× (or slower)","About 2×"],1,"Only one thread runs bytecode at a time."],["Does the GIL make counter += 1 safe across threads?",["Yes","No: it is several bytecodes","Only on Linux"],1,"Use a Lock."],["What did Python 3.13 add?",["Removal of the GIL for everyone","An optional free-threaded build","Green threads"],1,"PEP 703, opt-in (python3.13t)."]],
  cheat: ["GIL: only its holder runs bytecode. Threads overlap waiting, not calculating.","Released: blocking I/O, `time.sleep`, hashlib/zlib/NumPy on large data, after `sys.getswitchinterval()` = 5 ms on request.","Switches come at loop jumps and function starts (3.10+). `n += f()` can lose updates, and do not rely on `n += 1`.","Look-then-act needs a `Lock`, or hand the data over through a `Queue`.","One busy thread delays all others by up to 5 ms per wake-up: calculate in another process.","Proof: many threads, one core at 100 %; `py-spy top --gil`.","Own GIL per interpreter: 3.12 (C), `InterpreterPoolExecutor` 3.14. Build without GIL: 3.13 experimental, 3.14 supported.","Calculating → processes, NumPy, C. Many sockets → asyncio. Blocking calls → thread pool."],
}),
/* == end gil-deep == */
/* == threads-processes == */
'threads-processes': lesson({
  min: 36,
  learn: ["Start, join and stop threads correctly","Protect shared state with Lock, RLock, Condition and Event","Build producer/consumer pipelines with queue.Queue","Use ThreadPoolExecutor and ProcessPoolExecutor with futures","Know process start methods, pickling limits and what changed in 3.14","Avoid deadlocks, races and pool misuse"],
  met: ["Input", "Operation", "Result"],
  boxes: [["main","Main thread","user","submits work"],["pool","Executor","grid","thread / process pool"],["q","Queue","route","thread-safe FIFO"],["lock","Lock","lock","mutual exclusion"],["fut","Future","clock","result later"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Threads", h: "What can go wrong with a single thread?", 
      p: ["`t = threading.Thread(target=fn, args=(1,), name=\"worker-1\")` creates a thread; `t.start()` launches it; `t.join(timeout)` waits for it to finish. Subclassing `Thread` and overriding `run()` also works, but passing a target is clearer. A **daemon** thread (`daemon=True`) does not keep the process alive: when only daemon threads remain, the interpreter exits and kills them abruptly, without running `finally` blocks, so never use daemons for work that must complete (writing files, committing transactions).",
          "Exceptions inside a thread do **not** propagate to the thread that started it; they go to `threading.excepthook` (printed by default) and the thread just dies. That is a major reason to prefer executors and futures: a future captures the exception and re-raises it when you call `.result()`. Also note there is no way to kill a thread from outside; design cooperative cancellation with an `Event` that the worker checks."],
      c: ["warn","An exception stays inside its thread, a daemon dies in the middle of its work, and nobody can kill a thread from outside. Futures and Events help."], on: ["main"], o: {"mem":{"l":"Threads","c":["Thread(target=work) raises ValueError","threading.excepthook prints it","join() returns as if all were well"],"hl":[2]}},
      f: [["main","mem","good","threading.excepthook prints it"]], note: "t = threading.Thread(target=work, args=(1,)); t.start(); t.join()", m: ["Thread(target=work) raises ValueError","threading.excepthook prints it","join() returns as if all were well"] },
    { tag: "PROBLEM", n: "Races", h: "Why does the test pass and production fail?", 
      p: ["Any read-modify-write on shared data is a race: counters, check-then-insert into a dict, appending to a file while another thread rotates it, lazy initialisation (`if self._conn is None: self._conn = connect()` can connect twice). Races are nondeterministic: tests pass, production fails under load. The GIL lowers the frequency but does not remove them, and free-threaded Python increases it.",
          "Three strategies, in order of preference: **don’t share** (give each thread its own data and combine results at the end, which is what executors encourage), **communicate through queues** (only the queue is shared, and it is thread-safe), and **lock** the minimal critical section when sharing is unavoidable. The rest of this lesson follows this order backwards: first locks, then queues, then executors."],
      c: ["warn","Reading and writing, or looking and acting, on shared data is a race. First try not to share, then a queue, then a lock."], bad: ["main"], o: {"mem":{"l":"Races","c":["key not in cache, seen by two threads","both calculate","twice the work, the last one wins"],"hl":[2]}},
      f: [["main","mem","bad","both calculate"]], note: "if key not in cache: cache[key] = expensive()   # two threads may both be here", m: ["key not in cache, seen by two threads","both calculate","twice the work, the last one wins"] },
    { tag: "SOLUTION", n: "Locks", h: "How do you protect two lines?", 
      p: ["`lock = threading.Lock()`; `with lock: counter += 1`. The `with` form guarantees release even on exceptions. Keep critical sections **short**: never do network calls or sleeps while holding a lock. `RLock` (re-entrant) lets the **same** thread acquire it again, useful when a locked method calls another locked method on the same object; plain `Lock` would deadlock in that case.",
          "**Deadlock** happens when thread A holds lock 1 and waits for lock 2 while B holds 2 and waits for 1. Prevent it by always acquiring multiple locks in a **global order**, by using `acquire(timeout=...)` and backing off, or by redesigning to need one lock. Double-checked locking for lazy init: `if self._x is None: with self._lock: if self._x is None: self._x = make()`."],
      c: ["key","`with lock:` around as little as possible. `RLock` if a method calls another one that locks as well. Several locks: always in the same order."], on: ["lock"], o: {"mem":{"l":"Locks","c":["conn is None, two threads","with lock: look again, then connect","one connection"],"hl":[2]}},
      f: [["lock","mem","good","with lock: look again, then connect"]], note: "with self._lock:  if self._conn is None: self._conn = connect()", m: ["conn is None, two threads","with lock: look again, then connect","one connection"] },
    { tag: "CONCEPT", n: "Condition & Event", h: "How does one thread wait for another?", 
      p: ["`Event` is a boolean flag threads can wait on: `ready.wait(timeout)` blocks until another thread calls `ready.set()`; ideal for start signals and shutdown flags. `Condition` combines a lock with wait/notify for “wait until a predicate is true”: `with cond: cond.wait_for(lambda: len(buf) > 0)`; producers call `cond.notify()`. `Semaphore(n)` limits how many threads enter a section at once (connection limits, rate limiting); `BoundedSemaphore` errors if released too often. `Barrier(n)` makes n threads wait for each other at a point.",
          "In practice you rarely need raw `Condition`: `queue.Queue` is built on it and solves the producer/consumer case. Reach for `Semaphore` to cap concurrency against an external system (max 5 concurrent DB connections), and `Event` for cooperative cancellation. All of them work with `with` or take a `timeout`, and a wait without a limit is the first suspect when a program hangs."],
      c: ["key","Event: a flag to wait for. Semaphore: at most n at once. Condition: wait until something is true (a Queue already contains it)."], on: ["lock"], o: {"mem":{"l":"Condition & Event","c":["16 threads, a database that allows 5","with Semaphore(5)","5 work, 11 wait"],"hl":[2]}},
      f: [["lock","mem","good","with Semaphore(5)"]], note: "limit = threading.Semaphore(5);  with limit: call_database()", m: ["16 threads, a database that allows 5","with Semaphore(5)","5 work, 11 wait"] },
    { tag: "CONCEPT", n: "Queues", h: "How do threads work together without a lock of their own?", 
      p: ["`queue.Queue(maxsize)` is a thread-safe FIFO: `put` blocks when full (natural **backpressure**), `get` blocks when empty. Producers put work items; a fixed number of consumer threads loop on `get()`, process, and call `task_done()`; the main thread calls `q.join()` to wait until every item is processed. Stop consumers with a **sentinel** per consumer (`q.put(None)`), or use 3.13’s `q.shutdown()`.",
          "Variants: `LifoQueue`, `PriorityQueue` (items `(priority, seq, payload)` to avoid comparing payloads), and `SimpleQueue` (unbounded, no task tracking, faster). For processes use `multiprocessing.Queue`; for asyncio use `asyncio.Queue` (not thread-safe!). Queues turn shared-state problems into message-passing, which is far easier to reason about. After `q.shutdown()` the consumers finish what is left and then get `queue.ShutDown`, so nobody counts sentinels any more."],
      c: ["key","A Queue hands work over safely, slows the producer down by `maxsize`, and reports by `join()` that all is done."], on: ["q"], o: {"mem":{"l":"Queues","c":["a producer faster than its consumers","q.put() on a full queue","it waits: the memory stays small"],"hl":[2]}},
      f: [["q","mem","good","q.put() on a full queue"]], note: "while (item := q.get()) is not None: handle(item); q.task_done()", m: ["a producer faster than its consumers","q.put() on a full queue","it waits: the memory stays small"] },
    { tag: "CONCEPT", n: "Executors", h: "Who keeps the result until you need it?", 
      p: ["`ThreadPoolExecutor(max_workers)` and `ProcessPoolExecutor` share one API. `pool.submit(fn, *args)` returns a **Future**; `fut.result(timeout)` blocks and returns the value or **re-raises** the worker’s exception; `fut.cancel()` works only if not started; `fut.add_done_callback(cb)`. `pool.map(fn, iterable)` returns results **in input order** (and raises the first exception when you reach it). `as_completed(futures)` yields futures **as they finish**, ideal for progress reporting.",
          "Use the pool as a context manager so `shutdown(wait=True)` runs; pass `cancel_futures=True` (3.9+) to drop queued work on errors. Default `max_workers` for threads is `min(32, cores + 4)`. For I/O-bound work tune it to the downstream system’s limits, not to cores. That may be five connections for a small database or a hundred for a large API."],
      c: ["key","`submit` returns a Future, `result()` returns the value or raises the error of the worker. `map` keeps the order, `as_completed` takes the quickest first."], on: ["fut"], o: {"mem":{"l":"Executors","c":["pool.submit(fetch, \"bad.com\")","future.result()","ConnectionError, raised in the main thread"],"hl":[2]}},
      f: [["fut","mem","good","future.result()"]], note: "for f in as_completed(futures): print(futures[f], f.result())", m: ["pool.submit(fetch, \"bad.com\")","future.result()","ConnectionError, raised in the main thread"] },
    { tag: "CONCEPT", n: "Processes", h: "What is different with processes?", 
      p: ["`ProcessPoolExecutor` has the same methods, but each worker is a Python of its own with its own memory and its own GIL. That is why calculations really run side by side, and why nothing is shared: a global variable that a worker changes stays unchanged for everybody else. Everything that goes over and comes back is **pickled**. Functions travel only by their name, so a lambda or a function within a function cannot be sent; neither can open files, sockets or locks.",
          "So the way there and back costs time, and small tasks are not worth it: adding two numbers in another process takes perhaps a thousand times as long as the addition. Send short descriptions such as paths or ids and let the worker load the data. With `pool.map(f, items, chunksize=100)` a hundred small tasks travel in one parcel. For large arrays there is shared memory. The lessons “Process Pools” and “Shared Memory” in the module Processes & Parallelism go into the details."],
      c: ["key","Own memory, own GIL, and every argument is copied by pickle. Functions at the top level, small messages, large portions of work."], on: ["pool"], o: {"mem":{"l":"Processes","c":["pool.submit(lambda: 1)","pickle the function","PicklingError, for a lambda has no name to import"],"hl":[2]}},
      f: [["pool","mem","good","pickle the function"]], note: "with ProcessPoolExecutor() as pool: total = sum(pool.map(cpu, range(1000), chunksize=100))", m: ["pool.submit(lambda: 1)","pickle the function","PicklingError, for a lambda has no name to import"] },
    { tag: "VERSION", n: "How a process starts", h: "Why does it run on your Mac and hang on the server?", v: "Python 3.14", 
      p: ["There are three ways to start a worker. **fork** copies the running process with all its memory: quick, but only the calling thread survives in the copy. If another thread held a lock at that moment, for example the one of `logging`, it stays locked in the child forever, and the child hangs. **spawn** starts a fresh interpreter and imports your main module again; it is the only way on Windows and the default on macOS. **forkserver** starts one clean helper process early and forks the workers from it.",
          "Until 3.13 `fork` was the default on Linux. Since 3.14 it is **forkserver**. For your code that means: the main module is imported in the workers on every system. Without `if __name__ == \"__main__\":` each worker would try to start workers itself, and Python stops this with a RuntimeError. Global variables that you set after the start do not arrive any more; hand them over as arguments or by `initializer=`. Whoever needs the old way must ask for it: `mp_context=multiprocessing.get_context(\"fork\")`."],
      c: ["warn","Since 3.14 no system uses fork by default. Guard the start with `if __name__ == \"__main__\":` and pass on everything the workers need."], on: ["pool"], o: {"mem":{"l":"How a process starts","c":["Linux, Python 3.13 → 3.14","fork → forkserver","a global set in main is missing in the workers"],"hl":[2]}},
      f: [["pool","mem","good","fork → forkserver"]], note: "ProcessPoolExecutor(initializer=load_model, initargs=(path,))", m: ["Linux, Python 3.13 → 3.14","fork → forkserver","a global set in main is missing in the workers"] },
    { tag: "VERSION", n: "A million tasks", h: "What happens if you submit everything at once?", v: "Python 3.14", 
      p: ["`pool.submit` returns at once, whether a worker is free or not. So a loop over a million rows creates a million futures with all their arguments, and the memory fills up long before the work begins. `pool.map` does the same: it reads its **whole input first**. With a generator that reads from a file or a database you lose exactly the advantage you wrote it for, and with an endless generator the program never gets to the first result.",
          "Since 3.14 there is `pool.map(f, items, buffersize=100)`. Then at most 100 tasks are on their way; for each result you take, the next item is fetched. This gives the same backpressure as a queue with a limit, in one argument. For older versions write it with a `Semaphore`, or keep a set of futures and wait with `wait(pending, return_when=FIRST_COMPLETED)` before you submit the next one. And since 3.13 the pool counts cores by `os.process_cpu_count()`, that is the ones your process may really use."],
      c: ["key","`submit` and `map` take everything at once. Limit what is on its way, with `buffersize` since 3.14."], on: ["pool"], o: {"mem":{"l":"A million tasks","c":["pool.map(f, endless_generator)","buffersize=4","4 tasks on their way, the results come at once"],"hl":[2]}},
      f: [["pool","mem","good","buffersize=4"]], note: "for result in pool.map(fetch, read_urls(), buffersize=100): save(result)", m: ["pool.map(f, endless_generator)","buffersize=4","4 tasks on their way, the results come at once"] },
    { tag: "PROBLEM", n: "Pool pitfalls", h: "Which mistakes does everybody make once?", 
      p: ["(1) **Submitting to a pool from inside its own worker and waiting** can deadlock when all workers are waiting for children that cannot be scheduled. (2) **Ignoring futures**: if you never call `result()`, exceptions vanish silently. (3) **Unbounded submission**: submitting a million futures at once holds them all in memory; feed work in batches or use a bounded queue. (4) **thread-local resources**: database connections and `requests.Session` objects are often not thread-safe; use `threading.local()` or one per worker via the `initializer=` argument.",
          "(5) **Forking with threads**: a forked child inherits locks held by other parent threads, which may never be released in the child . So the pool should exist before the first thread of your own, or use a start method without this danger (see “How a process starts”). (6) **CPU-bound work in a thread pool** gives no speed-up (GIL). (7) **Blocking the main thread** in GUI or async code with `fut.result()`."],
      c: ["warn","Ask every future for its result, limit what you submit, one client per thread, and never wait for your own pool inside a worker."], bad: ["pool"], o: {"mem":{"l":"Pool pitfalls","c":["a worker submits to its own pool and waits","all workers wait for a free worker","nobody is free: the program hangs"],"hl":[2]}},
      f: [["pool","mem","bad","all workers wait for a free worker"]], note: "local = threading.local()   # one requests.Session per thread", m: ["a worker submits to its own pool and waits","all workers wait for a free worker","nobody is free: the program hangs"] },
    { tag: "SOLUTION", n: "Stopping", h: "How do you end it properly?", 
      p: ["A thread cannot be killed, so it has to be **asked**. The usual means is an `Event`: the worker looks at `stop.is_set()` between two pieces of work, and instead of `time.sleep(30)` it calls `stop.wait(30)`, which returns at once when somebody sets the flag. Every call that waits for something outside needs a timeout, or else the worker never gets to look. A consumer of a queue ends by a sentinel or by `q.shutdown()`.",
          "A pool is ended by its `with` block, and that waits for **everything**, also for the 9,000 tasks that have not begun. On Ctrl+C or the first serious error call `pool.shutdown(wait=True, cancel_futures=True)`: what is running is finished, the rest is dropped. `future.cancel()` does the same for a single task, and returns False if it is already running. Only processes can really be stopped: since 3.14 `ProcessPoolExecutor` has `terminate_workers()` and `kill_workers()` for the case that nothing else helps."],
      c: ["key","Ask by Event, wait with timeouts, drop the rest with `cancel_futures=True`. Only processes can be stopped by force."], on: ["main"], o: {"mem":{"l":"Stopping","c":["4 running, 9,000 waiting, Ctrl+C","shutdown(cancel_futures=True)","4 are finished, 9,000 cancelled"],"hl":[2]}},
      f: [["main","mem","good","shutdown(cancel_futures=True)"]], note: "while not stop.wait(30): refresh()      # instead of time.sleep(30)", m: ["4 running, 9,000 waiting, Ctrl+C","shutdown(cancel_futures=True)","4 are finished, 9,000 cancelled"] },
    { tag: "CASE", n: "Downloader", h: "What does a downloader for real life look like?", 
      p: ["A production-grade downloader: a `ThreadPoolExecutor(max_workers=16)` (I/O-bound), a `Semaphore` per host to respect rate limits, a `threading.Event` for cancellation checked between chunks, `as_completed` to report progress and collect failures into a list instead of crashing on the first, retries with backoff for transient errors, and a final summary. Results are written by the worker to unique paths, so there is no shared mutable state except the progress counter, protected by a lock.",
          "This structure (pool + bounded concurrency + cancellation + collected errors) applies to any fan-out job: calling microservices, resizing images (with a process pool instead), migrating records. The code tab shows the skeleton with a fake fetch; locally, swap in `urllib.request.urlopen`. If you understand why each part is there, you can build the same with asyncio as well."],
      c: ["key","A pool, a limit per host, an Event to stop, `as_completed` for progress, and errors collected instead of thrown."], on: ["pool"], o: {"mem":{"l":"Downloader","c":["500 URLs, 3 of them broken","as_completed + try around result()","497 files and a list of 3 errors"],"hl":[2]}},
      f: [["pool","mem","good","as_completed + try around result()"]], note: "try: f.result()  except Exception as e: errors.append((futures[f], e))", m: ["500 URLs, 3 of them broken","as_completed + try around result()","497 files and a list of 3 errors"] },
    { tag: "TRADE-OFF", n: "Choosing", h: "Threads, processes or both?", 
      p: ["Use a **thread pool** for blocking I/O with sync libraries and moderate concurrency (up to a few hundred). Use a **process pool** for CPU-bound Python, sized to physical cores, with work chunked to amortise pickling. Use **asyncio** for very high concurrency with async libraries. Many services combine them: an async web server, a thread pool for a legacy blocking SDK, and a process pool or task queue for heavy computation.",
          "Mind the operational side: process pools multiply memory (each worker imports your modules; with spawn, large module-level data is reloaded per worker), and both pools need graceful shutdown on SIGTERM so in-flight work is not lost. Libraries like `joblib` (with the loky backend) and Dask wrap these trade-offs for data workloads. Whatever you choose, measure it once with real data."],
      c: ["key","Threads for calls that block, processes for calculating, asyncio for very many connections. They can be combined."], on: ["pool"], o: {"mem":{"l":"Choosing","c":["async web service that must resize images","run_in_executor(process_pool, resize, path)","the event loop stays free"],"hl":[2]}},
      f: [["pool","mem","good","run_in_executor(process_pool, resize, path)"]], note: "await loop.run_in_executor(process_pool, crunch, data)", m: ["async web service that must resize images","run_in_executor(process_pool, resize, path)","the event loop stays free"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Threads share everything, and that is their danger. So share as little as possible: let each worker return its result, hand work over through a queue, and put a lock only around the few lines that must belong together. Prefer an executor to bare threads, because a Future brings back the value or the error, and because the pool limits how much runs at once. Look at every future, or errors disappear.",
          "Processes share nothing, and that is their price: every argument is copied. They are worth it when the calculating takes much longer than the way there. Since 3.14 no system starts them by `fork` any more, so the guard at the bottom of the file is needed everywhere. And think of the end before you start: an Event for threads, `cancel_futures` for pools, and a timeout for everything that waits. Next comes the other model, one thread with an event loop."],
      c: ["key","Share little, hand over by queue, lock the rest. Ask every future. Plan the end."], on: ["main"], o: {"mem":{"l":"Recap","c":["a job for many workers","waits or calculates?","ThreadPoolExecutor or ProcessPoolExecutor"],"hl":[2]}},
      f: [["main","mem","good","waits or calculates?"]], note: "with ThreadPoolExecutor(8) as pool: ...", m: ["a job for many workers","waits or calculates?","ThreadPoolExecutor or ProcessPoolExecutor"],
      table: [["Tool","Use"],["Thread + join","basic concurrency; exceptions stay in the thread"],["Lock / RLock","short critical sections; fixed lock order"],["Event / Semaphore","signals and concurrency caps"],["queue.Queue","producer/consumer with backpressure"],["ThreadPoolExecutor","I/O-bound fan-out with futures"],["ProcessPoolExecutor","CPU-bound; picklable, guarded main"],["as_completed","progress and per-task error handling"],["map(…, buffersize=n) (3.14)","limits what is on its way"]] },
  ],
  code: { title: 'PYTHON', name: "downloader.py", local: "needs real threads", src: `import threading, time
from concurrent.futures import ThreadPoolExecutor, as_completed

class Meter:
    """Counts how many are inside at the same time."""
    def __init__(self): self.lock, self.now, self.most = threading.Lock(), 0, 0
    def __enter__(self):
        with self.lock:
            self.now += 1
            self.most = max(self.most, self.now)
    def __exit__(self, *exc):
        with self.lock: self.now -= 1

per_host = {"a.com": threading.Semaphore(2), "b.com": threading.Semaphore(3)}
meters = {"a.com": Meter(), "b.com": Meter()}
stop = threading.Event()

def fetch(host, page):
    if stop.is_set(): return None
    with per_host[host], meters[host]:             # at most 2 or 3 at once for each host
        time.sleep(0.02)                           # stands for the network
        if page == 13: raise ConnectionError(f"{host}/{page}")
        return len(f"{host}/{page}")

jobs = [(host, page) for page in range(1, 16) for host in per_host]
sizes, errors = {}, []
with ThreadPoolExecutor(max_workers=8) as pool:
    futures = {pool.submit(fetch, *job): job for job in jobs}
    for f in as_completed(futures):                # the quickest first
        try: sizes[futures[f]] = f.result()
        except ConnectionError as e: errors.append(str(e))
print(len(sizes), "loaded,", sorted(errors), "failed")
print("limit kept:", meters["a.com"].most <= 2, meters["b.com"].most <= 3)

with ThreadPoolExecutor(max_workers=1) as pool:    # dropping what has not begun
    begun, go_on = threading.Event(), threading.Event()
    first = pool.submit(lambda: (begun.set(), go_on.wait(5)))
    rest = [pool.submit(time.sleep, 1) for _ in range(100)]
    begun.wait()
    threading.Timer(0.05, go_on.set).start()
    pool.shutdown(wait=True, cancel_futures=True)
print("first finished:", first.done() and not first.cancelled(), " cancelled:", sum(f.cancelled() for f in rest))`, out: `28 loaded, ['a.com/13', 'b.com/13'] failed
limit kept: True True
first finished: True  cancelled: 100
` },
  codes: [{ title: 'PYTHON', name: "pipeline.py", local: "needs real threads", src: `import itertools, queue, threading
from concurrent.futures import ThreadPoolExecutor

q, results = queue.Queue(maxsize=3), queue.SimpleQueue()

def consumer():
    while True:
        try: item = q.get()
        except queue.ShutDown: return                 # closed and empty: nobody counts sentinels
        try: results.put((item, 100 // item))
        except ZeroDivisionError as e: results.put((item, type(e).__name__))
        finally: q.task_done()

workers = [threading.Thread(target=consumer) for _ in range(4)]
for w in workers: w.start()
for item in [5, 0, 20, 50]: q.put(item)               # waits whenever three are in the queue
q.shutdown()                                          # 3.13: no more puts, the rest is still handled
for w in workers: w.join()
print(sorted((results.get() for _ in range(4)), key=lambda r: r[0]))

produced = 0
def endless():
    global produced
    for n in itertools.count(1):
        produced += 1
        yield n
with ThreadPoolExecutor(2) as pool:
    squares = pool.map(lambda n: n * n, endless(), buffersize=4)      # 3.14
    print(list(itertools.islice(squares, 5)), "few produced:", produced <= 10)`, out: `[(0, 'ZeroDivisionError'), (5, 20), (20, 5), (50, 2)]
[1, 4, 9, 16, 25] few produced: True
` }, { title: 'PYTHON', name: "processes.py", local: "starts processes", src: `import os
from concurrent.futures import ProcessPoolExecutor

LIMIT = 10
settings = {"limit": 10}

def init(limit): settings["limit"] = limit            # runs once in each worker
def count_primes(start):
    return sum(all(n % d for d in range(2, int(n ** .5) + 1)) for n in range(max(start, 2), start + settings["limit"]))
def where(_): return os.getpid()
def change(_):
    settings["limit"] = 0                             # changes only the copy in the worker
    return settings["limit"]

if __name__ == "__main__":                            # needed on every system since 3.14
    with ProcessPoolExecutor(2, initializer=init, initargs=(1000,)) as pool:
        print("primes below 4000:", sum(pool.map(count_primes, range(0, 4000, 1000))))
        print("other processes:", os.getpid() not in pool.map(where, range(4)))
        print("worker:", list(pool.map(change, [1]))[0], " here:", settings["limit"])
        try: pool.submit(lambda: 1).result()
        except Exception as e: print("lambda:", type(e).__name__)`, out: `primes below 4000: 550
other processes: True
worker: 0  here: 10
lambda: PicklingError
` }],
  quiz: [["An exception is raised in a Thread target. What happens in the main thread?",["It is re-raised at join()","Nothing; it goes to threading.excepthook","The process exits"],1,"Use futures to propagate exceptions."],["Why must ProcessPoolExecutor code be under if __name__ == \"__main__\" with spawn?",["Speed","Children re-import the module","Pickling"],1,"Otherwise each child starts more processes."],["as_completed(futures) yields…",["in submission order","as each future finishes","only failures"],1,"map() keeps input order; as_completed does not."]],
  cheat: ["`with lock:` around few lines, several locks always in the same order, `RLock` for nested calls.","`Event`: flag and stop signal (`stop.wait(30)` instead of `sleep`). `Semaphore(n)`: at most n at once.","`Queue(maxsize=n)`: slows the producer down. End: one sentinel per consumer, or `q.shutdown()` (3.13).","`f = pool.submit(fn, x)`; `f.result()` raises the error of the worker. Ask every future.","`pool.map`: order of the input, reads everything at once; `buffersize=n` (3.14) limits it. `as_completed`: quickest first.","Processes: own memory, pickle for everything, functions at the top level, `chunksize` for small tasks.","Start: Windows/macOS `spawn`, Linux `forkserver` since 3.14. Always `if __name__ == \"__main__\":`.","Stop early: `pool.shutdown(cancel_futures=True)`."],
}),
/* == end threads-processes == */
/* == async-patterns == */
'async-patterns': lesson({
  min: 36,
  learn: ["Bound concurrency with Semaphore and worker pools on asyncio.Queue","Apply timeouts correctly with asyncio.timeout and wait_for","Write async generators, async iterators and async context managers","Run blocking code with to_thread / run_in_executor","Bridge sync and async code safely in both directions","Spot the common pitfalls: blocking calls, lost tasks, unawaited coroutines"],
  met: ["Input", "Operation", "Result"],
  boxes: [["prod","Producer","play","yields work"],["sem","Semaphore","lock","N at a time"],["q","asyncio.Queue","route","bounded"],["wk","Workers","grid","N tasks"],["ext","Remote service","server","rate limited"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Real workloads", h: "What happens with 50,000 requests at once?", 
      p: ["Real async programs do not launch two sleeps; they fetch 50,000 URLs politely, consume message queues, stream large responses, call blocking SDKs, and must shut down cleanly. Naive `gather` over 50,000 coroutines opens 50,000 sockets at once, hits the remote rate limit, exhausts file descriptors and memory, and fails noisily. The patterns in this lesson exist to control **how much** runs at once, **how long** things may take, and **how** sync and async code meet.",
          "Throughout, keep one principle: every task you start must have an owner that awaits it or cancels it (structured concurrency), and every external call needs a timeout. Those two rules prevent most production asyncio incidents. Write them on a note beside your screen; almost every step of this lesson is one of them, or the limit on how much runs at once."],
      c: ["key","Each task has an owner, each call to the outside has a timeout, and the number of things on their way has a limit."], on: ["ext"], o: {"mem":{"l":"Real workloads","c":["gather over 50,000 fetches","50,000 sockets at once","“too many open files”, and the service blocks you"],"hl":[2]}},
      f: [["ext","mem","good","50,000 sockets at once"]], note: "await gather(*[fetch(u) for u in urls])   # 50,000 at once", m: ["gather over 50,000 fetches","50,000 sockets at once","“too many open files”, and the service blocks you"] },
    { tag: "SOLUTION", n: "Semaphore", h: "How do you let only twenty through?", 
      p: ["`sem = asyncio.Semaphore(20)`; `async def limited(u): async with sem: return await fetch(u)`; then `gather(*(limited(u) for u in urls))`. At most 20 fetches are in flight; the rest wait at `async with sem`. It is a one-line fix for most “too many requests” problems, and you can keep separate semaphores per host. That protects the other side as well as your own memory.",
          "The catch: all 50,000 coroutine objects (and tasks, with gather) still exist in memory, waiting. For very large or unbounded inputs (a stream from Kafka), prefer the worker-pool pattern, which only materialises N tasks. Note too that a semaphore limits concurrency, not rate: 20 concurrent fast calls can still exceed “100 requests per second”; use a token bucket for rate limits (built in the capstone module)."],
      c: ["key","`async with sem:` around the call. It limits how many run at once, not how many per second."], on: ["sem"], o: {"mem":{"l":"Semaphore","c":["50,000 tasks, Semaphore(20)","20 inside, the rest waits","the service stays healthy"],"hl":[2]}},
      f: [["sem","mem","good","20 inside, the rest waits"]], note: "async def limited(u): async with sem: return await fetch(u)", m: ["50,000 tasks, Semaphore(20)","20 inside, the rest waits","the service stays healthy"] },
    { tag: "SOLUTION", n: "Worker pool", h: "What if the input never ends?", 
      p: ["Create `q = asyncio.Queue(maxsize=100)` and N worker tasks: `async def worker(): while True: item = await q.get(); try: await handle(item) finally: q.task_done()`. The producer `await q.put(item)` blocks when the queue is full (**backpressure**), so a fast producer cannot outrun slow consumers. When input ends, `await q.join()` waits for all items, then cancel the workers (or send one sentinel each).",
          "This scales to unbounded streams, keeps memory flat, makes the concurrency level a single number, and is easy to extend with per-item retries and a dead-letter list. It is the asyncio equivalent of the thread-pool consumer pattern, and it maps directly to how Celery/RQ workers behave across machines. Since 3.13 `q.shutdown()` ends it more simply: the workers empty the queue and then get `asyncio.QueueShutDown`."],
      c: ["key","A queue with a limit and N workers: the memory stays flat, the producer is slowed down, and one number sets the speed."], on: ["q"], o: {"mem":{"l":"Worker pool","c":["producer: 1,000 per second, workers: 100","the queue is full at 100","put() waits, nothing overflows"],"hl":[2]}},
      f: [["q","mem","good","the queue is full at 100"]], note: "async for item in source: await q.put(item)     # waits when the queue is full", m: ["producer: 1,000 per second, workers: 100","the queue is full at 100","put() waits, nothing overflows"] },
    { tag: "CONCEPT", n: "As they arrive", h: "Must the first result wait for the last?", 
      p: ["`gather` gives you everything, but only at the very end. If one of 500 calls takes ten seconds, you hold 499 finished answers and may not touch them. **`asyncio.as_completed`** hands over the results in the order in which they are ready. So you can show progress, store each result at once, and stop early when you have enough. Since 3.13 it also works with `async for`, and then you get your own task objects back. That answers the old question “whose result is this?”.",
          "For full control there is `asyncio.wait`: it returns two sets, `done` and `pending`, and comes back after the first result, the first error, or a time limit. With it you can send the same question to two servers and take the quicker answer. But `wait` cancels nothing. Whatever is still in `pending` runs on, so cancel it yourself. Inside a TaskGroup you need none of this if each task simply stores its own result when it is done."],
      c: ["key","`gather`: all, at the end, in order. `as_completed`: each as soon as it is ready. `wait`: done and pending, and you tidy up."], on: ["wk"], o: {"mem":{"l":"As they arrive","c":["three calls of 30, 10 and 20 ms","as_completed","10, 20, 30"],"hl":[2]}},
      f: [["wk","mem","good","as_completed"]], note: "async for task in asyncio.as_completed(tasks): print(names[task], task.result())", m: ["three calls of 30, 10 and 20 ms","as_completed","10, 20, 30"] },
    { tag: "CONCEPT", n: "Timeouts", h: "How long may it take altogether?", 
      p: ["`async with asyncio.timeout(2):` (3.11+) cancels whatever is running inside the block after 2 seconds and raises `TimeoutError` at the block boundary; `timeout_at(deadline)` and `reschedule()` support deadlines that span several calls. `await asyncio.wait_for(aw, 2)` is the older per-awaitable form. Both work through cancellation, so the inner code must not swallow `CancelledError`. The block may contain several awaits.",
          "Put timeouts at **every** network boundary (and set the client library’s own timeouts too: aiohttp `ClientTimeout`, httpx `Timeout`). A missing timeout turns one hung remote call into a worker that is stuck forever, then into a pool that is entirely stuck. Prefer an **overall deadline** for a user request (for example 3 seconds total) over many independent per-call timeouts that add up."],
      c: ["warn","Without a timeout one call that hangs keeps a worker forever. Better one deadline for everything than many small ones that add up."], on: ["ext"], o: {"mem":{"l":"Timeouts","c":["budget of 3 s: user takes 2 s","1 s left for orders","TimeoutError after 3 s, not after 5"],"hl":[2]}},
      f: [["ext","mem","good","1 s left for orders"]], note: "async with asyncio.timeout(3): user = await get_user(id); orders = await get_orders(id)", m: ["budget of 3 s: user takes 2 s","1 s left for orders","TimeoutError after 3 s, not after 5"] },
    { tag: "SOLUTION", n: "Retries", h: "When may you try again?", 
      p: ["Some errors pass by themselves: a broken connection, a timeout, a 503. Trying again is right then, but not at once and not forever. Wait longer each time, for example 0.5, 1, 2, 4 seconds up to a maximum: **exponential backoff**. And mix in chance, the **jitter**. Otherwise a thousand clients that failed in the same second all come back in the same second, and knock the service over once more. If the answer contains `Retry-After`, then that is how long you wait.",
          "Three questions before you repeat. Is the error temporary? A 404 or a 401 will be the same next time. May the call run **twice**? Reading yes; a payment only with an idempotency key, because the first attempt may have worked although you never saw the answer. And is there still time? The whole loop belongs inside one `asyncio.timeout`, for three attempts of ten seconds each are half a minute for the person who waits."],
      c: ["key","Only temporary errors, only what may run twice, longer waits with a bit of chance, and one deadline around it all."], on: ["ext"], o: {"mem":{"l":"Retries","c":["503 at the first and second attempt","wait about 0.5 s, then about 1 s","200 at the third"],"hl":[2]}},
      f: [["ext","mem","good","wait about 0.5 s, then about 1 s"]], note: "await asyncio.sleep(random.uniform(0, min(cap, base * 2 ** attempt)))", m: ["503 at the first and second attempt","wait about 0.5 s, then about 1 s","200 at the third"] },
    { tag: "CONCEPT", n: "Async iteration", h: "How do you read a stream that waits in between?", 
      p: ["`async def pages(url): while url: data = await get(url); yield data[\"items\"]; url = data.get(\"next\")` is an **async generator**: consumed with `async for items in pages(start):`. It lets you stream paginated APIs, database cursors or websocket messages lazily, awaiting between items. Async comprehensions work too: `[x async for x in pages(u)]`. Async iterators implement `__aiter__`/`__anext__` and raise `StopAsyncIteration`.",
          "Async context managers implement `__aenter__`/`__aexit__` (or use `@contextlib.asynccontextmanager`) for resources that need awaiting on open/close: sessions, connections, locks, transactions. A subtle point: if you break out of an `async for` early, the async generator is not closed until garbage collection; wrap it with `contextlib.aclosing(pages(u))` to close deterministically (it runs the generator’s `finally`). Never leave that to chance with a database cursor."],
      c: ["key","`async for` takes item by item and waits in between. If you may leave early, use `aclosing`, so that `finally` runs at once."], on: ["prod"], o: {"mem":{"l":"Async iteration","c":["400 pages, the answer is on page 3","break inside aclosing","3 pages loaded, the connection is closed"],"hl":[2]}},
      f: [["prod","mem","good","break inside aclosing"]], note: "async with aclosing(pages(url)) as stream: async for batch in stream: ...", m: ["400 pages, the answer is on page 3","break inside aclosing","3 pages loaded, the connection is closed"] },
    { tag: "PROBLEM", n: "Blocking calls", h: "Who is holding up the whole service?", 
      p: ["Any synchronous call that waits or computes for long blocks the **entire loop**: `time.sleep`, `requests.get`, a sync DB driver (`psycopg2`), `open().read()` on a slow disk, `json.loads` of a 50 MB payload, bcrypt hashing, a tight Python loop. Symptoms: latency spikes for all users, heartbeats missed, timeouts firing late. They are hard to find by reading code because the blocking call often lives deep inside a library.",
          "Detect them with debug mode (slow callback warnings), with `py-spy dump` showing the loop thread inside a blocking call, or with tools like `aiodebug`. Fix them by switching to the async library, offloading to a thread, or chunking CPU work with `await asyncio.sleep(0)` between pieces. The lesson “Debugging & Testing asyncio” shows all of these."],
      c: ["warn","`time.sleep`, `requests`, a synchronous database driver or a long calculation in a coroutine stops every task."], bad: ["wk"], o: {"mem":{"l":"Blocking calls","c":["requests.get() takes 2 s in one handler","the loop stands still","all 300 other users wait 2 s"],"hl":[2]}},
      f: [["wk","mem","bad","the loop stands still"]], note: "r = requests.get(url)     # inside async def: nobody else gets a turn", m: ["requests.get() takes 2 s in one handler","the loop stands still","all 300 other users wait 2 s"] },
    { tag: "SOLUTION", n: "to_thread", h: "What if the library only knows sync?", 
      p: ["`await asyncio.to_thread(blocking_fn, *args)` (3.9+) runs the function in the default thread pool and awaits the result without blocking the loop; it also copies `contextvars` so request ids and tracing context follow. For CPU-bound work use a process pool: `await loop.run_in_executor(process_pool, crunch, data)`. Size pools deliberately: the default executor has `min(32, cpu+4)` threads, and every concurrent offloaded call holds one.",
          "Offloading is a bridge, not a goal. If the whole app calls a blocking SDK in every request, you are running a thread-pool server with extra steps; consider a sync framework or an async client. Use offloading for the occasional blocking dependency (a legacy SDK, file compression, image thumbnailing). And remember that a timeout does not stop the thread: you stop waiting, but it works on."],
      c: ["key","`await asyncio.to_thread(fn, …)` for calls that block; a process pool for calculating. It is a bridge, not the plan."], on: ["wk"], o: {"mem":{"l":"to_thread","c":["an old SDK that blocks for 200 ms","to_thread","the loop serves others meanwhile"],"hl":[2]}},
      f: [["wk","mem","good","to_thread"]], note: "data = await asyncio.to_thread(legacy_sdk.fetch, account_id)", m: ["an old SDK that blocks for 200 ms","to_thread","the loop serves others meanwhile"] },
    { tag: "CONCEPT", n: "Sync ↔ async", h: "How do the two worlds meet?", 
      p: ["**Sync calling async**: at a program entry point use `asyncio.run(main())`, which creates a loop, runs the coroutine, cancels leftovers and closes the loop. Do **not** call `asyncio.run` inside a running loop (RuntimeError) or per request in a sync web app (creating a loop per call is slow); from a non-loop thread talking to a running loop use `asyncio.run_coroutine_threadsafe(coro, loop).result()`. **Async calling sync**: `to_thread` for blocking calls, plain calls for fast pure functions.",
          "Libraries that offer both APIs (httpx, SQLAlchemy, redis-py) usually expose a sync and an async client; do not wrap a sync client in to_thread when an async one exists. Jupyter and this playground already run a loop, which is why top-level `await main()` works there and `asyncio.run` fails. If you need several runs in the same loop, for example in a script or a test, `asyncio.Runner` keeps it open."],
      c: ["key","At the entrance `asyncio.run`. From another thread `run_coroutine_threadsafe`. Inside a running loop simply `await`."], on: ["prod"], o: {"mem":{"l":"Sync ↔ async","c":["asyncio.run() in a notebook","a loop is running already","RuntimeError: just write await main()"],"hl":[2]}},
      f: [["prod","mem","good","a loop is running already"]], note: "asyncio.run_coroutine_threadsafe(fetch(u), loop).result(timeout=5)    # from another thread", m: ["asyncio.run() in a notebook","a loop is running already","RuntimeError: just write await main()"] },
    { tag: "PROBLEM", n: "Pitfalls", h: "What do you look for in a review?", 
      p: ["(1) **Unawaited coroutine**: `fetch(u)` without await does nothing (watch for the RuntimeWarning). (2) **Fire-and-forget tasks** without a reference may be garbage-collected, and their exceptions are only logged as “Task exception was never retrieved”. (3) **Swallowed CancelledError** breaks timeouts and shutdown. (4) **Sharing a client across event loops** (creating aiohttp sessions at import time) fails with “attached to a different loop”.",
          "(5) **asyncio.Lock across threads** does not work (use threading primitives or call_soon_threadsafe). (6) **Retries without backoff** turn an outage into a self-inflicted DDoS; use exponential backoff with jitter and a cap. (7) **Unbounded gather** of user-controlled size. (8) **Forgetting to close** sessions and generators: use `async with` everywhere. Most of these eight can be seen without running the program."],
      c: ["warn","Is every coroutine awaited, does every task have an owner, every call a timeout, every gather a limit? And who closes the client?"], bad: ["prod"], o: {"mem":{"l":"Pitfalls","c":["a review of 200 lines","look for create_task, gather, except, Session","four of the eight found"],"hl":[2]}},
      f: [["prod","mem","bad","look for create_task, gather, except, Session"]], note: "RuntimeWarning: coroutine 'fetch' was never awaited", m: ["a review of 200 lines","look for create_task, gather, except, Session","four of the eight found"] },
    { tag: "SOLUTION", n: "Shutdown", h: "What happens when the service is restarted?", 
      p: ["With every deployment the old process gets a **SIGTERM**, and some seconds later it is killed. Whoever does nothing loses the requests that were just running. The order is always the same. First take no new work: close the server, stop reading from the queue. Then let what is running finish, but only for a limited time. Then cancel the rest and **wait for it**, because only then do the `finally` blocks run. Last close the sessions and the pools of connections.",
          "In asyncio the signal sets an `Event`, and the main coroutine waits for it: `loop.add_signal_handler(signal.SIGTERM, stop.set)` on Linux and macOS. On Ctrl+C `asyncio.run` does the work for you: it cancels the main task, so its `finally` runs, and only then comes the KeyboardInterrupt. Web frameworks have a lifespan function for the same purpose. Make sure the grace period of your program is **shorter** than that of the platform; Kubernetes, for instance, waits 30 seconds by default."],
      c: ["key","Take nothing new, let the rest finish for a limited time, cancel and wait for it, then close the connections."], on: ["prod"], o: {"mem":{"l":"Shutdown","c":["SIGTERM with 12 requests running","11 finish within 10 s","1 is cancelled and tidies up"],"hl":[2]}},
      f: [["prod","mem","good","11 finish within 10 s"]], note: "done, late = await asyncio.wait(running, timeout=10); [t.cancel() for t in late]; await gather(*late, return_exceptions=True)", m: ["SIGTERM with 12 requests running","11 finish within 10 s","1 is cancelled and tidies up"] },
    { tag: "CASE", n: "Crawler", h: "How does it all fit together?", 
      p: ["Combine everything: an `asyncio.Queue` of URLs with a seen-set to avoid repeats; 10 worker tasks inside a `TaskGroup`; a per-host `Semaphore(2)`; `asyncio.timeout(10)` per fetch; retries with exponential backoff and jitter for 5xx and timeouts; an async generator parsing links that are fed back into the queue; and a global deadline after which the TaskGroup is cancelled and partial results are returned.",
          "The program `crawler.py` does this on a small imaginary website: pages with links, some of which break at the first attempt. Look at who decides the end. Workers cannot know whether another one is just about to find new links, so an empty queue is not the end. **`q.join()`** knows it, because every page is counted from `put` to `task_done`. Only when nobody holds a page any more is the work done, and then the queue is closed. Change the number of workers and the limit per host, and see which of the two slows things down."],
      c: ["key","Queue, a set of what was seen, workers in a TaskGroup, a limit per host, a timeout, retries: that is a polite crawler."], on: ["prod"], o: {"mem":{"l":"Crawler","c":["8 workers, 2 per host","the semaphore decides","all pages once, never more than 2 at the same time"],"hl":[2]}},
      f: [["prod","mem","good","the semaphore decides"]], note: "if link not in seen: seen.add(link); await q.put(link)", m: ["8 workers, 2 per host","the semaphore decides","all pages once, never more than 2 at the same time"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Almost every asyncio program in real life needs the same few parts. A **limit**: a semaphore for a known list, a queue with workers for a stream. A **deadline** around everything that waits for somebody else, and retries only within it. An **owner** for each task, best a TaskGroup. And a proper **end**: nothing new, finish, cancel, close. None of this is difficult, but each missing part shows itself only under load.",
          "The second half was about the border. Code that blocks goes into a thread by `to_thread`, calculations go into a process, and `asyncio.run` stands exactly once at the entrance. If you find yourself wrapping every second call, asyncio is perhaps the wrong tool for this service. To go deeper, look at the module Professional asyncio; for the code that runs underneath all of it, read on in CPython Internals & Performance."],
      c: ["key","Limited, with a deadline, with an owner, and properly closed."], on: ["prod"], o: {"mem":{"l":"Recap","c":["a new asyncio service","limit, deadline, owner, end?","four questions before the first release"],"hl":[2]}},
      f: [["prod","mem","good","limit, deadline, owner, end?"]], note: "Bounded, timed, owned, closed.", m: ["a new asyncio service","limit, deadline, owner, end?","four questions before the first release"],
      table: [["Need","Pattern"],["Cap in-flight calls","Semaphore"],["Huge or unbounded input","Queue(maxsize) + N workers"],["Bound time","asyncio.timeout / total deadline"],["Stream data","async generators + aclosing"],["Blocking dependency","to_thread / run_in_executor"],["Sync entry point","asyncio.run"],["Other thread → loop","run_coroutine_threadsafe"],["First results first","as_completed"],["Temporary error","backoff with jitter, inside a deadline"]] },
  ],
  code: { title: 'PYTHON', name: "crawler.py", src: `import asyncio

SITE = {f"/{i}": [f"/{2 * i + 1}", f"/{2 * i + 2}", "/0"] for i in range(20)}       # a tree, and all link home
attempts, now, most = {}, 0, 0

async def load(url):
    global now, most
    now += 1; most = max(most, now)
    try:
        await asyncio.sleep(0.002)
        attempts[url] = attempts.get(url, 0) + 1
        if url.endswith("3") and attempts[url] == 1: raise ConnectionError(url)     # breaks once
        if url == "/17": raise ConnectionError(url)                                 # always broken
        return SITE.get(url, [])
    finally: now -= 1

async def polite(url, host):
    for attempt in range(3):
        try:
            async with host, asyncio.timeout(1): return await load(url)
        except (ConnectionError, TimeoutError):
            if attempt == 2: raise
        await asyncio.sleep(0.002 * 2 ** attempt)          # wait outside of the semaphore

async def crawl(start, workers=8):
    q, seen, done, failed = asyncio.Queue(), {start}, [], []
    host = asyncio.Semaphore(2)
    async def worker():
        while True:
            try: url = await q.get()
            except asyncio.QueueShutDown: return
            try:
                for link in await polite(url, host):
                    if link not in seen:
                        seen.add(link); await q.put(link)
                done.append(url)
            except ConnectionError: failed.append(url)
            finally: q.task_done()
    await q.put(start)
    async with asyncio.TaskGroup() as tg:
        for _ in range(workers): tg.create_task(worker())
        await q.join()                                     # nobody holds a page any more
        q.shutdown()                                       # 3.13: the workers go home
    return done, failed

async def main():
    done, failed = await crawl("/0")
    print(len(done), "pages, each once:", len(done) == len(set(done)), " failed:", failed)
    print("tries for /3:", attempts["/3"], " for /17:", attempts["/17"], " most at once:", most)

await main()`, out: `38 pages, each once: True  failed: ['/17']
tries for /3: 2  for /17: 3  most at once: 2
` },
  codes: [{ title: 'PYTHON', name: "shutdown.py", src: `import asyncio, random

async def service(stop, log):
    running = set()
    async def request(n, seconds):
        try:
            await asyncio.sleep(seconds); log.append(f"{n} finished")
        except asyncio.CancelledError:
            log.append(f"{n} rolled back"); raise
    for n, seconds in enumerate([0.01, 0.02, 5]):
        t = asyncio.create_task(request(n, seconds)); running.add(t); t.add_done_callback(running.discard)
    await stop.wait()                                      # in real life SIGTERM sets this
    log.append("nothing new")
    done, late = await asyncio.wait(running, timeout=0.2)  # a limited time for the rest
    for t in late: t.cancel()
    await asyncio.gather(*late, return_exceptions=True)    # so that they can tidy up
    log.append("connections closed")

def waits(seed, attempts, base=0.5, cap=4):
    rng = random.Random(seed)
    return [rng.uniform(0, min(cap, base * 2 ** a)) for a in range(attempts)]

async def main():
    stop, log = asyncio.Event(), []
    asyncio.get_running_loop().call_later(0.005, stop.set)
    await service(stop, log)
    print(log)

    limits = [min(4, 0.5 * 2 ** a) for a in range(5)]
    print("limits:", limits, " kept:", all(w <= m for w, m in zip(waits(1, 5), limits)))
    print("two clients wait the same:", waits(1, 5) == waits(2, 5))

    async def call(name, ms):
        await asyncio.sleep(ms / 1000); return name
    tasks = {asyncio.create_task(call(n, ms)): n for n, ms in [("slow", 60), ("quick", 5), ("middle", 30)]}
    order = []
    async for t in asyncio.as_completed(tasks): order.append(tasks[t])   # 3.13: your own tasks
    print(order)

await main()`, out: `['nothing new', '0 finished', '1 finished', '2 rolled back', 'connections closed']
limits: [0.5, 1.0, 2.0, 4, 4]  kept: True
two clients wait the same: False
['quick', 'middle', 'slow']
` }, { title: 'PYTHON', name: "bridge.py", local: "needs real threads", src: `import asyncio, threading, time

def old_sdk(x):
    time.sleep(0.1)                                        # blocks its thread
    return x * 2

async def ticks(log):
    while True:
        log.append(1); await asyncio.sleep(0.01)

async def main():
    log = []
    ticker = asyncio.create_task(ticks(log)); await asyncio.sleep(0)
    before = len(log); old_sdk(1)
    print("turns while it blocks:", len(log) - before)
    before = len(log); r = await asyncio.to_thread(old_sdk, 21)
    print("with to_thread:", r, " others had turns:", len(log) - before >= 2)
    ticker.cancel()

    loop, answers = asyncio.get_running_loop(), []
    async def double(x): await asyncio.sleep(0); return x * 2
    def outside():                                         # another thread asks the loop
        answers.append(asyncio.run_coroutine_threadsafe(double(4), loop).result(timeout=5))
    t = threading.Thread(target=outside); t.start()
    await asyncio.to_thread(t.join)
    print("from another thread:", answers)
    c = double(1)
    try: asyncio.run(c)
    except RuntimeError as e: print(e); c.close()

asyncio.run(main())`, out: `turns while it blocks: 0
with to_thread: 42  others had turns: True
from another thread: [8]
asyncio.run() cannot be called from a running event loop
` }],
  quiz: [["Which pattern keeps memory flat for an unbounded stream of work?",["gather with a Semaphore","Queue(maxsize) + N worker tasks","One task per item"],1,"Only N tasks exist; put() applies backpressure."],["How should a coroutine call a blocking SDK function?",["Call it directly","await asyncio.to_thread(fn, ...)","asyncio.run(fn())"],1,"Direct calls freeze the loop."],["You break out of async for over an async generator. To close it deterministically…",["Do nothing","Wrap it in contextlib.aclosing","Call next() again"],1,"aclosing runs its finally block."]],
  cheat: ["A list: `async with sem:` around each call. A stream: `asyncio.Queue(maxsize=100)` and N workers.","End of the workers: `await q.join()`, then `q.shutdown()` (3.13) or cancel them.","`async with asyncio.timeout(3):` around all steps together. It works by cancelling.","Results as soon as they are ready: `async for t in asyncio.as_completed(tasks)` (3.13).","Retry: only temporary errors, only what may run twice; `uniform(0, min(cap, base * 2 ** n))`.","`await asyncio.to_thread(fn, x)` if it blocks; `loop.run_in_executor(processes, fn, x)` if it calculates.","Leaving `async for` early: `async with contextlib.aclosing(gen()) as s:`.","End: nothing new → `asyncio.wait(running, timeout=10)` → cancel the rest and await it → close."],
}),
/* == end async-patterns == */
/* == asyncio-internals == */
'asyncio-internals': lesson({
  min: 36,
  learn: ["Explain the event loop as a scheduler of ready callbacks and I/O","Distinguish coroutine functions, coroutine objects, tasks and futures","Explain what await actually does (suspension and resumption)","Run work concurrently with create_task, gather and TaskGroup","Cancel tasks correctly and understand CancelledError","Avoid lost tasks, sequential awaits and blocking the loop"],
  met: ["Input", "Operation", "Result"],
  boxes: [["loop","Event loop","gear","ready queue + selector"],["coro","Coroutine","code","async def → object"],["task","Task","play","drives a coroutine"],["fut","Future","clock","result placeholder"],["io","Selector / I/O","globe","sockets, timers"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Why asyncio", h: "How does one thread serve ten thousand connections?", 
      p: ["Most server work is **waiting**: for a database, an HTTP API, a client socket. A thread per connection costs memory and context switches, and races require locks. asyncio instead runs **one thread** with an **event loop** that switches between many tasks **only at `await` points**, where a task says “I am waiting on something; run others meanwhile”. With non-blocking sockets and an OS selector (epoll/kqueue/IOCP), a single loop can handle tens of thousands of concurrent connections.",
          "The price: concurrency is **cooperative**. A task runs uninterrupted until it awaits, so any CPU-heavy or blocking call (`time.sleep`, `requests.get`, a 2-second JSON parse) freezes every other task. Async code also needs async libraries all the way down (aiohttp/httpx, asyncpg, aiofiles), which is why mixing sync and async is a big theme in the next lesson."],
      c: ["key","One thread, many tasks, and they change over only at an `await`. Excellent for waiting, deadly for blocking."], on: ["loop"], o: {"mem":{"l":"Why asyncio","c":["10,000 open connections","10,000 threads or 10,000 small objects","one thread with an event loop"],"hl":[2]}},
      f: [["loop","mem","good","10,000 threads or 10,000 small objects"]], note: "10,000 sockets: threads = 10,000 stacks   ·   asyncio = 1 thread + 10,000 small task objects", m: ["10,000 open connections","10,000 threads or 10,000 small objects","one thread with an event loop"] },
    { tag: "THEORY", n: "Coroutines", h: "What happens when you call an async function?", 
      p: ["`async def fetch(): ...` defines a **coroutine function**. Calling it does **not run any code**: `fetch()` returns a **coroutine object**, a suspended computation similar to a generator. The body runs only when something drives it: `await fetch()` inside another coroutine, `asyncio.create_task(fetch())`, or `asyncio.run(fetch())` at the top. Forgetting to await gives the famous `RuntimeWarning: coroutine ... was never awaited` and the work silently never happens.",
          "Under the hood coroutines are built on the same machinery as generators: `await x` delegates to `x.__await__()`, which yields up to the driver. The loop’s Task calls `coro.send(None)` to advance it; when the coroutine needs to wait, it yields a **Future** up the chain to the Task, which registers a callback to resume when that future completes. That is the whole trick."],
      c: ["key","The call only returns a coroutine object. The body runs when somebody awaits it or makes a Task of it."], on: ["coro"], o: {"mem":{"l":"Coroutines","c":["c = fetch()","nothing printed yet","await c: now the body runs"],"hl":[2]}},
      f: [["coro","mem","good","nothing printed yet"]], note: "c = fetch();  result = await c", m: ["c = fetch()","nothing printed yet","await c: now the body runs"] },
    { tag: "CONCEPT", n: "Tasks & futures", h: "Who drives a coroutine?", 
      p: ["A **Future** is a placeholder for a result that does not exist yet: it has `set_result`, `set_exception`, `done()`, `result()` and callbacks. Low-level code (transports, `loop.run_in_executor`, timers) creates futures and resolves them later. A **Task** is a Future subclass that **wraps a coroutine and drives it**: each “step” calls `coro.send()`; if the coroutine yields a pending future, the task adds a done-callback on it and steps again when it resolves. When the coroutine returns, the task’s own result is set.",
          "`asyncio.create_task(coro)` schedules a task to start on the **next loop iteration** and returns immediately; that is how you get concurrency. `await coro` directly runs the coroutine **inline** in the current task: no new task, no concurrency. Holding a reference to created tasks matters: the loop keeps only **weak references**, so an unreferenced task can be garbage-collected mid-flight (keep them in a set or use TaskGroup)."],
      c: ["key","A Future is an empty box for a result. A Task is a Future that drives a coroutine. Only `create_task` brings concurrency."], on: ["task"], o: {"mem":{"l":"Tasks & futures","c":["await job()","inline, in the same task","create_task(job()): beside it"],"hl":[2]}},
      f: [["task","mem","good","inline, in the same task"]], note: "t = asyncio.create_task(job()); background.add(t); t.add_done_callback(background.discard)", m: ["await job()","inline, in the same task","create_task(job()): beside it"] },
    { tag: "CONCEPT", n: "The loop", h: "What does the event loop do all day?", 
      p: ["Each iteration the loop: (1) runs all **ready callbacks** (task steps, `call_soon` callbacks) in FIFO order; (2) computes how long it may sleep (until the nearest scheduled timer, or zero if callbacks are ready); (3) calls the **selector** (`epoll`, `kqueue`, IOCP) with that timeout to learn which sockets are readable or writable; (4) turns ready I/O and due timers into callbacks, which typically resolve futures, whose done-callbacks schedule the waiting tasks’ next steps. Repeat.",
          "`asyncio.sleep(0)` is special: it yields once without waiting, letting other ready tasks run (a manual “yield point” in long loops). `loop.call_later(delay, cb)` schedules timers; `asyncio.sleep(d)` is a future resolved by such a timer. Debug mode (`asyncio.run(main(), debug=True)` or `PYTHONASYNCIODEBUG=1`) logs callbacks that run longer than 100 ms, the best tool to find accidental blocking. Nothing else decides who runs next."],
      c: ["key","Run what is ready, ask the selector until the next timer, wake whose Future is resolved. Then again."], on: ["loop"], o: {"mem":{"l":"The loop","c":["2 ready callbacks, a timer in 3 s","run both, then select(timeout=3)","woken by a socket or by the timer"],"hl":[2]}},
      f: [["loop","mem","good","run both, then select(timeout=3)"]], note: "asyncio.run(main(), debug=True)   # Executing <Task ...> took 0.512 seconds", m: ["2 ready callbacks, a timer in 3 s","run both, then select(timeout=3)","woken by a socket or by the timer"] },
    { tag: "PROBLEM", n: "Sequential awaits", h: "Why is this async code slow?", 
      p: ["`for url in urls: data.append(await fetch(url))` looks async but runs **one request at a time**: each await finishes before the next starts. Ten 1-second calls take 10 seconds. Concurrency only happens when **multiple tasks exist at once**. This is the most common asyncio performance bug in code reviews. It is asynchronous, but it is not concurrent.",
          "The fix is to create all tasks first, then wait: `await asyncio.gather(*(fetch(u) for u in urls))` or a TaskGroup. If the list is huge (100,000 URLs), unbounded concurrency overwhelms the remote service or your file descriptors; bound it with a `Semaphore` or a worker pool of N tasks reading from an `asyncio.Queue` (next lesson). Only keep awaits one after the other when each step needs the result of the one before."],
      c: ["warn","`await` in a for loop waits for one after the other. Make the tasks first, then wait for all."], bad: ["task"], o: {"mem":{"l":"Sequential awaits","c":["10 calls of 1 s each","for … await: 10 s","gather: 1 s"],"hl":[2]}},
      f: [["task","mem","bad","for … await: 10 s"]], note: "for u in urls: await fetch(u)     →     await asyncio.gather(*map(fetch, urls))", m: ["10 calls of 1 s each","for … await: 10 s","gather: 1 s"] },
    { tag: "SOLUTION", n: "gather & TaskGroup", h: "What happens to the others if one fails?", 
      p: ["`asyncio.gather(*aws)` wraps each awaitable in a task, waits for all, and returns results **in argument order**. By default the first exception propagates to the awaiting code, but the **other tasks keep running** (they are not cancelled), which can leak work. `return_exceptions=True` returns exceptions as values instead. **`asyncio.TaskGroup`** (3.11+) is the structured alternative: `async with asyncio.TaskGroup() as tg: t1 = tg.create_task(a()); t2 = tg.create_task(b())`. The block waits for all tasks; if any fails, the **others are cancelled** and errors are raised together as an `ExceptionGroup`.",
          "Prefer TaskGroup in new code: no orphan tasks, no forgotten exceptions, and a clear scope in which tasks live (“structured concurrency”, the same idea as Trio nurseries). Use `gather(..., return_exceptions=True)` when you deliberately want best-effort results from independent calls. With `except*` you then handle the errors of the group by type. The module Professional asyncio has a whole lesson on this way of building."],
      c: ["key","TaskGroup: waits for all, cancels the rest at the first error, raises an ExceptionGroup. gather: the rest runs on."], on: ["task"], o: {"mem":{"l":"gather & TaskGroup","c":["three tasks, the second fails","TaskGroup cancels the others","ExceptionGroup with one ValueError"],"hl":[2]}},
      f: [["task","mem","good","TaskGroup cancels the others"]], note: "async with asyncio.TaskGroup() as tg: tasks = [tg.create_task(fetch(u)) for u in urls]", m: ["three tasks, the second fails","TaskGroup cancels the others","ExceptionGroup with one ValueError"] },
    { tag: "PROBLEM", n: "Lost tasks", h: "Where does the error of a forgotten task go?", 
      p: ["`asyncio.create_task(send_mail(user))`, and on you go. Two things can happen to such a task that nobody keeps. First, the loop holds it only by a **weak reference**: if nobody else holds it either, the garbage collector may take it in the middle of its work, and the mail is never sent. Second, its exception goes nowhere. Python can only report it when the task object is deleted: “Task exception was never retrieved”, perhaps much later and far away from the cause.",
          "And at the end of the program `asyncio.run` **cancels** everything that is still running. A task that was started just before the end often does not even get to its first line of work. So each task needs an owner: the best is a TaskGroup, which cannot be left before all its tasks have ended. For real background work keep a set, and add a callback that removes the task and logs its error. If the work must not get lost at all, it belongs in a queue outside of the process."],
      c: ["warn","A task without an owner can disappear, fail silently, or be cancelled at the end. TaskGroup, or a set plus a callback that looks at the error."], bad: ["task"], o: {"mem":{"l":"Lost tasks","c":["create_task(send_mail()) without a name","ConnectionError inside","nobody hears of it"],"hl":[2]}},
      f: [["task","mem","bad","ConnectionError inside"]], note: "def done(t): tasks.discard(t); t.cancelled() or t.exception() and log.error(\"failed\", exc_info=t.exception())", m: ["create_task(send_mail()) without a name","ConnectionError inside","nobody hears of it"] },
    { tag: "CONCEPT", n: "Cancellation", h: "How do you stop a task?", 
      p: ["`task.cancel()` requests cancellation: the next time the task resumes, a **`CancelledError` is raised at its current await**. The coroutine can catch it to clean up (close connections, roll back), but it should **re-raise**: swallowing it breaks `TaskGroup`, `timeout()` and shutdown, which rely on the error propagating. `CancelledError` derives from **`BaseException`** (since 3.8) precisely so that `except Exception:` does not swallow it accidentally.",
          "Cleanup belongs in `try/finally` or `async with`, which run on cancellation too. Use `asyncio.shield(aw)` to protect an inner operation from an outer cancellation (the outer await is still cancelled, the inner work continues), for example to finish committing a transaction. Timeouts are cancellation in disguise: `async with asyncio.timeout(2):` cancels the block and converts the error to `TimeoutError` at the boundary."],
      c: ["warn","Catch `CancelledError` only to tidy up, and then raise it again. It is a BaseException, so `except Exception` leaves it alone."], bad: ["fut"], o: {"mem":{"l":"Cancellation","c":["t.cancel() while it sleeps","CancelledError at its await","finally runs, then the task is cancelled"],"hl":[2]}},
      f: [["fut","mem","bad","CancelledError at its await"]], note: "try: await job()  except asyncio.CancelledError: await rollback(); raise", m: ["t.cancel() while it sleeps","CancelledError at its await","finally runs, then the task is cancelled"] },
    { tag: "CASE", n: "Under the hood", h: "Can you build an event loop yourself?", 
      p: ["To demystify asyncio, build a 30-line scheduler: tasks are generators; `yield (\"sleep\", 0.1)` means “wake me later”; the loop keeps a ready deque and a heap of `(wake_time, task)` timers; each iteration it runs ready tasks with `next()`, pushes sleepers into the heap, and moves due timers back to ready. Real asyncio replaces generators with coroutines and futures and adds the I/O selector, but the shape is identical.",
          "This model explains real behaviour: why a task that never awaits starves others (it never returns control to the loop), why `sleep(0)` helps (it yields once), why order of output depends on timers, and why there are no data races between awaits (only one task runs at a time). The code tab builds this toy loop and then runs the same program with real asyncio for comparison."],
      c: ["key","Ready queue, timers and selector: that is an event loop. Tasks are functions that can pause and go on."], on: ["loop"], o: {"mem":{"l":"Under the hood","c":["yield (\"sleep\", 0.1)","into the heap of timers","back to ready when it is due"],"hl":[2]}},
      f: [["loop","mem","good","into the heap of timers"]], note: "while ready or timers: run what is ready; put each where its yield says", m: ["yield (\"sleep\", 0.1)","into the heap of timers","back to ready when it is due"] },
    { tag: "VERSION", n: "Eager tasks", h: "Must every task go through the queue?", v: "Python 3.12", 
      p: ["Normally a new task does not start at once: it is put into the ready queue and begins in the next round of the loop. Often that is wasted. If the value is in the cache already, the coroutine returns without ever waiting, and the detour through the queue costs more than the work. With `asyncio.eager_task_factory` (3.12) a task **begins immediately**, inside `create_task`, and runs up to its first real wait. Whoever finishes before that never sees the loop.",
          "You switch it on for the whole loop: `loop.set_task_factory(asyncio.eager_task_factory)`; since 3.14 also for a single task with `create_task(coro, eager_start=True)`. With many cache hits this can be clearly faster. But it changes the **order**: lines of the new task run before the line after `create_task`. Code that quietly relied on “it starts only when I await” may break. So measure first, run your tests with it, and do not switch it on inside a library."],
      c: ["key","Eager tasks begin inside `create_task` and run to the first real wait. Quicker for cache hits, but the order changes."], on: ["task"], o: {"mem":{"l":"Eager tasks","c":["create_task(get(\"in the cache\"))","eager: runs at once","done before create_task returns"],"hl":[2]}},
      f: [["task","mem","good","eager: runs at once"]], note: "t = asyncio.create_task(get(key), eager_start=True); t.done()   # perhaps True already (3.14)", m: ["create_task(get(\"in the cache\"))","eager: runs at once","done before create_task returns"] },
    { tag: "VERSION", n: "Newer versions", h: "What has changed around the loop?", v: "Python 3.14", 
      p: ["Older examples begin with `loop = asyncio.get_event_loop()` and `loop.run_until_complete(main())`. Since 3.14 `get_event_loop()` raises a **RuntimeError** if no loop is running or set; it does not create one any more. Use `asyncio.run(main())` at the entrance, and `asyncio.get_running_loop()` inside a coroutine. Several entries into the same loop, for instance in tests, are the job of `asyncio.Runner` (3.11). The policies, `set_event_loop_policy` and its relatives, are deprecated and go in 3.16; pass `loop_factory=` to `run` instead.",
          "3.14 also lets you look into a running program. `python -m asyncio ps 1234` lists all tasks of the process with that number, and `pstree` draws who waits for whom. Nothing must be installed or switched on for this, and the process goes on running. So the question “where does it hang?” has an answer even in production. And 3.15 gives the TaskGroup a method **`cancel()`**: it ends the group early and quietly, for example as soon as the first answer is good enough."],
      c: ["key","`asyncio.run` and `get_running_loop`, never `get_event_loop`. `python -m asyncio pstree <pid>` shows who waits for whom."], on: ["loop"], o: {"mem":{"l":"Newer versions","c":["a service hangs, process 1234","python -m asyncio pstree 1234","40 tasks wait for the same lock"],"hl":[2]}},
      f: [["loop","mem","good","python -m asyncio pstree 1234"]], note: "asyncio.run(main(), loop_factory=uvloop.new_event_loop)   # instead of a policy", m: ["a service hangs, process 1234","python -m asyncio pstree 1234","40 tasks wait for the same lock"] },
    { tag: "TRADE-OFF", n: "Async or not", h: "When is asyncio the wrong tool?", 
      p: ["Good fits: high-concurrency network services (APIs, gateways, websockets, chat), scrapers and crawlers, fan-out to many backends, anything with long-lived connections. Poor fits: CPU-bound processing (no parallelism), codebases built on blocking libraries (every call needs `to_thread`), simple scripts that call three APIs (a thread pool is simpler). The “function colour” problem is real: async functions can only be awaited from async functions, so asyncio tends to spread through a codebase.",
          "Frameworks pick for you: FastAPI/Starlette and aiohttp are async-first; Django supports async views but most ORM use is still sync-wrapped; Flask is sync. In interviews, show you can name the cost (colouring, blocking hazards, debugging stack traces across tasks) as well as the benefit. A small internal service with twenty users gains nothing from it."],
      c: ["key","Very good for many connections with async libraries. The price: two kinds of functions, and every blocking call hurts."], on: ["loop"], o: {"mem":{"l":"Async or not","c":["3 API calls in a script","a thread pool is simpler","10,000 websockets: asyncio"],"hl":[2]}},
      f: [["loop","mem","good","a thread pool is simpler"]], note: "CPU-heavy → processes  ·  blocking SDK → threads  ·  10k sockets with async libraries → asyncio", m: ["3 API calls in a script","a thread pool is simpler","10,000 websockets: asyncio"] },
    { tag: "INTERVIEW", n: "Interview questions", h: "Can there be races with only one thread?", 
      p: ["“What is the difference between a coroutine and a task?” A coroutine is a suspended function; a task schedules and drives one concurrently. “What happens if you call `time.sleep(1)` in a coroutine?” The whole loop freezes for a second: no other task runs. “How do you run blocking code?” `await asyncio.to_thread(fn, *args)` or `loop.run_in_executor`. “gather vs TaskGroup?” Ordering, cancellation on failure, ExceptionGroup.",
          "“Is asyncio code thread-safe?” Asyncio objects are not thread-safe; from another thread use `loop.call_soon_threadsafe` or `asyncio.run_coroutine_threadsafe`. “Can there be races?” Yes, between awaits: `balance = await get(); await set(balance - x)` interleaves with other tasks, so use `asyncio.Lock` around such read-modify-write sequences. Say the rule aloud: between two awaits nobody disturbs you, at an await everybody may."],
      c: ["key","Races exist wherever an `await` lies between reading and writing. And asyncio objects belong to one thread."], on: ["coro"], o: {"mem":{"l":"Interview questions","c":["two withdrawals, 100 in the account","both read 100, then await","one withdrawal is lost"],"hl":[2]}},
      f: [["coro","mem","good","both read 100, then await"]], note: "async with lock: bal = await get_balance(); await set_balance(bal - x)", m: ["two withdrawals, 100 in the account","both read 100, then await","one withdrawal is lost"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["A coroutine is a function that can pause. It does nothing on its own; a **Task** drives it, and the **loop** decides whose turn it is: run what is ready, ask the selector, wake those whose Future is resolved. Everything happens in one thread, and it changes over only at an `await` that really has to wait. From this follow all the rules: never block, make tasks if things should overlap, and take care with data around an await.",
          "Give each task an owner. `TaskGroup` is the normal case, because it waits for all, passes errors on and leaves nothing behind. `gather(return_exceptions=True)` is for calls that are independent of each other. Cancelling means: an error at the await, tidying up, raising it again. The next lesson takes this into practice: limits, timeouts, queues, and the bridge to code that blocks. The module Professional asyncio goes on from there."],
      c: ["key","One thread, many waits, and every change of task is visible in the code: it is written `await`."], on: ["loop"], o: {"mem":{"l":"Recap","c":["overlap wanted?","create_task in a TaskGroup","all done or all cancelled"],"hl":[2]}},
      f: [["loop","mem","good","create_task in a TaskGroup"]], note: "async with asyncio.TaskGroup() as tg: ...", m: ["overlap wanted?","create_task in a TaskGroup","all done or all cancelled"],
      table: [["Concept","Meaning"],["coroutine object","suspended async def call, runs when driven"],["Future","placeholder resolved later"],["Task","Future that drives a coroutine; create_task = concurrency"],["Loop iteration","ready callbacks → selector → wake tasks"],["gather","ordered results; siblings keep running on error"],["TaskGroup","structured; cancels siblings; ExceptionGroup"],["cancel()","CancelledError at the await; clean up and re-raise"],["eager_start=True (3.14)","begins inside create_task"]] },
  ],
  code: { title: 'PYTHON', name: "toy_loop.py", src: `import heapq
from collections import deque

def toy_run(tasks):
    """An event loop in twenty lines: generators instead of coroutines, and a clock that jumps."""
    ready, timers, now, seq = deque(tasks), [], 0.0, 0
    while ready or timers:
        if not ready:                              # nobody is ready: on to the next timer
            now, _, task = heapq.heappop(timers)
            ready.append(task)
        task = ready.popleft()
        try: op, arg = next(task)                  # one step, up to the next yield
        except StopIteration: continue             # the task has ended
        if op == "sleep":
            seq += 1
            heapq.heappush(timers, (now + arg, seq, task))
        elif op == "time":
            print(f"{now:.1f}", arg)
            ready.append(task)

def worker(name, delays):
    for d in delays:
        yield "time", f"{name} sleeps {d}"
        yield "sleep", d
    yield "time", f"{name} done"

toy_run([worker("A", [0.2, 0.1]), worker("B", [0.1])])

class Steps:                                       # and this is what \`await\` really does
    def __await__(self):
        got = yield "please wake me"               # goes up to whoever drives the coroutine
        return got * 2
async def outer(): return await Steps() + 1
c = outer()
print(c.send(None))                                # the loop does exactly this
try: c.send(20)
except StopIteration as e: print("result", e.value)`, out: `0.0 A sleeps 0.2
0.0 B sleeps 0.1
0.1 B done
0.2 A sleeps 0.1
0.3 A done
please wake me
result 41
` },
  codes: [{ title: 'PYTHON', name: "main.py", src: `import asyncio, time

async def job(name, delay, log):
    log.append(f"start {name}")
    await asyncio.sleep(delay)
    log.append(f"end {name}")
    return name.upper()

async def main():
    jobs, log = [("a", 0.10), ("b", 0.05)], []
    t = time.perf_counter()
    for n, d in jobs: await job(n, d, log)               # one after the other
    one_by_one = time.perf_counter() - t
    print(log)

    log.clear(); t = time.perf_counter()
    async with asyncio.TaskGroup() as tg:                # side by side
        tasks = [tg.create_task(job(n, d, log)) for n, d in jobs]
    print(log, [x.result() for x in tasks], "quicker:", time.perf_counter() - t < one_by_one)

    async def fails(): raise ValueError("broken")
    log.clear()
    try:
        async with asyncio.TaskGroup() as tg:
            other = tg.create_task(job("other", 5, log)); tg.create_task(fails())
    except* ValueError as group:
        print("group:", group.exceptions, "other cancelled:", other.cancelled(), log)

    async def careful():
        try: await asyncio.sleep(5)
        finally: print("tidied up")
    t1 = asyncio.create_task(careful())
    await asyncio.sleep(0)
    t1.cancel()
    try: await t1
    except asyncio.CancelledError: print("cancelled:", t1.cancelled())

await main()`, out: `['start a', 'end a', 'start b', 'end b']
['start a', 'start b', 'end b', 'end a'] ['A', 'B'] quicker: True
group: (ValueError('broken'),) other cancelled: True ['start other']
tidied up
cancelled: True
` }, { title: 'PYTHON', name: "eager.py", src: `import asyncio, gc

cache = {"a": 1}
async def get(key):
    if key not in cache:
        await asyncio.sleep(0.01)
        cache[key] = len(cache) + 1
    return cache[key]

async def main():
    normal = asyncio.create_task(get("a"))
    eager = asyncio.create_task(get("a"), eager_start=True)             # 3.14
    print("normal done:", normal.done(), " eager done:", eager.done())
    miss = asyncio.create_task(get("b"), eager_start=True)
    print("not in the cache:", miss.done(), await miss, await normal)

    heard = []                                                          # an error nobody asks for
    asyncio.get_running_loop().set_exception_handler(lambda *args: heard.append(repr(args[-1]["exception"])))
    async def lost(): raise ConnectionError("no mail server")
    asyncio.create_task(lost())
    await asyncio.sleep(0.01); gc.collect()
    print("only the loop hears:", heard)

    tasks, errors = set(), []                                           # the same with an owner
    def done(t):
        tasks.discard(t)
        if not t.cancelled() and t.exception(): errors.append(repr(t.exception()))
    t = asyncio.create_task(lost()); tasks.add(t); t.add_done_callback(done)
    await asyncio.sleep(0.01)
    print(errors, len(tasks))

await main()`, out: `normal done: False  eager done: True
not in the cache: False 2 1
only the loop hears: ["ConnectionError('no mail server')"]
["ConnectionError('no mail server')"] 0
` }],
  quiz: [["What does calling an async def function do?",["Runs it to the first await","Returns a coroutine object without running the body","Starts a Task"],1,"Nothing runs until awaited or wrapped in a task."],["for u in urls: await fetch(u) runs the fetches…",["concurrently","one after another","in threads"],1,"Create tasks first: gather or TaskGroup."],["When one TaskGroup task fails, the others…",["keep running","are cancelled; errors raised as ExceptionGroup","are retried"],1,"Structured concurrency."]],
  cheat: ["`f()` of an `async def` returns only a coroutine object. `await f()` runs it inline, `create_task(f())` beside you.","Loop: run what is ready → selector until the next timer → wake the waiting tasks. Changes only at `await`.","Side by side: `async with asyncio.TaskGroup() as tg: t = tg.create_task(f())`, then `t.result()`.","`gather(*aws)`: results in the order of the arguments; `return_exceptions=True` gives errors as values.","Each task needs an owner (TaskGroup or a set), or it disappears together with its error.","`t.cancel()` → `CancelledError` at the await → tidy up in `finally` → raise again.","Race: an `await` between reading and writing. `async with asyncio.Lock()` around both.","Start: `asyncio.run(main())`. Inside: `get_running_loop()`. Where does it hang? `python -m asyncio pstree <pid>` (3.14)."],
}),
/* == end asyncio-internals == */
};
