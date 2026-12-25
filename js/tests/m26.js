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
        return len(self.seats), self.takings`, `import sys, threading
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
calls = []
def load(key):
    calls.append(key)
    time.sleep(0.05)
    return [key]
cache, got = Once(load), []
ts = [threading.Thread(target=lambda: got.append(cache.get("a"))) for _ in range(8)]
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
