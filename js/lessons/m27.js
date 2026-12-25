import { lesson } from '../mk.js';

export default {
/* == multiprocessing-deep == */
'multiprocessing-deep': lesson({
  min: 32,
  learn: ["Say when processes help and threads do not","Compare spawn, fork and forkserver, and know the default of your platform","Explain why the `__main__` guard is needed","Predict what can be sent to another process and what cannot","Pass results through a queue without a deadlock","Notice a child that has failed or was killed"],
  met: ["Input", "Operation", "Result"],
  boxes: [["parent","Parent","server","your program"],["child","Child","gear","its own interpreter and memory"],["pipe","Pickle","layers","bytes between the two"],["start","Start method","bolt","spawn, fork, forkserver"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The photo archive", h: "Why do eight threads not help here?", 
      p: ["An archive has 400 old photos. For each one the program computes a fingerprint, so that doubles can be found. The function is written in Python and needs one second per photo. The computer has eight cores. With eight threads the run still takes about 400 seconds, since the GIL lets only one thread at a time execute Python. Seven cores have nothing to do, although the work could easily be divided.",
          "Eight processes have eight interpreters, and each has a GIL of its own. Now eight photos are done at the same time, and the run takes a little more than 50 seconds. The price is in the words “of its own”: a process shares nothing with the others by itself. Everything it needs has to be sent to it, and everything it finds has to be sent back. This lesson is about that border."],
      c: ["key","Calculating in Python: processes. Waiting for the network: threads or asyncio."], on: ["parent"], o: {"mem":{"l":"The photo archive","c":["400 photos, 1 s each","8 processes","about 50 s instead of 400 s"],"hl":[2]}},
      f: [["parent","mem","good","8 processes"]], note: "Process(target=fingerprint, args=(photo,))", m: ["400 photos, 1 s each","8 processes","about 50 s instead of 400 s"] },
    { tag: "THEORY", n: "Two memories", h: "Why is the list still empty?", 
      p: ["Every beginner writes this program once: a global list `found = []`, a function that appends to it, and a `Process` that runs the function. After `join()` the parent prints the list, and it is empty. No error appears. The child has done its work, but on a list of its own, in its own memory. When the child ended, that list was gone. With a thread the same program would have worked.",
          "The operating system separates the memory of processes. The same variable name in both, even the same address, means two different places. So changes never travel by themselves, in neither direction. If the parent changes a setting after the start, the child does not see it. That is a nuisance for sharing, but it also protects: two processes cannot have a race on a normal Python object, and a crash in one does not damage the memory of the other."],
      c: ["key","A child changes its own copy. Results must be sent back."], on: ["child"], o: {"mem":{"l":"Two memories","c":["found = []","the child appends \"a.jpg\"","parent: [], child: [\"a.jpg\"]"],"hl":[2]}},
      f: [["child","mem","good","the child appends \"a.jpg\""]], note: "found.append(photo)   # in the child only", m: ["found = []","the child appends \"a.jpg\"","parent: [], child: [\"a.jpg\"]"] },
    { tag: "CONCEPT", n: "Three ways to start", h: "What does the child know when it begins?", 
      p: ["With **spawn** a completely new Python starts. It knows nothing, imports your main file again, and gets the function and its arguments as bytes. With **fork** the operating system doubles the running parent, with all its variables. This is quick, because the memory pages are only copied when somebody writes to them. With **forkserver** a small clean helper process is started once, and each new child is a fork of this helper, not of your program.",
          "So spawn is the slowest and the cleanest, fork the quickest and the most dangerous, and forkserver lies between them. On Windows there is only spawn. On macOS spawn has been the default since 3.8. On Linux it was fork for decades. Which one is in use, `multiprocessing.get_start_method()` tells you. A library should not change it for everybody. It takes a context: `ctx = mp.get_context(\"spawn\")` and then `ctx.Process(...)`."],
      c: ["key","spawn: new and empty. fork: a copy of you. forkserver: a copy of a clean helper."], on: ["start"], o: {"mem":{"l":"Three ways to start","c":["Linux, Windows, macOS","get_start_method()","forkserver, spawn, spawn"],"hl":[2]}},
      f: [["start","mem","good","get_start_method()"]], note: "ctx = multiprocessing.get_context(\"spawn\")", m: ["Linux, Windows, macOS","get_start_method()","forkserver, spawn, spawn"],
      table: [["Method","Child begins with","Where"],["spawn","a new interpreter, imports main again","default on Windows and macOS"],["forkserver","a copy of a clean helper, imports main again","default on Linux since 3.14"],["fork","a copy of everything in the parent","Linux default until 3.13, never on Windows"]] },
    { tag: "VERSION", n: "The new default", h: "What broke with Python 3.14 on Linux?", v: "Python 3.14", 
      p: ["Since 3.14 forkserver is the default on Linux. Programs that ran for years suddenly fail there with a `PicklingError`, or a global variable has its old value. They relied on fork without knowing it. With fork, the child had everything: open connections, a loaded table, a lambda as target. With forkserver it has only what is imported or sent, exactly as on Windows and macOS. Code that already ran on Windows needs no change.",
          "The right repair is to pass the values as arguments or to set them in an initializer. If there is no time for that, `mp.get_context(\"fork\")` brings back the old way for this one place. The helper process can import large modules in advance: `mp.set_forkserver_preload([\"numpy\"])`. All later children then have them at once. One detail for containers: since 3.15.1 spawn is used if there is no writable temporary directory."],
      c: ["warn","“Works on 3.13, PicklingError on 3.14” nearly always means: the code relied on fork."], on: ["start"], o: {"mem":{"l":"The new default","c":["global table, set in the parent","child on Linux 3.14","the table is missing"],"hl":[2]}},
      f: [["start","mem","good","child on Linux 3.14"]], note: "multiprocessing.set_forkserver_preload([\"numpy\"])", m: ["global table, set in the parent","child on Linux 3.14","the table is missing"] },
    { tag: "PROBLEM", n: "The lock from the past", h: "Why is fork dangerous with threads?", 
      p: ["Fork doubles the memory, but only one thread: the one that called fork. Imagine that another thread of the parent is just writing to a queue and holds its lock. The child receives a copy of this lock, and it is locked. The thread that would release it does not exist in the child. When the child wants the lock, it waits for ever. No message, no processor load, and it happens only once in a thousand starts.",
          "You may have started no thread yourself and still have some. NumPy with its mathematics library, gRPC, database drivers and monitoring agents start threads in the background. So Python warns since 3.12: a `DeprecationWarning` says that the process is multi-threaded and that `fork()` may lead to deadlocks in the child. This is the reason for the new default. Take the warning seriously, even if everything has gone well so far."],
      c: ["warn","fork copies locks in their present state, but not the threads that hold them."], bad: ["start"], o: {"mem":{"l":"The lock from the past","c":["a thread holds a lock","os.fork()","the child waits for ever"],"hl":[2]}},
      f: [["start","mem","bad","os.fork()"]], note: "DeprecationWarning: ... use of fork() may lead to deadlocks in the child", m: ["a thread holds a lock","os.fork()","the child waits for ever"] },
    { tag: "PROBLEM", n: "A program that starts itself", h: "What is `if __name__ == \"__main__\"` for?", 
      p: ["A spawned child has to find the function `fingerprint`. It is in your main file, so the child imports this file, under the name `__mp_main__`. All lines at the top level run again. If one of them is `Process(...).start()`, the child would start a child, and this one the next. Python notices it and stops with a RuntimeError: “An attempt has been made to start a new process before the current process has finished its bootstrapping phase”.",
          "Under `if __name__ == \"__main__\":` stands what only the program itself may do. In the child the name is different, so the block is skipped. Everything else at the top level still runs in each child: a print appears several times, and a table that takes two seconds to load is loaded eight times. So put only imports, constants and functions there. In the REPL there is no file to import, and functions typed there are not found. Move them into a module."],
      c: ["warn","Without the guard spawn and forkserver cannot start. With a heavy top level each child is slow."], bad: ["start"], o: {"mem":{"l":"A program that starts itself","c":["child imports main.py","__name__ is \"__mp_main__\"","the block is skipped"],"hl":[2]}},
      f: [["start","mem","bad","__name__ is \"__mp_main__\""]], note: "if __name__ == \"__main__\": main()", m: ["child imports main.py","__name__ is \"__mp_main__\"","the block is skipped"] },
    { tag: "THEORY", n: "Through the border", h: "What can be sent to a child?", 
      p: ["Function, arguments and results are turned into bytes with `pickle` and are built again on the other side. Numbers, strings, lists, dicts, dataclasses and most of your own objects work. Functions and classes are not sent themselves. Pickle sends only the name, “module `photos`, name `fingerprint`”, and the child imports it. So a lambda or a function inside another function does not work: nobody can find it by its name.",
          "Things that are bound to this process do not work either: an open file, a socket, a database connection, a thread lock, a generator. Send the path, not the file, and the address, not the connection. And remember that a copy arrives. If the child changes the list it was given, yours stays as it was. A `multiprocessing.Lock` is a special case: it can be given to a `Process` as an argument at the start, but not be sent through a queue later."],
      c: ["key","Send names, paths and data. Open files, connections and lambdas stay at home."], on: ["pipe"], o: {"mem":{"l":"Through the border","c":["Process(target=lambda: 1)","spawn: pickle","PicklingError"],"hl":[2]}},
      f: [["pipe","mem","good","spawn: pickle"]], note: "pickle.dumps(fingerprint)   # only module and name", m: ["Process(target=lambda: 1)","spawn: pickle","PicklingError"] },
    { tag: "CONCEPT", n: "The way back", h: "How do the results get home?", 
      p: ["`multiprocessing.Queue` looks like `queue.Queue`, but there is a pipe inside. `put(result)` gives the object to a small helper thread, which pickles it and writes the bytes into the pipe. `get()` in the parent reads them and builds a new object. The results come in the order in which the children finish. So send the name of the photo along, `out.put((photo, value))`, or you will not know which value belongs to which photo.",
          "For exactly two partners there is `Pipe()`. It gives two ends with `send()` and `recv()`, is quicker and can tell you with an `EOFError` that the other side is gone. `SimpleQueue` has no helper thread, so `put` itself writes and may wait. In daily work you need these parts less often than you think: a `ProcessPoolExecutor` contains the queues, keeps the order and carries errors back. Still, you should know what it does."],
      c: ["key","Send the key along with the value, since the children finish in any order."], on: ["pipe"], o: {"mem":{"l":"The way back","c":["(\"a.jpg\", 7)","out.put → pipe → out.get","an equal tuple, a new object"],"hl":[2]}},
      f: [["pipe","mem","good","out.put → pipe → out.get"]], note: "out.put((photo, fingerprint(photo)))", m: ["(\"a.jpg\", 7)","out.put → pipe → out.get","an equal tuple, a new object"] },
    { tag: "PROBLEM", n: "Both are waiting", h: "Why does `join()` hang?", 
      p: ["The children put large results into the queue. The parent first calls `p.join()` for all of them and then reads the queue. With small results this works, with large ones it hangs. The pipe holds only a certain amount, often 64 KB on Linux and less elsewhere. When it is full, the helper thread in the child waits until somebody reads. But the child may only end when all its data is written. The parent waits for the child, and the child for the parent.",
          "So the rule is: first fetch the results, then `join()`. You know how many to expect: `[out.get() for _ in photos]`. This leads to the second trap. If a child crashes before its `put`, one result is missing, and the last `get()` waits for ever. So use `get(timeout=...)` and look at `p.exitcode` when the time is over. These two traps are the best reason for the executor."],
      c: ["warn","`join()` before `get()` is a deadlock as soon as the results are larger than the pipe."], bad: ["pipe"], o: {"mem":{"l":"Both are waiting","c":["1 MB in the queue","p.join() before out.get()","both wait for ever"],"hl":[2]}},
      f: [["pipe","mem","bad","p.join() before out.get()"]], note: "results = [out.get() for _ in photos]; p.join()", m: ["1 MB in the queue","p.join() before out.get()","both wait for ever"] },
    { tag: "CONCEPT", n: "How did it end?", h: "Who tells you that a child has failed?", 
      p: ["An exception in a `Process` prints a traceback on stderr and ends the child. In the parent nothing is raised. `join()` returns normally, as if everything were fine. You have to look at `p.exitcode`: 0 means finished, 1 an exception, any other positive number the value given to `sys.exit`, and `None` still running. A negative number is a signal: -9 is killed, on Linux often by the system because the memory was full, and -11 is a crash in C code.",
          "To end a child from outside there are three steps. `interrupt()`, new in 3.14, sends the signal of Ctrl+C on Linux and macOS, so `finally` blocks can run. `terminate()` sends SIGTERM, on Windows it ends the process at once. `kill()` cannot be refused. After a hard end a shared queue may be damaged and a lock never released, so do not go on using them. With `daemon=True` the children are ended when the parent ends, and they may not have children of their own."],
      c: ["key","After `join()` look at `exitcode`. The parent never gets an exception from a Process."], on: ["child"], o: {"mem":{"l":"How did it end?","c":["the child raises ValueError","p.join(); p.exitcode","1, no exception in the parent"],"hl":[2]}},
      f: [["child","mem","good","p.join(); p.exitcode"]], note: "if p.exitcode != 0: raise RuntimeError(p.name)", m: ["the child raises ValueError","p.join(); p.exitcode","1, no exception in the parent"],
      table: [["exitcode","Meaning"],["None","still running"],["0","finished"],["1","an exception that nobody caught"],["-9, -11","killed, crash in C code (signal number)"]] },
    { tag: "CONCEPT", n: "One counter for all", h: "How do processes share a number?", 
      p: ["Sometimes a small common value is needed, such as a counter for the progress bar. `Value(\"i\", 0)` puts a C integer into memory that all processes see. It is given to each `Process` as an argument. But `n.value += 1` is reading, adding and writing, three steps, and now two processes really run at the same time. Without a lock, counts get lost much more often than with threads, since no GIL keeps them apart.",
          "Each `Value` has a lock: `with n.get_lock(): n.value += 1`. For longer sections take a `multiprocessing.Lock`. There are also `Event`, `Semaphore`, `Condition` and `Barrier` with the same names and the same meaning as in `threading`. They belong to the operating system and are much slower than their thread versions. So count in the child and add only the total at the end. For large tables see the lesson “Shared Memory & Managers”."],
      c: ["key","`n.value += 1` needs `n.get_lock()`, also for a single line."], on: ["parent"], o: {"mem":{"l":"One counter for all","c":["4 processes × 1,000","with n.get_lock(): n.value += 1","4000"],"hl":[2]}},
      f: [["parent","mem","good","with n.get_lock(): n.value += 1"]], note: "n = multiprocessing.Value(\"i\", 0)", m: ["4 processes × 1,000","with n.get_lock(): n.value += 1","4000"] },
    { tag: "TRADE-OFF", n: "Is it worth it?", h: "When do processes make a program slower?", 
      p: ["A thread starts in a fraction of a millisecond. A spawned process often needs 50 to 100 milliseconds, more with heavy imports, because it starts a whole Python. It also needs 10 MB of memory and more, and with pandas perhaps 100 MB for each child. And every argument and every result is pickled, copied and unpickled. If you add two numbers in another process, the transport costs a thousand times more than the work.",
          "So the rule is: much work for few bytes. Start the children once and use them for all photos, that is a pool. Give each child ten photos at a time instead of one. Send the path and let the child read the file. Ten minutes of work for a path and one number are ideal. A list of ten million numbers that is only to be added is the opposite. There a library such as NumPy, which calculates in C, helps much more."],
      c: ["key","Good: little data, much work. Bad: much data, little work."], on: ["pipe"], o: {"mem":{"l":"Is it worth it?","c":["a tiny sum","pickle, pipe, unpickle, and back","slower than without processes"],"hl":[2]}},
      f: [["pipe","mem","good","pickle, pipe, unpickle, and back"]], note: "pool.map(fingerprint, photos, chunksize=10)", m: ["a tiny sum","pickle, pipe, unpickle, and back","slower than without processes"] },
    { tag: "RECAP", n: "The archive again", h: "What do we keep?", 
      p: ["The archive program has a main file with functions and a guard. In the block under the guard it asks how many cores it may use: `os.process_cpu_count()`, since 3.13, also respects limits that were set for the process. It starts that many children, gives them paths, collects pairs of path and fingerprint, and only then calls `join()`. It checks each exit code. It runs in the same way on Windows, macOS and Linux, because it never relies on fork.",
          "In an interview start with the reason: the GIL, and calculation in Python. Then say what is different from threads: separate memory, pickle, the guard, the price of the start. If somebody asks about 3.14, name the new default and the deadlock behind it. And add a sentence that shows practice: “In real code I take ProcessPoolExecutor, and I use Process only for a single long-running child.” That is the next lesson."],
      c: ["key","Guard, picklable arguments, fetch before join, look at the exit code."], on: ["parent"], o: {"mem":{"l":"The archive again","c":["400 photos, 8 cores","guard, paths, get, join, exitcode","about 50 s, no lost error"],"hl":[2]}},
      f: [["parent","mem","good","guard, paths, get, join, exitcode"]], note: "workers = os.process_cpu_count()", m: ["400 photos, 8 cores","guard, paths, get, join, exitcode","about 50 s, no lost error"],
      table: [["Question","Rule"],["Where does the child get its data?","as arguments, never from changed globals"],["What may I send?","what pickle can name or copy"],["Why does it hang?","`join` before `get`, or fork with threads"],["Did it work?","`exitcode == 0`"],["What do I use?","an executor, except for single long children"]] },
  ],
  code: { title: 'PYTHON', name: "archive.py", local: "starts processes", src: `import multiprocessing as mp

found = []                                   # each process has its own list

def fingerprint(photo):
    value = 7
    for letter in photo * 1000:              # pure Python: the GIL would hold back threads
        value = (value * 31 + ord(letter)) % 65_521
    return value

def work(photos, out):
    for photo in photos:
        found.append(photo)
        out.put((photo, fingerprint(photo)))  # send the key along

if __name__ == "__main__":                   # skipped in the children
    out = mp.Queue()
    parts = [["a.jpg", "b.jpg"], ["c.jpg"]]
    children = [mp.Process(target=work, args=(p, out)) for p in parts]
    for p in children:
        p.start()
    results = dict(out.get(timeout=30) for _ in range(3))   # first fetch ...
    for p in children:
        p.join()                                            # ... then join
    print(sorted(results))
    print("same as here:", results["a.jpg"] == fingerprint("a.jpg"))
    print("found in the parent:", found)
    print("exit codes:", [p.exitcode for p in children])`, out: `['a.jpg', 'b.jpg', 'c.jpg']
same as here: True
found in the parent: []
exit codes: [0, 0]
` },
  codes: [{ title: 'PYTHON', name: "border.py", local: "starts processes", src: `import multiprocessing as mp
import pickle
import sys
import threading

def count(n, rounds):
    for _ in range(rounds):
        with n.get_lock():                   # read, add, write: one at a time
            n.value += 1

def give_up():
    sys.exit(3)

def sleep_long(ready):
    ready.set()
    threading.Event().wait(60)

if __name__ == "__main__":
    n = mp.Value("i", 0)
    team = [mp.Process(target=count, args=(n, 1000)) for _ in range(3)]
    for p in team: p.start()
    for p in team: p.join()
    print("counter:", n.value)

    p = mp.Process(target=give_up)
    p.start(); p.join()
    print("sys.exit(3) ->", p.exitcode)      # join() raises nothing

    ready = mp.Event()
    p = mp.Process(target=sleep_long, args=(ready,))
    p.start()
    ready.wait(30)
    print("running ->", p.exitcode)
    p.terminate(); p.join()
    print("terminate() ->", p.exitcode)      # minus the number of SIGTERM

    for thing in (count, [1, 2], threading.Lock(), lambda: 1):
        try:
            data = pickle.dumps(thing)
            print(type(thing).__name__, "can be sent,", "name only" if b"count" in data else "as a copy")
        except Exception as e:
            print(type(thing).__name__, "cannot be sent:", type(e).__name__)`, out: `counter: 3000
sys.exit(3) -> 3
running -> None
terminate() -> -15
function can be sent, name only
list can be sent, as a copy
lock cannot be sent: TypeError
function cannot be sent: PicklingError
` }],
  quiz: [["A child process appends to a global list. What does the parent see after `join()`?",["The new element","Its own unchanged list","A RuntimeError"],1,"Each process has its own memory. Results have to be sent back, for example through a queue."],["Why did Linux code that ran on 3.13 raise a PicklingError on 3.14?",["pickle was removed","The default changed from fork to forkserver","Lambdas are forbidden in 3.14"],1,"With fork everything was copied without pickle. With forkserver target and arguments are pickled, as with spawn."],["A `Process` ends with an exception. How does the parent notice it?",["`join()` raises it","It must look at `exitcode`","`start()` raises it"],1,"The traceback goes to stderr of the child. The exit code is 1."]],
  cheat: ["Calculating in Python → processes. Waiting → threads or asyncio.","`spawn` (Windows, macOS) · `forkserver` (Linux since 3.14) · `fork` (a copy, dangerous with threads).","`if __name__ == \"__main__\":` around everything that starts processes.","Target and arguments go through pickle: no lambda, no open file, no connection.","First `out.get()` for all results, then `p.join()`.","`p.exitcode`: 0 good, 1 exception, negative = signal, `None` = running.","`with n.get_lock(): n.value += 1`","Much work for few bytes, otherwise it gets slower."],
}),
/* == end multiprocessing-deep == */
/* == process-pools == */
'process-pools': lesson({
  min: 32,
  learn: ["Use `ProcessPoolExecutor` with `map`, `submit` and `as_completed`","Choose a chunk size and measure its effect","Prepare each worker once with an initializer","Find out which job has failed, and why","Cancel, time out and stop a pool correctly","Handle a pool that is broken because a worker died"],
  met: ["Input", "Operation", "Result"],
  boxes: [["main","Main program","server","submits jobs, collects results"],["pool","Pool","layers","queue of jobs, futures"],["work","Workers","gear","processes that stay alive"],["fail","Failure","shield","exception, crash, timeout"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Five thousand books", h: "Why not one process per book?", 
      p: ["A library wants to know which words are used in its 5,000 digital books. The function `count(path)` reads a book and counts, which takes 40 milliseconds of calculation in Python. A process of its own for each book would cost more time to start than the work itself, and 5,000 processes at the same time would fill the memory. With hand-made processes and queues we would write forty lines, and each of the traps of the last lesson would be ours.",
          "`ProcessPoolExecutor` solves this with a pool. A few processes are started, one per core, and stay alive. Each takes the next job when it is ready with the last. The class has the same methods as `ThreadPoolExecutor`: `submit`, `map` and `shutdown`. So you can change from threads to processes in one word, as long as function and data can be pickled. This lesson is about what happens inside, and about the bad days."],
      c: ["key","A pool starts its processes once and uses them for all jobs."], on: ["main"], o: {"mem":{"l":"Five thousand books","c":["5,000 books, 40 ms each","8 processes in a pool","about 25 s instead of 200 s"],"hl":[2]}},
      f: [["main","mem","good","8 processes in a pool"]], note: "with ProcessPoolExecutor() as pool: ...", m: ["5,000 books, 40 ms each","8 processes in a pool","about 25 s instead of 200 s"] },
    { tag: "CONCEPT", n: "Map", h: "How do you use the pool in one line?", 
      p: ["`pool.map(count, paths)` gives all paths to the workers and returns an iterator over the results. The results come in the order of the paths, whichever is ready first. If book 1 takes long, the finished books 2 to 8 have to wait inside until it is their turn. For most programs this is just right: `dict(zip(paths, pool.map(count, paths)))` is a finished table, and you need no keys and no queues.",
          "Without a number the pool takes as many workers as `os.process_cpu_count()` says. On Windows 61 is the limit. More workers than cores bring nothing for pure calculation. The `with` block waits at its end until everything is done. Note that the `with` belongs under the `__main__` guard, for the same reason as before. And `map` reads its whole input at once. For a very long input there is `buffersize=` since 3.14, which takes only a few jobs ahead."],
      c: ["key","`map` keeps the order of the input, not the order of finishing."], on: ["pool"], o: {"mem":{"l":"Map","c":["[b1, b2, b3], b1 is slow","list(pool.map(count, books))","[r1, r2, r3]"],"hl":[2]}},
      f: [["pool","mem","good","list(pool.map(count, books))"]], note: "totals = dict(zip(paths, pool.map(count, paths)))", m: ["[b1, b2, b3], b1 is slow","list(pool.map(count, books))","[r1, r2, r3]"] },
    { tag: "THEORY", n: "The way of a job", h: "What happens between `submit` and `result`?", 
      p: ["`submit(count, path)` creates a `Future`, a promise for one result, and returns at once. The job goes into a dict in the main program. A helper thread there moves jobs into a queue to the processes, but only a few more than there are workers. A worker reads the job, unpickles it, calculates, and sends the pickled result back. The helper thread puts it into the Future, and `result()` stops waiting.",
          "Three things follow from this. Pickling happens in the helper thread, so a lambda gives no error at `submit`, but only later, in the Future. If you never ask the Future, you never hear about it. Large arguments wait in the main program in full size, so memory grows with the number of submitted jobs. And a job that has already been moved into the queue counts as running, and can no longer be cancelled, although no worker has begun with it."],
      c: ["key","Errors, also those of pickle, are stored in the Future. Always ask it."], on: ["pool"], o: {"mem":{"l":"The way of a job","c":["pool.submit(lambda: 1)","no error yet","result() raises PicklingError"],"hl":[2]}},
      f: [["pool","mem","good","no error yet"]], note: "future = pool.submit(count, path); future.result()", m: ["pool.submit(lambda: 1)","no error yet","result() raises PicklingError"] },
    { tag: "CONCEPT", n: "First come, first served", h: "How do you get results as soon as they are ready?", 
      p: ["For a progress bar, or if the first good result is enough, the order of the input is a hindrance. Here you use `submit` and `as_completed`. You keep a dict from Future to path. `as_completed(futures)` gives you each Future when it is ready, in the order of finishing. With the dict you know which book it belongs to. This pattern is worth learning by heart, since it is also the right one for good error messages.",
          "The second advantage is error handling. With `map` the first exception ends the loop, and the results after it are gone for you. With `as_completed` you put `try` around `future.result()`, note the failed book, and go on with the next. `wait(futures, return_when=FIRST_EXCEPTION)` is the third way: it returns two sets, done and not done. It is useful if you want to stop everything at the first error."],
      c: ["key","`{pool.submit(f, x): x for x in items}` and `as_completed`: result, key and error, one by one."], on: ["pool"], o: {"mem":{"l":"First come, first served","c":["b1 slow, b2 and b3 quick","as_completed(futures)","b2, b3, b1"],"hl":[2]}},
      f: [["pool","mem","good","as_completed(futures)"]], note: "for f in as_completed(jobs): path = jobs[f]", m: ["b1 slow, b2 and b3 quick","as_completed(futures)","b2, b3, b1"],
      table: [["Need","Take"],["all results in order","`map`"],["each result at once, errors one by one","`submit` + `as_completed`"],["stop at the first error","`wait(…, FIRST_EXCEPTION)`"]] },
    { tag: "TRADE-OFF", n: "Ten at a time", h: "What does `chunksize` do?", 
      p: ["Now the library wants to count something small, one line of text per job, a million lines. The work takes 5 microseconds, the transport of a job perhaps 100. The pool is now many times slower than a simple loop. `pool.map(f, lines, chunksize=1000)` puts 1,000 lines into one parcel. The parcel is pickled once, sent once, and a worker works it off in a small loop. The transport is divided by a thousand.",
          "In `ProcessPoolExecutor.map` the default is 1, so you have to think of it yourself. The older `multiprocessing.Pool.map` chooses a size: about a quarter of what each worker would get. If the parcels are too large, there is another disadvantage: at the end one worker has a heavy parcel, and seven have nothing to do. A good start is between four and twenty parcels for each worker. Then measure. And with threads the argument has no effect."],
      c: ["key","Small jobs need `chunksize`. The default of the executor is 1."], on: ["work"], o: {"mem":{"l":"Ten at a time","c":["1,000,000 lines","chunksize=1000","1,000 parcels instead of 1,000,000"],"hl":[2]}},
      f: [["work","mem","good","chunksize=1000"]], note: "pool.map(f, lines, chunksize=len(lines) // (workers * 10))", m: ["1,000,000 lines","chunksize=1000","1,000 parcels instead of 1,000,000"] },
    { tag: "CONCEPT", n: "Once per worker", h: "How do you load the dictionary only once?", 
      p: ["Each book is compared with a dictionary of 200 MB. As an argument it would be pickled 5,000 times. As a global set in the main block it would be missing in the workers. The answer is the initializer: `ProcessPoolExecutor(initializer=load, initargs=(\"words.db\",))`. Each worker calls `load` once after its start, and this puts the dictionary into a global variable of the worker. All later jobs find it there.",
          "The same place is right for a database connection, a logger or a loaded model, everything that cannot be sent and is expensive to create. The jobs themselves stay small: only a path. If the initializer raises an exception, the pool is broken, and all jobs fail with `BrokenProcessPool`. Look at stderr then, because the real reason is only printed there. With eight workers the dictionary is in memory eight times. If that is too much, you need shared memory, the next lesson."],
      c: ["key","Expensive things are made in the initializer: once per worker, not once per job."], on: ["work"], o: {"mem":{"l":"Once per worker","c":["5,000 jobs, 8 workers","initializer=load","loaded 8 times, not 5,000 times"],"hl":[2]}},
      f: [["work","mem","good","initializer=load"]], note: "ProcessPoolExecutor(initializer=load, initargs=(path,))", m: ["5,000 jobs, 8 workers","initializer=load","loaded 8 times, not 5,000 times"] },
    { tag: "CONCEPT", n: "An error comes home", h: "What do you see when a job raises?", 
      p: ["Book 17 is damaged, and `count` raises a ValueError in the worker. The worker catches it, pickles the exception and sends it back. The worker itself lives on and takes the next book. In the main program `result()` raises the same ValueError. The traceback of the main program would only show the line with `result()`. So the text of the original traceback is attached as the cause, and you see both, with the line “The above exception was the direct cause”.",
          "There is one trap with your own exceptions. If the class has an `__init__` with two parameters but gives only one to `super().__init__`, pickle can write it but cannot build it again. The main program then cannot read the answer, and the whole pool breaks. So hand all arguments to `super().__init__`, or test it with `pickle.loads(pickle.dumps(error))`. And put the name of the book into the message, since the exception alone does not know which job it belongs to."],
      c: ["warn","Your own exceptions must survive pickle. Otherwise one failed job breaks the pool."], on: ["fail"], o: {"mem":{"l":"An error comes home","c":["count(\"b17\") raises in the worker","future.result()","ValueError, cause: the traceback of the worker"],"hl":[2]}},
      f: [["fail","mem","good","future.result()"]], note: "future.exception().__cause__   # text of the remote traceback", m: ["count(\"b17\") raises in the worker","future.result()","ValueError, cause: the traceback of the worker"] },
    { tag: "PROBLEM", n: "A worker is gone", h: "What is `BrokenProcessPool`?", 
      p: ["Book 4,012 is a scan with 3 GB of text. The worker needs all the memory, and the system kills it. An exception is no longer possible, since the process does not exist any more. The pool notices that a worker has disappeared. It cannot know which job was to blame, and it gives up as a whole: all open Futures get a `BrokenProcessPool`, and each new `submit` raises it too. Finished results stay valid.",
          "The same happens with a crash in C code, with `os._exit()` and if you kill a worker by hand. Since 3.15 the error says which process has ended and with which exit code. To go on you need a new pool. Submit only what is still missing, and perhaps one job at a time, so that the bad one is found. The old `multiprocessing.Pool` behaves worse: it replaces the worker, but the lost job never gets ready, and `map` waits for ever."],
      c: ["warn","If one worker dies, the executor is finished. Make a new one and submit the rest."], bad: ["fail"], o: {"mem":{"l":"A worker is gone","c":["a worker is killed","all open futures","BrokenProcessPool"],"hl":[2]}},
      f: [["fail","mem","bad","all open futures"]], note: "except BrokenProcessPool: pool = ProcessPoolExecutor()", m: ["a worker is killed","all open futures","BrokenProcessPool"] },
    { tag: "PROBLEM", n: "The timeout that stops nothing", h: "Why does the program go on after a TimeoutError?", 
      p: ["One book sends the function into an endless loop. You write `future.result(timeout=10)`, and after ten seconds a TimeoutError comes. But only the waiting has ended. The worker goes on calculating, and at the end of the `with` block the program waits for it, for ever. `future.cancel()` does not help either: it returns False, because a running job cannot be cancelled. Only jobs that have not been handed over can still be cancelled.",
          "Processes have an advantage here: you can end them from outside, which is impossible with threads. Since 3.14 the pool has two methods for this. `pool.terminate_workers()` ends all workers, `pool.kill_workers()` does it without mercy. After that the pool cannot be used any more. A gentler way is to put the limit into the job itself, by looking at the clock in the loop. For single dangerous jobs the function `run_apart` from the last lesson is a good solution."],
      c: ["warn","`result(timeout=…)` ends your waiting, not the work."], bad: ["fail"], o: {"mem":{"l":"The timeout that stops nothing","c":["job in an endless loop","result(timeout=10), then with ends","TimeoutError, then waiting for ever"],"hl":[2]}},
      f: [["fail","mem","bad","result(timeout=10), then with ends"]], note: "pool.terminate_workers()   # 3.14", m: ["job in an endless loop","result(timeout=10), then with ends","TimeoutError, then waiting for ever"] },
    { tag: "CONCEPT", n: "Closing time", h: "How do you stop a pool early?", 
      p: ["Normally the end of the `with` block calls `shutdown(wait=True)`: nothing new is accepted, everything that was submitted is still done. If you break off at the first error, that is not what you want, because 4,000 books are still waiting. `pool.shutdown(cancel_futures=True)` throws away all jobs that have not been handed over. Those that are running are finished, and then the workers end. The thrown-away Futures raise `CancelledError`.",
          "For the user who presses Ctrl+C this is also the right reaction. On most systems the workers get the signal too and print a wall of tracebacks. You can avoid it by ignoring the signal in the initializer, `signal.signal(signal.SIGINT, signal.SIG_IGN)`, so that only the main program reacts. If memory grows from job to job because a library leaks, use `max_tasks_per_child=100`: each worker is replaced after a hundred jobs. This does not work with fork."],
      c: ["key","`shutdown(cancel_futures=True)`: finish what is running, drop the rest."], on: ["pool"], o: {"mem":{"l":"Closing time","c":["5,000 submitted, error at 900","shutdown(cancel_futures=True)","the rest gets CancelledError"],"hl":[2]}},
      f: [["pool","mem","good","shutdown(cancel_futures=True)"]], note: "ProcessPoolExecutor(max_tasks_per_child=100)", m: ["5,000 submitted, error at 900","shutdown(cancel_futures=True)","the rest gets CancelledError"] },
    { tag: "CONCEPT", n: "In the web server", h: "How does a pool fit into asyncio?", 
      p: ["An asyncio server must not calculate for half a second, because all other requests would wait. A thread does not help much with pure Python calculation, because of the GIL. So the server has one process pool that is created at the start. In a handler you write `await loop.run_in_executor(pool, count, path)`. The event loop goes on serving others while a worker calculates, and the result comes as from any other `await`.",
          "Do not create the pool inside the handler: each request would wait for new processes. Limit the jobs as well, for example with a semaphore, or a quick client fills the queue. Web servers such as gunicorn already start several processes, and each of them would have a pool of its own, so four times eight processes. For work that takes longer than a few seconds, or must survive a restart, do not use a pool at all. Use a job queue with workers of its own."],
      c: ["key","One pool for the whole program, created at the start, used with `run_in_executor`."], on: ["main"], o: {"mem":{"l":"In the web server","c":["a handler needs 0.5 s of calculation","await loop.run_in_executor(pool, f, x)","the loop stays free"],"hl":[2]}},
      f: [["main","mem","good","await loop.run_in_executor(pool, f, x)"]], note: "result = await loop.run_in_executor(pool, count, path)", m: ["a handler needs 0.5 s of calculation","await loop.run_in_executor(pool, f, x)","the loop stays free"] },
    { tag: "INTERVIEW", n: "The older brother", h: "When do you meet `multiprocessing.Pool`?", 
      p: ["`multiprocessing.Pool` is older than the executor and is found in much code. It has some methods more. `imap_unordered(f, items, chunksize)` gives results as they come and reads the input bit by bit. `starmap` unpacks tuples into several arguments. `apply_async` is like `submit`. A trap: at the end of `with Pool() as p:` the workers are ended at once, not waited for. So fetch everything inside the block.",
          "For new code the executor is the better choice. It reports a dead worker instead of waiting for ever. It has the same interface as the thread pool and the interpreter pool, so you can compare all three with one line. And its Futures work together with asyncio. In an interview it is a good answer to name both, and to give the crash as the reason. `Pool` is not deprecated, and `imap_unordered` with a chunk size is still elegant for long streams."],
      c: ["key","New code: the executor. `Pool` hangs when a worker dies, the executor reports it."], on: ["pool"], o: {"mem":{"l":"The older brother","c":["a worker is killed","Pool.map / executor.map","waits for ever / BrokenProcessPool"],"hl":[2]}},
      f: [["pool","mem","good","Pool.map / executor.map"]], note: "for r in pool.imap_unordered(f, items, chunksize=100): ...", m: ["a worker is killed","Pool.map / executor.map","waits for ever / BrokenProcessPool"],
      table: [["Question","ProcessPoolExecutor","multiprocessing.Pool"],["a worker dies","`BrokenProcessPool`","the job never ends"],["end of `with`","waits","ends the workers"],["chunk size of `map`","1","chosen by itself"],["results as they come","`as_completed`","`imap_unordered`"]] },
    { tag: "RECAP", n: "The library at night", h: "What do we keep?", 
      p: ["The program for the 5,000 books creates one pool under the guard. The initializer loads the dictionary in each worker. The jobs are paths, submitted in a dict from Future to path. `as_completed` delivers the results, and a `try` around `result()` writes damaged books into a list. If the pool breaks, the program starts a new one with the missing books. At Ctrl+C it calls `shutdown(cancel_futures=True)`. For the million short lines it uses `map` with a chunk size.",
          "In an interview they like to ask: “Your pool is slower than the simple loop. Why?” Go through it in this order. Are the jobs too small, so that transport wins? Then chunks. Are the arguments or results large? Then paths, or shared memory. Is something loaded again in each job? Then the initializer. Is the work really calculation, or waiting? And does the library already use all cores by itself, as NumPy often does? Then the processes only get in each other’s way."],
      c: ["key","Small job: chunk. Large data: path. Expensive start: initializer. Dead worker: new pool."], on: ["main"], o: {"mem":{"l":"The library at night","c":["slower than a loop?","job size, data size, setup, kind of work","usually chunksize or data"],"hl":[2]}},
      f: [["main","mem","good","job size, data size, setup, kind of work"]], note: "jobs = {pool.submit(count, p): p for p in paths}", m: ["slower than a loop?","job size, data size, setup, kind of work","usually chunksize or data"],
      table: [["Trouble","Answer"],["million small jobs","`chunksize`"],["large table in each job","`initializer`"],["which job failed?","dict from Future to key"],["job runs for ever","`terminate_workers()` (3.14)"],["worker killed","`BrokenProcessPool`, new pool, submit the rest"]] },
  ],
  code: { title: 'PYTHON', name: "books.py", local: "starts processes", src: `import os
from concurrent.futures import ProcessPoolExecutor, as_completed

BOOKS = {"moby": "the whale the sea", "emma": "the ball", "torn": None, "ulysses": "the day"}
stop = None                                       # set once in each worker

def load(words):
    global stop
    stop = set(words)                             # imagine 200 MB

def count(name):
    text = BOOKS[name]
    if text is None:
        raise ValueError(f"{name}: damaged")      # say which job it was
    return sum(w not in stop for w in text.split())

def where(_):
    return os.getpid()

if __name__ == "__main__":
    with ProcessPoolExecutor(2, initializer=load, initargs=(["the"],)) as pool:
        print("map:", list(pool.map(count, ["moby", "emma", "ulysses"])))   # order of the input
        jobs = {pool.submit(count, name): name for name in BOOKS}
        good, bad = {}, {}
        for f in as_completed(jobs):                                        # order of finishing
            try:
                good[jobs[f]] = f.result()
            except ValueError as e:
                bad[jobs[f]] = e
        print("good:", dict(sorted(good.items())))
        print("bad:", bad["torn"], "| cause:", type(bad["torn"].__cause__).__name__)
        pids = set(pool.map(where, range(100), chunksize=10))
        print("100 calls,", "at most 2 processes:", len(pids) <= 2)
    print("in the main program stop is", stop)`, out: `map: [2, 1, 1]
good: {'emma': 1, 'moby': 2, 'ulysses': 1}
bad: torn: damaged | cause: _RemoteTraceback
100 calls, at most 2 processes: True
in the main program stop is None
` },
  codes: [{ title: 'PYTHON', name: "badday.py", py: "3.14", local: "starts processes", src: `import os
import time
from concurrent.futures import ProcessPoolExecutor
from concurrent.futures.process import BrokenProcessPool

def work(x):
    if x == "crash":
        os._exit(1)                       # as if the system had killed the worker
    if x == "endless":
        time.sleep(600)
    return x.upper()

class TwoArgs(Exception):
    def __init__(self, book, page):
        super().__init__(book, page)      # all arguments: pickle can build it again
        self.page = page

def fail():
    raise TwoArgs("emma", 7)

if __name__ == "__main__":
    pool = ProcessPoolExecutor(1)
    late = pool.submit(lambda: 1)         # no error here ...
    print("in the future:", type(late.exception()).__name__)
    print("page", pool.submit(fail).exception().page)

    first, second = pool.submit(work, "ok"), pool.submit(work, "crash")
    print(first.result())
    print("crash:", type(second.exception()).__name__)
    try:
        pool.submit(work, "next")
    except BrokenProcessPool:
        print("the pool is finished, make a new one")

    pool = ProcessPoolExecutor(1)
    jobs = [pool.submit(work, "endless") for _ in range(6)]
    try:
        jobs[0].result(timeout=1)
    except TimeoutError:
        print("only the waiting is over:", jobs[0].running(), jobs[0].cancel())
    print("the last one can be cancelled:", jobs[-1].cancel())
    pool.terminate_workers()
    print("ended:", type(jobs[0].exception()).__name__)`, out: `in the future: PicklingError
page 7
OK
crash: BrokenProcessPool
the pool is finished, make a new one
only the waiting is over: True False
the last one can be cancelled: True
ended: BrokenProcessPool
` }],
  quiz: [["`pool.map(f, items)` on a million tiny jobs is slower than a loop. What helps first?",["More workers","`chunksize=1000`","`as_completed`"],1,"The transport of each single job costs more than the work. A chunk sends a thousand jobs at once."],["What happens to open Futures when a worker is killed?",["Only its job fails","All raise `BrokenProcessPool`","They are given to other workers"],1,"The executor cannot tell which job was to blame, and gives up as a whole."],["`future.result(timeout=5)` raises a TimeoutError. What does the worker do?",["It is ended","It goes on calculating","It takes the next job"],1,"Only your waiting has ended. Since 3.14 `terminate_workers()` ends the processes."]],
  cheat: ["`with ProcessPoolExecutor() as pool:` under the `__main__` guard, one pool for the whole program.","`map`: order of the input · `submit` + `as_completed`: order of finishing.","`jobs = {pool.submit(f, x): x for x in items}` → key and error of each job.","Small jobs: `chunksize=`; long input: `buffersize=` (3.14).","`initializer=load`: once per worker, for tables and connections.","A dead worker: `BrokenProcessPool` → new pool, submit the rest.","`shutdown(cancel_futures=True)` · `terminate_workers()` (3.14) · `max_tasks_per_child=100`.","asyncio: `await loop.run_in_executor(pool, f, x)`."],
}),
/* == end process-pools == */
/* == shared-memory == */
'shared-memory': lesson({
  min: 32,
  learn: ["Give several processes the same large data without copying","Create, attach, close and unlink a `SharedMemory` block","Work on it with `memoryview` and NumPy","Explain who frees the memory, and find leaks","Use a `Manager` for small shared dicts and lists, and know its traps","Choose between arguments, shared memory, a manager and a file"],
  met: ["Input", "Operation", "Result"],
  boxes: [["main","Main program","server","creates the block"],["mem","Shared memory","db","raw bytes, seen by all"],["work","Workers","gear","attach by name"],["mgr","Manager","layers","a process that keeps objects"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The weather map", h: "What does it cost to send 800 MB?", 
      p: ["A weather service has a table with 100 million temperatures, eight bytes each, together 800 MB. Eight workers are to calculate the average of one region each. If the table is an argument, it is pickled for each worker, copied into the pipe, and built again on the other side. That takes some seconds for each, and in the end there are nine copies in memory, more than 7 GB. The calculation itself would take only a tenth of a second.",
          "You know two ways already. The worker can read its part from a file, or load the data once in the initializer. The first is often the best. But if the table exists only in memory, or if all workers are to write into the same result, neither fits. Then you need a piece of memory that belongs to several processes at once. The operating system can do that, and Python gives you `multiprocessing.shared_memory`, since 3.8."],
      c: ["key","Large data and many processes: share the bytes instead of sending them."], on: ["main"], o: {"mem":{"l":"The weather map","c":["800 MB, 8 workers","as an argument","9 copies, some seconds of transport"],"hl":[2]}},
      f: [["main","mem","good","as an argument"]], note: "pool.submit(mean, table, region)   # sends the whole table", m: ["800 MB, 8 workers","as an argument","9 copies, some seconds of transport"] },
    { tag: "THEORY", n: "One block, many views", h: "How can processes share memory at all?", 
      p: ["Every process has its own addresses, and the operating system decides which real memory lies behind them. Normally different memory lies behind the addresses of two processes. But the system can also show the same piece to both. What one writes, the other sees at once, without a copy and without a pipe. The price is that this piece contains only bytes. No Python objects can live there.",
          "A Python object has a type pointer and a reference count, and it refers to other objects by their address. In the other process this address means something else, and two interpreters with two GILs would change the count at the same time. So a normal list cannot be shared. What can be shared are flat values of a fixed size: a million C doubles one after the other, the pixels of a picture, the columns of an Arrow table. That is why shared memory and NumPy belong together."],
      c: ["key","Shared memory holds bytes, no Python objects."], on: ["mem"], o: {"mem":{"l":"One block, many views","c":["process A writes byte 0","the same page in both","process B reads the new byte"],"hl":[2]}},
      f: [["mem","mem","good","the same page in both"]], note: "[21.5, 19.0] → 16 bytes, two C doubles", m: ["process A writes byte 0","the same page in both","process B reads the new byte"] },
    { tag: "CONCEPT", n: "Create and attach", h: "How do two processes find the same block?", 
      p: ["The main program creates the block: `shm = SharedMemory(create=True, size=800_000_000)`. The system gives it a name, for example `psm_4f1c`. This short name is all you send to the worker. There `SharedMemory(name=name)` opens the same block. On both sides `shm.buf` is a `memoryview` of the bytes, and you can read and write it: `shm.buf[0] = 42`. The type byte is not very useful, but we will change that in the next step.",
          "The size may be a little larger than you asked for, since the system works in pages, often of 4 KB. This happens above all on the side that attaches. So never take the length of your data from `shm.size`, send it along. A new block is filled with zeros. If the name does not exist, you get a `FileNotFoundError`. You can also give the name yourself, but then a second start of the program may find the old block, and `create=True` raises `FileExistsError`."],
      c: ["key","Send the name and the shape. The worker attaches, nothing is copied."], on: ["mem"], o: {"mem":{"l":"Create and attach","c":["create=True, size=16","worker: SharedMemory(name=…)","both see the same 16 bytes"],"hl":[2]}},
      f: [["mem","mem","good","worker: SharedMemory(name=…)"]], note: "shm = shared_memory.SharedMemory(name=name)", m: ["create=True, size=16","worker: SharedMemory(name=…)","both see the same 16 bytes"] },
    { tag: "CONCEPT", n: "Numbers instead of bytes", h: "How do you calculate with it?", 
      p: ["With the standard library alone you use `temps = shm.buf[:n * 8].cast(\"d\")`. This memoryview behaves like an array of doubles: `temps[3] = 21.5`, slices, `sum(temps[a:b])`. With NumPy it is `np.ndarray(shape, dtype=\"f8\", buffer=shm.buf)`. This creates an array that has no memory of its own, but looks at the block. From then on you calculate as always, and quickly, since the loop runs in C.",
          "Be careful with operations that make a new array. `a = a * 2` creates a normal private array and binds the name to it. The block stays as it was, and the other processes see nothing. `a *= 2` or `a[:] = a * 2` write into the block. To put existing data in, copy it once: `shared[:] = table`. This one copy is the price, and after that eight workers use it for nothing. Best of all, let the program that produces the data write into the block directly."],
      c: ["warn","`a = a * 2` leaves the shared memory. `a[:] = a * 2` writes into it."], on: ["work"], o: {"mem":{"l":"Numbers instead of bytes","c":["a = np.ndarray(…, buffer=shm.buf)","a[:] = a * 2","all processes see the new values"],"hl":[2]}},
      f: [["work","mem","good","a[:] = a * 2"]], note: "temps = shm.buf[:n * 8].cast(\"d\")", m: ["a = np.ndarray(…, buffer=shm.buf)","a[:] = a * 2","all processes see the new values"] },
    { tag: "CONCEPT", n: "Close and unlink", h: "Who frees the memory?", 
      p: ["There are two different ends. `close()` says: this process does not need the block any more. Every process that has opened it calls this for itself. `unlink()` says: the block may be removed. This is called once, by the owner, usually the program that created it. On Linux and macOS a block without `unlink()` lives on after the end of the program, as a file in `/dev/shm`, and fills the memory of the machine.",
          "On Windows it is different. The block disappears by itself when the last process has closed it, and `unlink()` does nothing. This leads to an error in the other direction: if the creating process ends or closes before the worker has attached, the block is already gone. So the safe order for all systems is: create, start the workers, wait for them, `close()`, `unlink()`, the last two in a `finally`. Write programs in this order and you need no special cases."],
      c: ["key","`close()` in each process, `unlink()` once by the owner, both in a `finally`."], on: ["mem"], o: {"mem":{"l":"Close and unlink","c":["1 creator, 8 workers","9 × close, 1 × unlink","memory is free"],"hl":[2]}},
      f: [["mem","mem","good","9 × close, 1 × unlink"]], note: "finally: shm.close(); shm.unlink()", m: ["1 creator, 8 workers","9 × close, 1 × unlink","memory is free"],
      table: [["Call","Who","Effect"],["`close()`","everybody who opened it","this process lets go"],["`unlink()`","the owner, once","the name goes, the memory when all have closed"]] },
    { tag: "PROBLEM", n: "The block that will not close", h: "What does “exported pointers exist” mean?", 
      p: ["You call `shm.close()` and get `BufferError: cannot close exported pointers exist`. Somewhere a view of the block is still alive: your `temps` from `cast`, a slice of it, or a loop variable. If Python gave the memory back now, this view would look at an address that no longer exists. So it refuses. Release the views first: `temps.release()`, or take them in a `with` block, `with shm.buf[:80].cast(\"d\") as temps:`.",
          "With NumPy the same mistake can be worse. The array does not always hold the block in a way that Python notices. If you return the array from a function in which `shm` was a local variable, the `SharedMemory` object is collected and closes the block. The next access to the array can end the process without a traceback. So keep the `shm` object as long as an array lives on it, for example both together in one class, and copy a result that is to leave: `return a.copy()`."],
      c: ["warn","Views first, then `close()`. And never let an array live longer than its `shm`."], bad: ["mem"], o: {"mem":{"l":"The block that will not close","c":["temps is still alive","shm.close()","BufferError: cannot close exported pointers exist"],"hl":[2]}},
      f: [["mem","mem","bad","shm.close()"]], note: "temps.release(); shm.close()", m: ["temps is still alive","shm.close()","BufferError: cannot close exported pointers exist"] },
    { tag: "PROBLEM", n: "Two writers", h: "Is shared memory safe?", 
      p: ["Shared memory has no lock. If two workers add to the same cell, counts get lost, just as with threads without a lock, and more often, since they really run at the same time. It is also possible to read half of a change: worker A has written ten of twenty new values, and worker B reads all twenty. No exception tells you about it. The numbers are simply wrong, sometimes.",
          "The best answer is a plan in which it cannot happen. Each worker gets its own region and writes only there. All may read what nobody changes. Then you need no lock at all, and this is how almost all fast programs work. If a common cell is unavoidable, take a `multiprocessing.Lock`, given to the workers through the initializer of the pool. For a few numbers `multiprocessing.Array(\"d\", 10)` is simpler, since it brings its lock along."],
      c: ["warn","No lock is built in. Give each writer its own region."], bad: ["work"], o: {"mem":{"l":"Two writers","c":["8 workers, 8 regions","each writes only its own","no lock needed"],"hl":[2]}},
      f: [["work","mem","bad","each writes only its own"]], note: "out[start:stop] = result   # only my own part", m: ["8 workers, 8 regions","each writes only its own","no lock needed"] },
    { tag: "CONCEPT", n: "The tracker", h: "Why does a warning about leaked objects appear?", v: "Python 3.13", 
      p: ["Programs crash, and then nobody calls `unlink()`. So on Linux and macOS a small helper process, the resource tracker, writes down each block. When the program has ended and a block is left, it removes it and warns: “There appear to be 1 leaked shared_memory objects to clean up at shutdown”. Take this as a hint that an `unlink()` is missing. Processes that you start with `multiprocessing` share one tracker with the main program.",
          "If a completely separate program attaches to your block, it has a tracker of its own. This one knew nothing of the owner and removed the block when its program ended, although others still used it. For years this was an unpleasant surprise. Since 3.13 the visitor can say `SharedMemory(name=name, track=False)`, and then only the owner is responsible. On Windows the parameter has no effect, because the system itself counts who is using the block."],
      c: ["key","Separate program that only visits: `track=False` (3.13)."], on: ["mem"], o: {"mem":{"l":"The tracker","c":["program 2 attaches and ends","track=False","the block lives on"],"hl":[2]}},
      f: [["mem","mem","good","track=False"]], note: "SharedMemory(name=\"weather\", track=False)", m: ["program 2 attaches and ends","track=False","the block lives on"] },
    { tag: "CONCEPT", n: "A process that keeps objects", h: "What does a `Manager` do?", 
      p: ["Sometimes it is not about gigabytes, but about a small common dict: which regions are ready, which failed. `with Manager() as m: state = m.dict()` starts an extra process that keeps a real dict. You and the workers get a proxy, a stand-in. Every operation on it, `state[\"north\"] = 1`, is sent as a message to the manager, carried out there, and the answer comes back. Proxies can be pickled, so you can give them to a pool.",
          "There are `m.list()`, `m.Queue()`, `m.Lock()`, `m.Event()`, `m.Namespace()` and since 3.14 `m.set()`. Your own classes can be registered as well. It is comfortable, but slow: each access is a journey to another process and back, perhaps fifty microseconds instead of fifty nanoseconds. A loop with a million accesses takes a minute. So calculate with local variables and tell the manager only the result. `dict(state)` fetches everything with one message."],
      c: ["key","A manager gives comfort, not speed. Each access is a message."], on: ["mgr"], o: {"mem":{"l":"A process that keeps objects","c":["state[\"north\"] = 1","message → manager process → answer","everybody sees it"],"hl":[2]}},
      f: [["mgr","mem","good","message → manager process → answer"]], note: "with Manager() as m: state = m.dict()", m: ["state[\"north\"] = 1","message → manager process → answer","everybody sees it"] },
    { tag: "PROBLEM", n: "The change that disappears", h: "Why does `append` have no effect?", 
      p: ["The manager holds `state = m.dict(errors=[])`. A worker writes `state[\"errors\"].append(\"north\")`, and the list stays empty. `state[\"errors\"]` fetches a copy of the list from the manager. `append` changes this copy, and then it is thrown away. The manager has noticed nothing. A second surprise is `state[\"count\"] += 1`: that is one message for reading and one for writing, and between them another worker can write. Counts are lost.",
          "For the inner list there are two answers. Fetch it, change it, and assign it again: `e = state[\"errors\"]; e.append(x); state[\"errors\"] = e`, under a lock. Or put a proxy inside: `state[\"errors\"] = m.list()`. Then `append` is a single message. For the counter you need `with lock:` around the line, with an `m.Lock()`. Better still is not to share at all: the workers return their results, and the main program puts them together."],
      c: ["warn","From a managed dict you get copies. Change and assign again, or put a proxy inside."], bad: ["mgr"], o: {"mem":{"l":"The change that disappears","c":["state[\"errors\"].append(\"north\")","changes a copy","the manager still has []"],"hl":[2]}},
      f: [["mgr","mem","bad","changes a copy"]], note: "state[\"errors\"] = m.list()", m: ["state[\"errors\"].append(\"north\")","changes a copy","the manager still has []"] },
    { tag: "TRADE-OFF", n: "Four ways to share", h: "Which one do you take?", 
      p: ["Ask first whether you need to share at all. If each worker can read its own part from a file or a database, that is the simplest and safest way. A file in a format such as Parquet or `.npy` can also be opened with memory mapping: `np.load(path, mmap_mode=\"r\")`. Then the system loads only the pages that are used, and all processes use the same ones. For data that is only read this is shared memory without any `unlink`.",
          "If the data is made in memory, or several write into it, take `SharedMemory`. For a few numbers with a lock take `Value` and `Array`. For small mixed state take a `Manager`, or let the main program collect it. And if you share a very large part of your state, ask whether threads would be better: in the free-threaded build they calculate in parallel and share everything, and NumPy releases the GIL in many of its long operations even in the normal build."],
      c: ["key","File first, then shared memory for large arrays, a manager only for small state."], on: ["main"], o: {"mem":{"l":"Four ways to share","c":["large table, read only","np.load(…, mmap_mode=\"r\")","one copy for all, no cleaning up"],"hl":[2]}},
      f: [["main","mem","good","np.load(…, mmap_mode=\"r\")"]], note: "a = np.load(\"temps.npy\", mmap_mode=\"r\")", m: ["large table, read only","np.load(…, mmap_mode=\"r\")","one copy for all, no cleaning up"],
      table: [["Need","Take","Watch out for"],["each worker reads its part","file, `mmap`","format, chunks"],["large array, written by many","`SharedMemory`","regions, `close`, `unlink`"],["some numbers","`Value`, `Array`","`get_lock()`"],["small dict or list","`Manager`","slow, nested copies"]] },
    { tag: "INTERVIEW", n: "A fast pipeline", h: "How do video and AI programs do it?", 
      p: ["Programs for video or machine learning move large arrays all the time. They do not create a block per picture, since creating costs time too. They create a ring at the start: say, sixteen places of the same size in one block. The reader writes a picture into place 5 and puts the number 5 into a normal queue. The worker takes the number, works on the picture in place, and puts 5 into a second queue, which says “free again”. The pictures never move.",
          "This is the pattern worth remembering: large data in shared memory, small messages through a queue. The queue also gives the order: nobody touches a place whose number they do not have, so no lock is needed. PyTorch does something similar in its `DataLoader` with several workers. In an interview draw the block, the two queues and one number on its way. Then add the end: who calls `unlink()` when a worker crashes in the middle?"],
      c: ["key","Data stays in the block, only the number of the place travels."], on: ["work"], o: {"mem":{"l":"A fast pipeline","c":["16 places, picture in place 5","queue.put(5)","a few bytes instead of 6 MB"],"hl":[2]}},
      f: [["work","mem","good","queue.put(5)"]], note: "free = mp.Queue(); ready = mp.Queue()", m: ["16 places, picture in place 5","queue.put(5)","a few bytes instead of 6 MB"] },
    { tag: "RECAP", n: "The weather map again", h: "What do we keep?", 
      p: ["The weather service creates one block of 800 MB and lets the reader write directly into it. The pool gets the name, the number of values and the borders of a region. Each worker attaches, builds a view, calculates the average, lets go of the view and closes. Nothing is copied. At the end, in a `finally`, the main program closes and unlinks. A small managed dict would be possible for the state, but the return values of the workers are enough.",
          "In an interview the question often is: “How do you give a large array to several processes?” Start with the reason, pickle copies it for each. Then the ways: file with memory mapping, shared memory with NumPy, fork on Linux with its danger. Then the three duties of shared memory, and this is where practice shows: regions or locks, views before `close`, and `unlink` exactly once. And say honestly that it is worth it only for large data."],
      c: ["key","Name and shape to the workers, own regions, views away, `close`, one `unlink`."], on: ["main"], o: {"mem":{"l":"The weather map again","c":["800 MB, 8 workers","shared memory","one copy, no transport"],"hl":[2]}},
      f: [["main","mem","good","shared memory"]], note: "pool.submit(mean, shm.name, n, start, stop)", m: ["800 MB, 8 workers","shared memory","one copy, no transport"],
      table: [["Question","Answer"],["What is in the block?","flat bytes, no Python objects"],["What do I send?","name, shape, type"],["Who cleans up?","each: `close`; owner: `unlink`"],["Is it safe?","only with own regions or a lock"],["And a Manager?","small state, slow, copies inside"]] },
  ],
  code: { title: 'PYTHON', name: "weather.py", local: "starts processes", src: `from concurrent.futures import ProcessPoolExecutor
from multiprocessing.shared_memory import SharedMemory

def mean(name, start, stop):
    shm = SharedMemory(name=name)                  # attach, nothing is copied
    try:
        with shm.buf[start * 8:stop * 8].cast("d") as part:
            part[0] += 0                           # we could write here: only our region
            return sum(part) / len(part)
    finally:
        shm.close()                                # this process lets go

if __name__ == "__main__":
    n = 100_000
    shm = SharedMemory(create=True, size=n * 8)
    try:
        with shm.buf[:n * 8].cast("d") as temps:   # bytes seen as C doubles
            for i in range(n):
                temps[i] = 20 + i // 25_000        # four regions: 20, 21, 22, 23 degrees
        with ProcessPoolExecutor(2) as pool:
            jobs = [pool.submit(mean, shm.name, a, a + 25_000) for a in range(0, n, 25_000)]
            print([j.result() for j in jobs])
        view = shm.buf[:8].cast("d")
        try:
            shm.close()
        except BufferError as e:
            print("BufferError:", e)
        view.release()                             # views first
    finally:
        shm.close()
        shm.unlink()                               # once, by the owner
    try:
        SharedMemory(name=shm.name)
    except FileNotFoundError:
        print("the block is gone")`, out: `[20.0, 21.0, 22.0, 23.0]
BufferError: cannot close exported pointers exist
the block is gone
` },
  codes: [{ title: 'PYTHON', name: "board.py", local: "starts processes", src: `import multiprocessing as mp

def report(state, lock, region):
    state["wrong"].append(region)                  # changes a copy, which is thrown away
    state["right"].append(region)                  # an inner proxy: one message
    with lock:
        state["count"] += 1                        # two messages, so a lock

if __name__ == "__main__":
    with mp.Manager() as m:                        # an extra process keeps the objects
        state = m.dict(wrong=[], right=m.list(), count=0)
        lock = m.Lock()
        team = [mp.Process(target=report, args=(state, lock, r)) for r in ("north", "south")]
        for p in team: p.start()
        for p in team: p.join()
        print("wrong:", state["wrong"])
        print("right:", sorted(state["right"]))
        print("count:", state["count"])
        print(type(state).__name__, "is a dict:", isinstance(state, dict))
        mine = state.copy()                        # a normal dict, fetched with one message
        print(type(mine).__name__, sorted(mine))`, out: `wrong: []
right: ['north', 'south']
count: 2
DictProxy is a dict: False
dict ['count', 'right', 'wrong']
` }, { title: 'PYTHON', name: "numpy_view.py", norun: true, src: `import numpy as np
from multiprocessing.shared_memory import SharedMemory

def attach(name, shape):
    shm = SharedMemory(name=name)
    a = np.ndarray(shape, dtype="f8", buffer=shm.buf)   # looks at the block, no copy
    return shm, a                                       # keep both together!

def work(name, shape, row):
    shm, a = attach(name, shape)
    a[row] *= 2              # writes into the block; a = a * 2 would leave it
    result = float(a[row].mean())
    del a                    # the view first
    shm.close()
    return result` }],
  quiz: [["Who calls `unlink()`?",["Every process that has attached","The owner, exactly once","Nobody, Python does it"],1,"`close()` is the duty of everybody. `unlink()` removes the block, and that must happen once."],["`state = manager.dict(errors=[])`, then `state[\"errors\"].append(1)`. What does the manager have?",["[1]","[]","A KeyError"],1,"You have changed a copy. Assign it again, or put `manager.list()` inside."],["`a` is a NumPy array on shared memory. What does `a = a * 2` do?",["It doubles the shared values","It creates a private array and leaves the block alone","It raises a BufferError"],1,"To write into the block use `a *= 2` or `a[:] = a * 2`."]],
  cheat: ["`shm = SharedMemory(create=True, size=n)` → send `shm.name` and the shape.","Worker: `SharedMemory(name=name)`; a visitor from a separate program: `track=False` (3.13).","`shm.buf[:n*8].cast(\"d\")` or `np.ndarray(shape, \"f8\", buffer=shm.buf)`.","Views first, then `close()` in each process, `unlink()` once in a `finally`.","No lock inside: give each writer its own region.","`a[:] = …` writes into the block, `a = …` leaves it.","`Manager().dict()`: each access is a message; inner lists are copies.","Read only: a file with `mmap_mode=\"r\"` is often simpler."],
}),
/* == end shared-memory == */
/* == subinterpreters == */
'subinterpreters': lesson({
  min: 30,
  learn: ["Explain what an interpreter is, and how several fit into one process","Run code with `concurrent.interpreters` and `InterpreterPoolExecutor`","Say what is shared, what is copied and what is refused","Send messages through a queue between interpreters","Read errors that come from another interpreter","Compare threads, interpreters and processes for a real task"],
  met: ["Input", "Operation", "Result"],
  boxes: [["proc","Process","server","one process, one memory"],["main","Main interpreter","code","your program"],["sub","Subinterpreter","gear","own modules, own GIL"],["queue","Queue","layers","copies travel between them"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The price list", h: "Is there something between thread and process?", 
      p: ["A shop calculates new prices for 200,000 articles every minute. The rules are pure Python, so threads do not help in the normal build. Processes help, but each worker is a complete Python with its own memory, and starting eight of them takes a noticeable moment. What we would like is a thread that has a Python world of its own, with its own GIL, but inside the same process. This exists, and it is called a subinterpreter.",
          "The idea is old. The C interface could create several interpreters since the 1990s, and `mod_wsgi` used it to keep web applications apart. But all of them shared one GIL, so nothing ran in parallel. Python 3.12 gave each interpreter its own GIL (PEP 684). Python 3.14 brought the module `concurrent.interpreters` (PEP 734) and the `InterpreterPoolExecutor`. Since then you can use them without a line of C."],
      c: ["key","A subinterpreter: apart like a process, light like a thread."], on: ["proc"], o: {"mem":{"l":"The price list","c":["4 jobs in pure Python","InterpreterPoolExecutor(4)","they really run at the same time"],"hl":[2]}},
      f: [["proc","mem","good","InterpreterPoolExecutor(4)"]], note: "from concurrent.futures import InterpreterPoolExecutor", m: ["4 jobs in pure Python","InterpreterPoolExecutor(4)","they really run at the same time"] },
    { tag: "THEORY", n: "Worlds in one house", h: "What belongs to an interpreter?", 
      p: ["An interpreter is all that Python needs to run code: the table `sys.modules` with the loaded modules, their global variables, the builtins, `sys.path`, the memory of small objects, the garbage collector and, since 3.12, the GIL. If you create a second one in the same process, it starts with a fresh set of all this. `import json` there loads the module a second time, with its own globals. If one changes a global variable, the other does not notice.",
          "The process, however, is the same for all. So they share what belongs to the operating system: the process number, open file descriptors, the working directory, and the memory as a whole. `os.chdir()` in one interpreter changes the directory for all. And a crash in C code takes the whole house with it. So it is a separation for order and speed, not for safety. Code that you do not trust still belongs in a process of its own."],
      c: ["key","Own: modules, globals, GIL. Shared: process number, working directory, crash."], on: ["sub"], o: {"mem":{"l":"Worlds in one house","c":["os.chdir(\"..\") in the subinterpreter","same process","the directory changes for all"],"hl":[2]}},
      f: [["sub","mem","good","same process"]], note: "interp.exec(\"import os; os.chdir('..')\")", m: ["os.chdir(\"..\") in the subinterpreter","same process","the directory changes for all"] },
    { tag: "CONCEPT", n: "The first steps", h: "How do you run something in another interpreter?", v: "Python 3.14", 
      p: ["`interp = interpreters.create()` makes a new interpreter. `interp.exec(\"...\")` runs source text in it, `interp.call(f, 3)` runs a function there and gives you the result. State stays between the calls: a counter that a function keeps in a global goes on counting, in the subinterpreter, while the variable of the same name in your program stays at zero. `interp.close()` ends it, and what was in it is gone.",
          "Important: `call` runs in the thread that calls it. Your program waits, as for a normal function. An interpreter is a place, not a worker. For parallel work you need a thread that goes there. `interp.call_in_thread(f, 3)` starts one and returns the `Thread`, but gives no result. For most tasks this is too much work by hand, and therefore the next step shows the pool, which has threads, interpreters and results all ready."],
      c: ["warn","`create` and `call` alone run nothing in parallel. A thread has to go into the interpreter."], on: ["main"], o: {"mem":{"l":"The first steps","c":["interp.call(count) twice","a global in the subinterpreter","1, then 2; in the main program still 0"],"hl":[2]}},
      f: [["main","mem","good","a global in the subinterpreter"]], note: "interp = interpreters.create(); interp.call(f, 3)", m: ["interp.call(count) twice","a global in the subinterpreter","1, then 2; in the main program still 0"] },
    { tag: "SOLUTION", n: "The pool", h: "How do you use eight cores with one word?", v: "Python 3.14", 
      p: ["`InterpreterPoolExecutor` is the third brother of the executors you know. Each worker is a thread with its own interpreter. `map`, `submit`, `initializer`, `as_completed`, everything is the same. So the test is simple: write the program with `ProcessPoolExecutor`, change one word, and measure. On the computer where this lesson was written, four calculations took 1.1 seconds one after the other, 1.25 with threads, and about 0.5 with interpreters and with processes.",
          "The work itself is equally quick, since it is the same Python. The difference is around it. Starting four workers took 0.2 seconds with interpreters and 0.4 with processes. Each additional interpreter needed about 3 MB, a process more than 10. Do not forget the `__main__` guard: to find your functions, the other interpreter may read your main file again, just like a spawned process. With heavy imports the start is slow in both cases."],
      c: ["key","Same interface: exchange the class name and measure."], on: ["sub"], o: {"mem":{"l":"The pool","c":["ProcessPoolExecutor → InterpreterPoolExecutor","same program","same speed, quicker start"],"hl":[2]}},
      f: [["sub","mem","good","same program"]], note: "with InterpreterPoolExecutor(4) as pool: pool.map(price, parts)", m: ["ProcessPoolExecutor → InterpreterPoolExecutor","same program","same speed, quicker start"] },
    { tag: "THEORY", n: "What may cross over?", h: "Why is a list copied although the memory is the same?", 
      p: ["Both interpreters live in the same memory, so why not simply pass on the address of a list? Because every use of an object changes its reference count. With two GILs two threads would do this at the same moment, and counts would be lost. So the rule is: no normal object belongs to two interpreters. Simple values such as `int`, `float`, `str`, `bytes`, `bool`, `None` and tuples of them are handed over by a quick special way. The other side gets an equal value.",
          "Everything else goes through pickle, as between processes: lists, dicts, your own objects. A copy arrives, and changes do not come back. What cannot be pickled raises a `NotShareableError`: a lock, an open file, an inner function that uses variables of the outer one. `interpreters.is_shareable(x)` tells you whether the quick way is possible. So the change from processes to interpreters does not save you from the thought “small data, much work”."],
      c: ["key","Simple values cross quickly, the rest as a pickled copy, nothing as a common object."], on: ["queue"], o: {"mem":{"l":"What may cross over?","c":["d = {\"a\": [1]}","interp.call(change, d)","a changed copy comes back, d stays"],"hl":[2]}},
      f: [["queue","mem","good","interp.call(change, d)"]], note: "interpreters.is_shareable([1])   # False: needs pickle", m: ["d = {\"a\": [1]}","interp.call(change, d)","a changed copy comes back, d stays"],
      table: [["Object","How it crosses"],["`int`, `str`, `bytes`, `None`, tuples of them","quick, equal value"],["list, dict, own objects","pickle, a copy"],["`memoryview`, `interpreters.Queue`","really shared"],["lock, file, closure","`NotShareableError`"]] },
    { tag: "CONCEPT", n: "Really shared", h: "Is there nothing that both can see?", 
      p: ["There are two exceptions. The first is a `memoryview`. If you give an interpreter a view of a `bytearray`, both see the same bytes: `interp.prepare_main(buf=memoryview(data))`, and `buf[0] = 65` over there changes your `data`. So large amounts of numbers need no copy and no name in the operating system, unlike `SharedMemory` between processes. The rule of the last lesson is the same: nobody protects these bytes, so give each worker its own region.",
          "The second is the queue: `q = interpreters.create_queue()`. It can be given to other interpreters, and all look at the same queue. The entries themselves are copied on their way. The methods are those of `queue.Queue`, without `task_done`, `join` and `shutdown`. If an interpreter is closed, its entries that nobody has fetched lose their content, and `get` returns the marker `UNBOUND`. So fetch first and close afterwards, or a result becomes a puzzle."],
      c: ["key","Only `memoryview` and the queue are common. Bytes need regions, the queue copies its entries."], on: ["queue"], o: {"mem":{"l":"Really shared","c":["data = bytearray(b\"abcd\")","over there: buf[0] = 65","b\"Abcd\" here, too"],"hl":[2]}},
      f: [["queue","mem","good","over there: buf[0] = 65"]], note: "interp.prepare_main(buf=memoryview(data))", m: ["data = bytearray(b\"abcd\")","over there: buf[0] = 65","b\"Abcd\" here, too"] },
    { tag: "PROBLEM", n: "The foreign error", h: "Why does `except KeyError` not work?", 
      p: ["You call `interp.call(find, \"lamp\")`, and the function raises a KeyError. With `except KeyError` you catch nothing. An exception is an object and belongs to its interpreter, so it cannot come to you. You get an `interpreters.ExecutionFailed`. Its text contains the original traceback, and `e.excinfo` has a small description: `e.excinfo.type.__name__` is `\"KeyError\"`, `e.excinfo.msg` the message. If you want to react to the kind of error, you have to compare this name.",
          "The pool is more comfortable. There the worker catches the exception, pickles it, and `future.result()` raises a real `KeyError` in your program, with the `ExecutionFailed` as its cause. This is one more reason to use the pool. `ExecutionFailed` is a subclass of `InterpreterError`. So `except interpreters.InterpreterError` also catches the call to an interpreter that has already been closed, which raises an `InterpreterNotFoundError`."],
      c: ["warn","`interp.call` raises `ExecutionFailed`, never the original type. The pool gives you the original."], bad: ["sub"], o: {"mem":{"l":"The foreign error","c":["KeyError in the subinterpreter","interp.call / pool.submit","ExecutionFailed / KeyError"],"hl":[2]}},
      f: [["sub","mem","bad","interp.call / pool.submit"]], note: "except interpreters.ExecutionFailed as e: print(e.excinfo.type.__name__)", m: ["KeyError in the subinterpreter","interp.call / pool.submit","ExecutionFailed / KeyError"] },
    { tag: "PROBLEM", n: "The library says no", h: "Why does an import fail only over there?", 
      p: ["`ImportError: module … does not support loading in subinterpreters`. Many C extensions keep their data in static C variables. These exist once per process, so two interpreters would share them, and with two GILs they would be damaged. Python therefore lets an extension load only if it declares that it keeps its data per interpreter. Pure Python modules always work, and so do the C modules of the standard library that you meet every day.",
          "For other packages it is a question of time and of the version. NumPy refused for a long time, and with it everything built on top, such as pandas. So the first test before any plan is short: `interp.exec(\"import mylib\")` for each library you need. If it fails, use processes. There is a second group of surprises: in these interpreters `os.fork()` and daemon threads are switched off, and libraries that start such threads fail there with a `RuntimeError`."],
      c: ["warn","Test the import of each library in a subinterpreter first. One refusal decides the question."], bad: ["sub"], o: {"mem":{"l":"The library says no","c":["interp.exec(\"import mylib\")","static data in C","ImportError"],"hl":[2]}},
      f: [["sub","mem","bad","static data in C"]], note: "interp.exec(\"import mylib\")   # the first test", m: ["interp.exec(\"import mylib\")","static data in C","ImportError"] },
    { tag: "CONCEPT", n: "Two that talk", h: "How does a long-running helper look?", 
      p: ["Not every task is a pool. The shop also wants a price service that keeps its rules loaded and answers questions. It gets an interpreter of its own, a thread and two queues. `interp.call_in_thread(serve, questions, answers)` starts the loop. `serve` takes an article from the first queue, calculates, and puts the answer into the second. A `None` ends the loop. In the main program this looks like a conversation with a separate program.",
          "This way of working has a name: the actor model, known from Erlang. Each actor has a state that nobody else can touch, and all talk through messages. A race on a common dict is impossible, since there is no common dict. The state needs no lock. What remains is the order of messages and the question what happens if one side waits for ever. So use `get(timeout=…)` and give the queue a `maxsize`, as with threads."],
      c: ["key","One interpreter, one thread, two queues: an actor with a state of its own."], on: ["queue"], o: {"mem":{"l":"Two that talk","c":["questions.put(\"lamp\")","serve in its own interpreter","answers.get() → (\"lamp\", 12.5)"],"hl":[2]}},
      f: [["queue","mem","good","serve in its own interpreter"]], note: "t = interp.call_in_thread(serve, questions, answers)", m: ["questions.put(\"lamp\")","serve in its own interpreter","answers.get() → (\"lamp\", 12.5)"] },
    { tag: "CASE", n: "Classes in the main file", h: "Why can my object not come back?", 
      p: ["A small trap costs many people an hour. Your main file defines `class Price`. You send a `Price` to the function, and that works. The function returns a `Price`, and `interp.call` ends with a `NotShareableError`. In the subinterpreter your main file is not `__main__`. It is read again and lives there under an artificial module name, `<fake __main__>`. An object of a class from there has this name in its pickle, and your program cannot find such a module.",
          "The answer is easy: put classes and functions that are to travel into a module of their own, for example `prices.py`, and import it. Then both sides find `prices.Price`, and all is well. The same advice helps for processes, for tests and for tidy code in general. As a quick solution return a tuple or a dict of simple values. That is faster anyway, since tuples of simple values do not need pickle."],
      c: ["warn","Classes that are to come back belong in a module, not in the main file."], bad: ["main"], o: {"mem":{"l":"Classes in the main file","c":["class Price in main.py","a function over there returns Price","NotShareableError"],"hl":[2]}},
      f: [["main","mem","bad","a function over there returns Price"]], note: "from prices import Price, compute", m: ["class Price in main.py","a function over there returns Price","NotShareableError"] },
    { tag: "TRADE-OFF", n: "Three ways", h: "Thread, interpreter or process?", 
      p: ["Threads are the lightest and share everything, with all the danger that brings. In the normal build they are right for waiting, not for calculating. Interpreters calculate in parallel, start more quickly than processes, need less memory, and can share bytes directly. But they share one fate: a crash or a memory error hits all of them. And they need libraries that play along. Processes are the heaviest, and the safest: one can be killed, limited and replaced without the others noticing.",
          "And the free-threaded build? It removes the GIL, so that normal threads calculate in parallel and share all objects. That is the most comfortable way, but you must protect your data with locks, and your libraries must support this build. Interpreters go the other way: they share nothing, so there is nothing to protect. Both ways exist side by side. For new code with pure Python calculation, try the interpreter pool first, and keep the process pool as a safe way back."],
      c: ["key","Waiting: threads. Calculating: interpreters or processes. Danger of crashes: processes."], on: ["proc"], o: {"mem":{"l":"Three ways","c":["pure Python, 0.2 s start matters","InterpreterPoolExecutor","parallel, 3 MB each"],"hl":[2]}},
      f: [["proc","mem","good","InterpreterPoolExecutor"]], note: "Executor = InterpreterPoolExecutor if ok else ProcessPoolExecutor", m: ["pure Python, 0.2 s start matters","InterpreterPoolExecutor","parallel, 3 MB each"],
      table: [["Question","Threads","Interpreters","Processes"],["parallel Python (normal build)","no","yes","yes"],["objects","common","copies","copies"],["crash in C","hits all","hits all","hits one"],["all libraries","yes","only if they allow it","yes"],["end from outside","no","no","yes"]] },
    { tag: "INTERVIEW", n: "Is this only a new toy?", h: "What should you say about it?", 
      p: ["A good short answer: “A subinterpreter is a second Python in the same process, with its own modules and, since 3.12, its own GIL. So several threads, each in its own interpreter, can execute Python in parallel. Since 3.14 there is `InterpreterPoolExecutor` in the standard library. Objects are not shared, they are copied, mostly with pickle.” With this you have named mechanism, version and limit, and that is more than most candidates know.",
          "Then come the questions behind it. “Why not simply processes?” Quicker start, less memory, bytes can be shared directly. “Why not always?” Libraries with C code must support it, and a crash hits everything. “Is it a sandbox?” No, the memory is common, the documentation says clearly that it is not meant for security. If you have not used it in production, say so. An honest “I measured it, and for us the libraries were missing” is a strong sentence."],
      c: ["key","Second Python, same process, own GIL, copies instead of common objects."], on: ["main"], o: {"mem":{"l":"Is this only a new toy?","c":["“Is it a sandbox?”","same memory, same process","no"],"hl":[2]}},
      f: [["main","mem","good","same memory, same process"]], note: "PEP 684 (3.12): own GIL · PEP 734 (3.14): the module", m: ["“Is it a sandbox?”","same memory, same process","no"] },
    { tag: "RECAP", n: "The price list again", h: "What do we keep?", 
      p: ["The shop puts its rules into a module `prices.py`. Under the guard it creates an `InterpreterPoolExecutor`, once for the whole program. The articles are sent in parts of a thousand, as tuples of simple values, and the prices come back as tuples. Errors arrive as the original exceptions. A test in CI runs the same function in all three pools and compares the results, so that a change of class is possible at any time.",
          "For the rest of your work remember the order of questions. Is it waiting or calculating? Do all libraries load in a subinterpreter? Is the data small, or can it be bytes? Must one job be able to die alone? If the answers are calculating, yes, yes, no, then interpreters are a good choice. In all other cases one of the older ways is better, and thanks to the same interface you lose nothing by trying."],
      c: ["key","Calculating, libraries play along, small data, no crashes: interpreters."], on: ["proc"], o: {"mem":{"l":"The price list again","c":["200 parts of 1,000 articles","InterpreterPoolExecutor.map","all cores, one process"],"hl":[2]}},
      f: [["proc","mem","good","InterpreterPoolExecutor.map"]], note: "pool.map(prices.compute, parts)", m: ["200 parts of 1,000 articles","InterpreterPoolExecutor.map","all cores, one process"],
      table: [["Remember","Because"],["a thread has to go in","`call` alone runs in your thread"],["copies, no common objects","reference counts, two GILs"],["`memoryview` and queue are common","regions, or messages"],["test every import","C extensions with static data"],["no sandbox","one process, one memory"]] },
  ],
  code: { title: 'PYTHON', name: "worlds.py", py: "3.14", local: "starts other interpreters", src: `from concurrent import interpreters

calls = 0

def count():
    global calls
    calls += 1
    return calls

def change(d):
    d["a"].append(2)
    return d

def find(key):
    return {"chair": 40}[key]

if __name__ == "__main__":
    interp = interpreters.create()
    print("over there:", interp.call(count), interp.call(count), "| here:", calls)

    d = {"a": [1]}
    print("comes back:", interp.call(change, d), "| mine:", d)      # a pickled copy

    data = bytearray(b"abcd")
    interp.prepare_main(buf=memoryview(data))                       # the same bytes
    interp.exec("buf[0] = 65")
    print("shared bytes:", data)

    try:
        interp.call(find, "lamp")
    except interpreters.ExecutionFailed as e:                       # not a KeyError!
        print("failed:", e.excinfo.type.__name__, e.excinfo.msg)

    for x in (3, "text", (1, 2), [1, 2]):
        print(type(x).__name__, interpreters.is_shareable(x), end="; ")
    print()
    interp.close()
    try:
        interp.exec("1")
    except interpreters.InterpreterError as e:
        print(type(e).__name__)`, out: `over there: 1 2 | here: 0
comes back: {'a': [1, 2]} | mine: {'a': [1]}
shared bytes: bytearray(b'Abcd')
failed: KeyError 'lamp'
int True; str True; tuple True; list False; 
InterpreterNotFoundError
` },
  codes: [{ title: 'PYTHON', name: "shop.py", py: "3.14", local: "starts other interpreters", src: `import os
from concurrent import interpreters
from concurrent.futures import InterpreterPoolExecutor, ProcessPoolExecutor, ThreadPoolExecutor

def price(part):                             # simple values in, simple values out
    return tuple((name, round(cost * 1.19 + 2, 2)) for name, cost in part)

def fail(part):
    raise KeyError("lamp")

def where(_):
    return os.getpid()

def serve(questions, answers):               # an actor with a state of its own
    served = 0
    while (name := questions.get()) is not None:
        served += 1
        answers.put((name, served))

if __name__ == "__main__":
    parts = [(("chair", 40), ("lamp", 9)), (("table", 100),)]
    results = []
    for Pool in (ThreadPoolExecutor, InterpreterPoolExecutor, ProcessPoolExecutor):
        with Pool(2) as pool:
            results.append(list(pool.map(price, parts)))
            print(Pool.__name__, "same process:", pool.submit(where, 0).result() == os.getpid())
    print("all equal:", results[0] == results[1] == results[2], results[0][0])

    with InterpreterPoolExecutor(1) as pool:
        error = pool.submit(fail, ()).exception()
        print(repr(error), "from", type(error.__cause__).__name__)      # the original type

    interp = interpreters.create()
    questions, answers = interpreters.create_queue(), interpreters.create_queue()
    t = interp.call_in_thread(serve, questions, answers)
    for name in ("chair", "lamp", None):
        questions.put(name)
    t.join()
    print([answers.get() for _ in range(2)])                            # fetch first ...
    interp.close()                                                      # ... then close`, out: `ThreadPoolExecutor same process: True
InterpreterPoolExecutor same process: True
ProcessPoolExecutor same process: False
all equal: True (('chair', 49.6), ('lamp', 12.71))
KeyError('lamp') from ExecutionFailed
[('chair', 1), ('lamp', 2)]
` }],
  quiz: [["Why can several subinterpreters calculate in parallel?",["They are processes","Each has had its own GIL since 3.12","They have no GIL"],1,"A thread in interpreter A and a thread in interpreter B hold different GILs."],["You send a list to `interp.call(f, x)`, and f appends to it. What happens to your list?",["It grows, since the memory is the same","Nothing, a copy was sent","A NotShareableError"],1,"Lists cross with pickle. Only `memoryview` and the interpreter queue are really common."],["What does `interp.call(f)` raise if `f` raises a KeyError?",["KeyError","ExecutionFailed","RuntimeError"],1,"The exception object belongs to the other interpreter. `InterpreterPoolExecutor` does give you the KeyError."]],
  cheat: ["Subinterpreter: own modules, globals and GIL (3.12), in the same process.","`InterpreterPoolExecutor(4)` (3.14): same interface as the other two pools.","`interp = interpreters.create()` · `interp.call(f, x)` runs in your thread · `call_in_thread`.","Simple values and tuples cross quickly, the rest with pickle, as a copy.","Common: `memoryview` (own regions!) and `interpreters.create_queue()`.","`interp.call` → `ExecutionFailed` · the pool → the original exception.","First test: `interp.exec(\"import mylib\")`.","Classes that travel belong in a module. It is no sandbox."],
}),
/* == end subinterpreters == */
/* == parallel-frameworks == */
'parallel-frameworks': lesson({
  min: 30,
  learn: ["Say what joblib, Dask and Ray add to the standard library","Run a loop in parallel with joblib and cache its results","Describe work as a graph of tasks with Dask","Use partitions for data that does not fit into memory","Explain tasks, actors and the object store of Ray","Count the costs of a cluster before you build one"],
  met: ["Input", "Operation", "Result"],
  boxes: [["one","One machine","server","8 to 128 cores"],["joblib","joblib","bolt","a loop in parallel"],["dask","Dask","graph","graphs and large tables"],["ray","Ray","globe","tasks and actors on many machines"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The long night", h: "When is the process pool no longer enough?", 
      p: ["A team predicts the sales of 3,000 shops. For each shop a model is trained, which takes 40 seconds on one core. Together that is 33 hours. A computer with 8 cores needs a little more than four hours, one with 64 cores about half an hour. The `ProcessPoolExecutor` can do all this. So why do joblib, Dask and Ray exist? Because the team soon has further wishes, which the pool does not fulfil.",
          "After a crash in the third hour the finished shops should not be calculated again. The steps depend on each other: first load, then clean, then train, then compare. The table of all sales has 200 GB, the computer 32 GB. And in December the result is needed in ten minutes, so more machines have to help. Each of the three libraries answers some of these wishes. This lesson shows which, and what they cost."],
      c: ["key","First ask what the pool is missing. The answer names the tool."], on: ["one"], o: {"mem":{"l":"The long night","c":["3,000 models, 40 s each","1, 8, 64 cores","33 h, 4.2 h, 31 min"],"hl":[2]}},
      f: [["one","mem","good","1, 8, 64 cores"]], note: "3000 * 40 / 3600 / 8   # hours on 8 cores", m: ["3,000 models, 40 s each","1, 8, 64 cores","33 h, 4.2 h, 31 min"] },
    { tag: "THEORY", n: "The limit of dividing", h: "How much quicker can it get at all?", 
      p: ["Before you buy machines, do a small calculation. A program has parts that can be divided and parts that cannot: reading the list, putting the results together, writing the report. If 5 percent of the time cannot be divided, the program can never be more than 20 times quicker, even with a thousand cores. This is Amdahl’s law: with a share `p` that can be divided and `n` cores, the gain is `1 / ((1 - p) + p / n)`.",
          "With 95 percent and 8 cores the gain is 5.9, with 64 cores 15.4, and with 1,000 cores 19.6. The step from 64 to 1,000 cores costs a lot and brings almost nothing. So first make the part smaller that cannot be divided, and look at the algorithm. A profiler often finds a factor of ten in one evening, for free. One more limit is not in the formula: the transport between processes and machines grows with their number."],
      c: ["key","The part that cannot be divided sets the limit. 5 percent means at most 20 times."], on: ["one"], o: {"mem":{"l":"The limit of dividing","c":["p = 0.95, n = 8 / 64 / 1000","1 / ((1 - p) + p / n)","5.9 / 15.4 / 19.6"],"hl":[2]}},
      f: [["one","mem","good","1 / ((1 - p) + p / n)"]], note: "gain = 1 / ((1 - p) + p / n)", m: ["p = 0.95, n = 8 / 64 / 1000","1 / ((1 - p) + p / n)","5.9 / 15.4 / 19.6"] },
    { tag: "CONCEPT", n: "A loop in parallel", h: "What does joblib make easier?", 
      p: ["joblib is a small library for one machine. scikit-learn is built on it, so you probably have it already. The loop `[train(s) for s in shops]` becomes `Parallel(n_jobs=8)(delayed(train)(s) for s in shops)`. `delayed(train)(s)` does not call the function. It only notes down the function and its arguments, as a tuple. `Parallel` gives these notes to its workers and returns the results as a list, in the order of the input.",
          "What is better than in the pool? The workers come from the library loky. It uses `cloudpickle`, which can also send lambdas and functions from a notebook. The size of the parcels is adapted while running: if the jobs are short, joblib puts more of them together. `n_jobs=-1` means all cores, `-2` all but one. With `prefer=\"threads\"` it uses threads, which is right if the work happens in NumPy. And `return_as=\"generator\"` gives you results during the run."],
      c: ["key","`Parallel(n_jobs=8)(delayed(f)(x) for x in items)`: a loop, notebooks included."], on: ["joblib"], o: {"mem":{"l":"A loop in parallel","c":["delayed(train)(\"north\")","only a note","(train, (\"north\",), {})"],"hl":[2]}},
      f: [["joblib","mem","good","only a note"]], note: "results = Parallel(n_jobs=-1)(delayed(train)(s) for s in shops)", m: ["delayed(train)(\"north\")","only a note","(train, (\"north\",), {})"] },
    { tag: "CONCEPT", n: "Not a second time", h: "How do you go on after a crash?", 
      p: ["The second gift of joblib is `Memory`, a cache on disk. `memory = Memory(\"cache\")`, and above the function stands `@memory.cache`. The first call with certain arguments calculates and stores the result in a file. Every later call with equal arguments reads the file, even after a new start of the program. If the program crashes after 2,000 shops, the second run finds these 2,000 at once and calculates only the rest. No code for “where was I?” is needed.",
          "The key is made from the arguments and the source text of the function itself. If you change the function, its old results are no longer used. But joblib does not notice when a helper function changes that is called inside, or a file that is read. Then you delete the cache by hand, `memory.clear()`. Pass a version or the date of the file as an argument, and the problem is solved. Do not cache things that must be fresh, nor functions that write something."],
      c: ["warn","The cache knows arguments and the function itself, not its helpers and not the files it reads."], on: ["joblib"], o: {"mem":{"l":"Not a second time","c":["train(\"north\") a second time","cache on disk","read, not calculated"],"hl":[2]}},
      f: [["joblib","mem","good","cache on disk"]], note: "@memory.cache", m: ["train(\"north\") a second time","cache on disk","read, not calculated"] },
    { tag: "CONCEPT", n: "Large arrays", h: "How does joblib avoid copies?", 
      p: ["All 3,000 models need the same array with 500 MB of weather data. With a process pool you would now write the code of the lesson before last: shared memory, name, attach, unlink. joblib does it by itself. If an argument is a NumPy array of more than 1 MB, it is written once into a temporary file, and all workers open this file with memory mapping. The system loads each page only once. After the run joblib removes the file.",
          "You notice it only by one detail: in the worker the array is read-only. Whoever writes into it gets a `ValueError: assignment destination is read-only`. This protects you, since otherwise workers would change each other’s data. If a function needs to change the array, it makes a copy first. With `mmap_mode` and `max_nbytes` you can change the behaviour, but the normal setting is nearly always right. For results there is no such help, so return small ones."],
      c: ["key","Large NumPy arguments become a common file, opened read-only in the workers."], on: ["joblib"], o: {"mem":{"l":"Large arrays","c":["array of 500 MB, 8 workers","Parallel(...)(delayed(f)(a, s) ...)","one copy, read-only"],"hl":[2]}},
      f: [["joblib","mem","good","Parallel(...)(delayed(f)(a, s) ...)"]], note: "ValueError: assignment destination is read-only", m: ["array of 500 MB, 8 workers","Parallel(...)(delayed(f)(a, s) ...)","one copy, read-only"] },
    { tag: "CONCEPT", n: "First the plan", h: "What is a graph of tasks?", 
      p: ["Dask begins with another idea: first write down the whole plan, then carry it out. `load = dask.delayed(load)` makes a function that calculates nothing when it is called. It returns a `Delayed` object, a node in a graph. If you give this object to the next function, an arrow is created. In this way a net grows: load, clean, train, compare. Only `result.compute()` starts the work, and now Dask sees what depends on what.",
          "The advantage: all that does not depend on each other can run at the same time, without any planning by you. A node that is used twice is calculated once. A result that nobody needs any more is removed from memory. The danger: each `compute()` starts from the beginning. Whoever calls `compute()` in a loop, once for each shop, loads the same table 3,000 times. Collect the goals and call `dask.compute(*goals)` once. In notebooks this is the most frequent mistake."],
      c: ["warn","One `compute()` for everything. Each call begins again from the start."], on: ["dask"], o: {"mem":{"l":"First the plan","c":["total = add(load(1), load(2))","nothing has run yet","total.compute() → 3"],"hl":[2]}},
      f: [["dask","mem","good","nothing has run yet"]], note: "dask.compute(*goals)", m: ["total = add(load(1), load(2))","nothing has run yet","total.compute() → 3"] },
    { tag: "CONCEPT", n: "Larger than memory", h: "How do 200 GB fit into 32 GB?", 
      p: ["`dask.dataframe` looks like pandas, but a table consists of many pandas tables, the partitions. `df = dd.read_parquet(\"sales/\")` reads nothing but the description. `df.groupby(\"shop\").amount.sum()` extends the plan. At `compute()` each worker takes one partition of perhaps 100 MB, calculates its partial sums, and forgets the partition. At the end the partial results are put together. At no time is more than a few partitions in memory. `dask.array` does the same for NumPy.",
          "This works well for everything that can be put together from parts: sums, counts, filters. It is expensive when rows have to meet that lie in different partitions, for a join or a sort. Then nearly all data moves between the workers, and this is called a shuffle. Before you take this road, try the simple one: Polars or DuckDB on one machine often work through 200 GB in Parquet files, because they read only the needed columns. More on that in the module “Polars, Arrow & Visualisation”."],
      c: ["key","Partitions: calculate each part, then put the partial results together. A shuffle is expensive."], on: ["dask"], o: {"mem":{"l":"Larger than memory","c":["2,000 partitions of 100 MB","groupby().sum()","some partitions in memory, a small result"],"hl":[2]}},
      f: [["dask","mem","good","groupby().sum()"]], note: "dd.read_parquet(\"sales/\").groupby(\"shop\").amount.sum().compute()", m: ["2,000 partitions of 100 MB","groupby().sum()","some partitions in memory, a small result"] },
    { tag: "CONCEPT", n: "On many machines", h: "What changes with a cluster?", 
      p: ["Up to now Dask was a library in your process. It has several schedulers: threads as a rule for tables and arrays, processes for bags of Python objects, and `scheduler=\"synchronous\"`, which runs everything in one thread and is perfect for debugging. The fourth is `distributed`: `client = Client()` starts a scheduler and workers on your computer, `Client(\"tcp://10.0.0.5:8786\")` connects to a cluster. The rest of the program remains as it is.",
          "Even on one machine this fourth way is worth it, because of its dashboard. In the browser you see each task as a coloured bar: work, waiting, transport, and red for data on its way. You see at a glance whether the workers calculate or only send. On a cluster new questions come. Does each machine have the same Python and the same packages? Can all see the files? What happens when one falls out? Dask calculates its lost results again, since the graph knows how."],
      c: ["key","The same code, another scheduler. And look at the dashboard."], on: ["dask"], o: {"mem":{"l":"On many machines","c":["Client() / Client(\"tcp://…\")","same graph","this computer / a cluster"],"hl":[2]}},
      f: [["dask","mem","good","same graph"]], note: "total.compute(scheduler=\"synchronous\")   # for debugging", m: ["Client() / Client(\"tcp://…\")","same graph","this computer / a cluster"] },
    { tag: "CONCEPT", n: "Tasks and actors", h: "What is the idea of Ray?", 
      p: ["Ray was made for machine learning and thinks in single calls. `@ray.remote` above a function makes it a task: `ref = train.remote(\"north\")` starts at once, somewhere in the cluster, and returns a reference. `ray.get(ref)` fetches the result. If you give a reference to another task, Ray waits for it by itself. So a graph is created here too, but step by step while the program is running, not in advance. This is good if the next step depends on the last result.",
          "`@ray.remote` above a class makes an actor: an object that lives in a worker process and keeps its state, such as a loaded model or a counter. Calls to it are carried out one after the other. Large results lie in the object store, a shared memory on each machine. Workers on the same machine read NumPy arrays from it without a copy. You say what a task needs, `@ray.remote(num_gpus=1)`, and Ray finds a place for it. That is why it is popular with GPUs."],
      c: ["key","Function → task, class → actor, results lie in the common object store."], on: ["ray"], o: {"mem":{"l":"Tasks and actors","c":["train.remote(\"north\")","a reference at once","ray.get(ref) waits for the result"],"hl":[2]}},
      f: [["ray","mem","good","a reference at once"]], note: "@ray.remote(num_cpus=2)", m: ["train.remote(\"north\")","a reference at once","ray.get(ref) waits for the result"],
      table: [["Idea","Dask","Ray"],["unit","graph, table in partitions","single task, actor"],["when is it planned","in advance, at `compute()`","while running, at `.remote()`"],["strong at","large tables and arrays","machine learning, GPUs, state"]] },
    { tag: "PROBLEM", n: "Too many cooks", h: "Why do 8 workers use 64 threads?", 
      p: ["The team starts 8 processes on 8 cores, and it gets slower than with 4. In the task manager the computer is at 100 percent. The reason is hidden in the libraries: NumPy calls a mathematics library such as OpenBLAS or MKL, and this starts as many threads as there are cores. Eight processes with eight threads each are 64 threads for 8 cores. They push each other out, and the caches of the processor are emptied again and again.",
          "This is called oversubscription. The answer is to divide at only one level. Either few processes with many threads inside, or many processes with one thread each. The environment variables `OMP_NUM_THREADS=1` and `OPENBLAS_NUM_THREADS=1`, set before the start, limit the inner threads. joblib and Dask do this partly by themselves for their workers. With your own process pool you have to do it. The package `threadpoolctl` can show and change the number while the program is running."],
      c: ["warn","Processes times inner threads must not be larger than the number of cores."], bad: ["one"], o: {"mem":{"l":"Too many cooks","c":["8 processes × 8 BLAS threads","8 cores","64 threads that disturb each other"],"hl":[2]}},
      f: [["one","mem","bad","8 cores"]], note: "OMP_NUM_THREADS=1 python train.py", m: ["8 processes × 8 BLAS threads","8 cores","64 threads that disturb each other"] },
    { tag: "TRADE-OFF", n: "What a cluster costs", h: "When is a second machine worth it?", 
      p: ["A cluster is not just more cores. Data travels over the network, about ten times slower than from memory or worse. The same versions must be installed everywhere. Machines fail, and with fifty of them that happens every week. Logs are spread over fifty places. Somebody has to pay when it is forgotten and runs over the weekend. An error that you find on your computer in a minute takes an hour there.",
          "On the other side, single machines have become very large. In the cloud you can rent one with 64 or 128 cores and hundreds of gigabytes of memory by the hour, and your process pool runs there without a change. Our 33 hours of training become half an hour. So first larger, then more. A cluster is worth it if the data does not fit into one machine, if you need many GPUs, if the work comes all day long, or if a platform for it already exists in the company."],
      c: ["key","First a better algorithm, then a larger machine, and only then more machines."], on: ["ray"], o: {"mem":{"l":"What a cluster costs","c":["33 core hours","one machine with 64 cores, one hour","done, without a cluster"],"hl":[2]}},
      f: [["ray","mem","good","one machine with 64 cores, one hour"]], note: "1 × 64 cores before 8 × 8 cores", m: ["33 core hours","one machine with 64 cores, one hour","done, without a cluster"],
      table: [["Situation","Tool"],["a function over a list, one machine","`ProcessPoolExecutor`"],["the same in science or a notebook, with cache","joblib"],["tables larger than memory","Polars, DuckDB, then Dask or Spark"],["many steps that depend on each other","Dask"],["GPUs, models with state, many machines","Ray"],["jobs around the clock in a web service","Celery and similar queues"]] },
    { tag: "INTERVIEW", n: "Small samples", h: "How do you find out before you spend money?", 
      p: ["In an interview they give you a large number and look at how you proceed. “We have 50 million documents, and each takes 20 milliseconds.” Calculate aloud: one million seconds, so about 278 hours on one core, and with 64 cores a little more than four hours. Is it needed once or every hour? Once: one large machine for a night. Every hour: a cluster, or a quicker algorithm. This small calculation impresses more than a list of tools.",
          "Then describe how you work: first one document with a profiler. Then a hundred, one after the other. Then a thousand with the pool, to see whether four workers are nearly four times quicker. If not, find out why, before you add more of them. Write results in parts, so that a second run can go on. Make each job repeatable. And say what you would measure in operation: jobs per second, the share of failed ones, and the price for a million."],
      c: ["key","Calculate first: number × time ÷ cores. Then a sample, then the tool."], on: ["one"], o: {"mem":{"l":"Small samples","c":["50,000,000 × 20 ms","÷ 3600 ÷ 64 cores","278 h ÷ 64 = 4.3 h"],"hl":[2]}},
      f: [["one","mem","good","÷ 3600 ÷ 64 cores"]], note: "50e6 * 0.020 / 3600 / 64", m: ["50,000,000 × 20 ms","÷ 3600 ÷ 64 cores","278 h ÷ 64 = 4.3 h"] },
    { tag: "RECAP", n: "The long night again", h: "What do we keep?", 
      p: ["The team decides like this. The training becomes a joblib loop with `Memory`, so that a crash costs only the last shop. The weather array is passed as an argument and shared by itself. The table of 200 GB is first reduced by a query with DuckDB to what the models need, 4 GB. In December a machine with 64 cores is rented for an hour. Dask and Ray stay in the drawer, and the plan says at which number they would come out of it.",
          "You have now seen the whole ladder of parallel Python: threads, processes, interpreters, shared memory, and frameworks. Every step brings more power and more things that can break. The best engineers stand on the lowest step that is enough, and can say why. For this you need no love for a certain tool, but three numbers: the time of one job, the number of jobs, and the size of the data."],
      c: ["key","The lowest step that is enough. Three numbers decide: time per job, number, data size."], on: ["joblib"], o: {"mem":{"l":"The long night again","c":["40 s, 3,000 jobs, 4 GB","one machine, joblib with cache","half an hour, no cluster"],"hl":[2]}},
      f: [["joblib","mem","good","one machine, joblib with cache"]], note: "Parallel(n_jobs=64)(delayed(train)(s) for s in shops)", m: ["40 s, 3,000 jobs, 4 GB","one machine, joblib with cache","half an hour, no cluster"],
      table: [["Wish","Answer"],["a parallel loop with little code","joblib `Parallel`"],["go on after a crash","joblib `Memory`, or results in files"],["steps with dependencies","Dask `delayed`"],["data larger than memory","partitions, or Polars and DuckDB"],["state and GPUs on many machines","Ray actors"]] },
  ],
  code: { title: 'PYTHON', name: "night.py", src: `def gain(p, n):
    """Amdahl: share p can be divided, n cores."""
    return 1 / ((1 - p) + p / n)

for n in (8, 64, 1000):
    print(n, "cores:", round(gain(0.95, n), 1), "times quicker")

hours = 3000 * 40 / 3600
print("one core:", round(hours, 1), "h, 8 cores:", round(hours / 8, 1), "h")

class Task:                                  # Dask in twenty lines: a call that is only noted down
    def __init__(self, f, *args):
        self.f, self.args = f, args

    def compute(self, done=None):
        done = {} if done is None else done
        if id(self) not in done:             # a node that is used twice is calculated once
            values = [a.compute(done) if isinstance(a, Task) else a for a in self.args]
            done[id(self)] = self.f(*values)
        return done[id(self)]

loaded = []

def load(name):
    loaded.append(name)
    return {"north": 10, "south": 5}[name]

north, south = Task(load, "north"), Task(load, "south")
total = Task(lambda a, b: a + b, north, south)
share = Task(lambda a, t: round(a / t, 2), north, total)
print("planned, loaded so far:", loaded)
print("share of the north:", share.compute(), "loaded:", loaded)
total.compute()
print("a second compute() begins again:", loaded)`, out: `8 cores: 5.9 times quicker
64 cores: 15.4 times quicker
1000 cores: 19.6 times quicker
one core: 33.3 h, 8 cores: 4.2 h
planned, loaded so far: []
share of the north: 0.67 loaded: ['north', 'south']
a second compute() begins again: ['north', 'south', 'north', 'south']
` },
  codes: [{ title: 'PYTHON', name: "shops.py", lib: "joblib and Dask", src: `import tempfile

import dask
from joblib import Memory, Parallel, delayed

def train(shop):
    if shop == "torn":
        raise ValueError(f"{shop}: no data")
    return shop.upper()

if __name__ == "__main__":
    print(delayed(train)("north")[1:])                       # only a note
    print(Parallel(n_jobs=2)(delayed(train)(s) for s in ["north", "south"]))
    factor = 3
    print(Parallel(n_jobs=2)(delayed(lambda x: x * factor)(i) for i in range(3)))   # lambdas, too
    try:
        Parallel(n_jobs=2)(delayed(train)(s) for s in ["north", "torn"])
    except ValueError as e:
        print("error:", e)

    calls = []
    memory = Memory(tempfile.mkdtemp(), verbose=0)

    @memory.cache
    def slow(x):
        calls.append(x)
        return x * 2

    print(slow(2), slow(2), slow(5), "calculated:", calls)   # the second one comes from disk

    @dask.delayed
    def load(x):
        calls.append(f"load {x}")
        return x

    @dask.delayed
    def add(a, b):
        return a + b

    calls.clear()
    data = load(5)
    goals = [add(data, 1), add(data, 2)]
    print("planned:", type(goals[0]).__name__, calls)
    print(dask.compute(*goals, scheduler="synchronous"), calls)   # loaded once
    calls.clear()
    for g in goals:
        g.compute(scheduler="synchronous")
    print("compute in a loop:", calls)                             # loaded twice`, out: `(('north',), {})
['NORTH', 'SOUTH']
[0, 3, 6]
error: torn: no data
4 4 10 calculated: [2, 5]
planned: Delayed []
(6, 7) ['load 5']
compute in a loop: ['load 5', 'load 5']
` }, { title: 'PYTHON', name: "cluster.py", norun: true, src: `import ray

ray.init()                              # this computer; with an address: a cluster

@ray.remote(num_cpus=2)                 # a task: starts at once, somewhere
def train(shop, weather):
    return shop, len(weather)

@ray.remote                             # an actor: an object with a state in a worker
class Progress:
    def __init__(self):
        self.done = 0
    def add(self):
        self.done += 1
        return self.done

weather = ray.put(list(range(1000)))    # once into the object store
progress = Progress.remote()
refs = [train.remote(s, weather) for s in ("north", "south")]
while refs:
    ready, refs = ray.wait(refs)        # the first one that is ready
    print(ray.get(ready[0]), ray.get(progress.add.remote()))` }],
  quiz: [["10 percent of a program cannot be divided. What is the greatest possible gain?",["10 times","90 times","No limit with enough cores"],0,"Amdahl: 1 / 0.1 = 10, even with endless cores."],["What does `delayed(f)(x)` do in joblib?",["It starts `f(x)` in a process","It notes down function and arguments","It waits a moment and calls `f(x)`"],1,"Only `Parallel` carries out the notes."],["A loop calls `g.compute()` for 100 Dask goals that use the same table. What happens?",["The table is loaded once","The table is loaded 100 times","An error is raised"],1,"Each `compute()` begins from the start. `dask.compute(*goals)` loads it once."]],
  cheat: ["Amdahl: `1 / ((1 - p) + p / n)`; 5 % not divisible → at most 20 times.","joblib: `Parallel(n_jobs=-1)(delayed(f)(x) for x in items)`, lambdas and notebooks included.","`Memory(\"cache\").cache`: results on disk, go on after a crash.","Dask: plan first, `dask.compute(*goals)` once; `scheduler=\"synchronous\"` for debugging.","Partitions for data larger than memory; a shuffle is expensive.","Ray: `f.remote(x)` → reference → `ray.get`; class → actor with state.","`OMP_NUM_THREADS=1` if there are many processes.","Better algorithm → larger machine → more machines."],
}),
/* == end parallel-frameworks == */
};
