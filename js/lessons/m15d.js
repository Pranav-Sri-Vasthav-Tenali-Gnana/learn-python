import { lesson } from '../mk.js';
// Module “Complete Design Patterns” "Complete Design Patterns", part D: behavioural patterns 7-11.
export default {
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
/* == dp-observer == */
'dp-observer': lesson({
  min: 40,
  learn: ["Tell many listeners without knowing them","Choose what an event carries","Survive listeners that leave, fail or are slow","Avoid leaks with weak references, and know their trap","Publish events only when they are really true","Tell Observer, pub/sub and Mediator apart"],
  met: ["Input", "Operation", "Result"],
  boxes: [["bake","The baker","bell","has something to tell"],["list","The list","list","who wants to know"],["ears","The listeners","user","each reacts alone"],["late","The queue","inbox","for slow reactions"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Is it ready yet?", h: "Who should call whom?", 
      p: ["On Saturday morning Amara’s bread comes out of the oven at some time between eight and nine. Her neighbours know that, and so they telephone: at 8:00, at 8:05, at 8:10. “Is it ready yet?” Twenty people call eight times each, and 159 of the 160 calls are for nothing. Amara hardly gets to bake. Asking again and again like this is called *polling*, and programs do it too: a loop, a `sleep(5)`, a look, and mostly nothing new.",
          "One Saturday she turns it round and hangs a list beside the door: “Write down your number, and I will call *you*.” Now there is exactly one call per person, at exactly the right moment, and until then silence. In the lesson on Memento Lea’s hero had the same wish: to say “I have changed”, without knowing who is interested. The pattern behind both is called **Observer**, and you have probably used it a hundred times under the names event, signal, hook or callback."],
      c: ["key","Do not ask again and again. Leave your number, and you will be called."], on: ["bake"], o: {"mem":{"l":"Is it ready yet?","c":["20 neighbours, 8 calls each","160 calls, 159 for nothing","a list: 20 calls, all at the right time"],"hl":[2]}},
      f: [["bake","mem","good","160 calls, 159 for nothing"]], note: "ready.connect(come_and_buy)   …   ready.send(\"rye\")", m: ["20 neighbours, 8 calls each","160 calls, 159 for nothing","a list: 20 calls, all at the right time"] },
    { tag: "PROBLEM", n: "The baker who knows them all", h: "What is wrong with simply calling?", 
      p: ["The first program is honest and simple. In `finish_baking()` stands: `self.sign.light_up()`, `self.shop.update_shelf(bread)`, `self.mail.send_to_regulars(bread)`. It works. Then the café wants to know as well, then the statistics, then the app. Each time somebody opens the class `Oven`, which ought to understand nothing but heat and time, and adds a line. In the end the oven imports the mail program.",
          "See what follows. You cannot test the oven without a mail server. If mailing fails, the bread is stuck in the oven, for the lines after it are not run. And two teams change the same file for reasons that have nothing to do with baking. The direction of knowledge is wrong: the café needs the bread, and so the café should know the oven, not the other way round. The oven only has to offer a place where one can enter oneself."],
      c: ["warn","If the source knows its listeners, then each new listener changes the source."], bad: ["bake"], o: {"mem":{"l":"The baker who knows them all","c":["café, statistics, app","three changes in class Oven","the oven imports the mail program"],"hl":[2]}},
      f: [["bake","mem","bad","three changes in class Oven"]], note: "self.sign.light_up(); self.shop.update(); self.mail.send()   # in the oven!", m: ["café, statistics, app","three changes in class Oven","the oven imports the mail program"] },
    { tag: "SOLUTION", n: "A list of functions", h: "How little is enough?", 
      p: ["In the book there is a `Subject` with `attach`, `detach` and `notify`, and an interface `Observer` with a method `update`. Each listener is a class that inherits from it. In Python a function is an object already, so the list may simply contain **functions**, and “notify” means: call them all. What is left is a small class `Signal` with `connect`, `disconnect` and `send`, about ten lines long.",
          "The oven *has* such a signal, `self.ready = Signal()`, and does not inherit from it. This is better than the base class of the book for a simple reason: an oven can have several signals, `ready`, `too_hot`, `door_open`, and everyone enters only where they want to. A method with its object fits into the list just as well, `oven.ready.connect(cafe.on_bread)`. And let `connect` return a function that removes the entry again; then nobody has to remember what exactly they entered."],
      c: ["key","A list of functions, and one line that calls them all: that is the pattern."], on: ["list"], o: {"mem":{"l":"A list of functions","c":["oven.ready.connect(cafe.on_bread)","the oven knows only “something callable”","a test enters list.append"],"hl":[2]}},
      f: [["list","mem","good","the oven knows only “something callable”"]], note: "for listener in list(self._listeners): listener(event)", m: ["oven.ready.connect(cafe.on_bread)","the oven knows only “something callable”","a test enters list.append"], hub: [["java","dp-observer"]] },
    { tag: "CONCEPT", n: "What does the call say?", h: "“Something happened” or “six loaves of rye”?", 
      p: ["There are two ways. **Pull**: the call says only “look!”, hands over the oven, and each listener fetches what it needs: `def on_ready(oven): oven.last_bread`. So the listeners must know the oven’s insides again. And there is a nastier trap: if somebody looks a moment later, the oven is already baking the next bread, and they read a value that does not belong to this message. **Push**: the call brings everything along.",
          "So mostly use push, with a small frozen object: `BreadReady(kind=\"rye\", loaves=6, at=…)`. It describes a **fact** in the past tense, and it stays true whenever it is read. Frozen matters, because all listeners get the same object; if the first one could change it, the second would read something wrong. New fields may be added without breaking anybody. And do not put too much in: what only *one* listener needs, the listener should look up itself."],
      c: ["key","Send a small frozen fact with all it takes to understand it."], on: ["bake"], o: {"mem":{"l":"What does the call say?","c":["“look!” + late reading","the oven already has the wheat bread in it","BreadReady(\"rye\", 6) stays true"],"hl":[2]}},
      f: [["bake","mem","good","the oven already has the wheat bread in it"]], note: "@dataclass(frozen=True) class BreadReady: kind: str; loaves: int", m: ["“look!” + late reading","the oven already has the wheat bread in it","BreadReady(\"rye\", 6) stays true"],
      table: [["Form","Good","Danger"],["pull: on_ready(oven)","always the newest state","read too late, knows the insides"],["push: BreadReady(\"rye\", 6)","stays true, easy to test","too many fields"]] },
    { tag: "PROBLEM", n: "Crossed out while calling", h: "What if somebody leaves during the round?", 
      p: ["Old Mr. Lind wants to come only once. So his function removes itself from the list as soon as it is called. And then a strange thing happens: the *next* person on the list gets no call. The reason is in the lesson on Iterator: the loop remembers a position. If entry 0 disappears while the loop is at 0, all the others move forward by one, and the loop goes on at 1, where now the third person stands. No error appears, somebody is just left without bread.",
          "The remedy is four letters long: go through a **copy**, `for f in list(self._listeners)`. What is changed during the round counts only from the next round on. One consequence you should know: somebody who was removed by another listener in this same round may still get a call. Mostly that is harmless. With several threads put a lock around entering and copying, but **never** around the calls themselves: a listener that enters somebody would wait for itself forever."],
      c: ["warn","Without a copy, whoever leaves during the round makes the next one miss the call."], bad: ["list"], o: {"mem":{"l":"Crossed out while calling","c":["[lind, mia, tom], lind removes himself","the loop goes on at index 1","mia is skipped"],"hl":[2]}},
      f: [["list","mem","bad","the loop goes on at index 1"]], note: "for f in list(self._listeners): f(event)", m: ["[lind, mia, tom], lind removes himself","the loop goes on at index 1","mia is skipped"] },
    { tag: "PROBLEM", n: "One of them falls", h: "May one listener stop the others?", 
      p: ["Third on the list is the statistics program, and its disk is full. It raises an exception. Without any precaution that one climbs up through `send()`, and the numbers four to twenty hear nothing. Worse still, it arrives in the **oven**, which stops in the middle of its work, because a statistic could not be written. The source suffers from the faults of somebody it does not even know.",
          "So catch errors **for each listener on its own**, log them with the name of the listener, and go on. But do not swallow them: an empty `except: pass` means that the statistics have been dead for three weeks and nobody knows. Three ways are usual. Log and go on. Collect the errors and return them, as Django does with `send_robust()`. Or raise them all together at the end in an `ExceptionGroup`. Which one is right, decide by this question: is the work of the source still valid if this listener fails?"],
      c: ["key","One `try` per listener: log it, go on, and never stay silent."], bad: ["ears"], o: {"mem":{"l":"One of them falls","c":["20 listeners, number 3 raises","without try: 17 hear nothing and the oven stops","with try: 19 called, 1 error logged"],"hl":[2]}},
      f: [["ears","mem","bad","without try: 17 hear nothing and the oven stops"]], note: "try: f(event)\\nexcept Exception: log.exception(\"%r failed\", f)", m: ["20 listeners, number 3 raises","without try: 17 hear nothing and the oven stops","with try: 19 called, 1 error logged"] },
    { tag: "PROBLEM", n: "Called after moving away", h: "Why does the memory grow?", 
      p: ["Mia moves to another town, but her number is still on the list. In a program it looks like this: you open a window, it enters itself with the oven, you close the window. But the oven’s list refers to the method, the method to the window, the window to its pictures. So nothing of it can be freed, and each closed window goes on reacting in the background. This is the famous **lapsed listener** problem, one of the most frequent leaks in programs that run for a long time.",
          "First remedy: whoever enters also leaves, in `close()`, or even better with `with oven.ready.connected(f):`. Second: the list holds only **weak references**, which do not keep an object alive. But here lies a trap. `weakref.ref(window.on_ready)` is dead *at once*, since each `window.on_ready` makes a new small method object that nobody else holds. For this there is `weakref.WeakMethod`. And a `lambda` in a weak list disappears straight away too."],
      c: ["warn","The list keeps its listeners alive. Leave it, or use `WeakMethod`, but never a weak lambda."], bad: ["list"], o: {"mem":{"l":"Called after moving away","c":["window closed","oven → list → method → window → pictures","50 closed windows still react"],"hl":[2]}},
      f: [["list","mem","bad","oven → list → method → window → pictures"]], note: "weakref.ref(w.on_ready)() is None     weakref.WeakMethod(w.on_ready)() works", m: ["window closed","oven → list → method → window → pictures","50 closed windows still react"] },
    { tag: "THEORY", n: "The echo and the order", h: "What if a reaction causes the next event?", 
      p: ["The shop hears “bread ready”, lowers the price, this sends “price changed”, and the oven listens to that and bakes more. So events cause events, and sometimes they come back: a *cascade*. Within `send()` a second `send()` then runs, and some listeners hear the second message **before** the first. Simple remedy: send only if something has *really* changed. Stronger: put new events into a queue, and work them off one after another when the present round is over.",
          "And the order? Listeners are called in the order of entering, but nobody should rely on it. It changes with the next import, and no one sees in the code that it mattered. If the shelf must be filled before the customers are told, then these are not two listeners, but one process with two steps, and you write it as such: one listener that does both, or two events, `BreadReady` and then `ShelfFilled`."],
      c: ["key","Listeners are independent. If the order matters, it is one process, not two listeners."], on: ["ears"], o: {"mem":{"l":"The echo and the order","c":["ready → price → ready → …","the second message overtakes the first","a queue: one round after another"],"hl":[2]}},
      f: [["ears","mem","good","the second message overtakes the first"]], note: "self.queue.append(event); if not self.running: self.drain()", m: ["ready → price → ready → …","the second message overtakes the first","a queue: one round after another"] },
    { tag: "SOLUTION", n: "The slow neighbour", h: "Who waits when somebody talks for long?", 
      p: ["Mrs. Roth likes to talk for twenty minutes. Amara stands with the telephone in her hand, the others wait, and the next bread burns. For `send()` is an ordinary loop: it is finished when the **last** listener is finished. A mail that takes two seconds makes the oven two seconds slower, and it does so for everyone. Observer decouples *knowledge*, not *time*. This is often confused.",
          "So whatever is slow only takes a note and works later. The listener puts the event into a `queue.Queue`, or hands it to a thread pool with `executor.submit`, and returns at once. With asyncio it starts a task, but keep a reference to it, or it may vanish before it is finished. If the message must also survive a crash, then you need a real message queue outside the program. And decide what happens if the notes come faster than they are worked off: a limit belongs on each queue."],
      c: ["key","Calling is waiting. Slow listeners only put the event into a queue."], on: ["late"], o: {"mem":{"l":"The slow neighbour","c":["mail takes 2 s inside send()","the oven stands still for 2 s","put(event): back at once"],"hl":[2]}},
      f: [["late","mem","good","the oven stands still for 2 s"]], note: "oven.ready.connect(jobs.put)   # the worker does the rest", m: ["mail takes 2 s inside send()","the oven stands still for 2 s","put(event): back at once"], hub: [["kafka","event-driven"]] },
    { tag: "SOLUTION", n: "The notice board", h: "Must you know the oven at all?", 
      p: ["In a large program it is a nuisance that the café must first get hold of the oven object. So a **bus** is hung in the middle, a notice board for the whole house: the oven says `bus.publish(BreadReady(\"rye\", 6))`, the café says `@bus.on(BreadReady)`. Neither knows the other, both know only the *kind of event*. Underneath is a dictionary from type to list. Use the class as a key and not a text like `\"bread.ready\"`: a slip in writing is then a `NameError` and not a silence.",
          "The price is that you can no longer see what happens. The line `publish` shows nobody who reacts, and a debugger jumps into a loop. So three customs: all events in one file, all registrations in one place at the start instead of scattered in imports, and a log line per event with its listeners. If a decorator registers the function, its module must really have been *imported*; a listener in a forgotten file simply never hears anything."],
      c: ["key","A dictionary from event type to listeners. Both sides know only the event."], on: ["list"], o: {"mem":{"l":"The notice board","c":["bus.publish(BreadReady(\"rye\", 6))","listeners[BreadReady] → café, shelf","nobody holds the oven"],"hl":[2]}},
      f: [["list","mem","good","listeners[BreadReady] → café, shelf"]], note: "@bus.on(BreadReady)\\ndef cafe(event): …", m: ["bus.publish(BreadReady(\"rye\", 6))","listeners[BreadReady] → café, shelf","nobody holds the oven"], hub: [["java","events"]] },
    { tag: "CASE", n: "Told too soon", h: "When is a fact a fact?", 
      p: ["The web shop saves an order and sends `OrderPlaced` straight away. The mail goes out: “Thank you!” A moment later the database refuses the transaction, and everything is rolled back. The customer holds a confirmation for an order that does not exist. Or the reverse: a worker gets the event so quickly that it looks for the order *before* the transaction has been finished, and finds nothing. That is a favourite error, since it happens only under load.",
          "So collect events during the transaction and publish them **after** the commit; on a rollback throw them away. Django has `transaction.on_commit(f)` for it, SQLAlchemy the event `after_commit`. One gap remains: if the program crashes between the commit and the sending, the message is lost. If that must not be, write the event into a table *in the same transaction*, and let another process send it from there. This is the **outbox**, and then one has to reckon with double messages."],
      c: ["key","First commit, then tell. If it must never get lost: outbox."], on: ["bake"], o: {"mem":{"l":"Told too soon","c":["save, send, rollback","the customer has a mail, but no order","collect, commit, send"],"hl":[2]}},
      f: [["bake","mem","good","the customer has a mail, but no order"]], note: "transaction.on_commit(lambda: bus.publish(OrderPlaced(order.id)))", m: ["save, send, rollback","the customer has a mail, but no order","collect, commit, send"], hub: [["kafka","outbox"]] },
    { tag: "CODE", n: "A field that reports itself", h: "Can an attribute be a source?", 
      p: ["`oven.temperature = 230`, and the display changes by itself. A `property` with a setter can do that: it compares old and new, stores, and calls the listeners. If you want this for five fields, write a **descriptor** instead: a class with `__get__`, `__set__` and `__set_name__`, which you then use as `temperature = Observable()`. The descriptor belongs to the class, so each object must have its own list of listeners, or all ovens would report to all displays.",
          "The comparison `if old == new: return` is not a small matter: it stops echoes, and it saves work. And note what you will *not* notice: `oven.breads.append(\"rye\")` is no assignment. The list changes inside, and the setter never runs. So either use immutable values and assign new ones, or a list class that reports for itself. Frameworks for user interfaces, from Qt to React, are built around exactly this question: how do I learn that something has changed?"],
      c: ["key","The setter compares, stores and reports. A change *inside* a list goes unnoticed."], on: ["bake"], o: {"mem":{"l":"A field that reports itself","c":["oven.temperature = 230","200 → 230, listeners called","oven.breads.append(…): silence"],"hl":[2]}},
      f: [["bake","mem","good","200 → 230, listeners called"]], note: "temperature = Observable()", m: ["oven.temperature = 230","200 → 230, listeners called","oven.breads.append(…): silence"] },
    { tag: "CASE", n: "Everywhere in Python", h: "Where are you a listener already?", 
      p: ["`logging` is a pure Observer: a logger has a list of **handlers**, and each record goes to all of them, to the file, the screen, the alarm. `future.add_done_callback(f)` calls you when a result is there. If such a callback raises an error, `concurrent.futures` logs it and goes on, just as we recommended. `atexit.register` waits for the end of the program, `signal.signal` for Ctrl+C, and `sys.addaudithook` hears of opened files and connections.",
          "In Django the *signals* `post_save` and `request_finished` are famous. They hold their listeners **weakly**, which is why a local function there sometimes vanishes: `weak=False` helps. `send()` lets errors through, `send_robust()` collects them. In Qt there are signals and slots, in the browser `addEventListener`, and LangChain offers callbacks for each step of a model. If you read such an interface, ask three things: who holds me, who catches my errors, and who waits for me?"],
      c: ["key","Ask each framework: who holds me, who catches my errors, who waits for me?"], on: ["ears"], o: {"mem":{"l":"Everywhere in Python","c":["log.info(\"paid\")","logger → file, screen, alarm","three handlers, one call"],"hl":[2]}},
      f: [["ears","mem","good","logger → file, screen, alarm"]], note: "future.add_done_callback(print)", m: ["log.info(\"paid\")","logger → file, screen, alarm","three handlers, one call"] },
    { tag: "INTERVIEW", n: "Three that send", h: "Observer, pub/sub or Mediator?", 
      p: ["**Observer**: the source itself keeps the list and calls directly, in the same program, at once. **Publish/subscribe**: a third party stands between them, a broker such as Redis or Kafka; neither side knows the other, they may run on different computers and at different times, and messages can arrive twice or late. **Mediator**: there is somebody in the middle too, but this one *decides* what happens. With Observer each listener decides for itself.",
          "People like to ask about the difference between an **event** and a **command** as well. An event reports a fact, `BreadReady`; it has any number of receivers, perhaps none, and nobody can refuse it. A command wants something, `BakeBread`; it has exactly one receiver, and it can fail. When should you do without? If there is just one listener, and always the same: call it. If you need an answer: call it. If the order matters: write the process down. A plain call can be found with “go to definition”, an event cannot."],
      c: ["key","One fixed receiver, or an answer needed? Then a plain call is better than an event."], on: ["list"], o: {"mem":{"l":"Three that send","c":["BreadReady: a fact, 0 to n receivers","BakeBread: a wish, exactly 1","an answer needed: plain call"],"hl":[2]}},
      f: [["list","mem","good","BakeBread: a wish, exactly 1"]], note: "self.shop.update(bread)   # perfectly fine for one listener", m: ["BreadReady: a fact, 0 to n receivers","BakeBread: a wish, exactly 1","an answer needed: plain call"],
      table: [["Pattern","Who decides?","Where?"],["Observer","each listener","same program, at once"],["Pub/sub","each subscriber","via a broker, later, perhaps twice"],["Mediator","the middle","same program"]], hub: [["sys","lld-pubsub"]] },
    { tag: "RECAP", n: "One ring each", h: "What do you take along?", 
      p: ["The source keeps a list of functions and calls them all with a small frozen fact. It goes through a copy, catches errors for each listener, and knows none of them. Whoever enters also leaves again, or is held weakly. Whoever is slow only puts the event into a queue. What is true only after the commit is told only after the commit. And if there is one listener, always the same one, then it is a call and not an event.",
          "At nine the bread is ready, and everybody gets one ring. At half past nine all of it is sold. Now somebody comes in and says: “One loaf, please.” At eight Amara would have said: “Not yet”. At nine: “Here you are”. Now she says: “Tomorrow again”. The same question, three answers, depending on what *state* the bakery is in. Anyone who writes that with `if` ends up with the same `if` in every method. How to do it better is shown by the next pattern: State."],
      c: ["key","A list of functions and a fact: the source knows nobody, and everybody hears it."], on: ["bake"], o: {"mem":{"l":"One ring each","c":["8:00 “not yet”","9:00 “here you are”","9:30 “tomorrow again”: one question, three states"],"hl":[2]}},
      f: [["bake","mem","good","9:00 “here you are”"]], note: "connect · send(fact) · copy · try each · leave again", m: ["8:00 “not yet”","9:00 “here you are”","9:30 “tomorrow again”: one question, three states"],
      table: [["Trap","Remedy"],["the next one is skipped","go through a copy"],["one error stops all","try per listener, log"],["memory grows","disconnect, WeakMethod"],["told too soon","after the commit, outbox"]] },
  ],
  code: { title: 'PYTHON', name: "bakery.py", src: `from contextlib import contextmanager
from dataclasses import dataclass

@dataclass(frozen=True)
class BreadReady: kind: str; loaves: int       # a small fact, and nobody can change it

class Signal:
    def __init__(self): self._listeners = []
    def connect(self, f):
        self._listeners.append(f)
        return lambda: self.disconnect(f)      # the way out again
    def disconnect(self, f):
        if f in self._listeners: self._listeners.remove(f)
    @contextmanager
    def connected(self, f):
        leave = self.connect(f)
        try: yield
        finally: leave()
    def send(self, event):
        errors = []
        for f in list(self._listeners):        # a copy: somebody may leave during the round
            try: f(event)
            except Exception as e: errors.append((getattr(f, "__name__", repr(f)), e))
        return errors                          # the source goes on, but nothing is swallowed

class Oven:                                    # knows heat and time, and not one listener
    def __init__(self): self.ready = Signal()
    def bake(self, kind, loaves): return self.ready.send(BreadReady(kind, loaves))

class Cafe:
    def __init__(self): self.stock = 0
    def on_bread(self, e): self.stock += e.loaves

oven, cafe, heard = Oven(), Cafe(), []
def lind(e): heard.append("lind"); leave_lind()          # wants to come only once
def statistics(e): raise OSError("disk full")
leave_lind = oven.ready.connect(lind)
oven.ready.connect(statistics)
oven.ready.connect(cafe.on_bread)
oven.ready.connect(lambda e: heard.append(e.kind))
for kind in ("rye", "wheat"):
    print("errors:", oven.bake(kind, 6))
print("heard :", heard, "| café has", cafe.stock)

with oven.ready.connected(print):
    oven.bake("oat", 2)
oven.bake("corn", 1)                           # print has left again

# the same round without a copy: the one after Lind is skipped
got, people = [], []
def once(e): got.append("lind"); people.remove(once)
people += [once, lambda e: got.append("mia"), lambda e: got.append("tom")]
for f in people: f("rye")
print("without a copy:", got)`, out: `errors: [('statistics', OSError('disk full'))]
errors: [('statistics', OSError('disk full'))]
heard : ['lind', 'rye', 'wheat'] | café has 12
BreadReady(kind='oat', loaves=2)
without a copy: ['lind', 'tom']
` },
  codes: [{ title: 'PYTHON', name: "weak_and_echo.py", src: `import weakref
from collections import deque

class Window:
    def __init__(self, name): self.name = name
    def on_ready(self, e): print("  ", self.name, "shows", e)

strong = []
w = Window("window 1"); gone = weakref.ref(w)
strong.append(w.on_ready)
del w
print("closed, but still in memory:", gone() is not None)
strong[0]("rye")                               # and it still reacts

class WeakSignal:
    def __init__(self): self._refs = []
    def connect(self, f):
        self._refs.append(weakref.WeakMethod(f) if hasattr(f, "__self__") else weakref.ref(f))
    def send(self, e):
        alive = [(r, f) for r in self._refs if (f := r()) is not None]
        self._refs = [r for r, _ in alive]     # forget those who are gone
        for _, f in alive: f(e)
        return len(alive)
s, w2 = WeakSignal(), Window("window 2")
s.connect(w2.on_ready)
s.connect(lambda e: print("never heard"))      # nobody else holds this lambda
print("listeners:", s.send("rye"))
del w2
print("after closing:", s.send("wheat"))
w3 = Window("w3")
print("plain ref to a method is dead at once:", weakref.ref(w3.on_ready)() is None)

class Bus:                                     # events caused by events wait for their turn
    def __init__(self, queued): self.queued, self.f, self.todo, self.running = queued, [], deque(), False
    def send(self, e):
        if not self.queued: return [f(e) for f in list(self.f)]
        self.todo.append(e)
        if self.running: return
        self.running = True
        try:
            while self.todo:
                event = self.todo.popleft()
                for f in list(self.f): f(event)
        finally: self.running = False
for queued in (False, True):
    bus, log = Bus(queued), []
    bus.f = [lambda e: bus.send("price down") if e == "ready" else None, log.append]
    bus.send("ready")
    print("queued:" if queued else "nested:", log)`, out: `closed, but still in memory: True
   window 1 shows rye
   window 2 shows rye
listeners: 1
after closing: 0
plain ref to a method is dead at once: True
nested: ['price down', 'ready']
queued: ['ready', 'price down']
` }, { title: 'PYTHON', name: "shop_events.py", src: `from collections import defaultdict
from contextlib import contextmanager
from dataclasses import dataclass

@dataclass(frozen=True)
class OrderPlaced: order: int
@dataclass(frozen=True)
class OrderPaid: order: int

class Bus:
    def __init__(self): self._on, self._waiting = defaultdict(list), None
    def on(self, kind):
        def register(f): self._on[kind].append(f); return f
        return register
    def publish(self, event):
        if self._waiting is not None: self._waiting.append(event); return
        for f in list(self._on[type(event)]): f(event)
    @contextmanager
    def transaction(self):                     # one thread, no nesting: enough to show the idea
        self._waiting = []
        try: yield
        except BaseException: self._waiting = None; raise          # rolled back: nobody hears it
        events, self._waiting = self._waiting, None
        for e in events: self.publish(e)

bus = Bus()
@bus.on(OrderPlaced)
def mail(e): print("  mail: thank you for order", e.order)
@bus.on(OrderPlaced)
def kitchen(e): print("  kitchen: bake for order", e.order)

with bus.transaction():
    bus.publish(OrderPlaced(1)); print("saved, not yet committed")
try:
    with bus.transaction():
        bus.publish(OrderPlaced(2)); raise RuntimeError("card refused")
except RuntimeError as e: print("rolled back:", e)
bus.publish(OrderPaid(1))                      # nobody listens: no error at all

class Observable:                              # a field that reports its changes
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, owner=None): return self if obj is None else obj.__dict__.get(self.name)
    def __set__(self, obj, new):
        old = obj.__dict__.get(self.name)
        if old == new: return                  # no change, no message, no echo
        obj.__dict__[self.name] = new
        for f in list(obj.__dict__.get("watchers", ())): f(self.name, old, new)
class Oven:
    temperature = Observable()
    breads = Observable()
    def __init__(self): self.watchers, self.temperature, self.breads = [], 200, []
a, b = Oven(), Oven()
a.watchers.append(lambda name, old, new: print(f"{name}: {old} -> {new}"))
a.temperature = 230; a.temperature = 230; b.temperature = 90
a.breads.append("rye")                         # inside the list: silence
a.breads = a.breads + ["oat"]`, out: `saved, not yet committed
  mail: thank you for order 1
  kitchen: bake for order 1
rolled back: card refused
temperature: 200 -> 230
breads: ['rye'] -> ['rye', 'oat']
` }],
  quiz: [["A listener removes itself from the list during `send()`. What happens without a copy?",["A RuntimeError","The next listener is skipped","Nothing at all"],1,"The list moves up, the loop’s position does not."],["A listener needs two seconds to send a mail. What does `send()` do?",["It waits two seconds","It goes on at once","It skips the listener"],0,"Observer separates knowledge, not time. Put slow work into a queue."],["When should `OrderPlaced` be published?",["Before saving","During the transaction","After the commit"],2,"Before the commit it may still be rolled back, and then it was never true."]],
  cheat: ["Source: a list of functions. `connect(f)`, `send(event)`; `connect` returns the way out.","Event: small, frozen, past tense, with all it takes to understand it.","Round: over a copy, `try` per listener, log every error.","Leak: the list keeps listeners alive. Disconnect, or `WeakMethod`; never a weak lambda.","Slow: `connect(queue.put)`. Events from events: a queue, and only real changes.","Bus: `dict[type, list]`, all registrations in one place.","Publish after the commit; must not get lost: outbox.","One fixed listener or an answer needed: a plain call."],
}),
/* == end dp-observer == */
};
