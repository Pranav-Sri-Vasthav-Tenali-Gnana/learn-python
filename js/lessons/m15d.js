import { lesson } from '../mk.js';
// Module “Complete Design Patterns” "Complete Design Patterns", part D: behavioural patterns 7-11.
export default {
/* == dp-observer == */
'dp-observer': lesson({
  learn: ['Recognise hard-wired notifications and polling', 'Name the participants: Subject, Observer, ConcreteSubject, ConcreteObserver', 'Implement attach/detach/notify with push and pull models', 'Write Pythonic observers: callables, event buses, weak references', 'Handle failures, ordering, re-entrancy and slow observers', 'Recognise Observer in signals, callbacks, logging and pub/sub systems'],
  met: ['Coupling', 'Fan-out', 'Leak risk'],
  boxes: [['subject', 'Subject', 'bolt', 'attach / notify'], ['observer', 'Observer', 'eye', 'update(event)'], ['o1', 'EmailSender', 'chat', 'observer'], ['o2', 'Analytics', 'chart', 'observer'], ['event', 'Event', 'doc', 'payload']],
  steps: [
    { tag: 'PROBLEM', n: 'Hard-wired', h: 'Problem: one change must reach many interested parties',
      p: ['When an order is paid, an email must go out, analytics must record revenue, inventory must update, and a webhook must fire. Writing `email.send(...); analytics.track(...); inventory.commit(...); webhooks.fire(...)` inside `Order.mark_paid()` couples the core domain to four unrelated modules, and adding a fifth (loyalty points) means editing the order class again. The alternative, every interested module **polling** orders for changes, wastes work and adds delay.',
        'The order should announce “I was paid” and not care who listens.'],
      c: ['warn', 'Calling every interested module directly couples the subject to all of them; polling wastes work and adds latency.'], bad: ['subject'], f: [['subject', 'o1', 'bad', 'email.send()'], ['subject', 'o2', 'bad', 'analytics.track()']], note: 'def mark_paid(self):\n    self.status = "paid"; email.send(...); analytics.track(...); inventory.commit(...)   # grows forever', m: ['tight', 'hard-coded', '—'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: a one-to-many dependency with automatic notification',
      p: ['Observer defines a **one-to-many** dependency between objects so that when one object (the **subject**) changes state, all its dependents (**observers**) are **notified** and updated automatically. Observers **subscribe** (attach) and **unsubscribe** (detach) at run time; the subject only knows that it has a list of things with an `update` method.',
        'This is the basis of event-driven programming: GUIs, signals, reactive streams, webhooks and pub/sub messaging.'],
      c: ['key', 'Subject keeps a list of observers and notifies them all; observers subscribe and unsubscribe at run time.'], on: ['subject', 'observer'], f: [['subject', 'o1', 'good', 'notify'], ['subject', 'o2', 'good', 'notify']], note: 'order.subscribe(email_sender); order.subscribe(analytics)\norder.mark_paid()   # both notified', m: ['loose', 'dynamic', 'manage'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Subject**: knows its observers and provides `attach`, `detach`, `notify`. **Observer**: the update interface. **ConcreteSubject**: holds the state observers care about and calls `notify` when it changes. **ConcreteObserver**: reacts (sends an email, records metrics), possibly querying the subject for details.',
        'Collaboration: the subject changes, calls `notify()`, which calls `update()` on each observer in turn. Observers must not assume an order, and the subject must not assume what observers do.'],
      c: ['tip', 'The subject depends only on the Observer interface; observers must not rely on notification order.'], on: ['subject', 'observer', 'o1', 'o2', 'event'], f: [['subject', 'event', 'acc', 'creates'], ['event', 'o1', 'good', 'update(e)'], ['event', 'o2', 'good', 'update(e)']], note: 'for obs in list(self._observers): obs.update(event)', m: ['loose', 'dynamic', 'manage'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`Subject` keeps `self._observers = []`; `attach(o)` appends (ignoring duplicates), `detach(o)` removes, `notify(event)` iterates over a **copy** of the list (so observers may detach during notification) and calls `o.update(event)`. `Order(Subject).mark_paid()` changes its status and calls `self.notify(OrderPaid(order_id, amount))`. `EmailSender` and `Analytics` implement `update`.',
        'The Build-it tab attaches three observers, pays an order, detaches one, pays another, and shows a failing observer not stopping the others.'],
      c: ['tip', 'Iterate over a copy of the observer list so observers can unsubscribe while being notified.'], on: ['subject', 'o1', 'o2'], note: 'def notify(self, event):\n    for obs in list(self._observers):\n        obs.update(event)', m: ['loose', 'dynamic', 'manage'] },
    { tag: 'THEORY', n: 'Push vs pull', h: 'Theory: push and pull models',
      p: ['**Push**: the subject sends everything observers might need in the event (`OrderPaid(order_id, amount, currency, customer_email)`). Observers stay independent of the subject’s API, events can be serialised and queued, but the subject must guess what observers need. **Pull**: the subject sends a minimal notice (“I changed”, maybe itself) and observers query it for what they need. Flexible, but observers become coupled to the subject’s interface and may read a state that has already changed again.',
        'Modern systems mostly **push immutable event objects** (frozen dataclasses), which also makes them easy to log, test and send across processes.'],
      c: ['key', 'Push immutable event objects with the data observers need; pull couples observers to the subject.'], on: ['event'], note: '@dataclass(frozen=True)\nclass OrderPaid:\n    order_id: str\n    amount: Decimal\n    email: str', m: ['loose', 'dynamic', 'manage'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic observers: callables and event buses',
      p: ['An observer does not need a class: any **callable** works (`order.subscribe(send_receipt)`). A generic **event bus** maps event types (or names) to lists of handlers: `bus.subscribe(OrderPaid, send_receipt)` and `bus.publish(OrderPaid(...))`. A decorator makes registration declarative: `@bus.on(OrderPaid)`. The domain object only calls `bus.publish`.',
        'Handlers keyed by **event type** give typing and discoverability; handlers keyed by **strings** (“order.paid”) are flexible but typo-prone.'],
      c: ['key', 'Observers as callables; an event bus keyed by event type; @bus.on(EventType) for registration.'], on: ['subject', 'observer'], note: '@bus.on(OrderPaid)\ndef send_receipt(e: OrderPaid): ...\nbus.publish(OrderPaid("o-1", Decimal("99"), "ada@example.com"))', m: ['loose', 'dynamic', 'manage'] },
    { tag: 'THEORY', n: 'Lapsed listeners', h: 'Theory: memory leaks and weak references',
      p: ['A subject’s observer list holds **strong references**. An observer that is no longer used elsewhere (a closed window, a finished request handler) stays alive because the subject still references it, and keeps receiving events: the **lapsed listener** problem, a classic memory leak. Bound methods make it worse: `subject.attach(self.on_change)` keeps `self` alive.',
        'Fixes: always **detach** (context managers or `try/finally` around subscriptions), or store observers weakly: `weakref.WeakSet` for objects, `weakref.WeakMethod` for bound methods (dead entries disappear automatically). Django signals use weak references by default (`weak=True`).'],
      c: ['warn', 'Subjects keep observers alive: detach explicitly, or hold them with WeakSet/WeakMethod.'], on: ['observer'], bad: ['subject'], note: 'self._observers = weakref.WeakSet()\nref = weakref.WeakMethod(obj.on_change)   # for bound methods', m: ['loose', 'dynamic', 'use weakrefs'] },
    { tag: 'THEORY', n: 'Failures & cascades', h: 'Theory: failures, ordering, re-entrancy and slow observers',
      p: ['**Failures**: if observer 2 raises, observers 3..n never run and the exception reaches the subject’s caller. Catch and log per observer (or collect errors) unless failure must abort the operation. **Ordering**: do not depend on it; if you must, make it explicit (priorities). **Re-entrancy/cascades**: an observer that changes the subject triggers another notification during the first; guard or queue events. **Slow observers** (sending email) block the subject: offload to a task queue, a thread pool or `asyncio` tasks.',
        '**Transactions**: notifying inside a database transaction that later rolls back sends emails about orders that never existed; publish after commit (Django `transaction.on_commit`).'],
      c: ['warn', 'Isolate observer failures, never rely on order, avoid cascades, offload slow work, publish after commit.'], on: ['subject'], bad: ['o2'], note: 'transaction.on_commit(lambda: bus.publish(OrderPaid(...)))', m: ['loose', 'dynamic', 'manage'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **loose coupling** (subject knows only an interface), **open/closed** (new reactions without touching the subject), **broadcast** communication, and dynamic subscription.',
        'Costs: **unexpected updates** (a harmless-looking change triggers expensive cascades), **hard-to-follow control flow** (who reacts to this?), memory leaks from lapsed listeners, and error-handling and ordering questions. Good tooling (listing subscribers, logging events) is essential in large systems.'],
      c: ['tip', 'Decoupled broadcast; pay with implicit control flow. Log events and make subscriptions discoverable.'], on: ['subject', 'observer'], note: 'gain: loose coupling, OCP, broadcast   ·   cost: implicit flow, cascades, leaks, error handling', m: ['loose', 'dynamic', 'manage'] },
    { tag: 'CASE', n: 'Real uses', h: 'Observer in real code',
      p: ['**Django signals** (`post_save`, `request_finished`), **SQLAlchemy events**, **logging** (a logger notifies its handlers), **asyncio** `Future.add_done_callback`, `concurrent.futures` callbacks, tkinter/Qt signals and slots, `watchdog` file-system observers, property observers in traitlets/Pydantic validators.',
        'At system scale: webhooks, Kafka/RabbitMQ pub/sub, Redis pub/sub, WebSocket broadcasts, and **LangChain callback handlers** (`on_llm_start`, `on_tool_end`) used for tracing and streaming.'],
      c: ['tip', 'Signals, ORM events, done-callbacks, GUI signals, webhooks, pub/sub, LangChain callbacks.'], on: ['subject', 'o1', 'o2'], note: '@receiver(post_save, sender=Order)\ndef on_order_saved(sender, instance, created, **kw): ...', m: ['loose', 'dynamic', 'common'] },
    { tag: 'CASE', n: 'Compare', h: 'Observer versus pub/sub, Mediator and event sourcing',
      p: ['Classic **Observer**: the subject holds its observers directly. **Publish/subscribe**: a **broker** (event bus, message queue) sits between publishers and subscribers, so neither knows the other; it adds topics, persistence, delivery guarantees and cross-process delivery. **Mediator**: colleagues talk through a coordinator that decides what to do; observers decide for themselves.',
        '**Event sourcing** stores the events themselves as the source of truth, and projections are observers that build read models. **Command** expresses intent (“PlaceOrder”, may be rejected); events express facts (“OrderPlaced”).'],
      c: ['key', 'Observer: subject holds observers. Pub/sub: a broker decouples both sides. Mediator: a coordinator decides.'], on: ['subject'], table: [['Pattern', 'Coupling', 'Decides reactions'], ['Observer', 'subject knows observer interface', 'each observer'], ['Pub/sub', 'both know only the broker/topic', 'each subscriber'], ['Mediator', 'colleagues know mediator', 'the mediator'], ['Chain', 'links know next', 'first capable link']], note: 'facts fan out → Observer / pub-sub', m: ['loose', 'dynamic', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Observer',
      table: [['Aspect', 'Summary'], ['Intent', 'one-to-many dependency; notify dependents on change'], ['Participants', 'Subject, Observer, ConcreteSubject, ConcreteObserver'], ['Model', 'push immutable events'], ['Pythonic', 'callables, event bus by type, @bus.on'], ['Watch', 'lapsed listeners (weakrefs), failures, order, cascades, slow work, publish after commit'], ['Seen in', 'Django signals, done-callbacks, logging, webhooks, pub/sub']],
      c: ['tip', 'Next: State.'], on: ['subject', 'observer', 'o1', 'o2', 'event'], note: 'announce facts; let listeners decide', m: ['loose', 'dynamic', 'manage'] },
  ],
  code: { title: 'PYTHON', src: `import weakref
from collections import defaultdict
from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True)
class OrderPaid:                              # push model: immutable event
    order_id: str
    amount: Decimal

class Subject:
    def __init__(self): self._observers = []
    def attach(self, obs):
        if obs not in self._observers:
            self._observers.append(obs)
    def detach(self, obs): self._observers.remove(obs)
    def notify(self, event):
        for obs in list(self._observers):       # copy: observers may detach
            try:
                obs.update(event)
            except Exception as e:              # one failure must not stop the rest
                print(f"  observer {type(obs).__name__} failed: {e}")

class Order(Subject):
    def __init__(self, order_id):
        super().__init__()
        self.order_id, self.status = order_id, "new"
    def mark_paid(self, amount):
        self.status = "paid"
        self.notify(OrderPaid(self.order_id, amount))

class EmailSender:
    def update(self, e): print(f"  email: receipt for {e.order_id} ({e.amount})")
class Analytics:
    def __init__(self): self.revenue = Decimal(0)
    def update(self, e): self.revenue += e.amount
class Flaky:
    def update(self, e): raise RuntimeError("webhook timeout")

email, stats = EmailSender(), Analytics()
o1 = Order("o-1")
for obs in (email, Flaky(), stats):
    o1.attach(obs)
o1.mark_paid(Decimal("99.50"))
o1.detach(email)
o1.mark_paid(Decimal("10.00"))
print("revenue tracked:", stats.revenue)

# ---- Pythonic event bus keyed by event type
class Bus:
    def __init__(self): self._handlers = defaultdict(list)
    def on(self, event_type):
        def deco(fn):
            self._handlers[event_type].append(fn)
            return fn
        return deco
    def publish(self, event):
        for fn in list(self._handlers[type(event)]):
            fn(event)

bus = Bus()
@bus.on(OrderPaid)
def loyalty_points(e): print(f"  +{int(e.amount)} points for {e.order_id}")
@bus.on(OrderPaid)
def audit(e): print(f"  audit: {e}")
bus.publish(OrderPaid("o-2", Decimal("42")))

# ---- weak observers avoid lapsed listeners
class WeakSubject:
    def __init__(self): self._observers = weakref.WeakSet()
    def attach(self, obs): self._observers.add(obs)
    def count(self): return len(self._observers)

ws = WeakSubject()
temp = EmailSender()
ws.attach(temp)
print("observers before del:", ws.count())
del temp
print("observers after del :", ws.count())` },
  quiz: [
    ['Why iterate over a copy of the observer list in notify()?', ['Speed', 'So observers can detach during notification safely', 'Thread safety guarantee'], 1, 'Mutating while iterating is unsafe.'],
    ['What is the lapsed listener problem?', ['Slow observers', 'Subjects keep unused observers alive (memory leak) and still notify them', 'Missing events'], 1, 'Detach or use weak references.'],
    ['Observer vs pub/sub?', ['Same', 'Pub/sub puts a broker between publishers and subscribers', 'Pub/sub has no subscribers'], 1, 'Broker decoupling.'],
  ] }),
/* == end dp-observer == */
/* == dp-state == */
'dp-state': lesson({
  learn: ['Recognise status-based if/elif chains repeated across methods', 'Name the participants: Context, State, ConcreteState', 'Implement state objects that perform transitions', 'Use table-driven state machines with enums and guards', 'Persist state safely and handle concurrent transitions', 'Contrast State with Strategy and recognise it in workflows and protocols'],
  met: ['Conditionals', 'Transitions', 'Safety'],
  boxes: [['context', 'Context', 'doc', 'Order'], ['state', 'State', 'layers', 'interface'], ['s1', 'Pending', 'clock', 'pay() / cancel()'], ['s2', 'Paid', 'dollar', 'ship() / refund()'], ['s3', 'Shipped', 'route', 'deliver()']],
  steps: [
    { tag: 'PROBLEM', n: 'If-soup', h: 'Problem: every method switches on the status',
      p: ['An `Order` has a `status` string. `pay()` checks `if status == "pending": ... elif status == "paid": raise ... elif status == "cancelled": raise ...`; `ship()`, `cancel()` and `refund()` repeat the same chain with different rules. Adding a state (“on hold”) means editing every method, and the allowed transitions are scattered across them, so nobody can see the lifecycle at a glance. Bugs appear as **illegal transitions** (shipping a cancelled order).',
        'The behaviour of the object depends on its state, but the code is organised by operation, not by state.'],
      c: ['warn', 'Status if/elif chains in every method scatter the lifecycle and let illegal transitions slip through.'], bad: ['context'], note: 'def ship(self):\n    if self.status == "paid": ...\n    elif self.status in ("pending", "cancelled"): raise ...\n    elif self.status == "shipped": ...', m: ['many', 'scattered', 'weak'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: behaviour changes when internal state changes',
      p: ['State allows an object to **alter its behaviour when its internal state changes**; the object will appear to change its class. Each state becomes a class implementing all state-dependent operations; the **context** (Order) holds the current state object and delegates every operation to it. Transitions replace the context’s state object with another.',
        'The code is now organised **by state**: everything `Paid` can do lives in `Paid`, and illegal operations raise in one obvious place.'],
      c: ['key', 'One class per state; the context delegates to its current state object; transitions swap that object.'], on: ['context', 'state'], f: [['context', 's1', 'good', 'delegates']], note: 'order.pay()   → self.state.pay(self)   → Pending.pay switches order.state to Paid', m: ['none', 'explicit', 'strong'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Context**: the object clients use (`Order`); holds a reference to a ConcreteState and delegates state-specific requests. **State**: interface for the state-dependent behaviour. **ConcreteState**: implements behaviour for one state (`Pending`, `Paid`, `Shipped`, `Cancelled`).',
        'Collaboration: the context passes itself to the state (`self.state.pay(self)`) so the state can read data and **trigger transitions** (`order.transition_to(Paid())`). Either the context or the states can define the transitions; letting states decide keeps each state’s rules together.'],
      c: ['tip', 'The context passes itself to the state so the state can act and switch to the next state.'], on: ['context', 'state', 's1', 's2', 's3'], f: [['s1', 's2', 'good', 'pay'], ['s2', 's3', 'good', 'ship']], note: 'Pending --pay--> Paid --ship--> Shipped --deliver--> Delivered;  Pending/Paid --cancel--> Cancelled', m: ['none', 'explicit', 'strong'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`OrderState` base class implements every operation as `raise IllegalTransition(f"cannot {op} a {self.name} order")`. `Pending` overrides `pay` (transition to `Paid`) and `cancel`; `Paid` overrides `ship` and `refund`; `Shipped` overrides `deliver`. `Order.transition_to(state)` records history. Because the base class rejects everything, each state only lists what it **allows**.',
        'The Build-it tab drives an order through its lifecycle, tries an illegal operation, and prints the transition history.'],
      c: ['tip', 'Base state rejects every operation; concrete states override only what they allow.'], on: ['s1', 's2', 's3'], note: 'class Paid(OrderState):\n    def ship(self, order): order.transition_to(Shipped())\n    def refund(self, order): order.transition_to(Refunded())', m: ['none', 'explicit', 'strong'] },
    { tag: 'SOLUTION', n: 'Table-driven', h: 'Table-driven state machines',
      p: ['When states differ mainly in **which transitions are allowed** (not in complex behaviour), a **transition table** is clearer than classes: `TRANSITIONS = {(Status.PENDING, "pay"): Status.PAID, (Status.PAID, "ship"): Status.SHIPPED, ...}` with an `Enum` for states. `fire(event)` looks up `(state, event)`, raises if missing, optionally checks a **guard** (`can_ship` requires an address) and runs **actions** on entry/exit.',
        'The whole lifecycle is now **data**: printable, testable exhaustively, and renderable as a diagram. Libraries such as `transitions` and `django-fsm` implement this style.'],
      c: ['key', 'Mostly-transition logic → an Enum + (state, event) → next-state table with guards and actions.'], on: ['state'], note: 'class Status(Enum): PENDING = "pending"; PAID = "paid"; SHIPPED = "shipped"\nTRANSITIONS[(Status.PAID, "ship")] = Status.SHIPPED', m: ['none', 'one table', 'strong'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic details: shared states and persistence',
      p: ['State objects that hold no per-context data are **stateless** and can be **shared** (module-level instances or class-level singletons, a Flyweight): every pending order points to the same `PENDING` object. Per-context data (amounts, timestamps) belongs on the context, not on the state.',
        'For **persistence** store the state’s **name** (an enum value) in the database column, and map it back to the state object when loading: `order.state = STATES[row.status]`. Never pickle state objects into rows.'],
      c: ['tip', 'Share stateless state objects; persist the state name (enum value), not the object.'], on: ['state', 'context'], note: 'STATES = {s.name: s for s in (Pending(), Paid(), Shipped())}\norder.state = STATES[row["status"]]', m: ['none', 'explicit', 'strong'] },
    { tag: 'THEORY', n: 'Concurrency', h: 'Theory: concurrent transitions',
      p: ['Two requests can load the same pending order and both call `pay()` (double payment) or one `ship()` while another `cancel()`s. In-memory checks are not enough across processes. Use the database: **optimistic locking** (`UPDATE orders SET status = "paid", version = version + 1 WHERE id = ? AND status = "pending" AND version = ?` and check the affected row count) or **row locks** (`SELECT ... FOR UPDATE`).',
        'Make transitions **idempotent** where possible (paying an already-paid order with the same payment id is a no-op) so retries are safe.'],
      c: ['warn', 'Guard transitions in the database (conditional UPDATE / row lock); in-memory checks race across processes.'], on: ['context'], bad: ['s1'], note: 'UPDATE orders SET status = "paid" WHERE id = 7 AND status = "pending"   -- 0 rows → someone else won', m: ['none', 'explicit', 'DB-guarded'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **state-specific behaviour localised** in one class per state; **explicit transitions**; **open/closed** for new states (mostly); conditionals removed from the context; illegal operations rejected consistently.',
        'Costs: **more classes**; transitions spread across state classes can be hard to see as a whole (a table or diagram helps); states may need access to context internals. With few states and simple rules, an enum plus a table is lighter.'],
      c: ['tip', 'Classes when behaviour differs per state; a table when it is mostly about allowed transitions.'], on: ['state'], note: 'gain: localised behaviour, explicit transitions, OCP   ·   cost: class count, scattered transitions', m: ['none', 'explicit', 'strong'] },
    { tag: 'CASE', n: 'State vs Strategy', h: 'State versus Strategy',
      p: ['Both delegate to an object behind an interface and swap it. **Strategy** is chosen **by the client** (or configuration) and strategies are independent of each other; the context does not change strategy by itself. **State** objects are chosen **by the states themselves** as the object’s lifecycle progresses; states **know about each other** (Pending knows the next state is Paid), and the client usually does not choose them.',
        'Rule of thumb: “how should this be done?” → Strategy. “What is this object allowed to do right now?” → State.'],
      c: ['key', 'Strategy: client picks, independent. State: object transitions itself, states know their successors.'], on: ['state'], table: [['', 'Strategy', 'State'], ['Who switches', 'client / configuration', 'the states (lifecycle)'], ['Know each other?', 'no', 'yes, successors'], ['Question answered', 'how to do X', 'what is allowed now']], note: 'pricing algorithm → Strategy · order lifecycle → State', m: ['none', 'explicit', 'compare'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Per-context data stored on shared state objects** (one order’s tracking number leaking into another). **Missing transitions** (no way out of “on hold”). **Transitions with side effects but no idempotency.** **Status changed directly** (`order.status = "shipped"`) bypassing the machine; make the field private and expose only events.',
        'Also beware **state explosion**: combining independent dimensions (payment status × shipping status × review status) into one machine multiplies states; model them as separate machines.'],
      c: ['warn', 'No data on shared states, no dead ends, no direct status writes, separate machines for independent dimensions.'], bad: ['context'], note: 'order.status = "shipped"   # bypasses every rule; expose order.fire("ship") only', m: ['none', 'careful', 'strong'] },
    { tag: 'CASE', n: 'Real uses', h: 'State in real code',
      p: ['TCP connections (the GoF example: Listen, Established, Closed), `asyncio.Future`/`Task` (pending, cancelled, finished), HTTP/2 stream states, parsers and tokenizers, `threading` objects. Business workflows: orders, payments, subscriptions, support tickets, document approval (django-fsm, `transitions`, AWS Step Functions).',
        'LLM agents are state machines: plan → act (call a tool) → observe → decide (done or loop); LangGraph makes the states and conditional edges explicit, and game AI uses the same idea for enemy behaviour.'],
      c: ['tip', 'TCP, asyncio futures, order/payment workflows, agent loops (LangGraph), game AI.'], on: ['state', 's1', 's2', 's3'], note: 'agent: PLAN → ACT → OBSERVE → (DONE | PLAN)', m: ['none', 'explicit', 'common'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: State',
      table: [['Aspect', 'Summary'], ['Intent', 'behaviour changes with internal state; object seems to change class'], ['Participants', 'Context, State, ConcreteState'], ['Forms', 'state classes; Enum + transition table with guards'], ['Python', 'shared stateless states; persist enum names'], ['Watch', 'concurrent transitions (DB guards), direct status writes, state explosion'], ['Seen in', 'TCP, asyncio.Future, django-fsm, agent loops']],
      c: ['tip', 'Next: Strategy.'], on: ['context', 'state', 's1', 's2', 's3'], note: 'organise code by state, make transitions explicit', m: ['none', 'explicit', 'strong'] },
  ],
  code: { title: 'PYTHON', src: `from enum import Enum

class IllegalTransition(Exception): pass

# ---- classic: one class per state
class OrderState:
    name = "?"
    def _reject(self, op): raise IllegalTransition(f"cannot {op} a {self.name} order")
    def pay(self, order): self._reject("pay")
    def ship(self, order): self._reject("ship")
    def deliver(self, order): self._reject("deliver")
    def cancel(self, order): self._reject("cancel")

class Pending(OrderState):
    name = "pending"
    def pay(self, order): order.transition_to(PAID)
    def cancel(self, order): order.transition_to(CANCELLED)
class Paid(OrderState):
    name = "paid"
    def ship(self, order):
        if not order.address:
            raise IllegalTransition("cannot ship without an address")   # guard
        order.transition_to(SHIPPED)
    def cancel(self, order): order.transition_to(CANCELLED)              # refund elsewhere
class Shipped(OrderState):
    name = "shipped"
    def deliver(self, order): order.transition_to(DELIVERED)
class Delivered(OrderState): name = "delivered"
class Cancelled(OrderState): name = "cancelled"

# stateless states are shared (flyweights)
PENDING, PAID, SHIPPED, DELIVERED, CANCELLED = Pending(), Paid(), Shipped(), Delivered(), Cancelled()
STATES = {s.name: s for s in (PENDING, PAID, SHIPPED, DELIVERED, CANCELLED)}

class Order:                                  # Context
    def __init__(self, order_id, address=None, status="pending"):
        self.order_id, self.address = order_id, address
        self.state = STATES[status]            # load from the persisted name
        self.history = [status]
    def transition_to(self, state):
        self.state = state
        self.history.append(state.name)
    def pay(self): self.state.pay(self)
    def ship(self): self.state.ship(self)
    def deliver(self): self.state.deliver(self)
    def cancel(self): self.state.cancel(self)

o = Order("o-1", address="Pune")
o.pay(); o.ship(); o.deliver()
print(o.order_id, "->", " > ".join(o.history))
try:
    o.cancel()
except IllegalTransition as e:
    print("rejected:", e)

o2 = Order("o-2")
o2.pay()
try:
    o2.ship()
except IllegalTransition as e:
    print("guard:", e)
print("persist this:", o2.state.name, "| reload:", type(Order("o-2", status=o2.state.name).state).__name__)

# ---- table-driven alternative
class Status(Enum):
    PENDING = "pending"; PAID = "paid"; SHIPPED = "shipped"; CANCELLED = "cancelled"

TRANSITIONS = {
    (Status.PENDING, "pay"): Status.PAID,
    (Status.PENDING, "cancel"): Status.CANCELLED,
    (Status.PAID, "ship"): Status.SHIPPED,
    (Status.PAID, "cancel"): Status.CANCELLED,
}

def fire(status, event):
    try:
        return TRANSITIONS[(status, event)]
    except KeyError:
        raise IllegalTransition(f"{event!r} not allowed in {status.value}") from None

s = Status.PENDING
for ev in ("pay", "ship"):
    s = fire(s, ev)
print("table machine ended in:", s)
print("allowed from PAID:", sorted(e for (st, e) in TRANSITIONS if st is Status.PAID))
try:
    fire(Status.SHIPPED, "pay")
except IllegalTransition as e:
    print("rejected:", e)` },
  quiz: [
    ['In the State pattern, who usually performs transitions?', ['The client', 'The state objects (via the context)', 'A global function'], 1, 'States know their successors.'],
    ['What should you persist for an order’s state?', ['The pickled state object', 'The state name / enum value', 'Nothing'], 1, 'Map it back on load.'],
    ['How do you prevent two processes paying the same order?', ['An in-memory flag', 'A conditional UPDATE or row lock in the database', 'A bigger server'], 1, 'Guard transitions in the DB.'],
  ] }),
/* == end dp-state == */
/* == dp-strategy == */
'dp-strategy': lesson({
  learn: ['Recognise algorithm selection hidden in growing if/elif chains', 'Name the participants: Context, Strategy, ConcreteStrategy', 'Implement Strategy with classes, functions, partials and registries', 'Decide what data the context passes to the strategy', 'Contrast Strategy with State, Template Method and Command', 'Recognise strategies in key=, sklearn solvers, auth backends and retry policies'],
  met: ['Conditionals', 'Swappable', 'Testability'],
  boxes: [['client', 'Client', 'user', 'chooses'], ['context', 'Context', 'doc', 'Checkout'], ['strategy', 'Strategy', 'layers', 'interface'], ['sa', 'FlatRate', 'tool', 'algorithm A'], ['sb', 'ByWeight', 'scale', 'algorithm B']],
  steps: [
    { tag: 'PROBLEM', n: 'Growing if', h: 'Problem: algorithms selected by a growing if/elif',
      p: ['Shipping cost depends on the carrier: flat rate, by weight, by distance zones, free over ₹999, express multiplier... `def shipping_cost(order, method): if method == "flat": ... elif method == "weight": ... elif ...` grows with every carrier, each branch is hard to test alone, and the same switch appears again in the quote page, the invoice and the admin report.',
        'The algorithms are different ways of doing **the same job**; only the choice varies.'],
      c: ['warn', 'A switch over algorithm names grows forever and gets duplicated wherever the choice is needed.'], bad: ['context'], note: 'if method == "flat": cost = 50\nelif method == "weight": cost = 20 + 8 * kg\nelif method == "zone": ...', m: ['growing', 'no', 'hard'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: interchangeable algorithms behind one interface',
      p: ['Strategy defines a **family of algorithms**, encapsulates each one, and makes them **interchangeable**. The **context** (Checkout) holds a strategy and calls it through a common interface (`cost(order)`); the client or configuration decides which strategy to plug in. Algorithms vary independently from the clients that use them.',
        'Adding a carrier is adding a strategy; the context and the other strategies do not change.'],
      c: ['key', 'Same job, different algorithms: each in its own strategy; the context calls the common interface.'], on: ['context', 'strategy'], f: [['context', 'strategy', 'good', 'cost(order)']], note: 'checkout = Checkout(shipping=ByWeight(per_kg=8))\ncheckout.total(order)', m: ['none', 'yes', 'isolated'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Strategy**: the common interface for all supported algorithms. **ConcreteStrategy**: implements one algorithm. **Context**: is configured with a strategy, keeps a reference to it, and may pass it the data it needs (or itself). **Client**: creates or selects the strategy and gives it to the context.',
        'Collaboration: the context forwards requests to its strategy. Strategy and context must agree on **what data** the strategy needs: pass exactly that (arguments), or pass the context and let the strategy pull.'],
      c: ['tip', 'Agree on the data contract: pass the strategy what it needs, not the whole world.'], on: ['client', 'context', 'strategy', 'sa', 'sb'], f: [['client', 'context', 'acc', 'set strategy'], ['context', 'sa', 'good', 'cost()'], ['context', 'sb', 'dim', 'alternative']], note: 'Client → Context(strategy=ByWeight()) → strategy.cost(order)', m: ['none', 'yes', 'isolated'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`ShippingStrategy` (ABC or Protocol) declares `cost(order) -> Decimal`. `FlatRate(amount)`, `ByWeight(base, per_kg)` and `FreeOver(threshold, fallback)` implement it; `FreeOver` **wraps another strategy** (strategies can compose). `Checkout(shipping)` calls `self.shipping.cost(order)` in `total()`. The strategy can be **swapped at run time** (`checkout.shipping = Express(...)`).',
        'Each strategy is tested in isolation with a handful of orders, and the context is tested with a fake strategy.'],
      c: ['tip', 'Strategies are small, configurable, composable objects; swap them at run time.'], on: ['strategy', 'sa', 'sb'], note: 'class ByWeight:\n    def __init__(self, base, per_kg): self.base, self.per_kg = base, per_kg\n    def cost(self, order): return self.base + self.per_kg * order.kg', m: ['none', 'yes', 'isolated'] },
    { tag: 'SOLUTION', n: 'Functions', h: 'Pythonic: functions are strategies',
      p: ['When a strategy is one method with no configuration, use a **function**: `Checkout(shipping=flat_rate)` and `self.shipping(order)`. Configured strategies become **closures** or `functools.partial(by_weight, base=20, per_kg=8)`. Type them with `Callable[[Order], Decimal]` or a `Protocol` with `__call__`.',
        'Python’s built-ins are designed this way: `sorted(items, key=strategy)`, `max(..., key=...)`, `min`, `itertools.groupby(key=...)`, `json.dumps(default=...)`, `re.sub(pattern, repl_function, s)`. Classes are still right when a strategy has state, several methods, or needs a name and docs.'],
      c: ['key', 'One-method strategies are functions or partials; key= and default= parameters are Strategy in the stdlib.'], on: ['strategy'], note: 'sorted(orders, key=lambda o: (o.priority, o.created))\nship = functools.partial(by_weight, base=20, per_kg=8)', m: ['none', 'yes', 'trivial'] },
    { tag: 'SOLUTION', n: 'Selection', h: 'Selecting strategies: registries and configuration',
      p: ['Where does the choice come from? Often **configuration or data**: a carrier code on the order, a tenant setting, a feature flag. Map names to strategies with a **registry dict** (`SHIPPING = {"flat": FlatRate(50), "weight": ByWeight(20, 8)}`) built at startup, and validate unknown names with a helpful error. That moves the last `if/elif` into data.',
        'A/B testing is the same mechanism: choose strategy A or B per user (deterministically, by hashing the user id), log which one was used, compare outcomes.'],
      c: ['tip', 'A registry dict turns strategy selection into data (config, tenant, A/B bucket).'], on: ['client', 'strategy'], note: 'SHIPPING = {"flat": FlatRate(50), "weight": ByWeight(20, 8)}\nstrategy = SHIPPING[order.carrier]', m: ['none', 'by config', 'isolated'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **eliminates conditionals**, **open/closed** for new algorithms, each algorithm **testable in isolation**, runtime switching, and composition over inheritance (no subclass of Checkout per carrier). Families of related algorithms can share helpers via a base class or plain functions.',
        'Costs: clients must **know the strategies exist** to choose one; communication overhead (the context may compute data a simple strategy ignores); and more objects. For one or two fixed algorithms that never change, an `if` is fine.'],
      c: ['tip', 'Worth it when algorithms vary or grow; for two stable branches, an if is simpler.'], on: ['strategy'], note: 'gain: no conditionals, OCP, isolated tests, runtime swap   ·   cost: clients must know options, extra objects', m: ['none', 'yes', 'isolated'] },
    { tag: 'CASE', n: 'Compare', h: 'Strategy versus State, Template Method, Command and Bridge',
      p: ['**State**: the object switches its own state objects as its lifecycle progresses; strategies are chosen by the client and do not know each other. **Template Method**: varies **steps** of an algorithm through **inheritance** (compile-time); Strategy varies the **whole** algorithm through **composition** (run time). **Command**: encapsulates a request (what + arguments) to run later; a strategy encapsulates how a job is done. **Bridge**: a long-lived split of two hierarchies rather than one swappable algorithm.',
        'Decorator changes an object’s skin (around), Strategy its guts (inside).'],
      c: ['key', 'Strategy (composition, whole algorithm, run time) vs Template Method (inheritance, some steps, definition time).'], on: ['strategy'], table: [['Pattern', 'Varies', 'Mechanism'], ['Strategy', 'whole algorithm', 'composition, run time'], ['Template Method', 'some steps', 'inheritance, definition time'], ['State', 'behaviour per lifecycle state', 'states switch themselves'], ['Command', 'which request runs later', 'request object']], note: 'how to do a job → Strategy', m: ['none', 'yes', 'compare'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Fat data contracts**: passing the entire context so strategies reach into anything (hidden coupling). **Inconsistent interfaces**: one strategy needs extra arguments the others do not, so callers start special-casing again. **Stateful strategies shared across requests** (a strategy caching per-user results used by every user). **Strategy for its own sake** with a single implementation.',
        'Also keep strategy choice **in one place** (composition root or registry); scattering `ByWeight()` constructions around the code recreates the switch.'],
      c: ['warn', 'Narrow data contract, consistent interface, no shared mutable state, choose in one place.'], bad: ['context'], note: 'def cost(self, checkout):   # gets everything: user, cart, db session, request...', m: ['none', 'careful', 'isolated'] },
    { tag: 'CASE', n: 'Real uses', h: 'Strategy in real code',
      p: ['Standard library: `key=` in `sorted`/`min`/`max`, `json.dumps(default=...)`, `hashlib.new(name)`, `zipfile` compression methods, `logging.Formatter` styles, `random.Random` subclasses. Frameworks: Django **authentication backends** and **password hashers** (PBKDF2, Argon2, bcrypt), DRF permission and throttle classes, scikit-learn `solver=`/`criterion=` parameters, **tenacity** `wait=wait_exponential()` and `stop=` strategies.',
        'AI apps: **routing strategies** choosing a model by cost/latency/quality, **chunking strategies** for RAG (fixed size, by heading, semantic), and **retrieval strategies** (BM25, dense, hybrid) behind one retriever interface.'],
      c: ['tip', 'key=, auth backends, password hashers, sklearn solvers, tenacity wait/stop, RAG chunkers and retrievers.'], on: ['sa', 'sb'], note: 'PASSWORD_HASHERS = ["...Argon2PasswordHasher", "...PBKDF2PasswordHasher"]   # strategies in settings', m: ['none', 'yes', 'common'] },
    { tag: 'CASE', n: 'Composing', h: 'Composing strategies',
      p: ['Strategies can **wrap** other strategies: `FreeOver(999, fallback=ByWeight(...))`, `Capped(max=200, inner=Zone(...))`, `Express(multiplier=1.5, inner=...)`. That is Decorator applied to strategies, and it keeps each rule tiny while allowing rich combinations configured as data.',
        'A **chain** of strategies (try the cheapest carrier that can deliver; fall back to the next) combines Strategy with Chain of Responsibility.'],
      c: ['tip', 'Wrap strategies with other strategies (decorator-style) to compose rules without new classes per combination.'], on: ['sa', 'sb', 'strategy'], note: 'shipping = FreeOver(999, fallback=Capped(200, inner=ByWeight(20, 8)))', m: ['none', 'yes', 'composable'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Strategy',
      table: [['Aspect', 'Summary'], ['Intent', 'family of interchangeable algorithms behind one interface'], ['Participants', 'Context, Strategy, ConcreteStrategy, Client'], ['Pythonic', 'functions, partials, closures; classes for stateful/multi-method'], ['Selection', 'registry dict from config, tenant, A/B bucket'], ['Vs', 'State (self-switching), Template Method (inheritance of steps)'], ['Seen in', 'key=, auth backends, hashers, sklearn solvers, tenacity']],
      c: ['tip', 'Next: Template Method.'], on: ['client', 'context', 'strategy', 'sa', 'sb'], note: 'plug in how; keep what', m: ['none', 'yes', 'isolated'] },
  ],
  code: { title: 'PYTHON', src: `import functools
from dataclasses import dataclass
from decimal import Decimal
from typing import Callable, Protocol

@dataclass
class Order:
    subtotal: Decimal
    kg: Decimal
    carrier: str = "flat"

class ShippingStrategy(Protocol):
    def cost(self, order: Order) -> Decimal: ...

class FlatRate:
    def __init__(self, amount): self.amount = Decimal(amount)
    def cost(self, order): return self.amount

class ByWeight:
    def __init__(self, base, per_kg): self.base, self.per_kg = Decimal(base), Decimal(per_kg)
    def cost(self, order): return self.base + self.per_kg * order.kg

class FreeOver:                                  # a strategy wrapping a strategy
    def __init__(self, threshold, fallback): self.threshold, self.fallback = Decimal(threshold), fallback
    def cost(self, order):
        return Decimal(0) if order.subtotal >= self.threshold else self.fallback.cost(order)

class Checkout:                                  # Context
    def __init__(self, shipping: ShippingStrategy):
        self.shipping = shipping
    def total(self, order):
        return order.subtotal + self.shipping.cost(order)

order = Order(Decimal("750"), Decimal("3.5"))
for s in (FlatRate(50), ByWeight(20, 8), FreeOver(999, ByWeight(20, 8)), FreeOver(500, FlatRate(50))):
    print(f"{type(s).__name__:<9} total = {Checkout(s).total(order)}")

# runtime swap
co = Checkout(FlatRate(50))
co.shipping = ByWeight(10, 5)
print("after swap:", co.total(order))

# registry: the choice becomes data
SHIPPING = {"flat": FlatRate(50), "weight": ByWeight(20, 8), "promo": FreeOver(500, FlatRate(50))}
def total_for(order):
    try:
        strategy = SHIPPING[order.carrier]
    except KeyError:
        raise ValueError(f"unknown carrier {order.carrier!r}; known: {sorted(SHIPPING)}") from None
    return Checkout(strategy).total(order)
print("by carrier code:", total_for(Order(Decimal("600"), Decimal("1"), "promo")))

# functions as strategies
def by_distance(order, per_km, km):
    return Decimal(per_km) * km
class FnCheckout:
    def __init__(self, shipping: Callable[[Order], Decimal]): self.shipping = shipping
    def total(self, order): return order.subtotal + self.shipping(order)
print("partial strategy:", FnCheckout(functools.partial(by_distance, per_km="2.5", km=12)).total(order))

# the stdlib is built on strategies
words = ["pear", "Fig", "banana", "apple"]
print(sorted(words), sorted(words, key=str.lower), sorted(words, key=len))` },
  quiz: [
    ['Who usually chooses the strategy?', ['The strategy itself', 'The client or configuration', 'The previous strategy'], 1, 'Unlike State.'],
    ['Simplest Pythonic one-method strategy?', ['A metaclass', 'A function (or partial)', 'A singleton'], 1, 'Functions are first-class.'],
    ['Strategy vs Template Method?', ['Same', 'Strategy swaps the whole algorithm by composition; Template Method varies steps by inheritance', 'Template Method is run-time only'], 1, 'Composition vs inheritance.'],
  ] }),
/* == end dp-strategy == */
/* == dp-template-method == */
'dp-template-method': lesson({
  learn: ['Recognise duplicated algorithms that differ in a few steps', 'Name the participants: AbstractClass (template method, primitive operations, hooks), ConcreteClass', 'Implement a template method with abstract steps and optional hooks', 'Explain the Hollywood principle and protect the skeleton', 'Choose between Template Method and Strategy/composition', 'Recognise template methods in unittest, threading, Django views and collections.abc'],
  met: ['Duplication', 'Extension points', 'Coupling'],
  boxes: [['abstract', 'AbstractClass', 'layers', 'run() skeleton'], ['step1', 'read()', 'doc', 'abstract step'], ['step2', 'parse()', 'code', 'abstract step'], ['hook', 'validate()', 'check', 'hook (optional)'], ['concrete', 'ConcreteClass', 'gear', 'CsvImporter']],
  steps: [
    { tag: 'PROBLEM', n: 'Duplication', h: 'Problem: the same algorithm copied with small differences',
      p: ['A data platform imports CSV, JSON and Excel files. Each importer does the same thing: open the source, parse records, validate them, transform, save in batches, report statistics, and close the source. Each class re-implements the whole sequence, and when a fix is needed (batch size, error reporting, always closing the file) it must be applied three times, and one copy is always forgotten.',
        'Only one or two steps (how to parse) truly differ.'],
      c: ['warn', 'Copy-pasted algorithms that differ in a few steps drift apart; every fix must be applied N times.'], bad: ['concrete'], note: 'class CsvImporter: def run(self): open; parse csv; validate; save; report; close\nclass JsonImporter: def run(self): open; parse json; validate; save; report; close   # same, again', m: ['high', 'none', '—'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: fix the skeleton, defer some steps to subclasses',
      p: ['Template Method defines the **skeleton of an algorithm** in a method, deferring some steps to subclasses. Subclasses redefine certain steps **without changing the algorithm’s structure**. The base class’s `run()` (the template method) calls `self.read()`, `self.parse()`, `self.validate()`... in a fixed order; subclasses implement only the steps that differ.',
        'Shared behaviour (ordering, batching, error handling, cleanup) is written once in the base class.'],
      c: ['key', 'run() fixes the order and shared logic; subclasses override only the varying steps.'], on: ['abstract'], f: [['abstract', 'step1', 'good', '1'], ['abstract', 'step2', 'good', '2'], ['abstract', 'hook', 'acc', '3']], note: 'def run(self, source):\n    raw = self.read(source); rows = self.parse(raw)\n    rows = [r for r in rows if self.validate(r)]; return self.save(rows)', m: ['none', 'defined', 'inheritance'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants: template, primitive operations, hooks',
      p: ['**AbstractClass**: defines the **template method** and declares **primitive operations** (abstract steps subclasses must implement, such as `parse`) and **hooks** (steps with a default, often empty, implementation that subclasses **may** override, such as `validate` returning True or `before_save`). **ConcreteClass**: implements the primitive operations and overrides hooks as needed.',
        'Collaboration: the client calls the template method on a concrete instance; the base class drives, calling down into subclass steps through `self`.'],
      c: ['tip', 'Abstract steps = must implement. Hooks = optional, with a sensible default.'], on: ['abstract', 'step1', 'step2', 'hook', 'concrete'], f: [['concrete', 'step2', 'good', 'implements'], ['concrete', 'hook', 'dim', 'may override']], note: '@abstractmethod\ndef parse(self, raw): ...          # primitive operation\ndef validate(self, row): return True   # hook', m: ['none', 'defined', 'inheritance'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`DataImporter(ABC)` implements `run(source)`: `read` → `parse` → filter with `validate` → `transform` (hook, identity by default) → `save` in batches → return a report; a `try/finally` guarantees `close()`. `CsvImporter` implements `parse` with `csv.DictReader`; `JsonImporter` with `json.loads`; `StrictCsvImporter` overrides the `validate` hook.',
        'The Build-it tab runs both importers on in-memory data and shows that the shared report and validation logic exist once.'],
      c: ['tip', 'Put invariants (ordering, batching, cleanup with finally) in the template; subclasses cannot forget them.'], on: ['abstract', 'concrete'], note: 'class JsonImporter(DataImporter):\n    def parse(self, raw): return json.loads(raw)', m: ['none', 'defined', 'inheritance'] },
    { tag: 'THEORY', n: 'Hollywood', h: 'Theory: the Hollywood principle and inversion of control',
      p: ['“**Don’t call us, we’ll call you.**” In Template Method the base class calls the subclass’s methods, not the other way round. This **inversion of control** is the essence of frameworks: you subclass `TestCase` and write `test_x`; the framework decides when to call `setUp`, your test and `tearDown`. Libraries are called by your code; frameworks call your code.',
        'Hooks are therefore a framework’s **extension points**. Designing a good template is designing which steps can be customised, and which invariants cannot.'],
      c: ['key', 'Template Method is inversion of control: the base (framework) calls your steps.'], on: ['abstract', 'hook'], note: 'unittest runner: setUp() → test_method() → tearDown()   (you never call them yourself)', m: ['none', 'defined', 'IoC'] },
    { tag: 'SOLUTION', n: 'Protect', h: 'Protecting the skeleton',
      p: ['Subclasses should not override `run()` itself, or the invariants are lost. Python cannot forbid it, but you can signal and check: decorate it with `typing.final` (mypy reports overrides), name steps clearly (`_parse` or `do_parse`) and document which are hooks, and keep the template short so its structure is obvious.',
        'Keep the number of hooks small. Ten hooks that interact make subclasses guess the order and side effects, which brings back the fragility you wanted to remove.'],
      c: ['tip', 'Mark the template @typing.final, keep hooks few and documented.'], on: ['abstract'], note: 'from typing import final\n@final\ndef run(self, source): ...', m: ['none', 'guarded', 'inheritance'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic alternatives: functions, composition and context managers',
      p: ['Inheritance is not the only way to vary steps. Pass the varying steps as **functions** (`run(source, parse=json.loads, validate=...)`): that is Strategy for each step, and it avoids a class per variant. **Context managers** are templates for “setup, your code, teardown”: `@contextmanager` gives you the skeleton (`try/yield/finally`), and the `with` body is the varying step.',
        '`collections.abc` uses Template Method brilliantly: implement `__getitem__` and `__len__` on a `Sequence` subclass and you get `__contains__`, `__iter__`, `index`, `count` and `__reversed__` for free, all template methods built on your two primitives.'],
      c: ['key', 'Steps as functions (composition), context managers for setup/teardown, collections.abc mixins for free methods.'], on: ['abstract', 'step2'], note: 'class Deck(collections.abc.Sequence):\n    def __getitem__(self, i): ...\n    def __len__(self): ...\n# __contains__, __iter__, index, count come for free', m: ['none', 'defined', 'either'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **code reuse** of the invariant parts, **controlled extension points**, invariants enforced in one place, and a natural framework structure (inversion of control).',
        'Costs: **inheritance coupling** (subclasses depend on the base class’s internals and call order), the **fragile base class** problem (changing the template can break subclasses), Liskov risks when overridden steps break assumptions, and flow that jumps between base and subclass, which is harder to read than a straight function.'],
      c: ['warn', 'Reuse and invariants, paid for with inheritance coupling and fragile base classes.'], on: ['abstract', 'concrete'], note: 'gain: reuse, invariants, extension points   ·   cost: inheritance coupling, fragile base class', m: ['none', 'defined', 'inheritance'] },
    { tag: 'CASE', n: 'Vs Strategy', h: 'Template Method versus Strategy',
      p: ['Both let you vary part of an algorithm. **Template Method** uses **inheritance**: the variation is chosen when you **define a subclass**, and steps can share state through `self`. **Strategy** uses **composition**: the variation is an object chosen at **run time**, and you can combine variations without a class per combination.',
        'Prefer Strategy (or step functions) when variants combine freely or are chosen by configuration; prefer Template Method inside frameworks where the base class owns the lifecycle and steps share a lot of state. Factory Method is often one of the steps of a template method.'],
      c: ['key', 'Template Method = inheritance, definition-time. Strategy = composition, run-time.'], on: ['abstract'], table: [['', 'Template Method', 'Strategy'], ['Mechanism', 'inheritance', 'composition'], ['Varies', 'some steps', 'whole algorithm (or one step)'], ['Chosen', 'by subclassing', 'at run time'], ['Combinations', 'class per combination', 'free composition']], note: 'framework lifecycle → Template Method · pluggable behaviour → Strategy', m: ['none', 'defined', 'compare'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Overriding the template** instead of a step. **Forgetting `super()`** in a hook that must chain (`setUp` in a test base class). **Too many hooks**, interacting in non-obvious order. **Abstract steps that most subclasses implement identically** (that should be a default). **Deep hierarchies** of templates on templates (BaseImporter → CsvImporter → StrictCsvImporter → ...), where the actual algorithm is spread across five files.',
        'If you need a variation along two independent axes, Template Method forces a subclass per combination; switch to composition.'],
      c: ['warn', 'Don’t override the template, chain super() in hooks, few hooks, shallow hierarchies.'], bad: ['concrete'], note: 'class MyTest(BaseTest):\n    def setUp(self):\n        super().setUp()    # forget this and the base fixture never runs', m: ['none', 'careful', 'inheritance'] },
    { tag: 'CASE', n: 'Real uses', h: 'Template Method in real code',
      p: ['**unittest.TestCase** (`setUp`/`tearDown` around each test), **threading.Thread.run**, **socketserver.BaseRequestHandler** (`setup`/`handle`/`finish`), **html.parser.HTMLParser** (`handle_starttag`...), **logging.Handler.emit**, **ast.NodeVisitor**, **collections.abc** mixin methods, `json.JSONEncoder.default`.',
        'Django class-based views: `dispatch()` calls `get()`/`post()`; `ListView` calls `get_queryset()`, `get_context_data()`, `get_template_names()`. DRF `APIView`, Scrapy spiders (`parse`), pytest plugin hooks, and PyTorch `nn.Module.forward` (called by `__call__`, which adds hooks around it).'],
      c: ['tip', 'TestCase, Thread.run, Django CBVs, collections.abc, nn.Module.forward: templates you already extend.'], on: ['abstract', 'hook'], note: 'class OrderList(ListView):\n    model = Order\n    def get_queryset(self): return super().get_queryset().filter(paid=True)', m: ['none', 'defined', 'common'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Template Method',
      table: [['Aspect', 'Summary'], ['Intent', 'fix an algorithm’s skeleton; subclasses fill in steps'], ['Participants', 'AbstractClass (template, primitive operations, hooks), ConcreteClass'], ['Principle', 'Hollywood: the base calls you (inversion of control)'], ['Protect', '@final template, few documented hooks, invariants in base'], ['Alternatives', 'step functions (Strategy), context managers, collections.abc'], ['Seen in', 'TestCase, Thread.run, Django CBVs, nn.Module']],
      c: ['tip', 'Next: Visitor, the last pattern.'], on: ['abstract', 'step1', 'step2', 'hook', 'concrete'], note: 'skeleton above, details below', m: ['none', 'defined', 'inheritance'] },
  ],
  code: { title: 'PYTHON', src: `import collections.abc, csv, io, json
from abc import ABC, abstractmethod
from typing import final

class DataImporter(ABC):
    batch_size = 2

    @final
    def run(self, source):                         # the template method
        raw = self.read(source)
        try:
            rows = self.parse(raw)                 # primitive operation
            valid = [self.transform(r) for r in rows if self.validate(r)]
            batches = [valid[i:i + self.batch_size] for i in range(0, len(valid), self.batch_size)]
            for b in batches:
                self.save(b)
            return f"{type(self).__name__}: {len(rows)} read, {len(valid)} saved in {len(batches)} batches"
        finally:
            self.close()                           # invariant: always runs

    def read(self, source): return source          # default step
    @abstractmethod
    def parse(self, raw): ...
    def validate(self, row): return True           # hook
    def transform(self, row): return row           # hook
    def save(self, batch): print("  save", batch)
    def close(self): print("  closed")

class CsvImporter(DataImporter):
    def parse(self, raw): return list(csv.DictReader(io.StringIO(raw)))

class JsonImporter(DataImporter):
    def parse(self, raw): return json.loads(raw)
    def transform(self, row): return {**row, "name": row["name"].title()}

class StrictCsvImporter(CsvImporter):
    def validate(self, row): return row["email"].count("@") == 1

CSV = "name,email\\nada,ada@x.io\\nbob,bob-at-x.io\\ncy,cy@x.io\\n"
JSON = '[{"name": "dan", "email": "d@x.io"}, {"name": "eve", "email": "e@x.io"}]'
print(CsvImporter().run(CSV))
print(StrictCsvImporter().run(CSV))
print(JsonImporter().run(JSON))

# collections.abc: implement 2 primitives, get many methods (template methods) free
class Deck(collections.abc.Sequence):
    def __init__(self, cards): self._cards = list(cards)
    def __getitem__(self, i): return self._cards[i]
    def __len__(self): return len(self._cards)

d = Deck(["A", "K", "Q", "K"])
print("K" in d, d.index("Q"), d.count("K"), list(reversed(d)))` },
  quiz: [
    ['In Template Method, what does the base class own?', ['Only abstract methods', 'The algorithm skeleton and its invariants', 'Nothing'], 1, 'Subclasses fill in steps.'],
    ['A hook is…', ['a required abstract step', 'an optional step with a default implementation', 'a decorator'], 1, 'Override if needed.'],
    ['The Hollywood principle says…', ['Subclasses call the base', 'The base/framework calls your code', 'Never use inheritance'], 1, 'Inversion of control.'],
  ] }),
/* == end dp-template-method == */
/* == dp-visitor == */
'dp-visitor': lesson({
  learn: ['Recognise operations scattered across a stable class hierarchy', 'Explain double dispatch and the accept/visit protocol', 'Implement classic visitors and Pythonic visit_<Type> dispatch', 'Use functools.singledispatch and match as visitor alternatives', 'Know the trade-off: easy new operations, hard new element types', 'Recognise visitors in ast.NodeVisitor, linters, formatters and SQL compilers'],
  met: ['New operations', 'New types', 'Encapsulation'],
  boxes: [['client', 'Client', 'user', 'applies visitors'], ['element', 'Element', 'layers', 'accept(visitor)'], ['elements', 'Circle / Rect / Group', 'grid', 'concrete elements'], ['visitor', 'Visitor', 'eye', 'visit_x()'], ['cvisitor', 'Area / SVG / JSON', 'tool', 'concrete visitors']],
  steps: [
    { tag: 'PROBLEM', n: 'Scattered ops', h: 'Problem: every new operation edits every class',
      p: ['A drawing app has `Circle`, `Rect` and `Group` (a composite of shapes). Product asks for area, SVG export, JSON export, bounding boxes, hit testing and printing. Adding each as a method on every shape class bloats the classes with unrelated concerns (SVG knowledge inside geometry classes) and edits all of them for each new operation. Doing it outside with `if isinstance(s, Circle): ... elif isinstance(s, Rect): ...` scatters type switches that silently miss new types.',
        'The **set of classes is stable**, but **operations keep coming**.'],
      c: ['warn', 'Stable hierarchy, growing operations: methods bloat every class; isinstance chains scatter and go stale.'], bad: ['elements'], note: 'def to_svg(s):\n    if isinstance(s, Circle): ...\n    elif isinstance(s, Rect): ...\n    elif isinstance(s, Group): ...   # repeated per operation', m: ['hard', 'easy', 'mixed'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: new operations without changing element classes',
      p: ['Visitor represents an **operation** to be performed on the elements of an object structure. It lets you define a **new operation without changing the classes** of the elements on which it operates. Each operation becomes a visitor class with one method per element type (`visit_circle`, `visit_rect`, `visit_group`); elements only implement a generic `accept(visitor)`.',
        'Adding SVG export is adding `SvgVisitor`; the shape classes stay untouched and focused on geometry.'],
      c: ['key', 'One visitor class per operation, one visit method per element type; elements only accept().'], on: ['visitor', 'cvisitor'], f: [['client', 'cvisitor', 'acc', 'new op = new visitor']], note: 'area = shape.accept(AreaVisitor())\nsvg = shape.accept(SvgVisitor())', m: ['easy', 'hard', 'exposed'] },
    { tag: 'THEORY', n: 'Double dispatch', h: 'Theory: double dispatch',
      p: ['Ordinary method calls dispatch on **one** type: `shape.area()` picks the method by `type(shape)`. Visitor needs the code to depend on **two** types: the element’s and the visitor’s. Classic trick: `element.accept(visitor)` dispatches on the element, and inside `Circle.accept` the call `visitor.visit_circle(self)` dispatches on the visitor. Two virtual calls = **double dispatch**.',
        'Languages with method overloading write `visitor.visit(self)` and let the compiler choose by static type; Python has no overloading, so it uses distinct method names or looks the method up by the element’s class name at run time.'],
      c: ['key', 'accept() dispatches on the element, visit_x() on the visitor: two dispatches select the code.'], on: ['element', 'visitor'], f: [['element', 'visitor', 'good', 'visitor.visit_circle(self)']], note: 'class Circle:\n    def accept(self, v): return v.visit_circle(self)', m: ['easy', 'hard', 'exposed'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Visitor**: declares a visit operation for each ConcreteElement class. **ConcreteVisitor**: implements every visit operation for one task (area, SVG), possibly accumulating state while traversing. **Element**: declares `accept(visitor)`. **ConcreteElement**: implements `accept` by calling the matching visit method. **ObjectStructure**: the collection or composite being visited (often a Composite), which may provide traversal.',
        'Who traverses? Either the structure (Group’s `accept` visits children), the visitor (its `visit_group` recurses), or an iterator. Choose one and be consistent.'],
      c: ['tip', 'Decide who traverses children (structure or visitor) and stick to it.'], on: ['client', 'element', 'elements', 'visitor', 'cvisitor'], f: [['client', 'elements', 'acc', 'accept(v)'], ['elements', 'cvisitor', 'good', 'visit_x(self)']], note: 'Group.accept(v) → v.visit_group(self) → recurses into children.accept(v)', m: ['easy', 'hard', 'exposed'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['Shapes are dataclasses with `accept`. `AreaVisitor.visit_circle` returns πr², `visit_rect` w·h, `visit_group` sums `child.accept(self)`. `SvgVisitor` returns markup strings and joins children inside `<g>`. The Build-it tab applies three visitors (area, SVG, JSON-ready dicts) to the same drawing without changing a shape class.',
        'An abstract `ShapeVisitor` base with `@abstractmethod` for every `visit_x` makes a visitor that forgets a type fail at instantiation, not in production.'],
      c: ['tip', 'An ABC with one abstract visit method per type makes incomplete visitors fail early.'], on: ['cvisitor', 'elements'], note: 'class AreaVisitor(ShapeVisitor):\n    def visit_circle(self, c): return math.pi * c.r ** 2\n    def visit_group(self, g): return sum(s.accept(self) for s in g.shapes)', m: ['easy', 'hard', 'exposed'] },
    { tag: 'SOLUTION', n: 'Pythonic dispatch', h: 'Pythonic: visit_<ClassName> lookup (the ast.NodeVisitor way)',
      p: ['Python can skip `accept` entirely: a base `Visitor.visit(node)` looks up `getattr(self, "visit_" + type(node).__name__, self.generic_visit)` and calls it. Elements need no visitor-related code at all, and a `generic_visit` fallback handles unknown types (recursing into children, or raising). This is exactly how `ast.NodeVisitor` and `ast.NodeTransformer` work.',
        'Trade-off: dispatch by **name** is dynamic and concise but invisible to type checkers; a typo in `visit_Rectangle` silently falls back to `generic_visit`.'],
      c: ['key', 'visit() + getattr("visit_" + class name) + generic_visit: no accept() needed (ast.NodeVisitor style).'], on: ['visitor'], dim: ['element'], note: 'def visit(self, node):\n    return getattr(self, "visit_" + type(node).__name__, self.generic_visit)(node)', m: ['easy', 'hard', 'exposed'] },
    { tag: 'SOLUTION', n: 'singledispatch & match', h: 'functools.singledispatch and match as visitors',
      p: ['`functools.singledispatch` turns a function into a type-dispatched generic function: `@singledispatch def area(shape)`, then `@area.register def _(c: Circle)`. Each operation is a set of registered implementations, extensible from other modules, and dispatch follows the MRO (a subclass uses its parent’s implementation). `singledispatchmethod` does the same for methods.',
        'Structural pattern matching is the most direct form: `match shape: case Circle(r=r): ... case Rect(w=w, h=h): ... case Group(shapes=ss): ...`. With dataclasses this reads like a definition by cases, and a final `case _: raise TypeError` catches unknown types.'],
      c: ['key', 'singledispatch = an extensible visitor per operation; match = a visitor written by cases.'], on: ['cvisitor'], note: '@singledispatch\ndef area(s): raise TypeError(type(s))\n@area.register\ndef _(c: Circle): return math.pi * c.r ** 2', m: ['easy', 'hard', 'exposed'] },
    { tag: 'THEORY', n: 'Trade-off', h: 'Theory: the expression problem',
      p: ['Visitor flips the usual object-oriented trade-off. With methods on classes, **adding a type** is easy (one class) but **adding an operation** touches every class. With visitors, **adding an operation** is easy (one visitor) but **adding a type** touches **every visitor**. This tension is called the **expression problem**.',
        'Therefore use Visitor when the element hierarchy is **stable** (AST node types of a language, a document model) and operations keep growing (linting rules, formatters, code generators, exporters). If new element types appear often, keep operations as methods.'],
      c: ['warn', 'Visitor: new operations easy, new element types hard (every visitor changes). Use it for stable hierarchies.'], on: ['cvisitor'], bad: ['elements'], table: [['Design', 'Add a type', 'Add an operation'], ['Methods on classes', 'easy', 'edit every class'], ['Visitor', 'edit every visitor', 'easy']], note: 'stable types + growing operations → Visitor', m: ['easy', 'hard', 'exposed'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **open/closed for operations**; related behaviour **gathered** in one visitor (all SVG logic together) and unrelated behaviour kept out of element classes (single responsibility); visitors can **accumulate state** across a traversal (counting nodes, collecting symbols, computing bounds).',
        'Costs: adding element types is expensive; elements must expose enough **public state** for visitors to work, weakening encapsulation; double dispatch is indirect and confusing for newcomers.'],
      c: ['tip', 'Operations become modular and stateful traversals are easy; encapsulation and new types pay the price.'], on: ['visitor', 'cvisitor'], note: 'gain: OCP for operations, cohesive ops, stateful traversals   ·   cost: new types expensive, exposed state', m: ['easy', 'hard', 'exposed'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Unstable hierarchies** (every new node type breaks ten visitors). **Forgetting to recurse** in `generic_visit` or a group handler, so children are silently skipped. **Visitor state leaking between runs** (reusing a counting visitor without resetting it). **Typos in name-based dispatch** falling back silently. **Mutating the structure while visiting it** (use a transformer that returns new nodes).',
        'Also avoid using Visitor for **one** operation; a function with `match` is simpler.'],
      c: ['warn', 'Stable types only, always recurse, fresh visitor per run, explicit fallbacks, transform instead of mutating.'], bad: ['cvisitor'], note: 'def generic_visit(self, node):\n    raise TypeError(f"no visit_{type(node).__name__}")   # fail loudly instead of skipping', m: ['easy', 'careful', 'exposed'] },
    { tag: 'CASE', n: 'Real uses', h: 'Visitor in real code',
      p: ['**ast.NodeVisitor / NodeTransformer** power linters, code generators and refactoring tools; **flake8/pylint** checkers implement `visit_FunctionDef`, `visit_Call`...; **black**, **libcst** and **mypy** traverse syntax trees with visitors; **SQLAlchemy’s compiler** has `visit_select`, `visit_binary`, `visit_column` to render expression trees into SQL per dialect; docutils/Sphinx render documents with node visitors.',
        'In data and AI work: visitors over JSON schemas or Pydantic model trees (generating forms or docs), and over parsed query/rule ASTs (Interpreter) for validation, optimisation and SQL generation.'],
      c: ['tip', 'ast.NodeVisitor, pylint checkers, libcst, mypy, SQLAlchemy compiler visit_* methods.'], on: ['visitor', 'cvisitor'], note: 'class CountCalls(ast.NodeVisitor):\n    def visit_Call(self, node): self.n += 1; self.generic_visit(node)', m: ['easy', 'hard', 'common'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Visitor (and the whole catalogue)',
      table: [['Aspect', 'Summary'], ['Intent', 'new operations on an object structure without changing element classes'], ['Mechanism', 'double dispatch: accept() then visit_x()'], ['Pythonic', 'visit_<ClassName> lookup + generic_visit; singledispatch; match'], ['Use when', 'element types stable, operations growing'], ['Cost', 'new element types touch every visitor; exposed state'], ['Seen in', 'ast.NodeVisitor, linters, libcst, SQLAlchemy compiler']],
      c: ['key', 'You have now studied all 23 GoF patterns. Practise with Test Yourself and the Design Patterns exercises in the Playground.'], on: ['client', 'element', 'elements', 'visitor', 'cvisitor'], note: '5 creational · 7 structural · 11 behavioural: done', m: ['easy', 'hard', 'exposed'] },
  ],
  code: { title: 'PYTHON', src: `import ast, math
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from functools import singledispatch

@dataclass
class Circle:
    r: float
    def accept(self, v): return v.visit_circle(self)
@dataclass
class Rect:
    w: float
    h: float
    def accept(self, v): return v.visit_rect(self)
@dataclass
class Group:
    shapes: list = field(default_factory=list)
    def accept(self, v): return v.visit_group(self)

class ShapeVisitor(ABC):                         # every type must be handled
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

class SvgVisitor(ShapeVisitor):
    def visit_circle(self, c): return f'<circle r="{c.r}"/>'
    def visit_rect(self, r): return f'<rect width="{r.w}" height="{r.h}"/>'
    def visit_group(self, g): return "<g>" + "".join(s.accept(self) for s in g.shapes) + "</g>"

class CountVisitor(ShapeVisitor):                # a visitor with state
    def __init__(self): self.counts = {}
    def _bump(self, kind): self.counts[kind] = self.counts.get(kind, 0) + 1
    def visit_circle(self, c): self._bump("circle")
    def visit_rect(self, r): self._bump("rect")
    def visit_group(self, g):
        self._bump("group")
        for s in g.shapes: s.accept(self)

drawing = Group([Circle(1), Rect(2, 3), Group([Rect(1, 1), Circle(0.5)])])
print("area :", round(drawing.accept(AreaVisitor()), 3))
print("svg  :", drawing.accept(SvgVisitor()))
cv = CountVisitor(); drawing.accept(cv)
print("count:", cv.counts)

# Pythonic: singledispatch as an extensible operation
@singledispatch
def to_dict(shape):
    raise TypeError(f"no to_dict for {type(shape).__name__}")
@to_dict.register
def _(c: Circle): return {"circle": c.r}
@to_dict.register
def _(r: Rect): return {"rect": [r.w, r.h]}
@to_dict.register
def _(g: Group): return {"group": [to_dict(s) for s in g.shapes]}
print("dict :", to_dict(drawing))

# match statement as a visitor
def perimeter(s):
    match s:
        case Circle(r=r): return 2 * math.pi * r
        case Rect(w=w, h=h): return 2 * (w + h)
        case Group(shapes=ss): return sum(perimeter(x) for x in ss)
        case _: raise TypeError(type(s))
print("perim:", round(perimeter(drawing), 3))

# the real thing: ast.NodeVisitor dispatches on visit_<ClassName>
class CallCounter(ast.NodeVisitor):
    def __init__(self): self.calls = []
    def visit_Call(self, node):
        if isinstance(node.func, ast.Name):
            self.calls.append(node.func.id)
        self.generic_visit(node)                 # keep recursing into children
src = "print(len(sorted(xs)))\\nresult = max(abs(a), abs(b))"
cc = CallCounter(); cc.visit(ast.parse(src))
print("calls found by ast.NodeVisitor:", cc.calls)` },
  quiz: [
    ['What is easy to add with Visitor?', ['New element types', 'New operations', 'New attributes'], 1, 'Each operation is a visitor.'],
    ['Double dispatch in Visitor means…', ['calling visit twice', 'the code chosen depends on both the element type and the visitor type', 'two threads'], 1, 'accept() then visit_x().'],
    ['How does ast.NodeVisitor pick a method?', ['By overloading', 'By looking up visit_<NodeClassName>, else generic_visit', 'By isinstance chains'], 1, 'Name-based dispatch.'],
  ] }),
/* == end dp-visitor == */
};
