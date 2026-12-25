export default {
/* == locks-conditions == */
'locks-conditions': [
  ["m", "Thread A holds a `threading.Lock`. Thread B calls `release()` on it. What happens?", ["RuntimeError, B is not the owner","Nothing, the call is ignored","The lock is free, although A is still in its block","B waits until A releases it"], 2, "A Lock has no owner. An RLock would raise a RuntimeError here. With `with` such mistakes hardly occur."],
  ["m", "Why is `with lock:` better than `acquire()` and `release()`?", ["The lock is also released after an exception or a `return`","It is taken in the order of arrival","It has a timeout","The same thread may enter twice"], 0, "A forgotten release after an error leaves the lock taken for ever, and the hang appears much later."],
  ["m", "`lock.acquire(timeout=2)` could not get the lock. What do you see?", ["A TimeoutError","The return value False","The lock is taken from the other thread","None"], 1, "If you do not check the value, you go on without protection."],
  ["m", "A method that holds `self._lock` (a Lock) calls another method that also does `with self._lock:`. What happens?", ["The inner `with` is skipped","RuntimeError","It works, since it is the same thread","The thread waits for itself for ever"], 3, "A Lock does not know who holds it. Use private methods without a lock, or an RLock."],
  ["m", "What does an RLock have that a Lock has not?", ["A timeout","Fair order of waiting threads","An owner and a counter","Protection between processes"], 2, "The same thread may take it again. Others get in when the count is back at zero."],
  ["m", "What does `cond.wait()` do?", ["It releases the lock, sleeps until a signal comes, and takes the lock again","It sleeps while holding the lock","It releases the lock and returns without it","It asks the state every few milliseconds"], 0, "Releasing and going to sleep are one step. So no signal can be lost between the two."],
  ["m", "Why must the state be tested again after `wait()` returns?", ["`wait()` sometimes returns without the lock","Python deletes the state after a signal","`notify()` sets the state back","Another thread may have changed it before this one got the lock back"], 3, "The signal is only a hint that something has changed. `wait_for` contains the loop."],
  ["m", "A producer calls `notify()` while nobody is waiting. What happens to the signal?", ["It is stored for the next `wait()`","It is lost, and that is fine if the consumer tests the state before waiting","RuntimeError","It wakes the producer"], 1, "The consumer looks at the state first, finds the element and does not wait at all."],
  ["m", "Producers and consumers share one Condition, and each uses `notify()`. What can go wrong?", ["Two threads enter at the same time","The elements get mixed up","The signal reaches a thread that cannot use it, and the right one sleeps on","`notify()` raises an error when both kinds wait"], 2, "Use two Conditions on one lock, or `notify_all()`."],
  ["m", "How do you make two Conditions that belong to the same data?", ["`Condition(name=\"empty\")` and `Condition(name=\"full\")`","Create one Lock and pass it to both: `Condition(lock)`","A Condition can have two waiting rooms with `wait(1)` and `wait(2)`","That is impossible"], 1, "Both protect the same state, so they must use the same lock. Only the waiting rooms are separate."],
  ["m", "What is right about `Semaphore(5)`?", ["Up to five threads are inside together, so shared data still needs a lock","It protects a list from five threads","It lets threads through in groups of five","Only the thread that acquired it may release it"], 0, "It counts free places and nothing more."],
  ["m", "Which advantage does BoundedSemaphore have over Semaphore?", ["It is quicker","It limits the waiting time","It is fair","It raises a ValueError if it is released more often than it was acquired"], 3, "With the ordinary one the counter grows, and suddenly more threads get in than intended."],
  ["m", "How does an Event differ from a Condition signal?", ["An Event wakes only one thread","An Event needs a lock around `set()`","The Event stays set, so whoever comes later passes at once","An Event can be used only once"], 2, "`notify` reaches only those who are waiting now. The flag of an Event remains until `clear()`."],
  ["m", "A background thread runs `while True: work(); time.sleep(60)`. How do you make it end quickly?", ["`thread.stop()`","`while not stop.wait(60): work()` with an Event","`thread.join(0)`","`del thread`"], 1, "`wait` returns True as soon as somebody calls `stop.set()`. There is no method to end a thread from outside."],
  ["m", "Three threads wait at `Barrier(4)`, the fourth has died. What helps?", ["`notify_all()`","The barrier notices it","`release()`","A timeout for the barrier: the waiting threads get a BrokenBarrierError"], 3, "A barrier knows only a number. Without a timeout the three wait for ever."],
  ["m", "Which primitive fits “at most ten downloads at the same time, out of 200 threads”?", ["Barrier(10)","Event","BoundedSemaphore(10)","RLock"], 2, "It is about free places. A pool with ten threads would do it as well, and with fewer threads."],
  ["m", "Do the objects of `threading` work between processes?", ["No, `multiprocessing` has its own classes with the same names","Yes, on Linux","Yes, if they are passed as an argument","Only Lock"], 0, "Each process has its own memory, so it would have its own lock. A Lock cannot even be pickled."],
  ["m", "What happens when a coroutine calls `lock.acquire()` of a `threading.Lock` that is taken?", ["The task is suspended, others go on","The whole event loop stands still","RuntimeError","The lock is skipped"], 1, "The call blocks the thread in which the loop runs. If the holder is a task on the same loop, it never ends. Use `asyncio.Lock`."],
  ["m", "Which block is the right one to hold a lock for?", ["Ask the server, then store the answer","Write a report and send it","The whole method, to be safe","Put the finished value into the dict"], 3, "Prepare first without the lock, then take it for the short change. Whoever waits for the network inside makes everybody wait."],
  ["m", "Which four steps do `put` and `get` of a bounded buffer have in common?", ["Signal, wait, lock, change","Lock, signal, change, wait","Lock, wait in a loop, change, signal","Wait, lock, signal, change"], 2, "The state may only be tested with the lock held, and the signal follows the change."],
  ["o", `import threading
lock = threading.Lock()
lock.acquire()
print(lock.acquire(blocking=False), lock.locked())`, ["True True","False False","RuntimeError: cannot acquire twice","False True"], 3, "The second attempt does not wait and gets False. The lock stays taken."],
  ["o", `import threading
lock = threading.Lock()
try:
    with lock:
        raise ValueError("burnt")
except ValueError as e:
    print(e, lock.locked())`, ["burnt False","burnt True","False","RuntimeError: release unlocked lock"], 0, "`with` releases the lock on the way out, whatever happens inside."],
  ["o", `import threading
lock = threading.Lock()
try:
    lock.release()
except RuntimeError as e:
    print(e)`, ["cannot release un-acquired lock","release unlocked lock","lock is not owned","nothing is printed"], 1, "That is what happens if you write `acquire(timeout=…)` inside the `try` and the lock was not available."],
  ["o", `import threading
r = threading.RLock()
r.acquire(); r.acquire(); r.release()
print(r.acquire(blocking=False))`, ["False","RuntimeError: cannot release un-acquired lock","True","None"], 2, "The same thread may take an RLock again and again."],
  ["o", `import threading
s = threading.Semaphore(2)
got = [s.acquire(blocking=False) for _ in range(3)]
s.release()
print(got, s.acquire(blocking=False))`, ["[True, True, True] True","[True, True, False] False","[True, False, False] True","[True, True, False] True"], 3, "Two places, the third thread is refused. After a release there is one place again."],
  ["o", `import threading
s, b = threading.Semaphore(1), threading.BoundedSemaphore(1)
s.release()
print(s.acquire(blocking=False), s.acquire(blocking=False), end=" ")
try:
    b.release()
except ValueError as e:
    print("ValueError")`, ["True True ValueError","True False ValueError","True True","ValueError"], 0, "The ordinary semaphore now lets in two. The bounded one notices the mistake."],
  ["o", `import threading
c = threading.Condition()
try:
    c.notify()
except RuntimeError as e:
    print(e)`, ["nothing is printed","cannot notify on un-acquired lock","release unlocked lock","no thread is waiting"], 1, "`wait` and `notify` need the lock, otherwise the state could change between the test and the waiting."],
  ["o", `import threading
stop = threading.Event()
print(stop.wait(0.01), end=" ")
stop.set()
print(stop.wait(10), stop.is_set())`, ["None True True","False False True","False True True","True True True"], 2, "Time runs out: False. When the flag is set, `wait` returns True at once, without the ten seconds."],
  ["o", `import threading
c, items, got = threading.Condition(), [], []
def take():
    with c:
        c.wait_for(lambda: items)
        got.append(items.pop())
ts = [threading.Thread(target=take) for _ in range(3)]
for t in ts: t.start()
with c:
    items.extend([1, 2, 3])
    c.notify_all()
for t in ts: t.join()
print(sorted(got), items)`, ["[1, 1, 1] []","[1, 2, 3] []","[1] [2, 3]","IndexError: pop from empty list"], 1, "All three wake up, but one after the other has the lock. Whoever comes late finds the state already true and does not wait.", {"local":"starts threads"}],
  ["o", `import threading
b, order = threading.Barrier(3), []
def cook():
    order.append(b.wait())
ts = [threading.Thread(target=cook) for _ in range(3)]
for t in ts: t.start()
for t in ts: t.join()
print(sorted(order), b.broken)`, ["[3, 3, 3] False","[True, True, True] False","[0, 0, 0] True","[0, 1, 2] False"], 3, "Each thread gets another number, so one of them can do something for all.", {"local":"starts threads"}],
  ["o", `import threading
b = threading.Barrier(2)
def alone():
    try:
        b.wait(timeout=0.05)
    except threading.BrokenBarrierError:
        print("broken", b.broken)
t = threading.Thread(target=alone)
t.start(); t.join()`, ["broken True","broken False","TimeoutError","nothing, it waits for ever"], 0, "When the time is up, the barrier is broken for everybody until `reset()`.", {"local":"starts threads"}],
  ["o", `import threading
lock = threading.Lock()
lock.acquire()
t = threading.Thread(target=lock.release)
t.start(); t.join()
print(lock.locked())`, ["True","RuntimeError: cannot release un-acquired lock","False","the program hangs"], 2, "Any thread may release a Lock. With an RLock the thread would get a RuntimeError.", {"local":"starts threads"}],
  ["t", "Write down a bounded buffer in words. Which mistakes do you watch for?", "One lock, a deque, two Conditions on the same lock: not_full and not_empty. `put` takes the lock, waits in a `while` as long as it is full, appends and notifies not_empty. `get` is the mirror image. The mistakes: `if` instead of `while`, so that a woken thread finds the buffer empty again; one Condition with `notify()`, so that the signal reaches the wrong side; `notify` without the lock, which is a RuntimeError; and cooking the plate while holding the lock. In real code I take `queue.Queue(maxsize=n)`."],
  ["t", "Why does `Condition.wait()` need the lock, and what would go wrong without it?", "The waiting thread first tests the state and then goes to sleep. If somebody could change the state between the two, his signal would come before the sleep and be lost, and the thread would wait although there is something to do. So the test happens with the lock held, and `wait()` releases the lock and enters the waiting room in one step. The other side changes the state and calls `notify` while holding the same lock. So the order is always clear."],
  ["t", "When do you use an RLock, and why do some people avoid it?", "I use it when a method that holds the lock has to call another public method of the same object, or in callbacks where I do not know whether the lock is already held. An RLock knows its owner and counts. The objection: with nested locks the inner method may see a state that the outer one has only half changed, and nobody notices. Clearer is a split into public methods that take the lock and private ones that expect it. Then every critical section has one visible beginning and end."],
  ["t", "Semaphore, Lock and thread pool: how do you limit calls to a slow service to five at a time?", "If all calls go through one place, a `ThreadPoolExecutor(max_workers=5)` is the simplest way: five threads, a queue in front, results as futures. If many threads exist already and only one of their steps calls the service, a `BoundedSemaphore(5)` around this step is right. A Lock would let only one in. The semaphore protects no data, so a shared cache still needs its own lock. And I give the acquire a timeout, otherwise a slow service holds up all threads of my server."],
  ["t", "How do you stop a background thread cleanly?", "Python cannot kill a thread from outside. So the thread has to ask regularly whether it should end. I give it an Event and write `while not stop.wait(interval):` instead of `sleep`, so it reacts at once. On shutdown I call `stop.set()` and then `join(timeout)`. If it blocks on a queue, I send a sentinel or use `Queue.shutdown()` from 3.13. On the network I set timeouts. A daemon thread is only a last resort, because it is cut off in the middle of its work when the program ends."],
  ["t", "What is the difference between `notify()` and `notify_all()`, and which do you choose?", "`notify()` wakes one waiting thread, `notify_all()` all of them. One is enough if every waiting thread waits for the same state and one change can serve exactly one of them. If different reasons are mixed in one Condition, or if a change can help several, `notify()` may lose the signal to the wrong thread, and the program hangs. `notify_all()` is always correct as long as the state is tested in a loop, but with hundreds of threads most of them wake up in vain. My choice: separate Conditions with `notify()`, and in doubt `notify_all()`."],
  ["t", "Are Python’s locks fair?", "No. When a lock is released, one of the waiting threads is woken, but a thread that is just running may take the lock before it. The documentation says that it is not defined which waiting thread goes on. In practice a thread that releases a lock and takes it again at once can keep the others waiting for a long time. If the order matters, I use a `queue.Queue`, which hands out the work in the order of arrival, or I make the blocks shorter so that there is hardly a line at all."],
  ["t", "When is an Event the wrong choice?", "When the state behind it changes again and again. Whoever calls `set()` and shortly after `clear()` cannot be sure that all waiting threads have seen it. And with several consumers all of them wake up for one element. An Event is good for things that happen once and stay true: the configuration has been loaded, the program is to end. For “there is something in the list”, a Condition is right, because the test and the taking happen under the same lock, or better still a queue."],
  ["t", "A thread holds a lock and calls a function that a user of your library has passed in. Why is this dangerous?", "I do not know what this function does. It may be slow, then all others wait. It may call my library again and ask for the same lock; with a Lock this hangs at once, with an RLock it sees my object in a half-changed state. Or it takes a second lock that another thread holds while waiting for mine, and that is a deadlock. So I copy what I need under the lock, release it, and call the function afterwards. The price is that the state may have changed by then, and I document that."],
  ["t", "What does an uncontended lock cost, and what makes locks slow?", "Taking and releasing a free lock costs far less than a microsecond, mostly the overhead of the `with` statement and nothing you notice beside a dict access or two. It gets slow through waiting: many threads want the same lock, and each holds it for long. Then they work one after the other, and more threads bring nothing. The remedy is not to leave the lock out but to shorten the block, to keep input and output outside, to split the data over several locks, or to avoid sharing altogether."],
  ["c", "A bounded buffer", "Write `class Buffer` with `Buffer(size)`, `put(item)`, `get()` and `__len__`. `put` waits while `size` elements are inside, `get` waits while it is empty; the order is kept. Do not use the module `queue`, and do not burn processor time while waiting.", `class Buffer:
    def __init__(self, size):
        self.size, self.items = size, []
    def put(self, item):
        self.items.append(item)
    def get(self):
        return self.items.pop(0)
    def __len__(self):
        return len(self.items)`, `import threading, time
b = Buffer(2)
b.put(1); b.put(2)
done = []
t = threading.Thread(target=lambda: (b.put(3), done.append(1)), daemon=True)
t.start(); t.join(0.1)
assert not done and len(b) == 2, "put must wait while it is full"
assert b.get() == 1
t.join(2)
assert done and [b.get(), b.get()] == [2, 3]
got = []
t = threading.Thread(target=lambda: got.append(b.get()), daemon=True)
before = time.process_time()
t.start(); t.join(0.3)
assert not got, "get must wait while it is empty"
assert time.process_time() - before < 0.2, "waiting must not burn time"
b.put("x"); t.join(2)
assert got == ["x"]
small, out, N = Buffer(1), [], 300
ps = [threading.Thread(target=lambda: [small.put(i) for i in range(N)], daemon=True) for _ in range(3)]
cs = [threading.Thread(target=lambda: [out.append(small.get()) for _ in range(N)], daemon=True) for _ in range(3)]
for t in ps + cs: t.start()
for t in ps + cs: t.join(15)
assert not any(t.is_alive() for t in ps + cs), "it hangs: did the signal reach the wrong side?"
assert sorted(out) == sorted(list(range(N)) * 3)`, `import threading
from collections import deque

class Buffer:
    def __init__(self, size):
        self._size, self._items = size, deque()
        lock = threading.Lock()
        self._not_empty = threading.Condition(lock)
        self._not_full = threading.Condition(lock)
    def put(self, item):
        with self._not_full:
            self._not_full.wait_for(lambda: len(self._items) < self._size)
            self._items.append(item)
            self._not_empty.notify()
    def get(self):
        with self._not_empty:
            self._not_empty.wait_for(lambda: self._items)
            item = self._items.popleft()
            self._not_full.notify()
            return item
    def __len__(self):
        with self._not_full:
            return len(self._items)`, {"local":"starts threads"}],
  ["c", "Many readers, one writer", "Write `class RWLock` with two context managers: `with rw.read():` lets any number of readers in together, `with rw.write():` lets in one writer, alone. A writer that is waiting goes first: new readers wait until it has finished.", `import threading
from contextlib import contextmanager

class RWLock:
    def __init__(self):
        self.lock = threading.Lock()
    @contextmanager
    def read(self):
        with self.lock:
            yield
    write = read`, `import threading, time
rw, log = RWLock(), []
together = threading.Barrier(2, timeout=2)
def reader():
    with rw.read():
        try:
            together.wait(); log.append("ok")
        except threading.BrokenBarrierError:
            log.append("alone")
ts = [threading.Thread(target=reader) for _ in range(2)]
for t in ts: t.start()
for t in ts: t.join()
assert log == ["ok", "ok"], "readers must get in together"
log.clear()
inside, leave = threading.Event(), threading.Event()
def slow_reader():
    with rw.read():
        inside.set(); leave.wait(5); log.append("r1")
def writer():
    with rw.write():
        log.append("w"); time.sleep(0.05); log.append("w end")
def late_reader():
    with rw.read(): log.append("r2")
a, b, c = (threading.Thread(target=f) for f in (slow_reader, writer, late_reader))
a.start(); inside.wait(2)
b.start(); time.sleep(0.1)
c.start(); time.sleep(0.1)
assert log == [], "the writer waits for the reader, the late reader for the writer"
leave.set()
for t in (a, b, c): t.join(5)
assert log == ["r1", "w", "w end", "r2"], log
try:
    with rw.write(): raise KeyError
except KeyError: pass
with rw.read(): log.append("free")
assert log[-1] == "free", "after an error the lock must be free"`, `import threading
from contextlib import contextmanager

class RWLock:
    def __init__(self):
        self._c = threading.Condition()
        self._readers, self._writing, self._waiting = 0, False, 0
    @contextmanager
    def read(self):
        with self._c:
            self._c.wait_for(lambda: not self._writing and not self._waiting)
            self._readers += 1
        try:
            yield
        finally:
            with self._c:
                self._readers -= 1
                self._c.notify_all()
    @contextmanager
    def write(self):
        with self._c:
            self._waiting += 1
            try:
                self._c.wait_for(lambda: not self._writing and not self._readers)
            finally:
                self._waiting -= 1
            self._writing = True
        try:
            yield
        finally:
            with self._c:
                self._writing = False
                self._c.notify_all()`, {"local":"starts threads"}],
  ["c", "Wait for a countdown", "Write `class Latch` with `Latch(n)`, `done()` and `wait(timeout=None)`. `done()` counts down by one, and at zero all waiting threads go on. `wait` returns True when zero has been reached and False when time runs out first. Once at zero it stays open; a `done()` too many raises ValueError.", `class Latch:
    def __init__(self, n):
        self.n = n
    def done(self):
        self.n -= 1
    def wait(self, timeout=None):
        return self.n == 0`, `import threading, time
l, out = Latch(3), []
ts = [threading.Thread(target=lambda: out.append(l.wait(5))) for _ in range(4)]
for t in ts: t.start()
assert l.wait(0.05) is False
l.done(); l.done(); time.sleep(0.05)
assert out == [], "nobody may pass before zero"
l.done()
for t in ts: t.join(5)
assert out == [True] * 4, out
assert l.wait() is True, "it stays open"
try:
    l.done()
except ValueError:
    pass
else:
    raise AssertionError("ValueError expected")
assert Latch(0).wait(0.01) is True
big = Latch(400)
ts = [threading.Thread(target=lambda: [big.done() for _ in range(100)]) for _ in range(4)]
for t in ts: t.start()
assert big.wait(5) is True
for t in ts: t.join()`, `import threading

class Latch:
    def __init__(self, n):
        self._n, self._c = n, threading.Condition()
    def done(self):
        with self._c:
            if self._n == 0:
                raise ValueError("already at zero")
            self._n -= 1
            if self._n == 0:
                self._c.notify_all()
    def wait(self, timeout=None):
        with self._c:
            return self._c.wait_for(lambda: self._n == 0, timeout)`, {"local":"starts threads"}],
],
/* == end locks-conditions == */
/* == deadlocks == */
'deadlocks': [
  ["m", "What is a deadlock?", ["Two threads write the same value at the same time","Several threads wait in a circle, each for something that another one holds","A thread that calculates in an endless loop","A lock that nobody uses"], 1, "Nobody in the circle can go on, so nobody gives anything back."],
  ["m", "Which of these is not one of the four conditions of a deadlock?", ["A thing can be used by one thread only","A thread keeps what it has while waiting for more","The waiting forms a circle","The threads have different priorities"], 3, "The fourth one is: nobody can take the thing away from its holder."],
  ["m", "Transfers take first the lock of the sender, then that of the receiver. When does it hang?", ["When two transfers in opposite directions each hold their first lock","When two people send money to the same account","When three accounts are involved","When the amount is larger than the balance"], 0, "Anna to Ben holds A and wants B, Ben to Anna holds B and wants A."],
  ["m", "Which cure makes the circle impossible?", ["More threads","Shorter critical sections","All threads take the locks in the same fixed order","RLock instead of Lock"], 2, "Shorter sections only make it rarer. An RLock helps only one thread against itself."],
  ["m", "You sort two accounts by number before locking. Which case do you still have to handle?", ["Two accounts with the same balance","Sender and receiver are the same account","An account without a customer","Negative amounts"], 1, "The thread would take the same Lock twice and wait for itself."],
  ["m", "Which key is a bad choice for the order of locks?", ["The primary key from the database","A number given out by a counter","`id(obj)` inside one process","A customer name that can be edited"], 3, "If the key changes between two threads, they have different orders. It also has to be unique."],
  ["m", "What do you do when `second.acquire(timeout=0.5)` returns False?", ["Work on without the second lock","Try again at once and keep the first lock","Release the first lock, wait a random time, try again a limited number of times","Release the second lock"], 2, "Keeping the first one leaves the circle closed. The random pause prevents both from colliding again and again."],
  ["m", "What is a livelock?", ["A deadlock with only one thread","Threads are busy making way for each other, but nobody gets on","A lock without a timeout","A thread that never gets the lock because others are quicker"], 1, "The processor is under load, in contrast to a deadlock. The last answer describes starvation."],
  ["m", "A job in a pool calls `pool.submit(part).result()` on the same pool. What is the danger?", ["The result is lost","The exception of `part` is hidden","`submit` raises a RuntimeError","If all threads do this, nobody is left to do the inner jobs"], 3, "The pool waits for itself. Collect results outside, or take a second pool."],
  ["m", "A program hangs, although it uses no lock. Which line is a suspect?", ["`time.monotonic()`","`d.setdefault(k, [])`","`proc.wait()` after `Popen(cmd, stdout=PIPE)` with much output","`threading.Thread(target=f)`"], 2, "The pipe is full, the child waits for a reader. `communicate()` or `run(capture_output=True)` reads while waiting."],
  ["m", "Why is `fork` dangerous when other threads are running?", ["The child has a copy of all locks, but not of the threads that would release them","The child has more threads than the parent","The parent loses its locks","The child starts with an empty memory"], 0, "A lock that was held at the moment of the fork stays locked in the child. Since 3.14 Linux starts processes with forkserver by default."],
  ["m", "A service hangs at night. What do you do first?", ["Restart it at once","Write down the stacks of all threads, for example with `py-spy dump`","Double the number of workers","Raise the switch interval"], 1, "It takes seconds, and after the restart the proof is gone."],
  ["m", "In a dump you find 30 threads. Which ones tell you about the deadlock?", ["Those in `accept()` or `queue.get()`","The daemon threads","The thread with the longest stack","Those that stand at a `with lock` or in `acquire`"], 3, "Workers in `get()` simply have nothing to do. For the others you ask: what do they want, and what do they hold?"],
  ["m", "Why does `python -m pdb -p PID` often not help with a deadlock?", ["pdb cannot show threads","It works only on Linux","The debugger gets in only when the main thread reaches a safe place in Python code","It releases all locks"], 2, "A main thread that sleeps in `acquire()` never gets there. py-spy and faulthandler do not need its help."],
  ["m", "What does `faulthandler.dump_traceback_later(60)` do?", ["It writes the stacks of all threads if the alarm is not cancelled within 60 seconds","It ends the program after 60 seconds","It writes the stacks every time a lock is held for 60 seconds","It stops the garbage collector"], 0, "It works even if the program hangs in C code. With `repeat=True` it writes again and again."],
  ["m", "No load on the processor, and two dumps with ten seconds between them are the same. What fits best?", ["Livelock","Deadlock, or everybody waits for something outside","An endless loop","Too many garbage collections"], 1, "With a livelock or a loop there would be load, and the stacks would change."],
  ["m", "Which rule for code inside `with self._lock:` prevents most deadlocks?", ["Use at most three variables","Always log at the beginning","Never use `return`","Call nothing foreign: no callback, no network, no object with a lock of its own"], 3, "You do not know which locks are taken there. Copy the data, leave the block, then call."],
  ["m", "Two tasks in asyncio each hold an `asyncio.Lock` and want that of the other. What happens?", ["Nothing, there is only one thread","The event loop finds it and raises an error","Both wait for ever, while other tasks go on","The whole loop stands still"], 2, "The circle has nothing to do with threads. `asyncio.timeout()` around it gets a task out."],
  ["m", "What does Postgres do when two transactions are in a deadlock?", ["It notices the circle after a short time and ends one of them with an error","It lets both wait for ever","It repeats both by itself","It lets both through"], 0, "The program must be ready to repeat the transaction. A lock in Python has no such detection."],
  ["m", "Which test proves that a transfer cannot hang any more?", ["One transfer, repeated 1,000 times","Two opposite transfers that meet at a barrier after the first lock, and `join(timeout)` with a look at `is_alive()`","A test with `RLock`","Ten threads that send to the same account"], 1, "The barrier forces the bad case. In the repaired version the two do not meet, so it needs a timeout of its own."],
  ["o", `import threading
a, b = threading.Lock(), threading.Lock()
a.acquire(); b.acquire()
# thread 1 holds a, thread 2 holds b, both try the other one
print(b.acquire(timeout=0.01), a.acquire(timeout=0.01))`, ["True True","True False","False False","it waits for ever"], 2, "Neither gets its second lock. Without the timeout this would be the end."],
  ["o", `accounts = [("Ben", 7), ("Anna", 3)]
def order(x, y):
    return [n for n, _ in sorted((x, y), key=lambda k: k[1])]
print(order(*accounts), order(*reversed(accounts)))`, ["['Anna', 'Ben'] ['Anna', 'Ben']","['Ben', 'Anna'] ['Anna', 'Ben']","['Ben', 'Anna'] ['Ben', 'Anna']","['Anna', 'Ben'] ['Ben', 'Anna']"], 0, "Sorted by number, the order does not depend on the direction of the transfer."],
  ["o", `waits = {"t1": "t2", "t2": "t3", "t3": "t1", "t4": "t1"}
def circle(start):
    seen, t = [], start
    while t in waits and t not in seen:
        seen.append(t)
        t = waits[t]
    return t == start
print([t for t in waits if circle(t)])`, ["['t1', 't2', 't3', 't4']","['t4']","[]","['t1', 't2', 't3']"], 3, "t4 waits as well and will never go on, but it is not part of the circle. If you break the circle, it is free too."],
  ["o", `import threading
try:
    threading.current_thread().join()
except RuntimeError as e:
    print(e)`, ["nothing, it waits for ever","cannot join current thread","cannot join thread before it is started","deadlock detected"], 1, "Waiting for one’s own end would be a deadlock. In this case Python notices it."],
  ["o", `import threading
lock = threading.Lock()
def outer():
    with lock:
        return inner()
def inner():
    if not lock.acquire(timeout=0.01):
        return "taken"
    lock.release()
    return "free"
print(inner(), outer(), inner())`, ["free free free","free taken taken","free taken free","taken taken taken"], 2, "Inside `outer` the thread meets its own lock. After the block it is free again."],
  ["o", `import threading
lock = threading.RLock()
def outer():
    with lock:
        return inner()
def inner():
    if not lock.acquire(timeout=0.01):
        return "taken"
    lock.release()
    return "free"
print(inner(), outer(), inner())`, ["free free free","free taken free","RuntimeError: cannot release un-acquired lock","free taken taken"], 0, "An RLock lets its owner in again. This solves the self-made deadlock, but not the one between two threads."],
  ["o", `import threading
a, b = threading.Lock(), threading.Lock()
meet = threading.Barrier(2)
def move(x, y):
    with x:
        meet.wait()
        with y:
            pass
ts = [threading.Thread(target=move, args=p, daemon=True) for p in ((a, b), (b, a))]
for t in ts: t.start()
for t in ts: t.join(0.2)
print([t.is_alive() for t in ts])`, ["[False, False]","[True, False]","RuntimeError: deadlock detected","[True, True]"], 3, "Each holds one lock and wants the other. Python does not notice it; the threads simply live on.", {"local":"starts threads"}],
  ["o", `from concurrent.futures import ThreadPoolExecutor
pool = ThreadPoolExecutor(2)
def job():
    f = pool.submit(int, "5")
    try:
        return f.result(timeout=0.5)
    except TimeoutError:
        return "hangs"
print(pool.submit(job).result())
pool.shutdown()`, ["hangs","5","TimeoutError","None"], 1, "One job in a pool with two threads: the second thread does the inner work. With two such jobs at the same time it would hang.", {"local":"starts threads"}],
  ["o", `import threading
lock, log = threading.Lock(), []
def work():
    with lock:
        log.append("work")
t = threading.Thread(target=work, daemon=True)
with lock:
    t.start()
    t.join(timeout=0.1)
    log.append(t.is_alive())
t.join()
print(log)`, ["['work', False]","['work', True]","[True, 'work']","[False, 'work']"], 2, "The main thread waits for the thread and holds what the thread needs. Without the timeout it would wait for ever.", {"local":"starts threads"}],
  ["o", `import threading
a, b, log = threading.Lock(), threading.Lock(), []
def move(name, x, y):
    first, second = sorted((x, y), key=id)
    with first, second:
        log.append(name)
ts = [threading.Thread(target=move, args=p) for p in (("ab", a, b), ("ba", b, a)) * 50]
for t in ts: t.start()
for t in ts: t.join()
print(len(log), a.locked(), b.locked())`, ["100 False False","a different number each time","100 True True","it hangs sometimes"], 0, "With one order for everybody no circle can arise. `id` is good enough as long as the objects live.", {"local":"starts threads"}],
  ["o", `def hold(name, forks):
    left, right = forks
    return name, min(left, right), max(left, right)
table = [hold(i, (i, (i + 1) % 5)) for i in range(5)]
print(table[0], table[4])`, ["(0, 0, 1) (4, 4, 0)","(0, 0, 1) (4, 0, 4)","(0, 1, 0) (4, 4, 0)","(0, 0, 1) (4, 4, 5)"], 1, "With numbered forks the last philosopher begins with fork 0, not with 4. This breaks the circle."],
  ["o", `import faulthandler, tempfile
def hangs():
    with tempfile.TemporaryFile("w+") as f:
        faulthandler.dump_traceback(f)
        f.seek(0)
        return " in hangs" in f.read()
print(hangs())`, ["False","None","RuntimeError: no crash","True"], 3, "faulthandler needs no crash. It writes the stacks to any real file, here of the thread that called it."],
  ["t", "Explain a deadlock with an example and name your preferred cure.", "Two transfers in opposite directions: the first holds the lock of account A and wants B, the second holds B and wants A. Both wait in a circle for ever. My first choice is a fixed order: both sort the accounts by number and take the smaller one first. Then one of them waits with empty hands, and a circle cannot arise. I also check that both accounts differ, since otherwise the thread would lock itself out. Timeouts are only my second choice, because they treat the symptom."],
  ["t", "Name the four conditions of a deadlock and a cure for each.", "Exclusive use: avoid the shared thing, or use data that does not change. Hold and wait: take everything you need in one step, or hold only one lock at a time. Nobody can take it away: use timeouts and give back what you have, as databases do when they end a transaction. Circular waiting: a fixed order for all locks. It is enough to break one of them. In practice the fixed order and “never two locks” are the usual answers."],
  ["t", "A service does not answer any more, the processor is idle. What do you do, step by step?", "First I save the state: `py-spy dump --pid` twice, ten seconds apart, and the length of the queues. Then I take one instance out of the load balancer and restart the others, so that users can go on. In the dumps I ignore workers in `get()` and look for threads at a `with lock`, in `result()`, `join()` or in a socket. For each I note what it waits for and, from the source, what it holds. A circle means deadlock; all in `recv` means a missing timeout. Then I write a test with a barrier and repair it."],
  ["t", "Why can a thread pool hang although nobody uses a lock?", "Because the threads themselves are the scarce thing. If a job submits another one to the same pool and waits for its result, it holds a thread and wants a second one. When all threads do this at the same moment, the inner jobs stand in the queue and nobody can take them. In a test with one job nothing happens. The cure: a job never waits for the pool it runs in. The outer code collects the results, or the inner jobs get a pool of their own."],
  ["t", "What speaks for and against timeouts on locks?", "For: the program does not hang for ever, and the log line “could not get lock X after 5 seconds” leads straight to the place. Against: it does not remove the cause. Users wait, the operation fails or has to be repeated, and without a random pause two threads may collide again and again, which is a livelock. If I forget to look at the return value, I even work without protection. So I use timeouts as a safety net and for foreign locks, and order as the real solution."],
  ["t", "How does a deadlock differ from livelock and starvation, and how do you see it from outside?", "In a deadlock all waiting threads sleep: no load, no progress, the same stacks in every dump. In a livelock they run and make way for each other: load, no progress, changing stacks. Starvation: the system gets on, but one thread never has its turn, for example a writer who always finds new readers inside. So I look at the load and at a number that shows progress, then I compare two dumps. For starvation I need the waiting time per kind of job, since the average looks good."],
  ["t", "Why is it dangerous to call callbacks while holding a lock?", "The callback is code that I do not know. It may take a second lock while another thread holds that one and waits for mine, and there is the circle. It may call my own object again, and with a Lock this hangs at once. It may be slow, and then everybody waits. So I copy the list of callbacks and the data under the lock, leave the block, and call them afterwards. The callback then sees a state that may be a little old, and that belongs into the documentation."],
  ["t", "Can asyncio programs have deadlocks? They have only one thread.", "Yes. The circle consists of tasks, not of threads. Two tasks with two `asyncio.Lock` in opposite order wait for each other for ever, and so does a task that awaits a queue which only it could fill. The loop itself goes on, other requests are answered, and that makes it harder to notice. `python -m asyncio pstree PID` from 3.14 shows who waits for whom, and marks a circle. The cures are the same: a fixed order, one lock, and `asyncio.timeout` as the emergency exit."],
  ["t", "What does fork have to do with deadlocks?", "`fork` copies the memory with all locks in their present state, but only the calling thread goes on in the child. If another thread held the lock of the logging module at that moment, it is locked in the child, and nobody will ever release it. The first log line in the child hangs. It happens rarely and depends on timing. This is why Python 3.12 began to warn and 3.14 uses forkserver as the default on Linux. A remedy in old code is `get_context(\"spawn\")`, or creating the processes before the threads."],
  ["t", "How do you make sure that your team does not build new deadlocks?", "Few locks, each with a comment which data it protects. A written order if two are needed at the same time, and a helper that takes several locks in this order, so that nobody writes nested `with` by hand. In reviews we ask at each `with lock` which foreign code is called inside. Every wait gets a timeout or a reason why not. Tests run with `faulthandler_timeout`, so that a hang in the CI shows its stacks instead of just being cancelled after an hour."],
  ["c", "Take several locks at once", "Write a context manager `locked(*objects)`: each object has the attributes `number` (unique) and `lock` (a Lock). It takes all locks in one fixed order, takes an object that is given twice only once, and releases everything at the end, also after an error, and also when taking one of the locks fails with an exception.", `from contextlib import contextmanager

@contextmanager
def locked(*objects):
    for o in objects:
        o.lock.acquire()
    yield
    for o in objects:
        o.lock.release()`, `import threading
class Account:
    def __init__(self, n):
        self.number, self.lock, self.money = n, threading.Lock(), 1000
a, b, c = Account(1), Account(2), Account(3)
def same():
    with locked(a, a, b):
        res.append((a.lock.locked(), b.lock.locked()))
res = []
t = threading.Thread(target=same, daemon=True); t.start(); t.join(1)
assert res == [(True, True)], "the same object twice must not hang"
assert not a.lock.locked() and not b.lock.locked()
try:
    with locked(a, b): raise KeyError("x")
except KeyError: pass
assert not a.lock.locked() and not b.lock.locked(), "release after an error"
class Bad:
    def acquire(self, *a, **k): raise OSError("no lock")
    __enter__ = acquire
    def __exit__(self, *a): pass
    def release(self): raise RuntimeError
d = Account(9); d.lock = Bad()
try:
    with locked(d, a): pass
except OSError: pass
assert not a.lock.locked(), "if one lock fails, give back the others"
def move(x, y):
    for _ in range(3000):
        with locked(x, y):
            x.money -= 1; y.money += int("1")
ts = [threading.Thread(target=move, args=p, daemon=True) for p in ((a, b), (b, a), (b, c), (c, a))]
for t in ts: t.start()
for t in ts: t.join(10)
assert not any(t.is_alive() for t in ts), "deadlock"
assert a.money + b.money + c.money == 3000`, `from contextlib import ExitStack, contextmanager

@contextmanager
def locked(*objects):
    unique = {o.number: o for o in objects}
    with ExitStack() as stack:                    # releases what has been taken, in every case
        for number in sorted(unique):
            stack.enter_context(unique[number].lock)
        yield`, {"local":"starts threads"}],
  ["c", "Find the circle", "Write `find_deadlock(holds, wants)`. `holds` maps a lock to the thread that holds it, `wants` maps a thread to the lock it waits for. Return the threads of a circle as a list, beginning with the smallest name and then in the order of waiting (each waits for the next), or None. Threads that only wait for the circle do not belong to it.", `def find_deadlock(holds, wants):
    for t, lock in wants.items():
        if holds.get(lock) == t:
            return [t]
    return None`, `assert find_deadlock({"A": "t1", "B": "t2"}, {"t1": "B", "t2": "A"}) == ["t1", "t2"]
assert find_deadlock({"A": "t1", "B": "t2"}, {"t1": "B"}) is None
assert find_deadlock({}, {"t1": "A"}) is None
assert find_deadlock({"A": "t1"}, {"t1": "A"}) == ["t1"]
holds = {"A": "t3", "B": "t1", "C": "t2", "D": "t9"}
wants = {"t0": "A", "t3": "B", "t1": "C", "t2": "A"}
assert find_deadlock(holds, wants) == ["t1", "t2", "t3"], find_deadlock(holds, wants)
big_h = {i: f"x{i:04}" for i in range(3000)}
big_w = {f"x{i:04}": (i + 1) for i in range(3000)}
assert find_deadlock(big_h, big_w) is None
big_h[3000] = "x0000"
assert len(find_deadlock(big_h, big_w)) == 3000`, `def find_deadlock(holds, wants):
    done = set()
    for start in wants:
        path, t = {}, start                       # dict keeps the order and finds quickly
        while t in wants and t not in path and t not in done:
            path[t] = len(path)
            t = holds.get(wants[t])
        if t in path:
            ring = list(path)[path[t]:]
            i = ring.index(min(ring))
            return ring[i:] + ring[:i]
        done.update(path)
    return None`],
  ["c", "Both or none", "Write `take_all(locks, timeout)`: try to take all locks within `timeout` seconds altogether. Return True if you hold all of them. Otherwise release those already taken and return False. Do not wait while holding a lock longer than necessary: the total time counts, not the time for each one.", `def take_all(locks, timeout):
    return all(l.acquire(timeout=timeout) for l in locks)`, `import threading, time
ls = [threading.Lock() for _ in range(4)]
assert take_all(ls, 0.1) is True and all(l.locked() for l in ls)
for l in ls: l.release()
ls[2].acquire()
t0 = time.monotonic()
assert take_all(ls, 0.1) is False
assert [l.locked() for l in ls] == [False, False, True, False], "give back what you have"
assert 0.08 <= time.monotonic() - t0 < 0.5
ls[2].release()
class Slow:
    def __init__(self): self.l = threading.Lock()
    def acquire(self, blocking=True, timeout=-1):
        time.sleep(min(0.08, max(timeout, 0)) if timeout >= 0 else 0.08)
        return timeout >= 0.08 and self.l.acquire()
    def release(self): self.l.release()
slow = [Slow() for _ in range(5)]
t0 = time.monotonic()
assert take_all(slow, 0.2) is False, "the time counts for all together"
assert time.monotonic() - t0 < 0.35
assert not any(s.l.locked() for s in slow)
threading.Timer(0.05, ls[0].release).start(); ls[0].acquire()
assert take_all(ls, 2) is True
assert take_all([], 0) is True`, `import time

def take_all(locks, timeout):
    end, taken = time.monotonic() + timeout, []
    for lock in locks:
        if not lock.acquire(timeout=max(0, end - time.monotonic())):
            for t in reversed(taken):
                t.release()
            return False
        taken.append(lock)
    return True`, {"local":"starts threads"}],
],
/* == end deadlocks == */
/* == queues-workers == */
'queues-workers': [
  ["m", "What is the advantage of a queue between upload and workers over one thread per upload?", ["The photos are processed in parallel only then","The number of threads, and so of requests at the same time, stays fixed","Threads in a queue do not need the GIL","Each photo is processed twice for safety"], 1, "A fixed crew has a fixed need for memory and connections. The rest waits in line."],
  ["m", "A producer puts a list into the queue and appends to it afterwards. What is the problem?", ["Producer and worker share the same list, so there is a race","The queue raises an error when the worker reads it","The worker sees only the old copy","None, queues are safe for threads"], 0, "A queue passes on the reference, no copy. After `put` the object belongs to the consumer."],
  ["m", "Why is `if not q.empty(): job = q.get()` wrong with several workers?", ["`empty()` is not safe for threads and damages the queue","`get()` needs an argument","`empty()` takes one element out","Another worker may take the last job in between, and then `get()` waits for ever"], 3, "The answer is old at once. Use `get_nowait()` or `get(timeout=…)` and catch `queue.Empty`."],
  ["m", "All jobs are done, but the program does not end. Four normal threads run `while True: q.get()`. Why?", ["The queue still contains a hidden job","`get()` burns processor time","Python waits at the end for all threads that are not daemons","The GIL is not released"], 2, "They sleep in `get()` for ever. They need a message that nothing more will come."],
  ["m", "What is the disadvantage of `daemon=True` for workers?", ["They are cut off in the middle of a job when the program ends","They are slower","They cannot use a queue","They ignore exceptions"], 0, "Half-written files and lost jobs are the result. A daemon is only a last resort."],
  ["m", "Three workers end with sentinels. How many do you put in, and when?", ["One, before the jobs","Three, after the last job","One, after the last job","Three, before the jobs"], 1, "Each worker takes exactly one. Because the order is kept, all jobs come first."],
  ["m", "What happens after `q.shutdown()` (3.13) to jobs that are still in the queue?", ["They are thrown away","They stay in the queue for ever","`shutdown()` waits until they are done","`get()` still gives them out, and only then comes `ShutDown`"], 3, "With `immediate=True` they would be dropped. `put()` raises `ShutDown` at once in both cases."],
  ["m", "A queue has no maximum size, and more comes in than goes out for hours. What happens?", ["`put()` begins to wait","`queue.Full` is raised","The memory fills up and the waiting time grows, until the program is killed","The workers get quicker"], 2, "A queue only balances peaks. Without a limit it hides that the system is too slow."],
  ["m", "What is back pressure?", ["A full queue makes the producer wait, so it runs at the speed of the consumers","A consumer puts a job back","The priority of old jobs rises","The operating system slows down threads"], 0, "`Queue(maxsize=n)` does it: `put()` blocks. In asyncio it is `await q.put()`, for sockets `await writer.drain()`."],
  ["m", "A web server must not wait when the queue is full. What do you do?", ["`q.put(job)` in a new thread","Make the queue unlimited","Delete the oldest job","`q.put_nowait(job)`, catch `queue.Full` and answer with 503"], 3, "An honest quick no is better than accepting a job that nobody will finish in time."],
  ["m", "A worker has no `try` around the job. The job raises a ValueError. What happens?", ["The program ends with an error","This thread ends, the others go on, and one worker is missing from now on","The job is put back","The exception reaches the producer"], 1, "After some bad jobs there is no worker left, and the queue fills up in silence."],
  ["m", "What does `q.join()` wait for?", ["Until the queue is empty","Until the worker threads have ended","Until `task_done()` has been called for each job that was put in","Until `shutdown()` is called"], 2, "Empty only means taken. Jobs may still be in work."],
  ["m", "Why does `task_done()` belong into a `finally`?", ["Otherwise a failed job is never counted, and `join()` waits for ever","Otherwise the job is done twice","Because it may raise an exception itself","Because `finally` runs in another thread"], 0, "It must be called exactly once for each `get()`, whatever becomes of the job. Once too often is a ValueError."],
  ["m", "What happens to an exception in a function that was given to `pool.submit()`?", ["It is printed on stderr","It ends the worker thread","It is raised at once in the main thread","It is stored in the Future and raised by `result()`"], 3, "Nobody asks the Future, nobody hears of it. So keep the futures and look at each one."],
  ["m", "`for p in million_photos: pool.submit(shrink, p)`. What is the danger?", ["The pool starts a million threads","A million futures and arguments lie in memory, since the queue of the pool has no limit","`submit` waits after `max_workers` calls","The photos are done in the wrong order"], 1, "`submit` never blocks. Since 3.14 `pool.map(..., buffersize=n)` reads its input only as needed."],
  ["m", "Why does an entry of a PriorityQueue often look like `(priority, number, job)`?", ["The number is the size of the job","The queue sorts by the last element","With equal priority the number decides, so jobs are never compared, and the order of arrival is kept","Three elements are required"], 2, "Without it two dicts with the same priority give a TypeError, sometimes only weeks later."],
  ["m", "Which queue would you take if the newest job is worth most and old ones may wait?", ["PriorityQueue with random numbers","SimpleQueue","Queue","LifoQueue"], 3, "Last in, first out: a stack that is safe for threads."],
  ["m", "What does `queue.SimpleQueue` not have?", ["`maxsize`, `task_done`, `join` and `shutdown`","Safety between threads","`get` with a timeout","The order of arrival"], 0, "It does less and is quicker. ThreadPoolExecutor uses it inside."],
  ["m", "Orders must not be lost, even if the server crashes. What is right?", ["`Queue(maxsize=0)`","`daemon=False`","A broker or a table in the database that takes a job out only after it has been confirmed","Two queues with the same jobs"], 2, "Everything in the memory of the process is gone after a crash."],
  ["m", "On what does the best number of workers for downloads depend most of all?", ["On the number of cores","On how many requests at once the other side allows, and how long a job waits","On the length of the queue","On the switch interval"], 1, "Waiting threads need no core. Only pure calculation is limited by the GIL and the cores."],
  ["o", `import queue
q = queue.Queue()
for x in "abc":
    q.put(x)
print(q.get(), q.get(), q.qsize())`, ["c b 1","a b 1","a b 3","a a 3"], 1, "First in, first out. Two have been taken, one is left."],
  ["o", `import queue
q = queue.Queue(maxsize=2)
q.put(1); q.put(2)
try:
    q.put_nowait(3)
except queue.Full:
    print("full", q.qsize())`, ["full 3","3","full 2","it waits for ever"], 2, "`put_nowait` does not wait. The third element is not inside."],
  ["o", `import queue
job = [1]
q = queue.Queue()
q.put(job)
job.append(2)
print(q.get())`, ["[1, 2]","[1]","[2]","RuntimeError"], 0, "No copy is made. The producer has changed what the consumer gets."],
  ["o", `import queue
q = queue.PriorityQueue()
for e in [(5, "normal"), (1, "vip"), (3, "soon")]:
    q.put(e)
print([q.get()[1] for _ in range(3)])`, ["['normal', 'vip', 'soon']","['normal', 'soon', 'vip']","['soon', 'normal', 'vip']","['vip', 'soon', 'normal']"], 3, "The smallest entry comes first."],
  ["o", `import queue
q = queue.PriorityQueue()
q.put((1, {"photo": "a"}))
try:
    q.put((1, {"photo": "b"}))
except TypeError as e:
    print(e)`, ["unhashable type: 'dict'","'<' not supported between instances of 'dict' and 'dict'","nothing is printed","'<' not supported between instances of 'tuple' and 'tuple'"], 1, "The priorities are equal, so Python compares the dicts. A running number in between prevents it."],
  ["o", `import queue
q = queue.Queue()
q.put("a")
q.shutdown()
print(q.get(), end=" ")
try:
    q.get()
except queue.ShutDown:
    print("closed")`, ["closed","a a","queue.Empty","a closed"], 3, "The rest is still given out. Then `get` raises ShutDown instead of waiting.", {"py":"3.13"}],
  ["o", `import queue
q = queue.Queue()
q.put(1)
q.get()
q.task_done()
try:
    q.task_done()
except ValueError as e:
    print(e)`, ["task_done() called too many times","nothing is printed","queue is empty","0"], 0, "One call for each element that was put in, no more."],
  ["o", `import queue
q = queue.LifoQueue()
for x in (1, 2, 3):
    q.put(x)
q.get()
q.put(4)
print(q.get(), q.get())`, ["2 3","4 3","4 2","1 4"], 2, "The newest first: 3 goes out, 4 comes in and goes out, then comes 2."],
  ["o", `import queue, threading
q, out = queue.Queue(), []
def work():
    while (x := q.get()) is not None:
        out.append(x * 2)
t = threading.Thread(target=work)
t.start()
for x in (1, None, 2):
    q.put(x)
t.join()
print(out, q.qsize())`, ["[2, 4] 0","[2] 1","[2] 0","it waits for ever"], 1, "The worker goes home at the first None. The 2 stays in the queue, and nobody takes it.", {"local":"starts threads"}],
  ["o", `import threading
seen = []
threading.excepthook = lambda a: seen.append((a.thread.name, a.exc_type.__name__))
t = threading.Thread(target=lambda: 1 / 0, name="thumb-1")
t.start(); t.join()
print(seen, t.is_alive())
threading.excepthook = threading.__excepthook__`, ["[] False","[('thumb-1', 'ZeroDivisionError')] True","ZeroDivisionError: division by zero","[('thumb-1', 'ZeroDivisionError')] False"], 3, "The thread has ended. `join()` does not raise the exception; only the hook hears of it.", {"local":"starts threads"}],
  ["o", `from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(1) as pool:
    f = pool.submit(int, "x")
    g = pool.submit(int, "7")
print(type(f.exception()).__name__, g.result())`, ["ValueError None","the program ends with a traceback","ValueError 7","None 7"], 2, "The error is in the first Future. The worker lives on and does the second job.", {"local":"starts threads"}],
  ["o", `import queue, threading
q, out = queue.Queue(), []
def work():
    while True:
        x = q.get()
        try:
            out.append(10 // x)
        except ZeroDivisionError:
            out.append("bad")
        finally:
            q.task_done()
threading.Thread(target=work, daemon=True).start()
for x in (5, 0, 2):
    q.put(x)
q.join()
print(out)`, ["[2, 'bad', 5]","[2, 'bad']","[2, 5]","it waits for ever"], 0, "The bad job is counted as well, because of the `finally`. One worker keeps the order.", {"local":"starts threads"}],
  ["t", "Describe a worker pool that you would put into production. What does the loop look like?", "A queue with a maximum size, a fixed number of named threads, and in each one a loop: `get`, then a `try` around exactly one job, `except Exception` with a log entry that names the job, and `task_done()` in a `finally`. `ShutDown` or a sentinel ends the loop. On shutdown I close the queue, wait with a timeout and then break off. I measure the length of the queue and the age of the oldest job. Small things such as ids go into the queue, not the data itself."],
  ["t", "How do you end a group of workers without losing jobs?", "First the producers have to stop. Then the workers must learn that nothing more comes, after the last job. Before 3.13 I put in one sentinel for each worker; the order of the queue makes sure that they come last. Since 3.13 `q.shutdown()` does it: `put` is refused, the rest is worked off, then all waiting `get()` raise `ShutDown`. Afterwards I `join()` each thread, with a timeout. Daemon threads are no answer, because they are cut off in the middle of a job."],
  ["t", "What is back pressure, and where do you meet it outside of queues?", "The slow side tells the quick side to wait. With `Queue(maxsize=n)` the `put()` blocks when the queue is full, so memory stays limited and the overload becomes visible at the place where it arises. TCP does the same with its window: if the receiver does not read, the sender has to stop. In asyncio I wait for `writer.drain()`, in Kafka the consumer pulls only what it can handle. Where nobody can wait, as with HTTP requests, the answer is a quick refusal such as 503 or 429."],
  ["t", "What happens to exceptions in threads, in your own loop and in an executor?", "In a thread of my own an exception that is not caught ends the thread. `threading.excepthook` writes a traceback to stderr, `join()` tells me nothing, and the program goes on with one worker less. In an executor the exception is stored in the Future; the worker lives on, and nothing is printed. It appears only with `result()` or `exception()`. So in the loop I need a `try` around each job, and with the executor I must look at every Future, for example with `as_completed`."],
  ["t", "`q.join()` hangs. How do you look for the reason?", "`join()` waits until there has been a `task_done()` for each `put()`. Either a job was taken and never confirmed, usually because an exception jumped over `task_done()`, or no worker is alive any more, or a worker hangs in its job. I look at the stacks with py-spy or faulthandler: if no worker is in the list, they have died from errors. If they all sleep in `get()`, a confirmation is missing. The remedy is `task_done()` in a `finally` and a `try` around each job."],
  ["t", "How do you choose the maximum size of a queue?", "From the time that somebody may wait. If four workers do two jobs a second in total and a job should start within thirty seconds, about sixty entries make sense; more would only be promises I cannot keep. It must also fit into memory: the size of one entry times the number. For short peaks I allow a little more. Then I measure. If the queue is always full, I need more workers or less work, not a larger queue. If it is always empty, the workers are bored."],
  ["t", "When do you write your own workers instead of using ThreadPoolExecutor?", "The executor is right when I have a list of similar jobs and want the results. I write my own loop for a service that runs all the time: when I need a limit with back pressure, priorities, several queues, a worker that keeps something open such as a connection, or an orderly end with a deadline. For the connection there is also `initializer=` with a thread local. For the limit I would first look at `map(..., buffersize=)` from 3.14, or a semaphore around `submit`."],
  ["t", "Can workers that put new jobs into their own queue cause a deadlock?", "Yes, if the queue has a limit. All workers are busy, the queue is full, and each of them wants to put in a new job. All wait in `put()` for room, but only a worker could make room. A web crawler is the typical case, since each page brings new links. Remedies: an unlimited queue with a limit elsewhere, for example on the depth; `put_nowait` and handling the overflow; or two stages with their own queues and workers, so that the producers of a queue are never its consumers."],
  ["t", "Why should you put the path of a photo into the queue and not the photo?", "The queue may hold hundreds of entries. With paths these are a few kilobytes, with photos of 5 MB each quickly a gigabyte. The worker reads the file only when it is its turn, so only as many photos are in memory as there are workers. The job also becomes easy to log, to repeat and to store in a database or a broker. The other side: the file must still be there when the worker comes, so nobody may delete or change it before the job is confirmed."],
  ["t", "When is a queue in memory not enough, and what do you use then?", "When a job must survive a crash or a new deployment, when several servers should share the work, or when jobs are to run at certain times or be repeated with pauses. Then I need something that stores the job until it has been confirmed: Redis or RabbitMQ with Celery or a similar tool, a cloud queue, or for small amounts a table in Postgres with `FOR UPDATE SKIP LOCKED`. Then a job can be delivered twice, so the work has to be idempotent. For small pictures a queue in memory may do, if they can be made again."],
  ["c", "A crew with an orderly end", "Write `process(jobs, work, workers=4)`. It works off the iterable `jobs` with that many threads and returns a pair: a list of results in the order of the jobs, and a list of `(index, exception)` for the failed ones, sorted by index. In the results a failed job is None. One error must not stop the others, no thread may be left over, and do not use an executor.", `def process(jobs, work, workers=4):
    return [work(j) for j in jobs], []`, `import threading, time
def work(x):
    if x == 3:
        raise ValueError("three")
    time.sleep(0.001 * (10 - x))
    return x * x
before = threading.active_count()
res, bad = process(iter(range(10)), work)
assert res == [0, 1, 4, None, 16, 25, 36, 49, 64, 81], res
assert len(bad) == 1 and bad[0][0] == 3 and isinstance(bad[0][1], ValueError)
assert threading.active_count() == before, "threads are left over"
assert process([], work) == ([], [])
meet = threading.Barrier(3, timeout=3)
res, bad = process([1, 2, 3], lambda x: meet.wait() is not None, workers=3)
assert res == [True] * 3 and bad == [], "three jobs must run at the same time"
def always(x): raise KeyError(x)
res, bad = process(range(20), always, workers=2)
assert res == [None] * 20 and [i for i, _ in bad] == list(range(20)), "a worker died"`, `import queue
import threading

def process(jobs, work, workers=4):
    todo, stop = queue.Queue(maxsize=workers * 2), object()
    results, errors, lock = {}, [], threading.Lock()
    def loop():
        while (entry := todo.get()) is not stop:
            i, job = entry
            try:
                value = work(job)
            except Exception as e:
                value = None
                with lock:
                    errors.append((i, e))
            with lock:
                results[i] = value
    crew = [threading.Thread(target=loop) for _ in range(workers)]
    for t in crew:
        t.start()
    try:
        for entry in enumerate(jobs):
            todo.put(entry)
    finally:
        for _ in crew:
            todo.put(stop)
        for t in crew:
            t.join()
    return [results[i] for i in sorted(results)], sorted(errors, key=lambda x: x[0])`, {"local":"starts threads"}],
  ["c", "Submit with a limit", "Write `class Limited` around a ThreadPoolExecutor: `Limited(pool, limit)` and `submit(f, *args)`. It returns the Future, but waits as long as `limit` jobs are submitted and not finished. Failed and cancelled jobs free their place too, and if `pool.submit` itself fails, the place is free again.", `class Limited:
    def __init__(self, pool, limit):
        self.pool = pool
    def submit(self, f, *args):
        return self.pool.submit(f, *args)`, `import threading, time
from concurrent.futures import ThreadPoolExecutor
pool = ThreadPoolExecutor(2)
lim, go = Limited(pool, 3), threading.Event()
fs = [lim.submit(go.wait, 5) for _ in range(3)]
third = []
t = threading.Thread(target=lambda: third.append(lim.submit(int, "7")), daemon=True)
t.start(); t.join(0.15)
assert not third, "the fourth submit must wait"
go.set(); t.join(3)
assert third and third[0].result(3) == 7
for _ in range(10):                       # errors must free their place
    f = lim.submit(int, "x")
    assert isinstance(f.exception(3), ValueError)
pool.shutdown()
done = []
def after():
    for _ in range(5):
        try:
            lim.submit(int, "1")
        except RuntimeError:
            done.append(1)
t = threading.Thread(target=after, daemon=True)
t.start(); t.join(2)
assert len(done) == 5, "a failed submit must free its place"`, `import threading

class Limited:
    def __init__(self, pool, limit):
        self._pool, self._free = pool, threading.BoundedSemaphore(limit)
    def submit(self, f, *args):
        self._free.acquire()
        try:
            future = self._pool.submit(f, *args)
        except BaseException:
            self._free.release()
            raise
        future.add_done_callback(lambda _: self._free.release())
        return future`, {"local":"starts threads"}],
  ["c", "The queue without doubles", "Write `class UniqueQueue(queue.Queue)`: an element that is already waiting in the queue is not put in a second time, and `put` returns normally. After it has been taken out, it may come in again. The order stays the same, elements are hashable, and `join()` must still work.", `import queue

class UniqueQueue(queue.Queue):
    pass`, `import queue, threading
q = UniqueQueue()
for x in "abacb":
    q.put(x)
assert q.qsize() == 3, q.qsize()
assert [q.get() for _ in range(3)] == ["a", "b", "c"]
q.put("a")
assert q.get() == "a", "after get it may come in again"
for _ in range(4):
    q.task_done()
t = threading.Thread(target=q.join, daemon=True)
t.start(); t.join(1)
assert not t.is_alive(), "join() counts a double that is not there"
q2, got = UniqueQueue(), []
ps = [threading.Thread(target=lambda: [q2.put(i) for i in range(500)]) for _ in range(4)]
for t in ps: t.start()
for t in ps: t.join()
assert q2.qsize() == 500
small = UniqueQueue(maxsize=1)
small.put(1)
try:
    small.put_nowait(2)
except queue.Full:
    pass
else:
    raise AssertionError("maxsize must still count")`, `import queue

class UniqueQueue(queue.Queue):
    # _init, _put and _get are the hooks of Queue; they run with the lock held
    def _init(self, maxsize):
        super()._init(maxsize)
        self._inside = set()
    def _put(self, item):
        if item in self._inside:
            self.unfinished_tasks -= 1        # put() adds one afterwards
            return
        self._inside.add(item)
        super()._put(item)
    def _get(self):
        item = super()._get()
        self._inside.discard(item)
        return item`, {"local":"starts threads"}],
],
/* == end queues-workers == */
/* == contextvars-locals == */
'contextvars-locals': [
  ["m", "What does `threading.local()` give you?", ["A lock for each thread","A copy of all global variables","An object whose attributes exist separately for each thread","A variable that is shared by all threads of a pool"], 2, "Thread one writes `data.x`, thread two does not see it. There is nothing to protect."],
  ["m", "The main thread sets `data.x = 1` on a thread local. A new thread reads `data.x`. What happens?", ["AttributeError","It gets 1","It gets None","It waits until the main thread allows it"], 0, "Each thread begins with an empty drawer. With a subclass, `__init__` fills it for each thread."],
  ["m", "Why does a thread local in a pool sometimes show the data of another user?", ["Threads can look into each other’s drawers","The garbage collector mixes the objects up","`submit` copies the drawer","The thread is used again, and nobody deleted the value of the last request"], 3, "Clean up in a `finally` where the request ends."],
  ["m", "Why is `threading.local` wrong for the request id in an asyncio server?", ["It is slower than a dict","All tasks run in one thread and overwrite each other’s value","It raises an error in a coroutine","It is deleted at every `await`"], 1, "The mistake is silent: the log line has an id, but the wrong one."],
  ["m", "What is a value of a ContextVar bound to?", ["To the thread","To the function that sets it","To the current context, which each task has for itself","To the module"], 2, "In asyncio each task has its own copy. Without asyncio each thread has its own context."],
  ["m", "When is the context for a new task copied?", ["When `create_task` is called","When the task runs for the first time","At the first `await` in the task","When the task sets a variable"], 0, "What the parent changes afterwards, the task does not see."],
  ["m", "A helper coroutine sets a ContextVar and is called with `await helper()`. What does the caller see?", ["The old value, since coroutines have a copy","A LookupError","The new value, but only until the next `await`","The new value"], 3, "A plain `await` creates no task. It is the same context, as with a normal call."],
  ["m", "What does `var.set(x)` return?", ["The old value","None","A token with which the old state can be restored","The new value"], 2, "`var.reset(token)` puts back what was there before, even “nothing”."],
  ["m", "Why is `reset(token)` better than setting the default again?", ["It is quicker","With nested settings the value from outside comes back, not simply the default","`set` may be called only once","It deletes the variable in all contexts"], 1, "Inside one tenant a part may run for another one. Afterwards the first must be there again."],
  ["m", "What is new for tokens in Python 3.14?", ["They can be used several times","They contain the time","They work in every context","They are context managers: `with var.set(x):`"], 3, "At the end of the block the old value is restored, after an exception as well."],
  ["m", "`token` was made in one task, `var.reset(token)` runs in another. What happens?", ["The value is reset in both","ValueError, the token belongs to another context","Nothing","RuntimeError, the token is used up"], 1, "This happens with async generators that are started and closed in different tasks. RuntimeError comes when a token is used twice."],
  ["m", "In the normal build of 3.14, what does `Thread(target=f)` see of your ContextVars?", ["Everything, as a copy","Only those with a default","Nothing, it starts with an empty context","Everything, and changes come back"], 2, "`get()` gives the default or a LookupError. `context=copy_context()` hands the values over."],
  ["m", "And in the free-threaded build?", ["The thread gets a copy of the context of the code that calls `start()`","The same, an empty context","All threads share one context","ContextVars do not work there"], 0, "The flag `thread_inherit_context` is on there by default. An explicit `context=` makes both builds equal."],
  ["m", "How do you carry the context into `pool.submit`?", ["`pool.submit(f, context=copy_context())`","`pool.submit(f).run(copy_context())`","It happens by itself","`pool.submit(copy_context().run, f, x)`"], 3, "`submit` has no parameter for it. `Context.run` calls the function inside the copy."],
  ["m", "Which call hands over the context to the thread by itself?", ["`loop.run_in_executor(None, f)`","`asyncio.to_thread(f)`","`ThreadPoolExecutor.submit(f)`","`Process(target=f)`"], 1, "A frequent trap when somebody changes `to_thread` into `run_in_executor` to use a pool of their own."],
  ["m", "One `copy_context()` is used for two jobs that run at the same time in two threads. What happens?", ["Both see the changes of the other","The second waits for the first","RuntimeError, a context cannot be entered twice at the same time","It works, a copy is safe"], 2, "Take a new copy for each job."],
  ["m", "Where should `ContextVar(\"user\")` be created?", ["Once, at the top of a module","In each request","In the function that sets it","In a thread local"], 0, "Contexts hold strong references to the variables, so variables made in functions would not be freed."],
  ["m", "The log is written through a `QueueHandler` in another thread. Where does the filter that reads the request id belong?", ["On the handler that writes the file","On the root logger only","In the formatter","On the QueueHandler, so that it runs in the context of the request"], 3, "In the thread that writes, the ContextVar has no value."],
  ["m", "Which of these should be a normal parameter and not a ContextVar?", ["The trace id","The currency in which a total is calculated","The user name for the audit log","The request id"], 1, "It decides the result. As a hidden input it makes the function hard to test and to understand."],
  ["m", "For what is `threading.local` still the right choice?", ["For the language of a request in asyncio","For counters over all threads","For a resource bound to a thread, such as an sqlite connection","For values that a child task should inherit"], 2, "The connection may be used only by the thread that opened it. A request is something else than a thread."],
  ["o", `from contextvars import ContextVar
v = ContextVar("v", default="-")
token = v.set("a")
v.set("b")
v.reset(token)
print(v.get())`, ["a","b","LookupError","-"], 3, "The token remembers the state before `set(\"a\")`, and that was the default."],
  ["o", `from contextvars import ContextVar
v = ContextVar("v")
try:
    v.get()
except LookupError:
    print("empty", v.get("x"))`, ["empty None","empty x","x","LookupError"], 1, "Without a default `get()` raises a LookupError. `get(\"x\")` gives the argument, without storing it."],
  ["o", `from contextvars import ContextVar, copy_context
v = ContextVar("v", default=0)
v.set(1)
ctx = copy_context()
v.set(2)
ctx.run(v.set, 3)
print(v.get(), ctx[v], ctx.run(v.get))`, ["2 3 3","3 3 3","2 1 3","2 2 3"], 0, "The copy has a life of its own. What runs inside changes only the copy."],
  ["o", `import asyncio
from contextvars import ContextVar
v = ContextVar("v", default="-")
async def child():
    v.set("child")
async def main():
    v.set("main")
    await asyncio.create_task(child())
    a = v.get()
    await child()
    print(a, v.get())
await main()`, ["child child","main main","main child","child main"], 2, "The task had a copy. The plain `await` ran in the same context."],
  ["o", `import asyncio
from contextvars import ContextVar
v = ContextVar("v", default="-")
async def job(name):
    v.set(name)
    await asyncio.sleep(0)
    return v.get()
async def main():
    print(await asyncio.gather(job("a"), job("b")), v.get())
await main()`, ["['b', 'b'] b","['a', 'b'] b","['b', 'b'] -","['a', 'b'] -"], 3, "`gather` makes a task of each coroutine. Outside nothing has changed."],
  ["o", `import asyncio, threading
d = threading.local()
async def job(name):
    d.x = name
    await asyncio.sleep(0)
    return d.x
async def main():
    print(await asyncio.gather(job("a"), job("b")))
await main()`, ["['a', 'b']","['b', 'b']","['a', 'a']","AttributeError"], 1, "Both tasks run in one thread and write into the same drawer. The last one wins."],
  ["o", `from contextvars import ContextVar
tenant = ContextVar("tenant", default="none")
with tenant.set("a"):
    with tenant.set("b"):
        print(tenant.get(), end=" ")
    print(tenant.get(), end=" ")
print(tenant.get())`, ["b a none","b b b","b none none","b a a"], 0, "Each block restores the state from before.", {"py":"3.14"}],
  ["o", `from contextvars import ContextVar
v = ContextVar("v", default=0)
def gen():
    v.set(1)
    yield v.get()
g = gen()
a = v.get()
next(g)
print(a, v.get())`, ["0 0","1 1","0 1","LookupError"], 2, "A generator has no context of its own. After `next` the code outside sees the new value."],
  ["o", `import threading
d = threading.local()
d.x = "main"
seen = []
def f():
    seen.append(hasattr(d, "x"))
    d.x = "thread"
t = threading.Thread(target=f)
t.start(); t.join()
print(seen, d.x)`, ["[True] thread","[True] main","[False] thread","[False] main"], 3, "The new thread begins with an empty drawer, and what it writes stays there.", {"local":"starts threads"}],
  ["o", `from concurrent.futures import ThreadPoolExecutor
import threading
d = threading.local()
def visit(user=None):
    if user:
        d.user = user
    return getattr(d, "user", None)
with ThreadPoolExecutor(1) as pool:
    print([pool.submit(visit, u).result() for u in ("Anna", None, "Ben", None)])`, ["['Anna', None, 'Ben', None]","['Anna', 'Anna', 'Ben', 'Ben']","['Anna', 'Anna', 'Ben', 'Anna']","AttributeError"], 1, "The only thread is used again and again. Whoever sets nothing sees the visitor before.", {"local":"starts threads"}],
  ["o", `import threading
from contextvars import ContextVar, Context, copy_context
v = ContextVar("v", default="-")
v.set("r1")
out = []
for ctx in (Context(), copy_context()):
    t = threading.Thread(target=lambda: out.append(v.get()), context=ctx)
    t.start(); t.join()
print(out)`, ["['r1', 'r1']","['-', '-']","['-', 'r1']","['r1', '-']"], 2, "An empty context gives the default, the copy the value of the request. Being explicit gives the same in every build.", {"py":"3.14","local":"starts threads"}],
  ["o", `import asyncio, threading
from contextvars import ContextVar
v = ContextVar("v", default="-")
async def main():
    v.set("r1")
    a = await asyncio.to_thread(v.get)
    await asyncio.to_thread(v.set, "r2")
    print(a, v.get())
await main()`, ["r1 r1","r1 r2","- r1","- -"], 0, "`to_thread` runs the function in a copy. The value goes down, the change does not come back.", {"local":"starts threads"}],
  ["t", "What is the difference between threading.local and contextvars, and when do you use which?", "A thread local has one set of attributes for each thread. A ContextVar has a value for each context, and in asyncio each task has its own, although all run in one thread. So for everything that belongs to a request, such as its id, the user or the trace, I take a ContextVar; it works with threads and with tasks. The thread local stays for things that are bound to a thread, an sqlite connection or a buffer that is used again. In both cases I clean up at the end."],
  ["t", "A log in an async service shows wrong request ids under load. Where do you look?", "First for a thread local or a global: in asyncio all requests share one thread, and after each `await` the id of another request may be there. Then I replace it by a ContextVar that a middleware sets and resets. Next I look at the places where the work leaves the task: `run_in_executor` and `pool.submit` do not hand over the context, a QueueHandler writes in another thread. There I use `to_thread` or `copy_context().run`, and put the filter in front of the queue."],
  ["t", "How do contexts travel when you start tasks and threads?", "`create_task`, `gather` and `TaskGroup` copy the present context when the task is created; later changes do not travel in either direction. A plain `await` or call stays in the same context. `asyncio.to_thread` runs the function in a copy. `run_in_executor` and `pool.submit` hand over nothing. A new `Thread` starts empty in the normal build and with a copy in the free-threaded one; since 3.14 `Thread(context=...)` says it explicitly. Into other processes nothing travels."],
  ["t", "Why do you have to clean up a thread local, and who should do it?", "Because threads live longer than requests. A pool or a web server uses the same thread for the next visitor, who then finds the user, the language or an open transaction of the one before. That is a data leak and hard to find, since it appears only under load. The cleaning belongs in one place, where the request begins and ends, so in a middleware or in the framework, in a `finally`. Views should not have to think of it. Large objects also keep their memory as long as the thread lives."],
  ["t", "How would you put the request id into every log line, also into those of libraries?", "A ContextVar at the top of a module, with a default such as “-”. A middleware sets it for each request, from the header `X-Request-ID` or new, and resets it at the end. A `logging.Filter` on the handler reads it and sets `record.request_id`, and the format shows it. On the handler, because a filter on a logger does not see the records of its children. With a QueueHandler it must run before the queue. Calls to other services send the id along in a header."],
  ["t", "What are the dangers of ContextVars as hidden parameters?", "A function no longer shows what it depends on. `total(order)` gives another result, depending on what somebody set far away, and a test without this setting fails or, worse, passes with a default. Moving a call into a pool changes the behaviour without an error. So I use them only for what accompanies the work: ids for logs, trace spans, the user for the audit, a deadline. If a missing value makes the result wrong, it is a parameter."],
  ["t", "How do Flask’s `request` and `g` work, although they look like globals?", "They are proxies. The name in the module is one object for everybody, but each access, such as `request.args`, looks into a ContextVar to find the request of the present context and passes the access on. When a request begins, Flask pushes its context, at the end it is popped and the token reset. So parallel requests in threads or tasks see different objects under the same name. Outside of a request there is no value, and you get the RuntimeError “Working outside of request context”."],
  ["t", "What does the token of `set()` do, and which two errors can it cause?", "It remembers the variable, the context and the value from before, or that there was none. `reset(token)` restores this, which is right even with nested settings. The first error: the token is used twice, then a RuntimeError comes. The second: it is used in a context other than its own, then a ValueError comes. This happens when an async generator with `set` before and `reset` after the `yield` is closed by another task. Since 3.14 `with var.set(x):` writes the pattern for you."],
  ["t", "Is it a good idea to put a mutable object, for example a dict, into a ContextVar?", "It has a catch. The context is copied, the object is not: parent and all child tasks have the same dict, and a change by one is seen by all. Sometimes that is what I want, for example to collect timings of one request in a list. But as a store for settings it breaks the separation for which I took the ContextVar, and with threads it needs a lock. The default must never be mutable, since all requests would share it. Usually I store something frozen and set a new value."],
  ["t", "How do you use a library in asyncio that keeps its state in a thread local?", "In the event loop it is dangerous, because all tasks share the thread and so the state, for example a transaction. The first choice is a version with asyncio support. If there is none, I put the whole unit of work into a thread: `await asyncio.to_thread(do_everything, args)`. It opens, works and closes in one call, so the state never lives across an `await`. Several `to_thread` calls in a row may land in different threads. Then I need an executor with a single thread for it."],
  ["c", "A connection for each thread", "Write `class PerThread` with `PerThread(factory)`, `get()` and `close_all()`. `get()` returns the object of the calling thread and creates it with `factory()` at the first call. `close_all()` calls `close()` on all objects ever created, from any thread, and afterwards every thread gets a new one from `get()`.", `class PerThread:
    def __init__(self, factory):
        self.obj = factory()
    def get(self):
        return self.obj
    def close_all(self):
        self.obj.close()`, `import threading
class Conn:
    made = []
    def __init__(self):
        self.owner, self.closed = threading.get_ident(), 0
        Conn.made.append(self)
    def close(self): self.closed += 1
p = PerThread(Conn)
assert Conn.made == [], "create only when needed"
a = p.get()
assert p.get() is a and len(Conn.made) == 1
got, go, first = [], threading.Event(), threading.Barrier(4)
def work():
    x = p.get()
    got.append((x is p.get(), x.owner == threading.get_ident(), x))
    first.wait(5); go.wait(5)
    y = p.get()
    got.append((y is not x, y.closed == 0, y))
ts = [threading.Thread(target=work) for _ in range(3)]
for t in ts: t.start()
first.wait(5)
assert len(Conn.made) == 4 and all(g[0] and g[1] for g in got)
p.close_all()
assert [c.closed for c in Conn.made] == [1, 1, 1, 1]
go.set()
for t in ts: t.join(5)
assert len(got) == 6 and all(g[0] and g[1] for g in got), "after close_all everybody gets a new one"
assert p.get() is not a
p.close_all()
assert all(c.closed == 1 for c in Conn.made), "close each one only once"`, `import threading

class PerThread:
    def __init__(self, factory):
        self._factory, self._lock = factory, threading.Lock()
        self._local, self._all = threading.local(), []
    def get(self):
        local = self._local
        try:
            return local.obj
        except AttributeError:
            obj = self._factory()
            with self._lock:
                self._all.append(obj)
            local.obj = obj
            return obj
    def close_all(self):
        with self._lock:
            old, self._all = self._all, []
            self._local = threading.local()          # empty drawers for everybody
        for obj in old:
            obj.close()`, {"local":"starts threads"}],
  ["c", "A pool that takes the context along", "Write `class ContextPool(ThreadPoolExecutor)`: `submit(f, *args, **kwargs)` runs `f` in a copy of the context of the caller, taken at the moment of `submit`. `map` must do the same. What a job changes in a ContextVar must not be visible to the caller or to other jobs.", `from concurrent.futures import ThreadPoolExecutor

class ContextPool(ThreadPoolExecutor):
    pass`, `import threading, time
from contextvars import ContextVar
v = ContextVar("v", default="-")
with ContextPool(2) as pool:
    v.set("r1"); f1 = pool.submit(lambda: (time.sleep(0.03), v.get())[1])
    v.set("r2"); f2 = pool.submit(v.get)
    assert (f1.result(), f2.result()) == ("r1", "r2"), (f1.result(), f2.result())
    pool.submit(v.set, "changed").result()
    assert v.get() == "r2" and pool.submit(v.get).result() == "r2"
    meet = threading.Barrier(2, timeout=3)
    def both(x, y):
        meet.wait()
        return x + y + v.get()
    assert list(pool.map(both, "ab", "cd")) == ["acr2", "bdr2"], "a new copy for each job"
    assert pool.submit(dict, a=1, b=2).result() == {"a": 1, "b": 2}
    assert isinstance(pool.submit(int, "x").exception(), ValueError)`, `from concurrent.futures import ThreadPoolExecutor
from contextvars import copy_context

class ContextPool(ThreadPoolExecutor):
    def submit(self, f, /, *args, **kwargs):          # map() calls submit()
        return super().submit(copy_context().run, f, *args, **kwargs)`, {"local":"starts threads"}],
  ["c", "Timings of a request", "With a ContextVar, write `collect()` and `step(name)`, both context managers. `with collect() as names:` gives a list; every `with step(\"x\"):` that runs inside, also deep down in called functions and in child tasks, appends its name to it at the end of the step. Outside of `collect()` a step does nothing. Two collections in parallel tasks must not mix, and nested ones collect separately: the inner steps belong only to the inner one.", `from contextlib import contextmanager
names = []

@contextmanager
def collect():
    yield names

@contextmanager
def step(name):
    yield
    names.append(name)`, `import asyncio
with step("outside"):
    pass
with collect() as a:
    with step("one"):
        with collect() as b:
            with step("inner"): pass
        with step("two"): pass
assert (a, b) == (["two", "one"], ["inner"]), (a, b)
async def part(name):
    with step(name):
        await asyncio.sleep(0)
async def request(name):
    with collect() as got:
        await part(name + "1")
        await asyncio.gather(part(name + "2"), part(name + "3"))
    with step("after"): pass
    return got
async def main():
    return await asyncio.gather(request("a"), request("b"))
x, y = await main()
assert sorted(x) == ["a1", "a2", "a3"] and sorted(y) == ["b1", "b2", "b3"], (x, y)
try:
    with collect() as c:
        with step("bad"): raise KeyError
except KeyError: pass
assert c == ["bad"], "a failed step counts, too"
with step("outside"): pass
assert c == ["bad"]`, `from contextlib import contextmanager
from contextvars import ContextVar

_names = ContextVar("names", default=None)

@contextmanager
def collect():
    got = []
    token = _names.set(got)
    try:
        yield got
    finally:
        _names.reset(token)

@contextmanager
def step(name):
    try:
        yield
    finally:
        got = _names.get()
        if got is not None:
            got.append(name)`],
],
/* == end contextvars-locals == */
/* == free-threading == */
'free-threading': [
  ["m", "What is the free-threaded build?", ["An option of every Python since 3.13","A separate build of CPython that works without the GIL","Another language for parallel programs","A package from PyPI"], 1, "It is compiled with `--disable-gil` and is called `python3.14t`. The normal build still has the GIL."],
  ["m", "What did PEP 779 decide for Python 3.14?", ["The free-threaded build becomes the default","The GIL is removed","C extensions are no longer supported","The free-threaded build is officially supported, but stays an option"], 3, "In 3.13 it was an experiment. Making it the default would be the third phase, which has not been decided."],
  ["m", "How do you find out whether the GIL is off in the running process?", ["`sys._is_gil_enabled()` gives False","`sys.getswitchinterval()` gives 0","`threading.active_count()` is greater than 1","`sysconfig.get_config_var(\"Py_GIL_DISABLED\")` gives 1"], 0, "The last one only says that this build can do it. The GIL may have been switched on again."],
  ["m", "What switches the GIL on again in a free-threaded process?", ["Starting more threads than cores","Using a Lock","Importing a C extension that is not marked as ready","`gc.collect()`"], 2, "Python prints a RuntimeWarning. `-X gil=0` prevents it, at your own risk."],
  ["m", "What happens with `python3.14 -X gil=0` in the normal build?", ["It runs without the GIL","It ends with an error","The option is ignored","It starts python3.14t"], 1, "“Disabling the GIL is not supported by this build”. The normal build cannot do without it."],
  ["m", "How much slower is a program with one thread in the free-threaded build, on average according to the documentation of 3.14 and 3.15?", ["It is not slower","About 40 percent","Half as quick","Between about 1 and 8 percent, depending on the platform"], 3, "In 3.13 it was much more, because the specialising interpreter was not active there."],
  ["m", "What does biased reference counting mean?", ["The thread that created the object counts in a quick way, the others in a slower atomic one","Each object has one counter for each core","Counters are updated only by the garbage collector","Small objects are not counted"], 0, "Most objects are used only by their own thread. So the usual case stays quick."],
  ["m", "Two threads call `items.append(x)` on the same list in the free-threaded build. What is guaranteed?", ["Nothing, the list may be destroyed","The order of the threads","Both elements are in the list afterwards","Only one succeeds, the other gets an error"], 2, "Each list has a small lock of its own. Several calls in a row are not protected by it."],
  ["m", "Four threads do `n += 1` on a global without a lock in python3.14t. What do you expect?", ["The right result, as in the normal build","Too small a number, since additions are lost","A RuntimeError","A crash"], 1, "The threads run at the same moment. The luck of the rare switches is gone."],
  ["m", "A program became slower when more threads were added, although the GIL is off. What do you look for first?", ["Too few daemon threads","A too large switch interval","A missing `join()`","Something that all threads use all the time: a lock, a dict, an object"], 3, "They queue, and the cache line with the lock or the reference counter travels between the cores."],
  ["m", "What is the best way to count words in a large text with eight threads?", ["One common Counter with a lock around each word","One common Counter without a lock","A Counter for each part, added up at the end","Eight processes with a common Manager dict"], 2, "Nobody waits during the work. The adding at the end is short."],
  ["m", "What is the advantage of threads without a GIL over a ProcessPoolExecutor?", ["Large common data need not be copied or pickled","Errors in one thread cannot disturb the others","They run on several computers","They need no locks"], 0, "In return the threads share everything, with all the dangers. A crash in one ends the whole process."],
  ["m", "Which program gains least from the free-threaded build?", ["A simulation in pure Python with eight threads","A parser that works on many files in threads","A ray tracer in pure Python","A web service that waits for the database most of the time"], 3, "Threads that wait give up the GIL anyway. It would pay the overhead without a gain."],
  ["m", "What does the tag `cp314t` in a wheel tell you?", ["The package has been tested","It was compiled for the free-threaded build of 3.14","It contains type hints","It is pure Python"], 1, "Without such a wheel pip has to compile the package. Pure Python has `py3-none-any`."],
  ["m", "What is new with `abi3t` in Python 3.15?", ["Extensions no longer need to be compiled","The GIL can be switched off in the normal build","An extension compiled once for the free-threaded build runs on later versions as well","NumPy becomes part of Python"], 2, "It is the stable interface for this build, PEP 803. Before, each version needed its own wheel."],
  ["m", "What does `threading.serialize_iterator(it)` do (3.15)?", ["It puts a lock around `next`, so that several threads can share an iterator","It gives each thread all elements","It sorts the elements","It writes the elements to a file"], 0, "Each element goes to exactly one thread. For “everything to everybody” there is `concurrent_tee`."],
  ["m", "A tenth of a program cannot be divided. How much quicker does it get with very many cores, at most?", ["As many times as there are cores","Twice","100 times","10 times"], 3, "Amdahl’s law: 1 / 0.1. The part that cannot be divided decides."],
  ["m", "In which order do you measure?", ["First eight threads, then the normal build","One thread in both builds, then 1, 2, 4, 8 threads without the GIL","Only the free-threaded build, with as many threads as possible","Only the time of the garbage collector"], 1, "The first comparison shows the price, the second the gain. Then come alternatives such as NumPy."],
  ["m", "What does a new `Thread` see of the ContextVars in the free-threaded build, by default?", ["Nothing","Only those with a default","A copy of the context of the code that calls `start()`","The same context, changes come back"], 2, "In the normal build it starts empty. `Thread(context=...)` from 3.14 makes both equal."],
  ["m", "Why should the tests of a library also run on the free-threaded build, even if you do not use it?", ["Users may use it, and races that are hidden otherwise show up quickly there","Because pip demands it","Because the normal build will not be released any more","Because the tests run twice as fast"], 0, "A race that is seen in the test today is one less in production tomorrow."],
  ["o", `import sys, sysconfig
def verdict(can, on):
    return "normal build" if not can else "GIL is back" if on else "free"
print(verdict(0, True), "|", verdict(1, True), "|", verdict(1, False))`, ["normal build | free | GIL is back","GIL is back | GIL is back | free","normal build | GIL is back | free","normal build | normal build | free"], 2, "The build and the present state are two questions. An old extension can bring the GIL back."],
  ["o", `def speed(fixed, cores):
    return round(1 / (fixed + (1 - fixed) / cores), 1)
print(speed(0, 8), speed(0.5, 8), speed(0.5, 1000))`, ["8.0 1.8 2.0","8.0 4.0 500.5","8.0 4.5 2.0","1.0 1.8 2.0"], 0, "If half of the work cannot be divided, even a thousand cores make it only twice as quick."],
  ["o", `from collections import Counter
parts = [["a", "b"], ["a"], ["c", "a"]]
total = sum((Counter(p) for p in parts), Counter())
print(total["a"], total["b"], total["x"])`, ["3 1 KeyError","1 1 0","TypeError","3 1 0"], 3, "Each part counts for itself, and the counters are added. A missing key counts 0 in a Counter."],
  ["o", `def gen():
    yield from range(3)
g = gen()
a, b = zip(*[(next(g), "t1"), (next(g), "t2")])
print(a, list(g))`, ["(0, 0) [1, 2]","(0, 1) [2]","(0, 1) [0, 1, 2]","(0, 1) []"], 1, "One generator, two users: each element goes to one of them only. The rest is still there."],
  ["o", `import threading
it = threading.serialize_iterator(iter(range(1000)))
got = []
def work():
    for x in it:
        got.append(x)
ts = [threading.Thread(target=work) for _ in range(4)]
for t in ts: t.start()
for t in ts: t.join()
print(len(got), sum(got))`, ["4000 1998000","a different result each time","ValueError: iterator already executing","1000 499500"], 3, "Every number is given out exactly once. Only the order in `got` is open.", {"py":"3.15","local":"starts threads"}],
  ["o", `import threading
a, b = threading.concurrent_tee(range(3))
next(a)
print(list(b), list(a))`, ["[0, 1, 2] [1, 2]","[1, 2] [1, 2]","[0, 1, 2] [0, 1, 2]","[0, 1, 2] []"], 0, "Each iterator has its own position. What `b` has not yet read is kept.", {"py":"3.15"}],
  ["o", `import threading
@threading.synchronized_iterator
def squares(n):
    for i in range(n):
        yield i * i
it = squares(4)
print(type(it).__name__, next(it), next(it), list(it))`, ["generator 0 1 [4, 9]","serialize_iterator 0 0 [1, 4, 9]","serialize_iterator 0 1 [4, 9]","serialize_iterator 0 1 [0, 1, 4, 9]"], 2, "The decorator wraps each generator that the function returns.", {"py":"3.15"}],
  ["o", `from concurrent.futures import ThreadPoolExecutor
data = tuple(range(1000))
def work(start):
    total = 0
    for x in data[start:start + 250]:
        total += x
    return total
with ThreadPoolExecutor(4) as pool:
    print(sum(pool.map(work, range(0, 1000, 250))))`, ["a different result each time","499500","499750","1998000"], 1, "`total` is local, `data` is only read. So it is right in both builds, without a lock.", {"local":"starts threads"}],
  ["o", `import threading
from collections import defaultdict
total, lock = defaultdict(int), threading.Lock()
def work(name):
    mine = 0
    for _ in range(10_000):
        mine += 1
    with lock:
        total[name] += mine
ts = [threading.Thread(target=work, args=("ab"[i % 2],)) for i in range(6)]
for t in ts: t.start()
for t in ts: t.join()
print(sorted(total.items()))`, ["[('a', 10000), ('b', 10000)]","a different result each time","[('a', 30000), ('b', 30000)]","[('a', 60000)]"], 2, "Each thread takes the lock once instead of 10,000 times.", {"local":"starts threads"}],
  ["o", `import sys
x = sys.intern("weather-" + "map")
y = sys.intern("weather-" + "map")
print(x is y, x == y)`, ["False True","True True","True False","False False"], 1, "`intern` gives the same object for the same text. In the free-threaded build interned strings are never freed."],
  ["o", `import types
config = types.MappingProxyType({"region": "north"})
try:
    config["region"] = "south"
except TypeError as e:
    print(type(e).__name__, config["region"])`, ["south","AttributeError north","TypeError south","TypeError north"], 3, "A read-only view for data that many threads only read. Whoever has the original dict can still change it."],
  ["o", `from dataclasses import dataclass, FrozenInstanceError, replace
@dataclass(frozen=True)
class Config:
    regions: tuple
    limit: int = 10
c = Config(("north",))
try:
    c.limit = 20
except FrozenInstanceError:
    c = replace(c, limit=30)
print(c.limit, c.regions)`, ["30 ('north',)","20 ('north',)","10 ('north',)","30 ()"], 0, "Do not change it, make a new one and bind the name again. Readers see the old or the new one, never a mixture."],
  ["t", "Has Python got rid of the GIL? Answer as in an interview, with a judgement.", "Not in the build that most people use. Since 3.13 there is a second build without the GIL, officially supported since 3.14, still optional in 3.15. There threads calculate in parallel and share data without copying. The price is some percent with one thread and more memory, and C extensions must be ready, otherwise the GIL comes back. Code that was right by luck now shows its races. For services that wait it changes little; for calculations in pure Python on large common data I would measure it seriously."],
  ["t", "Do you need locks in the free-threaded build although lists and dicts are safe?", "Yes. The small locks inside the containers protect their structure: two `append` do not destroy the list, and `d[k] = v` is one step. My rules consist of several steps, for example read, add, write, or look and then act. They were never protected by the GIL either, but its rare switches often hid the mistake. Now the threads run at the same moment, and it shows up at once. A program with proper locks is right in both builds; that is the goal."],
  ["t", "A program for python3.14t gets slower with every thread. Explain possible reasons and what you do.", "First I check `sys._is_gil_enabled()`, since an extension may have brought the GIL back. Then I look for what they share. A lock taken for each element makes a queue. A shared object that all use constantly makes the reference counter travel between the caches, even without a lock. So I read common values into local variables before the loop, give each thread its own dict and combine at the end. I also check the size of the parts and whether there are more threads than cores. Then I measure with 1, 2, 4 and 8."],
  ["t", "Threads without a GIL, processes or subinterpreters: how do you choose for pure Python calculations?", "It depends on the data and the risk. If all work on one large structure in memory, free-threaded threads are best, because nothing is copied, but I need locks and ready packages. If the pieces are small and independent, a ProcessPoolExecutor is the proven way: separate memory, one crash does not end all, but starting and pickling cost. Subinterpreters from 3.14 lie in between: one process, quick start, a GIL each, data copied, and many extensions do not support them yet. Before all three I ask whether NumPy does it in one line."],
  ["t", "How do you prepare a library for the free-threaded build?", "First I look for global state: caches, lazy initialisation, class attributes, a common buffer. Everything that is changed gets a lock or becomes local to the call. I document what is safe: whether functions may be called in parallel and whether one object may be shared. The tests run on `3.14t` in the CI, with stress tests that call the public functions from many threads. If there is C code, I protect its global state, set `Py_mod_gil`, and build `cp314t` or `abi3t` wheels. Then I add the classifier."],
  ["t", "What happens inside the interpreter so that it works without a GIL?", "The reference counters are split: the owner thread counts quickly without atomic operations, others use an atomic part. Some objects, such as constants, are immortal and not counted at all. Lists, dicts and sets have a lock for each object, and reading mostly works without it. Memory comes from mimalloc, which suits many threads, and freed memory is held back until no reader can see it any more. The garbage collector stops all threads for its pass. Each of these costs a little, which explains the overhead with one thread."],
  ["t", "What is Amdahl’s law, and what does it mean for threads?", "The part of the work that cannot be divided limits the gain. If ten percent must run alone, the program can be at most ten times quicker, however many cores there are; with eight cores it is about 4.7 times. So it often helps more to shorten the undivided part, reading the file or putting results together, than to add threads. A lock that all need makes the undivided part larger, and this is why the curve becomes flat. If I measure with 1, 2, 4 and 8 threads, I can estimate this part."],
  ["t", "How do you measure whether changing to the free-threaded build is worth it?", "With my real load, not with a toy. First one thread in both builds: that is the price in time and memory. Then 1, 2, 4 and 8 threads without the GIL: that is the gain, and the shape of the curve shows whether something is shared. I repeat each measurement and take the smallest value, on a quiet machine. I log whether the GIL is really off. Then I compare with the alternatives, processes and NumPy. Only if the gain pays for the additional risk and the testing do I change."],
  ["t", "Several threads are to read from one generator. What is the problem, and what are the solutions?", "A generator can only run once at a time. In the normal build a second `next` at the same moment gives “generator already executing”; other iterators may lose or repeat elements without the GIL. Solutions: a queue that one thread fills and the others empty, a small class with a lock around `next`, or from 3.15 `threading.serialize_iterator` or the decorator `synchronized_iterator`. If every thread should see everything, `concurrent_tee`. The generator should be quick, otherwise all wait for it."],
  ["t", "A team wants to change its web service to python3.14t “because it is faster”. What do you say?", "I ask where the time goes. If the requests wait for the database and other services, threads already work side by side, since waiting releases the GIL. The new build would only add some percent of load and memory. There is also the risk of extensions such as the database driver, which may bring the GIL back. If there is a part that calculates in Python, for example large reports, I would measure this one, perhaps as a service of its own. Running the tests on the build is a good idea in any case."],
  ["c", "Divide, count, put together", "Write `parallel_count(items, key, workers=4)`. It counts how often each value of `key(item)` occurs and returns a normal dict. The items are divided among `workers` threads into parts of roughly equal size; each thread counts for itself, and no lock is taken for each element. If `key` raises an exception, the caller gets it. An empty input gives `{}`.", `def parallel_count(items, key, workers=4):
    counts = {}
    for item in items:
        k = key(item)
        counts[k] = counts.get(k, 0) + 1
    return counts`, `import threading
assert parallel_count(range(1000), lambda x: x % 3) == {0: 334, 1: 333, 2: 333}
assert type(parallel_count("abca", str)) is dict and parallel_count("abca", str) == {"a": 2, "b": 1, "c": 1}
assert parallel_count([], str) == {}
assert parallel_count([7], str, workers=8) == {"7": 1}
seen, meet = set(), threading.Barrier(4, timeout=3)
first = threading.local()
def key(x):
    if not hasattr(first, "done"):
        first.done = True
        meet.wait()                      # passes only if four threads work at the same time
    seen.add(threading.get_ident())
    return "x"
assert parallel_count(range(400), key) == {"x": 400}
assert len(seen) == 4
def bad(x):
    if x == 77: raise ValueError("77")
    return x
try:
    parallel_count(range(100), bad)
except ValueError as e:
    assert str(e) == "77"
else:
    raise AssertionError("the error must reach the caller")
assert parallel_count(iter("aab"), str) == {"a": 2, "b": 1}, "any iterable"`, `from collections import Counter
from concurrent.futures import ThreadPoolExecutor

def parallel_count(items, key, workers=4):
    items = tuple(items)
    if not items:
        return {}
    size = -(-len(items) // workers)                 # rounded up
    parts = [items[i:i + size] for i in range(0, len(items), size)]
    def work(part):
        mine = {}
        for item in part:
            k = key(item)
            mine[k] = mine.get(k, 0) + 1
        return mine
    total = Counter()
    with ThreadPoolExecutor(len(parts)) as pool:
        for mine in pool.map(work, parts):
            total.update(mine)
    return dict(total)`, {"local":"starts threads"}],
  ["c", "A shared iterator before 3.15", "Write `class Shared` as a replacement for `threading.serialize_iterator`: `Shared(iterable)` is an iterator that many threads can use together. Each element goes to exactly one thread. After the end, and after an exception from the source, every further `next` raises StopIteration; the exception itself reaches exactly one thread.", `class Shared:
    def __init__(self, iterable):
        self.it = iter(iterable)
    def __iter__(self):
        return self
    def __next__(self):
        return next(self.it)`, `import threading, time
def slow(n):
    for i in range(n):
        time.sleep(0.0005)
        yield i
got, errors = [], []
def work(it):
    try:
        for x in it: got.append(x)
    except Exception as e:
        errors.append(e)
def run(it, n=4):
    ts = [threading.Thread(target=work, args=(it,)) for _ in range(n)]
    for t in ts: t.start()
    for t in ts: t.join(10)
s = Shared(slow(100))
run(s)
assert errors == [], errors[:1]
assert sorted(got) == list(range(100))
assert list(s) == [] and iter(s) is s
class Breaks:                              # after its error it would go on
    n = 0
    def __iter__(self): return self
    def __next__(self):
        self.n += 1
        time.sleep(0.001)
        if self.n == 5: raise OSError("disk")
        return self.n
got.clear()
b = Shared(Breaks())
run(b)
assert [type(e) for e in errors] == [OSError], errors
assert sorted(got) == [1, 2, 3, 4] and next(b, "end") == "end"`, `import threading

class Shared:
    def __init__(self, iterable):
        self._it, self._lock, self._done = iter(iterable), threading.Lock(), False
    def __iter__(self):
        return self
    def __next__(self):
        with self._lock:
            if self._done:
                raise StopIteration
            try:
                return next(self._it)
            except BaseException:                    # StopIteration as well
                self._done = True
                raise`, {"local":"starts threads"}],
  ["c", "Read the measurement", "Write `judge(times)`. `times` maps the number of threads to the measured seconds, 1 is always there. Return a dict: `\"best\"` is the number of threads with the smallest time (the smaller number if equal), `\"speedup\"` the gain of the best against one thread, rounded to two places, `\"fixed\"` the part that cannot be divided according to Amdahl, calculated from the largest number of threads, rounded to two places and kept between 0 and 1. If there is only one measurement, `fixed` is None.", `def judge(times):
    best = min(times)
    return {"best": best, "speedup": 1.0, "fixed": None}`, `assert judge({1: 8.0, 2: 4.0, 4: 2.0}) == {"best": 4, "speedup": 4.0, "fixed": 0.0}
assert judge({1: 10.0, 2: 5.5, 8: 2.125}) == {"best": 8, "speedup": 4.71, "fixed": 0.1}
assert judge({1: 2.0, 4: 3.0}) == {"best": 1, "speedup": 1.0, "fixed": 1.0}, "slower with threads: nothing divides"
assert judge({1: 4.0, 2: 1.9, 4: 1.9})["best"] == 2
assert judge({1: 5.0}) == {"best": 1, "speedup": 1.0, "fixed": None}
assert judge({1: 4.0, 2: 1.5})["fixed"] == 0.0, "never below 0"`, `def judge(times):
    best = min(times, key=lambda n: (times[n], n))
    n = max(times)
    fixed = None
    if n > 1:
        # t(n) = t(1) * (f + (1 - f) / n), solved for f
        fixed = (n * times[n] / times[1] - 1) / (n - 1)
        fixed = round(min(1.0, max(0.0, fixed)), 2)
    return {"best": best, "speedup": round(times[1] / times[best], 2), "fixed": fixed}`],
],
/* == end free-threading == */
/* == race-conditions == */
'race-conditions': [
  ["m", "Which steps does `n += 1` consist of when `n` is a global int?", ["One instruction that changes the int in place","Load n, load 1, add, store n","Lock n, add, unlock n","Copy n to the heap, add, compare"], 1, "An int cannot change. A new one is calculated and the name is bound to it. Between load and store another thread may store its own value."],
  ["m", "What is a lost update?", ["A thread that is never started","An exception that nobody sees","Two threads calculate from the same old value, and one result overwrites the other","A write that is still in the cache of the processor"], 2, "Both read 10, both write 9. Two sales happened, the counter shows one."],
  ["m", "Four threads run `n += 1` 300,000 times each on CPython 3.14 with the GIL, and the result is always right. What follows?", ["`+=` is guaranteed to be atomic since 3.10","Global variables have a lock of their own","Threads run one after the other","Nothing: the switch just never falls between load and store in this version"], 3, "It is a detail of the present interpreter. With a function call in the expression, or without the GIL, updates are lost."],
  ["m", "Why does `n += price()` lose updates where `n += 1` does not?", ["`n` is loaded before the call, and during the call another thread may run","Functions release the GIL when they return","`price` is a global name","The result of a function is not an int"], 0, "The left side is read first. The start of a Python function is a place where CPython may switch threads."],
  ["m", "Where can CPython 3.10 and later hand the GIL to another thread?", ["Between any two bytecodes","At function starts, at the jump back of a loop, after many calls, and while waiting","Only in `time.sleep`","Only when a thread ends"], 1, "Up to 3.9 the check came much more often. None of this is promised by the language."],
  ["m", "What does `sys.setswitchinterval(1e-6)` do for a test?", ["It creates new places where a switch is possible","It makes every operation atomic","It asks for switches more often, so that existing races show up more easily","It switches the GIL off"], 2, "The places stay the same. So a green run is still no proof."],
  ["m", "Which line is a check-then-act race on a dict that several threads use?", ["`value = d.get(key)`","`d[key] = 1`","`d.pop(key, None)`","`if key in d: del d[key]`"], 3, "Between the question and the deletion another thread may delete the key. Then there is a KeyError."],
  ["m", "Which single call gives each element of a shared list to exactly one thread?", ["`items[0]`","`items.pop()`","`items.copy()`","`items.index(x)`"], 1, "`pop()` reads and removes in one step. `items[0]` followed by `del` would be two."],
  ["m", "`setdefault(key, load(key))` replaces `if key not in d: d[key] = load(key)`. What is still not good?", ["`load` may run several times, because the argument is calculated before the call","The dict may be damaged","Two different values are stored one after the other","`setdefault` raises a KeyError"], 0, "Only one value is stored, that part is safe. If loading is expensive, you need a lock per key or a Future in the dict."],
  ["m", "What does the GIL protect?", ["Every rule that your program has","All lines inside a function","The inside of the interpreter, such as reference counts and the structure of lists","Files that two threads write"], 2, "A rule like “each seat is sold once” takes several steps. The GIL may change hands between them."],
  ["m", "What is the difference between a data race and a race condition?", ["They are two names for the same thing","A data race exists only in Python","A race condition always crashes the program","A data race is unordered access to the same memory; a race condition is a wrong result because of the order"], 3, "You can have a race condition without a data race: every access is locked, but the lock is released between check and action."],
  ["m", "Both threads lock each access: `with lock: ok = free > 0`, then `if ok:` and `with lock: free -= 1`. Is one seat sold only once?", ["Yes, every access is protected","No, the lock is free between the check and the action","Yes, if it is an RLock","No, because `free` is an int"], 1, "The lock has to surround both steps. The answer in `ok` is old as soon as the lock is released."],
  ["m", "Which data may threads read together without any guard?", ["A tuple of strings that nobody replaces","A list that one thread sorts","A dict that one thread fills","A generator"], 0, "What never changes cannot be seen half changed. A generator changes with every `next`."],
  ["m", "What happens if two threads call `next()` on the same generator at the same time, with the GIL?", ["Both get the same value","One waits until the other has finished","A ValueError “generator already executing” is possible","The generator is copied"], 2, "A generator does not wait. Python 3.15 has `threading.serialize_iterator`, which puts a lock around it."],
  ["m", "A thread loops over a shared dict while another one adds keys. What is the usual result?", ["The new keys are skipped silently, always","A deadlock","The dict is locked for the time of the loop","`RuntimeError: dictionary changed size during iteration`"], 3, "Copy it first, under the lock that the writers use too, and loop over the copy."],
  ["m", "How do you force a lost update in a test, every time?", ["With `time.sleep(0)` at the end of the thread","With a `threading.Barrier(2)` between reading and writing","With more threads","With daemon threads"], 1, "Both threads wait at the barrier until each of them has read the old value."],
  ["m", "Which statement about the free-threaded build is right?", ["`n += 1` is atomic there, because each int has a lock","Lists are damaged when two threads append","Threads run at the same moment, so `n += 1` on a shared name loses updates","Locks have no effect there"], 2, "The built-in containers have small locks of their own, so they stay intact. Read, calculate and write are still three steps."],
  ["m", "Which change removes the race completely instead of guarding it?", ["Each thread counts in a local variable, and the main thread adds the parts","A shorter switch interval","A second counter for checking","Reading the counter twice"], 0, "What is not shared needs no guard. This is also quicker, since nobody waits."],
  ["m", "`if not os.path.exists(p): open(p, \"w\")` is to create a file only once, also with several processes. What is right?", ["`threading.Lock()` around it","`os.access` instead of `exists`","`open(p, \"a\")`","`open(p, \"x\")` and catching FileExistsError"], 3, "With mode x the operating system checks and creates in one step. A threading lock only works inside one process."],
  ["m", "In a review you find a class with a lock, and one method that reads two attributes without it. What do you say?", ["Fine, reading is always safe","It may see one attribute before and one after a change, so it needs the same lock","Fine, as long as the attributes are ints","It needs a second lock for readers"], 1, "Each read alone is intact, but the pair may not fit together: the seat is gone and the takings are not yet there."],
  ["o", `def sell():
    global free
    free -= 1

import dis
wanted = ("LOAD_GLOBAL", "BINARY_OP", "STORE_GLOBAL")
print(*[i.opname for i in dis.get_instructions(sell) if i.opname in wanted])`, ["STORE_GLOBAL","BINARY_OP STORE_GLOBAL","LOAD_GLOBAL BINARY_OP STORE_GLOBAL","LOAD_GLOBAL STORE_GLOBAL BINARY_OP"], 2, "Reading, calculating and writing are separate instructions."],
  ["o", `n = 10
def price():
    global n
    n = 100
    return 1

n += price()
print(n)`, ["101","11","100","110"], 1, "`n` is read first, as 10. What the function stores is overwritten. Another thread during the call would lose its update in the same way."],
  ["o", `# two desks, played by hand
free = 10
a = free
b = free
free = a - 1
free = b - 1
print(free)`, ["8","10","7","9"], 3, "Both read 10 before anybody wrote. One of the two sales is lost."],
  ["o", `seats = {"A1": "free"}
def desk(name):
    if seats["A1"] == "free":
        yield
        seats["A1"] = name
        yield
anna, ben = desk("Anna"), desk("Ben")
next(anna); next(ben); next(anna); next(ben)
print(seats["A1"])`, ["Ben","Anna","free","KeyError: 'A1'"], 0, "Both saw “free” before one of them acted. The generators play two threads that are interrupted after the check."],
  ["o", `seats = [7]
sold = []
for desk in ("Anna", "Ben"):
    try:
        sold.append((desk, seats.pop()))
    except IndexError:
        sold.append((desk, None))
print(sold)`, ["[('Anna', 7), ('Ben', 7)]","[('Anna', 7), ('Ben', None)]","[('Anna', None), ('Ben', 7)]","IndexError: pop from empty list"], 1, "`pop()` checks and takes in one step. The second desk gets the refusal."],
  ["o", `d = {"a": 1}
try:
    for k in d:
        d[k + "x"] = 2
except RuntimeError as e:
    print(e)`, ["dictionary keys changed during iteration","maximum recursion depth exceeded","dictionary changed size during iteration","generator already executing"], 2, "It does not matter whether the same thread or another one adds the key. The loop notices the new size."],
  ["o", `def load():
    print("load", end=" ")
    return 5
cache = {"k": 1}
print(cache.setdefault("k", load()))`, ["1","5","load 5","load 1"], 3, "The argument is calculated before the call, even if the key exists. Storing is safe, but the work is done for nothing."],
  ["o", `def numbers():
    yield next(g)
g = numbers()
try:
    next(g)
except ValueError as e:
    print(e)`, ["generator already executing","generator ignored GeneratorExit","StopIteration","maximum recursion depth exceeded"], 0, "A generator that is running cannot be entered again. Two threads on one generator get the same error."],
  ["o", `import threading
n, gap = 0, threading.Barrier(3)
def add():
    global n
    seen = n
    gap.wait()
    n = seen + 1
ts = [threading.Thread(target=add) for _ in range(3)]
for t in ts: t.start()
for t in ts: t.join()
print(n)`, ["3","1","0","2"], 1, "All three read 0 and only then go on. All three write 1.", {"local":"starts threads"}],
  ["o", `import threading
n, lock = 0, threading.Lock()
def add():
    global n
    for _ in range(1000):
        with lock:
            n = n + int("1")
ts = [threading.Thread(target=add) for _ in range(4)]
for t in ts: t.start()
for t in ts: t.join()
print(n)`, ["1000","a different number each time","4000","1"], 2, "The lock surrounds reading and writing. So the call in the middle does no harm.", {"local":"starts threads"}],
  ["o", `import threading
items, got = list(range(100)), []
def take():
    while True:
        try:
            got.append(items.pop())
        except IndexError:
            return
ts = [threading.Thread(target=take) for _ in range(5)]
for t in ts: t.start()
for t in ts: t.join()
print(len(got), len(set(got)), items)`, ["500 100 []","100 99 []","a different result each time","100 100 []"], 3, "`pop` and `append` are single steps on a list. Every number is taken exactly once, only the order is open.", {"local":"starts threads"}],
  ["o", `import threading
free, lock, bank = 1, threading.Lock(), threading.Barrier(2)
def desk():
    global free
    with lock:
        ok = free > 0
    bank.wait()
    if ok:
        with lock:
            free -= 1
ts = [threading.Thread(target=desk) for _ in range(2)]
for t in ts: t.start()
for t in ts: t.join()
print(free)`, ["-1","0","1","the program hangs"], 0, "Every access is locked, but not the pair of check and action. The answer in `ok` is old after the barrier.", {"local":"starts threads"}],
  ["t", "A counter shows too few page views in production, but never in your tests. How do you explain it and what do you do?", "The increment is read, modify, write. In the test there is little competition, or the expression happens to contain no place for a thread switch, as with `n += 1` on CPython 3.10 and later. In production a call lies between reading and writing, or there are several processes with a counter each. I look for all places that touch the counter, put a Barrier into the gap to prove the race in a test, and then guard it with one lock, or let each thread count alone and add up the parts."],
  ["t", "Is `n += 1` atomic in Python?", "No. It is compiled to load, add and store, and the language promises nothing about them. In CPython from 3.10 on a thread switch happens only at function starts, loop jumps and calls, so for a plain global or attribute you will usually see no lost update. That is luck of the version: with a property, a call in the expression or the free-threaded build updates disappear. In code that has to be right I use a lock or do not share the counter."],
  ["t", "Explain check-then-act with an example that has nothing to do with threads.", "A sign-up page asks the database whether the user name is free and then inserts it. Two requests, perhaps on two servers, both get “free” and both insert. A lock in Python does not help, because it only works inside one process. The check has to be part of the action: a unique constraint in the database, and the program handles the error that the second insert gets. The same goes for files, where `open(path, \"x\")` creates or refuses in one step."],
  ["t", "Which operations on a dict can you use from several threads without a lock, and where is the limit?", "Reading a key, `d[key] = value`, `pop(key, default)` and `setdefault` are each one step if the keys are of built-in types such as str or int. The documentation states it, for the free-threaded build as well. The limit is the second operation: `d[k] = d[k] + 1`, `if k in d: del d[k]` and loops are several steps. Keys with their own `__eq__` or `__hash__` run Python code in the middle. For all of these I need a lock around the whole sequence."],
  ["t", "How would you write a test that proves that your repair of a race works?", "I need control over the order. I put a `Barrier` into the gap, usually through a function that the code receives, such as the call to the bank. The test starts two threads, both read, both wait, both write, and with the old code the assertion fails every time. After the repair the check and the action are one step, the barrier lies outside, and the test is green. In addition I run a stress test with a tiny switch interval and check a sum that must always hold, but I treat its success only as a hint."],
  ["t", "What is the difference between a data race and a race condition, and which one matters in Python?", "A data race means that two threads access the same memory without any order, and at least one writes. In C this is undefined behaviour and can damage memory. In Python code the interpreter prevents it, through the GIL or through the small locks in the free-threaded build. A race condition is a mistake in the logic: the result depends on the order. It is possible even if every access is locked, namely when the lock is released between check and action. This is the one Python programmers have to deal with."],
  ["t", "A colleague removes a lock: “With the GIL it is not necessary, and my stress test is green.” What do you answer?", "The GIL protects the interpreter, not our rule, which needs several steps. The test is green because CPython at present does not switch at this place. That can change with the next version, as it did with 3.10, or with a harmless edit, for example when a constant becomes a function call. In the free-threaded build it fails at once. An uncontended lock costs well under a microsecond. I would keep it and write next to it which data it protects."],
  ["t", "How can you design a program so that it hardly needs locks?", "First, share nothing: each thread works on its own part and returns a result, which the main thread combines, for example with `pool.map` and `sum`. Second, share only what does not change: tuples, frozen dataclasses, a configuration that is replaced as a whole by binding the name again. Third, give changing data one owner: a single thread holds it, and the others send messages through a `queue.Queue`. Only what is left, usually a small cache or a counter, gets a lock in the same class as the data."],
  ["t", "Two threads fill a cache with `if key not in cache: cache[key] = load(key)`. Is that a bug?", "It depends on what loading means. The dict stays intact, and the last value wins. If `load` is cheap and always returns the same, the double work is harmless, and leaving out the lock is a reasonable decision that deserves a comment. If it is expensive, a slow query is sent by all threads at once when the entry is missing. If it has side effects or the objects must be identical, it is simply wrong. Then I use a lock per key, or I store a Future under the lock and let the others wait for its result."],
  ["t", "Which places do you look at first when you review old code for races?", "I search for what threads share: module globals, class attributes, mutable default arguments, singletons, caches, files, and the attributes of any object that is passed to several threads. For each one I ask who writes. If somebody does, I look for the two patterns: read, modify, write and check, then act. Then I check that all accesses, reads too, use the same lock, and that nothing slow such as a network call happens inside it. Lazy initialisation, `if self._conn is None`, is found nearly every time."],
  ["c", "A box office", "Write `class BoxOffice` with `BoxOffice(seats)`, `sell(price)` and `totals()`. `sell` removes the first seat, adds the price to the takings and returns the seat, or returns None when nothing is left. `totals()` returns `(seats left, takings)`, and the two always fit together. All of it may be called from many threads.", `class BoxOffice:
    def __init__(self, seats):
        self.seats, self.takings = list(seats), 0
    def sell(self, price):
        if self.seats:
            seat = self.seats[0]
            total = self.takings + int(price)
            del self.seats[0]
            self.takings = total
            return seat
    def totals(self):
        return len(self.seats), self.takings`, `import sys, threading, time
class Price(int):                       # a price that takes its time: the gap gets wide
    def __int__(self):
        time.sleep(0.01)
        return 10
    def __radd__(self, other):
        time.sleep(0.01)
        return other + 10
small, sold, begin = BoxOffice("abcdef"), [], threading.Barrier(3)
def two():
    begin.wait()
    for _ in range(2):
        sold.append(small.sell(Price(10)))
ts = [threading.Thread(target=two) for _ in range(3)]
for t in ts: t.start()
for t in ts: t.join()
assert sorted(sold) == list("abcdef"), f"a seat was sold twice: {sorted(sold)}"
assert small.totals() == (0, 60), small.totals()
old = sys.getswitchinterval()
sys.setswitchinterval(1e-6)
try:
    for _ in range(5):
        office, got, wrong, stop = BoxOffice(range(3000)), [], [], threading.Event()
        def desk():
            while (seat := office.sell("10")) is not None:
                got.append(seat)
        def watch():
            while not stop.is_set():
                left, money = office.totals()
                if (3000 - left) * 10 != money:
                    wrong.append((left, money))
        w = threading.Thread(target=watch)
        ts = [threading.Thread(target=desk) for _ in range(4)]
        w.start()
        for t in ts: t.start()
        for t in ts: t.join()
        stop.set(); w.join()
        assert sorted(got) == list(range(3000)), "a seat was sold twice or lost"
        assert office.totals() == (0, 30000), office.totals()
        assert not wrong, "totals() saw a half-done sale"
finally:
    sys.setswitchinterval(old)
assert BoxOffice([]).sell(5) is None`, `import threading

class BoxOffice:
    def __init__(self, seats):
        self._seats, self._takings = list(seats), 0
        self._lock = threading.Lock()
    def sell(self, price):
        price = int(price)
        with self._lock:
            if not self._seats:
                return None
            self._takings += price
            return self._seats.pop(0)
    def totals(self):
        with self._lock:
            return len(self._seats), self._takings`, {"local":"starts threads"}],
  ["c", "Load once", "Write `class Once` for a cache: `Once(load)` and `get(key)`. For each key `load(key)` runs at most once, even if many threads ask at the same time; all get the same object. Different keys must not wait for each other. If `load` raises an exception, the caller gets it, and the next call tries again.", `class Once:
    def __init__(self, load):
        self.load, self.data = load, {}
    def get(self, key):
        if key not in self.data:
            self.data[key] = self.load(key)
        return self.data[key]`, `import threading, time
calls, begin = [], threading.Barrier(9)
def load(key):
    calls.append(key)
    if len(calls) == 1:
        begin.wait(5)                   # goes on when all eight others are about to ask
    time.sleep(0.2)
    return [key]
def ask_a():
    if threading.current_thread() is not ts[0]:
        begin.wait()
    got.append(cache.get("a"))
cache, got = Once(load), []
ts = [threading.Thread(target=ask_a) for _ in range(9)]
for t in ts: t.start()
for t in ts: t.join()
assert calls == ["a"], f"loaded {len(calls)} times"
assert all(g is got[0] for g in got) and got[0] == ["a"]
both = threading.Barrier(2, timeout=2)
def meet(key):
    both.wait()                         # passes only if two keys are loaded at the same time
    return key
cache2, res = Once(meet), []
def ask(k):
    try:
        res.append(cache2.get(k))
    except threading.BrokenBarrierError:
        res.append("waited")
ts = [threading.Thread(target=ask, args=(k,)) for k in "xy"]
for t in ts: t.start()
for t in ts: t.join()
assert sorted(res) == ["x", "y"], "different keys must not wait for each other"
tries = []
def flaky(key):
    tries.append(key)
    if len(tries) == 1:
        raise OSError("no answer")
    return 42
c = Once(flaky)
try:
    c.get(1)
except OSError:
    pass
else:
    raise AssertionError("the error must reach the caller")
assert c.get(1) == 42 and c.get(1) == 42 and tries == [1, 1]`, `import threading

class Once:
    def __init__(self, load):
        self._load, self._data = load, {}
        self._locks, self._guard = {}, threading.Lock()
    def get(self, key):
        with self._guard:                       # short: only find the lock for this key
            lock = self._locks.setdefault(key, threading.Lock())
        with lock:
            if key not in self._data:
                self._data[key] = self._load(key)
            return self._data[key]`, {"local":"starts threads"}],
  ["c", "Every mixture", "Show that a race needs only a few steps. Write `outcomes(a, b, state)`: `a` and `b` are lists of steps, each a function that changes the dict `state`. Try every mixture in which the order inside `a` and inside `b` is kept, each time with a fresh copy of `state`, and return a dict from the final value of `state[\"free\"]` to the number of mixtures that lead to it.", `def outcomes(a, b, state):
    s = dict(state)
    for step in a + b:
        step(s)
    return {s["free"]: 1}`, `def desk(name):
    def read(s): s[name] = s["free"]
    def write(s): s["free"] = s[name] - 1
    return [read, write]
assert outcomes(desk("anna"), desk("ben"), {"free": 10}) == {8: 2, 9: 4}
start = {"free": 10}
def sell(s): s["free"] -= 1
assert outcomes([sell], [sell], start) == {8: 2}
assert start == {"free": 10}, "work on a copy"
def nothing(s): pass
long = [nothing] + desk("a") + [nothing]
other = [nothing] + desk("b") + [nothing]
res = outcomes(long, other, {"free": 10})
assert sum(res.values()) == 70, "4 and 4 steps can be mixed in 70 ways"
assert outcomes([], [sell], start) == {9: 1}`, `from itertools import combinations

def outcomes(a, b, state):
    n, result = len(a) + len(b), {}
    for places in combinations(range(n), len(a)):    # which positions belong to a
        s, left, right = dict(state), iter(a), iter(b)
        for i in range(n):
            next(left if i in places else right)(s)
        result[s["free"]] = result.get(s["free"], 0) + 1
    return result`],
],
/* == end race-conditions == */
};
