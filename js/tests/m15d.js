// Test Yourself bank: Module “Complete Design Patterns” Complete Design Patterns, part D (behavioural 7-11).
export default {
/* == dp-observer == */
'dp-observer': [
  ["m", "What is the intent of Observer?", ["Undo requests","Swap algorithms","Share state","Define a one-to-many dependency so dependents are notified when one object changes"], 3, "One source changes, and everybody who asked for it is told."],
  ["m", "What does the subject know about its observers?", ["Their concrete classes","Nothing at all","Only that they implement the observer interface (update)","Their internals"], 2, "The source knows only that they can be called, not who they are."],
  ["m", "Why iterate over a copy of the observer list in notify()?", ["Speed","Thread safety guarantee","So observers can detach during notification safely","Python requires it"], 2, "If somebody leaves during the round, the list moves up and the next one would be skipped."],
  ["m", "In the push model the subject…", ["sends only “changed”","sends the data observers need in the event","calls observers twice","polls observers"], 1, "The event brings all it takes to understand it, best as a frozen object."],
  ["m", "A drawback of the pull model is…", ["large events","observers couple to the subject’s API and may read state that changed again","no notifications","memory leaks"], 1, "Whoever reads later reads a value that belongs to the next change."],
  ["m", "The lapsed listener problem is…", ["slow observers","missing events","subjects keeping unused observers alive (memory leak) and still notifying them","duplicate events"], 2, "The list refers to the listener, so it can never be freed. Leave the list, or use weak references."],
  ["m", "Which tool stores bound-method observers weakly?", ["weakref.WeakSet","weakref.WeakMethod","copy.copy","functools.cache"], 1, "Each access to a method makes a new small object; WeakMethod looks at the instance instead."],
  ["m", "If observer 2 raises, by default…", ["others still run","it is ignored","observers 3..n never run and the exception reaches the caller","the subject retries"], 2, "Use one try per listener, and log the error instead of swallowing it."],
  ["m", "Should observers rely on notification order?", ["Yes","No; make order explicit (priorities) if it truly matters","Only in Python","Only for logging"], 1, "If the order matters, it is one process with steps, not several listeners."],
  ["m", "Slow observers (sending email) should…", ["block the subject","be removed","be offloaded to a queue, thread pool or async task","be run twice"], 2, "send() waits for the last listener. Slow ones should only take a note."],
  ["m", "Why publish events after a database commit?", ["Speed","So observers never react to changes that are rolled back","Python requires it","For logging only"], 1, "Before the commit everything may still be rolled back. Django offers transaction.on_commit."],
  ["m", "An event bus keyed by event type gives…", ["less typing","discoverability and type safety compared with string topics","slower dispatch","no decoupling"], 1, "A slip in a class name raises NameError, a slip in a text is just silence."],
  ["m", "Observer vs publish/subscribe?", ["Same","Observer has a broker","Pub/sub has no subscribers","Pub/sub puts a broker between publishers and subscribers"], 3, "With a broker both sides may run on different computers and at different times."],
  ["m", "Observer vs Mediator?", ["Same","Mediator broadcasts","Observer coordinates","Observers decide their own reactions; a mediator decides centrally"], 3, "The question is always: where does the rule stand?"],
  ["m", "Django’s post_save signal is…", ["a Visitor","Builder","Flyweight","Observer"], 3, "Receivers enter themselves and are called after each save."],
  ["m", "asyncio Future.add_done_callback is…", ["Proxy","Memento","Bridge","Observer"], 3, "You leave a function, and it is called when the result is there."],
  ["m", "Events vs commands?", ["Same","Events may be rejected","Events are facts that happened; commands are intents that may fail","Commands are broadcast"], 2, "An event cannot be refused, a command can."],
  ["m", "What is a cascade?", ["A list","A broker","A filter","An observer changing the subject, triggering further notifications"], 3, "Report only real changes, or put events caused by events into a queue."],
  ["m", "Which is a benefit of Observer?", ["Explicit control flow","New reactions without modifying the subject (open/closed)","Guaranteed order","No memory use"], 1, "The source does not change when a new listener comes."],
  ["m", "LangChain callback handlers (on_llm_start, on_tool_end) are…", ["Visitors","Observers used for tracing and streaming","Builders","Mementos"], 1, "The chain reports each step, and the tracer listens."],
  ["o", `class Subject:
    def __init__(self): self.obs = []
    def attach(self, o): self.obs.append(o)
    def notify(self, e):
        for o in list(self.obs): o(e)
s = Subject()
got = []
s.attach(lambda e: got.append(("a", e)))
s.attach(lambda e: got.append(("b", e)))
s.notify(1)
print(got)`, ["[('a', 1), ('b', 1)]","[('a', 1)]","[('b', 1), ('a', 1)]","[]"], 0, "All listeners are called, in the order of entering."],
  ["o", `people, got = [], []
def once(e): got.append("lind"); people.remove(once)
people += [once, lambda e: got.append("mia"), lambda e: got.append("tom")]
for f in people:
    f("rye")
print(got)`, ["['lind', 'tom']","['lind', 'mia', 'tom']","['lind']","ValueError"], 0, "After the removal mia stands at index 0, but the loop goes on at index 1. A copy helps."],
  ["o", `class Subject:
    def __init__(self): self.obs = []
    def notify(self):
        for o in list(self.obs): o(self)
class Once:
    def __init__(self): self.calls = 0
    def __call__(self, s):
        self.calls += 1
        s.obs.remove(self)
s = Subject(); o = Once(); s.obs.append(o)
s.notify(); s.notify()
print(o.calls, len(s.obs))`, ["1 0","2 0","1 1","ValueError"], 0, "Detaching during notify is safe with a copy."],
  ["o", `import weakref
class L:
    def on(self, e): return e
ws = weakref.WeakSet()
a = L(); ws.add(a)
n1 = len(ws)
del a
print(n1, len(ws))`, ["1 1","0 0","1 0","TypeError"], 2, "A WeakSet does not keep its members alive."],
  ["o", `import weakref
class L:
    def on(self): return "hi"
l = L()
r1 = weakref.ref(l.on)
r2 = weakref.WeakMethod(l.on)
print(r1() is None, r2()())`, ["False hi","True None","True hi","TypeError"], 2, "A plain weakref to a bound method dies at once; WeakMethod works."],
  ["o", `from collections import defaultdict
from dataclasses import dataclass
@dataclass(frozen=True)
class Paid:
    order: int
@dataclass(frozen=True)
class Sent:
    order: int
bus = defaultdict(list)
bus[Paid].append(lambda e: f"mail {e.order}")
bus[Paid].append(lambda e: f"points {e.order}")
def publish(e): return [f(e) for f in bus[type(e)]]
print(publish(Paid(1)), publish(Sent(1)))`, ["['mail 1', 'points 1'] ['mail 1', 'points 1']","KeyError","['mail 1'] ['points 1']","['mail 1', 'points 1'] []"], 3, "The type of the event is the key. An event without listeners is no error."],
  ["o", `class Model:
    def __init__(self): self._v, self.log = 0, []
    @property
    def v(self): return self._v
    @v.setter
    def v(self, new):
        if new != self._v:
            self.log.append((self._v, new)); self._v = new
m = Model()
m.v = 3; m.v = 3; m.v = 5
print(m.log)`, ["[(0, 3), (3, 5)]","[(0, 3), (3, 3), (3, 5)]","[(0, 5)]","[]"], 0, "The comparison keeps back messages in which nothing has changed."],
  ["o", `events = []
class S:
    def __init__(self): self.v, self.obs = 0, []
    def set(self, v):
        self.v = v
        for o in list(self.obs): o(self)
def clamp(s):
    events.append(s.v)
    if s.v > 10:
        s.set(10)
s = S(); s.obs.append(clamp)
s.set(15)
print(s.v, events)`, ["10 [15, 10]","15 [15]","10 [10]","RecursionError"], 0, "A cascade: the observer changed the subject, causing a second notification."],
  ["o", `class Oven:
    def __init__(self): self._breads, self.log = [], []
    @property
    def breads(self): return self._breads
    @breads.setter
    def breads(self, new): self._breads = new; self.log.append(len(new))
o = Oven()
o.breads = ["rye"]
o.breads.append("oat")
o.breads = o.breads + ["corn"]
print(o.log)`, ["[1, 3]","[1, 2, 3]","[1]","[1, 2]"], 0, "append() changes the list inside and is no assignment, so the setter does not run."],
  ["o", `from concurrent.futures import Future
fut = Future()
seen = []
fut.add_done_callback(lambda f: seen.append(f.result() * 2))
before = len(seen)
fut.set_result(21)
fut.add_done_callback(lambda f: seen.append("late"))
print(before, seen)`, ["0 [42, 'late']","0 [42]","1 [42, 'late']","0 []"], 0, "The callback runs when the result arrives. Whoever enters afterwards is called at once."],
  ["o", `class Stock:
    def __init__(self): self.subs = {}
    def subscribe(self, sym, fn): self.subs.setdefault(sym, []).append(fn)
    def tick(self, sym, price):
        return [fn(price) for fn in self.subs.get(sym, [])]
s = Stock()
s.subscribe("ACME", lambda p: p * 2)
print(s.tick("ACME", 5), s.tick("XYZ", 5))`, ["[10] []","[10] [10]","[] []","KeyError"], 0, "Only those who asked for this topic are called."],
  ["o", `import logging, io
buf1, buf2 = io.StringIO(), io.StringIO()
log = logging.getLogger("obs-demo")
log.propagate = False
log.setLevel(logging.INFO)
log.addHandler(logging.StreamHandler(buf1))
log.addHandler(logging.StreamHandler(buf2))
log.info("paid")
print(buf1.getvalue().strip(), buf2.getvalue().strip())`, ["paid","INFO paid","","paid paid"], 3, "The logger passes each record to both handlers."],
  ["t", "Explain the Observer pattern and its participants.", "Observer defines a one-to-many dependency so that when one object (the subject) changes state, all its dependents (observers) are notified automatically. Participants: Subject (keeps a list of observers; attach, detach, notify), Observer (update interface), ConcreteSubject (holds the state and calls notify on change) and ConcreteObserver (reacts, possibly querying the subject). Observers subscribe and unsubscribe at run time; the subject depends only on the observer interface."],
  ["t", "Compare the push and pull models.", "In the push model the subject sends observers everything they might need in the notification, typically an immutable event object; observers stay independent of the subject’s API, and events can be logged, queued and sent across processes, but the subject must anticipate observers’ needs. In the pull model the subject sends a minimal notice and observers query it; flexible, but observers couple to the subject’s interface and may read state that has changed again. Modern systems mostly push immutable events."],
  ["t", "What is the lapsed listener problem and how do you prevent it?", "A subject holds strong references to its observers, so observers that should have died (closed windows, finished handlers) stay alive and keep receiving events, leaking memory and causing surprising behaviour. Prevent it by always detaching (context managers or try/finally around subscriptions) or by storing observers weakly: weakref.WeakSet for objects and weakref.WeakMethod for bound methods, so dead entries disappear automatically. Django signals use weak references by default."],
  ["t", "How should a source deal with listeners that fail, that are slow, or that depend on an order?", "Failing: call each listener in its own try, log the error with the listener’s name and go on; return the errors or raise an ExceptionGroup if the caller must know. Never swallow them silently. Slow: send() waits for the last listener, so a slow one only puts the event into a queue, a thread pool or a task and returns; the queue gets a limit. Order: do not promise one. If B must come after A, make it one listener with two steps, or let A publish a second event that B listens to."],
  ["t", "Write a Pythonic event bus design.", "Use frozen dataclasses for events (OrderPaid(order_id, amount)). The bus holds a dict mapping event types to lists of handler callables; a decorator @bus.on(OrderPaid) registers handlers; bus.publish(event) looks up type(event) and calls handlers over a copy of the list, isolating failures and logging them. Optionally support async handlers, weak references, and an outbox that publishes after commit. Domain code only calls bus.publish."],
  ["t", "Compare Observer, publish/subscribe and Mediator.", "Classic Observer: the subject holds references to its observers and calls them directly, usually synchronously in-process. Publish/subscribe: a broker or bus sits between publishers and subscribers who know only topics, adding decoupling, persistence, delivery guarantees and cross-process distribution. Mediator: colleagues talk to a central coordinator that decides what happens; observers instead decide their own reactions with no coordinator."],
  ["t", "Give real-world examples of Observer.", "Django signals (post_save, request_finished), SQLAlchemy events, the logging module notifying handlers, asyncio Future.add_done_callback and concurrent.futures callbacks, GUI signals and slots (Qt, tkinter bindings), watchdog file-system observers, webhooks, Kafka/RabbitMQ/Redis pub/sub, WebSocket broadcasts, and LangChain callback handlers used for tracing and streaming."],
  ["t", "What are the consequences of Observer?", "Benefits: loose coupling between subject and observers, open/closed (new reactions without touching the subject), broadcast communication and dynamic subscription. Costs: implicit control flow that is hard to follow (who reacts to this?), unexpected cascades of updates, memory leaks from lapsed listeners, and questions about error handling and ordering. Logging events and making subscriptions discoverable mitigate the costs."],
  ["t", "Why should events be published only after the commit, and which gap remains?", "Before the commit the transaction can still be rolled back; then a mail has gone out for an order that does not exist. A fast worker may also look for the row before it is visible. So collect the events during the transaction and publish them afterwards, for example with Django’s transaction.on_commit. The gap: a crash between commit and publishing loses the event. If that is not acceptable, write the event into an outbox table in the same transaction and let another process send it; receivers must then cope with duplicates."],
  ["t", "Explain the difference between events and commands.", "A command expresses intent (PlaceOrder): it is addressed to one handler, may be validated and rejected, and is named in the imperative. An event expresses a fact that already happened (OrderPlaced): it is broadcast to any number of observers, cannot be rejected, and is named in the past tense. Systems typically handle a command, change state, then publish events that observers react to."],
  ["c", "Subject with safe notify and weak observers", "Write `Subject` with `attach(observer)` (no duplicates), `detach(observer)`, and `notify(event)` that calls `observer.update(event)` on a COPY of the list, catches exceptions per observer and returns a list of `(observer_class_name, error_message)` for failures. Observers must be held weakly (they disappear when no longer referenced elsewhere). `count()` returns live observers.", `class Subject:
    def __init__(self): self.observers = []
    def attach(self, o): self.observers.append(o)
    def detach(self, o): self.observers.remove(o)
    def notify(self, event):
        for o in self.observers:
            o.update(event)
        return []
    def count(self): return len(self.observers)`, `import gc
class Log:
    def __init__(self): self.seen = []
    def update(self, e): self.seen.append(e)
class Bad:
    def update(self, e): raise RuntimeError("boom")
class Leaver:
    def __init__(self, s): self.s = s
    def update(self, e): self.s.detach(self)
s = Subject()
log, bad = Log(), Bad()
s.attach(log); s.attach(log); s.attach(bad)
leaver = Leaver(s); s.attach(leaver)
assert s.notify("e1") == [("Bad", "boom")]
assert log.seen == ["e1"] and s.count() == 2
del bad
gc.collect()
assert s.count() == 1
assert s.notify("e2") == [] and log.seen == ["e1", "e2"]`, `import weakref

class Subject:
    def __init__(self): self._observers = weakref.WeakSet()
    def attach(self, o): self._observers.add(o)
    def detach(self, o): self._observers.discard(o)
    def notify(self, event):
        errors = []
        for o in list(self._observers):
            try:
                o.update(event)
            except Exception as e:
                errors.append((type(o).__name__, str(e)))
        return errors
    def count(self): return len(self._observers)`],
  ["c", "Typed event bus with after-commit publishing", "Write `Bus` with `on(event_type)` decorator, `publish(event)` (calls handlers registered for `type(event)` and returns their results in registration order), and a `Transaction` context manager created by `bus.transaction()` that buffers publishes made through `tx.publish(event)` and only publishes them when the block exits WITHOUT an exception (discarding them otherwise).", `class Bus:
    def __init__(self): self.handlers = {}
    def on(self, t):
        def deco(fn): return fn
        return deco
    def publish(self, event): return []
    def transaction(self): return self`, `from dataclasses import dataclass
@dataclass(frozen=True)
class Paid:
    order: str
bus = Bus()
sent = []
@bus.on(Paid)
def email(e): sent.append("email " + e.order); return "e"
@bus.on(Paid)
def points(e): sent.append("points " + e.order); return "p"
assert bus.publish(Paid("o1")) == ["e", "p"]
with bus.transaction() as tx:
    tx.publish(Paid("o2"))
    assert sent == ["email o1", "points o1"]
assert sent[-2:] == ["email o2", "points o2"]
try:
    with bus.transaction() as tx:
        tx.publish(Paid("o3"))
        raise ValueError("rollback")
except ValueError:
    pass
assert not any("o3" in s for s in sent)`, `from collections import defaultdict

class Transaction:
    def __init__(self, bus): self.bus, self.buffer = bus, []
    def publish(self, event): self.buffer.append(event)
    def __enter__(self): return self
    def __exit__(self, exc_type, exc, tb):
        if exc_type is None:
            for e in self.buffer:
                self.bus.publish(e)
        self.buffer.clear()
        return False

class Bus:
    def __init__(self): self.handlers = defaultdict(list)
    def on(self, t):
        def deco(fn):
            self.handlers[t].append(fn)
            return fn
        return deco
    def publish(self, event):
        return [h(event) for h in list(self.handlers[type(event)])]
    def transaction(self): return Transaction(self)`],
  ["c", "Observable property", "Write a descriptor `Observable` used as a class attribute (`price = Observable()`) that stores the value per instance and, on assignment, calls every callback registered with `obj.watch(name, callback)` as `callback(old, new)` only when the value actually changes. Provide a mixin `Watchable` implementing `watch`. Initial value before any assignment is None.", `class Observable:
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, objtype=None): return obj.__dict__.get(self.name)
    def __set__(self, obj, value): obj.__dict__[self.name] = value

class Watchable:
    def watch(self, name, callback): pass`, `class Product(Watchable):
    price = Observable()
    stock = Observable()
p = Product()
log = []
p.watch("price", lambda o, n: log.append(("price", o, n)))
p.price = 10; p.price = 10; p.price = 12; p.stock = 3
assert log == [("price", None, 10), ("price", 10, 12)]
q = Product()
q.price = 1
assert log == [("price", None, 10), ("price", 10, 12)]
assert p.price == 12 and q.price == 1 and p.stock == 3`, `class Observable:
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return obj.__dict__.get(self.name)
    def __set__(self, obj, value):
        old = obj.__dict__.get(self.name)
        obj.__dict__[self.name] = value
        if old != value:
            for cb in obj.__dict__.get("_watchers", {}).get(self.name, []):
                cb(old, value)

class Watchable:
    def watch(self, name, callback):
        self.__dict__.setdefault("_watchers", {}).setdefault(name, []).append(callback)`],
],
/* == end dp-observer == */
/* == dp-state == */
'dp-state': [
  ["m", "What is the intent of State?", ["Swap algorithms chosen by clients","Let an object change behaviour when its internal state changes","Snapshot state","Notify observers"], 1, "It passes each request on to the object for its present state."],
  ["m", "What smell does State remove?", ["Long parameter lists","Deep inheritance","Global variables","Status if/elif chains repeated in every method"], 3, "The same question “which status?” in every method is the sign."],
  ["m", "In the State pattern, who usually performs transitions?", ["The client","A global function","The state objects (via the context)","The database"], 2, "A state knows its successor and sets it on the order."],
  ["m", "Why does the context pass itself to state methods?", ["For speed","So states can read data and trigger transitions on it","Python requires it","To copy it"], 1, "The state holds no data of its own, so it needs the order to work on."],
  ["m", "A base state that rejects every operation lets concrete states…", ["do nothing","override only what they allow","avoid transitions","skip the context"], 1, "What you forget is then forbidden and not accidentally allowed."],
  ["m", "When is a transition table better than state classes?", ["Never","When behaviour differs a lot","Always","When states differ mainly in which transitions are allowed"], 3, "If a state class says only “go there”, a line in a dict says the same."],
  ["m", "A guard in a state machine is…", ["a lock","a logger","an observer","a condition that must hold for a transition (e.g. an address before shipping)"], 3, "It only looks. The transition happens when it says yes."],
  ["m", "Stateless state objects can be…", ["never shared","copied per call","pickled into rows","shared by every context (flyweights)"], 3, "One object can serve a million orders, as with Flyweight."],
  ["m", "What should you persist for an order’s state?", ["The pickled state object","Nothing","The class object","The state name / enum value"], 3, "Never the position in a list: a new state in between would move all the others."],
  ["m", "How do you prevent two processes paying the same order?", ["An in-memory flag","A conditional UPDATE (… WHERE status = pending) or a row lock","A bigger server","A singleton"], 1, "The row count tells who was first. A check in memory leaves a gap."],
  ["m", "State vs Strategy?", ["Same","Strategy is chosen by the client; states switch themselves as the lifecycle progresses","Strategy switches itself","State is chosen by config only"], 1, "Ask who chooses: the caller, or the thing itself because something happened?"],
  ["m", "Writing order.status = \"shipped\" directly…", ["is the intended API","bypasses every rule of the machine","is required for persistence","is a guard"], 1, "Offer events such as pay() and send(), and make the status read-only."],
  ["m", "State explosion happens when…", ["there are two states","independent dimensions are combined into one machine","states are shared","tables are used"], 1, "Payment and delivery are two machines: 3 + 3 states instead of 3 × 3."],
  ["m", "Storing one order’s tracking number on a shared state object…", ["is efficient","is required","leaks data between orders","is a guard"], 2, "The object is shared by all orders, so its data are too."],
  ["m", "The GoF example for State is…", ["a text editor","a payroll system","a TCP connection","a compiler"], 2, "A packet means something different in each state of the connection."],
  ["m", "An LLM agent loop (plan → act → observe → decide) is…", ["a flyweight","a state machine","a singleton","a facade"], 1, "Each step has known successors, and the loop needs a limit."],
  ["m", "Which library implements Django model state machines?", ["django-rest-framework","celery","django-fsm","pytest"], 2, "It marks the methods of a model as transitions with a decorator."],
  ["m", "Idempotent transitions help because…", ["they are faster","they remove states","retries do not double-apply (paying twice with the same payment id is a no-op)","they avoid persistence"], 2, "The same event with the same number changes nothing the second time."],
  ["m", "Which is a cost of State?", ["More conditionals","No encapsulation","Slower dispatch than polling","More classes and transitions spread across them"], 3, "With classes the arrows are scattered; a table shows them at one place."],
  ["m", "A state machine with no way out of “on hold” has…", ["a guard","a cascade","a missing transition (dead end)","an observer"], 2, "In the table states × events its whole row is empty."],
  ["o", `class St:
    name = "?"
    def pay(self, o): raise ValueError(f"cannot pay a {self.name} order")
class Pending(St):
    name = "pending"
    def pay(self, o): o.state = PAID
class Paid(St):
    name = "paid"
PAID = Paid()
class Order:
    def __init__(self): self.state = Pending()
    def pay(self): self.state.pay(self)
o = Order(); o.pay()
try:
    o.pay()
except ValueError as e:
    print(o.state.name, "|", e)`, ["paid | cannot pay a paid order","pending | cannot pay a pending order","paid","ValueError"], 0, "The paid state inherits the method that forbids."],
  ["o", `from enum import Enum
class S(Enum):
    NEW = "new"; PAID = "paid"; SHIPPED = "shipped"
T = {(S.NEW, "pay"): S.PAID, (S.PAID, "ship"): S.SHIPPED}
s = S.NEW
for ev in ("pay", "ship"):
    s = T[(s, ev)]
print(s.value, (S.SHIPPED, "pay") in T)`, ["shipped False","paid False","shipped True","KeyError"], 0, "Missing pairs are forbidden; here the last state has no way out."],
  ["o", `from enum import Enum
class S(Enum):
    NEW = "new"; PAID = "paid"
T = {(S.NEW, "pay"): S.PAID}
def fire(s, ev):
    try:
        return T[(s, ev)]
    except KeyError:
        raise ValueError(f"{ev!r} not allowed in {s.value}") from None
try:
    fire(S.PAID, "pay")
except ValueError as e:
    print(e)`, ["KeyError","paid","None","'pay' not allowed in paid"], 3, "Illegal transitions raise a clear error."],
  ["o", `class Paid:
    def ship(self, o):
        if not o.address:
            return "guard: need address"
        o.state = "shipped"; return "ok"
class O:
    def __init__(self, a): self.address, self.state = a, "paid"
print(Paid().ship(O(None)), Paid().ship(O("Pune")))`, ["guard: need address ok","ok ok","guard: need address guard: need address","AttributeError"], 0, "The guard says no, and the state stays as it is."],
  ["o", `from enum import Enum
class S(Enum):
    PENDING = "pending"; PAID = "paid"
got = []
for text in ("paid", "payed"):
    try:
        got.append(S(text).name)
    except ValueError:
        got.append("unknown")
print(got, S("paid") is S.PAID)`, ["['PAID', 'unknown'] True","['paid', 'unknown'] False","['PAID', 'PAID'] True","['PAID', None] True"], 0, "The stored text becomes the state again, and an unknown one is reported loudly."],
  ["o", `class Sent:
    def send(self, order, parcel): self.parcel = parcel
SENT = Sent()
class Order:
    state = SENT
a, b = Order(), Order()
a.state.send(a, 17)
b.state.send(b, 18)
print(a.state.parcel, b.state.parcel, a.state is b.state)`, ["17 18 False","17 18 True","18 18 True","AttributeError"], 2, "The number is stored in the shared state and not on the order. So the last one wins for all."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE o (id, status)")
db.execute("INSERT INTO o VALUES (7, 'pending')")
q = "UPDATE o SET status = 'paid' WHERE id = 7 AND status = 'pending'"
print([db.execute(q).rowcount for _ in range(3)])`, ["[1, 1, 1]","[0, 0, 0]","[1, 0, 0]","[1, 0, 1]"], 2, "The first one finds the old state, all the others change no row. So only one charges the customer."],
  ["o", `class Light:
    def __init__(self): self.state = "off"
    TRANS = {"off": "on", "on": "off"}
    def press(self):
        self.state = self.TRANS[self.state]
        return self.state
l = Light()
print([l.press() for _ in range(3)])`, ["['on', 'off', 'on']","['on', 'on', 'on']","['off', 'on', 'off']","KeyError"], 0, "The dict is the whole machine."],
  ["o", `import inspect
def g():
    yield 1
x = g()
log = [inspect.getgeneratorstate(x)]
next(x)
log.append(inspect.getgeneratorstate(x))
list(x)
log.append(inspect.getgeneratorstate(x))
print([s[4:] for s in log])`, ["['CREATED', 'SUSPENDED', 'CLOSED']","['CREATED', 'RUNNING', 'CLOSED']","['SUSPENDED', 'SUSPENDED', 'CLOSED']","['CREATED', 'CLOSED', 'CLOSED']"], 0, "A generator is a small state machine, and inspect names its states."],
  ["o", `def agent(plan_steps):
    state, log, steps = "plan", [], 0
    while state != "done":
        log.append(state)
        if state == "plan": state = "act"
        elif state == "act": steps += 1; state = "observe"
        elif state == "observe": state = "done" if steps >= plan_steps else "plan"
    return log
print(agent(2))`, ["['plan', 'act', 'observe', 'plan', 'act', 'observe']","['plan', 'act', 'observe']","['plan', 'act', 'observe', 'done']","[]"], 0, "An agent loop as a state machine."],
  ["o", `from enum import Enum
class S(Enum):
    PENDING = "pending"; PAID = "paid"; CANCELLED = "cancelled"
T = {(S.PENDING, "pay"): S.PAID, (S.PENDING, "cancel"): S.CANCELLED, (S.PAID, "cancel"): S.CANCELLED}
print(sorted(e for (s, e) in T if s is S.PENDING), [s.value for s in S if not any(k[0] is s for k in T)])`, ["['pay'] []","['cancel', 'pay'] []","['cancel'] ['paid']","['cancel', 'pay'] ['cancelled']"], 3, "Tables make terminal states easy to find."],
  ["o", `class Order:
    def __init__(self): self._status = "pending"
    @property
    def status(self): return self._status
o = Order()
try:
    o.status = "shipped"
except AttributeError:
    print("read-only", o.status)`, ["read-only pending","shipped","pending","None"], 0, "A property without a setter refuses the assignment."],
  ["t", "Explain the State pattern and its participants.", "State lets an object alter its behaviour when its internal state changes, so it appears to change its class. Participants: Context (the object clients use, holding the current state and delegating state-dependent requests to it), State (interface for state-dependent behaviour) and ConcreteState (one class per state, implementing behaviour and transitions). The context passes itself to the state so the state can act and switch the context to the next state."],
  ["t", "State classes, a transition table or match with dataclasses: when do you take which?", "A table, a dict from (state, event) to the next state, is the best beginning when the states differ mainly in which arrows are allowed: it can be read at one place, tested for dead ends and drawn. State classes pay when each state has much behaviour of its own; a base class forbids everything, and each state overrides what it allows, but the arrows are scattered. Frozen dataclasses with match fit when each state carries other data, such as a parcel number only for sent orders; the transition is then a pure function. With two states and one method, an if is enough."],
  ["t", "How do you store a state machine, and how do you prevent a double transition with two servers?", "Store the name of the state, never its position or a pickled object, and turn it back with Status(text), which fails loudly for unknown names; a CHECK in the table protects as well. For concurrency let the database decide in one statement: UPDATE … SET status = 'paid' WHERE id = 7 AND status = 'pending', and look at the row count. One means you were first, zero means somebody else was. Only then do the side effect, with a fixed key for the payment service so that a retry counts once. Write a history row in the same transaction."],
  ["t", "Compare State and Strategy.", "Both delegate behaviour to an object behind an interface and can swap it. Strategy objects are chosen by the client or configuration, are independent of each other, and the context does not change strategy on its own; the question is how to do a task. State objects are switched by the states themselves as the lifecycle progresses, know their successors, and are usually not chosen by clients; the question is what the object is allowed to do right now."],
  ["t", "What are the consequences of the State pattern?", "Benefits: state-specific behaviour is localised, transitions are explicit, conditionals disappear from the context, illegal operations are rejected consistently, and new states can be added with limited changes. Costs: more classes, transitions spread across state classes (harder to see the whole machine), and states may need access to the context’s internals. For small machines, an enum and a table are lighter."],
  ["t", "What pitfalls should you avoid with state machines?", "Storing per-context data on shared state objects; dead-end states with no exits; transitions with side effects that are not idempotent; allowing direct writes to the status field that bypass the machine; races between concurrent transitions; and state explosion from combining independent dimensions (payment, shipping, review) into one machine instead of separate machines."],
  ["t", "Give real-world examples of State.", "TCP connection states (the GoF example), asyncio Future and Task states, HTTP/2 stream states, parsers and tokenizers, threading primitives, order/payment/subscription/ticket workflows (django-fsm, transitions, AWS Step Functions), game AI behaviours, and LLM agent loops (plan, act, observe, decide) made explicit in LangGraph."],
  ["t", "How do guards and actions fit into a state machine?", "A guard is a condition that must be true for a transition to happen (an order can be shipped only with an address and payment captured); if it fails, the transition is rejected with a clear error. Actions run on transitions or on entering/exiting states (send a confirmation email on entering Paid, release stock on entering Cancelled). Keeping guards and actions attached to transitions makes the lifecycle complete and auditable."],
  ["t", "Why should stateless state objects be shared, and what must stay on the context?", "States that hold no per-context data can be single shared instances (module-level objects, effectively flyweights), which avoids allocating a state object per transition and makes identity comparisons easy. Any data specific to one order (amounts, timestamps, tracking numbers, retry counts) must live on the context; otherwise shared states would leak data between contexts."],
  ["t", "How would you model an order lifecycle for an e-commerce backend?", "Define an OrderStatus enum (pending, paid, shipped, delivered, cancelled, refunded) and a transition table with guards (ship requires paid + address) and actions (emails, stock release, refunds) or state classes if behaviour differs a lot. Expose only event methods (order.pay(payment_id), order.ship(tracking)), keep status read-only, persist the enum value, guard transitions with conditional UPDATEs, record a transition history for auditing, and publish domain events after commit."],
  ["c", "Order lifecycle with state objects", "Write `IllegalTransition(Exception)`, a base `State` whose `pay/ship/cancel` raise IllegalTransition, and shared states PENDING (pay → PAID, cancel → CANCELLED), PAID (ship → SHIPPED if `order.address` else raise IllegalTransition; cancel → CANCELLED), SHIPPED and CANCELLED. `Order(address=None)` delegates `pay/ship/cancel`, exposes read-only `status` (state name) and `history` (list of names, starting with \"pending\").", `class Order:
    def __init__(self, address=None):
        self.address = address
        self.status = "pending"
    def pay(self): self.status = "paid"
    def ship(self): self.status = "shipped"
    def cancel(self): self.status = "cancelled"`, `o = Order("Pune")
o.pay(); o.ship()
assert o.status == "shipped" and o.history == ["pending", "paid", "shipped"]
for op in (o.pay, o.cancel):
    try:
        op(); raise AssertionError
    except IllegalTransition:
        pass
o2 = Order(); o2.pay()
try:
    o2.ship(); raise AssertionError
except IllegalTransition:
    assert o2.status == "paid"
o2.cancel(); assert o2.status == "cancelled"
try:
    o2.status = "paid"; raise AssertionError
except AttributeError:
    pass
assert Order().__dict__.get("_state", PENDING) is Order().__dict__.get("_state", PENDING)`, `class IllegalTransition(Exception): pass

class State:
    name = "?"
    def _no(self, op): raise IllegalTransition(f"cannot {op} a {self.name} order")
    def pay(self, o): self._no("pay")
    def ship(self, o): self._no("ship")
    def cancel(self, o): self._no("cancel")

class Pending(State):
    name = "pending"
    def pay(self, o): o._to(PAID)
    def cancel(self, o): o._to(CANCELLED)

class Paid(State):
    name = "paid"
    def ship(self, o):
        if not o.address:
            raise IllegalTransition("cannot ship without an address")
        o._to(SHIPPED)
    def cancel(self, o): o._to(CANCELLED)

class Shipped(State): name = "shipped"
class Cancelled(State): name = "cancelled"

PENDING, PAID, SHIPPED, CANCELLED = Pending(), Paid(), Shipped(), Cancelled()

class Order:
    def __init__(self, address=None):
        self.address, self._state, self.history = address, PENDING, ["pending"]
    def _to(self, state):
        self._state = state
        self.history.append(state.name)
    @property
    def status(self): return self._state.name
    def pay(self): self._state.pay(self)
    def ship(self): self._state.ship(self)
    def cancel(self): self._state.cancel(self)`],
  ["c", "Table-driven machine with guards", "Write class `Machine(initial, transitions)` where transitions is a dict `{(state, event): (next_state, guard_or_None)}`. `fire(event, **ctx)` moves to the next state if the pair exists and the guard (if any) returns True for ctx; otherwise raise ValueError. `allowed()` returns a sorted list of events possible from the current state, and `state` is the current state.", `class Machine:
    def __init__(self, initial, transitions):
        self.state, self.t = initial, transitions
    def fire(self, event, **ctx):
        self.state = self.t[(self.state, event)][0]
    def allowed(self):
        return []`, `T = {
    ("pending", "pay"): ("paid", None),
    ("pending", "cancel"): ("cancelled", None),
    ("paid", "ship"): ("shipped", lambda ctx: bool(ctx.get("address"))),
    ("paid", "cancel"): ("cancelled", None),
}
m = Machine("pending", T)
assert m.allowed() == ["cancel", "pay"]
m.fire("pay")
try:
    m.fire("ship"); raise AssertionError
except ValueError:
    assert m.state == "paid"
m.fire("ship", address="Pune")
assert m.state == "shipped" and m.allowed() == []
try:
    m.fire("pay"); raise AssertionError
except ValueError:
    pass`, `class Machine:
    def __init__(self, initial, transitions):
        self.state, self._t = initial, transitions
    def fire(self, event, **ctx):
        try:
            nxt, guard = self._t[(self.state, event)]
        except KeyError:
            raise ValueError(f"{event!r} not allowed in {self.state}") from None
        if guard is not None and not guard(ctx):
            raise ValueError(f"guard failed for {event!r} in {self.state}")
        self.state = nxt
    def allowed(self):
        return sorted(e for (s, e) in self._t if s == self.state)`],
  ["c", "Concurrency-safe transition", "Simulate a database with a dict `rows = {order_id: {\"status\": ..., \"version\": n}}`. Write `transition(rows, order_id, from_status, to_status, expected_version)` that applies the change only if status AND version match (then increments version and returns True), otherwise returns False (like a conditional UPDATE returning 0 rows). Write `pay_once(rows, order_id)` that reads the row and attempts pending → paid, returning \"paid\" or \"conflict\".", `def transition(rows, order_id, from_status, to_status, expected_version):
    rows[order_id]["status"] = to_status
    return True

def pay_once(rows, order_id):
    transition(rows, order_id, "pending", "paid", 0)
    return "paid"`, `rows = {7: {"status": "pending", "version": 1}}
assert transition(rows, 7, "pending", "paid", 0) is False
assert transition(rows, 7, "pending", "paid", 1) is True
assert rows[7] == {"status": "paid", "version": 2}
assert transition(rows, 7, "pending", "paid", 2) is False
rows[8] = {"status": "pending", "version": 5}
assert pay_once(rows, 8) == "paid"
assert pay_once(rows, 8) == "conflict"`, `def transition(rows, order_id, from_status, to_status, expected_version):
    row = rows[order_id]
    if row["status"] != from_status or row["version"] != expected_version:
        return False
    row["status"] = to_status
    row["version"] += 1
    return True

def pay_once(rows, order_id):
    row = dict(rows[order_id])
    ok = transition(rows, order_id, "pending", "paid", row["version"])
    return "paid" if ok else "conflict"`],
],
/* == end dp-state == */
/* == dp-visitor == */
'dp-visitor': [
  ["m", "What is the intent of Visitor?", ["Traverse without exposing representation","Share state","Define new operations on an object structure without changing element classes","Undo operations"], 2, "Each question gets a place of its own, and the things stay as they are."],
  ["m", "What is easy to add with Visitor?", ["New element types","New operations","New attributes","New threads"], 1, "It is one new function or class, and nothing else is touched."],
  ["m", "What is hard to add with Visitor?", ["New operations","New element types (every visitor must change)","New visitors","Tests"], 1, "Each visitor lacks an answer for the new kind."],
  ["m", "Double dispatch in Visitor means…", ["calling visit twice","two threads","the code chosen depends on both the element type and the visitor type","two inheritance levels"], 2, "An ordinary call chooses by one type only, so there are two calls."],
  ["m", "element.accept(visitor) typically calls…", ["visitor.accept(self)","self.visit()","visitor.visit_<element kind>(self)","nothing"], 2, "The element says what it is, and the visitor says what is to be done."],
  ["m", "How does ast.NodeVisitor pick a method?", ["By overloading","By looking up visit_<NodeClassName>, else generic_visit","By isinstance chains","Randomly"], 1, "The name is put together from visit_ and the class name."],
  ["m", "What must generic_visit (or group handlers) do in recursive visitors?", ["Nothing","Recurse into children, or children are silently skipped","Raise always","Return None"], 1, "As soon as you write a method for a kind, its children are your task."],
  ["m", "Risk of name-based dispatch (visit_Rectangle typo)?", ["Speed","SyntaxError","It silently falls back to generic_visit","Infinite recursion"], 2, "No error appears, the general method simply runs."],
  ["m", "functools.singledispatch gives…", ["a cache","a function whose implementation is chosen by the type of the first argument","threads","a singleton"], 1, "One version per type is registered, also from other files."],
  ["m", "singledispatch for a subclass with no registered implementation uses…", ["nothing","the implementation registered for its closest parent class (MRO)","an error always","object only"], 1, "Inheritance counts here, unlike with names."],
  ["m", "When is Visitor a good fit?", ["When element types change often","For one operation","Never in Python","When element types are stable and operations keep growing"], 3, "Then the table of kinds and questions grows only to the side."],
  ["m", "Visitor weakens encapsulation because…", ["it copies objects","it uses globals","it adds threads","elements must expose enough state for visitors to work"], 3, "A stranger can only work with what the thing shows."],
  ["m", "An ABC with one abstract visit method per element type…", ["slows dispatch","makes visitors that forget a type fail at instantiation","removes accept()","is required"], 1, "Python names the missing method when the object is created."],
  ["m", "NodeTransformer differs from NodeVisitor because it…", ["cannot recurse","is faster","parses code","returns (possibly new) nodes to rewrite the tree"], 3, "What the method returns takes the place of the node, and None removes it."],
  ["m", "Which tools are built on visitors?", ["pylint/flake8 checkers, black, libcst, mypy","math","random","time"], 0, "They all ask many questions of one syntax tree."],
  ["m", "SQLAlchemy renders expression trees to SQL with…", ["observers","singletons","mementos","compiler visit_* methods (a visitor per dialect)"], 3, "One tree, and one visitor per database."],
  ["m", "Interpreter vs Visitor?", ["Same","Interpreter keeps interpret() in nodes; Visitor moves operations outside","Visitor parses","Interpreter has no nodes"], 1, "One fixed question fits into the nodes, many do not."],
  ["m", "Iterator vs Visitor?", ["Same","Visitors deliver elements","Iterators dispatch on type","An iterator delivers elements; a visitor performs type-specific work per element"], 3, "They are often used together: one delivers, the other acts."],
  ["m", "Reusing a stateful visitor (e.g. a counter) across runs without resetting…", ["is fine","raises","leaks state from the previous run","is required"], 2, "Hide the visitor in a function that makes a new one each time."],
  ["m", "For a single operation over a few types, prefer…", ["a full Visitor hierarchy","a singleton","a proxy","a function with match or singledispatch"], 3, "Less machinery, and everything about the question at one glance."],
  ["o", `class Circle:
    def __init__(self, r): self.r = r
    def accept(self, v): return v.visit_circle(self)
class Sq:
    def __init__(self, s): self.s = s
    def accept(self, v): return v.visit_sq(self)
class Area:
    def visit_circle(self, c): return round(3.14 * c.r ** 2, 2)
    def visit_sq(self, s): return s.s ** 2
class Name:
    def visit_circle(self, c): return "circle"
    def visit_sq(self, s): return "square"
shapes = [Circle(1), Sq(3)]
print([s.accept(Area()) for s in shapes], [s.accept(Name()) for s in shapes])`, ["[9, 3.14] ['square', 'circle']","[3.14, 9] ['square', 'circle']","[3.14, 9] ['circle', 'square']","AttributeError"], 2, "Two questions, and the shapes have not changed."],
  ["o", `class V:
    def visit(self, n):
        return getattr(self, "visit_" + type(n).__name__, self.generic)(n)
    def generic(self, n): return "generic " + type(n).__name__
    def visit_int(self, n): return "int " + str(n)
print(V().visit(5), "|", V().visit("x"))`, ["int 5 | generic str","generic int | generic str","int 5 | str x","AttributeError"], 0, "There is visit_int, but no visit_str, so the general one runs."],
  ["o", `from functools import singledispatch
@singledispatch
def describe(x): return "object"
@describe.register
def _(x: int): return "int"
@describe.register
def _(x: list): return f"list of {len(x)}"
print(describe(3), describe([1, 2]), describe("s"), describe(True))`, ["int list of 2 object int","int list of 2 object bool","int list of 2 str int","TypeError"], 0, "bool is a subclass of int, so it uses the int implementation."],
  ["o", `def size(x):
    match x:
        case []: return "empty"
        case [one]: return f"one: {size(one)}"
        case [first, *rest]: return f"{len(rest) + 1} things"
        case _: return type(x).__name__
print([size(x) for x in ([], [5], [[]], [1, 2, 3], "ab")])`, ["['empty', 'one: int', 'one: empty', '3 things', 'str']","['empty', 'one: int', 'empty', '3 things', '2 things']","['empty', 'int', 'one: empty', '2 things', 'str']","TypeError"], 0, "match chooses by kind and can look inside too. A text is no sequence for it."],
  ["o", `import ast
class Calls(ast.NodeVisitor):
    def __init__(self): self.names = []
    def visit_Call(self, node):
        if isinstance(node.func, ast.Name): self.names.append(node.func.id)
        self.generic_visit(node)
c = Calls(); c.visit(ast.parse("print(len(xs)); max(1, abs(-2))"))
print(c.names)`, ["['print', 'len', 'max', 'abs']","['print', 'max']","['len', 'abs']","[]"], 0, "generic_visit goes on into the arguments of each call."],
  ["o", `import ast
class Calls(ast.NodeVisitor):
    def __init__(self): self.names = []
    def visit_Call(self, node):
        if isinstance(node.func, ast.Name): self.names.append(node.func.id)
c = Calls(); c.visit(ast.parse("print(len(xs))"))
print(c.names)`, ["['print']","['print', 'len']","['len']","[]"], 0, "The inner call is a child of the outer one, and nobody goes on to it."],
  ["o", `import ast
class Drop(ast.NodeTransformer):
    def visit_Expr(self, node):
        if node.value.func.id != "print": return node
src = "start()\\nprint(1)\\nstop()"
print(ast.unparse(Drop().visit(ast.parse(src))).split("\\n"))`, ["['start()', 'print(1)', 'stop()']","['print(1)']","[]","['start()', 'stop()']"], 3, "For print the method returns None, and None removes the node from the tree."],
  ["o", `class G:
    def __init__(self, *k): self.k = k
    def accept(self, v): return v.visit_g(self)
class L:
    def accept(self, v): return v.visit_l(self)
class Count:
    def __init__(self): self.n = 0
    def visit_l(self, l): self.n += 1
    def visit_g(self, g):
        for c in g.k: c.accept(self)
v = Count()
G(L(), G(L(), L()), L()).accept(v)
print(v.n)`, ["2","3","6","4"], 3, "The group passes the same visitor on to all its children."],
  ["o", `class Count:
    def __init__(self): self.n = 0
    def visit(self, items):
        for _ in items: self.n += 1
        return self.n
v = Count()
print(v.visit([1, 2]), v.visit([1, 2]))`, ["2 4","2 2","4 4","0 2"], 0, "The counter goes on where it stopped. Take a fresh visitor for each walk."],
  ["o", `class V:
    def visit(self, x):
        return getattr(self, "visit_" + type(x).__name__, self.generic)(x)
    def generic(self, x): return "?"
    def visit_Cake(self, x): return "18 %"
    def visit_bread(self, x): return "5 %"
class Cake: pass
class NutCake(Cake): pass
class Bread: pass
print([V().visit(c()) for c in (Cake, NutCake, Bread)])`, ["['18 %', '18 %', '5 %']","['18 %', '18 %', '?']","['18 %', '?', '?']","AttributeError"], 2, "The name knows nothing of inheritance, and visit_bread with a small b is never found."],
  ["o", `from functools import singledispatch
class Shape: pass
class Circle(Shape): pass
class Sq(Shape): pass
@singledispatch
def name(s): raise TypeError
@name.register
def _(s: Shape): return "some shape"
@name.register
def _(s: Circle): return "circle"
print(name(Circle()), name(Sq()))`, ["circle TypeError","some shape some shape","circle some shape","TypeError"], 2, "Dispatch follows the MRO to the closest registered class."],
  ["o", `import json
def to_json(node):
    if isinstance(node, dict):
        return {k: to_json(v) for k, v in sorted(node.items())}
    if isinstance(node, list):
        return [to_json(v) for v in node]
    if isinstance(node, float):
        return round(node, 1)
    return node
print(json.dumps(to_json({"b": [1.26, {"z": 2}], "a": 3.04})))`, ["{\"a\": 3.0, \"b\": [1.3, {\"z\": 2}]}","{\"b\": [1.26, {\"z\": 2}], \"a\": 3.04}","{\"a\": 3.04, \"b\": [1.26, {\"z\": 2}]}","TypeError"], 0, "One branch per type, and containers go on to their children."],
  ["t", "Explain the Visitor pattern and double dispatch.", "Visitor represents an operation to be performed on the elements of an object structure, letting you add new operations without changing the element classes. Each operation is a visitor class with one visit method per element type; elements implement accept(visitor), which calls the matching visit method with self. Double dispatch: accept() dispatches on the element’s type, visit_x() dispatches on the visitor’s type, so the executed code depends on both."],
  ["t", "Explain the trade-off Visitor makes (the expression problem).", "With operations as methods on element classes, adding a new element type is easy (one class) but adding an operation touches every class. Visitor flips this: adding an operation is easy (one visitor) but adding an element type requires changing every visitor. Therefore use Visitor when the element hierarchy is stable (AST node types, a document model) and operations keep growing (linters, formatters, exporters, compilers)."],
  ["t", "Which ways are there in Python instead of accept and visit, and when do you take which?", "match in one function: best for your own, settled kinds; it can look into the thing, and with a union type and assert_never the type checker reports every function that lacks a new kind. functools.singledispatch: one version per type, inheritance counts, and others can register versions from their own files without touching yours. A class with visit_Name methods, like ast.NodeVisitor: good if you need a memory on the way or only a few of many kinds; a slip in a name stays silent, and children need generic_visit. With accept one only needs the classic form when the abstract class shall enforce completeness."],
  ["t", "Give real-world examples of Visitor.", "ast.NodeVisitor and NodeTransformer power linters, code generators and refactoring tools; pylint and flake8 plugins implement visit_FunctionDef, visit_Call; black, libcst and mypy traverse syntax trees with visitors; SQLAlchemy’s compiler renders expression trees with visit_select, visit_binary, visit_column per dialect; docutils/Sphinx translate document trees with node visitors; validators and code generators over JSON schemas or Pydantic models."],
  ["t", "What are the consequences of Visitor?", "Benefits: open/closed for operations, related behaviour gathered in one visitor (all SVG export logic together), unrelated behaviour kept out of element classes, and visitors can accumulate state across a traversal. Costs: adding element types is expensive, elements must expose enough public state for visitors, double dispatch is indirect and confusing to newcomers, and name-based dispatch is invisible to type checkers."],
  ["t", "What pitfalls should you avoid with visitors?", "Using Visitor on an unstable element hierarchy; forgetting to recurse into children in generic_visit or composite handlers so subtrees are skipped; reusing stateful visitors without resetting state; silent fallbacks from typos in name-based dispatch (make the fallback raise when completeness matters); mutating the structure while visiting (use a transformer that returns new nodes); and building a visitor for a single operation."],
  ["t", "Compare Visitor with Interpreter and Iterator.", "Interpreter puts the operation (interpret) inside each AST node class, which suits a changing grammar with few operations. Visitor moves operations outside into visitor classes, suiting a stable set of node types with many operations. Iterator simply delivers the elements of a structure in some order and leaves the work to the client; Visitor performs type-specific work at each element and often handles traversal itself."],
  ["t", "How does functools.singledispatch act as a visitor?", "singledispatch turns a function into a generic function whose implementation is chosen by the type of its first argument. Each operation (to_dict, area, render) is one generic function with implementations registered per element type with @fn.register, possibly from other modules, so new operations need no change to element classes. Dispatch follows the MRO, so a subclass without a registration uses its parent’s implementation; singledispatchmethod supports methods."],
  ["t", "How would you write a lint rule of your own for Python code, and what must you watch?", "Parse the source with ast.parse and walk through it with a NodeVisitor: visit_Call for calls such as print, visit_FunctionDef for mutable defaults, visit_ExceptHandler for a bare except; node.lineno gives the line. Call generic_visit in each method, or nested functions and calls are missing, and treat AsyncFunctionDef as well. Keep a stack of names to say where you are, reset with finally, and use a fresh visitor per file. Unlike a text search it is not fooled by comments and strings. For rewriting files take a tree that keeps comments, such as LibCST, since ast loses them."],
  ["t", "Why must elements expose state to visitors, and how do you limit the damage?", "Visitors implement behaviour outside the element classes, so they need access to the data the operation uses (a circle’s radius, a node’s children). That widens the elements’ public surface. Limit it by exposing read-only properties or immutable dataclasses rather than mutable internals, keeping invariant-changing methods on the elements, and using transformers that build new nodes rather than visitors that mutate."],
  ["c", "Shape visitors with an enforced interface", "Write `Circle(r)`, `Rect(w, h)` and `Group(*shapes)` with `accept(visitor)`. Write abstract `ShapeVisitor` with abstract `visit_circle`, `visit_rect`, `visit_group`. Implement `AreaVisitor` (π r² via math.pi, w·h, sum of children) and `CountVisitor` (counts each kind in `self.counts` dict across the whole tree; group counted as \"group\"). A visitor missing a method must fail at instantiation.", `class Circle:
    def __init__(self, r): self.r = r

class AreaVisitor:
    def visit_circle(self, c): return 3 * c.r ** 2`, `import math
d = Group(Circle(1), Rect(2, 3), Group(Rect(1, 1), Circle(2)))
assert math.isclose(d.accept(AreaVisitor()), math.pi * 5 + 7)
cv = CountVisitor()
d.accept(cv)
assert cv.counts == {"group": 2, "circle": 2, "rect": 2}
class Partial(ShapeVisitor):
    def visit_circle(self, c): return 0
try:
    Partial(); raise AssertionError
except TypeError:
    pass`, `import math
from abc import ABC, abstractmethod

class Circle:
    def __init__(self, r): self.r = r
    def accept(self, v): return v.visit_circle(self)

class Rect:
    def __init__(self, w, h): self.w, self.h = w, h
    def accept(self, v): return v.visit_rect(self)

class Group:
    def __init__(self, *shapes): self.shapes = shapes
    def accept(self, v): return v.visit_group(self)

class ShapeVisitor(ABC):
    @abstractmethod
    def visit_circle(self, c): ...
    @abstractmethod
    def visit_rect(self, r): ...
    @abstractmethod
    def visit_group(self, g): ...

class AreaVisitor(ShapeVisitor):
    def visit_circle(self, c): return math.pi * c.r ** 2
    def visit_rect(self, r): return r.w * r.h
    def visit_group(self, g): return sum(s.accept(self) for s in g.shapes)

class CountVisitor(ShapeVisitor):
    def __init__(self): self.counts = {}
    def _bump(self, k): self.counts[k] = self.counts.get(k, 0) + 1
    def visit_circle(self, c): self._bump("circle")
    def visit_rect(self, r): self._bump("rect")
    def visit_group(self, g):
        self._bump("group")
        for s in g.shapes:
            s.accept(self)`],
  ["c", "AST lint rule with NodeVisitor", "Write `find_issues(source)` using an `ast.NodeVisitor` that reports (as a sorted list of `(lineno, message)` tuples): every call to `print` → \"print call\", every function definition with a mutable default (list, dict or set literal) → \"mutable default in <name>\", and every bare `except:` → \"bare except\". Nested code must be found too.", `import ast

def find_issues(source):
    issues = []
    for node in ast.parse(source).body:
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call):
            issues.append((node.lineno, "print call"))
    return issues`, `src = """
def f(a, b=[]):
    print(a)
    try:
        g()
    except:
        pass
def g(x={}, y=1):
    if x:
        print(len(x))
class C:
    def m(self, s=set()):
        return s
"""
assert find_issues(src) == [(2, "mutable default in f"), (3, "print call"), (6, "bare except"), (8, "mutable default in g"), (10, "print call"), (12, "mutable default in m")]
assert find_issues("x = max(1, 2)") == []`, `import ast

class Linter(ast.NodeVisitor):
    def __init__(self): self.issues = []
    def visit_Call(self, node):
        if isinstance(node.func, ast.Name) and node.func.id == "print":
            self.issues.append((node.lineno, "print call"))
        self.generic_visit(node)
    def visit_FunctionDef(self, node):
        for d in node.args.defaults + [d for d in node.args.kw_defaults if d is not None]:
            is_set_call = isinstance(d, ast.Call) and isinstance(d.func, ast.Name) and d.func.id == "set"
            if isinstance(d, (ast.List, ast.Dict, ast.Set)) or is_set_call:
                self.issues.append((node.lineno, f"mutable default in {node.name}"))
                break
        self.generic_visit(node)
    def visit_ExceptHandler(self, node):
        if node.type is None:
            self.issues.append((node.lineno, "bare except"))
        self.generic_visit(node)

def find_issues(source):
    linter = Linter()
    linter.visit(ast.parse(source))
    return sorted(linter.issues)`],
  ["c", "singledispatch exporter", "Write a `functools.singledispatch` function `export(obj)` that converts nested data to JSON-ready values: dataclass instances `Money(amount: Decimal, currency: str)` → `\"12.50 INR\"` (amount with 2 decimals), `datetime.date` → ISO string, `set` → sorted list (elements exported), `dict` → dict with exported values, `list`/`tuple` → list of exported values, and anything else unchanged. Registering a new type later must not require changing existing code.", `from dataclasses import dataclass
from decimal import Decimal
import datetime

@dataclass
class Money:
    amount: Decimal
    currency: str

def export(obj):
    return obj`, `import json, datetime
from decimal import Decimal
data = {"price": Money(Decimal("12.5"), "INR"), "on": datetime.date(2026, 11, 30), "tags": {"b", "a"}, "items": (1, [Money(Decimal("3"), "USD")])}
assert export(data) == {"price": "12.50 INR", "on": "2026-11-30", "tags": ["a", "b"], "items": [1, ["3.00 USD"]]}
json.dumps(export(data))
class Point:
    def __init__(self, x, y): self.x, self.y = x, y
@export.register
def _(p: Point): return [p.x, p.y]
assert export({"p": Point(1, 2)}) == {"p": [1, 2]}
assert export("plain") == "plain"`, `import datetime
from dataclasses import dataclass
from decimal import Decimal
from functools import singledispatch

@dataclass
class Money:
    amount: Decimal
    currency: str

@singledispatch
def export(obj):
    return obj

@export.register
def _(m: Money):
    return f"{m.amount.quantize(Decimal('0.01'))} {m.currency}"

@export.register
def _(d: datetime.date):
    return d.isoformat()

@export.register
def _(s: set):
    return sorted(export(x) for x in s)

@export.register
def _(d: dict):
    return {k: export(v) for k, v in d.items()}

@export.register(list)
@export.register(tuple)
def _(seq):
    return [export(x) for x in seq]`],
],
/* == end dp-visitor == */
/* == dp-template-method == */
'dp-template-method': [
  ["m", "What is the intent of Template Method?", ["Swap whole algorithms at run time","Define an algorithm’s skeleton and let subclasses redefine some steps","Create families","Convert interfaces"], 1, "The order is written once and fixed; only marked steps are open."],
  ["m", "What does the base class own in Template Method?", ["Only abstract methods","The algorithm skeleton and its invariants","Nothing","The client"], 1, "Rules for all, such as tidying up, stand there once."],
  ["m", "A hook is…", ["a required abstract step","a decorator","an optional step with a default implementation","a global"], 2, "If nobody fills it in, something harmless happens."],
  ["m", "A primitive operation is…", ["an optional step","the template itself","an abstract step subclasses must implement","a lock"], 2, "Without it there is no sensible answer, so a class lacking it cannot be created."],
  ["m", "The Hollywood principle says…", ["subclasses call the base","the base/framework calls your code: don’t call us, we’ll call you","never use inheritance","always use composition"], 1, "You write the step, somebody else decides when it is called."],
  ["m", "Which signals that subclasses must not override the template?", ["@staticmethod","@typing.final (checked by mypy)","@property","@cache"], 1, "It is a sign for the type checker; Python ignores it when running."],
  ["m", "Where should invariants such as “always close the source” live?", ["In each subclass","In the client","Nowhere","In the template method (e.g. try/finally)"], 3, "There they stand once, and no subclass can forget them."],
  ["m", "Template Method vs Strategy?", ["Same","Template Method varies steps by inheritance; Strategy varies the algorithm by composition","Strategy uses inheritance","Template Method is run-time"], 1, "One is fixed when the class is written, the other is handed in while running."],
  ["m", "Which stdlib feature uses template methods heavily?", ["collections.abc mixins (implement __getitem__/__len__, get the rest)","math","itertools","random"], 0, "Two small methods in, and in, index, count, reversed and iteration come back."],
  ["m", "unittest.TestCase setUp/tearDown are…", ["strategies","observers","mementos","hooks in a template method run by the test runner"], 3, "They are called around each test, even if it fails."],
  ["m", "Django class-based views’ dispatch() calling get()/post() is…", ["Visitor","Flyweight","Template Method","Memento"], 2, "The view looks at the method of the request and calls your step."],
  ["m", "threading.Thread.run is…", ["a strategy","an observer","a proxy","a step you override; start() is the template"], 3, "run() called directly is an ordinary call without a new thread."],
  ["m", "Forgetting super().setUp() in a test subclass…", ["is fine","skips the base class fixture","raises at import","runs it twice"], 1, "An empty hook beside the fixed step avoids this trap."],
  ["m", "The fragile base class problem means…", ["base classes are slow","subclasses cannot override","bases cannot have state","changing the base template can break subclasses that depend on its order or internals"], 3, "Names and the order of calls become a promise nobody wrote down."],
  ["m", "A context manager made with @contextmanager is a template for…", ["sorting","setup, your code (the with body), teardown","iteration","caching"], 1, "The block in the with statement is the gap."],
  ["m", "When variants combine freely along two axes, Template Method…", ["is ideal","removes classes","forces a subclass per combination; prefer composition","uses Visitor"], 2, "3 formats and 4 targets make 12 classes; handed in they are 3 + 4."],
  ["m", "Factory Method relates to Template Method because…", ["they are the same","a template method often calls a factory method as one of its steps","Factory Method needs Visitor","Template Method creates families"], 1, "“Create the right parser” is often one of the gaps."],
  ["m", "Too many interacting hooks lead to…", ["clarity","faster code","fewer classes","subclasses guessing order and side effects"], 3, "Few hooks that get arguments and return something are easier to keep."],
  ["m", "nn.Module.__call__ calling forward() is…", ["a template method adding hooks around your step","a singleton","a flyweight","a builder"], 0, "You write forward() but call model(x), for the frame does more."],
  ["m", "Steps passed as functions (run(source, parse=json.loads)) is…", ["Template Method","Visitor","Strategy per step (composition)","Interpreter"], 2, "Required and optional gaps can then be seen in the signature."],
  ["o", `from abc import ABC, abstractmethod
class Importer(ABC):
    def run(self, raw):
        rows = self.parse(raw)
        return [r for r in rows if self.validate(r)]
    @abstractmethod
    def parse(self, raw): ...
    def validate(self, r): return True
class Csv(Importer):
    def parse(self, raw): return raw.split(",")
class Strict(Csv):
    def validate(self, r): return r.isdigit()
print(Csv().run("1,a,2"), Strict().run("1,a,2"))`, ["['1', '2'] ['1', '2']","['1', 'a', '2'] ['1', 'a', '2']","['1', 'a', '2'] ['1', '2']","TypeError"], 2, "_validate has a harmless default, and Strict replaces it."],
  ["o", `log = []
class Frame:
    def run(self):
        log.append("open")
        try:
            return self.work()
        finally:
            log.append("close")
class Ok(Frame):
    def work(self): return "done"
class Bad(Frame):
    def work(self): raise ValueError
Ok().run()
try:
    Bad().run()
except ValueError:
    log.append("error")
print(log)`, ["['open', 'close', 'open', 'close', 'error']","['open', 'close', 'open', 'error']","['open', 'open', 'close', 'error']","['open', 'close', 'open', 'error', 'close']"], 0, "finally stands in the frame, so it runs for every subclass, and before the caller sees the error."],
  ["o", `import collections.abc
class Deck(collections.abc.Sequence):
    def __init__(self, c): self.c = list(c)
    def __getitem__(self, i): return self.c[i]
    def __len__(self): return len(self.c)
d = Deck("AKQK")
print("Q" in d, d.index("Q"), d.count("K"), list(reversed(d)))`, ["True 2 2 ['K', 'Q', 'K', 'A']","True 2 1 ['A', 'K', 'Q', 'K']","False 2 2 []","TypeError"], 0, "Mixin methods are template methods."],
  ["o", `from abc import ABC, abstractmethod
class Base(ABC):
    @abstractmethod
    def step(self): ...
class Missing(Base):
    pass
try:
    Missing()
except TypeError:
    print("must implement step")`, ["None","AttributeError","Missing","must implement step"], 3, "The missing step is reported when creating the object, not when running."],
  ["o", `class Base:
    def setUp(self): self.log = ["base"]
class Good(Base):
    def setUp(self):
        super().setUp(); self.log.append("good")
class Bad(Base):
    def setUp(self): self.log = ["bad"]
g, b = Good(), Bad()
g.setUp(); b.setUp()
print(g.log, b.log)`, ["['good'] ['base', 'bad']","['base', 'good'] ['base', 'bad']","['base', 'good'] ['bad']","AttributeError"], 2, "Forgetting super() skips base setup."],
  ["o", `from contextlib import contextmanager
log = []
@contextmanager
def tx():
    log.append("begin")
    try:
        yield
        log.append("commit")
    except Exception:
        log.append("rollback")
        raise
try:
    with tx():
        raise ValueError
except ValueError:
    pass
with tx():
    pass
print(log)`, ["['begin', 'commit', 'begin', 'commit']","['begin', 'begin']","ValueError","['begin', 'rollback', 'begin', 'commit']"], 3, "A context manager is a setup/teardown template."],
  ["o", `class Game:
    def play(self):
        self.start()
        turns = 0
        while not self.over(turns):
            turns += 1
        return self.end(turns)
    def start(self): pass
class Chess(Game):
    def over(self, t): return t >= 3
    def end(self, t): return f"chess ended after {t}"
print(Chess().play())`, ["chess ended after 3","chess ended after 0","None","AttributeError"], 0, "The loop stands in the base class, the steps in the subclass."],
  ["o", `from typing import final
class Base:
    @final
    def run(self): return "base run"
class Sub(Base):
    def run(self): return "overridden"
print(Sub().run())`, ["overridden","base run","TypeError","None"], 0, "@final is only checked statically; at run time the override still works."],
  ["o", `class Base:
    def run(self, raw): return self._parse(raw)
    def _parse(self, raw): return "base"
class Slip(Base):
    def _prase(self, raw): return "mine"
class Right(Base):
    def _parse(self, raw): return "mine"
print(Slip().run("x"), Right().run("x"))`, ["mine mine","AttributeError","base base","base mine"], 3, "A slip in the name stays silent: the base class uses its own version. @override lets the checker find it."],
  ["o", `def run(source, parse, validate=lambda r: True):
    return [r for r in parse(source) if validate(r)]
import json
print(run("[1, -2, 3]", json.loads, lambda r: r > 0), run("a b", str.split))`, ["[1, 3] ['a', 'b']","[1, -2, 3] ['a', 'b']","[1, 3] ['a b']","TypeError"], 0, "Steps as functions instead of subclasses."],
  ["o", `class Report:
    def render(self): return self.header() + "|" + self.body() + "|" + self.footer()
    def header(self): return "H"
    def footer(self): return "F"
class Sales(Report):
    def body(self): return "sales"
    def footer(self): return "F2"
print(Sales().render())`, ["H|sales|F2","H|sales|F","sales","AttributeError"], 0, "The footer is replaced, the header keeps its default."],
  ["o", `import json
class Enc(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, set): return sorted(o)
        return super().default(o)
print(json.dumps({"s": {3, 1}}, cls=Enc))`, ["{\"s\": {1, 3}}","TypeError","{\"s\": [1, 3]}","{\"s\": \"{1, 3}\"}"], 2, "JSONEncoder calls your default() hook."],
  ["t", "Explain the Template Method pattern and its participants.", "Template Method defines the skeleton of an algorithm in a base-class method and defers some steps to subclasses, which redefine those steps without changing the overall structure. Participants: AbstractClass (implements the template method, declares primitive operations that subclasses must implement, and provides hooks with default behaviour) and ConcreteClass (implements primitive operations and overrides hooks as needed). The client calls the template method on a concrete instance."],
  ["t", "What is the difference between primitive operations and hooks?", "Primitive operations are abstract steps every subclass must implement because the algorithm cannot run without them (parse for an importer); with ABCs, missing ones fail at instantiation. Hooks are optional steps with a sensible default, often doing nothing (validate returning True, before_save, setUp), that subclasses may override to customise behaviour at defined extension points."],
  ["t", "Explain the Hollywood principle and inversion of control.", "“Don’t call us, we’ll call you”: in Template Method the base class (the framework) controls the flow and calls subclass code at the right moments, rather than subclasses calling the base. This inversion of control is what distinguishes frameworks from libraries: you subclass TestCase, View or Thread and fill in methods, and the framework decides when they run. Hooks are the framework’s extension points."],
  ["t", "Compare Template Method and Strategy.", "Template Method uses inheritance: the variation is chosen by defining a subclass (definition time), steps share state through self, and the base owns the lifecycle; ideal for frameworks. Strategy uses composition: the variation is an object chosen at run time, variants combine freely without a class per combination, and the context delegates the whole algorithm or one step. Prefer Strategy or step functions when variants are chosen by configuration or vary along several axes."],
  ["t", "How do you protect the frame, so that subclasses cannot break it by mistake?", "Put everything that must always happen into the frame itself, with try/finally, and not into a step that can be overridden. Do not demand super(): the frame does its work and then calls an empty hook. Required steps are abstract, so a missing one is reported when the object is created. Mark the frame with typing.final, which only the type checker looks at; if it must be strict, __init_subclass__ can refuse a class that defines run. Hooks get data as arguments, and a test with a noting subclass keeps the order of the calls."],
  ["t", "Give real-world examples of Template Method in Python.", "unittest.TestCase (setUp/tearDown around each test), threading.Thread (start calls run), socketserver.BaseRequestHandler (setup/handle/finish), html.parser.HTMLParser (handle_starttag, handle_data), logging.Handler.emit, json.JSONEncoder.default, ast.NodeVisitor, collections.abc mixin methods, Django class-based views (dispatch, get_queryset, get_context_data), DRF APIView, Scrapy spiders, PyTorch nn.Module (__call__ wrapping forward with hooks)."],
  ["t", "How do collections.abc mixins demonstrate Template Method?", "Each abstract base class implements many methods in terms of a few abstract primitives. Subclass collections.abc.Sequence and implement __getitem__ and __len__, and you inherit __contains__, __iter__, __reversed__, index and count, which are template methods calling your primitives. MutableMapping similarly derives get, pop, update, setdefault and more from __getitem__, __setitem__, __delitem__, __iter__ and __len__."],
  ["t", "What are the consequences of Template Method?", "Benefits: reuse of the invariant parts of an algorithm, controlled extension points, invariants enforced in one place, and a natural framework structure. Costs: inheritance coupling (subclasses depend on base internals and call order), the fragile base class problem (changing the template can break subclasses), Liskov risks when overridden steps break assumptions, and control flow that jumps between base and subclass, which is harder to follow."],
  ["t", "What are common pitfalls with Template Method?", "Subclasses overriding the template itself instead of a step; forgetting super() in hooks that must chain (setUp, __init__); too many interacting hooks; abstract steps that nearly all subclasses implement identically (should have a default); deep hierarchies of templates on templates spreading one algorithm across many files; and using it for variation along multiple axes, which needs a subclass per combination."],
  ["t", "Class, function with functions, or context manager: which form of the frame do you choose?", "A function that takes functions is best for one or two gaps: parameters without a default are required, those with one are optional, nothing can be overridden and no name can clash. A context manager fits if only beginning and end are fixed: the block is the gap, it sees the local variables and is read from top to bottom, but it runs exactly once. A base class pays when several gaps belong together and share something such as a connection, when subclasses build upon one another, or when a framework expects it."],
  ["c", "Data importer template", "Write abstract `DataImporter` with a template `run(raw)` (decorate with `typing.final`) that: calls `parse(raw)` (abstract), keeps rows where hook `validate(row)` is True (default True), applies hook `transform(row)` (default identity), saves in batches of `batch_size` (class attribute 2) by calling `save(batch)` (default appends to `self.saved`), always calls `close()` (default appends \"closed\" to `self.events`) even if parse fails, and returns `(read, saved)` counts. Then write `CsvImporter` (rows are dicts from csv.DictReader) and `StrictCsvImporter` that validates emails contain exactly one \"@\".", `import csv, io

class DataImporter:
    def run(self, raw):
        rows = self.parse(raw)
        return len(rows), len(rows)

class CsvImporter(DataImporter):
    def parse(self, raw): return list(csv.DictReader(io.StringIO(raw)))`, `CSV = "name,email\\nada,ada@x.io\\nbob,bob-at-x\\ncy,cy@x.io\\n"
imp = CsvImporter()
assert imp.run(CSV) == (3, 3)
assert [len(b) for b in imp.saved] == [2, 1] and imp.events == ["closed"]
s = StrictCsvImporter()
assert s.run(CSV) == (3, 2) and len(s.saved) == 1
class Broken(DataImporter):
    def parse(self, raw): raise ValueError("bad")
b = Broken()
try:
    b.run(""); raise AssertionError
except ValueError:
    assert b.events == ["closed"]
try:
    DataImporter(); raise AssertionError
except TypeError:
    pass`, `import csv, io
from abc import ABC, abstractmethod
from typing import final

class DataImporter(ABC):
    batch_size = 2
    def __init__(self):
        self.saved, self.events = [], []
    @final
    def run(self, raw):
        try:
            rows = self.parse(raw)
            valid = [self.transform(r) for r in rows if self.validate(r)]
            for i in range(0, len(valid), self.batch_size):
                self.save(valid[i:i + self.batch_size])
            return len(rows), len(valid)
        finally:
            self.close()
    @abstractmethod
    def parse(self, raw): ...
    def validate(self, row): return True
    def transform(self, row): return row
    def save(self, batch): self.saved.append(batch)
    def close(self): self.events.append("closed")

class CsvImporter(DataImporter):
    def parse(self, raw): return list(csv.DictReader(io.StringIO(raw)))

class StrictCsvImporter(CsvImporter):
    def validate(self, row): return row["email"].count("@") == 1`],
  ["c", "Sequence via collections.abc", "Write `Playlist(songs)` subclassing `collections.abc.Sequence`, implementing only `__getitem__` (support slices by returning a new Playlist) and `__len__`, so that `in`, iteration, `index`, `count` and `reversed` work through the mixin template methods. Add `__repr__` returning `\"Playlist([...])\"`.", `class Playlist:
    def __init__(self, songs): self.songs = list(songs)`, `import collections.abc
p = Playlist(["a", "b", "c", "b"])
assert isinstance(p, collections.abc.Sequence)
assert len(p) == 4 and p[1] == "b" and "c" in p and p.index("c") == 2 and p.count("b") == 2
assert list(reversed(p)) == ["b", "c", "b", "a"]
sub = p[1:3]
assert isinstance(sub, Playlist) and list(sub) == ["b", "c"]
assert repr(sub) == "Playlist(['b', 'c'])"
assert "__contains__" not in Playlist.__dict__ and "index" not in Playlist.__dict__`, `import collections.abc

class Playlist(collections.abc.Sequence):
    def __init__(self, songs): self._songs = list(songs)
    def __getitem__(self, i):
        if isinstance(i, slice):
            return Playlist(self._songs[i])
        return self._songs[i]
    def __len__(self): return len(self._songs)
    def __repr__(self): return f"Playlist({self._songs!r})"`],
  ["c", "Template method versus step functions", "Write a function `pipeline(source, read, parse, keep=None, transform=None)` implementing the same skeleton with functions: `rows = parse(read(source))`, filter with `keep` (default keep all), map with `transform` (default identity), return a list. Then write class `ReportJob` with template `run(source)` calling methods `read`, `parse`, `keep`, `transform` with the same defaults, so `JsonJob(ReportJob)` only overrides `parse` (json.loads).", `def pipeline(source, read, parse, keep=None, transform=None):
    return parse(source)

class ReportJob:
    def run(self, source):
        return self.parse(source)

class JsonJob(ReportJob):
    def parse(self, raw):
        import json
        return json.loads(raw)`, `import json
data = '[1, -2, 3]'
assert pipeline(data, read=lambda s: s, parse=json.loads) == [1, -2, 3]
assert pipeline(data, read=str.strip, parse=json.loads, keep=lambda r: r > 0, transform=lambda r: r * 10) == [10, 30]
assert JsonJob().run(" [4, 5] ") == [4, 5]
class Positive(JsonJob):
    def keep(self, r): return r > 0
assert Positive().run(data) == [1, 3]
class Doubled(Positive):
    def transform(self, r): return r * 2
assert Doubled().run(data) == [2, 6]`, `def pipeline(source, read, parse, keep=None, transform=None):
    keep = keep or (lambda r: True)
    transform = transform or (lambda r: r)
    return [transform(r) for r in parse(read(source)) if keep(r)]

class ReportJob:
    def run(self, source):
        return [self.transform(r) for r in self.parse(self.read(source)) if self.keep(r)]
    def read(self, source): return source.strip()
    def parse(self, raw): raise NotImplementedError
    def keep(self, row): return True
    def transform(self, row): return row

class JsonJob(ReportJob):
    def parse(self, raw):
        import json
        return json.loads(raw)`],
],
/* == end dp-template-method == */
/* == dp-strategy == */
'dp-strategy': [
  ["m", "What is the intent of Strategy?", ["Fix an algorithm’s skeleton","Define a family of interchangeable algorithms behind one interface","Change behaviour by state","Snapshot state"], 1, "Several ways for one job, all called alike, and one of them is handed in."],
  ["m", "Who usually chooses the strategy?", ["The strategy itself","The previous strategy","The garbage collector","The client or configuration"], 3, "A state changes by itself, a strategy is picked from outside."],
  ["m", "What smell does Strategy remove?", ["Deep nesting","Large classes","A growing if/elif switch over algorithm names","Global variables"], 2, "The same question in many places becomes one choice in one place."],
  ["m", "Simplest Pythonic one-method strategy?", ["A metaclass","A function (or functools.partial)","A singleton","A generator"], 1, "Functions are objects, so they can be handed over as they are."],
  ["m", "When is a class strategy better than a function?", ["Never","When the strategy has state, several methods or needs a name/docs","Always","Only for speed"], 1, "Visible settings or several methods justify a class."],
  ["m", "sorted(items, key=...) is an example of…", ["Strategy","Observer","Memento","Flyweight"], 0, "sorted() keeps its way of sorting and asks you only: by what?"],
  ["m", "A registry dict of strategies turns selection into…", ["code","data (config, tenant, A/B bucket)","inheritance","a singleton"], 1, "The last if becomes a lookup, and the keys are an allow list."],
  ["m", "Strategy vs Template Method?", ["Same","Template Method is run-time only","Strategy swaps the whole algorithm by composition at run time; Template Method varies steps by inheritance","Strategy uses inheritance"], 2, "One is handed in while running, the other is fixed when the class is written."],
  ["m", "Strategy vs State?", ["Same","Strategies switch themselves","States are chosen by config","States switch themselves and know successors; strategies are chosen by clients and independent"], 3, "Ask who changes it: the thing itself or the caller."],
  ["m", "A “fat data contract” means…", ["strategies get exactly what they need","strategies return dicts","strategies receive the whole context and reach into anything","strategies are frozen"], 2, "Hand over a small frozen contract, or it will depend on everything."],
  ["m", "Strategies wrapping other strategies (FreeOver(fallback=...)) is…", ["impossible","Singleton","Decorator applied to strategies","Visitor"], 2, "The same signature inside and outside makes it possible."],
  ["m", "Which Django feature uses strategies?", ["Authentication backends and password hashers","URLconf","Templates only","Migrations"], 0, "The settings list them, and each can be replaced."],
  ["m", "scikit-learn solver=\"lbfgs\" selects…", ["a dataset","an optimisation strategy","a singleton","a metric only"], 1, "The name selects one of several ways to find the optimum."],
  ["m", "tenacity’s wait=wait_exponential() is…", ["a retry strategy object","an observer","a memento","a facade"], 0, "Waiting and stopping are handed in as separate pieces."],
  ["m", "Which is a cost of Strategy?", ["More conditionals","No testability","Clients must know strategies exist; extra objects for trivial algorithms","No run-time swap"], 2, "Whoever reads way(trip) must look up who handed it in."],
  ["m", "Sharing a stateful strategy across requests can…", ["speed things up safely","leak per-user state between users","raise","freeze it"], 1, "The register holds one object for all requests at the same time."],
  ["m", "Deterministic A/B assignment usually hashes…", ["the time","the user id","a random number per request","the strategy name"], 1, "random would change at each click, and hash() of a text at each start."],
  ["m", "Which principle does Strategy serve most directly?", ["Open/closed","YAGNI","Law of Demeter","DRY only"], 0, "A new way is a new function; the checkout stays as it is."],
  ["m", "RAG chunking (fixed size, by heading, semantic) behind one interface is…", ["Singleton","Memento","Interpreter","Strategy"], 3, "All of them take a text and return pieces."],
  ["m", "Decorator vs Strategy (GoF metaphor)?", ["Same","Decorator changes the skin; Strategy changes the guts","Strategy changes the skin","Both change the skin"], 1, "A decorator keeps the thing and adds something around it."],
  ["o", `from decimal import Decimal
class Flat:
    def cost(self, kg): return Decimal(50)
class ByWeight:
    def __init__(self, per): self.per = Decimal(per)
    def cost(self, kg): return self.per * kg
class Checkout:
    def __init__(self, s): self.s = s
    def total(self, sub, kg): return sub + self.s.cost(kg)
print(Checkout(Flat()).total(100, 2), Checkout(ByWeight(8)).total(100, 2))`, ["150 150","116 116","TypeError","150 116"], 3, "The checkout is the same, only the way differs."],
  ["o", `words = ["pear", "Fig", "banana"]
print(sorted(words), sorted(words, key=str.lower), sorted(words, key=len))`, ["['banana', 'Fig', 'pear'] ['Fig', 'banana', 'pear'] ['Fig', 'pear', 'banana']","['pear', 'Fig', 'banana'] ['banana', 'Fig', 'pear'] ['Fig', 'pear', 'banana']","TypeError","['Fig', 'banana', 'pear'] ['banana', 'Fig', 'pear'] ['Fig', 'pear', 'banana']"], 3, "Uppercase sorts before lowercase by default; key changes the strategy."],
  ["o", `import functools
def by_distance(order, per_km, km): return per_km * km + order
ship = functools.partial(by_distance, per_km=2, km=10)
print(ship(5))`, ["25","15","20","TypeError"], 0, "A configured strategy via partial."],
  ["o", `S = {"flat": lambda kg: 50, "weight": lambda kg: 20 + 8 * kg}
def cost(kind, kg):
    try:
        return S[kind](kg)
    except KeyError:
        raise ValueError(f"unknown {kind!r}; known: {sorted(S)}") from None
try:
    print(cost("weight", 2), cost("drone", 1))
except ValueError as e:
    print(e)`, ["36 None","36","unknown 'drone'; known: ['flat', 'weight']","KeyError"], 2, "The print fails before printing because the second call raises."],
  ["o", `class FreeOver:
    def __init__(self, t, fallback): self.t, self.f = t, fallback
    def cost(self, sub): return 0 if sub >= self.t else self.f.cost(sub)
class Flat:
    def cost(self, sub): return 50
s = FreeOver(999, Flat())
print(s.cost(500), s.cost(1000))`, ["0 50","50 50","50 0","0 0"], 2, "The outer rule asks the inner one only below the limit."],
  ["o", `class C:
    def __init__(self, s): self.s = s
    def run(self, x): return self.s(x)
c = C(abs)
first = c.run(-3)
c.s = str
print(first, repr(c.run(-3)))`, ["3 -3","-3 '3'","TypeError","3 '-3'"], 3, "The way can be exchanged while the program is running."],
  ["o", `class NotPossible(Exception): pass
def bicycle(km):
    if km > 10: raise NotPossible
    return 2 * km
def parcel(km): return 9
def first_possible(*ways):
    def run(km):
        for w in ways:
            try: return w(km)
            except NotPossible: continue
        raise NotPossible
    return run
way = first_possible(bicycle, parcel)
print([way(km) for km in (3, 10, 11)])`, ["[6, 9, 9]","[6, 20, 22]","[6, 20, 9]","NotPossible"], 2, "At 11 km the bicycle refuses, and the next way answers."],
  ["o", `import json, datetime
def default(o):
    if isinstance(o, datetime.date): return o.isoformat()
    raise TypeError(type(o))
print(json.dumps({"d": datetime.date(2026, 11, 30)}, default=default))`, ["{\"d\": 2026-11-30}","TypeError","{\"d\": \"datetime.date(2026, 11, 30)\"}","{\"d\": \"2026-11-30\"}"], 3, "default= is a serialisation strategy."],
  ["o", `import zlib
def bucket(user_id, variants=("A", "B")):
    return variants[zlib.crc32(user_id.encode()) % len(variants)]
print(bucket("ada") == bucket("ada"), sorted({bucket(f"u{i}") for i in range(50)}))`, ["True ['A', 'B']","False ['A', 'B']","True ['A']","TypeError"], 0, "crc32 gives the same number for the same text on every computer."],
  ["o", `from typing import Protocol
class Pricing(Protocol):
    def price(self, base: float) -> float: ...
class Normal:
    def price(self, base): return base
class Sale:
    def __init__(self, pct): self.pct = pct
    def price(self, base): return round(base * (1 - self.pct), 2)
def checkout(p: Pricing, items): return sum(p.price(b) for b in items)
print(checkout(Normal(), [10, 20]), checkout(Sale(0.25), [10, 20]))`, ["30 30","22.5 22.5","TypeError","30 22.5"], 3, "Both fit the protocol without inheriting from it."],
  ["o", `import re
print(re.sub(r"\\d+", lambda m: str(int(m.group()) * 2), "a1 b20 c3"))`, ["a2 b40 c6","a1 b20 c3","a11 b2020 c33","TypeError"], 0, "A replacement strategy function."],
  ["o", `class Ctx:
    def __init__(self, strategy=None): self.strategy = strategy or (lambda xs: sorted(xs))
    def run(self, xs): return self.strategy(xs)
print(Ctx().run([3, 1, 2]), Ctx(lambda xs: sorted(xs, reverse=True)).run([3, 1, 2]))`, ["[1, 2, 3] [3, 2, 1]","[3, 1, 2] [3, 2, 1]","[1, 2, 3] [1, 2, 3]","TypeError"], 0, "The parameter has a sensible default."],
  ["t", "Explain the Strategy pattern and its participants.", "Strategy defines a family of algorithms, encapsulates each one, and makes them interchangeable so the algorithm varies independently from the clients that use it. Participants: Strategy (common interface), ConcreteStrategy (one algorithm each), Context (holds a strategy and delegates the varying part of its work to it, passing the data it needs) and Client (selects the strategy and configures the context). It replaces growing if/elif switches over algorithm names."],
  ["t", "How do you write a strategy in Python, and when does a class pay?", "Mostly as a plain function: the context takes a callable and calls it, as sorted does with key=. What remains from the interface is the agreed signature, written as type Delivery = Callable[[Trip], Decimal]. Settings go in beforehand with functools.partial or a closure. A class pays when one wants to see and compare the settings, so a frozen dataclass with __call__, or when there are several methods, described by a Protocol. A dictionary from name to callable chooses by text; unknown names give an error that lists the known ones."],
  ["t", "Compare Strategy with State and Template Method.", "Strategy: the client or configuration chooses an algorithm; strategies are independent and the context does not switch them itself; implemented by composition at run time. State: the object’s own states switch the current state as the lifecycle progresses and know their successors. Template Method: inheritance fixes an algorithm’s skeleton and subclasses override some steps at definition time; Strategy swaps the whole algorithm (or one step) through composition."],
  ["t", "What are the consequences of Strategy?", "Benefits: conditionals disappear, new algorithms are added without editing the context (open/closed), each algorithm is testable in isolation, strategies can be swapped at run time, and composition replaces a subclass per variant. Costs: clients must know the available strategies to choose one, the context may compute data some strategies ignore, and trivial algorithms gain extra objects; two stable branches are fine as an if."],
  ["t", "How do you decide what data a strategy receives?", "Pass exactly the inputs the algorithm needs as arguments (order subtotal, weight, destination) and keep the interface consistent across strategies. Passing the whole context lets strategies reach into anything and creates hidden coupling; if many strategies need different subsets, consider a small immutable input object (dataclass) built by the context. If one strategy needs extra data, reconsider the interface rather than special-casing callers."],
  ["t", "Give real-world examples of Strategy in Python.", "key= in sorted/min/max and itertools.groupby; json.dumps(default=...); re.sub with a replacement function; hashlib.new(name); compression choices in zipfile; Django authentication backends and password hashers; DRF permission and throttle classes; scikit-learn solver=/criterion= parameters; tenacity wait and stop strategies; RAG chunking and retrieval strategies; LLM routing strategies by cost, latency or quality."],
  ["t", "How would you introduce a new pricing strategy without risk?", "Since both have the same signature, first let the new one run in the shadow: the old one decides, the new one is calculated too, its differences and errors are only logged. Then give it to a small steady share, chosen by crc32(user) % 100, so that each customer always gets the same one; random would change at each click, and hash() of a text changes with each start of Python. Raise the share step by step, store the name of the strategy with each order so the results can be compared, and keep the old one until you are sure."],
  ["t", "How can strategies be composed?", "A strategy can wrap another one with the same interface, decorator-style: FreeOver(threshold, fallback=ByWeight(...)), Capped(max, inner=...), Express(multiplier, inner=...). Each rule stays tiny and combinations are configured as data rather than new classes. A list of strategies tried in order until one applies combines Strategy with Chain of Responsibility."],
  ["t", "Why can stateful strategies be dangerous in web applications?", "Strategy instances are often created once and shared across requests and threads. If a strategy caches per-user results or keeps mutable state, data can leak between users and race conditions appear. Keep shared strategies stateless (inputs in, result out), create stateful ones per request, or protect and key their state properly."],
  ["t", "When is Strategy overkill?", "When there is a single algorithm with no realistic second variant, or two simple branches that are unlikely to grow; an if-statement is clearer. Introduce Strategy when the number of variants grows, when variants are selected by configuration or data, when they need independent testing, or when the same switch appears in several places."],
  ["c", "Shipping strategies with a registry", "Write strategies with `cost(order)` where order is a dict with \"subtotal\" and \"kg\": `FlatRate(amount)`, `ByWeight(base, per_kg)`, and `FreeOver(threshold, fallback)`. Write `Checkout(strategy).total(order)` and `strategy_for(name)` returning a NEW strategy from the registry names \"flat\" (50), \"weight\" (20, 8) and \"promo\" (free over 500, else flat 50); unknown names raise ValueError listing known names.", `class FlatRate:
    def __init__(self, amount): self.amount = amount
    def cost(self, order): return self.amount

class Checkout:
    def __init__(self, strategy): self.strategy = strategy
    def total(self, order):
        if order["kg"] > 1:
            return order["subtotal"] + 20 + 8 * order["kg"]
        return order["subtotal"] + 50`, `o = {"subtotal": 400, "kg": 3}
assert Checkout(FlatRate(50)).total(o) == 450
assert Checkout(ByWeight(20, 8)).total(o) == 444
assert Checkout(FreeOver(300, FlatRate(50))).total(o) == 400
assert Checkout(strategy_for("promo")).total(o) == 450
assert Checkout(strategy_for("promo")).total({"subtotal": 600, "kg": 1}) == 600
assert strategy_for("flat") is not strategy_for("flat")
try:
    strategy_for("drone"); raise AssertionError
except ValueError as e:
    assert "flat" in str(e) and "weight" in str(e) and "promo" in str(e)`, `class FlatRate:
    def __init__(self, amount): self.amount = amount
    def cost(self, order): return self.amount

class ByWeight:
    def __init__(self, base, per_kg): self.base, self.per_kg = base, per_kg
    def cost(self, order): return self.base + self.per_kg * order["kg"]

class FreeOver:
    def __init__(self, threshold, fallback): self.threshold, self.fallback = threshold, fallback
    def cost(self, order):
        return 0 if order["subtotal"] >= self.threshold else self.fallback.cost(order)

class Checkout:
    def __init__(self, strategy): self.strategy = strategy
    def total(self, order): return order["subtotal"] + self.strategy.cost(order)

REGISTRY = {
    "flat": lambda: FlatRate(50),
    "weight": lambda: ByWeight(20, 8),
    "promo": lambda: FreeOver(500, FlatRate(50)),
}

def strategy_for(name):
    try:
        return REGISTRY[name]()
    except KeyError:
        raise ValueError(f"unknown {name!r}; known: {sorted(REGISTRY)}") from None`],
  ["c", "Function strategies for text normalisation", "Write `normalise(text, *steps)` applying each step function in order. Provide strategies `strip_spaces` (collapse runs of whitespace to one space and strip), `lower`, and `make_replace(mapping)` returning a function replacing every key with its value. Unknown step types (non-callables) raise TypeError.", `def normalise(text, *steps):
    return text.lower()

def strip_spaces(t): return t
def lower(t): return t.lower()
def make_replace(mapping): return lambda t: t`, `assert normalise("  Hello   World ", strip_spaces, lower) == "hello world"
fix = make_replace({"colour": "color", "&": "and"})
assert normalise("Colour & Light", lower, fix) == "color and light"
assert normalise("A  B", lower) == "a  b"
assert normalise("x") == "x"
try:
    normalise("x", "lower"); raise AssertionError
except TypeError:
    pass`, `import re

def normalise(text, *steps):
    for step in steps:
        if not callable(step):
            raise TypeError(f"step {step!r} is not callable")
        text = step(text)
    return text

def strip_spaces(t): return re.sub(r"\\s+", " ", t).strip()
def lower(t): return t.lower()
def make_replace(mapping):
    def replace(t):
        for k, v in mapping.items():
            t = t.replace(k, v)
        return t
    return replace`],
  ["c", "Deterministic A/B strategy selection", "Write `choose(user_id, strategies)` where strategies is a dict name → callable; it picks a name deterministically using `zlib.crc32(user_id.encode()) % len(names)` over the SORTED names and returns `(name, strategy)`. Write `rank(user_id, items, strategies)` returning `(name, strategy(items))`. With strategies \"popular\" (sort by \"views\" descending) and \"recent\" (sort by \"ts\" descending), each user must always get the same variant.", `import zlib

def choose(user_id, strategies):
    import random
    name = random.choice(list(strategies))
    return name, strategies[name]

def rank(user_id, items, strategies):
    name, s = choose(user_id, strategies)
    return name, s(items)`, `import zlib
S = {"recent": lambda xs: sorted(xs, key=lambda x: -x["ts"]),
     "popular": lambda xs: sorted(xs, key=lambda x: -x["views"])}
items = [{"id": 1, "views": 5, "ts": 3}, {"id": 2, "views": 9, "ts": 1}, {"id": 3, "views": 1, "ts": 7}]
for u in ("ada", "bo", "cy", "dan"):
    n1, _ = choose(u, S); n2, _ = choose(u, S)
    assert n1 == n2
    expected = sorted(S)[zlib.crc32(u.encode()) % 2]
    assert n1 == expected
name, ranked = rank("ada", items, S)
assert [x["id"] for x in ranked] == ([2, 1, 3] if name == "popular" else [3, 1, 2])
assert {choose(f"user{i}", S)[0] for i in range(40)} == {"popular", "recent"}`, `import zlib

def choose(user_id, strategies):
    names = sorted(strategies)
    name = names[zlib.crc32(user_id.encode()) % len(names)]
    return name, strategies[name]

def rank(user_id, items, strategies):
    name, strategy = choose(user_id, strategies)
    return name, strategy(items)`],
],
/* == end dp-strategy == */
};
