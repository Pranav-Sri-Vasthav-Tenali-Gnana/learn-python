import { lesson } from '../mk.js';
export default {
/* == structural-patterns == */
'structural-patterns': lesson({
  learn: ['Implement Adapter to fit incompatible interfaces', 'Distinguish the Decorator pattern from @decorator syntax', 'Implement Facade to simplify subsystems', 'Implement Proxy (lazy, protective, caching, remote)', 'Implement Composite for tree structures', 'Choose between them'],
  met: ['Interfaces', 'Wrapping', 'Trees'],
  boxes: [['adapter', 'Adapter', 'route', 'convert interface'], ['decor', 'Decorator', 'layers', 'add behaviour, same interface'], ['facade', 'Facade', 'grid', 'simple front'], ['proxy', 'Proxy', 'shield', 'control access'], ['comp', 'Composite', 'graph', 'tree of parts']],
  steps: [
    { tag: 'SETUP', n: 'Composition', h: 'Structural patterns: composing objects',
      p: ['Structural patterns describe how objects are **wrapped** and **combined** to form larger structures while keeping interfaces clean. Four of them (Adapter, Decorator, Proxy, Facade) are all “an object holding another object”, and they differ in **intent**: change the interface, add behaviour, control access, or simplify.',
        'Knowing the intent lets you name what you are building in code reviews (“this is an adapter around the vendor SDK”), which makes designs easier to discuss.'],
      c: ['key', 'Adapter changes the interface, Decorator adds behaviour, Proxy controls access, Facade simplifies.'], on: ['adapter', 'decor', 'facade', 'proxy'], note: 'All four: an object that holds another object; the intent differs.', m: ['wrap', '—', '—'] },
    { tag: 'CONCEPT', n: 'Adapter', h: 'Adapter: make an incompatible interface fit',
      p: ['Intent: convert the interface of a class into the one clients expect. Your code expects `Embedder.embed(texts) -> list[list[float]]`; a vendor SDK offers `client.create_embeddings(input=…, model=…).data[i].embedding`. An adapter wraps the SDK and exposes your interface: `class VendorEmbedder:\n    def __init__(self, client, model): …\n    def embed(self, texts): r = self.client.create_embeddings(input=texts, model=self.model); return [d.embedding for d in r.data]`.',
        'Adapters isolate third-party APIs: when the vendor changes their SDK or you switch vendors, only the adapter changes. This is the “anti-corruption layer” idea from Domain-Driven Design.'],
      c: ['key', 'Adapter wraps a foreign API to match YOUR interface, isolating vendor changes in one class.'], on: ['adapter'], note: 'class VendorEmbedder:\n    def embed(self, texts): return [d.embedding for d in self.client.create_embeddings(input=texts).data]', m: ['wrap', 'adapted', '—'] },
    { tag: 'THEORY', n: 'Decorator pattern', h: 'Theory: the Decorator pattern vs @decorator syntax',
      p: ['The GoF **Decorator** pattern wraps an object with another object that has the **same interface** and adds behaviour, and wrappers can stack: `CachingRepo(LoggingRepo(SqlRepo()))`. Each layer implements `get`/`add`, does its extra work, and delegates to the inner object. Callers cannot tell how many layers exist.',
        'Python’s `@decorator` **syntax** (module “Decorators Inside Out”) applies the same idea to **functions** at definition time. The pattern works at run time on **objects**, can be configured dynamically, and wraps whole interfaces. Same intent, different mechanics: say so in interviews, because candidates often conflate them.'],
      c: ['key', 'Decorator pattern: wrapper object with the same interface, stackable at run time. @syntax: the same idea for functions.'], on: ['decor'], f: [['decor', 'proxy', 'good', 'delegates']], note: 'repo = CachingRepo(RetryingRepo(LoggingRepo(SqlRepo(engine))))', m: ['wrap', 'adapted', 'stacked'] },
    { tag: 'CONCEPT', n: 'Facade', h: 'Facade: a simple front for a complex subsystem',
      p: ['Intent: provide one simple interface to a set of complex components. A RAG answer requires a retriever, a re-ranker, a prompt builder, an LLM client, a citation formatter and a cache. A facade `Assistant.answer(question, user)` hides that orchestration; callers (an API endpoint, a CLI, a Slack bot) use one method.',
        'Facades reduce coupling and duplication (every caller would otherwise reimplement the orchestration). The risk is a facade growing into a “god object”; keep it thin, delegating real work to the components, which remain usable directly.'],
      c: ['tip', 'Facade: one simple method over an orchestration of components; keep it thin.'], on: ['facade'], note: 'class Assistant:\n    def answer(self, q, user): docs = self.retriever.search(q, user); …; return self.llm.complete(prompt)', m: ['wrap', 'simplified', 'stacked'] },
    { tag: 'CONCEPT', n: 'Proxy', h: 'Proxy: control access to an object',
      p: ['A proxy has the same interface as the real object and controls access to it: a **virtual proxy** creates the expensive object lazily on first use; a **protection proxy** checks permissions; a **caching proxy** returns stored results; a **remote proxy** represents an object in another process (RPC stubs). In Python, `__getattr__` delegation (module “Objects & the Data Model”) makes generic proxies tiny: forward every attribute the proxy does not define.',
        '`unittest.mock.Mock` objects, SQLAlchemy lazy-loaded relationships and `weakref.proxy` are proxies you already use.'],
      c: ['tip', 'Proxy: same interface, controlled access (lazy, protected, cached, remote); __getattr__ makes it short.'], on: ['proxy'], note: 'class LazyModel:\n    def __getattr__(self, name):\n        if self._model is None: self._model = load_model()\n        return getattr(self._model, name)', m: ['wrap', 'controlled', 'stacked'] },
    { tag: 'CONCEPT', n: 'Composite', h: 'Composite: treat parts and wholes uniformly',
      p: ['Intent: compose objects into **trees** and let clients treat single objects and groups the same way. A `Folder` and a `File` both implement `size()`; a folder’s `size()` sums its children’s. Menus, organisation charts, UI widgets, nested product bundles, and expression trees (an AST: `Add(Num(1), Mul(Num(2), Num(3)))` with `evaluate()`) are composites.',
        'Recursion does the work; the client calls `root.size()` and never checks whether it holds a leaf or a branch. Generators with `yield from` (module “Iteration & Generators”) make traversal (`walk()`) elegant.'],
      c: ['key', 'Composite: leaves and branches share an interface; branches delegate recursively to children.'], on: ['comp'], note: 'class Folder:\n    def size(self): return sum(child.size() for child in self.children)', m: ['wrap', 'controlled', 'tree'] },
    { tag: 'CONCEPT', n: 'Bridge & Flyweight', h: 'Bridge and Flyweight, briefly',
      p: ['**Bridge** separates an abstraction from its implementation so both can vary independently: a `Notification` (urgent, digest) using a `Channel` (email, SMS, Slack) through composition, instead of a class for every combination (`UrgentEmailNotification`…). It is composition over inheritance (module “OOP Foundations”) with a name.',
        '**Flyweight** shares immutable state between many objects to save memory: Python already does this for small ints and interned strings (module “CPython Internals & Performance”), and you apply it by sharing immutable objects (a frozen `Style` used by thousands of cells) or with `__slots__`-based records.'],
      c: ['tip', 'Bridge = two hierarchies joined by composition. Flyweight = share immutable state across many objects.'], on: ['decor', 'comp'], note: 'Notification(kind=Urgent(), channel=Slack(webhook))   ·   shared frozen Style objects', m: ['wrap', 'controlled', 'tree'] },
    { tag: 'TRADE-OFF', n: 'Which wrapper', h: 'Trade-off: telling the wrappers apart',
      p: ['Ask what the wrapper **changes**. Different interface out than in → **Adapter**. Same interface, extra behaviour, stackable → **Decorator**. Same interface, decides whether/when/how the real object is reached → **Proxy**. New, simpler interface over many objects → **Facade**.',
        'In code they can look identical (a class holding `self.inner`); the names communicate intent to readers. Choosing the right one also keeps responsibilities single: a caching layer should not also translate the vendor API.'],
      c: ['key', 'Different interface → Adapter. Same + behaviour → Decorator. Same + access control → Proxy. Simpler → Facade.'], on: ['adapter', 'decor', 'facade', 'proxy'], note: 'What changes? interface / behaviour / access / simplicity', m: ['wrap', 'named', 'tree'] },
    { tag: 'CASE', n: 'Stack', h: 'Case: a resilient repository stack',
      p: ['`repo = CachingRepo(RetryingRepo(MetricsRepo(SqlRepo(engine)), times=3), ttl=60)`: each class implements the same `Repo` protocol (`get`, `add`), does one job and delegates. Tests use `SqlRepo` replaced by `InMemoryRepo`; production toggles caching by configuration; metrics wrap the real calls only.',
        'Combined with an **adapter** for a vendor search API and a **facade** `CatalogService` used by the endpoints, you have a clean, testable architecture built from a handful of small classes.'],
      c: ['tip', 'Stack single-purpose decorators behind one protocol; swap layers by configuration or in tests.'], on: ['decor', 'proxy', 'adapter'], note: 'CachingRepo(RetryingRepo(MetricsRepo(SqlRepo(engine))))', m: ['wrap', 'named', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: structural patterns',
      table: [['Pattern', 'Intent'], ['Adapter', 'foreign interface → your interface'], ['Decorator', 'same interface + behaviour, stackable'], ['Facade', 'simple front for a subsystem'], ['Proxy', 'same interface, controlled access'], ['Composite', 'uniform leaves and trees'], ['Bridge / Flyweight', 'independent variation / shared immutable state']],
      c: ['tip', 'Next: behavioural patterns I.'], on: ['adapter', 'decor', 'facade', 'proxy', 'comp'], note: 'Wrap with intent; name what you build.', m: ['wrap', 'named', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `import time

class VendorSDK:                                   # a foreign API we cannot change
    def create_embeddings(self, input, model):
        class R: pass
        r = R(); r.data = [type("D", (), {"embedding": [len(t), 0.5]})() for t in input]
        return r

class VendorEmbedder:                              # Adapter
    def __init__(self, sdk, model="v1"): self.sdk, self.model = sdk, model
    def embed(self, texts): return [d.embedding for d in self.sdk.create_embeddings(input=texts, model=self.model).data]

print(VendorEmbedder(VendorSDK()).embed(["hi", "hello"]))

class InMemoryRepo:
    def __init__(self): self.rows = {}
    def get(self, key): time.sleep(0.01); return self.rows.get(key)
    def add(self, key, value): self.rows[key] = value

class LoggingRepo:                                 # Decorator (same interface + behaviour)
    def __init__(self, inner): self.inner = inner
    def get(self, key): print(f"  get {key}"); return self.inner.get(key)
    def add(self, key, value): print(f"  add {key}"); self.inner.add(key, value)

class CachingRepo:                                 # Decorator / caching proxy
    def __init__(self, inner): self.inner, self.cache = inner, {}
    def get(self, key):
        if key not in self.cache: self.cache[key] = self.inner.get(key)
        return self.cache[key]
    def add(self, key, value): self.cache.pop(key, None); self.inner.add(key, value)

repo = CachingRepo(LoggingRepo(InMemoryRepo()))
repo.add("a", 1); print(repo.get("a"), repo.get("a"))   # second get hits the cache: no log

class LazyModel:                                   # Virtual proxy via __getattr__
    def __init__(self, loader): self._loader, self._model = loader, None
    def __getattr__(self, name):
        if self._model is None:
            print("  loading model now"); self._model = self._loader()
        return getattr(self._model, name)
m = LazyModel(lambda: type("M", (), {"predict": lambda self, x: x * 2})())
print(m.predict(21), m.predict(1))

class File:
    def __init__(self, name, size): self.name, self._size = name, size
    def size(self): return self._size
class Folder:                                      # Composite
    def __init__(self, name, *children): self.name, self.children = name, list(children)
    def size(self): return sum(c.size() for c in self.children)
root = Folder("root", File("a.txt", 10), Folder("src", File("app.py", 30), File("util.py", 5)))
print(root.size())` },
  quiz: [
    ['A wrapper that converts a vendor SDK to your interface is…', ['Facade', 'Adapter', 'Proxy'], 1, 'Interface conversion.'],
    ['Difference between the Decorator pattern and @decorator?', ['None', 'Pattern wraps objects at run time with the same interface; @ wraps functions at definition', 'Pattern is faster'], 1, 'Same idea, different level.'],
    ['Folder.size() summing children’s size() is…', ['Composite', 'Bridge', 'Builder'], 0, 'Uniform leaves and branches.'],
  ] }),
/* == end structural-patterns == */
/* == behavioural-patterns == */
'behavioural-patterns': lesson({
  learn: ['Implement Strategy with functions and with classes', 'Implement Observer / pub-sub safely', 'Implement Command with undo and queues', 'Implement Iterator with generators', 'Choose between them', 'Avoid observer memory leaks'],
  met: ['Flexibility', 'Decoupling', 'Pythonic'],
  boxes: [['strategy', 'Strategy', 'route', 'swap algorithm'], ['observer', 'Observer', 'eye', 'notify subscribers'], ['command', 'Command', 'play', 'action as object'], ['iterator', 'Iterator', 'layers', 'traverse']],
  steps: [
    { tag: 'SETUP', n: 'Behaviour', h: 'Behavioural patterns: who does what, and who tells whom',
      p: ['Behavioural patterns assign responsibilities and define how objects communicate. The four most used in Python backends: **Strategy** (choose an algorithm at run time), **Observer** (notify many listeners of events), **Command** (turn an action into an object you can queue, log or undo), and **Iterator** (traverse without exposing internals).',
        'Python’s first-class functions shrink several of them dramatically, which is the main thing to demonstrate in interviews.'],
      c: ['key', 'Strategy, Observer, Command, Iterator: the behavioural patterns you will use weekly.'], on: ['strategy', 'observer', 'command', 'iterator'], note: 'pricing(strategy) · bus.publish(event) · queue.put(command) · for item in collection', m: ['high', '—', '—'] },
    { tag: 'CONCEPT', n: 'Strategy', h: 'Strategy: interchangeable algorithms',
      p: ['Intent: define a family of algorithms, encapsulate each, and make them interchangeable. Classic form: a `DiscountStrategy` interface with `apply(total)`, concrete classes per rule, and a context holding one. Pythonic form: **a function is a strategy**: `def checkout(total, discount=no_discount): return discount(total)` with `festive = lambda t: t * 0.9`. Choose by configuration: `STRATEGIES = {"festive": festive, "bulk": bulk}`.',
        'Use classes when a strategy needs configuration or state (`PercentOff(10)`, implementing `__call__`, module “Advanced OOP”) or several related methods. The “Strategy pattern” example in the Playground shows the function version.'],
      c: ['key', 'In Python a Strategy is usually just a function (or a callable object when it needs config).'], on: ['strategy'], note: 'def checkout(total, discount=no_discount): return round(discount(total), 2)\ncheckout(1500, STRATEGIES[plan])', m: ['high', 'swap', '—'] },
    { tag: 'CONCEPT', n: 'Observer', h: 'Observer: notify subscribers of events',
      p: ['Intent: when one object changes, notify dependents automatically, without the subject knowing who they are. Form: a subject keeps a list of callbacks; `subscribe(fn)` adds, `publish(event)` calls each. An **event bus** generalises it with event names: `bus.subscribe("order_paid", send_receipt)`; the order code publishes `order_paid` and does not import email, invoicing or analytics.',
        'This decoupling is how Django signals, GUI frameworks, webhooks and message brokers (Kafka, at the system level) work. The playground exercise “Observer (event bus)” has tests for ordering, unsubscribe and empty events.'],
      c: ['key', 'Observer/event bus: publishers do not know subscribers; new reactions = new subscribers.'], on: ['observer'], note: 'bus.subscribe("order_paid", send_receipt)\nbus.subscribe("order_paid", update_analytics)\nbus.publish("order_paid", order_id=101)', m: ['high', 'swap', 'decoupled'] },
    { tag: 'PROBLEM', n: 'Observer pitfalls', h: 'Observer pitfalls: leaks, errors, order',
      p: ['**Memory leaks**: a subscriber list holding bound methods keeps the subscriber objects alive forever (the “lapsed listener” problem). Use `weakref.WeakMethod`/`WeakSet` or explicit unsubscribe. **Error isolation**: one failing subscriber should not stop the others; catch, log and continue (or collect errors in an ExceptionGroup, module “Context Managers & Exceptions”). **Ordering and re-entrancy**: subscribers that publish events can cause loops; iterate over a **copy** of the list so subscribing during publish is safe.',
        '**Synchronous by default**: a slow subscriber delays the publisher; move heavy work to a queue or background task. In distributed systems the same pattern becomes pub/sub over a broker, with delivery guarantees to think about.'],
      c: ['warn', 'Observers leak via strong references, propagate errors, and can block publishers. Use weakrefs, isolation, queues.'], on: ['observer'], bad: [], note: 'for fn in list(self._subs[event]):\n    try: fn(**data)\n    except Exception: log.exception("subscriber failed")', m: ['high', 'swap', 'careful'] },
    { tag: 'CONCEPT', n: 'Command', h: 'Command: actions as objects',
      p: ['Intent: encapsulate a request as an object, so you can **queue** it, **log** it, **retry** it, **undo** it, or **send** it elsewhere. A command has `execute()` (and optionally `undo()`) and carries its parameters: `AddItem(cart, sku, qty)`. An invoker runs commands and keeps history for undo/redo.',
        'Backend versions: background job payloads (`{"task": "send_invoice", "order_id": 101}` handled by a worker), CQRS commands (`PlaceOrder(customer_id, lines)` handled by a handler), and LLM **tool calls** (the model emits a command name + JSON arguments; your code dispatches it). In Python a command can be a dataclass plus a handler registry, or simply a `functools.partial`.'],
      c: ['key', 'Command = action + parameters as an object: queue, log, retry, undo, or send it to a worker.'], on: ['command'], note: '@dataclass\nclass AddItem: sku: str; qty: int\n    def execute(self, cart): …; def undo(self, cart): …', m: ['high', 'queued', 'careful'] },
    { tag: 'SOLUTION', n: 'Undo', h: 'Undo/redo with a command history',
      p: ['Keep two stacks: `done` and `undone`. Executing a command pushes it on `done` and clears `undone`; `undo()` pops from `done`, calls `command.undo()`, pushes onto `undone`; `redo()` does the reverse. Each command stores whatever it needs to reverse itself (the previous value, the inserted row id).',
        'This is how editors, design tools and database migrations (upgrade/downgrade, module 14 of the SQL course) work. Commands that cannot be reversed (sending an email) should say so (`reversible = False`) rather than pretending.'],
      c: ['tip', 'Undo/redo = two stacks of commands that know how to reverse themselves.'], on: ['command'], note: 'history.execute(AddItem("lamp", 2)); history.undo(); history.redo()', m: ['high', 'undoable', 'careful'] },
    { tag: 'CONCEPT', n: 'Iterator', h: 'Iterator: traversal without exposing internals',
      p: ['Intent: access the elements of a collection sequentially without exposing its representation. Python builds this into the language (module “Iteration & Generators”): implement `__iter__` (ideally as a generator) and any `for` loop, comprehension or `sum` can traverse your structure. A tree can offer several traversals as methods returning generators: `tree.depth_first()`, `tree.breadth_first()`.',
        'So the GoF Iterator pattern is “invisible” in Python: you rarely write an iterator class by hand. That is one of Norvig’s examples of patterns absorbed by the language.'],
      c: ['tip', 'Python absorbed Iterator: implement __iter__ as a generator; offer extra traversals as generator methods.'], on: ['iterator'], note: 'def breadth_first(self):\n    queue = deque([self])\n    while queue: node = queue.popleft(); yield node; queue.extend(node.children)', m: ['high', 'undoable', 'built-in'] },
    { tag: 'CONCEPT', n: 'Mediator & memento', h: 'Mediator and Memento, briefly',
      p: ['**Mediator** centralises communication between many objects so they do not reference each other directly: a chat room relaying messages, an orchestrator coordinating services in a workflow (LangGraph’s graph runner mediates between agent nodes). It trades many-to-many coupling for a hub.',
        '**Memento** captures an object’s state so it can be restored later without exposing internals: snapshots for undo, checkpoints of a long-running job or agent state (LangGraph checkpointers are mementos). In Python, a memento is often a frozen dataclass or a deep copy of state.'],
      c: ['tip', 'Mediator = hub that coordinates peers. Memento = saved state snapshot for restore/undo.'], on: ['observer', 'command'], note: 'checkpoint = snapshot(agent_state)  …  restore(checkpoint)', m: ['high', 'undoable', 'built-in'] },
    { tag: 'CASE', n: 'LLM tools', h: 'Case: LLM tool calling as Command + Strategy',
      p: ['An agent receives a tool call from the model: `{"name": "search_orders", "arguments": {"customer_id": 7}}`. Your code maps the name to a handler (a **registry** of commands), validates arguments (Pydantic), executes, and logs the command for auditing; failed transient calls are retried. The model choice (Claude, local model) is a **strategy** injected into the agent; tool results are **published** as events to observers (tracing, cost tracking).',
        'Patterns are not academic here: they are exactly the structure of production agent frameworks.'],
      c: ['key', 'Tool calls are commands dispatched by registry; model choice is a strategy; tracing is observers.'], on: ['strategy', 'observer', 'command'], note: 'TOOLS[call.name](**Args.model_validate(call.arguments).model_dump())', m: ['high', 'composed', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: behavioural patterns I',
      table: [['Pattern', 'Pythonic form'], ['Strategy', 'pass a function / callable object'], ['Observer', 'event bus with callbacks; weakrefs, isolation'], ['Command', 'dataclass + handler; queue, log, undo'], ['Iterator', '__iter__ as generator (built in)'], ['Mediator', 'hub/orchestrator'], ['Memento', 'state snapshots']],
      c: ['tip', 'Next: State, Template Method, Chain of Responsibility and Visitor.'], on: ['strategy', 'observer', 'command', 'iterator'], note: 'Functions as strategies, events as decoupling, actions as data.', m: ['high', 'composed', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `from collections import defaultdict
from dataclasses import dataclass, field

def no_discount(t): return t
def festive(t): return t * 0.9
class PercentOff:                                  # strategy with configuration
    def __init__(self, pct): self.pct = pct
    def __call__(self, t): return t * (1 - self.pct / 100)
def checkout(total, discount=no_discount): return round(discount(total), 2)
print([checkout(1000, s) for s in (no_discount, festive, PercentOff(25))])

class EventBus:                                    # observer
    def __init__(self): self._subs = defaultdict(list)
    def subscribe(self, event, fn): self._subs[event].append(fn)
    def publish(self, event, **data):
        results = []
        for fn in list(self._subs[event]):
            try:
                results.append(fn(**data))
            except Exception as e:
                results.append(f"subscriber failed: {e}")
        return results

bus = EventBus()
bus.subscribe("order_paid", lambda **d: f"receipt for {d['order_id']}")
bus.subscribe("order_paid", lambda **d: 1 / 0)
bus.subscribe("order_paid", lambda **d: f"analytics {d['order_id']}")
print(bus.publish("order_paid", order_id=101))

@dataclass
class Cart:
    items: dict = field(default_factory=dict)

@dataclass
class AddItem:                                     # command with undo
    sku: str
    qty: int
    def execute(self, cart): cart.items[self.sku] = cart.items.get(self.sku, 0) + self.qty
    def undo(self, cart):
        cart.items[self.sku] -= self.qty
        if cart.items[self.sku] == 0: del cart.items[self.sku]

class History:
    def __init__(self, cart): self.cart, self.done, self.undone = cart, [], []
    def execute(self, cmd): cmd.execute(self.cart); self.done.append(cmd); self.undone.clear()
    def undo(self): cmd = self.done.pop(); cmd.undo(self.cart); self.undone.append(cmd)
    def redo(self): cmd = self.undone.pop(); cmd.execute(self.cart); self.done.append(cmd)

h = History(Cart())
h.execute(AddItem("lamp", 2)); h.execute(AddItem("desk", 1))
h.undo(); print(h.cart.items); h.redo(); print(h.cart.items)` },
  quiz: [
    ['Simplest Strategy in Python?', ['An abstract class per algorithm', 'Pass a function', 'A singleton'], 1, 'Functions are first-class.'],
    ['Classic observer memory leak?', ['Too many events', 'Subscriber list holding strong references to listeners', 'Recursion'], 1, 'Use weakrefs or unsubscribe.'],
    ['Which pattern makes undo/redo natural?', ['Command', 'Facade', 'Singleton'], 0, 'Commands know how to reverse themselves.'],
  ] }),
/* == end behavioural-patterns == */
/* == behavioural-patterns-2 == */
'behavioural-patterns-2': lesson({
  learn: ['Implement the State pattern (and the table-driven alternative)', 'Implement Template Method with hooks', 'Implement Chain of Responsibility (middleware)', 'Implement Visitor with singledispatch', 'Choose between state classes and transition tables', 'Recognise these patterns in frameworks'],
  met: ['States', 'Flow', 'Dispatch'],
  boxes: [['state', 'State', 'flag', 'behaviour per state'], ['template', 'Template method', 'layers', 'skeleton + hooks'], ['chain', 'Chain of resp.', 'route', 'pass along'], ['visitor', 'Visitor', 'eye', 'ops over a structure']],
  extra: { fsm: { k: 'chips', x: 500, y: 330, w: 860, l: 'ORDER LIFECYCLE', c: ['pending', '→ pay → paid', '→ ship → shipped', '→ deliver → delivered', 'pending/paid → cancel → cancelled'] } },
  steps: [
    { tag: 'SETUP', n: 'More patterns', h: 'Patterns for lifecycles, workflows and pipelines',
      p: ['This lesson covers four patterns behind lifecycles and processing pipelines. **State**: objects whose behaviour depends on their current state (orders, payments, documents, agents). **Template Method**: an algorithm skeleton with overridable steps. **Chain of Responsibility**: a request passed along handlers (middleware). **Visitor**: new operations over a structure without changing its classes.',
        'Each removes a different kind of tangled `if/elif` code.'],
      c: ['key', 'State, Template Method, Chain of Responsibility, Visitor: four ways to untangle conditionals.'], on: ['state', 'template', 'chain', 'visitor'], note: 'order.pay() · Exporter.export() · middleware(request) · render(ast_node)', m: ['—', '—', '—'] },
    { tag: 'PROBLEM', n: 'If soup', h: 'The problem: status checks everywhere',
      p: ['An `Order` with `if self.status == "pending": … elif self.status == "paid": …` in every method (`pay`, `ship`, `cancel`, `refund`) scatters the lifecycle rules across the class. Adding a status (“on_hold”) means editing every method; forgetting one creates an illegal transition, like shipping an unpaid order.',
        'The rules of a lifecycle are a **finite state machine**: states, events, and allowed transitions. Making that machine explicit is the goal.'],
      c: ['warn', 'Status ifs in every method scatter the lifecycle and allow illegal transitions.'], bad: ['state'], note: 'def ship(self):\n    if self.status == "paid": …\n    elif self.status == "pending": raise …   # repeated in every method', m: ['scattered', '—', '—'] },
    { tag: 'SOLUTION', n: 'Table', h: 'Solution 1: a transition table',
      p: ['When states differ only in **which transitions are allowed**, a table is the simplest correct design: `TRANSITIONS = {("pending", "pay"): "paid", ("paid", "ship"): "shipped", ("shipped", "deliver"): "delivered", ("pending", "cancel"): "cancelled", ("paid", "cancel"): "cancelled"}`. One `_transition(event)` method looks up `(self.status, event)` or raises `InvalidTransition`.',
        'The table is data: easy to read, test exhaustively, render as a diagram, and even store in configuration. The playground exercise “State pattern: an order lifecycle” uses it.'],
      c: ['key', 'If states only change allowed transitions, use a transition table: rules as data, one lookup.'], on: ['state'], o: { fsm: { hl: [0, 1, 2, 3, 4] } }, note: 'self.status = TRANSITIONS[(self.status, "pay")]   # KeyError → InvalidTransition', m: ['table', '—', '—'] },
    { tag: 'SOLUTION', n: 'State classes', h: 'Solution 2: the State pattern with classes',
      p: ['When states have different **behaviour** (not just transitions), give each state a class: `class Pending: def pay(self, order): order.state = Paid(); def ship(self, order): raise InvalidTransition`. The context (`Order`) delegates: `def pay(self): self.state.pay(self)`. Each state class holds the logic for that state; adding a state is adding a class.',
        'Choose the table for simple lifecycles, state classes when each state has significant logic (different pricing, notifications, validation). Libraries such as `transitions` or `python-statemachine` provide callbacks and diagrams when lifecycles grow.'],
      c: ['tip', 'State classes when each state has real behaviour; the context delegates to its current state object.'], on: ['state'], note: 'class Order:\n    def pay(self): self.state.pay(self)      # Pending.pay sets order.state = Paid()', m: ['classes', '—', '—'] },
    { tag: 'CONCEPT', n: 'Template method', h: 'Template Method: skeleton in the base, steps in subclasses',
      p: ['Intent: define an algorithm’s skeleton in a base class method and let subclasses override specific steps. `class Importer:\n    def run(self, path):\n        rows = self.parse(self.read(path))\n        valid = [r for r in rows if self.validate(r)]\n        self.save(valid); self.after_import(len(valid))` where `read`/`parse`/`save` are abstract and `validate`/`after_import` are **hooks** with defaults.',
        'It guarantees every importer follows the same flow (validation can’t be skipped) while varying the details. The Pythonic alternative passes the varying steps as **functions** (strategies) to a single `run_import(read, parse, save)` function; choose inheritance when the steps share state and there are many of them.'],
      c: ['key', 'Template method: base class owns the flow; subclasses fill steps; hooks have defaults.'], on: ['template'], note: 'class CsvImporter(Importer):\n    def read(self, p): …   def parse(self, text): …   def save(self, rows): …', m: ['classes', 'skeleton', '—'] },
    { tag: 'CONCEPT', n: 'Chain', h: 'Chain of Responsibility: middleware',
      p: ['Intent: pass a request along a chain of handlers; each handler either handles it, modifies it, or passes it to the next. Web **middleware** is the canonical example: authentication → rate limiting → logging → the view, each wrapping `next(request)`. Also: support-ticket escalation, validation pipelines, LLM guardrails (input filter → PII redactor → prompt-injection detector → model).',
        'Pythonic implementation: a list of functions each taking `(request, next_handler)`, composed with `functools.reduce` into one callable, the same structure as ASGI/Starlette middleware and Django’s middleware stack.'],
      c: ['key', 'Chain of responsibility = middleware: each handler acts or calls next.'], on: ['chain'], f: [['chain', 'visitor', 'good', 'next']], note: 'def auth(req, nxt): if not req.user: return 401; return nxt(req)\napp = build_chain([auth, rate_limit, log], view)', m: ['classes', 'skeleton', 'pipeline'] },
    { tag: 'CONCEPT', n: 'Visitor', h: 'Visitor: new operations over a fixed structure',
      p: ['Intent: add operations over a structure of different node types (an AST, a document, a product catalogue) without editing the node classes. Classic form: double dispatch with `node.accept(visitor)` calling `visitor.visit_Number(node)`. Python’s `ast.NodeVisitor` uses name-based dispatch (`visit_` + class name).',
        'The most Pythonic form is **`functools.singledispatch`** (module “Functions & Closures”): `@singledispatch def evaluate(node): …` with `@evaluate.register def _(n: Add): return evaluate(n.left) + evaluate(n.right)`. Each operation (evaluate, pretty-print, type-check) is a separate dispatch function; node classes stay plain data. Python 3.10’s `match` statement with class patterns is another option.'],
      c: ['tip', 'Visitor in Python: singledispatch functions or match/case over node classes; nodes stay plain data.'], on: ['visitor'], note: '@singledispatch\ndef evaluate(node): raise TypeError(node)\n@evaluate.register\ndef _(n: Add): return evaluate(n.left) + evaluate(n.right)', m: ['classes', 'skeleton', 'dispatch'] },
    { tag: 'THEORY', n: 'match', h: 'Theory: structural pattern matching as a pattern tool',
      p: ['Python 3.10 added `match`/`case` (PEP 634) with **structural patterns**: `case Add(left=l, right=r): …`, `case {"type": "order", "id": int(oid)}: …`, `case [first, *rest]: …`. Class patterns check `isinstance` and extract attributes (positional matching uses `__match_args__`, which dataclasses generate). It is ideal for **parsing** messages, JSON events, tool calls and ASTs.',
        'It complements rather than replaces polymorphism: use methods when behaviour belongs to the type; use `match` when you destructure data from outside (events, JSON) or implement an operation over many types in one place (a visitor).'],
      c: ['key', 'match/case destructures objects, dicts and sequences: great for events, JSON and ASTs.'], on: ['visitor'], note: 'match event:\n    case {"type": "order_paid", "id": int(oid)}: handle_paid(oid)\n    case {"type": "refund", **rest}: handle_refund(rest)', m: ['classes', 'skeleton', 'match'] },
    { tag: 'CASE', n: 'Agent loop', h: 'Case: an agent as a state machine with middleware',
      p: ['A support agent moves through states: `gathering_info → searching → answering → escalated` (State with a transition table), every user message passes a chain of guardrails (Chain of Responsibility), each tool-call result is handled by `match` on its type (Visitor-style dispatch), and every subclass of `Workflow` follows the same `run()` skeleton with hooks for logging (Template Method).',
        'Frameworks like LangGraph make these patterns explicit (graph = state machine, nodes = handlers), and knowing the patterns makes such frameworks easy to learn.'],
      c: ['tip', 'Agent frameworks are state machines + middleware chains + dispatch; patterns make them readable.'], on: ['state', 'chain', 'visitor', 'template'], note: 'state = TRANSITIONS[(state, event)] · msg = guardrails(msg) · match result: case ToolError(): …', m: ['classes', 'skeleton', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: behavioural patterns II',
      table: [['Pattern', 'Pythonic form'], ['State', 'transition table, or state classes with delegation'], ['Template method', 'base class run() + abstract steps + hooks'], ['Chain of responsibility', 'list of (request, next) handlers = middleware'], ['Visitor', 'singledispatch / match-case over node types'], ['match/case', 'destructure events, JSON, ASTs']],
      c: ['tip', 'Next: Pythonic and architecture patterns.'], on: ['state', 'template', 'chain', 'visitor'], note: 'Make lifecycles, flows and dispatch explicit.', m: ['classes', 'skeleton', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `from dataclasses import dataclass
from functools import singledispatch, reduce

class InvalidTransition(Exception): pass

class Order:
    TRANSITIONS = {("pending", "pay"): "paid", ("paid", "ship"): "shipped",
                   ("shipped", "deliver"): "delivered",
                   ("pending", "cancel"): "cancelled", ("paid", "cancel"): "cancelled"}
    def __init__(self): self.status = "pending"
    def _go(self, event):
        try:
            self.status = self.TRANSITIONS[(self.status, event)]
        except KeyError:
            raise InvalidTransition(f"cannot {event} when {self.status}") from None
        return self
    def pay(self): return self._go("pay")
    def ship(self): return self._go("ship")
    def cancel(self): return self._go("cancel")

o = Order()
print(o.pay().ship().status)
try: o.cancel()
except InvalidTransition as e: print("InvalidTransition:", e)

def auth(req, nxt):
    return {"status": 401} if not req.get("user") else nxt(req)
def log(req, nxt):
    print("  ->", req["path"]); res = nxt(req); print("  <-", res["status"]); return res
def view(req):
    return {"status": 200, "body": f"hello {req['user']}"}
def build_chain(middlewares, endpoint):
    return reduce(lambda nxt, mw: (lambda req, mw=mw, nxt=nxt: mw(req, nxt)), reversed(middlewares), endpoint)
app = build_chain([log, auth], view)
print(app({"path": "/me", "user": "ada"}), app({"path": "/me"}))

@dataclass
class Num: value: float
@dataclass
class Add: left: object; right: object
@dataclass
class Mul: left: object; right: object

@singledispatch
def evaluate(node): raise TypeError(node)
@evaluate.register
def _(n: Num): return n.value
@evaluate.register
def _(n: Add): return evaluate(n.left) + evaluate(n.right)
@evaluate.register
def _(n: Mul): return evaluate(n.left) * evaluate(n.right)

def show(node):
    match node:
        case Num(value=v): return str(v)
        case Add(left=l, right=r): return f"({show(l)} + {show(r)})"
        case Mul(left=l, right=r): return f"{show(l)} * {show(r)}"
tree = Add(Num(1), Mul(Num(2), Num(3)))
print(show(tree), "=", evaluate(tree))` },
  quiz: [
    ['Order states differ only in allowed transitions. Best design?', ['State classes', 'A transition table', 'More ifs'], 1, 'Rules as data.'],
    ['Web middleware is an example of…', ['Visitor', 'Chain of Responsibility', 'Builder'], 1, 'Each handler acts or passes on.'],
    ['Pythonic Visitor implementation?', ['accept() on every node', 'functools.singledispatch or match/case', 'Global variables'], 1, 'Nodes stay plain data.'],
  ] }),
/* == end behavioural-patterns-2 == */
/* == architecture-patterns == */
'architecture-patterns': lesson({
  learn: ['Build registries and plugin systems', 'Apply dependency injection and a composition root', 'Implement Repository and Unit of Work', 'Use the Service Layer to orchestrate use cases', 'Recognise common Python anti-patterns', 'Connect patterns to a clean architecture'],
  met: ['Layers', 'Testability', 'Smells'],
  boxes: [['api', 'API / CLI', 'globe', 'thin adapters'], ['svc', 'Service layer', 'gear', 'use cases'], ['domain', 'Domain model', 'layers', 'rules'], ['repo', 'Repository', 'db', 'persistence'], ['uow', 'Unit of work', 'shield', 'transaction']],
  steps: [
    { tag: 'SETUP', n: 'Architecture', h: 'Patterns at the scale of an application',
      p: ['Beyond the GoF catalogue, a few patterns shape whole Python backends. Harry Percival and Bob Gregory’s *Architecture Patterns with Python* (“Cosmic Python”, 2020) popularised them: a **domain model** with the business rules, a **repository** for persistence, a **unit of work** for transactions, a **service layer** for use cases, thin **adapters** (FastAPI routes, CLI commands, message handlers) at the edges, and **dependency injection** to wire it together.',
        'The goal is the same as SOLID: business rules that do not depend on frameworks or databases, so they are easy to test and change.'],
      c: ['key', 'Domain model + repository + unit of work + service layer + thin adapters + DI.'], on: ['api', 'svc', 'domain', 'repo', 'uow'], f: [['api', 'svc', 'good'], ['svc', 'domain', 'good'], ['svc', 'uow', 'good'], ['uow', 'repo', 'good']], note: 'FastAPI route → service.place_order(...) → domain rules → uow.orders.add(...) → uow.commit()', m: ['layered', '—', '—'] },
    { tag: 'CONCEPT', n: 'Registry & plugins', h: 'Registries and plugin systems',
      p: ['A **registry** maps names to implementations, filled by decorators (`@register("csv")`, module “Decorators Inside Out”) or `__init_subclass__` (module “Metaprogramming”). A **plugin system** extends this across packages: third-party packages declare **entry points** in `pyproject.toml` (`[project.entry-points."myapp.exporters"] pdf = "myapp_pdf:PdfExporter"`), and the host discovers them with `importlib.metadata.entry_points(group="myapp.exporters")`. That is how pytest plugins, Flask extensions and many CLIs load add-ons.',
        'Registries are Open/Closed in practice: new capability without editing the core. The module “Interview Capstones” capstone builds an event-driven plugin system.'],
      c: ['tip', 'In-process: decorator/__init_subclass__ registries. Cross-package: entry points + importlib.metadata.'], on: ['svc'], note: 'for ep in entry_points(group="myapp.exporters"): EXPORTERS[ep.name] = ep.load()', m: ['layered', 'plugins', '—'] },
    { tag: 'CONCEPT', n: 'Repository', h: 'Repository: a collection-like persistence interface',
      p: ['Intent: give the domain a simple, collection-like interface for storing and retrieving aggregates (`repo.add(order)`, `repo.get(order_id)`, `repo.list_by_customer(id)`), hiding the ORM or SQL behind it. The domain and service code depend on the `Repository` **protocol**; implementations are `SqlAlchemyOrderRepo`, `InMemoryOrderRepo` (for tests), maybe `DynamoOrderRepo`.',
        'Benefits: tests run without a database, persistence technology can change, and queries live in one place instead of being sprinkled through views. Keep repositories focused on aggregates; complex reporting queries can bypass them (read models).'],
      c: ['key', 'Repository: collection-like add/get/list interface; SQL hidden behind it; in-memory fake for tests.'], on: ['repo'], note: 'class OrderRepo(Protocol):\n    def add(self, order: Order) -> None: ...\n    def get(self, order_id: int) -> Order: ...', m: ['layered', 'repo', '—'] },
    { tag: 'CONCEPT', n: 'Unit of Work', h: 'Unit of Work: one transaction per use case',
      p: ['Intent: track changes during a business operation and commit them **atomically** (or roll back). As a context manager: `with uow:\n    order = uow.orders.get(order_id)\n    order.pay(amount)\n    uow.commit()`. On exceptions, `__exit__` rolls back (module “Context Managers & Exceptions”). The UoW owns the session/connection and exposes repositories that share it, so all changes in one use case are in one transaction.',
        'SQLAlchemy’s `Session` is itself a unit of work; wrapping it gives you a framework-free interface and an easy `FakeUnitOfWork` for tests (with a `committed` flag to assert on).'],
      c: ['key', 'Unit of Work = context manager owning the transaction and the repositories that share it.'], on: ['uow', 'repo'], note: 'with uow:\n    order = uow.orders.get(101); order.pay(499); uow.commit()', m: ['layered', 'repo + uow', '—'] },
    { tag: 'CONCEPT', n: 'Service layer', h: 'Service layer: one function per use case',
      p: ['A service layer exposes the application’s **use cases** (`place_order`, `cancel_order`, `allocate_stock`) as functions or methods that take primitive inputs and collaborators: `def place_order(customer_id, lines, uow, payments): with uow: …`. It orchestrates domain objects, repositories, external services and events; it contains no HTTP and no SQL.',
        'Then every adapter is thin: the FastAPI route parses the request (Pydantic), calls the service, maps domain exceptions to status codes; a CLI or a queue consumer calls the same service. Each use case is tested once, at the service level, with fakes.'],
      c: ['tip', 'Service functions = use cases. Routes, CLIs and consumers become thin adapters calling them.'], on: ['svc', 'api'], note: '@app.post("/orders")\ndef create(body: OrderIn, uow=Depends(get_uow)): return {"id": services.place_order(body.customer_id, body.lines, uow)}', m: ['layered', 'service', '—'] },
    { tag: 'THEORY', n: 'Dependency rule', h: 'Theory: the dependency rule',
      p: ['Clean/hexagonal architecture (Robert Martin, Alistair Cockburn’s “ports and adapters”) reduces to one rule: **source code dependencies point inward**. The domain imports nothing from the outer layers; the service layer imports the domain and **abstract ports** (repository and gateway protocols); adapters (SQLAlchemy, Stripe, FastAPI) implement the ports and import inward. A **composition root** (`bootstrap()` / `create_app()`) is the only place that knows every concrete class.',
        'Check it with a simple test: can you run your domain and service tests with no database, no network and no web framework installed? If yes, the rule holds.'],
      c: ['key', 'Dependencies point inward; adapters implement ports; one composition root wires concretes.'], on: ['domain', 'svc'], note: 'domain ← services ← adapters (sql, http, stripe)      bootstrap() wires everything', m: ['inward', 'service', '—'] },
    { tag: 'PROBLEM', n: 'Anti-patterns', h: 'Common Python anti-patterns',
      p: ['**God object / god module**: `utils.py` with 3,000 lines, or a `Manager` class that does everything. **Anemic domain + fat views**: all rules in route handlers, models as plain bags of fields. **Hidden globals**: module-level clients and settings read everywhere (hard to test). **Java-isms**: getters/setters, interfaces with one implementation, factories for everything. **Catch-all exception handling** that hides failures. **Inheritance for reuse** (module “OOP Foundations”).',
        'Also: **circular imports** between layers (a sign the dependency rule is broken, module “Modules, Packaging & Testing”), and **premature patterns**: adding a repository, UoW and service layer to a 200-line script.'],
      c: ['warn', 'God modules, fat views, hidden globals, Java-isms, catch-all handlers and premature patterns.'], bad: ['api', 'domain'], note: 'utils.py (3,000 lines) · views with SQL + rules + HTTP · global client everywhere', m: ['tangled', 'smells', '—'] },
    { tag: 'TRADE-OFF', n: 'How much', h: 'Trade-off: how much architecture?',
      p: ['A CRUD admin with few rules is perfectly served by Django or FastAPI + SQLAlchemy directly in the routes. Add a service layer when the same use case is reached from several adapters or rules grow; add repositories and a unit of work when tests need to run without a database or persistence may change; add events and a message bus when side effects multiply.',
        'Introduce each pattern when its pain appears, and say this explicitly in design interviews: it shows you can match architecture to the problem.'],
      c: ['tip', 'Add layers when their pain appears: service layer, then repository + UoW, then events.'], on: ['svc', 'repo', 'uow'], note: 'CRUD → direct; growing rules → services; testing pain → repo + UoW; many side effects → events', m: ['matched', 'judged', '—'] },
    { tag: 'CASE', n: 'Your platform', h: 'Case: restructuring a workforce platform',
      p: ['Imagine a Django platform with submission processing inside views (slow, hard to test). Restructured: `services.submit_timesheet(employee_id, entries, uow, bus)` validates through the domain (`Timesheet.add_entry` enforces rules), saves through `uow.timesheets`, commits, and publishes `TimesheetSubmitted`; a background consumer handles heavy processing. Views become ten-line adapters; tests use `FakeUnitOfWork` and a recording bus.',
        'That is the same move as a “move processing out of the request” performance fix, done at the design level, with patterns from this module doing each job.'],
      c: ['tip', 'Service + domain + repo/UoW + events turns fat views into thin adapters and fast tests.'], on: ['api', 'svc', 'domain', 'repo', 'uow'], note: 'view → services.submit_timesheet(…) → domain rules → uow.commit() → bus.publish(TimesheetSubmitted)', m: ['inward', 'tested', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Pythonic and architecture patterns',
      table: [['Pattern', 'Role'], ['Registry / plugins', 'extend without editing (entry points)'], ['Repository', 'collection-like persistence port'], ['Unit of Work', 'transaction boundary (context manager)'], ['Service layer', 'use cases; adapters stay thin'], ['Dependency rule', 'inward dependencies + composition root'], ['Anti-patterns', 'god objects, fat views, globals, Java-isms']],
      c: ['tip', 'Do the pattern exercises in the Playground. Next module: metaprogramming.'], on: ['api', 'svc', 'domain', 'repo', 'uow'], note: 'Rules in the middle, frameworks at the edges.', m: ['inward', 'tested', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `from dataclasses import dataclass, field
from typing import Protocol

class OutOfStock(Exception): pass

@dataclass
class Product:                                     # domain model with a rule
    sku: str
    stock: int
    def allocate(self, qty):
        if qty > self.stock:
            raise OutOfStock(self.sku)
        self.stock -= qty

class ProductRepo(Protocol):
    def get(self, sku: str) -> Product: ...
    def add(self, product: Product) -> None: ...

class InMemoryRepo:
    def __init__(self, products): self._p = {p.sku: p for p in products}
    def get(self, sku): return self._p[sku]
    def add(self, product): self._p[product.sku] = product

class FakeUnitOfWork:                              # unit of work as a context manager
    def __init__(self, products):
        self.products = InMemoryRepo(products)
        self.committed = False
    def __enter__(self): return self
    def __exit__(self, et, e, tb):
        if et: self.rollback()
        return False
    def commit(self): self.committed = True
    def rollback(self): print("  rolled back")

@dataclass
class RecordingBus:
    events: list = field(default_factory=list)
    def publish(self, name, **data): self.events.append((name, data))

def allocate(sku, qty, uow, bus):                 # service layer: one use case
    with uow:
        product = uow.products.get(sku)
        product.allocate(qty)
        uow.commit()
    bus.publish("allocated", sku=sku, qty=qty)
    return product.stock

uow, bus = FakeUnitOfWork([Product("DESK", 3)]), RecordingBus()
print(allocate("DESK", 2, uow, bus), uow.committed, bus.events)
try:
    allocate("DESK", 5, FakeUnitOfWork([Product("DESK", 1)]), bus)
except OutOfStock as e:
    print("OutOfStock:", e)` },
  quiz: [
    ['What does a Unit of Work guarantee?', ['Faster queries', 'All changes of a use case commit or roll back together', 'Caching'], 1, 'Transaction boundary.'],
    ['Where do routes fit in this architecture?', ['They hold business rules', 'Thin adapters calling the service layer', 'They are the domain'], 1, 'Rules stay in the middle.'],
    ['How do third-party packages register plugins with your app?', ['Editing your code', 'Entry points discovered via importlib.metadata', 'Environment variables'], 1, 'Like pytest plugins.'],
  ] }),
/* == end architecture-patterns == */
/* == creational-patterns == */
'creational-patterns': lesson({
  min: 36,
  learn: ["Say which question each creational pattern answers","Replace if/elif chains by a dict of classes, and let classes register themselves","Tell factory function, factory method and abstract factory apart","Decide between keyword arguments and a builder","Know what goes wrong with singletons, and what to do in their place","Use lazy creation, templates and pools with care"],
  met: ["Input", "Operation", "Result"],
  boxes: [["fm","Factory","gear","which class?"],["af","Family","layers","what fits together?"],["builder","Builder","tool","in many steps"],["single","One for all","lock","how many?"],["proto","Template","box","copy and change"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Who decides?", h: "What is wrong with DayTicket()?", 
      p: ["A museum has ticket machines. They sell day tickets, group tickets and season tickets. In the code `DayTicket(price=12)` stands in nine places: at the button, in the web shop, in the tests, in the import. When the evening ticket arrives, somebody has to find all nine and decide in each of them which class is meant. Creating an object looks harmless, but it ties the place to one certain class.",
          "The **creational patterns** take this decision out of these places. Five of them are in the book *Design Patterns* of 1994 by the so-called Gang of Four, and each answers one question: **which** class (factory method), **which ones together** (abstract factory), in **how many steps** (builder), **how many** objects (singleton), **like which** other one (prototype). In Python some shrink to a dict or a function. This lesson compares them; the module “Complete Design Patterns” has a lesson of its own for each."],
      c: ["key","Creating ties a place to a class. The patterns put this decision in one place."], on: ["fm"], o: {"mem":{"l":"Who decides?","c":["DayTicket(…) in nine places","a new kind of ticket","nine changes, or one"],"hl":[2]}},
      f: [["fm","mem","good","a new kind of ticket"]], note: "which? · which together? · in how many steps? · how many? · like which?", m: ["DayTicket(…) in nine places","a new kind of ticket","nine changes, or one"], hub: [["sys","creational-patterns"]] },
    { tag: "CONCEPT", n: "A dict", h: "How do I choose a class by its name?", 
      p: ["The machine knows a word, “day” or “group”, and needs an object. In many languages a chain of `if` follows. In Python a class is an object like any other, so you can put it in a dict: `KINDS = {\"day\": DayTicket, \"group\": GroupTicket}`, and then `KINDS[kind](**data)`. That is a complete factory. It is also a **list**: `sorted(KINDS)` gives the buttons of the machine, and the test goes through all kinds.",
          "Around it you put a small function, `make_ticket(kind, **data)`, for two reasons. An unknown name should give a helpful message, with the kinds that exist, in place of a bare `KeyError`. And the callers should not know the dict, so that you can do something else inside one day. The value may also be a function or a `partial`: `\"child\": partial(DayTicket, price=5)` is a kind of ticket without a class. Never take the name from outside with `globals()[name]`; that would let a stranger create anything."],
      c: ["key","Classes are values: a dict from name to class is a factory, and at the same time a list of all kinds."], on: ["fm"], o: {"mem":{"l":"A dict","c":["make_ticket(\"day\")","KINDS[\"day\"] is the class DayTicket","DayTicket(…)"],"hl":[2]}},
      f: [["fm","mem","good","KINDS[\"day\"] is the class DayTicket"]], note: "KINDS = {\"day\": DayTicket, \"group\": GroupTicket, \"child\": partial(DayTicket, price=5)}", m: ["make_ticket(\"day\")","KINDS[\"day\"] is the class DayTicket","DayTicket(…)"] },
    { tag: "CONCEPT", n: "Signing up", h: "How does a new kind get into the dict?", 
      p: ["So far you have to touch two places: the class and the dict. If the class **registers itself**, one is enough. `@kind(\"season\")` above the class is a decorator that enters it in the dict and returns it. Or the base class does it in `__init_subclass__(cls, kind)`, and you write `class SeasonTicket(Ticket, kind=\"season\")`. Plugins, commands of a program and event handlers mostly work in this way.",
          "The price is a trap that costs hours. Registering happens when the **module is imported**. If nobody imports `season.py`, there is no season ticket, and no error either: “unknown kind: season”. On your machine it works, since a test imports it. So import the folder deliberately at the start, for instance with `pkgutil.iter_modules`, or use entry points for plugins. And let the decorator complain if a name is entered twice; otherwise the later one quietly replaces the earlier."],
      c: ["key","Registering saves the second place, but only an imported module registers."], on: ["fm"], o: {"mem":{"l":"Signing up","c":["season.py is imported nowhere","its decorator never runs","unknown kind: season"],"hl":[2]}},
      f: [["fm","mem","good","its decorator never runs"]], note: "@kind(\"season\") · class SeasonTicket(Ticket): …", m: ["season.py is imported nowhere","its decorator never runs","unknown kind: season"] },
    { tag: "THEORY", n: "Factory method", h: "What does the classic pattern look like?", 
      p: ["In the book the decision is made by **inheritance**. A base class contains a finished process with a gap in it: `Machine.sell()` takes the money, calls `self.create_ticket()`, prints and counts. `create_ticket` is the *factory method*: the subclass `EveningMachine` overrides it and supplies another class. So the process is written once, and the kind of object is decided below. You can find it in many frameworks, as `get_serializer_class` in Django REST Framework or `makeLogRecord` in `logging`.",
          "What is the difference to the dict? The dict chooses by a **value** while the program runs. The factory method chooses by the **class of the machine**. If the class exists only for this one gap, it is too much: hand the gap over as an argument, `Machine(create_ticket=EveningTicket)`, since a class can be called like a function. Use the method if the subclass differs in other respects as well. In interviews they like to hear this distinction, because many call every function that creates something a “factory method”."],
      c: ["key","A finished process with a gap in which the object is created. The subclass fills it."], on: ["fm"], o: {"mem":{"l":"Factory method","c":["EveningMachine().sell()","sell is inherited, create_ticket is overridden","the same process, an EveningTicket"],"hl":[2]}},
      f: [["fm","mem","good","sell is inherited, create_ticket is overridden"]], note: "def sell(self): ticket = self.create_ticket(); self.print(ticket)", m: ["EveningMachine().sell()","sell is inherited, create_ticket is overridden","the same process, an EveningTicket"] },
    { tag: "CONCEPT", n: "More ways in", h: "What is from_qr() for?", 
      p: ["There is one `__init__`, but often several sources: a ticket is created at the machine, read from a QR code, or loaded from the database. A `@classmethod` gives each of them a name: `Ticket.from_qr(text)`, `Ticket.from_row(row)`. The standard library is full of them: `dict.fromkeys`, `datetime.fromisoformat`, `Path.home`. The name says what comes in, and the `__init__` remains simple and contains the checks which hold for all of them.",
          "It is important to call `cls(…)` and not `Ticket(…)`. Then `SeasonTicket.from_qr(…)` gives a season ticket, without a further line. This is a factory too, though a small one: it does not decide *which* class, it only knows *how* one is created from this source. Converting and checking belongs here, and network access preferably not. If the reading takes long, a function outside is more honest, and it can be `async`, which an `__init__` cannot be."],
      c: ["key","One name per source, all of them end in `cls(…)`."], on: ["fm"], o: {"mem":{"l":"More ways in","c":["SeasonTicket.from_qr(\"S;2027\")","cls is SeasonTicket","a season ticket, without code of its own"],"hl":[2]}},
      f: [["fm","mem","good","cls is SeasonTicket"]], note: "@classmethod · def from_qr(cls, text): kind, year = text.split(\";\"); return cls(int(year))", m: ["SeasonTicket.from_qr(\"S;2027\")","cls is SeasonTicket","a season ticket, without code of its own"] },
    { tag: "CONCEPT", n: "Families", h: "What has to fit together?", 
      p: ["A machine consists of several devices: screen, printer, card reader. In the museum these are real ones, on your desk they are simulated ones. They must not be **mixed**: a real card reader with a simulated printer takes money and delivers nothing. An *abstract factory* is one object for a whole family, with one method per device: `devices.printer()`, `devices.reader()`. You choose the family once at the start, and mixing is no longer possible.",
          "In Python it can be a class with these methods, a module with functions of the same name, or a dataclass with three fields that are already filled. Describe the interface with a `Protocol`. Typical families are cloud providers (storage and queue), database dialects, light and dark themes, and “all fakes” for the tests. If there is only **one** product per family, you do not need it: that is an ordinary factory. And a new *product* is expensive, for every family has to be extended."],
      c: ["key","One object creates all the parts that have to match. Chosen once, at the start."], on: ["af"], o: {"mem":{"l":"Families","c":["devices = Simulated()","printer() and reader() both come from it","no mix of real and simulated"],"hl":[2]}},
      f: [["af","mem","good","printer() and reader() both come from it"]], note: "class Devices(Protocol): · def printer(self) -> Printer: ... · def reader(self) -> Reader: ...", m: ["devices = Simulated()","printer() and reader() both come from it","no mix of real and simulated"] },
    { tag: "CONCEPT", n: "In steps", h: "Keyword arguments or a builder?", 
      p: ["For a guided tour there are many details: language, number of people, time, audio guides, notes. In Java this is the classic case for a *builder*, because there are no named arguments. In Python you write `Tour(language=\"fr\", people=12, audio=True)`, and the defaults stand in the signature. That replaces most builders, and a dataclass with `kw_only=True` adds the checks. A builder with `set_language()` is only a longer way to write the same.",
          "It is worth it when the object really comes into being **bit by bit**: the steps lie in different places of the program, some depend on conditions, and the order matters or may be repeated, as with an SQL query or a prompt for a language model. Each method returns `self`, so that one can chain them, and `build()` checks the whole and returns a finished, fixed object. It is exactly this border that is valuable: before `build()` it may be incomplete, after it never."],
      c: ["key","All known at once: named arguments. Collected bit by bit: a builder with a check in `build()`."], on: ["builder"], o: {"mem":{"l":"In steps","c":["TourPlan().stop(\"Egypt\").stop(\"Rome\").build()","the steps collect, build checks","a finished tour or a ValueError"],"hl":[2]}},
      f: [["builder","mem","good","the steps collect, build checks"]], note: "def stop(self, room): self._stops.append(room); return self", m: ["TourPlan().stop(\"Egypt\").stop(\"Rome\").build()","the steps collect, build checks","a finished tour or a ValueError"] },
    { tag: "CONCEPT", n: "Only one", h: "How do I make sure that there is only one?", 
      p: ["Tickets need consecutive numbers, so there should be just one counter. The *singleton* pattern ensures that a class has one object only, and that everybody gets at it. In Python a **module** does that by itself. `numbers = Counter()` in `numbers.py` is executed on the first import, and after that every import gets the same module from `sys.modules`. No trick with `__new__`, no metaclass, and everybody understands it.",
          "If it should be created only when needed, take a function with a cache: `@functools.cache def get_settings(): return Settings()`. The first call creates, all the others get the same object. Tests can clear it with `get_settings.cache_clear()`, and in FastAPI such a function can be handed to `Depends` and replaced. But first ask whether the **class** has to guarantee it. Mostly it is enough to create one object in `main()` and to hand it in; then it is one because you create one."],
      c: ["key","A module variable, or a function with `@cache`. Better still: create one and hand it in."], on: ["single"], o: {"mem":{"l":"Only one","c":["from numbers import counter, in five files","the module is executed once","always the same object"],"hl":[2]}},
      f: [["single","mem","good","the module is executed once"]], note: "@cache · def get_settings(): return Settings()", m: ["from numbers import counter, in five files","the module is executed once","always the same object"] },
    { tag: "PROBLEM", n: "Traps of the one", h: "Why do two tickets have the same number?", 
      p: ["The popular version overrides `__new__` and returns the stored object. Yet Python calls `__init__` **every time** after it: `Counter(start=1)` a second time sets the counter back to 1, and the numbers repeat. Besides, all tests share the object, so that a test may pass or fail depending on what ran before it. And the signature of a function no longer shows that it uses a counter; that is a global variable with a nicer name.",
          "The second trap is bigger: “only one” means **one per process**. A web server with four worker processes has four counters, each of which begins at 1, and two visitors get ticket number 17. The same goes for a cache, a rate limit or a lock kept in an object. What has to be unique for the whole system belongs where everybody can see it: a sequence in the database, a counter in Redis, a UUID. No pattern in your code can do this for you."],
      c: ["warn","One per process, not one per system. And `__init__` runs again at every call."], bad: ["single"], o: {"mem":{"l":"Traps of the one","c":["four worker processes, one “singleton” each","each counts 1, 2, 3 …","two tickets with number 17"],"hl":[2]}},
      f: [["single","mem","bad","each counts 1, 2, 3 …"]], note: "unique for all → sequence in the database, or uuid", m: ["four worker processes, one “singleton” each","each counts 1, 2, 3 …","two tickets with number 17"] },
    { tag: "CONCEPT", n: "Only when needed", h: "What does creating late bring?", 
      p: ["The card reader takes three seconds to connect. If it is created when the module is imported, every test and every `--help` waits for it, and without a device the import fails. *Lazy* creation waits for the first use: `cached_property` in an object, `@cache` on a function, or `if self._reader is None:`. Since 3.15 the language itself can postpone imports with `lazy import`, which shortens the start of large programs in the same way.",
          "The price: the error and the waiting time move to the first user. A wrong password shows up when the first visitor pays, and not at the start. So servers often do the opposite on purpose and create everything at the start, to fail **early**. And mind threads: neither `@cache` nor `cached_property` guarantees that the function runs just once, if two threads come at the same time at the beginning. For something that may exist only once take a lock, or create it before the threads start."],
      c: ["key","Late saves starting time, early shows errors. In servers mostly early, in tools mostly late."], on: ["single"], o: {"mem":{"l":"Only when needed","c":["reader created at import","no device on the developer’s desk","even --help fails"],"hl":[2]}},
      f: [["single","mem","good","no device on the developer’s desk"]], note: "@cached_property · def reader(self): return CardReader.connect()", m: ["reader created at import","no device on the developer’s desk","even --help fails"] },
    { tag: "CONCEPT", n: "Like that one", h: "When do I copy instead of creating?", 
      p: ["For each exhibition there is a ticket with logo, colours, conditions and opening times; only the date and the name differ. So you keep a finished template and make a changed copy of it: the *prototype* pattern. With a frozen dataclass it is one line, `replace(TEMPLATE, date=today)`, and since 3.13 `copy.replace` works for other types too. A template that nobody can change may be shared without any worry.",
          "If the template can be changed, the old question of copying comes up: `copy.copy` takes over the **same** inner lists, and an additional remark on one ticket appears on all. `deepcopy` copies everything, including things you would rather share, such as a connection, where it fails with a `TypeError`. That is why a frozen template is so pleasant. You also meet the pattern elsewhere, without its name: a base configuration with changes per environment, or test data made from one good example with one wrong field."],
      c: ["key","A frozen template and `replace` with the differences. With changeable templates mind the lists."], on: ["proto"], o: {"mem":{"l":"Like that one","c":["copy.copy(template).notes.append(\"x\")","the inner list is the same one","the remark is on every ticket"],"hl":[2]}},
      f: [["proto","mem","good","the inner list is the same one"]], note: "ticket = replace(TEMPLATE, date=today, name=\"Eva\")", m: ["copy.copy(template).notes.append(\"x\")","the inner list is the same one","the remark is on every ticket"] },
    { tag: "CONCEPT", n: "Borrowed", h: "Why not create a new one each time?", 
      p: ["A connection to the database costs several round trips through the network before the first question can be asked. A *pool* keeps a few of them ready: you borrow one, use it, and give it back. SQLAlchemy, `httpx.Client` and the executors for threads do so. The pool limits at the same time, for with ten connections the eleventh request has to wait. That protects the database, and it is often the more important effect.",
          "Three things are needed to make it work. Giving back must be safe even with an error, so `with pool.borrow() as c:`. What is given back must be **clean**: no open transaction, no changed setting, or the next borrower inherits it. And dead ones have to be sorted out, since the other side closes connections that are idle. Do not build it yourself for connections, take the one of your library. For ordinary small objects a pool does not pay; Python creates them in well under a microsecond."],
      c: ["key","For things expensive to create. Return with `with`, return clean, and set a limit."], on: ["single"], o: {"mem":{"l":"Borrowed","c":["10 connections, 11 requests","the eleventh waits, or gets a timeout","the database is not overrun"],"hl":[2]}},
      f: [["single","mem","good","the eleventh waits, or gets a timeout"]], note: "with pool.borrow() as conn: …        # given back even if an error occurs", m: ["10 connections, 11 requests","the eleventh waits, or gets a timeout","the database is not overrun"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "And when none at all?", 
      p: ["Begin with a plain call: `DayTicket(12)` is the clearest thing there is. The patterns come when a question arises that it does not answer. The kind comes as a text: a dict. Others want to add kinds: registration. Several parts have to match: a family. It arises in steps: a builder. It differs only slightly from a template: `replace`. Expensive and needed often: a pool, or one object that you hand in.",
          "The mark of too much is a factory with one single product, or a class `TicketFactoryBuilder`. In 1996 Peter Norvig showed that most of the 23 patterns become simpler or disappear in languages in which classes and functions are values. So in an interview say both: what the pattern is for and how it looks in the book, and then what you would write in Python. Whoever only knows the class diagram builds Java in Python, and who only knows the dict cannot read the frameworks."],
      c: ["key","First a plain call. Then the smallest pattern that answers the question which has come up."], on: ["fm"], o: {"mem":{"l":"Which one?","c":["TicketFactory with one create() for one class","no decision is made there","delete it, call the class"],"hl":[2]}},
      f: [["fm","mem","good","no decision is made there"]], note: "a factory with one product is a detour", m: ["TicketFactory with one create() for one class","no decision is made there","delete it, call the class"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Creating ties a place to a class, and the creational patterns move this decision to one spot. In Python the factory is a dict of classes, which can also fill itself as long as the modules are imported. The factory method is a gap in a process, the abstract factory keeps a family together. The builder is for things that come into being bit by bit; for all the rest there are named arguments.",
          "The museum now gets a new kind of ticket by one class with one line above it, and on the desk the machine runs with simulated devices. The numbers come from the database, because “only one” in the program would hold for one process only. Remember the five questions: which, which together, in how many steps, how many, like which. They help you more than the names do. Next come the patterns that put finished objects together."],
      c: ["key","Which, which together, in how many steps, how many, like which: five questions, five patterns."], on: ["fm"], o: {"mem":{"l":"Recap","c":["make_ticket(\"evening\")","the new class registered itself","no other place was touched"],"hl":[2]}},
      f: [["fm","mem","good","the new class registered itself"]], note: "dict · gap · family · build() · replace()", m: ["make_ticket(\"evening\")","the new class registered itself","no other place was touched"],
      table: [["Pattern","In Python","Mind"],["Factory","dict from name to class","message for unknown names"],["Factory method","gap in the base class","often an argument is enough"],["Abstract factory","one object per family","a new product is expensive"],["Builder","named arguments, else build()","check in build()"],["Singleton","module, @cache, hand in","one per process"],["Prototype","replace(template, …)","shared lists"],["Pool","of the library","return clean"]] },
  ],
  code: { title: 'PYTHON', name: "tickets.py", src: `from functools import partial

KINDS = {}
def kind(name):
    def enter(cls):
        if name in KINDS: raise ValueError(f"{name!r} is taken by {KINDS[name].__name__}")
        KINDS[name] = cls
        return cls
    return enter
def make_ticket(name, **data):
    try: make = KINDS[name]
    except KeyError: raise ValueError(f"unknown kind {name!r}, there are: {', '.join(sorted(KINDS))}") from None
    return make(**data)

class Ticket:
    price = 12
    def __init__(self, people=1): self.people = people
    def __repr__(self): return f"{type(self).__name__}({self.people}) {self.total()} euros"
    def total(self): return self.price * self.people
    @classmethod
    def from_qr(cls, text): return cls(int(text.split(";")[1]))
@kind("day")
class DayTicket(Ticket): pass
@kind("group")
class GroupTicket(Ticket):
    def total(self): return round(super().total() * (0.8 if self.people >= 10 else 1))
KINDS["pair"] = partial(DayTicket, people=2)            # a kind without a class

for name in sorted(KINDS): print(f"{name:6}", make_ticket(name))
print(make_ticket("group", people=10), "|", GroupTicket.from_qr("G;20"))
for bad in (lambda: make_ticket("season")), (lambda: kind("day")(Ticket)):
    try: bad()
    except ValueError as e: print("ValueError:", e)

class Machine:                                          # the classic factory method
    sold = 0
    def create_ticket(self): return DayTicket()
    def sell(self): self.sold += 1; return f"no. {self.sold}: {self.create_ticket()}"
class EveningTicket(Ticket): price = 6
class EveningMachine(Machine):
    def create_ticket(self): return EveningTicket()
print(Machine().sell(), "|", EveningMachine().sell())`, out: `day    DayTicket(1) 12 euros
group  GroupTicket(1) 12 euros
pair   DayTicket(2) 24 euros
GroupTicket(10) 96 euros | GroupTicket(20) 192 euros
ValueError: unknown kind 'season', there are: day, group, pair
ValueError: 'day' is taken by DayTicket
no. 1: DayTicket(1) 12 euros | no. 1: EveningTicket(1) 6 euros
` },
  codes: [{ title: 'PYTHON', name: "once.py", src: `from functools import cache

class Counter:                                          # the popular version
    _one = None
    def __new__(cls, *args):
        if cls._one is None: cls._one = super().__new__(cls)
        return cls._one
    def __init__(self, start=1): self.next = start
    def draw(self): self.next += 1; return self.next - 1
a = Counter(); print("numbers:", a.draw(), a.draw(), a.draw())
b = Counter(); print("the same object:", a is b, "| and yet again:", a.draw())

class Settings:
    created = 0
    def __init__(self): Settings.created += 1; self.language = "en"
@cache
def get_settings(): return Settings()
print("cache:", get_settings() is get_settings(), Settings.created)
get_settings().language = "fr"                          # one test changes it …
print("the next test sees:", get_settings().language)
get_settings.cache_clear(); print("after cache_clear:", get_settings().language, Settings.created)

workers = [iter(range(1, 100)) for _ in range(4)]       # four processes, each with its own counter
requests = [next(workers[i % 4]) for i in range(8)]
print("ticket numbers of 8 visitors:", requests, "| different ones:", len(set(requests)))`, out: `numbers: 1 2 3
the same object: True | and yet again: 1
cache: True 1
the next test sees: fr
after cache_clear: en 2
ticket numbers of 8 visitors: [1, 1, 1, 1, 2, 2, 2, 2] | different ones: 2
` }, { title: 'PYTHON', name: "build.py", src: `import copy
from contextlib import contextmanager
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Tour: stops: tuple; language: str; people: int
class TourPlan:
    def __init__(self, language="en"): self.language, self._stops, self._people = language, [], 1
    def stop(self, room): self._stops.append(room); return self
    def people(self, n): self._people = n; return self
    def build(self):
        if not self._stops: raise ValueError("a tour needs at least one stop")
        return Tour(tuple(self._stops), self.language, self._people)
plan = TourPlan("fr").stop("Egypt")
if True: plan.stop("Rome").people(12)                   # somewhere else, on a condition
print(plan.build())
try: TourPlan().build()
except ValueError as e: print("ValueError:", e)

class Real:
    def printer(self): return "real printer"
    def reader(self): return "real reader"
class Simulated:
    def printer(self): return "simulated printer"
    def reader(self): return "simulated reader"
devices = {"museum": Real, "desk": Simulated}["desk"]()
print(devices.printer(), "+", devices.reader())

TEMPLATE = Tour(("Egypt", "Rome"), "en", 1)
print(replace(TEMPLATE, language="de"), "| template unchanged:", TEMPLATE.language)
class Note:
    def __init__(self, lines): self.lines = lines
note = Note(["bring your ticket"])
flat, deep = copy.copy(note), copy.deepcopy(note)
flat.lines.append("no flash"); print("template:", note.lines, "| deep copy:", deep.lines)

class Pool:
    def __init__(self, make, size): self.free = [make(i) for i in range(size)]
    @contextmanager
    def borrow(self):
        if not self.free: raise TimeoutError("all in use")
        thing = self.free.pop()
        try: yield thing
        finally: self.free.append(thing)                # also after an error
pool = Pool(lambda i: f"conn{i}", 1)
try:
    with pool.borrow() as c: raise RuntimeError("query failed")
except RuntimeError as e: print(e, "| back in the pool:", pool.free)
with pool.borrow():
    try:
        with pool.borrow(): pass
    except TimeoutError as e: print("second one:", e)`, out: `Tour(stops=('Egypt', 'Rome'), language='fr', people=12)
ValueError: a tour needs at least one stop
simulated printer + simulated reader
Tour(stops=('Egypt', 'Rome'), language='de', people=1) | template unchanged: en
template: ['bring your ticket', 'no flash'] | deep copy: ['bring your ticket']
query failed | back in the pool: ['conn0']
second one: all in use
` }],
  quiz: [["A singleton with __new__ is called a second time: Counter(). What happens?",["Nothing, the same object","__init__ runs again and resets it","A second object"],1,"__new__ returns the stored object, and Python then calls __init__ on it each time."],["season.py registers a ticket with @kind, but no one imports it. What does make_ticket('season') do?",["Finds it","Reports an unknown kind","Imports it"],1,"Registering happens only when the module is executed."],["When does a builder pay in Python?",["With more than three arguments","When the object is collected bit by bit in several places","Always instead of __init__"],1,"If everything is known at once, named arguments are enough."]],
  cheat: ["Which class? A dict from name to class. Message for unknown names; refuse double entries.","Registering itself: decorator or `__init_subclass__`. Only an **imported** module registers.","Factory method: a gap in a finished process, filled by the subclass. Often an argument will do.","Abstract factory: one object creates a matching family, chosen at the start.","Builder: only if collected bit by bit; `build()` checks. Otherwise named arguments.","One for all: module variable, `@cache`, or better hand it in. One **per process**.","Prototype: `replace(TEMPLATE, …)`, frozen. Mind shared lists with `copy.copy`.","Pool: expensive things only, `with`, return them clean, limit the number."],
}),
/* == end creational-patterns == */
};
