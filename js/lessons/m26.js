import { lesson } from '../mk.js';

export default {
/* == race-conditions == */
'race-conditions': lesson({
  min: 30,
  learn: ["Explain a lost update step by step","Say what a data race and a race condition have in common, and what not","Judge which operations on list, dict and int are safe, and on what promise","Recognise check-then-act and read-modify-write in a code review","Use the switch interval and a Barrier to make a race visible","Choose between a lock, one owner and a single atomic call"],
  met: ["Input", "Operation", "Result"],
  boxes: [["desk","Ticket desk","user","a thread that sells seats"],["state","Shared state","db","the number of free seats"],["switch","Thread switch","clock","may come between two instructions"],["guard","Guard","lock","lock, owner or atomic call"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two desks, one seat", h: "How can one seat be sold twice?", 
      p: ["A theatre sells tickets at two desks. In the program each desk is a thread, and both look at the same variable `free`. One seat is left. Anna asks at desk one, Ben at desk two, in the same second. Both desks see `free == 1`, both print a ticket, and in the evening two people stand in front of one chair. The program ran without any error message.",
          "That is a race condition: the result depends on which thread happens to be quicker. It is unpleasant because it hides. In a thousand tests the desks take turns nicely, and on the evening of the big premiere they do not. This lesson shows where the gap is, which operations have none, and how you find such places by reading. The tools that close the gap, such as `Lock`, get their own lesson."],
      c: ["key","A race condition: the result depends on the order in which the threads happen to run."], on: ["desk"], o: {"mem":{"l":"Two desks, one seat","c":["free = 1","two desks at once","two tickets, one seat"],"hl":[2]}},
      f: [["desk","mem","good","two desks at once"]], note: "if free > 0: free -= 1", m: ["free = 1","two desks at once","two tickets, one seat"] },
    { tag: "THEORY", n: "One line, four steps", h: "What does `free -= 1` really do?", 
      p: ["Python translates your line into bytecode, small instructions for the interpreter. `free -= 1` becomes four of them: load the value of `free`, load the number 1, subtract, store the result under the name `free`. Between loading and storing, the value lies on the private stack of this thread. If another thread changes `free` in the meantime, the first one does not notice it. It goes on calculating with its old number.",
          "You can look at it yourself with `dis.dis(sell)`. The augmented form is not a special instruction that changes the variable in place. For an int this would not even be possible, because an int never changes; a new object is made and the name is bound to it. The pattern has a name: read, modify, write. Whenever you see it on something that two threads share, ask what happens between the first step and the last."],
      c: ["key","`x -= 1` is read, calculate, store. The value in between belongs to one thread only."], on: ["state"], o: {"mem":{"l":"One line, four steps","c":["free -= 1","LOAD, LOAD, BINARY_OP, STORE","a gap between LOAD and STORE"],"hl":[2]}},
      f: [["state","mem","good","LOAD, LOAD, BINARY_OP, STORE"]], note: "dis.dis(sell)", m: ["free -= 1","LOAD, LOAD, BINARY_OP, STORE","a gap between LOAD and STORE"] },
    { tag: "PROBLEM", n: "The lost update", h: "Where did one sale go?", 
      p: ["Ten seats are free. Desk one loads 10. Now the operating system lets desk two run: it loads 10 as well, subtracts 1 and stores 9. Then desk one goes on, exactly where it stopped. It still has its 10, calculates 9 and stores 9. Two tickets are sold, but the counter went down by one. The work of desk two has been overwritten, and this is called a lost update.",
          "Nobody made a mistake that one could see in a single line. Every thread for itself is right. Only the interleaving, the order in which their steps are mixed, is wrong. Two threads with four steps each can be mixed in 70 ways, and only two are right: the ones where one desk finishes before the other begins. In practice you see almost only these two, because a thread usually runs for a long while before it is interrupted. That is why running the program often proves so little."],
      c: ["warn","Each thread is right on its own. The mixture of their steps is wrong."], bad: ["state"], o: {"mem":{"l":"The lost update","c":["both read 10","both store 9","2 sold, counter -1"],"hl":[2]}},
      f: [["state","mem","bad","both store 9"]], note: "10 - 1 = 9, twice", m: ["both read 10","both store 9","2 sold, counter -1"] },
    { tag: "THEORY", n: "When Python changes threads", h: "When can the other thread come in?", 
      p: ["In the normal build of CPython only the thread that holds the GIL executes bytecode. After 5 milliseconds another waiting thread may ask for it; this time is `sys.getswitchinterval()`. The running thread does not stop at once. It looks for the request at certain places only: at the start of a Python function, at the jump back of a loop, and after many calls of C functions. It also gives up the GIL when it waits, for example for the network.",
          "This was finer in the past. Up to 3.9 a switch could come between almost any two instructions, and since 3.10 only at these places. So `sys.setswitchinterval(1e-6)` makes switches frequent and helps to find races in a test, but it adds no new places. Remember that this is a detail of CPython. No document promises it, it changed before without notice, and in the build without the GIL it does not apply."],
      c: ["key","CPython 3.10+ switches at function starts, loop jumps and calls, and whenever a thread waits."], on: ["switch"], o: {"mem":{"l":"When Python changes threads","c":["every 5 ms","a request to the running thread","switch at the next safe place"],"hl":[2]}},
      f: [["switch","mem","good","a request to the running thread"]], note: "sys.setswitchinterval(1e-6)", m: ["every 5 ms","a request to the running thread","switch at the next safe place"] },
    { tag: "CASE", n: "The counter that is right by luck", h: "Why does my test find no error?", 
      p: ["You want to show the lost update to a colleague. Four threads each run `for _ in range(300_000): sold += 1`. With an old Python the result was too small. On 3.14 you get exactly 1,200,000, every time. Between loading and storing `sold` there is no function start and no loop jump, so the switch never falls into the gap. Many articles still show this program, and it no longer shows anything.",
          "Now write `sold += price()` with a small function. Python loads `sold` first and calls the function afterwards. The call is a place for a switch, in the middle of the gap. On the same computer about 510,000 of the 1,200,000 remained. The same happens with `int(\"1\")`, with a property and with `d[k] = d.get(k, 0) + 1`. So a harmless change, a function where there was a number, turns a program that works into one that loses money."],
      c: ["warn","`n += 1` survives on today’s CPython by luck. `n += f()` loses more than half."], on: ["switch"], o: {"mem":{"l":"The counter that is right by luck","c":["1,200,000 additions","sold += price()","about 510,000 left"],"hl":[2]}},
      f: [["switch","mem","good","sold += price()"]], note: "sold += price()", m: ["1,200,000 additions","sold += price()","about 510,000 left"] },
    { tag: "PROBLEM", n: "Look first, then act", h: "Why is `if` not enough?", 
      p: ["The desk program says `if free > 0:` and then sells. This is the second big pattern: check, then act. Between the question and the action the answer can become wrong. Here the gap is large, since in between the ticket is printed and the card is charged, and while the program waits for the bank, the other desk runs for sure. No clever bytecode saves you.",
          "Once you know the pattern you see it everywhere. `if key not in cache: cache[key] = load(key)` loads twice. `if os.path.exists(p): os.remove(p)` fails when somebody else removes the file first, and `if not queue.empty(): queue.get()` hangs. It works between processes and between servers too, for example with a user name that is still free. The check and the action must become one step that nobody can interrupt, or the action itself must be able to say no."],
      c: ["warn","An answer about shared state is old as soon as you have it."], bad: ["desk"], o: {"mem":{"l":"Look first, then act","c":["if free > 0","card is charged, others run","the answer is out of date"],"hl":[2]}},
      f: [["desk","mem","bad","card is charged, others run"]], note: "if key not in cache: cache[key] = load(key)", m: ["if free > 0","card is charged, others run","the answer is out of date"] },
    { tag: "CONCEPT", n: "What is one step", h: "Which operations cannot be split?", 
      p: ["An operation is atomic if no other thread can see it half done. For the built-in types some single calls are: `list.append`, `list.pop`, `d[key] = value`, `d.pop(key, None)`, `d.setdefault(key, value)`, reading one element. They run inside one C function. Since 3.14 the documentation describes this type by type on the page about thread safety, also for the build without the GIL, where each list and dict has a small lock of its own.",
          "Two such calls in a row are not atomic, only each one alone. And there are conditions. If the keys are objects with their own `__eq__` or `__hash__`, Python code runs in the middle of the dict operation, and there a switch is possible. `d[k] += 1` is a read and a write. `len(a)` is right at the moment of the call and perhaps wrong in the next line. A loop over a dict that another thread changes ends in a RuntimeError."],
      c: ["key","One method call on a list or dict is one step. Two calls are two steps."], on: ["guard"], o: {"mem":{"l":"What is one step","c":["seats.pop()","one C function","each seat is given out once"],"hl":[2]}},
      f: [["guard","mem","good","one C function"]], note: "seat = seats.pop()", m: ["seats.pop()","one C function","each seat is given out once"],
      table: [["Operation","One step?","Why"],["seats.append(x), seats.pop()","yes","one call of a C method"],["d[k] = v, d.setdefault(k, v)","yes, with str or int keys","no Python code in between"],["n += 1, d[k] += 1","no","read, calculate, write"],["if k in d: d[k]","no","two steps, k may vanish"]] },
    { tag: "SOLUTION", n: "Let the action say no", h: "How do you sell without asking first?", 
      p: ["Instead of a number, keep a list of the free seats. The desk does not ask whether there is one, it takes one: `seat = seats.pop()`. If the list is empty, there is an IndexError, and the desk says “sold out”. Taking and checking are now one step in C. Two desks can never get the same seat, no matter how the threads are mixed. In Python this style is called EAFP: easier to ask forgiveness than permission.",
          "The same idea fits elsewhere. `os.remove(p)` in a `try` instead of `exists` before it, `open(p, \"x\")` creates a file only if it does not exist yet, `d.pop(key, None)` gives an entry to exactly one thread. For ids there is `next(itertools.count())`, one C call in the normal build. In a database it is `UPDATE … SET free = free - 1 WHERE free > 0` and a look at the number of changed rows."],
      c: ["key","Do not ask and then act. Act, and handle the refusal."], on: ["guard"], o: {"mem":{"l":"Let the action say no","c":["seats = [7]","both call pop()","one gets 7, one an IndexError"],"hl":[2]}},
      f: [["guard","mem","good","both call pop()"]], note: "try: seat = seats.pop()", m: ["seats = [7]","both call pop()","one gets 7, one an IndexError"] },
    { tag: "SOLUTION", n: "Two steps behind a door", h: "What if one call is not enough?", 
      p: ["Selling is often more than taking one element. The seat leaves the list, the takings go up, and both must fit together at any moment. For this there is a lock. `with lock:` lets one thread in, and all others wait in front of it until the block is left. The three steps still are three steps, but nobody who uses the same lock can see them half done. The protected part is called the critical section.",
          "Two rules make it work. First: every access to the shared data uses the lock, also reading. One forgotten place is enough, and Python does not warn you. Second: the lock belongs to the data, not to a function. Put both into one class, so that nobody can reach the number without the lock. And keep the block short. Whoever charges the credit card inside it makes all other desks wait for the bank."],
      c: ["key","All accesses to the same data go through the same lock, reads included."], on: ["guard"], o: {"mem":{"l":"Two steps behind a door","c":["seats, takings","with lock:","nobody sees a half-done sale"],"hl":[2]}},
      f: [["guard","mem","good","with lock:"]], note: "with lock: seats.pop(); takings += price", m: ["seats, takings","with lock:","nobody sees a half-done sale"] },
    { tag: "CONCEPT", n: "Do not share at all", h: "Can you do without a guard?", 
      p: ["The safest shared variable is the one that does not exist. Each desk can count its own sales in a local variable, and at the end you add up the results. Local variables belong to one call on one thread, and nobody else reaches them. With a `ThreadPoolExecutor` this comes almost by itself: the function returns its part, and `sum(pool.map(work, parts))` puts them together in the main thread.",
          "Two more ways lead there. Data that never changes may be read by any number of threads: a tuple, a frozen dataclass, a configuration that is replaced as a whole instead of being edited. Binding a name to a new object is one step, so readers see the old or the new one, never a mixture. And if something must change, one thread can own it, and the others send it messages through a `queue.Queue`."],
      c: ["key","In this order: do not share, do not change, one owner, and only then a lock."], on: ["guard"], o: {"mem":{"l":"Do not share at all","c":["each desk counts alone","return the part, sum() at the end","nothing shared, no race"],"hl":[2]}},
      f: [["guard","mem","good","return the part, sum() at the end"]], note: "total = sum(pool.map(work, parts))", m: ["each desk counts alone","return the part, sum() at the end","nothing shared, no race"] },
    { tag: "CONCEPT", n: "Make it happen", h: "How do you test for a race?", 
      p: ["Do not hope for the bad order, build it. A `threading.Barrier(2)` lets nobody pass until two threads have arrived. Put it into the gap: both desks read the value, both wait at the barrier, both write. Now the lost update comes every time, and a test can prove that the repair works. In real code you get the barrier in through something that you can replace, for example the function that asks the bank.",
          "Without such a door you can only raise the chance. Set `sys.setswitchinterval(1e-6)`, start many more threads than cores, let them all begin together at a barrier, and repeat it some thousand times. Check at the end what must always be true: tickets sold plus seats free equals all seats. A green run then says “not found”, not “not there”. Reading the code with the two patterns in mind finds more races than any such test."],
      c: ["key","A Barrier in the gap makes the race certain. A quick switch interval only makes it likelier."], on: ["switch"], o: {"mem":{"l":"Make it happen","c":["both desks read 10","barrier.wait()","the lost update comes every time"],"hl":[2]}},
      f: [["switch","mem","good","barrier.wait()"]], note: "gap = threading.Barrier(2)", m: ["both desks read 10","barrier.wait()","the lost update comes every time"] },
    { tag: "INTERVIEW", n: "Is Python not safe anyway?", h: "What do you answer about the GIL?", 
      p: ["“Python has the GIL, so I do not need locks” is the classic wrong answer. The GIL protects the interpreter: reference counts and the inside of lists and dicts are never damaged. It does not protect your rule that a seat is sold once, because your rule needs several steps. Here two words help. A data race is two threads touching the same memory without order; it can crash a C program. A race condition is a wrong result because of the order.",
          "In Python code the first hardly exists, the second very much. In the free-threaded build threads really run at the same moment. There even `n += 1` loses updates, since the lucky places of the switch are gone. Code with proper locks is right in both builds, code that lived by luck is not. That is a good last sentence for the interview: I do not rely on which bytecodes are atomic, I name the shared state and its guard."],
      c: ["key","The GIL protects the interpreter, not your rules."], on: ["switch"], o: {"mem":{"l":"Is Python not safe anyway?","c":["“the GIL makes it safe”","your rule has several steps","a lock is still needed"],"hl":[2]}},
      f: [["switch","mem","good","your rule has several steps"]], note: "python3.14t shop.py", m: ["“the GIL makes it safe”","your rule has several steps","a lock is still needed"] },
    { tag: "RECAP", n: "Reading for races", h: "What do you look for in a review?", 
      p: ["Go through the code with three questions. What do several threads share here: globals, attributes of a common object, class attributes, a cache, a file? Who changes it? And is there a gap between a look and an action, or between reading and writing? If all three have an answer, there must be a guard, and it must be the same one everywhere. “It has always worked” is no guard.",
          "The desk is now simple. The seats are in a list, `pop()` gives each one out once, and where the takings have to match, a lock surrounds both. A test with a barrier shows that the old version sold a seat twice and that the new one does not. The colleague who wanted to remove the lock because the test with `+= 1` never failed has seen the version with the function call, and left it in."],
      c: ["key","Shared, changed, and a gap: then it needs one guard for all accesses."], on: ["desk"], o: {"mem":{"l":"Reading for races","c":["shared? changed? gap?","three times yes","one guard, used everywhere"],"hl":[2]}},
      f: [["desk","mem","good","three times yes"]], note: "with self._lock: ...", m: ["shared? changed? gap?","three times yes","one guard, used everywhere"],
      table: [["You see","Danger","Better"],["n += f()","lost update","lock, or count per thread and add up"],["if k not in d: d[k] = …","done twice","lock, or setdefault for cheap values"],["if a: a.pop()","IndexError in between","try: a.pop()"],["exists(p), then open(p)","file changed in between","open(p, \"x\") or try"],["loop over a shared dict","RuntimeError","loop over a copy made under the lock"]] },
  ],
  code: { title: 'PYTHON', name: "lost_update.py", local: "starts threads", src: `import dis
import threading

free = 10
gap = threading.Barrier(2)

def sell_badly():
    global free
    seen = free                    # read
    gap.wait()                     # both desks have read, nobody has written
    free = seen - 1                # write

def run(*jobs):
    threads = [threading.Thread(target=job) for job in jobs]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

run(sell_badly, sell_badly)
print("2 sold, free:", free)

def sell():
    global free
    free -= 1

steps = [i.opname for i in dis.get_instructions(sell)]
print(steps.index("LOAD_GLOBAL") < steps.index("BINARY_OP") < steps.index("STORE_GLOBAL"))

free, lock = 10, threading.Lock()

def sell_safely():
    global free
    for _ in range(4):
        with lock:                 # read and write are one block now
            seen = free
            free = seen - 1

run(sell_safely, sell_safely)
print("8 sold, free:", free)`, out: `2 sold, free: 9
True
8 sold, free: 2
` },
  codes: [{ title: 'PYTHON', name: "one_seat.py", local: "starts threads", src: `import threading

bank = threading.Barrier(2)        # the bank answers when both have asked

def desk(name, sell, result):
    result[name] = sell()

def evening(sell):
    result = {}
    threads = [threading.Thread(target=desk, args=(n, sell, result)) for n in ("Anna", "Ben")]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    return sorted(str(v) for v in result.values())

free = 1

def check_then_act():
    global free
    if free > 0:                   # the answer is old ...
        bank.wait()                # ... when the bank has finished
        free -= 1
        return "ticket"
    return "sold out"

print(evening(check_then_act), "free:", free)

seats = ["row 7"]

def take():
    try:
        seat = seats.pop()         # look and take in one step
    except IndexError:
        seat = "sold out"
    bank.wait()
    return seat

print(evening(take), "seats:", seats)

lock, seats, takings = threading.Lock(), ["row 7", "row 8", "row 9"], 0

def sell_with_lock():
    global takings
    with lock:                     # two things that must fit together
        seat = seats.pop(0)
        takings += 30
    bank.wait()                    # the slow part is outside
    return seat

print(evening(sell_with_lock), "seats:", seats, "takings:", takings)`, out: `['ticket', 'ticket'] free: -1
['row 7', 'sold out'] seats: []
['row 7', 'row 8'] seats: ['row 9'] takings: 60
` }],
  quiz: [["`hits += count()` runs in four threads on CPython 3.14. What can happen?",["Nothing, += is atomic","Updates get lost: the call lies between reading and writing","A RuntimeError"],1,"`hits` is loaded before the call. During the call another thread may run and store its own result."],["What does the GIL protect?",["Your business rules","The inside of the interpreter: reference counts, lists, dicts","Every line of Python code"],1,"A rule that needs several steps needs its own guard."],["How do you prove in a test that a race exists?",["Run the program a thousand times","Put a Barrier into the gap between reading and writing","Raise the switch interval to one second"],1,"The barrier forces the bad order every time. Repetition only raises the chance."]],
  cheat: ["Read, modify, write: `n += 1`, `d[k] += 1` are three steps, and the value in between is private.","Check, then act: `if k in d: d[k]` → the answer is old at once. Use `try`, `pop(k, None)`, `setdefault`, `open(p, \"x\")`.","One call of a list or dict method is one step (keys of type str or int). Two calls are two steps.","CPython 3.10+: a switch comes at function starts, loop jumps, calls and when waiting. No promise.","`n += 1` may work by luck, `n += f()` loses updates.","Test: `Barrier(2)` in the gap; `sys.setswitchinterval(1e-6)` only raises the chance.","Order of choice: do not share → do not change → one owner and a queue → lock.","Free-threaded build: threads run at the same moment, so even `n += 1` loses updates."],
}),
/* == end race-conditions == */
/* == locks-conditions == */
'locks-conditions': lesson({
  min: 32,
  learn: ["Choose the right primitive for a given waiting problem","Use a Lock with `with`, with a timeout, and know who may release it","Say when an RLock helps and when it hides a design mistake","Wait for a state with Condition and a loop, and pick notify or notify_all","Limit the number of threads with a Semaphore","Build a bounded buffer by hand and find the classic mistakes in one"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cook","Cooks","user","put plates on the pass"],["pass","The pass","db","shelf with room for 3 plates"],["waiter","Waiters","chat","take plates away"],["tool","Primitive","lock","Lock, RLock, Condition, Semaphore, Event"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The pass", h: "What do the threads of a kitchen wait for?", 
      p: ["Between kitchen and dining room there is a shelf, called the pass. Cooks put plates on it, waiters take them away. It has room for three plates. In the program cooks and waiters are threads, and the pass is a list. A waiter must wait when the pass is empty, a cook when it is full. In the morning nobody begins before the kitchen is open, and only two cooks fit at the oven.",
          "These are four different kinds of waiting: for exclusive access, for a state, for a free place, and for a signal. For each there is an object in the module `threading`, and most mistakes come from taking the wrong one. In this lesson we go through them one after the other and then build the pass by hand. In daily work you will use `queue.Queue` for it, but in interviews the hand-made version is a favourite question."],
      c: ["key","Ask first what the thread waits for: access, a state, a free place, or a signal."], on: ["pass"], o: {"mem":{"l":"The pass","c":["pass = []","the waiter wants a plate","he has to wait"],"hl":[2]}},
      f: [["pass","mem","good","the waiter wants a plate"]], note: "import threading", m: ["pass = []","the waiter wants a plate","he has to wait"] },
    { tag: "THEORY", n: "One key", h: "What does a Lock promise?", 
      p: ["A `Lock` is either free or taken. `acquire()` takes it, and if it is taken already, the thread sleeps until it is free. `release()` gives it back and wakes one of the waiting threads. Write `with lock:` instead of the two calls. The block then releases the lock also when there is an exception or a `return` in the middle. A forgotten `release()` after an error is a hang that appears only days later.",
          "A lock has no owner. Any thread may release it, also one that never took it, and a second `acquire()` by the same thread waits for ever, for itself. There is no order either: the thread that has waited longest is not necessarily the next. An uncontended lock is cheap, a small fraction of a microsecond. It gets expensive only when many threads really queue in front of it, and then the block inside is too long."],
      c: ["key","`with lock:` always. A Lock knows only free or taken, not who took it."], on: ["tool"], o: {"mem":{"l":"One key","c":["lock is taken","another thread: acquire()","sleeps until release()"],"hl":[2]}},
      f: [["tool","mem","good","another thread: acquire()"]], note: "with lock: plates.append(p)", m: ["lock is taken","another thread: acquire()","sleeps until release()"] },
    { tag: "CONCEPT", n: "Not for ever", h: "How do you ask without waiting?", 
      p: ["`lock.acquire(timeout=2)` waits at most two seconds and returns True or False. `lock.acquire(blocking=False)` comes back at once. Both are useful when there is something else to do: show “busy”, try another shelf, or write a line into the log that somebody has been holding the lock for too long. You must look at the result. If you ignore a False, you work on the shared data without protection and later release a lock that is not yours.",
          "The `with` form has no timeout, so here you write `try` and `finally` yourself. Take the lock before the `try`, not inside it, otherwise `finally` would release something you never got; a free lock answers `release()` with a RuntimeError. `lock.locked()` exists too, but it is only for messages and tests. As an answer to “may I go in?” it is out of date at once: look first, then act."],
      c: ["warn","A timeout returns False, no exception. Forgetting to check it means working without the lock."], on: ["tool"], o: {"mem":{"l":"Not for ever","c":["lock is taken","acquire(timeout=2)","False: do something else"],"hl":[2]}},
      f: [["tool","mem","good","acquire(timeout=2)"]], note: "if lock.acquire(timeout=2): try: … finally: lock.release()", m: ["lock is taken","acquire(timeout=2)","False: do something else"] },
    { tag: "PROBLEM", n: "Locking oneself out", h: "Why does the kitchen stand still with a single thread?", 
      p: ["The class `Pass` has a method `add(plate)` that takes the lock, and a method `add_all(plates)` that takes the lock and calls `add` for each plate. The first call hangs, with one thread. `add_all` holds the lock, `add` wants it again, and since a Lock knows no owner, it waits for a release that only the waiting thread itself could do. This is the shortest deadlock there is.",
          "An `RLock` solves it. It remembers its owner and a counter. The same thread may take it again, the counter goes up, and only the last release lets others in. A thread that does not own it gets a RuntimeError when it releases. The other way needs no new tool: public methods take the lock, and private ones such as `_add` expect that it is already held. That is clearer, because you can see where the state may be half changed."],
      c: ["warn","A Lock taken twice by the same thread hangs for ever. An RLock counts."], bad: ["tool"], o: {"mem":{"l":"Locking oneself out","c":["add_all holds the lock","calls add()","waits for itself"],"hl":[2]}},
      f: [["tool","mem","bad","calls add()"]], note: "self._lock = threading.RLock()", m: ["add_all holds the lock","calls add()","waits for itself"] },
    { tag: "THEORY", n: "Waiting for a state", h: "How does the waiter wait for a plate?", 
      p: ["The pass is empty. The waiter could look again and again in a loop, but this burns a whole core, and with a `sleep` in between he always comes too late. If he waits while holding the lock, no cook can put a plate down. So he needs an operation that does two things in one step: give the lock back and go to sleep. This is `wait()` of a `Condition`.",
          "A Condition is a lock with a waiting room. `with cond:` takes the lock. `cond.wait()` releases it, sleeps until somebody calls `notify`, and takes the lock again before it returns. The cook does `with cond:`, puts the plate down and calls `cond.notify()`. The signal is not stored: if nobody is waiting at this moment, it is lost. This does no harm, because what counts is the plate on the pass and not the signal."],
      c: ["key","`wait()` releases the lock and sleeps in one step, and has the lock again when it returns."], on: ["waiter"], o: {"mem":{"l":"Waiting for a state","c":["the pass is empty","cond.wait()","lock free, waiter sleeps"],"hl":[2]}},
      f: [["waiter","mem","good","cond.wait()"]], note: "while not plates: cond.wait()", m: ["the pass is empty","cond.wait()","lock free, waiter sleeps"] },
    { tag: "PROBLEM", n: "if or while", h: "Why does the waiter reach into the void?", 
      p: ["Two waiters sleep, one plate comes. The cook calls `notify()`, and waiter one is woken. But he must first get the lock back, and before he has it, a third waiter comes along, finds the plate and takes it. Waiter one now returns from `wait()`. If the code says `if not plates: cond.wait()`, he goes on and calls `plates.pop()` on an empty list: IndexError.",
          "So the test belongs in a loop: `while not plates: cond.wait()`. After waking up he looks again and, if need be, sleeps once more. The signal says “something has changed”, never “it is your turn”. The shorter form is `cond.wait_for(lambda: plates)`: it contains the loop and gives back the last value of the test. With `timeout=` it returns something false when time is up. In a review an `if` in front of a `wait()` is always a mistake."],
      c: ["warn","Between the signal and the return of `wait()` others may come first. Test again, in a loop."], bad: ["waiter"], o: {"mem":{"l":"if or while","c":["notify() wakes waiter 1","waiter 3 is quicker","the pass is empty again"],"hl":[2]}},
      f: [["waiter","mem","bad","waiter 3 is quicker"]], note: "cond.wait_for(lambda: plates)", m: ["notify() wakes waiter 1","waiter 3 is quicker","the pass is empty again"] },
    { tag: "THEORY", n: "One or all", h: "Whom do you wake?", 
      p: ["`notify()` wakes one waiting thread, `notify_all()` wakes all of them. One is enough if all wait for the same thing and one change helps exactly one of them. If cooks wait for room and waiters for plates in the same waiting room, `notify()` can hit the wrong one: the cook puts down a plate, another cook is woken, sees “full” and sleeps again. The signal is used up, and the waiter sleeps on beside a full pass.",
          "There are two ways out. `notify_all()` is always right, only wasteful with many threads, since most of them wake up for nothing. The better one is two waiting rooms with the same lock: `not_empty = Condition(lock)` and `not_full = Condition(lock)`. The cook waits in one and wakes in the other. Whoever calls `notify` must hold the lock, otherwise there is a RuntimeError. The woken thread can only go on after the lock has been released."],
      c: ["key","Different reasons for waiting need different Conditions, or `notify_all()`."], on: ["cook"], o: {"mem":{"l":"One or all","c":["cooks and waiters in one room","notify() hits a cook","the waiter sleeps on"],"hl":[2]}},
      f: [["cook","mem","good","notify() hits a cook"]], note: "not_empty = threading.Condition(lock)", m: ["cooks and waiters in one room","notify() hits a cook","the waiter sleeps on"] },
    { tag: "CASE", n: "The pass by hand", h: "What does a bounded buffer look like?", 
      p: ["Now we have everything: a lock, a list and two waiting rooms. `put(plate)`: take the lock, wait while three plates are there, append, wake one waiter. `get()`: take the lock, wait while it is empty, take the first plate, wake one cook. Both methods have the same four steps: lock, wait in a loop, change, signal. That is all, about fifteen lines. The program below does it, and the pass never holds more than three plates.",
          "The limit is the important part. Without it the cooks would produce ever more, and the plates would pile up in memory while the waiters are too slow. With it the quick side is slowed down to the speed of the slow side; this is called back pressure. `queue.Queue(maxsize=3)` is built in exactly this way, with one more Condition for `join()`. You can read it: the source `queue.py` is short and written in Python."],
      c: ["key","Lock, wait in a loop, change, signal: the same four steps on both sides."], on: ["pass"], o: {"mem":{"l":"The pass by hand","c":["3 plates, the pass is full","put() waits in not_full","get() wakes the cook"],"hl":[2]}},
      f: [["pass","mem","good","put() waits in not_full"]], note: "with self.not_full: self.not_full.wait_for(self.has_room)", m: ["3 plates, the pass is full","put() waits in not_full","get() wakes the cook"] },
    { tag: "CONCEPT", n: "Two at the oven", h: "How do you let in two, but not three?", 
      p: ["Only two cooks fit at the oven. A `Semaphore(2)` is a counter with a waiting line. `acquire()` takes one off, and at zero the thread waits. `release()` adds one and wakes somebody. You use it with `with` as well. The typical case: many worker threads, but at most five of them may ask the same outside service at the same time. The semaphore does not protect data; two threads are inside together, so a shared list needs its own lock.",
          "Any thread may call `release()`, even without an `acquire()` before it. Then the counter grows beyond the start value, and three cooks stand at the oven. `BoundedSemaphore(2)` notices this and raises a ValueError. Take it as your habit. If you want to limit the speed rather than the number, for example ten requests per second, a semaphore is the wrong tool; you need a rate limiter."],
      c: ["key","A semaphore counts free places. BoundedSemaphore notices one release too many."], on: ["cook"], o: {"mem":{"l":"Two at the oven","c":["2 places, both taken","third cook: acquire()","waits for release()"],"hl":[2]}},
      f: [["cook","mem","good","third cook: acquire()"]], note: "oven = threading.BoundedSemaphore(2)", m: ["2 places, both taken","third cook: acquire()","waits for release()"] },
    { tag: "CONCEPT", n: "The kitchen is open", h: "How do you tell everybody at once?", 
      p: ["In the morning everybody waits for the word “open”. An `Event` is a flag that threads can wait for. `event.wait()` sleeps until somebody calls `event.set()`, and then all go on together. Unlike a notify the signal stays: whoever comes later finds the flag set and passes at once. `is_set()` asks, `clear()` takes it back. Use `clear()` with care, because a slow thread may miss a short set completely.",
          "The most useful Event is called `stop`. A background thread runs `while not stop.wait(30): refresh()`. It works every thirty seconds, but it reacts at once when the program is to end, since `wait` returns True as soon as the flag is set. With `time.sleep(30)` you would wait up to half a minute at each shutdown. There is no method to kill a thread from outside, so such a flag is the normal way."],
      c: ["key","`while not stop.wait(30):` works in intervals and still ends at once."], on: ["tool"], o: {"mem":{"l":"The kitchen is open","c":["stop is not set","stop.wait(30)","False after 30 s, True at once when set"],"hl":[2]}},
      f: [["tool","mem","good","stop.wait(30)"]], note: "while not stop.wait(30): refresh()", m: ["stop is not set","stop.wait(30)","False after 30 s, True at once when set"] },
    { tag: "CONCEPT", n: "Together or not at all", h: "What does a Barrier do?", 
      p: ["A table of three wants to eat together. Each cook makes one dish, and nobody serves before all three are ready. `Barrier(3)` does this: each thread calls `wait()`, and when the third arrives, all go on. After that the barrier closes again and can be used for the next course. `wait()` gives each thread another number from 0 to 2, so that exactly one of them can do something for all, for example ring the bell.",
          "If one cook fails, the others would wait for ever. So give the barrier a timeout. When it runs out, or when somebody calls `abort()`, the barrier is broken, and all who wait get a `BrokenBarrierError`. In normal programs a barrier is rare; `ThreadPoolExecutor.map` solves most such tasks more simply. In tests it is precious, since it brings two threads to the same place at the same time."],
      c: ["key","A barrier lets a group through only when it is complete."], on: ["cook"], o: {"mem":{"l":"Together or not at all","c":["2 of 3 have arrived","the third calls wait()","all three go on"],"hl":[2]}},
      f: [["cook","mem","good","the third calls wait()"]], note: "table = threading.Barrier(3, timeout=60)", m: ["2 of 3 have arrived","the third calls wait()","all three go on"] },
    { tag: "INTERVIEW", n: "Which one?", h: "What do you answer when asked for a primitive?", 
      p: ["The question is often “Lock or Semaphore?”, and the answer begins with the thing that is waited for. One thread at a time on shared data: Lock. The same, but methods call each other: RLock, or better private methods without a lock. At most N at once: BoundedSemaphore. Until some state is reached: Condition. Until something has happened once: Event. A group: Barrier. Handing over work: none of these, but `queue.Queue`.",
          "Good candidates add two sentences. First: a semaphore with one place is not quite a lock, because anybody may release it and it is not used to protect data by its name. Second: none of these objects works between processes; for them `multiprocessing` has its own with the same names, and between servers you need the database or Redis. And in asyncio you use the classes of the module `asyncio`, because a waiting `threading.Lock` stops the whole event loop."],
      c: ["key","Name what is waited for, then the tool follows by itself."], on: ["tool"], o: {"mem":{"l":"Which one?","c":["“at most 5 requests at once”","counting free places","BoundedSemaphore(5)"],"hl":[2]}},
      f: [["tool","mem","good","counting free places"]], note: "from multiprocessing import Lock", m: ["“at most 5 requests at once”","counting free places","BoundedSemaphore(5)"] },
    { tag: "RECAP", n: "The finished kitchen", h: "What do we keep?", 
      p: ["The pass has one lock and two conditions, the oven a bounded semaphore, the morning an event. Each `wait()` stands in a loop or is a `wait_for`. Each `acquire` is a `with`, or it has a timeout whose answer is checked. The blocks are short: a cook does not cook while holding the lock of the pass. He cooks, then takes the lock, puts the plate down and goes.",
          "In the finished program we replace the class `Pass` by `queue.Queue(3)`, because it has been tested by millions, and because it can also do timeouts, `join` and, since 3.13, `shutdown`. But now you know what happens inside. And if you are asked at a whiteboard, start with the four steps: lock, wait in a loop, change, signal. Then explain why there is a `while`. This one word shows whether somebody has understood conditions."],
      c: ["key","Know the primitives, use the queue."], on: ["pass"], o: {"mem":{"l":"The finished kitchen","c":["Pass, 15 lines","queue.Queue(maxsize=3)","the same, tested by millions"],"hl":[2]}},
      f: [["pass","mem","good","queue.Queue(maxsize=3)"]], note: "self.pass_ = queue.Queue(maxsize=3)", m: ["Pass, 15 lines","queue.Queue(maxsize=3)","the same, tested by millions"],
      table: [["You wait for","Take","Mind"],["exclusive access","Lock with `with`","keep the block short"],["the same, nested","RLock","often a sign of unclear layers"],["a state","Condition, wait_for","test in a loop"],["a free place, at most N","BoundedSemaphore","protects no data"],["something that happens once","Event","the flag stays set"],["a complete group","Barrier","give it a timeout"]] },
  ],
  code: { title: 'PYTHON', name: "the_pass.py", local: "starts threads", src: `import threading
from collections import deque

class Pass:
    """A shelf for a few plates: a bounded buffer by hand."""
    def __init__(self, size):
        self.size, self.plates, self.most = size, deque(), 0
        lock = threading.Lock()
        self.not_empty = threading.Condition(lock)      # two waiting rooms, one lock
        self.not_full = threading.Condition(lock)

    def put(self, plate):
        with self.not_full:
            while len(self.plates) >= self.size:        # look again after every wake-up
                self.not_full.wait()
            self.plates.append(plate)
            self.most = max(self.most, len(self.plates))
            self.not_empty.notify()

    def get(self):
        with self.not_empty:
            self.not_empty.wait_for(lambda: self.plates)
            plate = self.plates.popleft()
            self.not_full.notify()
            return plate

shelf, served = Pass(3), []

def cook(name):
    for i in range(50):
        shelf.put(f"{name}{i}")

def waiter():
    while (plate := shelf.get()) != "closed":
        served.append(plate)

cooks = [threading.Thread(target=cook, args=(n,)) for n in "AB"]
waiters = [threading.Thread(target=waiter) for _ in range(3)]
for t in cooks + waiters:
    t.start()
for t in cooks:
    t.join()
for _ in waiters:
    shelf.put("closed")                                 # one for each waiter
for t in waiters:
    t.join()
print(len(served), len(set(served)), "never more than 3:", shelf.most <= 3)`, out: `100 100 never more than 3: True
` },
  codes: [{ title: 'PYTHON', name: "morning.py", local: "starts threads", src: `import threading
import time

lock = threading.Lock()
lock.acquire()
print(lock.acquire(timeout=0.01), lock.acquire(blocking=False))   # a second time: refused
lock.release()

again = threading.RLock()
with again:
    with again:
        print("RLock: twice is fine")
try:
    again.release()
except RuntimeError as e:
    print("RuntimeError:", e)

oven, inside, most, guard = threading.BoundedSemaphore(2), 0, 0, threading.Lock()
opened = threading.Event()

def cook():
    global inside, most
    opened.wait()                       # all begin together
    with oven:
        with guard:                     # the semaphore lets in two, so count under a lock
            inside += 1
            most = max(most, inside)
        time.sleep(0.02)
        with guard:
            inside -= 1

cooks = [threading.Thread(target=cook) for _ in range(6)]
for t in cooks:
    t.start()
print("before opening:", most)
opened.set()
for t in cooks:
    t.join()
print("at the oven at most:", most)
try:
    oven.release()
except ValueError as e:
    print("ValueError:", e)

stop, rounds = threading.Event(), []

def refresh():
    while not stop.wait(0.01):          # a sleep that can be ended
        rounds.append(1)

t = threading.Thread(target=refresh)
t.start()
time.sleep(0.1)
stop.set()
t.join()
print("refreshed:", len(rounds) > 1, "| ended:", not t.is_alive())

table, bell = threading.Barrier(3, timeout=5), []
serve = lambda: bell.append("ding") if table.wait() == 0 else None
group = [threading.Thread(target=serve) for _ in range(3)]
for t in group:
    t.start()
for t in group:
    t.join()
print(bell)`, out: `False False
RLock: twice is fine
RuntimeError: cannot release un-acquired lock
before opening: 0
at the oven at most: 2
ValueError: Semaphore released too many times
refreshed: True | ended: True
['ding']
` }],
  quiz: [["Why is `cond.wait()` always inside a `while`?",["wait() may return before the lock is held","Between the signal and waking up, another thread may have changed the state","It makes waiting quicker"],1,"The signal only says that something has changed. The state has to be tested again."],["At most five threads may call a service at the same time. What do you take?",["Lock","BoundedSemaphore(5)","Barrier(5)"],1,"It counts free places. A Barrier would let nobody through until five have arrived."],["A thread takes the same `threading.Lock` twice. What happens?",["RuntimeError","It works, the lock counts","It waits for itself, for ever"],2,"Only an RLock knows its owner and counts."]],
  cheat: ["`with lock:` · `if lock.acquire(timeout=2): try: … finally: lock.release()`: look at the result.","`RLock`: the same thread may enter again; often private methods without a lock are clearer.","`Condition`: `with c: c.wait_for(test)` · other side: change, then `c.notify()`, holding the lock.","Always `while not test: c.wait()`, never `if`.","Different reasons for waiting: two Conditions on one lock, or `notify_all()`.","`BoundedSemaphore(n)`: at most n inside; protects no data.","`Event`: `while not stop.wait(30): work()`.","`Barrier(n, timeout=…)`: the group goes on when it is complete.","Bounded buffer: lock → wait in a loop → change → signal. In real code: `queue.Queue(maxsize=n)`."],
}),
/* == end locks-conditions == */
/* == deadlocks == */
'deadlocks': lesson({
  min: 30,
  learn: ["Name the four conditions of a deadlock and break one of them","Take several locks in a fixed order","Use timeouts without making things worse","Recognise hangs that have no lock at all: pool, join, callback, fork","Read the stacks of a hanging process with faulthandler and py-spy","Tell a deadlock from a livelock, starvation and plain waiting"],
  met: ["Input", "Operation", "Result"],
  boxes: [["anna","Transfer 1","user","from account A to account B"],["ben","Transfer 2","user","from account B to account A"],["locks","Two locks","lock","one for each account"],["look","Diagnosis","search","faulthandler, py-spy"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two transfers", h: "Why does the bank stand still?", 
      p: ["A small bank has one lock for each account, so that transfers between different accounts do not disturb each other. A transfer takes the lock of the sender, then that of the receiver, moves the money and releases both. This works for months. Then Anna sends 10 euros to Ben, and in the same moment Ben sends 5 euros to Anna. Since then neither account answers. No error, no load on the processor, no line in the log.",
          "This is a deadlock: each thread holds something that the other needs, and none gives in. It is the opposite of a race condition. A race gives a wrong result and goes on, a deadlock gives no result at all. In one respect it is the kinder of the two: the program stands still at the very place of the mistake, and you can look at it. In this lesson you learn how to prevent it and how to read a program that hangs."],
      c: ["key","Deadlock: each waits for something that another waiting thread holds."], on: ["locks"], o: {"mem":{"l":"Two transfers","c":["Anna → Ben, Ben → Anna","each holds one lock","both wait for ever"],"hl":[2]}},
      f: [["locks","mem","good","each holds one lock"]], note: "with a.lock: with b.lock: move()", m: ["Anna → Ben, Ben → Anna","each holds one lock","both wait for ever"] },
    { tag: "THEORY", n: "The circle", h: "What does it take for a deadlock?", 
      p: ["Transfer one holds lock A and wants B. Transfer two holds lock B and wants A. Draw an arrow from each thread to what it waits for, and from each lock to the thread that holds it, and you get a circle. Everybody in the circle waits for the next one. It can have more than two members: five threads and five locks can do it as well, and then it is much harder to see in the code.",
          "Four conditions must come together, as Coffman wrote in 1971. A thing can be used by one only. Whoever has something keeps it while waiting for more. Nobody can take it away. And the waiting forms a circle. If one of them is missing, there is no deadlock. This is useful in practice, since each cure attacks one of the four: take everything at once, give up after some time, or make the circle impossible by a fixed order."],
      c: ["key","Exclusive, hold and wait, no taking away, circle. Break one of the four."], bad: ["locks"], o: {"mem":{"l":"The circle","c":["thread 1 → B → thread 2 → A","back to thread 1","a circle, nobody goes on"],"hl":[2]}},
      f: [["locks","mem","bad","back to thread 1"]], note: "1 holds A, wants B; 2 holds B, wants A", m: ["thread 1 → B → thread 2 → A","back to thread 1","a circle, nobody goes on"] },
    { tag: "PROBLEM", n: "Rare in the test", h: "Why did nobody notice it before?", 
      p: ["Between the first and the second `with` there is a gap of less than a microsecond. Only if the other transfer takes its first lock in exactly this gap, the circle closes. With one user at a time that never happens. With a thousand transfers a second it happens some day, perhaps during the busiest hour. And it is not over then: every new transfer that needs one of these two accounts waits as well, until all workers of the server hang.",
          "In a test you do not wait for bad luck. As with races, a `Barrier(2)` in the gap makes it certain: each thread takes its first lock, both meet, both ask for the second. Use daemon threads and `join(timeout=1)`, otherwise the test itself hangs. If `is_alive()` is still true afterwards, the deadlock is proven. The same test must be green after the repair, and then a barrier with a timeout is needed, because the two may no longer meet at all."],
      c: ["warn","The gap is tiny, but one hit is enough, and then everybody else queues behind it."], on: ["anna"], o: {"mem":{"l":"Rare in the test","c":["gap under 1 µs","1,000 transfers per second","one day it hits"],"hl":[2]}},
      f: [["anna","mem","good","1,000 transfers per second"]], note: "t.join(timeout=1); assert not t.is_alive()", m: ["gap under 1 µs","1,000 transfers per second","one day it hits"] },
    { tag: "SOLUTION", n: "Always in the same order", h: "What is the best cure?", 
      p: ["Give all locks an order, and take them only in this order. For accounts it is easy: the account with the smaller number comes first, no matter who sends to whom. Both transfers now begin with lock A. One gets it, the other waits there with empty hands and blocks nobody. A circle cannot arise any more, because somebody would have to wait against the order.",
          "In code: `first, second = sorted((a, b), key=lambda k: k.number)`, and then `with first.lock, second.lock:`. The key must be unique and must not change. A name that can be edited is not good, `id()` is acceptable inside one process. And there is the special case that sender and receiver are the same account: then the thread would take one lock twice and hang alone. Check it before. In larger programs write the order of the locks down, for example: first customer, then order, then stock."],
      c: ["key","Every thread takes the locks in the same order. Then there is no circle."], on: ["locks"], o: {"mem":{"l":"Always in the same order","c":["A → B and B → A","sorted by number","both take A first"],"hl":[2]}},
      f: [["locks","mem","good","sorted by number"]], note: "first, second = sorted((a, b), key=lambda k: k.number)", m: ["A → B and B → A","sorted by number","both take A first"] },
    { tag: "TRADE-OFF", n: "One lock or many", h: "Do you need several at all?", 
      p: ["A single lock for the whole bank cannot get into a circle with itself. All transfers then run one after the other, but each takes perhaps a microsecond, and with the GIL only one of them would calculate anyway. Many programs have fine locks without ever having measured that the coarse one was a problem. Start with one. Split it when a measurement shows that threads spend real time waiting for it.",
          "It is also possible to need no second lock. If a thread moves money by putting two orders into the queues of the accounts, it never holds two things. Or one owner thread does all transfers. The strongest version of this idea is the rule: while you hold a lock, call nothing foreign. No callback, no logging with a handler of your own, no network, no other object with a lock. Then a circle has no place where it could begin."],
      c: ["key","Start with one lock. Whoever never holds two cannot be part of a circle."], on: ["locks"], o: {"mem":{"l":"One lock or many","c":["a lock for each account","one lock for the bank","slower at most, but no circle"],"hl":[2]}},
      f: [["locks","mem","good","one lock for the bank"]], note: "with bank_lock: move(a, b, amount)", m: ["a lock for each account","one lock for the bank","slower at most, but no circle"] },
    { tag: "CONCEPT", n: "Give up in time", h: "When do timeouts help?", 
      p: ["`second.acquire(timeout=0.5)` breaks the third condition: whoever does not get the second lock in time gives back the first and tries again. The circle opens by itself. This is the way when you cannot choose the order, for example when a foreign library takes the locks. Databases do something similar. They look for circles, and end one of the transactions with an error, so that the program can repeat it.",
          "But a timeout heals only the symptom. The users wait half a second each time. If both give up at the same moment, start again at the same moment and collide again, everybody is busy and nobody gets on: a livelock. So wait a random time before the next attempt, and limit the number of attempts. And after the last one report an error with the names of the locks. A log line “could not get stock lock after 5 s” is worth a lot at night."],
      c: ["warn","A timeout without a random pause can turn a deadlock into a livelock."], on: ["ben"], o: {"mem":{"l":"Give up in time","c":["second lock not free for 0.5 s","give back the first, pause, again","the circle opens"],"hl":[2]}},
      f: [["ben","mem","good","give back the first, pause, again"]], note: "time.sleep(random.uniform(0, 0.1))", m: ["second lock not free for 0.5 s","give back the first, pause, again","the circle opens"] },
    { tag: "PROBLEM", n: "The pool that waits for itself", h: "Can you hang without any lock?", 
      p: ["A pool has two threads. The job “monthly report” runs in it, and for each account it starts another job in the same pool and waits for `future.result()`. If two reports run at the same time, both threads are taken, and both wait for jobs that stand in the queue. But there is no thread left to do them. No Lock is to be seen anywhere, yet all four conditions are met: the exclusive thing is the thread of the pool.",
          "With one report at a time in the test it works, and with a larger pool it only hangs later. The rule: a job never waits for another job in the same pool. Let the main program put the pieces together, use a second pool for the inner jobs, or do the inner work directly. The same thing happens with connections to a database: whoever holds one and asks the pool for a second can hang if all others do the same."],
      c: ["warn","Never wait for a Future of the pool in which you are running yourself."], bad: ["anna"], o: {"mem":{"l":"The pool that waits for itself","c":["2 threads, 2 reports","each waits for a job in the queue","no thread is free to do it"],"hl":[2]}},
      f: [["anna","mem","bad","each waits for a job in the queue"]], note: "pool.submit(part).result()    # inside a job of pool", m: ["2 threads, 2 reports","each waits for a job in the queue","no thread is free to do it"] },
    { tag: "CONCEPT", n: "More ways to hang", h: "What else stands still?", 
      p: ["`thread.join()` while holding a lock that this thread needs in order to finish. `queue.join()` when a worker has died before `task_done()`. A `Condition` without a loop whose signal went to the wrong thread. A `Lock` that is taken twice by the same thread. A `subprocess` whose output nobody reads: the pipe is full, the child waits for the reader and the reader waits for the end of the child; `communicate()` avoids it.",
          "Then there is `fork`. It copies the process, but only the calling thread. If another thread held a lock at this moment, for example the one of the logging module, it is locked in the child for ever. That is why Linux no longer uses `fork` as the default since 3.14. And many a “deadlock” is just waiting: a request without a timeout to a server that does not answer. `requests` has no timeout of its own, so always set one."],
      c: ["key","Behind most hangs there is a wait without a timeout. Find it first."], on: ["look"], o: {"mem":{"l":"More ways to hang","c":["child writes 1 MB","parent calls wait()","pipe full, both wait"],"hl":[2]}},
      f: [["look","mem","good","parent calls wait()"]], note: "subprocess.run(cmd, capture_output=True, timeout=60)", m: ["child writes 1 MB","parent calls wait()","pipe full, both wait"] },
    { tag: "CASE", n: "Looking inside", h: "How do you read a program that hangs?", 
      p: ["Do not restart yet. First save the stacks, for after the restart the proof is gone. `py-spy dump --pid 4711` shows for each thread the stack with file and line, from outside, without a change to the program and for every version it supports. In a container it needs the right to look into other processes. Without an extra package: Python 3.15 brings `python -m profiling.sampling dump -a 4711`, where `-a` means all threads.",
          "Then read. Ignore the threads that sleep in a `get()` or `accept()`; they have nothing to do. Look for those that stand in a `with …lock` or in `acquire`. For each one ask two things: what is it waiting for, and what does it hold? The dump does not say what is held. You read it in the source: which `with` surrounds this line, here and in the callers further down in the stack? In our case one stands in line 14, wants B and holds A, the other in line 20 the other way round. That is the circle, found in a minute."],
      c: ["key","Stacks first, then restart. For each waiting thread: what does it want, what does it hold?"], on: ["look"], o: {"mem":{"l":"Looking inside","c":["py-spy dump --pid 4711","two threads in “with …lock”","A wants B, B wants A"],"hl":[2]}},
      f: [["look","mem","good","two threads in “with …lock”"]], note: "py-spy dump --pid 4711", m: ["py-spy dump --pid 4711","two threads in “with …lock”","A wants B, B wants A"] },
    { tag: "CONCEPT", n: "The built-in alarm", h: "What can you prepare?", 
      p: ["The module `faulthandler` writes the stacks of all threads to stderr, even if the program hangs in C code. `faulthandler.dump_traceback_later(60)` is an alarm clock: if nobody calls `cancel_dump_traceback_later()` within 60 seconds, it writes. pytest does it for you with the option `faulthandler_timeout`. On Linux `faulthandler.register(signal.SIGUSR1)` is worth setting in every service; then `kill -USR1 4711` is enough to see the stacks in the log.",
          "What about the new door of 3.14, `python -m pdb -p 4711`? The code comes in only when the main thread reaches a safe place in Python. If the main thread hangs in `lock.acquire()`, it never gets there, and pdb waits too. For deadlocks take the tools that only read from outside. Ctrl+C helps sometimes: it ends the main thread’s waiting, on Windows for locks since 3.14 as well, and the traceback at least shows this one place."],
      c: ["key","Set up `faulthandler` before the first hang. It costs nothing while all is well."], on: ["look"], o: {"mem":{"l":"The built-in alarm","c":["nothing for 60 s","dump_traceback_later","all stacks in the log"],"hl":[2]}},
      f: [["look","mem","good","dump_traceback_later"]], note: "faulthandler.dump_traceback_later(60)", m: ["nothing for 60 s","dump_traceback_later","all stacks in the log"],
      table: [["Tool","How","Works in a deadlock"],["py-spy","`py-spy dump --pid N`","yes, from outside"],["3.15","`python -m profiling.sampling dump -a N`","yes, from outside"],["faulthandler","alarm clock or signal, set up before","yes"],["pdb -p (3.14)","needs a safe place in the main thread","often not"]] },
    { tag: "CONCEPT", n: "Similar, but different", h: "Is it really a deadlock?", 
      p: ["Four things look alike from outside: nothing gets finished. In a deadlock all wait and the processor has nothing to do; it never ends by itself. In a livelock the threads are busy, the processor is at 100 percent, but they only make way for each other. Starvation means that some get on, while one never has its turn, for example a writer among very many readers. And sometimes a lock is simply held too long, because somebody waits for the network inside it.",
          "So look at two numbers first: processor load and progress. No load and no progress: deadlock, or everybody is waiting for a server outside. Load without progress: livelock or an endless loop. Some progress: starvation or a lock that is too long. Take two dumps some seconds apart. If every stack is the same in both, the program is standing. If they differ, it is moving, and then a profiler is the better tool."],
      c: ["key","Two dumps, ten seconds apart. The same stacks mean standstill."], on: ["ben"], o: {"mem":{"l":"Similar, but different","c":["no load, the same stacks","twice the same dump","deadlock or a silent server"],"hl":[2]}},
      f: [["ben","mem","good","twice the same dump"]], note: "py-spy dump --pid 4711    # twice", m: ["no load, the same stacks","twice the same dump","deadlock or a silent server"] },
    { tag: "INTERVIEW", n: "At the whiteboard", h: "What do you say about deadlocks?", 
      p: ["“How do you avoid deadlocks?” Begin with the picture: two threads, two locks, opposite order. Then name the cure that you prefer and why: a fixed order, because it makes the circle impossible instead of rarer. Then the alternatives with their price: one lock for all, timeouts with a random pause, a queue instead of shared data. The four conditions fit in as the reason why each cure works, not as a list learnt by heart.",
          "A favourite follow-up is the dining philosophers: five people, five forks between them, everyone needs two. If all take the left one first, all wait for ever. With numbered forks, the smaller number first, the last one takes them the other way round, and the circle is broken. Another one: “Can asyncio have deadlocks?” Yes. Two tasks with two `asyncio.Lock` can close the same circle, and `asyncio.timeout` is the emergency exit there."],
      c: ["key","Picture, preferred cure with its reason, price of the others."], on: ["anna"], o: {"mem":{"l":"At the whiteboard","c":["5 philosophers, 5 forks","smaller number first","one waits, nobody hangs"],"hl":[2]}},
      f: [["anna","mem","good","smaller number first"]], note: "first, second = sorted((left, right))", m: ["5 philosophers, 5 forks","smaller number first","one waits, nobody hangs"] },
    { tag: "RECAP", n: "The bank opens again", h: "What do we change?", 
      p: ["The transfer now sorts the two accounts by their number, checks that they differ, and holds both locks only for the two lines that move the money. The message to the customer is sent afterwards. A test with a barrier runs two opposite transfers against each other and is finished in a second. The service registers `faulthandler` at the start, and there is a page in the handbook: first `py-spy dump`, then restart.",
          "In reviews we look for one thing: a `with lock` inside another, also hidden in a called function. Each such place needs a sentence that says which order applies. We look for waits without a timeout too, `join()`, `get()`, `result()`, `requests.get()`. Not all of them need one, but for each we want to be able to say who will end it. Whoever can answer that question will rarely be woken at night by a program that stands still."],
      c: ["key","For every wait you can say who ends it."], on: ["locks"], o: {"mem":{"l":"The bank opens again","c":["transfers in both directions","sorted locks","every day 1,000,000, no hang"],"hl":[2]}},
      f: [["locks","mem","good","sorted locks"]], note: "with first.lock, second.lock:", m: ["transfers in both directions","sorted locks","every day 1,000,000, no hang"],
      table: [["Cause","Sign in the dump","Cure"],["two locks, opposite order","two threads at a `with` that is inside another `with`","fixed order"],["Lock taken twice","one thread, twice the same lock in its stack","private method or RLock"],["job waits for its own pool","all pool threads in `result()`","a second pool, or collect outside"],["signal lost","all in `wait()`","`while`, two Conditions"],["server silent","thread in `recv`","set a timeout"]] },
  ],
  code: { title: 'PYTHON', name: "transfers.py", local: "starts threads", src: `import threading

class Account:
    def __init__(self, number, balance):
        self.number, self.balance, self.lock = number, balance, threading.Lock()

def careless(a, b, amount, gap):
    with a.lock:                                   # the order depends on the direction
        gap()
        with b.lock:
            a.balance -= amount
            b.balance += amount

def ordered(a, b, amount, gap):
    if a is b:
        return
    first, second = sorted((a, b), key=lambda k: k.number)
    with first.lock:
        gap()
        with second.lock:
            a.balance -= amount
            b.balance += amount

def try_both(transfer):
    anna, ben = Account(1, 100), Account(2, 100)
    meet = threading.Barrier(2)

    def gap():                                     # let both take their first lock
        try:
            meet.wait(timeout=0.2)
        except threading.BrokenBarrierError:
            pass                                   # the other one is waiting outside: good

    jobs = [threading.Thread(target=transfer, args=a, daemon=True)
            for a in ((anna, ben, 10, gap), (ben, anna, 5, gap))]
    for t in jobs:
        t.start()
    for t in jobs:
        t.join(timeout=1)
    stuck = sum(t.is_alive() for t in jobs)
    return f"{stuck} stuck, balances {anna.balance} and {ben.balance}"

print("careless:", try_both(careless))
print("ordered: ", try_both(ordered))`, out: `careless: 2 stuck, balances 100 and 100
ordered:  0 stuck, balances 95 and 105
` },
  codes: [{ title: 'PYTHON', name: "look_inside.py", local: "starts threads", src: `import faulthandler
import re
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor

a, b = threading.Lock(), threading.Lock()
both = threading.Barrier(3)

def first():
    with a:
        both.wait()
        with b:
            pass

def second():
    with b:
        both.wait()
        with a:
            pass

for f in (first, second):
    threading.Thread(target=f, daemon=True).start()
both.wait()
time.sleep(0.1)                                     # now both hang

with tempfile.TemporaryFile("w+") as f:
    faulthandler.dump_traceback(f, all_threads=True)
    f.seek(0)
    dump = f.read()
for line, name in sorted(re.findall(r"line (\\d+) in (first|second)", dump)):
    print(f"{name}() stands in line {line}")

pool = ThreadPoolExecutor(max_workers=1)

def report():
    part = pool.submit(sum, [1, 2, 3])              # goes into the queue of the same pool
    try:
        return part.result(timeout=0.2)             # nobody is free to do it
    except TimeoutError:
        part.cancel()
        return "the pool waits for itself"

print(pool.submit(report).result())
pool.shutdown()`, out: `first() stands in line 14
second() stands in line 20
the pool waits for itself
` }],
  quiz: [["What is the best protection if a transfer needs the locks of two accounts?",["Take the lock of the sender first","Always take them in a fixed order, for example by account number","Use RLock"],1,"With one order for all, nobody can wait in a circle. An RLock helps only one thread against itself."],["Two jobs in a pool with two threads each wait for `result()` of another job in the same pool. What happens?",["The pool starts more threads","Both wait for ever","The inner jobs go first"],1,"The inner jobs stand in the queue, and no thread is free for them."],["A service hangs. What do you do first?",["Restart it","Save the stacks of all threads, for example with py-spy dump","Raise the number of threads"],1,"After a restart the proof is gone. The dump shows who waits for what."]],
  cheat: ["Deadlock = circle of waiting. Four conditions: exclusive, hold and wait, no taking away, circle.","Cure number one: a fixed order, `sorted((a, b), key=…)`; mind `a is b`.","Never hold two if one is enough; call nothing foreign while holding a lock.","`acquire(timeout=…)`: give back everything, random pause, limited attempts.","Hangs without a lock: `result()` in the same pool, `join()` with a lock held, full pipe, `fork` with threads.","`py-spy dump --pid N` · 3.15: `python -m profiling.sampling dump -a N`.","`faulthandler.dump_traceback_later(60)`, `faulthandler.register(signal.SIGUSR1)` (not on Windows).","No load, same stacks twice: deadlock. Full load: livelock.","Every wait needs an answer to: who ends it?"],
}),
/* == end deadlocks == */
/* == queues-workers == */
'queues-workers': lesson({
  min: 32,
  learn: ["Hand work from producers to consumers with `queue.Queue`","End a group of workers without losing work","Slow down the producers with a maximum size","Keep a worker alive when one task fails, and see the error","Use `ThreadPoolExecutor` with its unbounded queue safely","Pick between Queue, SimpleQueue, PriorityQueue and LifoQueue"],
  met: ["Input", "Operation", "Result"],
  boxes: [["shop","Upload","server","producer: photos arrive"],["queue","Queue","layers","jobs in the order of arrival"],["worker","Workers","gear","make small pictures"],["end","Shutdown","check","nothing lost, nothing hangs"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The photo service", h: "Why not do the work at once?", 
      p: ["People upload photos to a website. Of each photo the program makes three smaller pictures, which takes two seconds, mostly waiting for the storage service. If the upload does this itself, the visitor waits. If each upload starts a thread of its own, a school trip with 2,000 photos starts 2,000 threads. Each needs memory for its stack, and all of them ask the storage service at the same moment, until it gives up.",
          "So we separate the two sides. The upload only writes down what is to be done and is finished. A small, fixed number of threads takes the jobs one after the other. Between the two is a queue. The upload is the producer, the threads are the consumers, or workers. Neither side needs to know the other. In this lesson the interesting part is not the normal case, it is the end, the overflow and the errors."],
      c: ["key","The producer writes the job down, a fixed number of workers does it."], on: ["shop"], o: {"mem":{"l":"The photo service","c":["2,000 photos","one queue, 4 workers","4 at a time, the rest waits"],"hl":[2]}},
      f: [["shop","mem","good","one queue, 4 workers"]], note: "jobs.put(photo)", m: ["2,000 photos","one queue, 4 workers","4 at a time, the rest waits"] },
    { tag: "THEORY", n: "The safe queue", h: "What does `queue.Queue` do for you?", 
      p: ["`put(job)` puts something in at the back, `get()` takes it out at the front. If the queue is empty, `get()` sleeps until something comes. The lock and the conditions are inside, so you need none of your own. Each job goes to exactly one worker. The order of taking is the order of putting, but not the order of finishing: the worker with the small photo is done before the one with the large one.",
          "Here you also see the right way to share data between threads. The object changes hands. After `put` the producer does not touch it any more, and the worker owns it alone. If you go on changing a list that you have put in, both have it, and the race is back, since a queue passes on references and no copies. `qsize()` and `empty()` exist, but their answer is old at once. Use them for a display, never for a decision."],
      c: ["key","`put` hands the object over. After that the producer keeps its hands off."], on: ["queue"], o: {"mem":{"l":"The safe queue","c":["jobs.put(\"a.jpg\")","one worker: get()","exactly one gets it"],"hl":[2]}},
      f: [["queue","mem","good","one worker: get()"]], note: "photo = jobs.get()", m: ["jobs.put(\"a.jpg\")","one worker: get()","exactly one gets it"] },
    { tag: "CONCEPT", n: "The worker loop", h: "What does a worker look like?", 
      p: ["A worker is a function with an endless loop: `while True: photo = jobs.get()`, then the work. We start four of them as threads. When there is nothing to do, they all sleep in `get()` and cost nothing. How many you need depends on what they do. If they mostly wait for the network, there may be more of them than cores, perhaps 20 or 50. If they calculate in pure Python, more threads bring nothing in the normal build because of the GIL.",
          "The number is also a promise to the outside. Four workers mean at most four requests at the same time to the storage service. So it is often not your computer that decides but the service at the other end, or the number of connections of your database. Give the threads names, `Thread(name=\"thumb-1\")`. The names appear in the log and in every tool that shows stacks. Since 3.14 the operating system sees them as well."],
      c: ["key","The number of workers is the limit for everything they use together."], on: ["worker"], o: {"mem":{"l":"The worker loop","c":["4 workers, 2 jobs","two work, two sleep in get()","no core is wasted"],"hl":[2]}},
      f: [["worker","mem","good","two work, two sleep in get()"]], note: "while True: photo = jobs.get()", m: ["4 workers, 2 jobs","two work, two sleep in get()","no core is wasted"] },
    { tag: "PROBLEM", n: "The program does not end", h: "Why does Python hang after the last photo?", 
      p: ["The upload is over, all pictures are made, and the program does not end. The four workers sleep in `get()` and wait for a fifth of a job that never comes. Python waits at the end for all normal threads, so it waits for ever. With `daemon=True` the program does end, but the threads are cut off wherever they are. A half-written file stays behind, and the jobs that were still in the queue are gone.",
          "Neither is a shutdown. A clean end has three parts. The producer says that nothing more will come. The workers finish what is there. And the main thread waits for them with `join()`. The only open question is how the message “nothing more will come” gets to a thread that is sleeping in `get()`. For a long time there was one classic answer, and since 3.13 there is a better one."],
      c: ["warn","A worker in `get()` keeps the program alive. As a daemon it loses work instead."], bad: ["end"], o: {"mem":{"l":"The program does not end","c":["the queue is empty","4 workers in get()","the program never ends"],"hl":[2]}},
      f: [["end","mem","bad","4 workers in get()"]], note: "threading.Thread(target=work, daemon=True)", m: ["the queue is empty","4 workers in get()","the program never ends"] },
    { tag: "SOLUTION", n: "The last note", h: "How do you tell the workers to go home?", 
      p: ["The classic answer is a special job, the sentinel. After the last photo the producer puts in `None`, and a worker that gets it leaves its loop. Because the queue keeps the order, all real jobs come first. You need one for each worker, since each `None` is taken by exactly one. With four workers and one `None` three go on sleeping. If the number is unknown, a worker can put the `None` back before it goes.",
          "If `None` could be a real job, take an object of your own: `STOP = object()` and test with `is`. Since 3.15 `sentinel(\"STOP\")` gives you one with a readable name. And with a `PriorityQueue` a `None` cannot be compared with the other entries, that ends in a TypeError. The method works in all versions and between processes too, so you will see it in much code. Its weakness is the counting."],
      c: ["key","One sentinel for each worker, after the last real job."], on: ["end"], o: {"mem":{"l":"The last note","c":["photo, photo, STOP, STOP","two workers","each takes one STOP and leaves"],"hl":[2]}},
      f: [["end","mem","good","two workers"]], note: "for _ in workers: jobs.put(STOP)", m: ["photo, photo, STOP, STOP","two workers","each takes one STOP and leaves"] },
    { tag: "SOLUTION", n: "Close the queue", h: "What does `shutdown()` do better?", v: "Python 3.13", 
      p: ["Since 3.13 a queue can be closed: `jobs.shutdown()`. From then on `put()` raises the exception `queue.ShutDown`. `get()` goes on giving out what is still there, and only when the queue is empty does it raise `ShutDown` too, in all waiting threads at once. The worker catches it and returns. No counting, no special value, and a producer that comes too late notices it instead of filling a queue that nobody reads.",
          "With `shutdown(immediate=True)` the rest is thrown away, and the workers end after their present job. This is right when the user presses Ctrl+C. The usual pattern has two stages: first a normal shutdown and `join(timeout=30)` for each worker, and if some are still busy, the immediate one. For `asyncio.Queue` there is the same method. Queues of `multiprocessing` do not have it, there the sentinel remains."],
      c: ["key","`shutdown()`: no more `put`, the rest is worked off, then `ShutDown` for all."], on: ["end"], o: {"mem":{"l":"Close the queue","c":["3 jobs left","jobs.shutdown()","3 jobs are done, then all workers end"],"hl":[2]}},
      f: [["end","mem","good","jobs.shutdown()"]], note: "except queue.ShutDown: return", m: ["3 jobs left","jobs.shutdown()","3 jobs are done, then all workers end"] },
    { tag: "PROBLEM", n: "The queue that eats the memory", h: "What if photos arrive faster than they are done?", 
      p: ["A `Queue()` without a number has no limit. On the day of the marathon 50 photos come in per second, and the workers manage 20. Every second the queue grows by 30 jobs. If each holds the photo itself, 5 MB, that is 150 MB per second. After a minute the program is killed by the operating system, and everything in the queue is lost. The queue has hidden the problem, and did so very well until the end.",
          "Before that, something else happens: the visitors wait longer and longer. With 6,000 jobs in front of it, a new photo is done after five minutes. More memory does not help, it only makes the line longer. A queue balances short peaks. If on average more comes in than goes out, no size is enough. So put only small things in, the path instead of the picture, measure the length, and set a limit."],
      c: ["warn","A queue without a limit turns “too slow” into “out of memory”."], bad: ["queue"], o: {"mem":{"l":"The queue that eats the memory","c":["50 in, 20 out per second","30 more every second","5 minutes of waiting after 200 s"],"hl":[2]}},
      f: [["queue","mem","bad","30 more every second"]], note: "jobs = queue.Queue()", m: ["50 in, 20 out per second","30 more every second","5 minutes of waiting after 200 s"] },
    { tag: "SOLUTION", n: "Push back", h: "What happens when the queue is full?", 
      p: ["`Queue(maxsize=100)` has room for a hundred jobs. When it is full, `put()` waits until there is room. So the slow side slows down the quick side, and that is called back pressure. For a program that reads files from a disk this is perfect: the reader pauses, nothing is lost, the memory stays small. As a rule of thumb take a size that is worked off in the time you want to let somebody wait at most.",
          "Where a person is waiting, blocking is not nice. There you use `put(job, timeout=0.5)` or `put_nowait(job)`. If there is no room, you get the exception `queue.Full`, and the program can say honestly: “Too much going on, please try again”, on the web as status 503. Refusing early is better than accepting everything and finishing nothing. Beware if a worker itself puts jobs into the same full queue: all workers can wait for each other, and nobody takes anything out."],
      c: ["key","`maxsize` slows down the producer. Where nobody may wait, `queue.Full` is an honest no."], on: ["queue"], o: {"mem":{"l":"Push back","c":["100 of 100","put(job, timeout=0.5)","queue.Full: “please try again”"],"hl":[2]}},
      f: [["queue","mem","good","put(job, timeout=0.5)"]], note: "jobs = queue.Queue(maxsize=100)", m: ["100 of 100","put(job, timeout=0.5)","queue.Full: “please try again”"] },
    { tag: "PROBLEM", n: "One broken photo", h: "Why do the workers become fewer?", 
      p: ["Photo 17 is broken, and the function raises a ValueError. If nobody catches it, it ends the loop and with it the thread. The program goes on with three workers. There is a message on stderr, but perhaps nobody reads it there. At the fourth broken photo there is no worker left. The queue fills up, everything looks alive, and no picture is made any more. From outside this looks like a hang.",
          "So the body of the loop needs `try` and `except Exception`, with `logging.exception` and the name of the photo. This is one of the few places where such a broad `except` is right, because it is the border of one job. A failed job goes into a second queue or a table, so that somebody can look at it. For all other cases set `threading.excepthook`: it is called for every exception that ends a thread, and is a good place for an alarm."],
      c: ["warn","An exception that is not caught ends the worker, not the program. In the end nobody works."], bad: ["worker"], o: {"mem":{"l":"One broken photo","c":["broken photo","no try in the loop","one worker less, for ever"],"hl":[2]}},
      f: [["worker","mem","bad","no try in the loop"]], note: "except Exception: log.exception(\"photo %s\", name)", m: ["broken photo","no try in the loop","one worker less, for ever"] },
    { tag: "CONCEPT", n: "Is everything done?", h: "How do you wait for all jobs?", 
      p: ["An empty queue does not mean that the work is finished; four photos may still be in the hands of the workers. For this the queue counts. Every `put()` adds one, and every `jobs.task_done()` takes one off. `jobs.join()` waits until the count is zero, so until each job has not only been taken but also finished. The workers live on and can take the next batch.",
          "`task_done()` belongs into a `finally`. If it is left out after an error, `join()` waits for ever. One call too many gives a ValueError. Do not confuse the two joins: `queue.join()` waits for the jobs, `thread.join()` for the end of a thread. If your program ends after the batch anyway, `shutdown()` and joining the threads is enough, and you need no counting. And `queue.join()` has no timeout, which is one more reason to think of the `finally`."],
      c: ["key","`task_done()` in a `finally`, once per `get()`. Then `jobs.join()` is reliable."], on: ["end"], o: {"mem":{"l":"Is everything done?","c":["queue empty, 2 in work","jobs.join()","waits until both are done"],"hl":[2]}},
      f: [["end","mem","good","jobs.join()"]], note: "finally: jobs.task_done()", m: ["queue empty, 2 in work","jobs.join()","waits until both are done"] },
    { tag: "CONCEPT", n: "The ready-made crew", h: "When is an executor enough?", 
      p: ["Most programs need no hand-made loop. `ThreadPoolExecutor(max_workers=4)` has the threads, the queue and the end built in. `submit(f, photo)` returns a `Future`, and `with` waits at the end for everything. An exception does not end the worker. It is stored in the Future and appears when you call `result()`. That is also the trap: whoever never asks the Future never hears of the error, not even in a log.",
          "The second trap is the queue inside, which has no limit. `for photo in million: pool.submit(...)` creates a million Futures at once. Before 3.14 one helped oneself with a semaphore around `submit`. Now `pool.map(work, photos, buffersize=8)` takes only eight ahead and then waits until results are fetched. Without the argument `map` reads its whole input at the start. A loop of your own is still right for services that run for ever, for priorities and for several kinds of jobs."],
      c: ["key","An executor keeps errors in the Future: call `result()`. Its queue has no limit."], on: ["worker"], o: {"mem":{"l":"The ready-made crew","c":["submit(shrink, \"broken.jpg\")","the error is in the Future","result() raises it"],"hl":[2]}},
      f: [["worker","mem","good","the error is in the Future"]], note: "pool.map(shrink, photos, buffersize=8)", m: ["submit(shrink, \"broken.jpg\")","the error is in the Future","result() raises it"],
      table: [["Error in the job","Own loop","ThreadPoolExecutor"],["worker","ends, if not caught","lives on"],["message","stderr or threading.excepthook","none until `result()`"],["too many jobs","`maxsize`","`buffersize` in map (3.14), else none"]] },
    { tag: "CONCEPT", n: "Who is next", h: "Which queue fits?", 
      p: ["A `PriorityQueue` gives out the smallest entry first, for example photos of paying customers. The entries are tuples such as `(1, number, photo)`. The running number in the middle is important: with the same priority Python would compare the photos themselves, and if they cannot be compared, that is a TypeError. It also keeps the order of arrival among equals. A `LifoQueue` gives out the newest first, which helps when old jobs lose their worth.",
          "`SimpleQueue` has no limit, no `join` and no `shutdown`, but it is quicker and has a special quality: `put()` may be called again while the same thread is already inside a `put()`, for example from a `__del__`. Between processes you take `multiprocessing.Queue`, in asyncio `asyncio.Queue`, which is not safe for threads. And if a job must survive a crash or a restart, no queue in memory is enough. Then you need a broker or a table in the database."],
      c: ["key","`(priority, running number, job)`: the number prevents comparing the jobs."], on: ["queue"], o: {"mem":{"l":"Who is next","c":["(1, 7, vip), (5, 3, normal)","PriorityQueue.get()","(1, 7, vip)"],"hl":[2]}},
      f: [["queue","mem","good","PriorityQueue.get()"]], note: "jobs.put((priority, next(counter), photo))", m: ["(1, 7, vip), (5, 3, normal)","PriorityQueue.get()","(1, 7, vip)"] },
    { tag: "RECAP", n: "The service at night", h: "What do we keep?", 
      p: ["The photo service has a `Queue(maxsize=100)` with paths in it, not pictures. Four workers with names take the jobs. Each job has its own `try`, a broken photo is written to the log and put aside, and the next one follows. If the queue is full, the upload says “please try again”. When the program ends, it calls `shutdown()`, waits up to thirty seconds and then breaks off. The length of the queue is on the dashboard.",
          "In an interview draw the three boxes, producer, queue, workers, and then ask the four questions yourself. What happens when it is full? How does it end? Where do the errors go? What is lost in a crash? Most candidates describe only the normal case. Whoever names `maxsize`, `shutdown` or the sentinel, the `try` in the loop and the broker for things that must not be lost has clearly run such a thing in production."],
      c: ["key","Four questions: full? end? errors? crash?"], on: ["end"], o: {"mem":{"l":"The service at night","c":["200 photos, 2 broken","maxsize, try, shutdown","198 done, 2 in the log, clean end"],"hl":[2]}},
      f: [["end","mem","good","maxsize, try, shutdown"]], note: "jobs.shutdown(); [t.join(30) for t in workers]", m: ["200 photos, 2 broken","maxsize, try, shutdown","198 done, 2 in the log, clean end"],
      table: [["Question","Answer in the program","Otherwise"],["full?","`maxsize`, `queue.Full`","memory runs out"],["end?","`shutdown()` or one sentinel each","hangs or loses work"],["errors?","`try` around each job, log","the workers die one by one"],["all done?","`task_done()` in `finally`, `join()`","waits for ever"],["crash?","broker or database","everything in memory is gone"]] },
  ],
  code: { title: 'PYTHON', name: "photo_service.py", py: "3.13", local: "starts threads", src: `import queue
import threading

jobs = queue.Queue(maxsize=5)                # full: put() waits
done, broken, guard = [], [], threading.Lock()

def shrink(photo):
    if photo % 50 == 17:
        raise ValueError("not a picture")
    return f"{photo}-small"

def work():
    while True:
        try:
            photo = jobs.get()
        except queue.ShutDown:               # closed and empty
            return
        try:                                 # the border of one job
            small = shrink(photo)
            with guard:
                done.append(small)
        except Exception as e:
            with guard:
                broken.append((photo, type(e).__name__))
        finally:
            jobs.task_done()

workers = [threading.Thread(target=work, name=f"thumb-{i}") for i in range(4)]
for t in workers:
    t.start()

for photo in range(100):
    jobs.put(photo)
jobs.join()                                  # each job finished, not only taken
print(len(done), "done, broken:", sorted(broken))
print("workers alive:", sum(t.is_alive() for t in workers))

for photo in range(200, 203):                # the same workers take the next batch
    jobs.put(photo)
jobs.shutdown()                              # no more put, the rest is worked off
for t in workers:
    t.join()
print(len(done), "done, alive:", sum(t.is_alive() for t in workers))
try:
    jobs.put(999)
except queue.ShutDown:
    print("too late: ShutDown")`, out: `98 done, broken: [(17, 'ValueError'), (67, 'ValueError')]
workers alive: 4
101 done, alive: 0
too late: ShutDown
` },
  codes: [{ title: 'PYTHON', name: "crew.py", py: "3.14", local: "starts threads", src: `import itertools
import queue
import threading
from concurrent.futures import ThreadPoolExecutor

STOP = object()

def run(photos, workers):                    # the classic end: one STOP for each worker
    jobs, out = queue.Queue(), []
    def work():
        while (p := jobs.get()) is not STOP:
            out.append(p.upper())
    crew = [threading.Thread(target=work) for _ in range(workers)]
    for t in crew:
        t.start()
    for item in [*photos, *[STOP] * workers]:
        jobs.put(item)
    for t in crew:
        t.join()
    return sorted(out)

print(run(["a", "b", "c"], 2))

full = queue.Queue(maxsize=1)
full.put("first")
try:
    full.put("second", timeout=0.01)
except queue.Full:
    print("full: please try again")

number, line = itertools.count(), queue.PriorityQueue()
for priority, photo in [(5, {"n": "normal"}), (1, {"n": "vip"}), (5, {"n": "late"})]:
    line.put((priority, next(number), photo))       # dicts are never compared
print([line.get()[2]["n"] for _ in range(3)])

read = []
def photos():
    for i in range(100):
        read.append(i)
        yield i

def shrink(i):
    if i == 3:
        raise ValueError("photo 3 is broken")
    return i * 10

with ThreadPoolExecutor(max_workers=2) as pool:
    results = pool.map(shrink, photos(), buffersize=4)
    print(next(results), "| read ahead:", len(read) <= 6)
    lost = pool.submit(shrink, 3)                    # no message at all ...
    try:
        lost.result()                                # ... until somebody asks
    except ValueError as e:
        print("from the future:", e)
    results.close()`, out: `['A', 'B', 'C']
full: please try again
['vip', 'normal', 'late']
0 | read ahead: True
from the future: photo 3 is broken
` }],
  quiz: [["Four workers wait in `get()`. How many `None` sentinels do you have to put in?",["One","Four","None at all, Python ends them"],1,"Each sentinel is taken by exactly one worker. Since 3.13 `shutdown()` saves you the counting."],["What does `Queue(maxsize=100)` do when it is full?",["It throws away the oldest job","`put()` waits until there is room","It grows to 200"],1,"This is back pressure: the quick producer is slowed down."],["A job in a ThreadPoolExecutor raises an exception and nobody calls `result()`. What do you see?",["A traceback on stderr","Nothing","The program ends"],1,"The exception sits in the Future. In a hand-made thread you would at least get a message on stderr."]],
  cheat: ["`q = queue.Queue(maxsize=100)` · `put` waits when full, `get` when empty; `timeout=` → `queue.Full`, `queue.Empty`.","End: `q.shutdown()` (3.13) → `except queue.ShutDown: return`; before: one sentinel for each worker.","Worker: `get` → `try` job → `except Exception`: log → `finally: q.task_done()`.","`q.join()`: all jobs finished. `t.join()`: this thread has ended.","Small things in the queue (paths), and measure the length.","`ThreadPoolExecutor`: ask every Future, its queue has no limit; `map(…, buffersize=8)` (3.14).","Priority: `(priority, next(counter), job)`.","What must survive a crash belongs in a broker or a database."],
}),
/* == end queues-workers == */
/* == contextvars-locals == */
'contextvars-locals': lesson({
  min: 30,
  learn: ["Give each thread its own value with `threading.local`","Explain why a thread local is wrong in asyncio","Set, read and reset a ContextVar","Say when a context is copied and when it is empty","Carry the request id into a pool of threads","Clean up so that nothing leaks from one request into the next"],
  met: ["Input", "Operation", "Result"],
  boxes: [["req","Request","user","has an id: r1, r2, …"],["log","Log line","doc","wants to know the id"],["local","threading.local","layers","one value for each thread"],["ctx","ContextVar","globe","one value for each task"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Which request was it?", h: "How does the id get into the log?", 
      p: ["A server writes “payment failed” into its log. Fifty requests run at the same time, and nobody knows which one it was. So each request gets an id, and each log line should contain it. The function that writes the line lies ten calls deep: view, service, repository, driver. You could pass the id through all ten as a parameter. Honest, but every function would have to know something that has nothing to do with its task.",
          "A global variable `current_id` is easy to reach from everywhere, but there is only one of it, and fifty requests would overwrite it. What we want lies in between: a name that all can read, with another value for each request. Python has two such things. `threading.local` keeps one value for each thread, `ContextVar` one for each context, which also separates tasks in asyncio. Web frameworks, logging, `decimal` and tracing are built on them."],
      c: ["key","Wanted: one name for all, but one value for each request."], on: ["req"], o: {"mem":{"l":"Which request was it?","c":["50 requests, one log","“payment failed”","which one?"],"hl":[2]}},
      f: [["req","mem","good","“payment failed”"]], note: "log(\"payment failed\")", m: ["50 requests, one log","“payment failed”","which one?"] },
    { tag: "THEORY", n: "A drawer for each thread", h: "What does `threading.local` do?", 
      p: ["`data = threading.local()` creates an object whose attributes exist once for each thread. When thread one writes `data.request_id = \"r1\"`, thread two sees nothing of it. If it reads `data.request_id` without having written it itself, it gets an AttributeError, even if the main thread has set the attribute at the start. You need no lock, since nobody shares anything. Inside, Python keeps a separate dict for each thread.",
          "A class makes it more convenient. If you derive from `threading.local`, `__init__` runs again in each thread that uses the object for the first time, so every thread gets its start values. The classic use is an expensive thing that is not safe for threads, for example a connection to a database: each thread opens its own and keeps it. `sqlite3` even demands this, since a connection may normally be used only by the thread that created it."],
      c: ["key","Same name, another drawer for each thread. Nothing is shared, so no lock is needed."], on: ["local"], o: {"mem":{"l":"A drawer for each thread","c":["thread 1 writes \"r1\"","thread 2 reads","AttributeError, its drawer is empty"],"hl":[2]}},
      f: [["local","mem","good","thread 2 reads"]], note: "data = threading.local()", m: ["thread 1 writes \"r1\"","thread 2 reads","AttributeError, its drawer is empty"] },
    { tag: "PROBLEM", n: "What is left in the drawer", h: "Why does Ben see Anna’s name?", 
      p: ["Threads in a pool live long and serve one request after the other. Request r1 of Anna sets `data.user = \"Anna\"`. It is finished, the thread takes the next one. Request r2 comes from a visitor who is not logged in, so the code sets nothing. A function deeper down reads `data.user` and finds “Anna”. The visitor sees the data of a stranger. In a test this does not happen, because there each request comes alone, on a fresh thread.",
          "So whoever writes must also clean up, in a `finally`, at the very place where the request begins and ends. This is the job of the framework or of a middleware, not of each view. The same goes for a transaction that was left open on the connection in the drawer. And be careful with large objects: they live as long as the thread, that is, until the server stops. Fifty threads keep fifty of them."],
      c: ["warn","Threads of a pool are used again. What you do not remove, the next request will find."], bad: ["local"], o: {"mem":{"l":"What is left in the drawer","c":["data.user = \"Anna\"","request ends, the thread stays","the next visitor is “Anna”"],"hl":[2]}},
      f: [["local","mem","bad","request ends, the thread stays"]], note: "finally: del data.user", m: ["data.user = \"Anna\"","request ends, the thread stays","the next visitor is “Anna”"] },
    { tag: "PROBLEM", n: "One thread, many tasks", h: "Why is it no good for asyncio?", 
      p: ["Now the server is rewritten with asyncio. All requests run in one thread. Request r1 sets `data.request_id = \"r1\"` and waits for the database. During the `await` the loop goes on with r2, which sets `\"r2\"`. When r1 gets its answer and writes a log line, it says r2. The drawer belongs to the thread, and there is only one thread. The code does not fail, it just writes the wrong ids, and that is worse than none.",
          "Between two `await` nobody can interrupt a task, so with a little luck it even looks right in a test. The same mistake sits in libraries that were written for threads and keep their session or their transaction in a thread local. In an async program two requests then share one transaction. If you use such a library, look in its documentation for asyncio support before you go live."],
      c: ["warn","In asyncio all requests share one thread, and so one thread local."], bad: ["local"], o: {"mem":{"l":"One thread, many tasks","c":["r1 awaits, r2 sets \"r2\"","r1 writes its log line","the line says r2"],"hl":[2]}},
      f: [["local","mem","bad","r1 writes its log line"]], note: "data.request_id = \"r1\"; await load()", m: ["r1 awaits, r2 sets \"r2\"","r1 writes its log line","the line says r2"] },
    { tag: "THEORY", n: "A value for each task", h: "What is a ContextVar?", 
      p: ["`request_id = ContextVar(\"request_id\", default=\"-\")` is a variable of a new kind. You read it with `request_id.get()` and write it with `request_id.set(\"r1\")`. The value is not in the variable itself but in the current context, a kind of dict that Python carries along with the running code. Every task in asyncio has a context of its own: `create_task` makes a copy of the present one at the moment when the task is created.",
          "So r1 and r2 write into two different contexts, and an `await` in between does no harm. The loop puts the right context in place each time it goes on with a task. Create the variable once, at the top of the module, never inside a function: contexts hold on to it, and it would not be freed. The copy is cheap even with many variables, because it is not really copied but shared until somebody writes."],
      c: ["key","The value belongs to the context, and each task has a context of its own."], on: ["ctx"], o: {"mem":{"l":"A value for each task","c":["r1 sets \"r1\", r2 sets \"r2\"","r1 goes on after await","get() gives \"r1\""],"hl":[2]}},
      f: [["ctx","mem","good","r1 goes on after await"]], note: "request_id = ContextVar(\"request_id\", default=\"-\")", m: ["r1 sets \"r1\", r2 sets \"r2\"","r1 goes on after await","get() gives \"r1\""] },
    { tag: "CONCEPT", n: "Down, not up", h: "Who sees a change?", 
      p: ["A new task gets a copy of the context, so it sees everything that was set before. What it sets itself stays in its copy: neither the parent nor its sisters notice it. Values travel down and never back up. This surprises people who set a variable in a helper task and read it afterwards in the parent. If you want to hand something back, use the return value. Or put a mutable object into the variable, then all see the same object, with all the dangers of sharing.",
          "An ordinary `await helper()` is different. There is no new task, the coroutine runs in the context of its caller, and a `set` in it stays in force afterwards. Exactly so with a normal function call. Generators have no context of their own either: if a generator sets a variable before a `yield`, the code outside sees it. Therefore a `set` around a `yield` needs the same care as in the next step."],
      c: ["key","`create_task` copies, `await f()` and `f()` do not."], on: ["ctx"], o: {"mem":{"l":"Down, not up","c":["parent \"a\", task sets \"b\"","the task ends","parent still sees \"a\""],"hl":[2]}},
      f: [["ctx","mem","good","the task ends"]], note: "await asyncio.create_task(child())", m: ["parent \"a\", task sets \"b\"","the task ends","parent still sees \"a\""] },
    { tag: "CONCEPT", n: "Put it back", h: "How do you reset the old value?", v: "Python 3.14", 
      p: ["`set` returns a token. `request_id.reset(token)` puts back what was there before, even if nothing was set. That is better than a second `set(\"-\")`, because settings can be nested: inside one request a part runs for another tenant, and afterwards the first one must be there again. The usual form is `token = var.set(x)`, `try`, work, `finally: var.reset(token)`.",
          "Since 3.14 the token is a context manager, and the three lines become one: `with tenant.set(\"shop-2\"): bill()`. Two rules remain. A token works only once, the second time there is a RuntimeError. And it works only in the context in which it was created, otherwise there is a ValueError. You meet the latter when an async generator is started in one task and closed in another, for example in a fixture of a test or in a streaming answer."],
      c: ["key","`with var.set(x):` (3.14) or `reset(token)` in a `finally`: the old value comes back."], on: ["ctx"], o: {"mem":{"l":"Put it back","c":["tenant = \"shop-1\"","with tenant.set(\"shop-2\"):","afterwards \"shop-1\" again"],"hl":[2]}},
      f: [["ctx","mem","good","with tenant.set(\"shop-2\"):"]], note: "with tenant.set(\"shop-2\"): bill()", m: ["tenant = \"shop-1\"","with tenant.set(\"shop-2\"):","afterwards \"shop-1\" again"] },
    { tag: "PROBLEM", n: "A new thread starts empty", h: "Where is the id in the helper thread?", v: "Python 3.14", 
      p: ["The request starts a thread that sends an e-mail. In its log line the id is missing: `get()` gives the default. In the normal build a new thread begins with an empty context, and not with a copy, as a task does. Since 3.14 you can hand it over: `Thread(target=send, context=copy_context())`. Before that you wrote `Thread(target=copy_context().run, args=(send,))`, and this works in every version since 3.7.",
          "There is also a switch, `python -X thread_inherit_context=1`. Then each new thread gets a copy of the context of the code that calls `start()`. In the free-threaded build this is the default. So the same program behaves differently in the two builds, and with an unknown number of readers it is better to be explicit. Whoever writes `context=copy_context()` gets the same in both. An empty one, `context=Context()`, says just as clearly that nothing should be inherited."],
      c: ["warn","Normal build: a new thread does not know your ContextVars. Free-threaded build: it does."], bad: ["ctx"], o: {"mem":{"l":"A new thread starts empty","c":["request_id = \"r1\"","Thread(target=send)","\"-\" in the normal build"],"hl":[2]}},
      f: [["ctx","mem","bad","Thread(target=send)"]], note: "Thread(target=send, context=copy_context())", m: ["request_id = \"r1\"","Thread(target=send)","\"-\" in the normal build"] },
    { tag: "CASE", n: "The pool and the context", h: "How does the id get into a pool?", 
      p: ["A pool is harder. Its threads were started some time ago, by whichever request came first. `pool.submit(send)` hands over only the function, not the context. In the normal build the default is in the log. With inheritance it is worse: the worker has a copy from the moment when it was started, so the id of the first request, for ever. A wrong id looks right, and that costs more time than a missing one.",
          "So take the context along with every job: `pool.submit(copy_context().run, send, mail)`. The copy is made at the moment of `submit`, in the request, and `run` executes the function in it. Take a new copy for each job, since the same context cannot be entered by two threads at once; that is a RuntimeError. `asyncio.to_thread(f)` does this for you. `loop.run_in_executor(None, f)` does not, a small but frequent trap when you change from one to the other."],
      c: ["key","`pool.submit(copy_context().run, f, x)`: a fresh copy for each job."], on: ["log"], o: {"mem":{"l":"The pool and the context","c":["pool.submit(send)","the worker’s own context","id missing or of the first request"],"hl":[2]}},
      f: [["log","mem","good","the worker’s own context"]], note: "pool.submit(copy_context().run, send, mail)", m: ["pool.submit(send)","the worker’s own context","id missing or of the first request"],
      table: [["Start of new code","Sees your ContextVars?"],["`f()`, `await f()`","yes, the same context; `set` stays in force"],["`asyncio.create_task`, `TaskGroup`","yes, a copy"],["`asyncio.to_thread(f)`","yes, a copy"],["`loop.run_in_executor(None, f)`, `pool.submit(f)`","no, take `copy_context().run`"],["`Thread(target=f)`","no in the normal build, yes in the free-threaded one"],["a new process","no, never"]] },
    { tag: "SOLUTION", n: "The log finds it by itself", h: "How does the id get into every line?", 
      p: ["Nobody should have to think of the id. A filter for `logging` reads the ContextVar and puts it into the record: `record.request_id = request_id.get()`. The format contains `%(request_id)s`. A middleware sets the variable at the beginning of each request and resets it at the end. Now every `log.info` in the program has the id, also those in libraries that know nothing about it, if the filter sits on the handler.",
          "One trap remains with `QueueHandler`, which writes the log in another thread. There the ContextVar is empty. So the filter has to run before the queue, in the thread of the request, that is on the `QueueHandler` itself. The same pattern serves for the user, the tenant, the language and the trace id. OpenTelemetry keeps its current span in a ContextVar in exactly this way, and Starlette, on which FastAPI is built, passes contexts on to its threads."],
      c: ["key","Middleware sets, filter reads, and no function in between has to know."], on: ["log"], o: {"mem":{"l":"The log finds it by itself","c":["log.info(\"paid\")","filter: request_id.get()","“r1 paid”"],"hl":[2]}},
      f: [["log","mem","good","filter: request_id.get()"]], note: "record.request_id = request_id.get()", m: ["log.info(\"paid\")","filter: request_id.get()","“r1 paid”"] },
    { tag: "TRADE-OFF", n: "An invisible parameter", h: "When should you not use it?", 
      p: ["A ContextVar is an argument that nobody sees. `total(order)` looks as if it depended only on the order, but inside it reads `currency.get()`. Whoever tests it gets another result than in the server and searches for a long time. So use it for things that accompany the whole request and do not change the result of a function: ids for logs and traces, the logged-in user for the audit, a deadline. The rest is passed as a parameter.",
          "For a database session opinions differ. Hidden in a context it is comfortable, but then nobody sees which function talks to the database, and a task that you start in parallel takes along the same session, although sessions must not be used by two at once. In that case passing it is the safer way. A good test question: would the result be wrong if the value were missing? Then it is a parameter and not a context."],
      c: ["key","Context for what accompanies the request, parameters for what decides the result."], on: ["req"], o: {"mem":{"l":"An invisible parameter","c":["total(order) reads currency.get()","in the test: no currency","another result"],"hl":[2]}},
      f: [["req","mem","good","in the test: no currency"]], note: "def total(order, currency): ...", m: ["total(order) reads currency.get()","in the test: no currency","another result"] },
    { tag: "INTERVIEW", n: "Local or context?", h: "What do you say about the difference?", 
      p: ["“When do you use threading.local and when contextvars?” The short answer: a thread local belongs to a thread, a ContextVar to a logical course of work, whether it is a task or a thread. For everything that belongs to a request, take a ContextVar, for it works in both worlds. For a resource that is tied to a thread, such as an sqlite connection or a buffer, the thread local is still right.",
          "Then come the follow-ups. What if a thread is used again? In a pool, values stay in the thread local until somebody deletes them, and a ContextVar set directly in a worker stays as well; `copy_context().run` avoids both. Does a child task see changes of the parent made after its start? No, it has a copy from the moment of creation. And how does Flask do it? `request` and `g` look like globals and are proxies that look into a ContextVar on every access."],
      c: ["key","Tied to a thread: `threading.local`. Tied to a request: `ContextVar`."], on: ["ctx"], o: {"mem":{"l":"Local or context?","c":["request id, user, trace","thread or task","ContextVar fits both"],"hl":[2]}},
      f: [["ctx","mem","good","thread or task"]], note: "from contextvars import ContextVar, copy_context", m: ["request id, user, trace","thread or task","ContextVar fits both"] },
    { tag: "RECAP", n: "Every line has its id", h: "What do we keep?", 
      p: ["At the top of a module there is one ContextVar with a default. The middleware says `with request_id.set(new_id()):`, a filter puts it into each log line. Tasks inherit it by themselves. Threads get `context=copy_context()`, jobs for the pool go through `copy_context().run`, and for blocking calls in asyncio we use `to_thread`. For another process or another server the id travels as an HTTP header or as part of the message.",
          "The old thread local is still there for the sqlite connections, and it is cleaned up in a `finally`. In the tests there is one case that was missing before: two requests at the same time, in the same thread, and after them one without a user. If someone in the review sees a new ContextVar, we ask: does it only accompany, or does it decide? In the second case it becomes a parameter again."],
      c: ["key","Set in one place, read by a filter, reset by itself, handed over explicitly to threads."], on: ["log"], o: {"mem":{"l":"Every line has its id","c":["50 requests, tasks, threads, one pool","copy_context().run","each line has the right id"],"hl":[2]}},
      f: [["log","mem","good","copy_context().run"]], note: "with request_id.set(new_id()): handle(request)", m: ["50 requests, tasks, threads, one pool","copy_context().run","each line has the right id"],
      table: [["| threading.local","ContextVar"],["belongs to","the thread","the context: task or thread"],["asyncio","all tasks share it","each task has its own"],["not set yet","AttributeError","default or LookupError"],["clean up","`del` in `finally`","`with var.set(x)` or `reset(token)`"],["good for","connections, buffers","request id, user, trace"]] },
  ],
  code: { title: 'PYTHON', name: "which_request.py", local: "starts threads", src: `import asyncio
import threading
from concurrent.futures import ThreadPoolExecutor
from contextvars import ContextVar, copy_context

drawer = threading.local()
request_id = ContextVar("request_id", default="-")

async def handle(name, wait):
    drawer.id = name                          # one drawer for the only thread
    request_id.set(name)                      # each task has its own context
    await asyncio.sleep(wait)
    return name, drawer.id, request_id.get()

async def main():
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(handle("r1", 0.02)), tg.create_task(handle("r2", 0.01))]
    for t in tasks:
        print("request %s: thread local %s, context %s" % t.result())
    print("outside:", request_id.get())

    request_id.set("r3")
    loop = asyncio.get_running_loop()
    print("to_thread:", await asyncio.to_thread(request_id.get))
    print("executor with a copy:", await loop.run_in_executor(None, copy_context().run, request_id.get))

def in_thread(**how):
    seen = []
    t = threading.Thread(target=lambda: seen.append(request_id.get()), **how)
    t.start()
    t.join()
    return seen[0]

request_id.set("r4")
print("thread with a copy:", in_thread(context=copy_context()))

def visit(user=None):                         # forgets to clean up
    if user:
        drawer.user = user
    return getattr(drawer, "user", "nobody")

with ThreadPoolExecutor(max_workers=1) as pool:
    print(pool.submit(visit, "Anna").result(), "|", pool.submit(visit).result())
    jobs = []
    for name in ("r5", "r6"):
        request_id.set(name)
        jobs.append(pool.submit(copy_context().run, request_id.get))
    print([j.result() for j in jobs])

request_id.set("main")
await main()`, out: `thread with a copy: r4
Anna | Anna
['r5', 'r6']
request r1: thread local r2, context r1
request r2: thread local r2, context r2
outside: main
to_thread: r3
executor with a copy: r3
` },
  codes: [{ title: 'PYTHON', name: "log_lines.py", py: "3.14", src: `import asyncio
import io
import logging
from contextvars import ContextVar

request_id = ContextVar("request_id", default="-")
tenant = ContextVar("tenant", default="shop-1")

class AddId(logging.Filter):                  # one place, and every line has the id
    def filter(self, record):
        record.request_id = request_id.get()
        return True

out = io.StringIO()
handler = logging.StreamHandler(out)
handler.addFilter(AddId())
handler.setFormatter(logging.Formatter("%(request_id)s %(message)s"))
log = logging.getLogger("shop")
log.addHandler(handler)
log.setLevel("INFO")
log.propagate = False

async def pay():                              # knows nothing about ids
    await asyncio.sleep(0)
    log.info("paid")

async def middleware(new_id):
    with request_id.set(new_id):              # 3.14: the token resets it
        log.info("start")
        await pay()

async def child():
    tenant.set("changed in the task")

async def main():
    await asyncio.gather(middleware("r1"), middleware("r2"))
    log.info("no request")
    await asyncio.create_task(child())
    print("after the task:", tenant.get())
    await child()
    print("after await:   ", tenant.get())

await main()
print(out.getvalue().split("\\n")[:-1])

token = request_id.set("r9")
request_id.reset(token)
try:
    request_id.reset(token)
except RuntimeError:
    print("a token works once")
log.removeHandler(handler)`, out: `after the task: shop-1
after await:    changed in the task
['r1 start', 'r2 start', 'r1 paid', 'r2 paid', '- no request']
a token works once
` }],
  quiz: [["Two asyncio requests store their id in a `threading.local`. What happens?",["Each task has its own value","The second overwrites the first, since both run in one thread","AttributeError"],1,"A thread local separates threads, not tasks. A ContextVar separates both."],["`pool.submit(f)` is called in a request, and `f` reads a ContextVar. What does it see in the normal build?",["The value of the request","Not the value of the request","An error"],1,"The context is not handed over. Use `pool.submit(copy_context().run, f)`."],["A child task sets a ContextVar. What does the parent see afterwards?",["The new value","The old value","None"],1,"`create_task` works with a copy. Changes do not come back."]],
  cheat: ["`data = threading.local()`: attributes once for each thread; clean up in `finally`, threads of a pool are used again.","`var = ContextVar(\"name\", default=\"-\")` at the top of the module · `var.get()` · `token = var.set(x)` · `var.reset(token)`.","3.14: `with var.set(x):` resets by itself.","`create_task`, `TaskGroup`, `to_thread` copy the context; `await f()` does not.","Thread: `Thread(target=f, context=copy_context())` (3.14) or `target=copy_context().run, args=(f,)`.","Pool: `pool.submit(copy_context().run, f, x)`, a new copy each time.","Free-threaded build: `Thread` inherits a copy by default (`-X thread_inherit_context`).","Log: `Filter` on the handler reads the ContextVar.","What decides the result is a parameter, not a context."],
}),
/* == end contextvars-locals == */
/* == free-threading == */
'free-threading': lesson({
  min: 32,
  learn: ["Say what the free-threaded build is and how far it has come in 3.15","Find out whether the GIL is really off in a running program","Explain what the build costs, and why","Name what still works and what breaks in old threaded code","Measure whether your program gains from more cores","Decide between threads, interpreters, processes and libraries in C"],
  met: ["Input", "Operation", "Result"],
  boxes: [["work","Measurements","db","8 million values to calculate"],["gil","GIL","lock","only one thread calculates"],["cores","Cores","server","eight, mostly idle"],["ext","Extensions","gear","C code that must be ready"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Eight cores, one works", h: "Why do four threads bring nothing?", 
      p: ["A weather service calculates a map from eight million measurements, in pure Python. The computer has eight cores, so somebody divides the work among four threads. The time before: 1.74 seconds. The time after: 1.73. In the monitor one core is busy and seven are idle. In the normal build of Python only the thread that holds the GIL executes Python code. The four threads take turns, and the changing about even costs a little.",
          "For waiting this never mattered, since a thread gives up the GIL while it waits for the network. For calculating it did, and for thirty years the answer was: processes, or a library in C. Since 3.13 there is a second build of Python that has no GIL, the free-threaded build. In this lesson we see what it can do, what it costs, which old programs it breaks, and how you decide whether it is something for you."],
      c: ["key","With the GIL threads help with waiting, not with calculating."], bad: ["gil"], o: {"mem":{"l":"Eight cores, one works","c":["4 calculations, 4 threads","normal build","1.74 s before, 1.73 s after"],"hl":[2]}},
      f: [["gil","mem","bad","normal build"]], note: "python 3.14, 8 cores", m: ["4 calculations, 4 threads","normal build","1.74 s before, 1.73 s after"] },
    { tag: "THEORY", n: "A second Python", h: "What is the free-threaded build?", v: "Python 3.14", 
      p: ["It is the same language and the same source code, compiled with another option (`--disable-gil`). The program is called `python3.14t`, with a t at the end, and is installed beside the normal one: by a checkbox in the installers for Windows and macOS, with `py install 3.14t` or with `uv python install 3.14t`. In 3.13 it was an experiment. PEP 779 made it officially supported in 3.14, but still as an option. The normal build remains the default in 3.15 as well.",
          "Three phases were planned: experiment, supported option, default. We are in the second one. Whether and when the third comes has not been decided, and it depends on the packages and on the cost. The macOS installer of 3.15 already installs the free-threaded support by default beside the normal one. For your code this means: write it so that it is right in both builds. Nobody can rule out that somebody will start your library with `python3.15t`."],
      c: ["key","Officially supported since 3.14, but a separate build that you choose yourself."], on: ["gil"], o: {"mem":{"l":"A second Python","c":["python3.14","python3.14t","same language, no GIL"],"hl":[2]}},
      f: [["gil","mem","good","python3.14t"]], note: "py install 3.14t", m: ["python3.14","python3.14t","same language, no GIL"] },
    { tag: "CONCEPT", n: "Is it really off?", h: "How do you recognise the build?", 
      p: ["There are two different questions. Can this Python run without a GIL? `sysconfig.get_config_var(\"Py_GIL_DISABLED\")` gives 1. And is the GIL off at this moment? `sys._is_gil_enabled()` gives False. In the free-threaded build the second answer can change while the program runs. If you import a C extension that does not say that it is ready, Python switches the GIL on again and prints a RuntimeWarning. From then on everything runs as before, only with the overhead of the other build.",
          "You can decide it yourself: `PYTHON_GIL=0` or `-X gil=0` keeps it off, at your own risk, and `-X gil=1` switches it on, for example to compare. In the normal build `-X gil=0` ends with an error, because it cannot do without. So a good service writes both values into its log at the start. Otherwise a new dependency silently takes away all the speed, and nobody understands why."],
      c: ["warn","One extension that is not ready brings the GIL back for the whole process."], on: ["ext"], o: {"mem":{"l":"Is it really off?","c":["import old_ext","not marked as ready","RuntimeWarning, GIL is on again"],"hl":[2]}},
      f: [["ext","mem","good","not marked as ready"]], note: "sys._is_gil_enabled()", m: ["import old_ext","not marked as ready","RuntimeWarning, GIL is on again"] },
    { tag: "THEORY", n: "What holds it together", h: "How does it work without a GIL?", 
      p: ["The GIL mostly protected the reference counters: every use of an object changes a number in it. Without protection two threads would lose counts, and objects would be freed too early. The new build splits the counter. The thread that created an object counts in a quick way of its own, all others use a slower, atomic counter. This is called biased reference counting. Objects such as small ints, None, functions and modules are counted in special ways or not at all.",
          "Besides, every list, dict and set has a small lock of its own, so that two `append` at once do not destroy the list. Reading usually works without it. For memory Python uses the allocator mimalloc, which many threads can use at the same time. And the garbage collector stops all threads for its pass. So what was one big lock is now many small mechanisms. This is also the reason for the price that you pay with a single thread."],
      c: ["key","Split reference counters, small locks in containers, another allocator instead of one big lock."], on: ["cores"], o: {"mem":{"l":"What holds it together","c":["a list, two threads append","lock in the list","both elements are there"],"hl":[2]}},
      f: [["cores","mem","good","lock in the list"]], note: "biased reference counting (PEP 703)", m: ["a list, two threads append","lock in the list","both elements are there"] },
    { tag: "TRADE-OFF", n: "The price", h: "What does it cost if you use only one thread?", 
      p: ["All these mechanisms take time, even if there is only one thread. The documentation gives for 3.14 and 3.15 an average between about 1 percent on a Mac with Apple processor and 8 percent on Linux with x86-64. In 3.13 it was much more, since the specialising interpreter was switched off there. The memory grows as well: objects without garbage collection data have a larger head, `None` for example 32 instead of 16 bytes, and memory is given back later.",
          "Whoever has a web service that mostly waits for the database gains little and pays these percents. Whoever calculates in Python on eight cores gets a multiple back. And the average says nothing about your program. Take your real load, run it in both builds with one thread, and look at time and memory. Only when you know this number is the second measurement, with several threads, of any use."],
      c: ["key","About 1 to 8 percent slower with one thread, and more memory. You need several busy cores to win it back."], on: ["cores"], o: {"mem":{"l":"The price","c":["one thread, no waiting","python3.14t","1 to 8 % slower on average"],"hl":[2]}},
      f: [["cores","mem","good","python3.14t"]], note: "python3.14t -m timeit ...", m: ["one thread, no waiting","python3.14t","1 to 8 % slower on average"] },
    { tag: "PROBLEM", n: "The luck is over", h: "Which programs break now?", 
      p: ["In the normal build `n += 1` in four threads gives the right result by luck, because no switch falls into the gap. Without the GIL the threads run at the same moment on different cores. All read the same number, all write back their own, and most of the additions are lost. The same goes for `if key not in cache`, for a common iterator, for lazy `if self._conn is None`. These are not new mistakes. They were always wrong, now they show up at once.",
          "Lists, dicts and sets are not destroyed, and single calls such as `append` are one step as before. But that is a protection of the structure, not of your rules. Two more things are special in this build. It is not safe to read `frame.f_locals` of a frame that is running in another thread, that can crash the interpreter. And threads that use the same iterator may see elements twice or not at all."],
      c: ["warn","What was right by luck is now wrong. Every shared change needs its lock."], bad: ["work"], o: {"mem":{"l":"The luck is over","c":["4 threads, n += 1","truly at the same moment","additions are lost"],"hl":[2]}},
      f: [["work","mem","bad","truly at the same moment"]], note: "with lock: n += 1", m: ["4 threads, n += 1","truly at the same moment","additions are lost"] },
    { tag: "PROBLEM", n: "Everybody at one place", h: "Why is it slower with more threads?", 
      p: ["The weather service now runs on `python3.14t`, with locks at all places. And with four threads the map takes longer than with one. How can that be? All four count into the same dict, `total[region] += value`, behind the same lock. They stand in a queue, and each time the data has to move from the cache of one core to that of the next, which costs far more than the addition itself. The GIL is gone, and we have built a new one.",
          "It happens without a visible lock too. If all threads constantly use the same object, for example an attribute of a common configuration, they all change its reference counter, and this counter travels between the cores. The remedy is the same in both cases: share less. Read what you need into local variables before the loop. Collect in a dict of your own for each thread. Put the parts together at the end, once."],
      c: ["warn","Many threads on one object work one after the other, and more slowly than one alone."], bad: ["cores"], o: {"mem":{"l":"Everybody at one place","c":["total[region] += value","one lock, four cores","slower than a single thread"],"hl":[2]}},
      f: [["cores","mem","bad","one lock, four cores"]], note: "with lock: total[region] += value    # 8 million times", m: ["total[region] += value","one lock, four cores","slower than a single thread"] },
    { tag: "SOLUTION", n: "Each for itself", h: "What does a program look like that really gets quicker?", 
      p: ["Cut the data into four parts. Each thread gets one, works only with local variables and returns a result of its own, here a dict with the sums for each region. Nobody waits for anybody. At the end the main thread adds up four small dicts. This pattern is called map and reduce, and with `ThreadPoolExecutor` it takes three lines. In contrast to processes nothing has to be copied or pickled: the threads read the same list with eight million values.",
          "Reading together is safe as long as nobody writes. So make clear when a structure is finished: first build it, then hand it to the threads, then no longer change it, best as a tuple or a frozen dataclass. The parts should not be too small, otherwise handing them out costs more than the work. A few hundred pieces, each some milliseconds long, are a good beginning, because then a quick core can take one more piece."],
      c: ["key","Divide, count locally, put together once. Threads share the input without copying it."], on: ["work"], o: {"mem":{"l":"Each for itself","c":["8 million values, 4 parts","each thread its own dict","four small dicts, added up once"],"hl":[2]}},
      f: [["work","mem","good","each thread its own dict"]], note: "sum(pool.map(count, parts), Counter())", m: ["8 million values, 4 parts","each thread its own dict","four small dicts, added up once"],
      table: [["Way","Cores for pure Python","Data","Good for"],["threads, normal build","one","shared","waiting: network, files"],["threads, free-threaded","all","shared, locks needed","large common data"],["InterpreterPoolExecutor (3.14)","all","copied","pure Python without old extensions"],["ProcessPoolExecutor","all","copied, pickled","the safe classic, crash of one does not hurt all"],["NumPy, Polars","all, in C","shared in C","tables and arrays, often the quickest"]] },
    { tag: "CONCEPT", n: "Is my package ready?", h: "What about C extensions?", v: "Python 3.15", 
      p: ["A package with C code needs its own wheel for the free-threaded build, with `cp314t` in the name. If there is none, pip tries to compile it, and that often fails. Packages in pure Python install without trouble, but whether they are safe for threads is another question; the tag says nothing about it. The large ones, such as NumPy, offer these wheels. Two websites of the community keep lists of what is ready.",
          "Until 3.14 every version needed a wheel of its own, for the normal and for the free-threaded build. Python 3.15 brings `abi3t`, a stable interface for this build (PEP 803): compile once, and it runs on later free-threaded versions too. If you write an extension yourself, you mark the module as ready with the slot `Py_mod_gil`, but only when you have protected its global state. In Cython, pybind11 and PyO3 there is a switch for it."],
      c: ["key","You need `cp31Xt` or `abi3t` wheels. A missing one means compiling, or the GIL comes back."], on: ["ext"], o: {"mem":{"l":"Is my package ready?","c":["package with C code","only cp314 wheels","pip has to compile it for 3.14t"],"hl":[2]}},
      f: [["ext","mem","good","only cp314 wheels"]], note: "pip download --only-binary :all: numpy", m: ["package with C code","only cp314 wheels","pip has to compile it for 3.14t"] },
    { tag: "CONCEPT", n: "One iterator for all", h: "How do threads share a generator?", v: "Python 3.15", 
      p: ["Four threads should take their pieces from one generator that reads a large file. Generators are not made for this. In the normal build the second `next` at the same moment gives “ValueError: generator already executing”, and with other iterators elements can be lost or appear twice without the GIL. Until now you wrote a small class with a lock around `next`, or put a queue in between.",
          "Python 3.15 has three tools in `threading`. `serialize_iterator(it)` puts a lock around an iterator, so that each element goes to exactly one thread. `synchronized_iterator` is the decorator for it, to be put above a generator function. And `concurrent_tee(it, n)` gives each of n threads the complete stream, a `tee` that is safe for threads. If reading an element takes longer than working with it, all wait for the generator, and the threads help nothing."],
      c: ["key","`threading.serialize_iterator(gen)`: one generator, many threads, each element once."], on: ["work"], o: {"mem":{"l":"One iterator for all","c":["4 threads, one generator","serialize_iterator","each block goes to one thread"],"hl":[2]}},
      f: [["work","mem","good","serialize_iterator"]], note: "blocks = threading.serialize_iterator(read_blocks(path))", m: ["4 threads, one generator","serialize_iterator","each block goes to one thread"] },
    { tag: "CASE", n: "Measuring honestly", h: "How do you know that it is worth it?", 
      p: ["You need four numbers: normal build with one thread, free-threaded with one thread, and free-threaded with two and with four. The first two show the price, the others show the gain. If two threads need half the time and four a quarter, the work divides well. If the curve becomes flat, there is something common: a lock, one object, or a part that cannot be divided. If a tenth of the work stays with one thread, even a hundred cores make it at most ten times quicker; this is Amdahl’s law.",
          "Measure with the real number of values, several times, and take the smallest time. Take care that the computer does nothing else, and that laptops become slower when they are hot. Compare with the other ways too: the same calculation in NumPy, or a `ProcessPoolExecutor`. It would not be the first time that one line of NumPy with a single thread beats eight cores with pure Python. Then the question of the build has answered itself."],
      c: ["key","Price first (one thread in both builds), then gain (1, 2, 4 threads), then the alternatives."], on: ["cores"], o: {"mem":{"l":"Measuring honestly","c":["10 % cannot be divided","even with 100 cores","at most 10 times quicker"],"hl":[2]}},
      f: [["cores","mem","good","even with 100 cores"]], note: "for n in (1, 2, 4, 8): measure(n)", m: ["10 % cannot be divided","even with 100 cores","at most 10 times quicker"] },
    { tag: "INTERVIEW", n: "Is the GIL gone?", h: "What do you answer to the favourite question?", 
      p: ["“Python has no GIL any more, right?” Not quite: there is a second build without it, officially supported since 3.14, and the usual one still has it. Then one sentence for each side. Gain: threads calculate in parallel and share data without copying. Price: some percent with one thread, more memory, packages must be ready. Risk: code that was right only by luck now fails. And one sentence of judgement: for web services that wait, little changes.",
          "Follow-ups you can expect. “Do we need locks now?” We always did. “Are lists safe?” Their structure is, your rules are not. “Would you use it in production?” For a program that calculates in Python on large common data, yes, after a test with all dependencies; for the rest I wait and run the tests in both builds. “Why not simply processes?” They copy the data, and with eight million values the copying can cost more than the calculating."],
      c: ["key","Two builds. Gain, price, risk, and your own judgement, one sentence each."], on: ["gil"], o: {"mem":{"l":"Is the GIL gone?","c":["“the GIL is gone”","only in python3.14t","normal build: unchanged"],"hl":[2]}},
      f: [["gil","mem","good","only in python3.14t"]], note: "python3.14t -c \"import sys; print(sys._is_gil_enabled())\"", m: ["“the GIL is gone”","only in python3.14t","normal build: unchanged"] },
    { tag: "RECAP", n: "The map is ready", h: "What does the weather service decide?", 
      p: ["The first step was not a new Python. The common dict with its lock was replaced by one dict for each part, and that is right in every build. After that the program was measured in both. For the part in pure Python the free-threaded build is worth it, since the eight million values do not have to be copied. The log says at the start whether the GIL is really off. The web service beside it stays on the normal build, for it only waits.",
          "The tests now run in both builds, also for the library that others use. A stress test with many threads is part of it, because in the free-threaded build races show up quickly; so it even helps those who never want to use it in production. If you remember only one thing: the build does not make programs quick by itself. It makes possible what a good division of the work then uses."],
      c: ["key","First divide the work without sharing, then measure, then choose the build."], on: ["work"], o: {"mem":{"l":"The map is ready","c":["common dict → own dicts","right in both builds","then measure and choose"],"hl":[2]}},
      f: [["work","mem","good","right in both builds"]], note: "python3.14t -X gil=1 map.py    # compare", m: ["common dict → own dicts","right in both builds","then measure and choose"],
      table: [["Question","Answer"],["Which build is it?","`sysconfig.get_config_var(\"Py_GIL_DISABLED\")`"],["Is the GIL off now?","`sys._is_gil_enabled()` → False"],["Who switched it on?","RuntimeWarning at the import of an extension"],["Slower with more threads?","something is shared: lock, object, iterator"],["Compare","`-X gil=1`, and one thread in both builds"]] },
  ],
  code: { title: 'PYTHON', name: "weather_map.py", local: "starts threads", src: `import sys
import sysconfig
import threading
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

def build():
    can = bool(sysconfig.get_config_var("Py_GIL_DISABLED"))
    on = getattr(sys, "_is_gil_enabled", lambda: True)()      # exists since 3.13
    return can, on

can, on = build()
print("two answers:", type(can).__name__, type(on).__name__, "| GIL off in a normal build:", not can and not on)

regions = ("north", "south", "west")
values = tuple((regions[i % 3], i % 10) for i in range(60_000))   # finished: nobody changes it

def shared(parts):                              # right, but all stand in front of one lock
    total, lock = Counter(), threading.Lock()
    def work(part):
        for region, value in part:
            with lock:
                total[region] += value
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(work, parts))
    return total

def separate(parts):                            # each part has its own dict
    def work(part):
        total = {}
        for region, value in part:
            total[region] = total.get(region, 0) + value
        return Counter(total)
    with ThreadPoolExecutor(4) as pool:
        return sum(pool.map(work, parts), Counter())   # put together once

size = 5_000
parts = [values[i:i + size] for i in range(0, len(values), size)]
a, b = shared(parts), separate(parts)
print(len(parts), "parts, the same result:", a == b, dict(sorted(b.items())))
print("locks taken:", len(values), "against 0")

def amdahl(fixed, cores):                       # the part that cannot be divided decides
    return 1 / (fixed + (1 - fixed) / cores)

for cores in (2, 8, 100):
    print(f"{cores:3} cores: {amdahl(0.10, cores):.1f} times quicker, with 1 % fixed {amdahl(0.01, cores):.1f}")`, out: `two answers: bool bool | GIL off in a normal build: False
12 parts, the same result: True {'north': 90000, 'south': 90000, 'west': 90000}
locks taken: 60000 against 0
  2 cores: 1.8 times quicker, with 1 % fixed 2.0
  8 cores: 4.7 times quicker, with 1 % fixed 7.5
100 cores: 9.2 times quicker, with 1 % fixed 50.3
` },
  codes: [{ title: 'PYTHON', name: "one_generator.py", py: "3.15", local: "starts threads", src: `import threading

@threading.synchronized_iterator                # a lock around each next()
def blocks(n):
    for i in range(n):
        yield i

source, got, guard = blocks(2_000), [], threading.Lock()

def work():
    mine = [block for block in source]          # local list, no lock needed
    with guard:
        got.append(mine)

threads = [threading.Thread(target=work) for _ in range(4)]
for t in threads:
    t.start()
for t in threads:
    t.join()
everything = sorted(x for part in got for x in part)
print(len(everything), everything == list(range(2_000)))

left, right = threading.concurrent_tee(iter("rain"), 2)      # each one gets everything
result = {}
readers = [threading.Thread(target=lambda n=n, it=it: result.update({n: "".join(it)}))
           for n, it in (("left", left), ("right", right))]
for t in readers:
    t.start()
for t in readers:
    t.join()
print(sorted(result.items()))

plain = (i for i in range(3))
print(list(threading.serialize_iterator(plain)))`, out: `2000 True
[('left', 'rain'), ('right', 'rain')]
[0, 1, 2]
` }],
  quiz: [["What is true about the GIL in Python 3.15?",["It has been removed","There is a separate, supported build without it; the normal build has it","It is switched off with `-X gil=0` in every build"],1,"In the normal build `-X gil=0` ends with an error. The free-threaded build is an option of its own."],["In python3.14t four threads are slower than one. What is the most likely reason?",["Threads need more cores than there are","All work on one shared object or behind one lock","The build does not support threads"],1,"They queue, and the data travels between the caches. Give each thread its own part."],["You import a C extension that is not marked as ready. What happens in the free-threaded build?",["ImportError","The GIL is switched on again, with a warning","The extension runs in its own process"],1,"The whole process then runs with the GIL. `sys._is_gil_enabled()` shows it."]],
  cheat: ["`python3.14t`: own build, officially supported since 3.14 (PEP 779), not the default.","Can it? `sysconfig.get_config_var(\"Py_GIL_DISABLED\")` · Is it off? `sys._is_gil_enabled()`.","`-X gil=1` / `PYTHON_GIL=1` for comparison; an extension that is not ready switches the GIL on.","Price: about 1–8 % with one thread, more memory.","list, dict, set stay intact; `n += 1` and check-then-act need a lock.","Quick: divide, count locally, put together once. Slow: everybody at one lock or one object.","3.15: `threading.serialize_iterator`, `@threading.synchronized_iterator`, `threading.concurrent_tee`; `abi3t` for extensions.","Waiting → threads or asyncio in any build. Tables → NumPy, Polars first."],
}),
/* == end free-threading == */
};
