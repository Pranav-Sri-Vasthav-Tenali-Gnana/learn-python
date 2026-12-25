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
};
