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
};
