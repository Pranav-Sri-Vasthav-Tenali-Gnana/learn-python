import { lesson } from '../mk.js';
export default {
/* == build-plugin-system == */
'build-plugin-system': lesson({
  learn: ['Design an event-driven plugin architecture with clear contracts', 'Define plugin interfaces with Protocol and typed events', 'Register plugins via decorators, __init_subclass__ and entry points', 'Dispatch events with priorities, filtering and error isolation', 'Support sync and async handlers, and plugin lifecycle hooks', 'Test plugins in isolation and reason about versioning and security'],
  met: ['Plugins', 'Events', 'Isolation'],
  boxes: [['host', 'Host app', 'server', 'publishes events'], ['bus', 'Event bus', 'route', 'typed dispatch'], ['reg', 'Registry', 'folder', 'discovered plugins'], ['plug', 'Plugins', 'grid', 'handlers'], ['ep', 'Entry points', 'globe', 'installed packages']],
  extra: { parts: { k: 'chips', x: 500, y: 330, w: 860, l: 'BUILDING BLOCKS FROM EARLIER MODULES', c: ['Protocol (07)', 'decorators (03)', '__init_subclass__ (09)', 'entry points (13)', 'generics/ParamSpec (12)', 'TaskGroup (10)', 'observer/registry patterns (08)'] } },
  steps: [
    { tag: 'SETUP', n: 'The brief', h: 'The brief: extensible without editing the core',
      p: ['"Design a system where third parties can add behaviour (exporters, notifications, validators) without modifying the core application." This is how pytest, Sphinx, Flask extensions, Airflow providers and editor extensions work. The core **publishes events** ("order placed", "file saved") and **exposes extension points**; plugins **register handlers** and are discovered at start-up. The core never imports a specific plugin.',
        'Requirements to clarify: how are plugins discovered (same repo, installed packages, a folder), are handlers synchronous or async, does order matter, can a handler veto or modify an event, what happens when a plugin raises, can plugins be enabled per tenant, and how are versions of the plugin API managed. This capstone uses everything from the course: protocols, decorators, class hooks, entry points, typing and async.'],
      c: ['key', 'Core publishes events and defines contracts; plugins register handlers; discovery wires them; the core never imports a specific plugin.'], on: ['host', 'bus', 'plug'], o: { parts: { hl: [0, 1, 2, 3, 4, 5, 6] } }, note: 'core → bus.publish(OrderPlaced(...)) → [email plugin, analytics plugin, fraud plugin]', m: ['0', '—', '—'] },
    { tag: 'CONCEPT', n: 'Contracts', h: 'Contracts: typed events and a plugin Protocol',
      p: ['Events are **immutable data**: `@dataclass(frozen=True, slots=True) class OrderPlaced(Event): order_id: int; total: Decimal`. Freezing prevents one handler from mutating what the next handler sees (if modification is a feature, make it explicit: handlers return a new event, as in a pipeline). The plugin contract is a `Protocol`: `class Plugin(Protocol): name: str; api_version: int; def setup(self, ctx: Context) -> None: ...; def teardown(self) -> None: ...`.',
        'A Protocol (structural typing) means plugin authors do not have to inherit from your classes, only match the shape; `@runtime_checkable` allows an `isinstance` check at load time to fail fast with a clear error. Version the contract explicitly (`api_version = 2`) so the host can refuse or adapt incompatible plugins rather than crashing on a missing method.'],
      c: ['key', 'Frozen dataclass events + a runtime-checkable Protocol + an explicit api_version = a stable, checkable contract.'], on: ['bus', 'plug'], note: '@runtime_checkable\nclass Plugin(Protocol):\n    name: str\n    api_version: int\n    def setup(self, ctx: "Context") -> None: ...', m: ['0', 'typed', 'contract'] },
    { tag: 'CONCEPT', n: 'Registration', h: 'Registration: decorators that subscribe handlers',
      p: ['Inside a plugin, handlers subscribe with a decorator: `@bus.on(OrderPlaced, priority=10) def send_receipt(e: OrderPlaced) -> None: ...`. The decorator records `(event_type, priority, handler)` and **returns the function unchanged** (registration decorator, module “Decorators Inside Out”), so handlers stay plain, testable functions. Typed with generics: `def on[E: Event](self, kind: type[E], priority: int = 0) -> Callable[[Handler[E]], Handler[E]]` so the checker verifies the handler accepts that event type.',
        'Alternatively plugins subclass a base that registers them via `__init_subclass__` (with class keywords for metadata: `class Csv(Exporter, format="csv")`), which suits "one class per plugin" designs. Both are explicit at the definition site, which beats magic name conventions.'],
      c: ['tip', 'Registration decorators return the original function; generics tie each handler to its event type.'], on: ['bus', 'reg'], f: [['plug', 'bus', 'good', '@on']], note: '@bus.on(OrderPlaced, priority=10)\ndef send_receipt(e: OrderPlaced) -> None: ...', m: ['N', 'subscribed', '—'] },
    { tag: 'CONCEPT', n: 'Discovery', h: 'Discovery: entry points and explicit lists',
      p: ['Installed plugins advertise themselves with an entry point group in their `pyproject.toml`: `[project.entry-points."shop.plugins"] email = "shop_email:EmailPlugin"`. At start-up the host runs `for ep in importlib.metadata.entry_points(group="shop.plugins"): cls = ep.load()`, checks the Protocol and `api_version`, instantiates and calls `setup(ctx)`. For plugins inside the same repository, an explicit list in configuration (`PLUGINS = ["shop.plugins.analytics"]` imported with `importlib.import_module`) is clearer than scanning folders.',
        'Make discovery **deterministic and observable**: sort plugins by name or configured order, log what was loaded with versions, allow disabling by configuration (`disabled = ["fraud"]`), and fail fast (or quarantine the plugin) if one cannot load, with a clear message naming the plugin and the error.'],
      c: ['key', 'Entry points for installed plugins, explicit config lists for in-repo ones; deterministic order, logged, configurable, fail-fast.'], on: ['ep', 'reg'], f: [['ep', 'reg', 'good', 'load()']], note: 'for ep in sorted(entry_points(group="shop.plugins"), key=lambda e: e.name):\n    plugin = ep.load()()\n    if not isinstance(plugin, Plugin): raise TypeError(ep.name)', m: ['N loaded', '—', 'checked'] },
    { tag: 'CONCEPT', n: 'Dispatch', h: 'Dispatch: priorities, inheritance and filters',
      p: ['`publish(event)` finds handlers for the event’s class **and its base classes** (walk `type(event).__mro__`), so a handler on `Event` sees everything (logging, auditing) and a handler on `OrderPlaced` sees only orders. Sort by priority (higher first) with a stable tie-break by registration order. Optional filters (`@bus.on(OrderPlaced, when=lambda e: e.total > 10_000)`) keep handlers focused.',
        'Decide the semantics deliberately: **fire-and-forget** notifications (all handlers run, return values ignored), a **pipeline** (each handler transforms the event, order matters), or a **veto** chain (`BeforeDelete` handlers can cancel, chain of responsibility from module “Design Patterns in Python”). Many systems have both kinds of extension points, named clearly (`before_save` can veto, `after_save` cannot).'],
      c: ['tip', 'Walk the MRO for inheritance-aware dispatch; sort by priority with stable ties; name before_/after_ hooks by their semantics.'], on: ['bus', 'plug'], f: [['host', 'bus', 'good', 'publish'], ['bus', 'plug', 'good', 'dispatch']], note: 'for cls in type(event).__mro__:\n    handlers.extend(self._subs.get(cls, []))\nhandlers.sort(key=lambda h: -h.priority)', m: ['N', 'dispatched', '—'] },
    { tag: 'PROBLEM', n: 'Failures', h: 'Problem: one bad plugin must not break the host',
      p: ['If handlers run in a loop and one raises, naive code stops dispatch: later plugins never run, and the core operation (placing an order) fails because an analytics plugin had a bug. Similarly, a slow plugin blocks everything, and a plugin that mutates shared state can corrupt the host. Plugins are code you do not control, so the host must **isolate** them.',
        'Isolation policy: catch exceptions **per handler**, log them with the plugin name and event, count failures in metrics, continue with the next handler, and optionally **circuit-break** a plugin after repeated failures (disable it until restart). Aggregate failures into an `ExceptionGroup` if the caller needs to know. Apply timeouts to handlers (easier with async), and never let a plugin swallow `KeyboardInterrupt`/`CancelledError` (catch `Exception`, not `BaseException`).'],
      c: ['warn', 'Catch per handler, log with plugin name, continue, circuit-break repeat offenders, time-limit handlers; never catch BaseException.'], bad: ['plug'], f: [['plug', 'bus', 'bad', 'raises']], note: 'for h in handlers:\n    try: h(event)\n    except Exception: log.exception("plugin %s failed on %s", h.plugin, type(event).__name__)', m: ['N', 'dispatched', 'isolated'] },
    { tag: 'SOLUTION', n: 'Async handlers', h: 'Supporting async handlers',
      p: ['Detect coroutine functions at registration (`inspect.iscoroutinefunction(fn)`) and provide `async def publish_async(event)`: sync handlers are called directly (or offloaded with `asyncio.to_thread` if they may block), async handlers are run **concurrently** in a `TaskGroup`, each wrapped in `asyncio.timeout(handler_timeout)` and its own try/except so one failure does not cancel the others (a TaskGroup cancels siblings on error, so catch inside each task).',
        'Keep one public API per mode: a sync host calls `publish`, an async host calls `publish_async`; mixing them (`asyncio.run` inside a sync publish) creates nested-loop problems. Document whether handlers may run concurrently, since plugins sharing state then need locks.'],
      c: ['tip', 'Async dispatch: TaskGroup + per-handler timeout + per-handler try/except so failures do not cancel siblings.'], on: ['bus', 'plug'], note: 'async with asyncio.TaskGroup() as tg:\n    for h in handlers: tg.create_task(self._safe(h, event))   # _safe catches + times out', m: ['N', 'concurrent', 'isolated'] },
    { tag: 'CONCEPT', n: 'Lifecycle & context', h: 'Lifecycle, context and dependency injection',
      p: ['Plugins need resources from the host (config, a logger, an HTTP client, a database) but must not reach into globals. Pass a **Context** object to `setup(ctx)` exposing a deliberately small API (`ctx.config_for(plugin_name)`, `ctx.logger`, `ctx.bus`, `ctx.http`): the host controls what plugins can touch, and tests pass a fake context. Lifecycle hooks: `setup` at load, `teardown` at shutdown (close connections), maybe `on_config_change`.',
        'Load order and dependencies between plugins ("analytics requires storage") can be declared (`requires = ["storage"]`) and resolved with a topological sort, failing clearly on cycles. Teardown runs in **reverse** order of setup, like `ExitStack` (module “Context Managers & Exceptions”), which is a neat way to implement it: `stack.callback(plugin.teardown)` after each successful setup.'],
      c: ['key', 'Small Context API injected into setup(); teardown in reverse order via ExitStack; declare and topologically sort plugin dependencies.'], on: ['host', 'reg', 'plug'], note: 'with ExitStack() as stack:\n    for p in ordered(plugins):\n        p.setup(ctx); stack.callback(p.teardown)\n    run_app()', m: ['N', 'managed', 'contained'] },
    { tag: 'CASE', n: 'Testing & security', h: 'Case: testing plugins and trusting them',
      p: ['Test plugins in isolation: construct the plugin, call `setup(FakeContext())`, publish events to a **fresh bus** and assert outcomes (an email recorded by a fake mailer). Test the host with fake plugins: one that raises, one that is slow, one with the wrong `api_version`, one that registers for a base event. A **contract test suite** that every plugin must pass (shipped by the host as a pytest plugin) keeps third parties honest.',
        'Security: a plugin is arbitrary code running with the host’s permissions. Only load plugins from trusted sources (pinned dependencies, allow-lists of entry point names), never from user uploads; if untrusted extensions are a requirement, run them out of process (subprocess with limited permissions, WebAssembly, or a separate service called over an API) rather than trying to sandbox Python in-process (module “Metaprogramming”).'],
      c: ['warn', 'In-process plugins are fully trusted code. Untrusted extensions belong out of process. Ship a contract test suite.'], on: ['plug', 'host'], note: 'def test_email_plugin():\n    ctx = FakeContext(); p = EmailPlugin(); p.setup(ctx)\n    ctx.bus.publish(OrderPlaced(1, Decimal(10)))\n    assert ctx.mailer.sent', m: ['N', 'tested', 'trusted only'] },
    { tag: 'TRADE-OFF', n: 'Design choices', h: 'Trade-off: how much plugin machinery to build',
      p: ['A plugin system is a **public API**: once third parties depend on event names and fields, changing them is a breaking change requiring deprecation cycles. Start with few, well-named extension points and immutable events; add more when real needs appear. In-repo extensibility (strategy objects, a registry dict) is often enough; full entry-point discovery is worth it only when others really ship plugins separately.',
        'Alternatives to compare in an interview: **pluggy** (pytest’s plugin manager: hook specifications, implementations, call ordering with `tryfirst`/`trylast`, hookwrappers), **blinker** signals (Flask), simple **Observer** objects, or message brokers (Kafka, RabbitMQ) when extensions run as separate services. Choosing the lightest tool that meets the requirement is the senior move.'],
      c: ['key', 'Plugin APIs are public APIs: few stable extension points, versioned. Consider pluggy/blinker before building your own.'], on: ['bus', 'reg', 'ep'], note: 'registry dict < observer < event bus + entry points < pluggy < message broker', m: ['N', 'stable API', 'chosen'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: event-driven plugin system',
      table: [['Concern', 'Design'], ['Contract', 'frozen dataclass events, runtime-checkable Protocol, api_version'], ['Registration', '@bus.on(Event, priority) returning the function'], ['Discovery', 'entry points / config list, sorted, logged'], ['Dispatch', 'MRO-aware, priorities, filters, veto vs notify'], ['Isolation', 'per-handler try/except, timeouts, circuit breaker'], ['Async', 'TaskGroup with per-handler safety'], ['Lifecycle', 'Context injection, ExitStack teardown, dependency order']],
      c: ['tip', 'Course complete: try the Test Yourself tab for every lesson.'], on: ['host', 'bus', 'reg', 'plug', 'ep'], o: { parts: { hl: [0, 1, 2, 3, 4, 5, 6] } }, note: 'Everything in the course, working together.', m: ['N', 'typed', 'isolated'] },
  ],
  code: { title: 'PYTHON', src: `import inspect, logging, importlib.metadata as md
from contextlib import ExitStack
from dataclasses import dataclass
from typing import Callable, Protocol, runtime_checkable

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger("host")

@dataclass(frozen=True)
class Event: pass
@dataclass(frozen=True)
class OrderPlaced(Event):
    order_id: int
    total: float

class Bus:
    def __init__(self):
        self._subs = {}
        self.failures = {}
    def on(self, kind, priority=0, plugin="core"):
        def deco(fn):
            fn.priority, fn.plugin = priority, plugin
            self._subs.setdefault(kind, []).append(fn)
            return fn                                   # registration decorator
        return deco
    def publish(self, event):
        handlers = []
        for cls in type(event).__mro__:                 # inheritance-aware
            handlers += self._subs.get(cls, [])
        handlers.sort(key=lambda h: -h.priority)
        for h in handlers:
            if self.failures.get(h.plugin, 0) >= 3:
                continue                                # circuit open
            try:
                h(event)
            except Exception as e:
                self.failures[h.plugin] = self.failures.get(h.plugin, 0) + 1
                log.warning("plugin %s failed: %r", h.plugin, e)

@runtime_checkable
class Plugin(Protocol):
    name: str
    api_version: int
    def setup(self, bus: Bus) -> None: ...
    def teardown(self) -> None: ...

class EmailPlugin:
    name, api_version = "email", 1
    def __init__(self): self.sent = []
    def setup(self, bus):
        @bus.on(OrderPlaced, priority=10, plugin=self.name)
        def receipt(e): self.sent.append("receipt #%d" % e.order_id)
    def teardown(self): log.info("email: teardown")

class AuditPlugin:
    name, api_version = "audit", 1
    def setup(self, bus):
        bus.on(Event, priority=99, plugin=self.name)(lambda e: log.info("audit: %s", type(e).__name__))
    def teardown(self): log.info("audit: teardown")

class FlakyPlugin:
    name, api_version = "flaky", 1
    def setup(self, bus):
        bus.on(OrderPlaced, plugin=self.name)(lambda e: 1 / 0)
    def teardown(self): pass

class OldPlugin:
    name, api_version = "old", 0
    def setup(self, bus): pass
    def teardown(self): pass

bus, loaded = Bus(), []
with ExitStack() as stack:
    for p in [AuditPlugin(), EmailPlugin(), FlakyPlugin(), OldPlugin()]:
        if not isinstance(p, Plugin) or p.api_version != 1:
            log.error("refusing plugin %s (api %s)", p.name, p.api_version)
            continue
        p.setup(bus)
        stack.callback(p.teardown)                      # reverse-order teardown
        loaded.append(p)
    for oid in range(1, 5):
        bus.publish(OrderPlaced(oid, 99.0))
    print("loaded:", [p.name for p in loaded])
    print("email sent:", loaded[1].sent)
    print("failures:", bus.failures, "(flaky disabled after 3)")
print("entry point groups available:", len(md.entry_points().groups) >= 0)` },
  quiz: [
    ['Why make events frozen dataclasses?', ['Speed only', 'So one handler cannot mutate what the next sees', 'Pickling'], 1, 'Make modification explicit if needed.'],
    ['A plugin handler raises. The host should…', ['Stop dispatching and fail the operation', 'Log with the plugin name, continue, maybe circuit-break', 'Retry forever'], 1, 'Isolate third-party code.'],
    ['Standard way for installed packages to register plugins?', ['Monkeypatching the host', 'Entry points in pyproject.toml', 'Environment variables'], 1, 'Discovered via importlib.metadata.entry_points.'],
  ] }),
/* == end build-plugin-system == */
/* == tricky-outputs == */
'tricky-outputs': lesson({
  min: 36,
  learn: ["Predict outputs involving mutable defaults, late binding and aliasing","Explain identity vs equality surprises (is, interning, NaN)","Reason about scope: UnboundLocalError, class scope and comprehensions","Predict finally/return, generator and exception-chaining behaviour","Explain operator surprises: chained comparisons, +=, *, and/or","Explain each answer with the underlying rule, not memorisation"],
  met: ["Input", "Operation", "Result"],
  boxes: [["q","Snippet","code","predict the output"],["guess","First guess","brain","intuition"],["rule","Underlying rule","key","data model"],["out","Actual output","check","run it"],["why","Explanation","doc","interview answer"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Method", h: "How do you answer “What does this print?”", 
      p: ["Trick questions are not about memorising trivia; each one tests a **rule** of the data model you have already studied. The method: (1) read slowly and spot the suspicious construct (a default argument, a lambda in a loop, `is`, a `finally`); (2) recall the rule that governs it; (3) evaluate step by step, tracking names and objects like the Visualizer does; (4) state the output and **explain the rule**. Interviewers care more about step 4 than the answer itself.",
          "Here come twenty-two classics, two in each step. Do not read on at once: cover the answer, write down your guess, and only then look. If you were wrong, do not ask “what comes out?” but “which rule did I not know?”, for the rule helps you with a hundred other pieces of code. The program `main.py` prints them all with a number, so that you can check each one and change it."],
      c: ["key","Find the suspicious place, name the rule, go through it step by step, explain. The rule counts for more than the answer."], on: ["q"], o: {"mem":{"l":"Method","c":["def f(x, acc=[])","suspicious: a list as default","rule: defaults are made once"],"hl":[2]}},
      f: [["q","mem","good","suspicious: a list as default"]], note: "Write down two columns: the names on the left, the objects on the right.", m: ["def f(x, acc=[])","suspicious: a list as default","rule: defaults are made once"] },
    { tag: "CASE", n: "Defaults & closures", h: "1–2: When is this worked out?", 
      p: ["**1.** `def f(x, acc=[]): acc.append(x); return acc`, then `f(1); print(f(2))` prints `[1, 2]`. The default list is created **once**, when `def` executes, and stored in `f.__defaults__`; every call without `acc` mutates the same list. Fix: `acc=None` and create the list inside. That is why `None` stands in nearly every library as the default for a list.",
          "**2.** `fs = [lambda: i for i in range(3)]; print([f() for f in fs])` prints `[2, 2, 2]`. Closures capture **variables**, not values; all three lambdas look up `i` when **called**, after the loop ended with `i == 2`. Fix: `lambda i=i: i` (bind now as a default) or `functools.partial`. The default is worked out at once, in every round."],
      c: ["key","A default is worked out once, at `def`. A variable from outside is looked up each time, at the call."], on: ["rule"], o: {"mem":{"l":"Defaults & closures","c":["f(1), then f(2)","the same list acc","[1, 2]"],"hl":[2]}},
      f: [["rule","mem","good","the same list acc"]], note: "[f() for f in fs] → [2, 2, 2]          lambda i=i: i → [0, 1, 2]", m: ["f(1), then f(2)","the same list acc","[1, 2]"] },
    { tag: "CASE", n: "Aliasing", h: "3–4: One object or several?", 
      p: ["**3.** `grid = [[0] * 2] * 3; grid[0][0] = 9; print(grid)` prints `[[9, 0], [9, 0], [9, 0]]`. `* 3` repeats the **reference** to one inner list three times. `[0] * 2` is fine because ints are immutable. Fix: `[[0] * 2 for _ in range(3)]`. For the outer level you need new lists, and a comprehension makes one in each round.",
          "**4.** `int(\"5\") is int(\"5\")` gives `True`, `int(\"5000\") is int(\"5000\")` gives `False`. CPython keeps the small ints ready and always hands out the same object. Up to 3.14 this goes as far as 256, in 3.15 as far as 1024, so even the favourite example with 257 now depends on the version. If both numbers stand as literals in the same code, they may be one object as well. The rule behind it: `is` asks for **identity**, and for numbers and texts that is an accident. Take `==`, and `is` only for `None` and sentinels."],
      c: ["warn","`[x] * n` repeats the reference, not the object. And `is` with numbers depends on the version of Python."], on: ["rule"], o: {"mem":{"l":"Aliasing","c":["grid = [[0] * 2] * 3","grid[0][0] = 9","[[9, 0], [9, 0], [9, 0]]"],"hl":[2]}},
      f: [["rule","mem","good","grid[0][0] = 9"]], note: "[[0] * 2 for _ in range(3)]          # three lists of their own", m: ["grid = [[0] * 2] * 3","grid[0][0] = 9","[[9, 0], [9, 0], [9, 0]]"] },
    { tag: "CASE", n: "NaN & bool", h: "5–6: When is something equal?", 
      p: ["**5.** `x = float(\"nan\"); print(x == x, x in [x], [x].count(x))` prints `False True 1`. NaN is not equal to itself (IEEE 754), but container membership checks **identity first** (`is`, then `==`), so the same NaN object is “in” the list. Different NaN objects would not be found. This bites people deduplicating floats with sets and dicts.",
          "**6.** `print(True + True, isinstance(True, int), {1: \"a\", True: \"b\"})` prints `2 True {1: 'b'}`. `bool` is a subclass of `int`; `True == 1` and `hash(True) == hash(1)`, so they are the **same dict key**: the key stays `1` (first inserted) and the value is overwritten with `\"b\"`. Same for `1.0`. The dict does not know that you meant something else."],
      c: ["key","Containers ask for identity first, then for `==`. And `True` is a 1, so both are the same key."], on: ["rule"], o: {"mem":{"l":"NaN & bool","c":["{1: \"a\", True: \"b\"}","True == 1, and the hash is the same","{1: 'b'}"],"hl":[2]}},
      f: [["rule","mem","good","True == 1, and the hash is the same"]], note: "nan == nan → False      nan in [nan] → True      True + True → 2", m: ["{1: \"a\", True: \"b\"}","True == 1, and the hash is the same","{1: 'b'}"] },
    { tag: "CASE", n: "Scope", h: "7–8: Which x is meant here?", 
      p: ["**7.** `x = 1; def f(): print(x); x = 2` then `f()` raises **UnboundLocalError**. The assignment anywhere in the body makes `x` local for the **whole** function (decided at compile time, `co_varnames`), so the print reads an empty local slot. Fix: `global x`/`nonlocal x`, or rename. It does not matter that the assignment comes later or never runs.",
          "**8.** `class A: n = 3; xs = [n * i for i in range(2)]` raises **NameError: name n is not defined**. Names defined in a class body do **not** form an enclosing scope for functions or comprehensions defined inside it; only the outermost iterable (`range(2)`) is evaluated in the class scope. PEP 709 (3.12) inlined comprehensions but deliberately kept this rule. Fix: compute in a helper function, use a plain `for` loop in the class body, or reference `A.n` after the class exists."],
      c: ["warn","An assignment anywhere makes the name local in the whole function. And the body of a class is no outer scope for what is inside."], on: ["rule"], o: {"mem":{"l":"Scope","c":["x = 1 outside; in f: print(x), then x = 2","x is local in f, and still empty","UnboundLocalError"],"hl":[2]}},
      f: [["rule","mem","good","x is local in f, and still empty"]], note: "class A: n = 3; xs = [n * i for i in range(2)]      # NameError", m: ["x = 1 outside; in f: print(x), then x = 2","x is local in f, and still empty","UnboundLocalError"] },
    { tag: "CASE", n: "finally & except", h: "9–10: Who has the last word?", 
      p: ["**9.** `def f(): try: return \"try\" finally: return \"finally\"` returns `\"finally\"`. A `return` (or `break`/`continue`) in `finally` **overrides** the pending return and even **swallows exceptions** raised in `try`. Python 3.14 emits a SyntaxWarning for it (PEP 765); never return from `finally`. So in `finally` there should only be tidying up, and no decisions at all.",
          "**10.** `e = 1; try: 1/0 except ZeroDivisionError as e: pass; print(e)` raises **NameError** (UnboundLocalError inside a function), even though `e` existed before. At the end of the `except` block Python deletes the name (`del e`) to break the reference cycle frame → traceback → exception → frame. If you need the exception afterwards, assign it to another name inside the block."],
      c: ["warn","A `return` in `finally` wins and swallows even errors. And behind `except … as e` the name e is gone."], on: ["rule"], o: {"mem":{"l":"finally & except","c":["try: return \"try\"","finally: return \"finally\"","\"finally\", and 3.14 warns you"],"hl":[2]}},
      f: [["rule","mem","good","finally: return \"finally\""]], note: "except ValueError as e: problem = e      # keep it under another name", m: ["try: return \"try\"","finally: return \"finally\"","\"finally\", and 3.14 warns you"] },
    { tag: "CASE", n: "Operators", h: "11–12: How many steps are in one line?", 
      p: ["**11.** `t = ([1],); t[0] += [2]` raises **TypeError: 'tuple' object does not support item assignment**, yet afterwards `t == ([1, 2],)`. `t[0] += [2]` means `t[0] = t[0].__iadd__([2])`: the list is extended **in place first**, then the assignment into the tuple fails. Both halves happen; the error comes after the mutation. So you get the error and the change.",
          "**12.** `print(1 < 2 < 3, 3 > 2 > 1 == 1, (1 < 2) < 3, False == False in [False])` prints `True True True True`. The last one is the surprise: it means `(False == False) and (False in [False])`. Chained comparisons mean `a < b and b < c` with `b` evaluated once; `in`, `is` and `==` chain too, which makes `x == y in z` read surprisingly. Add parentheses when mixing kinds."],
      c: ["key","`x += y` means: change it in place, then assign. `a < b in c` means: `a < b and b in c`."], on: ["rule"], o: {"mem":{"l":"Operators","c":["t = ([1],); t[0] += [2]","first extended, then the assignment fails","TypeError, and t is ([1, 2],)"],"hl":[2]}},
      f: [["rule","mem","good","first extended, then the assignment fails"]], note: "False == False in [False]   →   (False == False) and (False in [False])   →   True", m: ["t = ([1],); t[0] += [2]","first extended, then the assignment fails","TypeError, and t is ([1, 2],)"] },
    { tag: "CASE", n: "Values", h: "13–14: What comes out, and how often?", 
      p: ["**13.** `print(0 or [] or \"x\", 1 and 2, None and 1/0, \"\" or None)` prints `x 2 None None`. `and`/`or` return one of their **operands**, not booleans, and short-circuit (`1/0` never runs). `x = value or default` is idiomatic but treats `0`, `\"\"` and `[]` as missing; use `value if value is not None else default` when falsy values are valid.",
          "**14.** `g = (x * x for x in range(3)); print(sum(g), sum(g))` prints `5 0`. A generator is an **iterator**: consumed once, then empty forever. The same applies to `map`, `filter`, `zip`, file objects and `dict.items()` iterators (but not the view itself). Materialise with `list()` if you need two passes, or recreate the generator. No error appears, the second sum is simply 0."],
      c: ["key","`and` and `or` return one of the two values, not True or False. And a generator can be run through only once."], on: ["rule"], o: {"mem":{"l":"Values","c":["g = (x * x for x in range(3))","sum(g) uses it up","sum(g), sum(g) → 5 0"],"hl":[2]}},
      f: [["rule","mem","good","sum(g) uses it up"]], note: "timeout = value if value is not None else 30      # 0 is a valid value here", m: ["g = (x * x for x in range(3))","sum(g) uses it up","sum(g), sum(g) → 5 0"] },
    { tag: "CASE", n: "Mutation & hashing", h: "15–16: What happens if it changes under my feet?", 
      p: ["**15.** `xs = [2, 4, 6, 8]; for x in xs: xs.remove(x)` leaves `[4, 8]`, not `[]`: removing an item shifts the later items left while the loop’s internal index moves on, so every second element is skipped (with `[1, 2, 3, 4]` and removing evens it happens to give the right answer, which is why the bug survives code review). For dicts, changing size during iteration raises `RuntimeError: dictionary changed size during iteration`. Iterate over a copy (`xs[:]`) or build a new list (`[x for x in xs if x % 2]`).",
          "**16.** `class P: def __init__(s, x): s.x = x; def __eq__(s, o): return s.x == o.x` then `{P(1)}` raises **TypeError: unhashable type**. Defining `__eq__` sets `__hash__ = None` so equal objects cannot end up with different hashes. Define `__hash__` consistently (hash the same fields, and keep them immutable) or use `@dataclass(frozen=True)`. A dataclass with `eq=True` behaves in the same way."],
      c: ["warn","Do not change a list while you are running through it. And whoever writes `__eq__` has lost `__hash__`."], on: ["rule"], o: {"mem":{"l":"Mutation & hashing","c":["xs = [2, 4, 6, 8]","for x in xs: xs.remove(x)","[4, 8]"],"hl":[2]}},
      f: [["rule","mem","good","for x in xs: xs.remove(x)"]], note: "xs = [x for x in xs if keep(x)]      # new instead of removing", m: ["xs = [2, 4, 6, 8]","for x in xs: xs.remove(x)","[4, 8]"] },
    { tag: "CASE", n: "Numbers & MRO", h: "17–18: Who rounds here, and who is super()?", 
      p: ["**17.** `print(round(0.5), round(1.5), round(2.5), round(2.675, 2))` prints `0 2 2 2.67`. Python rounds half to **even** (banker’s rounding) to avoid bias, and `2.675` is stored as `2.67499999...` in binary floating point. For money use `decimal.Decimal(\"2.675\").quantize(Decimal(\"0.01\"), ROUND_HALF_UP)`. These are two different reasons: with 2.5 it is the rule for the exact middle, and with 2.675 the number is already smaller than it looks.",
          "**18.** With `class A: def hi(s): return \"A\"`, `class B(A): def hi(s): return \"B\" + super().hi()`, `class C(A): def hi(s): return \"C\" + super().hi()`, `class D(B, C): pass`, `D().hi()` returns `\"BCA\"`, not `\"BA\"`. `super()` means “next class in the **instance’s** MRO” (`D, B, C, A, object`), not “my parent”. That cooperative chain is what makes mixins work."],
      c: ["key","`round` takes the even neighbour in the exact middle. `super()` is the next one in the MRO of the **object**, not the parent."], on: ["rule"], o: {"mem":{"l":"Numbers & MRO","c":["D(B, C).hi()","MRO: D, B, C, A","\"BCA\" and not \"BA\""],"hl":[2]}},
      f: [["rule","mem","good","MRO: D, B, C, A"]], note: "round(0.5), round(1.5), round(2.5) → 0, 2, 2      round(2.675, 2) → 2.67", m: ["D(B, C).hi()","MRO: D, B, C, A","\"BCA\" and not \"BA\""] },
    { tag: "CASE", n: "Strings & dicts", h: "19–20: Where is the error that does not come?", 
      p: ["**19.** `print(\"a\" * 0, \"ab\" * -1, \"%s\" % (1,), \"%s\" % ((1, 2),), \"abc\"[10:], \"abc\"[::-1])` prints two empty strings, then `1`, `(1, 2)`, another empty string and `cba`: multiplying by zero or negatives gives empty strings, `%` with a tuple **unpacks** it (so formatting a tuple needs wrapping), and slicing never raises IndexError (indexing does).",
          "**20.** `d = {}; d[1] = \"int\"; d[1.0] = \"float\"; d[True] = \"bool\"; print(d)` prints `{1: 'bool'}`: equal keys with equal hashes are the same key; the first key object is kept and the value is replaced. And `d = dict.fromkeys([\"a\", \"b\"], [])` shares **one** list between both keys, the same aliasing as #3. These rules come straight from the hash/eq contract (module “Objects & the Data Model”)."],
      c: ["key","A slice never raises an error. Equal keys become one, and the first key stays. `fromkeys` gives everybody the same object."], on: ["rule"], o: {"mem":{"l":"Strings & dicts","c":["d = dict.fromkeys([\"a\", \"b\"], [])","d[\"a\"].append(1)","{'a': [1], 'b': [1]}"],"hl":[2]}},
      f: [["rule","mem","good","d[\"a\"].append(1)"]], note: "\"abc\"[10:] → ''      \"abc\"[10] → IndexError      {1: \"x\", 1.0: \"y\", True: \"z\"} → {1: 'z'}", m: ["d = dict.fromkeys([\"a\", \"b\"], [])","d[\"a\"].append(1)","{'a': [1], 'b': [1]}"] },
    { tag: "CASE", n: "Class attributes", h: "21–22: Does it belong to the class or to the object?", 
      p: ["**21.** `class Cart: items = []`, and then `a = Cart(); b = Cart(); a.items.append(\"x\"); print(b.items)` prints `['x']`. The list belongs to the class and exists once. `a.items` looks in the object, finds nothing there, and takes the one from the class. `append` changes it, and everybody sees it. Fix: create it in `__init__` with `self.items = []`. In a dataclass Python refuses such a default with a ValueError, for exactly this reason.",
          "**22.** `class Counter: n = 0`, and then `a = Counter(); b = Counter(); a.n += 1; print(a.n, b.n, Counter.n)` prints `1 0 0`. At first this looks like the opposite of 21. But `a.n += 1` means `a.n = a.n + 1`: **read** from the class, **written** into the object. From now on a has an n of its own that covers the one of the class. If you want to count for all, write `Counter.n += 1` or `type(self).n += 1`."],
      c: ["key","Reading goes from the object to the class. Writing always goes into the object. So append hits everybody, and += only one."], on: ["rule"], o: {"mem":{"l":"Class attributes","c":["a.n += 1","read: Counter.n is 0; write: a.n = 1","1 0 0"],"hl":[2]}},
      f: [["rule","mem","good","read: Counter.n is 0; write: a.n = 1"]], note: "def __init__(self): self.items = []      # one list for each object", m: ["a.n += 1","read: Counter.n is 0; write: a.n = 1","1 0 0"] },
    { tag: "INTERVIEW", n: "In the interview", h: "What do you say while you are thinking?", 
      p: ["Think aloud, and in this order. First name what you see: “There is a list as a default value, so I look at how often it is created.” Then the rule in one sentence, then the run, line by line, with the names and their objects. Only at the end the result. In this way the other person can follow you even if you make a slip at the end, and mostly they help you out. Whoever calls a number in silence has nothing left if it is wrong.",
          "Say openly when something depends on the version or the implementation. “Small numbers are shared, but that is a detail of CPython, I would never rely on it” is a better answer than a correct True. And finish with the practical side: how would you write it so that nobody has to puzzle over it? `None` as the default, a comprehension instead of `* 3`, `==` instead of `is`. Then the interviewer sees not only that you know the trick, but that it would not get through your review."],
      c: ["key","What I see → which rule → the run → the result → how I would write it. And say openly what depends on the version."], on: ["why"], o: {"mem":{"l":"In the interview","c":["“a lambda in a loop”","looked up at the call, not when it is made","“[2, 2, 2], and I would write i=i”"],"hl":[2]}},
      f: [["why","mem","good","looked up at the call, not when it is made"]], note: "“I would not rely on that. It is a detail of CPython.”", m: ["“a lambda in a loop”","looked up at the call, not when it is made","“[2, 2, 2], and I would write i=i”"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Twenty-two puzzles, but only a handful of rules. Names point to objects, and several names may point to the same one: from this come the grid, the default list, `fromkeys` and the class attribute. Some things are worked out at once and some only at the call: this explains defaults and lambdas. And some lines are two steps, although they look like one: `+=` changes and assigns, a chain of comparisons is joined with `and`.",
          "If you meet a new puzzle, ask three questions. **How many objects** are there? **When** is this worked out? And **what are the single steps** of this line? With these you find the answer even if you have never seen the example before. In your own code you avoid all this by writing it in such a way that nobody has to ask. Next you build something yourself: a cache that throws away what has been unused for longest."],
      c: ["key","How many objects? When is it worked out? Which single steps? Three questions solve nearly all of it."], on: ["q"], o: {"mem":{"l":"Recap","c":["a strange output","one of three questions","a rule you already know"],"hl":[2]}},
      f: [["q","mem","good","one of three questions"]], note: "Every trick is a data-model rule in disguise.", m: ["a strange output","one of three questions","a rule you already know"],
      table: [["Trick","Rule"],["defaults, closures","def-time evaluation; call-time lookup"],["[[ ]]*n, fromkeys","repeated references"],["is, NaN","identity vs equality"],["scope errors","compile-time local decision; class scope"],["finally, except as","finally overrides; except name deleted"],["+=, chaining, and/or","__iadd__ then assign; pairwise and; operands returned"],["hash/eq, MRO, round","contract; C3 linearisation; half-even"],["class attributes","read through the object, written into the object"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import warnings

def show(n, what, fn):
    try: result = repr(fn())
    except Exception as e: result = f"{type(e).__name__}: {e}"
    print(f"{n:>2} {what:26}{result}")

def f(x, acc=[]): acc.append(x); return acc
f(1); show(1, "default list", lambda: f(2))
show(2, "lambda in a loop", lambda: [g() for g in [lambda: i for i in range(3)]])
def grid(): g = [[0] * 2] * 3; g[0][0] = 9; return g
show(3, "[[0] * 2] * 3", grid)
show(4, "5 is 5, 5000 is 5000", lambda: (int("5") is int("5"), int("5000") is int("5000")))
nan = float("nan")
show(5, "nan == nan, nan in [nan]", lambda: (nan == nan, nan in [nan], float("nan") in [nan]))
show(6, "{1: 'a', True: 'b'}", lambda: {1: "a", True: "b"})
x = 1
def scope(): print(x); x = 2
show(7, "print(x); x = 2", scope)
def in_class():
    class A: n = 3; xs = [n * i for i in range(2)]
show(8, "comprehension in a class", in_class)
with warnings.catch_warnings():
    warnings.simplefilter("ignore")                         # 3.14 warns about exactly this
    exec("def fin():\\n  try: return 1 / 0\\n  finally: return 'finally'")
show(9, "return in finally", fin)
def gone():
    e = 1
    try: 1 / 0
    except ZeroDivisionError as e: pass
    return e
show(10, "except … as e", gone)
t = ([1],)
def add(): t[0] += [2]
show(11, "t[0] += [2]", add); show(11, "  and t afterwards", lambda: t)
show(12, "False == False in [False]", lambda: False == False in [False])
show(13, "and, or", lambda: (0 or [] or "x", 1 and 2, None and 1 / 0))
def twice(): g = (v * v for v in range(3)); return sum(g), sum(g)
show(14, "the same generator twice", twice)
def remove():
    xs = [2, 4, 6, 8]
    for v in xs: xs.remove(v)
    return xs
show(15, "remove while looping", remove)
class P:
    def __eq__(self, other): return True
show(16, "__eq__ without __hash__", lambda: {P()})
show(17, "round", lambda: (round(0.5), round(1.5), round(2.5), round(2.675, 2)))
class A:
    def hi(self): return "A"
class B(A):
    def hi(self): return "B" + super().hi()
class C(A):
    def hi(self): return "C" + super().hi()
class D(B, C): pass
show(18, "super() in D(B, C)", lambda: D().hi())
show(19, "texts", lambda: ("ab" * -1, "%s" % ((1, 2),), "abc"[10:], "abc"[::-1]))
def shared(): d = dict.fromkeys("ab", []); d["a"].append(1); return d
show(20, "fromkeys", shared)
class Cart: items = []; n = 0
a, b = Cart(), Cart()
a.items.append("x"); a.n += 1
show(21, "a.items.append, b.items", lambda: b.items)
show(22, "a.n += 1", lambda: (a.n, b.n, Cart.n))`, out: ` 1 default list              [1, 2]
 2 lambda in a loop          [2, 2, 2]
 3 [[0] * 2] * 3             [[9, 0], [9, 0], [9, 0]]
 4 5 is 5, 5000 is 5000      (True, False)
 5 nan == nan, nan in [nan]  (False, True, False)
 6 {1: 'a', True: 'b'}       {1: 'b'}
 7 print(x); x = 2           UnboundLocalError: cannot access local variable 'x' where it is not associated with a value
 8 comprehension in a class  NameError: name 'n' is not defined
 9 return in finally         'finally'
10 except … as e             UnboundLocalError: cannot access local variable 'e' where it is not associated with a value
11 t[0] += [2]               TypeError: 'tuple' object does not support item assignment
11   and t afterwards        ([1, 2],)
12 False == False in [False] True
13 and, or                   ('x', 2, None)
14 the same generator twice  (5, 0)
15 remove while looping      [4, 8]
16 __eq__ without __hash__   TypeError: cannot use 'P' as a set element (unhashable type: 'P')
17 round                     (0, 2, 2, 2.67)
18 super() in D(B, C)        'BCA'
19 texts                     ('', '(1, 2)', '', 'cba')
20 fromkeys                  {'a': [1], 'b': [1]}
21 a.items.append, b.items   ['x']
22 a.n += 1                  (1, 0, 0)
` },
  codes: [{ title: 'PYTHON', name: "why.py", src: `import dis, io, contextlib

def looked_up():                                            # 2: when is i looked up?
    fs = [lambda: i for i in range(3)]
    fixed = [lambda i=i: i for i in range(3)]
    return [f.__closure__[0].cell_contents for f in fs], [f.__defaults__ for f in fixed]
print("closures:", *looked_up())

def f(x, acc=[]): acc.append(x); return acc
print("defaults:", f.__defaults__, end=" → "); f(1); f(2); print(f.__defaults__)

row = [[0] * 2] * 3
print("objects in the grid:", len({id(r) for r in row}), "| with a comprehension:", len({id(r) for r in [[0] * 2 for _ in range(3)]}))

x = 1
def scope():
    if False: x = 2                                         # never runs, and still decides
    return x
print("local names:", scope.__code__.co_varnames)

class Spy(list):                                            # 11: the steps of +=
    def __setitem__(self, i, v): steps.append(f"set {i}"); super().__setitem__(i, v)
    def __getitem__(self, i): steps.append(f"get {i}"); return super().__getitem__(i)
class Inner(list):
    def __iadd__(self, other): steps.append("iadd"); self.extend(other); return self
steps = []; s = Spy([Inner([1])])
s[0] += [2]
print("s[0] += [2]:", steps)

xs, seen = [2, 4, 6, 8], []                                 # 15: where is the loop?
for i, v in enumerate(xs): seen.append((i, v)); xs.remove(v)
print("index and value:", seen, "left:", xs)
print("2.675 is really", f"{2.675:.20f}", "| and 2.5 exactly", f"{2.5:.3f}")

class Counter: n = 0                                        # 22: read there, written here
a = Counter(); before = dict(vars(a)); a.n += 1
print("in the object:", before, "→", vars(a), "| in the class:", Counter.n)`, out: `closures: [2, 2, 2] [(0,), (1,), (2,)]
defaults: ([],) → ([1, 2],)
objects in the grid: 1 | with a comprehension: 3
local names: ('x',)
s[0] += [2]: ['get 0', 'iadd', 'set 0']
index and value: [(0, 2), (1, 6)] left: [4, 8]
2.675 is really 2.67499999999999982236 | and 2.5 exactly 2.500
in the object: {} → {'n': 1} | in the class: 0
` }],
  quiz: [["[lambda: i for i in range(3)] called later returns…",["0, 1, 2","2, 2, 2","an error"],1,"Closures look up i at call time."],["t = ([1],); t[0] += [2] →",["works","TypeError, and the list is still extended","TypeError, nothing changes"],1,"__iadd__ mutates, then the tuple assignment fails."],["round(2.5) in Python 3 is…",["3","2","2.5"],1,"Banker’s rounding (half to even)."]],
  cheat: ["Defaults are made once at `def`. Outer variables are looked up at the call: `lambda i=i: i`.","`[[0] * 2] * 3` and `dict.fromkeys(keys, [])`: one list, several references. Cure: a comprehension.","`is` only for None and sentinels. Small ints are shared: up to 256, from 3.15 up to 1024.","`nan != nan`, but `nan in [nan]`. `1`, `1.0` and `True` are the same key.","An assignment makes a name local everywhere in the function. A class body is no outer scope.","`return` in `finally` wins. Behind `except … as e` the name e is gone.","`t[0] += [2]`: changed and TypeError. `a == b in c` means `a == b and b in c`.","Reading goes from the object to the class, writing into the object. `super()`: next in the MRO."],
}),
/* == end tricky-outputs == */
/* == build-lru-cache == */
'build-lru-cache': lesson({
  min: 36,
  learn: ["Design an O(1) LRU cache with a hash map and a doubly linked list","Implement it with sentinels, then with OrderedDict, and compare","Make it thread-safe and add TTL expiry and statistics","Write it as a decorator compatible with functools.lru_cache’s API","Design token-bucket and sliding-window rate limiters","Analyse complexity, memory and concurrency trade-offs and test them"],
  met: ["Input", "Operation", "Result"],
  boxes: [["map","Hash map","key","key → node"],["dll","Doubly linked list","route","MRU ↔ LRU"],["head","Head sentinel","flag","most recent"],["tail","Tail sentinel","flag","least recent"],["rl","Rate limiter","clock","token bucket"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The task", h: "Two places, and a third one comes. Who has to go?", 
      p: ["“Design an LRU cache with `get(key)` and `put(key, value)`, both O(1), with a fixed capacity; when full, evict the least recently used entry.” It is one of the most common senior interview questions because it combines data-structure design, edge cases, and follow-ups about concurrency, TTLs and real-world use (`functools.lru_cache`, CPU caches, CDN and database buffer pools all use LRU or variants).",
          "Clarify first, as you would in an interview: does `get` count as a use (yes), does `put` on an existing key update and refresh it (yes), what does `get` return on a miss (None or raise), is capacity ≥ 1, do we need thread safety, are values large (memory), do entries expire. Then state the target: hash map for O(1) lookup, plus an ordering structure with O(1) move-to-front and remove-oldest."],
      c: ["key","Ask first: does reading count as use, what comes back if nothing is there, may values be None? Then aim at O(1) for both."], on: ["map"], o: {"mem":{"l":"The task","c":["LRU(2): put a, put b","get a","put c → b has to go, not a"],"hl":[2]}},
      f: [["map","mem","good","get a"]], note: "c = LRU(2); c.put(\"a\", 1); c.put(\"b\", 2); c.get(\"a\"); c.put(\"c\", 3)      # b is evicted", m: ["LRU(2): put a, put b","get a","put c → b has to go, not a"] },
    { tag: "THEORY", n: "Why two structures", h: "Why is one dict not enough?", 
      p: ["A **dict** gives O(1) lookup but no notion of recency we can update cheaply (insertion order is kept, but moving an item to the end means delete + reinsert, which is actually fine in CPython… and is exactly how the OrderedDict-free solution works; in a language-agnostic interview you show the linked list). A **list** of keys ordered by recency makes “move to front” O(n) because you must find and remove the key. A **heap** of timestamps gives O(log n) and stale entries.",
          "The classic solution: a **doubly linked list** of nodes ordered from most to least recently used (O(1) unlink and insert given a node), and a **hash map from key to node** (O(1) to find the node to move). Each node stores key and value; the key is needed during eviction to delete the map entry."],
      c: ["key","The dict finds the node, the linked list knows the order. Each alone is missing what the other one can do."], on: ["map"], o: {"mem":{"l":"Why two structures","c":["get(\"a\")","the dict gives the node, without searching","two arrows changed, and a is at the front"],"hl":[2]}},
      f: [["map","mem","good","the dict gives the node, without searching"]], note: "map = {key: node}          head ⇄ newest ⇄ … ⇄ oldest ⇄ tail", m: ["get(\"a\")","the dict gives the node, without searching","two arrows changed, and a is at the front"] },
    { tag: "SOLUTION", n: "Sentinels", h: "How do you get rid of all the special cases?", 
      p: ["Use two **sentinel** nodes, `head` and `tail`, that are always present: `head.next` is the most recent real node and `tail.prev` the least recent. Sentinels remove all the “is the list empty / is this the first node” special cases. Helpers: `_unlink(node)`: `node.prev.next = node.next; node.next.prev = node.prev`; `_push_front(node)`: insert between `head` and `head.next`. With them every real node has two neighbours, always.",
          "`get(key)`: `node = self.map.get(key)`; on miss return the default; otherwise `_unlink(node); _push_front(node); return node.value`. `put(key, value)`: if present, update value and move to front; else create a node, add to map and front; if `len(map) > capacity`, take `lru = tail.prev`, unlink it, and `del map[lru.key]`. Use `__slots__` on the node class for memory (millions of nodes)."],
      c: ["key","Two nodes that are always there, and two helpers: take out, and put in front. Everything else is made of these."], on: ["head"], o: {"mem":{"l":"Sentinels","c":["put(\"c\", 3) and it is full","old = tail.prev","unlink(old), and del map[old.key]"],"hl":[2]}},
      f: [["head","mem","good","old = tail.prev"]], note: "def _unlink(self, n): n.prev.next, n.next.prev = n.next, n.prev", m: ["put(\"c\", 3) and it is full","old = tail.prev","unlink(old), and del map[old.key]"] },
    { tag: "SOLUTION", n: "OrderedDict", h: "And how would you write it at work?", 
      p: ["`collections.OrderedDict` is itself a dict plus a doubly linked list (in C), and it exposes exactly the operations we need: `move_to_end(key)` (O(1)) and `popitem(last=False)` (pop the oldest, O(1)). The whole cache: `get`: `if key not in self.d: return default; self.d.move_to_end(key); return self.d[key]`. `put`: `self.d[key] = value; self.d.move_to_end(key); if len(self.d) > self.cap: self.d.popitem(last=False)`. That is the whole class, in ten lines.",
          "In an interview, write the linked-list version if asked to “implement from scratch”, then mention OrderedDict as what you would ship, and `functools.lru_cache` for memoising functions. Since 3.7 a plain dict could also work (`pop` + reinsert moves a key to the end, and `next(iter(d))` gives the oldest), but OrderedDict states the intent and has the dedicated methods."],
      c: ["key","`move_to_end(key)` when used, `popitem(last=False)` when it is full. Take this, and be able to build the other."], on: ["dll"], o: {"mem":{"l":"OrderedDict","c":["self.d[key] = value","self.d.move_to_end(key)","too long? self.d.popitem(last=False)"],"hl":[2]}},
      f: [["dll","mem","good","self.d.move_to_end(key)"]], note: "if len(self.d) > self.capacity: self.d.popitem(last=False)      # the oldest one", m: ["self.d[key] = value","self.d.move_to_end(key)","too long? self.d.popitem(last=False)"] },
    { tag: "CONCEPT", n: "Thread safety", h: "What happens with two threads at once?", 
      p: ["Under concurrency, `get` is a read-modify-write (lookup, then reorder): two threads interleaving `_unlink`/`_push_front` corrupt the pointers, producing lost nodes or infinite loops. Wrap `get` and `put` in one `threading.Lock` (`with self._lock:`). Keep the critical section tiny: compute values **outside** the lock, which raises the “thundering herd” question: if ten threads miss the same key at once, all ten compute it.",
          "Solutions: per-key locks or a “pending computation” map of futures (the first thread computes; others wait on its future), which is how robust memoisation libraries behave. `functools.lru_cache` is thread-safe for its internal structure but may call the function multiple times concurrently for the same key; document that, or add single-flight logic. The next step shows how this works."],
      c: ["warn","Even `get` changes something, namely the order. So both need the lock, but the slow calculation stays outside."], bad: ["dll"], o: {"mem":{"l":"Thread safety","c":["thread 1 unlinks a","thread 2 unlinks a’s neighbour","arrows point to nodes that are no longer there"],"hl":[2]}},
      f: [["dll","mem","bad","thread 2 unlinks a’s neighbour"]], note: "with self._lock:  value = self.d.get(key, MISSING)          # calculate outside", m: ["thread 1 unlinks a","thread 2 unlinks a’s neighbour","arrows point to nodes that are no longer there"] },
    { tag: "SOLUTION", n: "Single flight", h: "Ten threads want the same thing. Who fetches it?", 
      p: ["One of them. The others wait for **its** result. For this you need a second dict, in which stands what is being worked on right now: `key → Future`. Under the lock you look: is the value there? Then return it. Is somebody working on it? Then take their Future. Neither? Then put in a Future of your own, and you are the one who works. Outside the lock the chosen one calculates, and sets the result on the Future. All the others stand at `future.result()` and get it.",
          "Two details decide whether it holds. If the calculation **fails**, the exception belongs in the Future, so that nobody waits for ever, and the entry must be removed, so that the next caller may try again. And the order at the end is: first put the value into the cache, **then** remove the Future, both under the same lock. Otherwise there is a tiny gap in which somebody finds neither, and calculates again. With asyncio it is the same idea with `asyncio.Future`, only without a lock."],
      c: ["key","The first one puts in a Future and calculates, the others wait for it. Errors go into the Future too, and the entry goes away afterwards."], on: ["map"], o: {"mem":{"l":"Single flight","c":["10 threads, key \"de\"","1 calculates, 9 wait for its Future","one query instead of ten"],"hl":[2]}},
      f: [["map","mem","good","1 calculates, 9 wait for its Future"]], note: "if key in self.pending: mine = False; f = self.pending[key]      else: mine = True; f = self.pending[key] = Future()", m: ["10 threads, key \"de\"","1 calculates, 9 wait for its Future","one query instead of ten"] },
    { tag: "CONCEPT", n: "TTL & stats", h: "How long is a value valid?", 
      p: ["TTL: store `expires_at = clock() + ttl` in each node; in `get`, if expired, remove the node and treat it as a miss (**lazy expiry**). Optionally run a periodic sweep from the tail, or keep a heap of expiry times for proactive cleanup. Inject the clock (`time.monotonic` by default) so tests can advance time without sleeping. Track `hits`, `misses`, `evictions` and expose `cache_info()` like `functools.lru_cache`.",
          "As a decorator: `def lru(maxsize=128, ttl=None): def deco(fn): cache = LRU(maxsize, ttl); @wraps(fn) def wrapper(*args, **kwargs): key = (args, tuple(sorted(kwargs.items()))) ...`. Mention the subtle points: keys must be hashable (lists as arguments fail), keyword order should not matter, a sentinel object distinguishes “cached None” from “missing”, and `wrapper.cache_clear()` is part of the API. Whoever uses your decorator expects the same as from the one in the standard library."],
      c: ["key","Note the time of expiry and look at it when reading. Hand in the clock. And a sentinel tells “None” from “not there”."], on: ["map"], o: {"mem":{"l":"TTL & stats","c":["stored at 0 with ttl=10","get at 5: there; get at 10: expired","removed, and counted as a miss"],"hl":[2]}},
      f: [["map","mem","good","get at 5: there; get at 10: expired"]], note: "value = cache.get(key, MISSING)          if value is MISSING: value = fn(*args)", m: ["stored at 0 with ttl=10","get at 5: there; get at 10: expired","removed, and counted as a miss"] },
    { tag: "PROBLEM", n: "lru_cache traps", h: "Just put @lru_cache on it?", 
      p: ["For a pure function with few different arguments this is exactly right. In three cases it takes its revenge. On a **method** `self` becomes part of the key: the cache holds every object on which it was called, and with `maxsize=None` for ever. Your object is never freed, although nobody needs it any more. Better is `functools.cached_property` for a value without arguments, or a cache that belongs to the object and dies with it.",
          "Second: what comes out is **the same object** each time. If a function returns a list and somebody appends to it, the cache has changed for everybody. So return tuples or copies. Third: `lru_cache` knows **no expiry**. An exchange rate from this morning stays until the process ends, and each process has its own. And `f(1, 2)` and `f(a=1, b=2)` are two entries, for the key is made of the call as it was written. `cache_info()` shows you whether the cache brings anything at all: with few hits it only costs memory."],
      c: ["warn","Not on methods, not with results that can be changed, not for values that grow old. And look at `cache_info()`."], bad: ["map"], o: {"mem":{"l":"lru_cache traps","c":["@lru_cache on def total(self)","del cart","the cache still holds cart"],"hl":[2]}},
      f: [["map","mem","bad","del cart"]], note: "@functools.cached_property  def total(self): ...      # lives and dies with the object", m: ["@lru_cache on def total(self)","del cart","the cache still holds cart"] },
    { tag: "PROBLEM", n: "Rate limiter", h: "100 per minute. What can be difficult about that?", 
      p: ["“Limit each user to N requests per period.” Common algorithms: **fixed window** (count per calendar minute; simple but allows 2N bursts at window edges), **sliding window log** (store timestamps of each request; exact but O(N) memory per user), **sliding window counter** (weighted blend of current and previous window counts; cheap and close), and **token bucket** (tokens refill at rate r up to capacity b; each request takes one; allows bursts up to b while enforcing the average rate). Leaky bucket is the queue-shaped cousin.",
          "Token bucket is the usual answer: O(1) time and memory per key, intuitive parameters (rate and burst), used by AWS API Gateway, Stripe and NGINX. Implement it **lazily**: no background refill thread; on each request compute tokens added since the last request. You only calculate, when somebody asks, how much would have been refilled by now."],
      c: ["key","A fixed window lets through twice as much at its edge. Token bucket: a rate, a reserve, two numbers per user."], on: ["rl"], o: {"mem":{"l":"Rate limiter","c":["100 at 11:59:59","the window ends, the counter is at 0","another 100 at 12:00:00"],"hl":[2]}},
      f: [["rl","mem","good","the window ends, the counter is at 0"]], note: "tokens = min(capacity, tokens + (now - last) * rate)", m: ["100 at 11:59:59","the window ends, the counter is at 0","another 100 at 12:00:00"] },
    { tag: "SOLUTION", n: "Token bucket", h: "How do you build it without a second thread?", 
      p: ["`class TokenBucket: def __init__(self, rate, capacity, clock=time.monotonic)`: state `tokens = capacity`, `last = clock()`. `def allow(self, cost=1) -> bool`: `now = clock(); self.tokens = min(capacity, self.tokens + (now - self.last) * rate); self.last = now; if self.tokens >= cost: self.tokens -= cost; return True; return False`. Add `retry_after()` returning `(cost - tokens) / rate` for HTTP `Retry-After` headers. Use `time.monotonic` (never wall time, which can jump).",
          "Per-user limits: a dict `user → TokenBucket`, which itself needs **eviction** (an LRU of buckets, or dropping buckets that are full and idle) or it grows forever: the two builds of this lesson combine. Across multiple servers, state must be shared: Redis with an atomic Lua script implementing the same arithmetic, or a gateway that does it for you."],
      c: ["key","Refill when asked: elapsed time × rate, at most up to the brim. `time.monotonic`, and the buckets themselves live in an LRU."], on: ["rl"], o: {"mem":{"l":"Token bucket","c":["0 tokens, rate 2 per second","asked again after 0.5 s","one token, one request"],"hl":[2]}},
      f: [["rl","mem","good","asked again after 0.5 s"]], note: "retry_after = (cost - tokens) / rate      # for the header Retry-After", m: ["0 tokens, rate 2 per second","asked again after 0.5 s","one token, one request"] },
    { tag: "CASE", n: "Testing", h: "How do you know that no arrow is wrong?", 
      p: ["LRU tests: capacity 1 and 2 edge cases; `get` refreshes recency (put a, put b, get a, put c → b evicted); `put` on an existing key updates and refreshes without eviction; cached `None` is distinguished from a miss; TTL expiry with a fake clock; stats counts; and a **randomised differential test**: run thousands of random operations against your LRU and a simple reference model (an OrderedDict implementation) and assert identical results. That last test catches pointer bugs instantly.",
          "Rate limiter tests: a fake clock that you advance manually; burst up to capacity allowed then rejected; after advancing `1/rate` seconds exactly one more request passes; tokens never exceed capacity after long idle; fractional costs. Concurrency: hammer `allow()` from several threads and assert the total allowed never exceeds capacity + elapsed × rate. A limit is a promise, and this is the test for it."],
      c: ["key","Ten thousand random operations against a simple model that is surely right. And a clock that you turn yourself."], on: ["dll"], o: {"mem":{"l":"Testing","c":["random: get(\"c\")","mine: 7, model: 7","after each step also compare the order"],"hl":[2]}},
      f: [["dll","mem","good","mine: 7, model: 7"]], note: "assert mine.keys() == list(reversed(model.d))", m: ["random: get(\"c\")","mine: 7, model: 7","after each step also compare the order"] },
    { tag: "TRADE-OFF", n: "Variants", h: "When is LRU the wrong choice?", 
      p: ["LRU is simple and good for recency-heavy workloads, but a single large scan (reading every row once) **flushes** the cache of useful items. Alternatives: **LFU** (evict least frequently used; resists scans, adapts slowly), **2Q/ARC/SLRU** (segment new vs proven entries), **W-TinyLFU** (used by Caffeine in Java; excellent hit rates), and **random eviction** (surprisingly decent, no bookkeeping). Redis offers `allkeys-lru`, `allkeys-lfu` and approximations based on sampling.",
          "Also discuss memory: each Python node costs ~100+ bytes with slots, plus the dict entry; for millions of small entries, a size-bounded cache by **bytes** (track `sys.getsizeof` or value lengths) may be more appropriate than by count. Knowing these variants is what turns a correct answer into a senior one. But first measure the hit rate, for a better algorithm is only worth it if that is the problem."],
      c: ["key","Somebody reads everything once, and LRU has forgotten all that is useful. LFU and its relatives withstand this. Large values: count bytes."], on: ["map"], o: {"mem":{"l":"Variants","c":["100 favourites in the cache","a report reads 10,000 rows once","all the favourites are gone"],"hl":[2]}},
      f: [["map","mem","good","a report reads 10,000 rows once"]], note: "Redis: allkeys-lru, allkeys-lfu          Caffeine: W-TinyLFU", m: ["100 favourites in the cache","a report reads 10,000 rows once","all the favourites are gone"] },
    { tag: "INTERVIEW", n: "In the interview", h: "Forty minutes. How do you divide them?", 
      p: ["Five minutes for **questions**: does reading count, what about None, how many threads, do entries expire? Write the answers down where the other person can see them. Three minutes for the **idea**: a dict finds, a list knows the order, O(1) each. Draw the list with its two sentinels and play through one eviction. Only then write: first the node, then the two helpers, then `get`, then `put`. If you have `_unlink` and `_push_front` right, the rest is short.",
          "Then **test it aloud**, with capacity 2 and the example from the task. Say what you would test otherwise: capacity 1, the same key twice, None as a value. After that come the follow-up questions, and you already know them: threads, expiry, several servers, what if somebody reads everything once. Mention `OrderedDict` and `lru_cache` of your own accord. Nobody wants a linked list of your own in production, but everybody wants to see that you could build one."],
      c: ["key","Ask, draw, two helpers, get, put, play it through aloud. And say that at work you would take `OrderedDict`."], on: ["map"], o: {"mem":{"l":"In the interview","c":["5 min questions, 3 min drawing","15 min writing","the rest: testing and follow-up questions"],"hl":[2]}},
      f: [["map","mem","good","15 min writing"]], note: "“At work I would take OrderedDict. Shall I show you how it works inside?”", m: ["5 min questions, 3 min drawing","15 min writing","the rest: testing and follow-up questions"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Two structures together can do what neither can do alone: the dict finds, the list puts in order. Two sentinels remove the special cases, and two small helpers do all the work. In Python this combination comes ready-made as `OrderedDict`. Around it lie the questions that matter in practice: a lock, but not during the calculation; one that fetches while the others wait; a time of expiry with a clock that can be turned.",
          "The rate limiter follows the same spirit. Do not let a thread run that refills something all the time, but calculate at the moment when somebody asks. Two numbers per user are enough, and the users themselves live in an LRU, so that memory has a limit. And for both the same test is the best one: many random steps, compared with something simple that is surely right. Last comes the plugin system, in which everything comes together."],
      c: ["key","A dict to find, a list for the order, a limit for the memory. Calculate when asked, and compare with a simple model."], on: ["map"], o: {"mem":{"l":"Recap","c":["get, put","O(1) each","never more than capacity entries"],"hl":[2]}},
      f: [["map","mem","good","O(1) each"]], note: "Correct, O(1), bounded, tested.", m: ["get, put","O(1) each","never more than capacity entries"],
      table: [["Piece","Design"],["LRU structure","dict key → node + doubly linked list with sentinels"],["Python version","OrderedDict.move_to_end / popitem(last=False)"],["Concurrency","one lock; compute outside; single-flight"],["TTL","lazy expiry with injected monotonic clock"],["Rate limiting","token bucket, lazy refill, Retry-After"],["Scale-out","Redis + Lua; bucket map bounded by LRU"],["Testing","differential tests, fake clocks"],["lru_cache traps","methods, changeable results, no expiry"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import random
from collections import OrderedDict

class Node:
    __slots__ = ("key", "value", "prev", "next")
    def __init__(self, key=None, value=None): self.key, self.value, self.prev, self.next = key, value, None, None

class LRU:
    def __init__(self, capacity):
        if capacity < 1: raise ValueError("capacity must be at least 1")
        self.capacity, self.map = capacity, {}
        self.head, self.tail = Node(), Node()               # always there
        self.head.next, self.tail.prev = self.tail, self.head
        self.hits = self.misses = self.evictions = 0
    def _unlink(self, n): n.prev.next, n.next.prev = n.next, n.prev
    def _push_front(self, n):
        n.prev, n.next = self.head, self.head.next
        self.head.next.prev = n
        self.head.next = n
    def get(self, key, default=None):
        n = self.map.get(key)
        if n is None: self.misses += 1; return default
        self.hits += 1
        self._unlink(n); self._push_front(n)
        return n.value
    def put(self, key, value):
        n = self.map.get(key)
        if n is not None:
            n.value = value; self._unlink(n)
        else:
            n = self.map[key] = Node(key, value)
        self._push_front(n)
        if len(self.map) > self.capacity:
            old = self.tail.prev
            self._unlink(old); del self.map[old.key]        # this is why the node knows its key
            self.evictions += 1
    def keys(self):
        out, n = [], self.head.next
        while n is not self.tail: out.append(n.key); n = n.next
        return out

class Simple:                                              # the version for work, and the model for the test
    def __init__(self, capacity): self.capacity, self.d = capacity, OrderedDict()
    def get(self, key, default=None):
        if key not in self.d: return default
        self.d.move_to_end(key); return self.d[key]
    def put(self, key, value):
        self.d[key] = value; self.d.move_to_end(key)
        if len(self.d) > self.capacity: self.d.popitem(last=False)

c = LRU(2)
for step in ("put a", "put b", "get a", "put c", "get b"):
    what, key = step.split()
    result = c.put(key, key.upper()) if what == "put" else c.get(key)
    print(f"{step}   newest first: {c.keys()}" + (f"   → {result}" if what == "get" else ""))
print("hits, misses, evictions:", c.hits, c.misses, c.evictions)

rng, mine, model = random.Random(1), LRU(3), Simple(3)
for _ in range(5000):
    key = rng.choice("abcdef")
    if rng.random() < 0.5: assert mine.get(key) == model.get(key)
    else: value = rng.randint(0, 9); mine.put(key, value); model.put(key, value)
    assert mine.keys() == list(reversed(model.d))           # the order as well, after each step
print("5000 random steps, both the same")
hot = Simple(100)
for k in range(100): hot.put(k, "favourite")
for k in range(1000, 11000): hot.put(k, "read once")        # a report reads everything
print("favourites left after the scan:", sum(k in hot.d for k in range(100)))`, out: `put a   newest first: ['a']
put b   newest first: ['b', 'a']
get a   newest first: ['a', 'b']   → A
put c   newest first: ['c', 'a']
get b   newest first: ['c', 'a']   → None
hits, misses, evictions: 1 1 1
5000 random steps, both the same
favourites left after the scan: 0
` },
  codes: [{ title: 'PYTHON', name: "cached.py", src: `import functools, gc, time, weakref
from collections import OrderedDict

MISSING = object()
def cached(maxsize=128, ttl=10, clock=time.monotonic):
    def deco(fn):
        store, stats = OrderedDict(), {"hits": 0, "misses": 0}
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            key = (args, tuple(sorted(kwargs.items())))      # the order of the keywords does not matter
            value, until = store.get(key, (MISSING, 0))
            if value is not MISSING and clock() < until:
                stats["hits"] += 1; store.move_to_end(key)
                return value
            stats["misses"] += 1
            value = fn(*args, **kwargs)
            store[key] = value, clock() + ttl; store.move_to_end(key)
            if len(store) > maxsize: store.popitem(last=False)
            return value
        wrapper.info = lambda: dict(stats)
        wrapper.clear = store.clear
        return wrapper
    return deco

now = [0]
@cached(maxsize=2, ttl=10, clock=lambda: now[0])
def find(name, country="de"):
    calls.append(name)
    return None if name == "nobody" else f"{name}/{country}"
calls = []
find("ada"); find("nobody"); find("nobody"); find("ada")
print("called:", calls, find.info(), "- None is kept as well")
now[0] = 10; find("ada")
print("after 10 seconds:", calls)

class Cart:                                                # trap 1: self is part of the key
    def __init__(self, prices): self.prices = prices
    @functools.lru_cache(maxsize=None)
    def total(self): return sum(self.prices)
    @functools.cached_property
    def quick_total(self): return sum(self.prices)
def still_alive(use):
    cart = Cart([1, 2]); use(cart); ref = weakref.ref(cart)
    del cart; gc.collect()
    return ref() is not None
print("still alive with lru_cache:", still_alive(lambda c: c.total()), "| with cached_property:", still_alive(lambda c: c.quick_total))
@functools.lru_cache
def names(): return ["ada"]                                # trap 2: always the same list
names().append("oops"); print("changed for everybody:", names())
@functools.lru_cache
def add(a, b): return a + b                                # trap 3: another way of writing, another entry
add(1, 2); add(a=1, b=2); add(1, 2); print(add.cache_info())`, out: `called: ['ada', 'nobody'] {'hits': 2, 'misses': 2} - None is kept as well
after 10 seconds: ['ada', 'nobody', 'ada']
still alive with lru_cache: True | with cached_property: False
changed for everybody: ['ada', 'oops']
CacheInfo(hits=1, misses=2, maxsize=128, currsize=2)
` }, { title: 'PYTHON', name: "limiter.py", src: `from collections import OrderedDict

class TokenBucket:
    def __init__(self, rate, capacity, clock):
        self.rate, self.capacity, self.clock = rate, capacity, clock
        self.tokens, self.last = capacity, clock()
    def allow(self, cost=1):
        now = self.clock()
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)   # refill when asked
        self.last = now
        if self.tokens < cost: return False
        self.tokens -= cost
        return True
    def retry_after(self, cost=1): return max(0.0, (cost - self.tokens) / self.rate)

class FixedWindow:
    def __init__(self, limit, size, clock): self.limit, self.size, self.clock, self.window, self.n = limit, size, clock, None, 0
    def allow(self):
        w = self.clock() // self.size
        if w != self.window: self.window, self.n = w, 0
        self.n += 1
        return self.n <= self.limit

now = [0.0]
def clock(): return now[0]
b = TokenBucket(rate=2, capacity=3, clock=clock)
print("burst:", [b.allow() for _ in range(4)], "try again in", b.retry_after(), "s")
now[0] = 0.5; print("after 0.5 s:", b.allow(), b.allow())
now[0] = 3600.0; print("after an hour:", sum(b.allow() for _ in range(10)), "- never more than the bucket holds")

def through(limiter, times):
    n = 0
    for t in times: now[0] = t; n += limiter.allow()
    return n
edge = [59.0 + i / 100 for i in range(200)]                 # 200 requests within two seconds, around the full minute
now[0] = 0.0; print("fixed window, 100 per minute:", through(FixedWindow(100, 60, clock), edge))
now[0] = 0.0; print("token bucket, 100 per minute:", through(TokenBucket(100 / 60, 100, clock), edge))

class PerUser:                                             # the buckets live in an LRU
    def __init__(self, users, **settings): self.users, self.settings, self.d = users, settings, OrderedDict()
    def allow(self, user):
        bucket = self.d.pop(user, None) or TokenBucket(**self.settings)
        self.d[user] = bucket                              # at the end again: the most recent
        if len(self.d) > self.users: self.d.popitem(last=False)
        return bucket.allow()
limits = PerUser(1000, rate=1, capacity=2, clock=clock)
print("ada:", [limits.allow("ada") for _ in range(3)], "bob:", limits.allow("bob"))
for i in range(5000): limits.allow(f"bot{i}")
print("buckets in memory:", len(limits.d))`, out: `burst: [True, True, True, False] try again in 0.5 s
after 0.5 s: True False
after an hour: 3 - never more than the bucket holds
fixed window, 100 per minute: 200
token bucket, 100 per minute: 103
ada: [True, True, False] bob: True
buckets in memory: 1000
` }, { title: 'PYTHON', name: "single_flight.py", local: "needs real threads", src: `import threading, time
from concurrent.futures import Future, ThreadPoolExecutor

class Cache:
    def __init__(self, load): self.load, self.lock, self.values, self.pending = load, threading.Lock(), {}, {}
    def get(self, key):
        with self.lock:                                    # short: only look and enter
            if key in self.values: return self.values[key]
            mine = key not in self.pending
            future = self.pending.setdefault(key, Future())
        if not mine: return future.result()                # somebody is already fetching it
        try: value = self.load(key)                        # slow, and outside the lock
        except BaseException as e:
            with self.lock: del self.pending[key]          # the next one may try again
            future.set_exception(e); raise
        with self.lock: self.values[key] = value; del self.pending[key]
        future.set_result(value)
        return value

calls = []
def load(key):
    calls.append(key); time.sleep(0.2)
    if key == "broken": raise ConnectionError("database away")
    return key.upper()

def ask(get, key, n=10):
    calls.clear(); start = threading.Barrier(n)
    def one(_):
        start.wait()                                       # all at the same moment
        try: return get(key)
        except ConnectionError as e: return str(e)
    with ThreadPoolExecutor(n) as pool: results = list(pool.map(one, range(n)))
    return len(calls), set(results)

print("without:", ask(load, "de"))
cache = Cache(load)
print("single flight:", ask(cache.get, "de"))
print("once more:", ask(cache.get, "de"))
print("an error reaches everybody:", ask(cache.get, "broken"), "| left over:", cache.pending)`, out: `without: (10, {'DE'})
single flight: (1, {'DE'})
once more: (0, {'DE'})
an error reaches everybody: (1, {'database away'}) | left over: {}
` }],
  quiz: [["Why does the LRU node store its key?",["For hashing","To delete the map entry when the node is evicted","For printing"],1,"Eviction starts from the list, so it needs the key."],["OrderedDict operations that make LRU trivial?",["sort() and pop()","move_to_end() and popitem(last=False)","insert() and remove()"],1,"Both are O(1)."],["Token bucket refill is best done…",["by a background thread every ms","lazily on each request from elapsed time","once per minute"],1,"O(1), no threads, exact."]],
  cheat: ["LRU = dict (key → node) + doubly linked list with two sentinels. `get` and `put` in O(1).","`get`: take out, put in front. `put`: the same, and if too many: `tail.prev` goes, also from the dict.","At work: `OrderedDict`, `move_to_end(key)`, `popitem(last=False)`. For functions `functools.lru_cache`.","Lock around `get` **and** `put`, the slow calculation outside. Ten at once: one fetches, nine wait for its Future.","Expiry: note the time, check when reading, hand in the clock. `MISSING = object()` because of None.","`lru_cache`: not on methods, not for changeable results, no expiry. Check `cache_info()`.","Token bucket: `tokens = min(cap, tokens + (now - last) * rate)`. `retry_after = (cost - tokens) / rate`.","Test: thousands of random steps against a simple model. LRU is weak against “read everything once”."],
}),
/* == end build-lru-cache == */
};
