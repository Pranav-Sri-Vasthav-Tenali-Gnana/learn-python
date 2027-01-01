import { lesson } from '../mk.js';
export default {
/* == class-decorators == */
'class-decorators': lesson({
  learn: ['Write decorators as classes with __call__', 'Fix the method-binding problem with __get__', 'Decorate classes (and know what to return)', 'Compare class decorators, __init_subclass__ and metaclasses', 'Decorate methods with staticmethod/classmethod correctly', 'Choose between function and class decorators'],
  met: ['Callable', 'Binding', 'Classes'],
  boxes: [['cls', 'Decorator class', 'gear', '__init__(fn)'], ['call', '__call__', 'bolt', 'runs per call'], ['get', '__get__', 'route', 'binds to instances'], ['target', 'Decorated class', 'layers', '@dataclass etc.']],
  steps: [
    { tag: 'SETUP', n: 'Callables', h: 'Anything callable can be a decorator',
      p: ['`@X` only requires that `X(fn)` returns something usable. A **class** works: `X(fn)` calls `X.__init__`, and the resulting **instance** replaces the function. If the class defines `__call__`, the instance is callable, so `greet("ada")` calls `instance.__call__("ada")`. Configuration goes in `__init__`, per-call logic in `__call__`, and the state is ordinary instance attributes.',
        'Class-based decorators shine when the decorator has **state and several operations**: counters, caches with `clear()`, statistics, enable/disable switches. `functools.lru_cache` is implemented in this spirit (it returns an object with methods).'],
      c: ['key', 'A class with __init__(fn) and __call__ is a decorator whose instance replaces the function.'], on: ['cls', 'call'], note: 'class CountCalls:\n    def __init__(self, fn): self.fn = fn; self.count = 0\n    def __call__(self, *a, **k): self.count += 1; return self.fn(*a, **k)', m: ['instance', '—', '—'] },
    { tag: 'CONCEPT', n: 'Metadata', h: 'Copying metadata to an instance',
      p: ['`functools.wraps` is for functions; for an instance call `functools.update_wrapper(self, fn)` in `__init__`. It copies `__name__`, `__doc__`, `__qualname__`, `__module__`, `__wrapped__` onto the instance, so `greet.__name__` still reads “greet” and `inspect.signature(greet)` follows `__wrapped__`.',
        'Note that `type(greet)` is now your class, not `function`, which some tools check (`inspect.isfunction` returns False). That is one reason function decorators are the default choice.'],
      c: ['tip', 'In a class decorator use functools.update_wrapper(self, fn) in __init__.'], on: ['cls'], note: 'def __init__(self, fn):\n    functools.update_wrapper(self, fn)\n    self.fn = fn', m: ['instance', '—', '—'] },
    { tag: 'PROBLEM', n: 'Methods break', h: 'The method-binding trap',
      p: ['Decorate a **method** with a class-based decorator and calls fail: `Greeter().hi("Ada")` raises TypeError, missing an argument. Why? Methods work because **functions are descriptors** (module “Objects & the Data Model”): `obj.hi` calls `function.__get__(obj)` to produce a bound method with `self` inserted. Your decorator **instance** is not a function and has no `__get__`, so `obj.hi` returns the plain instance and `self` is never passed.',
        'Function-based decorators do not have this problem: the wrapper is a function, so it binds normally and receives `self` as its first argument.'],
      c: ['warn', 'Class-based decorators break on methods unless they implement __get__ (instances are not descriptors).'], bad: ['get'], note: 'class Greeter:\n    @CountCalls\n    def hi(self, name): ...\nGreeter().hi("Ada")  →  TypeError: missing argument', m: ['instance', 'broken', '—'] },
    { tag: 'SOLUTION', n: '__get__', h: 'The fix: implement __get__',
      p: ['Make the decorator a descriptor: `def __get__(self, obj, objtype=None):\n    if obj is None: return self\n    return functools.partial(self.__call__, obj)`. Accessed on an instance, it returns a callable with `obj` pre-filled as the first argument (exactly what a bound method does). Accessed on the class (`obj is None`), it returns itself, so `Greeter.hi.count` works.',
        'Alternatively return `types.MethodType(self, obj)`, which creates a real bound method around the callable instance. The playground exercise “class-based decorator that works on methods” has tests for both instance calls and the shared counter.'],
      c: ['key', '__get__ returning partial(self.__call__, obj) (or MethodType(self, obj)) makes the decorator bind like a method.'], on: ['get', 'call'], note: 'def __get__(self, obj, objtype=None):\n    return self if obj is None else functools.partial(self.__call__, obj)', m: ['instance', 'bound', '—'] },
    { tag: 'CONCEPT', n: 'Decorator order with descriptors', h: 'staticmethod, classmethod and property in stacks',
      p: ['`staticmethod`, `classmethod` and `property` return **descriptor objects**, not functions. Your function decorator must therefore usually go **below** them (closer to `def`): `@classmethod\n@timed\ndef create(cls): ...` decorates the plain function, then classmethod wraps it. Putting `@timed` above `@classmethod` hands your decorator a classmethod object, which is not callable in older Pythons and loses binding.',
        'Rule: descriptor-producing decorators (`property`, `classmethod`, `staticmethod`, `cached_property`, `abstractmethod` goes innermost under them) on top; function wrappers underneath.'],
      c: ['tip', 'Put @classmethod/@staticmethod/@property on top; your function decorators underneath.'], on: ['get'], note: '@classmethod\n@timed\ndef create(cls): ...     ✓    (timed sees the plain function)', m: ['instance', 'bound', 'ordered'] },
    { tag: 'CONCEPT', n: 'Decorating classes', h: 'Decorators applied to classes',
      p: ['`@deco` above `class C:` means `C = deco(C)` after the class is created. Class decorators typically **modify and return the same class**: add methods (`@dataclass` generates `__init__`, `__repr__`, `__eq__`), fill in methods (`@total_ordering`), register it (`@register_model`), or validate it (check required attributes). They can also return a **different** class, but that breaks `isinstance` checks and pickling, so avoid it unless you mean it.',
        'Write one: `def add_repr(cls):\n    def __repr__(self): return f"{cls.__name__}({vars(self)})"\n    cls.__repr__ = __repr__\n    return cls`.'],
      c: ['key', 'Class decorators receive the finished class; usually add or check things and return the same class.'], on: ['target'], note: '@dataclass\nclass Point: x: int; y: int      ≡      Point = dataclass(Point)', m: ['instance', 'bound', 'classes'] },
    { tag: 'THEORY', n: 'Three hooks', h: 'Theory: class decorator vs __init_subclass__ vs metaclass',
      p: ['Three ways to customise classes, from lightest to heaviest. **Class decorator**: runs once on the decorated class only; not inherited (subclasses are not decorated unless you decorate them too). **`__init_subclass__`** (3.6+): a classmethod on a base class that runs for **every subclass** when it is defined; perfect for registries and validation of a whole hierarchy. **Metaclass**: controls class creation itself (namespace, `__new__`), inherited by all subclasses, most powerful and most intrusive (module “Metaprogramming”).',
        'Interview answer: “Decorator for one class, `__init_subclass__` for a hierarchy, metaclass only when I need to control the class creation process itself.”'],
      c: ['key', 'Decorator: one class. __init_subclass__: every subclass. Metaclass: class creation itself (rarely needed).'], on: ['target', 'cls'], note: 'class Plugin:\n    def __init_subclass__(cls, **kw): super().__init_subclass__(**kw); REGISTRY[cls.__name__] = cls', m: ['instance', 'bound', '3 hooks'] },
    { tag: 'TRADE-OFF', n: 'Function or class', h: 'Trade-off: function or class decorator?',
      p: ['**Function decorators**: shortest, bind to methods automatically, `inspect.isfunction` stays True, pickling of module-level decorated functions works. Use them by default. **Class decorators**: clearer when there is lots of state or several public operations (`stats()`, `reset()`, `enable()`), and easier to subclass; remember `__get__` and `update_wrapper`.',
        'A middle ground: a function decorator that attaches a small object or a few callables to the wrapper (`wrapper.cache_clear`). That is what `functools.lru_cache` exposes to users.'],
      c: ['tip', 'Default to function decorators; use classes when the decorator needs rich state and an API.'], on: ['cls', 'call', 'get'], note: 'function: simple, binds, introspectable   ·   class: stateful API, needs __get__', m: ['instance', 'bound', 'chosen'] },
    { tag: 'CASE', n: 'Real example', h: 'Case: a rate-limited, stats-reporting client method',
      p: ['A `RateLimited(calls=10, period=1.0)` class decorator: `__init__` stores configuration; when called with a function it stores the function (two-step init like a factory); `__call__` keeps a deque of timestamps and sleeps or raises when the limit is hit; `stats()` returns counts; `__get__` makes it work on `ApiClient.fetch`.',
        'This shows all the pieces in one realistic place: configuration, per-function state, binding to methods, and an inspection API. The module “Interview Capstones” capstone builds a rate limiter from scratch with tests.'],
      c: ['tip', 'Rich state + inspection API + use on methods → class decorator with __get__.'], on: ['cls', 'call', 'get'], note: 'class ApiClient:\n    @RateLimited(calls=10, period=1.0)\n    def fetch(self, url): ...    →  ApiClient.fetch.stats()', m: ['instance', 'bound', 'chosen'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: class-based decorators and decorating classes',
      table: [['Topic', 'Rule'], ['Class decorator', '__init__(fn) + __call__ + update_wrapper'], ['Methods', 'implement __get__ → partial(__call__, obj)'], ['Descriptor stacks', 'property/classmethod/staticmethod on top'], ['Decorating classes', 'C = deco(C); usually return same class'], ['Hooks', 'decorator (one) · __init_subclass__ (all) · metaclass (creation)']],
      c: ['tip', 'Next: real-world decorator patterns.'], on: ['cls', 'call', 'get', 'target'], note: 'Objects can decorate; to decorate methods they must bind.', m: ['instance', 'bound', 'chosen'] },
  ],
  code: { title: 'PYTHON', src: `import functools, time

class CountCalls:
    def __init__(self, fn):
        functools.update_wrapper(self, fn)
        self.fn = fn
        self.count = 0
    def __call__(self, *args, **kwargs):
        self.count += 1
        return self.fn(*args, **kwargs)
    def __get__(self, obj, objtype=None):        # makes it bind like a method
        if obj is None:
            return self
        return functools.partial(self.__call__, obj)

class Greeter:
    @CountCalls
    def hi(self, name):
        return f"hi {name}"

g = Greeter()
print(g.hi("Ada"), g.hi("Bo"), Greeter.hi.count, Greeter.hi.__name__)

def timed(fn):
    @functools.wraps(fn)
    def wrapper(*a, **k):
        t = time.perf_counter()
        try:
            return fn(*a, **k)
        finally:
            print(f"{fn.__qualname__}: {time.perf_counter() - t:.6f}s")
    return wrapper

class Repo:
    @classmethod
    @timed                           # timed sees the plain function
    def create(cls):
        return cls()
print(type(Repo.create()).__name__)

REGISTRY = {}
def register(cls):                   # a class decorator: returns the same class
    REGISTRY[cls.__name__.lower()] = cls
    return cls

@register
class CsvExporter: pass
print(REGISTRY)

class Plugin:
    plugins = []
    def __init_subclass__(cls, **kw):  # runs for EVERY subclass
        super().__init_subclass__(**kw)
        Plugin.plugins.append(cls.__name__)
class A(Plugin): pass
class B(A): pass
print(Plugin.plugins)` },
  quiz: [
    ['Why does a class-based decorator break on methods?', ['Classes cannot be called', 'Its instance is not a descriptor, so self is not bound', 'update_wrapper is missing'], 1, 'Implement __get__.'],
    ['Where should @classmethod go relative to @timed?', ['Below it', 'Above it (outermost)', 'Order does not matter'], 1, 'Function wrappers go underneath descriptors.'],
    ['Which hook runs for every subclass automatically?', ['A class decorator', '__init_subclass__', 'functools.wraps'], 1, 'Decorators are not inherited.'],
  ] }),
/* == end class-decorators == */
/* == decorator-patterns == */
'decorator-patterns': lesson({
  learn: ['Build retry with back-off and jitter', 'Build caching and memoisation decorators safely', 'Build registration and routing decorators', 'Build validation and authorization decorators', 'Write decorators that work for sync and async functions', 'Type decorators correctly with ParamSpec'],
  met: ['Patterns', 'Async', 'Typing'],
  boxes: [['retry', 'Retry', 'bolt', 'back-off + jitter'], ['cache', 'Cache', 'layers', 'memoise'], ['reg', 'Register', 'flag', 'routes, plugins'], ['guard', 'Guard', 'shield', 'validate, authorise'], ['async', 'Async-aware', 'clock', 'await inside'], ['types', 'Typed', 'code', 'ParamSpec']],
  steps: [
    { tag: 'SETUP', n: 'Patterns', h: 'The decorators real codebases use',
      p: ['Most production decorators fall into a few families: **resilience** (retry, timeout, circuit breaker), **performance** (cache, memoise, rate limit), **wiring** (register routes, tasks, plugins, CLI commands), **guards** (validate input, check permissions, require login), **observability** (log, time, trace) and **transactions** (wrap in a DB transaction).',
        'This lesson builds the hard parts of each: back-off with jitter, safe caching, registration, guards, async support and typing. They also cover the decorator questions asked in senior interviews.'],
      c: ['key', 'Resilience, performance, wiring, guards, observability, transactions: the decorator families.'], on: ['retry', 'cache', 'reg', 'guard', 'async', 'types'], note: '@retry · @cache · @app.route · @require(role) · @timed · @transactional', m: ['6', '—', '—'] },
    { tag: 'SOLUTION', n: 'Back-off', h: 'Retry with exponential back-off and jitter',
      p: ['Retrying immediately hammers a struggling service. **Exponential back-off** waits `base * 2 ** (attempt - 1)` seconds between attempts (0.1, 0.2, 0.4, 0.8…), capped at a maximum. **Jitter** adds randomness (`random.uniform(0, delay)`, “full jitter”) so that thousands of clients that failed at the same moment do not all retry at the same moment (the thundering herd).',
        'Retry only **transient** errors (timeouts, connection resets, 503/429), never programming errors or 4xx validation failures, and only **idempotent** operations, or you may charge a customer twice. Libraries such as `tenacity` implement all of this; know the principles to configure them well.'],
      c: ['warn', 'Retry only transient errors on idempotent operations, with exponential back-off, a cap and jitter.'], on: ['retry'], note: 'delay = min(cap, base * 2 ** (attempt - 1));  time.sleep(random.uniform(0, delay))', m: ['6', '—', '—'] },
    { tag: 'SOLUTION', n: 'Caching', h: 'A caching decorator done right',
      p: ['Key design questions: **key** (build from bound arguments: `sig.bind(*a, **k)`, `apply_defaults()`, then a tuple of sorted items, so `f(1, b=2)` and `f(1, 2)` share an entry), **expiry** (store `(value, expires_at)` and check `time.monotonic()`), **size** (bound it, evict oldest), **errors** (do not cache exceptions unless you mean to), **mutability** (return copies or immutable values).',
        'For methods prefer `functools.cached_property` or a cache keyed by a stable ID, not `self` (module “Functions & Closures”’s leak). In services, process-local caches go stale across instances: a shared cache (Redis) or short TTLs keep data consistent.'],
      c: ['tip', 'Cache keys from bound arguments, add TTL with time.monotonic, bound the size, never cache errors by accident.'], on: ['cache'], note: 'key = tuple(sorted(sig.bind(*a, **k).arguments.items()));  value, exp = cache.get(key, (None, 0))', m: ['6', '—', '—'] },
    { tag: 'SOLUTION', n: 'Registration', h: 'Registration decorators: routes, tasks, plugins',
      p: ['Frameworks map names to functions with decorators: Flask/FastAPI `@app.get("/items/{id}")`, Celery `@app.task`, Click `@cli.command()`, pytest `@pytest.fixture`. The core is tiny: the decorator stores `fn` in a registry under a key and **returns `fn` unchanged**: `def route(path): def deco(fn): ROUTES[path] = fn; return fn; return deco`.',
        'Because registration happens at **import time**, the modules containing decorated functions must be imported for the registry to fill: the reason apps import their routers/tasks modules explicitly, and a classic “my route is not found” bug when a module is never imported.'],
      c: ['key', 'Registration = store fn in a registry and return fn. It only works if the module is imported.'], on: ['reg'], note: 'def route(path):\n    def deco(fn): ROUTES[path] = fn; return fn\n    return deco', m: ['6', '—', '—'] },
    { tag: 'SOLUTION', n: 'Guards', h: 'Guards: validation and authorization',
      p: ['Guards run **before** the call and refuse it if conditions fail: `@require(role="admin")` (bind arguments, check `user.roles`, raise PermissionError), `@validate(schema=OrderIn)` (parse input with Pydantic and pass a model instead of a dict), `@login_required` (check the request’s session).',
        'Rules: fail with specific exceptions that the framework turns into the right HTTP status (403, 422), check at definition time whatever can be checked then, and keep business logic out of the decorator: a guard decides **whether** to call, not **what** the function does. Your RAG assistant’s clearance filter is the same principle applied to data instead of calls.'],
      c: ['tip', 'Guards decide whether to call, with specific exceptions; they never contain business logic.'], on: ['guard'], note: '@require(role="admin")\n@validate(OrderIn)\ndef create_order(user, payload: OrderIn): ...', m: ['6', '—', '—'] },
    { tag: 'PROBLEM', n: 'Async trap', h: 'The async trap: sync wrappers around coroutines',
      p: ['Decorate an `async def` with a plain wrapper and it silently breaks: calling the original returns a **coroutine object** immediately, so `wrapper` measures nothing, catches no exceptions, and retries nothing; the real work runs later when someone awaits the coroutine. Also `inspect.iscoroutinefunction(decorated)` becomes False, which confuses frameworks (FastAPI then runs your async endpoint in a thread pool).',
        'A wrapper for coroutine functions must itself be `async def` and must `await fn(...)` inside: `async def wrapper(*a, **k): t = perf_counter(); try: return await fn(*a, **k) finally: log(perf_counter() - t)`.'],
      c: ['warn', 'Wrapping async def with a sync wrapper times and catches nothing. The wrapper must be async and await.'], bad: ['async'], note: 'def wrapper(*a, **k): return fn(*a, **k)   # returns an un-awaited coroutine ✗', m: ['6', 'trap', '—'] },
    { tag: 'SOLUTION', n: 'Sync + async', h: 'One decorator for both sync and async functions',
      p: ['Detect the kind at decoration time and return the matching wrapper: `def timed(fn):\n    if inspect.iscoroutinefunction(fn):\n        @functools.wraps(fn)\n        async def awrapper(*a, **k):\n            t = perf_counter()\n            try: return await fn(*a, **k)\n            finally: record(fn, perf_counter() - t)\n        return awrapper\n    @functools.wraps(fn)\n    def wrapper(*a, **k): ...\n    return wrapper`.',
        'For async **retry**, sleep with `await asyncio.sleep(delay)`, never `time.sleep` (which blocks the whole event loop). The playground exercise “async-aware timeout decorator” practises this with `asyncio.wait_for`.'],
      c: ['key', 'Choose the wrapper type at decoration time with inspect.iscoroutinefunction; use await asyncio.sleep in async paths.'], on: ['async'], note: 'if inspect.iscoroutinefunction(fn): return async_wrapper   # keeps iscoroutinefunction True', m: ['6', 'both', '—'] },
    { tag: 'THEORY', n: 'Typing decorators', h: 'Theory: typing decorators with ParamSpec',
      p: ['A naïve type hint `def timed(fn: Callable) -> Callable` erases the signature: type checkers then accept any arguments to the decorated function. **`ParamSpec`** (PEP 612, Python 3.10) captures a function’s parameters: `P = ParamSpec("P"); R = TypeVar("R")\ndef timed(fn: Callable[P, R]) -> Callable[P, R]:\n    @functools.wraps(fn)\n    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R: ...`. Now mypy and pyright check calls against the original signature.',
        '`Concatenate[Request, P]` types decorators that add or remove a leading parameter (for example injecting a `user`). Python 3.12 adds the shorter syntax `def timed[**P, R](fn: Callable[P, R]) -> Callable[P, R]`. Module “Typing” covers generics in depth.'],
      c: ['key', 'Type decorators with ParamSpec and TypeVar so checkers keep the original signature.'], on: ['types'], note: 'def timed(fn: Callable[P, R]) -> Callable[P, R]:\n    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R: ...', m: ['6', 'both', 'typed'] },
    { tag: 'CASE', n: 'Transactions', h: 'Case: @transactional and context-manager duality',
      p: ['A `@transactional` decorator begins a database transaction, calls the function, commits on success and rolls back on any exception. It is the same logic as a context manager (`with transaction():`), and `contextlib.ContextDecorator` lets one class serve as **both**: define `__enter__`/`__exit__`, inherit `ContextDecorator`, and `@atomic` and `with atomic():` both work. Django’s `transaction.atomic` is exactly this.',
        'Design point: decorators are best when the whole function is the unit (a request handler, a job); context managers are best when only part of a function needs it. Offering both is friendly API design.'],
      c: ['tip', 'contextlib.ContextDecorator lets one class work as @decorator and as with-block (like transaction.atomic).'], on: ['guard'], note: 'class atomic(ContextDecorator):\n    def __enter__(self): begin()\n    def __exit__(self, et, e, tb): rollback() if et else commit()', m: ['6', 'both', 'typed'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: real-world decorator patterns',
      table: [['Pattern', 'Key points'], ['Retry', 'transient errors, idempotent ops, back-off + cap + jitter'], ['Cache', 'bound-argument keys, TTL, size limit, no error caching'], ['Register', 'store and return fn; module must be imported'], ['Guards', 'specific exceptions, fail early, no business logic'], ['Async', 'async wrapper with await; detect at decoration time'], ['Typing', 'ParamSpec + TypeVar']],
      c: ['tip', 'Do the decorator exercises in the Playground. Next module: iteration and generators.'], on: ['retry', 'cache', 'reg', 'guard', 'async', 'types'], note: 'Small closures, big leverage.', m: ['6', 'both', 'typed'] },
  ],
  code: { title: 'PYTHON', src: `import asyncio, functools, inspect, random, time
from typing import Callable, ParamSpec, TypeVar
from contextlib import ContextDecorator

P = ParamSpec("P")
R = TypeVar("R")

def timed(fn: Callable[P, R]) -> Callable[P, R]:
    if inspect.iscoroutinefunction(fn):
        @functools.wraps(fn)
        async def awrapper(*args: P.args, **kwargs: P.kwargs):
            t = time.perf_counter()
            try:
                return await fn(*args, **kwargs)
            finally:
                print(f"{fn.__name__} (async) {time.perf_counter() - t:.3f}s")
        return awrapper
    @functools.wraps(fn)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        t = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(f"{fn.__name__} {time.perf_counter() - t:.3f}s")
    return wrapper

def backoff_delays(attempts, base=0.1, cap=2.0):
    return [round(random.uniform(0, min(cap, base * 2 ** (a - 1))), 3) for a in range(1, attempts + 1)]
print("full-jitter delays:", backoff_delays(5))

ROUTES = {}
def route(path):
    def deco(fn):
        ROUTES[path] = fn
        return fn
    return deco

@route("/hello")
@timed
def hello():
    return "hello"

@timed
async def slow():
    await asyncio.sleep(0.2)
    return "slow done"

class atomic(ContextDecorator):
    def __enter__(self):
        print("BEGIN"); return self
    def __exit__(self, et, e, tb):
        print("ROLLBACK" if et else "COMMIT"); return False

@atomic()
def transfer():
    print("  moving money")

print(ROUTES["/hello"](), inspect.iscoroutinefunction(slow))
print(await slow())
transfer()
with atomic():
    print("  partial work")` },
  quiz: [
    ['Why add jitter to retry delays?', ['Faster retries', 'Avoid many clients retrying at the same instant', 'Required by HTTP'], 1, 'Thundering herd.'],
    ['A sync wrapper around an async def…', ['Works fine', 'Returns an un-awaited coroutine; timing/errors are missed', 'Raises SyntaxError'], 1, 'Wrapper must be async and await.'],
    ['Which typing tool preserves a decorated function’s parameters?', ['Any', 'ParamSpec', 'Callable[..., Any]'], 1, 'PEP 612.'],
  ] }),
/* == end decorator-patterns == */
/* == decorator-basics == */
'decorator-basics': lesson({
  min: 33,
  learn: ["Say exactly what `@decorator` does","Write a decorator that forwards any call","Keep name, docstring and signature with `functools.wraps`","Tell import time from call time","Predict the order of stacked decorators","Know the usual bugs, including decorated generators, and unwrap a function in a test"],
  met: ["Input", "Operation", "Result"],
  boxes: [["orig","Original function","code","greet"],["deco","Decorator","gear","shout(fn)"],["wrap","Wrapper","layers","closure over fn"],["name","Name greet","key","now → wrapper"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Just syntax", h: "What does the @ above a function do?", 
      p: ["A decorator is any callable that takes a function and returns something (usually another function) to use instead. The `@` syntax is pure shorthand: `@shout` above `def greet(...)` means exactly `greet = shout(greet)` right after the function is defined. Nothing else: no special protocol, no magic. The word “decorate” misleads a little: nothing is painted on your function, the name simply gets a new meaning.",
          "So you know all the parts already. Functions are objects, and can be handed over. A closure remembers a variable, here the original function `fn`. And `*args, **kwargs` pass on any call. A decorator is these three ideas together. For the whole lesson we take one small function, `greet(name)`, which returns `\"hi ada\"`, and a decorator `shout`, which makes capital letters of it. Watch the **name** `greet`: after the definition it no longer points to your function, but to something that `shout` has returned."],
      c: ["key","`@deco` above `def f` means `f = deco(f)`. Nothing more."], on: ["orig"], o: {"mem":{"l":"Just syntax","c":["@shout above def greet","greet = shout(greet)","the name greet points to the wrapper"],"hl":[2]}},
      f: [["orig","mem","good","greet = shout(greet)"]], note: "@shout · def greet(name): ...      ≡      def greet(name): ...;  greet = shout(greet)", m: ["@shout above def greet","greet = shout(greet)","the name greet points to the wrapper"] },
    { tag: "CONCEPT", n: "The wrapper", h: "What does a decorator usually return?", 
      p: ["A new function, the **wrapper**. Inside `shout(fn)` you write `def wrapper(*args, **kwargs)`, and at the end `return wrapper`. The wrapper remembers `fn` in a closure cell and has three places for your own code. **Before** the call: check, log, start a clock. **After** it: change the result, count, stop the clock. And **instead of** it: answer from a cache, refuse access, try again. In the middle stands `result = fn(*args, **kwargs)`, and the last line returns the result.",
          "Two details decide whether it works for every function. If you forget the `return`, the decorated function gives None from now on, and nobody sees an error; it is the most frequent bug of all. And if you write `def wrapper(name)` instead of `*args, **kwargs`, it fits exactly one signature: the first function with two parameters raises a TypeError. So write the general form at once, even if today you decorate only one function."],
      c: ["warn","Accept `*args, **kwargs`, and return the result of `fn(*args, **kwargs)`. Otherwise you break the callers."], on: ["wrap"], o: {"mem":{"l":"The wrapper","c":["greet(\"ada\")","wrapper: before → fn(\"ada\") → after","\"HI ADA\""],"hl":[2]}},
      f: [["wrap","mem","good","wrapper: before → fn(\"ada\") → after"]], note: "def wrapper(*args, **kwargs): · # before · result = fn(*args, **kwargs) · # after · return result", m: ["greet(\"ada\")","wrapper: before → fn(\"ada\") → after","\"HI ADA\""] },
    { tag: "PROBLEM", n: "Lost identity", h: "Who is called \"wrapper\" in your logs?", 
      p: ["After decoration, `greet.__name__` is `\"wrapper\"`, `greet.__doc__` is None, and `inspect.signature(greet)` shows `(*args, **kwargs)`. That breaks more than aesthetics: logs and tracebacks show `wrapper`, documentation tools lose docstrings, **FastAPI** sees no parameters (it builds the API from the signature), **pytest** cannot inject fixtures, and Flask complains about duplicate endpoint names because every view is called `wrapper`.",
          "You notice it late, because the function still works. A profile shows twenty functions, and all are called `wrapper`. `help(greet)` is empty. Pickle looks for `shout.<locals>.wrapper` in the module and finds nothing, so the function can no longer be sent to a process pool. None of it is the fault of these tools: they ask the object for its name, and the object is the wrapper. The repair is one line, and the next step shows what it does."],
      c: ["warn","Without `wraps`: wrong name, no docstring, no signature. FastAPI, pytest and Flask notice it at once."], bad: ["name"], o: {"mem":{"l":"Lost identity","c":["inspect.signature(greet)","asks the object behind the name: the wrapper","(*args, **kwargs)"],"hl":[2]}},
      f: [["name","mem","bad","asks the object behind the name: the wrapper"]], note: "greet.__name__ → \"wrapper\"   ·   inspect.signature(greet) → (*args, **kwargs)", m: ["inspect.signature(greet)","asks the object behind the name: the wrapper","(*args, **kwargs)"] },
    { tag: "THEORY", n: "functools.wraps", h: "What exactly does wraps copy?", 
      p: ["`@functools.wraps(fn)` on the wrapper calls `functools.update_wrapper(wrapper, fn)`, which copies `__module__`, `__name__`, `__qualname__`, `__doc__`, `__annotations__` and (3.12+) `__type_params__` from `fn`, **updates** `wrapper.__dict__` with `fn.__dict__` (so attributes set on the original survive), and sets **`wrapper.__wrapped__ = fn`**. It is itself a decorator with an argument, applied to the wrapper and not to the original function above it.",
          "`__wrapped__` is the important one: `inspect.signature` follows it, so the decorated function reports the original signature, and `inspect.unwrap(greet)` walks the chain back to the undecorated function (handy in tests: call the raw logic without the retry or cache decorator). One thing it does not change: a call still goes through the wrapper, with all its costs."],
      c: ["key","`wraps` copies the name, docstring, module and annotations, merges `__dict__`, and sets `__wrapped__`."], on: ["wrap"], o: {"mem":{"l":"functools.wraps","c":["wraps(fn)(wrapper)","name, doc, annotations are copied; __wrapped__ points to fn","signature: (name: str) -> str"],"hl":[2]}},
      f: [["wrap","mem","good","name, doc, annotations are copied; __wrapped__ points to fn"]], note: "@functools.wraps(fn) · def wrapper(*args, **kwargs): ...     # greet.__wrapped__ is the original", m: ["wraps(fn)(wrapper)","name, doc, annotations are copied; __wrapped__ points to fn","signature: (name: str) -> str"] },
    { tag: "THEORY", n: "When it runs", h: "Which part runs at import, and which at each call?", 
      p: ["A decorator **runs once, when the decorated `def` executes**, which for module-level functions means at **import time**. The wrapper runs **every time the function is called**. Code in the decorator body but outside the wrapper (registering the function, reading configuration, printing) happens during import, before `main()` ever runs. If you import a module twice, the second import does nothing, so the decorator does not run again.",
          "This distinction matters: registration decorators (Flask’s `@app.route`, Celery’s `@app.task`, pytest fixtures) rely on import-time execution; expensive work placed in the decorator body slows every import; and a decorator that reads an environment variable at import time will not see later changes. Put per-call logic inside the wrapper. A test that wants to change such a setting comes too late, since the import has already happened."],
      c: ["key","Body of the decorator: once, at the definition. Body of the wrapper: at every call."], on: ["deco"], o: {"mem":{"l":"When it runs","c":["import app","each @register runs now","the registry is full before main() starts"],"hl":[2]}},
      f: [["deco","mem","good","each @register runs now"]], note: "def register(fn): print(\"import time\"); return fn    # prints when the module is imported", m: ["import app","each @register runs now","the registry is full before main() starts"] },
    { tag: "CONCEPT", n: "Where state lives", h: "Where do you put a counter?", 
      p: ["The two times answer a second question too. A variable in the **body of the decorator** is made once per decorated function, and lives as long as the function: the right place for a counter, a cache, a lock. A variable in the **wrapper** is new at each call: the place for a start time or a result. A variable in the **module** is shared by all decorated functions: right for a registry, wrong for a cache, since `f(1)` and `g(1)` would use the same entry.",
          "For the counter you have two ways. With `calls = 0` in the decorator the wrapper needs `nonlocal calls`, since `+= 1` is an assignment. Or you attach it to the wrapper, `wrapper.calls = 0`, and write `wrapper.calls += 1`. Then the number is visible from outside, as `greet.calls`. With threads, neither is exact: `+= 1` is a read and a write, and between the two another thread may run. If each call must be counted, take a `Lock`, also made in the body of the decorator."],
      c: ["key","Decorator body = per function. Wrapper body = per call. Module = shared by all."], on: ["wrap"], o: {"mem":{"l":"Where state lives","c":["@counted on f and g","each has a counter of its own","f.calls 2, g.calls 1"],"hl":[2]}},
      f: [["wrap","mem","good","each has a counter of its own"]], note: "wrapper.calls = 0      # in the decorator;   wrapper.calls += 1      # in the wrapper", m: ["@counted on f and g","each has a counter of its own","f.calls 2, g.calls 1"] },
    { tag: "CONCEPT", n: "Stacking", h: "In which order do two decorators work?", 
      p: ["`@a @b def f(): ...` means `f = a(b(f))`: decorators are **applied bottom-up** (b wraps the original, a wraps b’s result). When called, control flows **top-down** through the layers: a’s wrapper runs first, calls b’s wrapper, which calls the original; results return back up through b then a. Think of a parcel: what is wrapped last is opened first.",
          "Order changes behaviour. `@cache` above `@retry` caches the final result after retries; `@retry` above `@cache` retries a cached call (which may return a cached failure… or never retry because the cache answered). In Flask, `@app.route` must be the **top** (outermost) decorator, with `@login_required` below it: `route` registers whatever function it receives, so it must receive the already-protected wrapper. Reason it out every time with `f = a(b(f))`."],
      c: ["key","Applied from the bottom up, called from the top down. Write `f = a(b(f))`, and the order is clear."], on: ["deco"], o: {"mem":{"l":"Stacking","c":["@cache over @retry","cache(retry(fetch))","a hit never reaches retry"],"hl":[2]}},
      f: [["deco","mem","good","cache(retry(fetch))"]], note: "@a · @b · def f()  ≡  f = a(b(f))   ·   call: a-wrapper → b-wrapper → f → back up", m: ["@cache over @retry","cache(retry(fetch))","a hit never reaches retry"] },
    { tag: "CONCEPT", n: "What it returns", h: "Must a decorator return a wrapper?", 
      p: ["A decorator may return the **same function** after side effects (registration: `def register(fn): REGISTRY[fn.__name__] = fn; return fn`), a **wrapper** (most common), an **object** (a class instance with `__call__`, like `functools.lru_cache` returns), or even a non-callable (`property` returns a descriptor). Returning the original function unchanged keeps it fast and introspectable; prefer that when you only need to record something.",
          "Since Python 3.9 any expression may stand behind the `@`: `@buttons[0].on_click` works, as does `@handlers[\"start\"]`. So the line above a function may calculate something, but keep it simple, for it is read by everybody. Decorators can also be applied to **classes** (`@dataclass`, `@total_ordering`): they receive the class and return a class. The third lesson of this module, “Class-Based Decorators & Decorating Classes”, is about that."],
      c: ["key","If you only want to note something, return the original function: no extra call, nothing lost."], on: ["deco"], o: {"mem":{"l":"What it returns","c":["@register","writes the function into a dict and returns it unchanged","no wrapper, no cost per call"],"hl":[2]}},
      f: [["deco","mem","good","writes the function into a dict and returns it unchanged"]], note: "def register(fn): HANDLERS[fn.__name__] = fn; return fn     # no wrapper at all", m: ["@register","writes the function into a dict and returns it unchanged","no wrapper, no cost per call"] },
    { tag: "PROBLEM", n: "Lazy functions", h: "Why does the timer show 0.000 s for a generator?", 
      p: ["A call of a **generator function** does not run its body. It returns a generator object at once, and the work is done later, by the `for` loop. A normal wrapper around it therefore measures almost nothing, its `try/except` never sees an error, and a transaction that it opens is closed before the first row is read. The same happens with an `async def` function: the call returns a coroutine, and the wrapper is finished before anything was awaited.",
          "For a generator the wrapper must be a generator too: `start = …`, then `yield from fn(*args, **kwargs)` in a `try`, then the clock in `finally`. Then it stays open as long as the loop runs. If a decorator is to work for both kinds, ask once, at decoration time: `inspect.isgeneratorfunction(fn)`, or `inspect.iscoroutinefunction(fn)` for async, and return the wrapper that fits. “Real-World Decorator Patterns”, the last lesson of this module, builds this for async functions."],
      c: ["warn","A wrapper sees only the call. With generators and coroutines the work begins after the call."], bad: ["wrap"], o: {"mem":{"l":"Lazy functions","c":["@timed def rows(): yield …","the call returns a generator at once","0.000 s, though the loop takes 2 s"],"hl":[2]}},
      f: [["wrap","mem","bad","the call returns a generator at once"]], note: "def wrapper(*args, **kwargs): · try: yield from fn(*args, **kwargs) · finally: stop_clock()", m: ["@timed def rows(): yield …","the call returns a generator at once","0.000 s, though the loop takes 2 s"] },
    { tag: "SOLUTION", n: "Unwrapping", h: "How do you test the function without its decorators?", 
      p: ["With `wraps` in place, `inspect.unwrap(f)` follows `__wrapped__` to the innermost function, and `f.__wrapped__` gives one level. In tests this lets you check pure logic without the slow or stateful layer (`fetch.__wrapped__(...)` skips retry and caching). Three layers need `__wrapped__` three times, or `unwrap` once. It works only if each of the layers was made with `wraps`.",
          "Be careful not to rely on unwrapping in production paths: the decorator usually exists for a reason (authorization, transactions). And note that decorators applied with `@` cannot be “removed” later; if you need a toggle, check a flag inside the wrapper. A test sets the flag to off, and the same function runs without the layer."],
      c: ["key","`inspect.unwrap(f)` reaches the undecorated function, if every layer used `wraps`."], on: ["orig"], o: {"mem":{"l":"Unwrapping","c":["inspect.unwrap(fetch)","follows __wrapped__ layer by layer","the raw function, without retry and cache"],"hl":[2]}},
      f: [["orig","mem","good","follows __wrapped__ layer by layer"]], note: "raw = inspect.unwrap(fetch)   # no retry, no cache in a unit test", m: ["inspect.unwrap(fetch)","follows __wrapped__ layer by layer","the raw function, without retry and cache"] },
    { tag: "VERSION", n: "@deprecated", h: "How do you mark a function as old?", v: "Python 3.13", 
      p: ["An example from the standard library which uses everything so far. Since 3.13 `@warnings.deprecated(\"use connect() instead\")` marks a function or a class as old. A call gives a `DeprecationWarning` with your text. At the same time type checkers know this decorator and strike the name through in the editor, **before** anything runs. That was not possible with a decorator of your own, since a type checker cannot know what it is meant to say.",
          "Before 3.13 everybody wrote this decorator, and you may have to keep doing it in a library for older versions. The one interesting detail is `stacklevel=2`: it makes the warning point to the line of the **caller**, and not to the wrapper, where nobody can repair anything. By default Python shows DeprecationWarnings only if they are caused in `__main__`, and pytest shows them all. So run your tests with `-W error::DeprecationWarning`, and old calls are found early."],
      c: ["key","`@warnings.deprecated(\"…\")` (3.13) warns at run time and in the editor. Your own needs `stacklevel=2`."], on: ["deco"], o: {"mem":{"l":"@deprecated","c":["old_connect()","the wrapper warns, then calls the function","the warning points to the line of the caller"],"hl":[2]}},
      f: [["deco","mem","good","the wrapper warns, then calls the function"]], note: "@warnings.deprecated(\"use connect() instead\") · def old_connect(): ...", m: ["old_connect()","the wrapper warns, then calls the function","the warning points to the line of the caller"] },
    { tag: "CASE", n: "Common bugs", h: "Which six bugs do you look for first?", 
      p: ["Go through this list when a decorated function misbehaves. (1) It always returns None: the wrapper lacks the `return`. (2) “'str' object is not callable”: the decorator ends with `return wrapper()`, so the function ran once at import, and the name is bound to its result. (3) “takes 1 positional argument but 2 were given”: the wrapper has a fixed signature. (4) Everything is called `wrapper`: no `wraps`.",
          "(5) Two functions influence each other: the state lies in the module and not in the body of the decorator. (6) A timer shows zero, or an error is not caught: the function is a generator or a coroutine. Most of these appear in no test that only checks the normal result. So test a decorator with a tiny function of your own: result, keyword arguments, name and signature, an exception, and two functions side by side. Five short tests, and the decorator can be trusted everywhere."],
      c: ["warn","Return the result, return `wrapper` without brackets, forward everything, use `wraps`, one state per function."], bad: ["wrap"], o: {"mem":{"l":"Common bugs","c":["'str' object is not callable","return wrapper() ran the function at import","remove the brackets"],"hl":[2]}},
      f: [["wrap","mem","bad","return wrapper() ran the function at import"]], note: "return wrapper()  ✗   ·   def wrapper(x)  ✗   ·   fn(*args)  without return  ✗", m: ["'str' object is not callable","return wrapper() ran the function at import","remove the brackets"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["A decorator is a function that takes a function and returns what the name shall mean from now on. Usually that is a wrapper: a closure over `fn` which accepts everything, forwards everything and returns the result. `wraps` gives it the identity of the original. The body of the decorator runs once, at the definition, and holds the state; the wrapper runs at each call. Stacked decorators are wrapped from below and called from above.",
          "If you are unsure, rewrite the `@` line by hand as `f = a(b(f))` and read it like any other code; most riddles are solved by that alone. One thing is still missing: `@retry(3)` or `@route(\"/users\")` have arguments. There the part behind the `@` is a **call**, which first has to produce the decorator. So one more function is needed around it, and the next lesson builds it: three levels, each with its own time."],
      c: ["key","Three ideas: functions as objects, a closure, and forwarding the call."], on: ["orig"], o: {"mem":{"l":"Recap","c":["@a @b def f","f = a(b(f))","no magic left"],"hl":[2]}},
      f: [["orig","mem","good","f = a(b(f))"]], note: "Three ideas: first-class functions + closures + forwarding.", m: ["@a @b def f","f = a(b(f))","no magic left"],
      table: [["Fact","Detail"],["@d over f","f = d(f)"],["Wrapper","closure, *args/**kwargs, returns fn’s result"],["wraps","name, doc, qualname, annotations, __dict__, __wrapped__"],["Timing","decorator at import, wrapper per call"],["Stacking","apply bottom-up, call top-down"],["Returns","wrapper, same fn, object or descriptor"],["State","decorator body: per function · wrapper: per call"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools, inspect, time

def timed(fn):
    print(f"decorating {fn.__name__} (import time)")
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            took = time.perf_counter() - start
            print(f"{fn.__name__} measured:", took >= 0)
    return wrapper

def shout(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        print("  shout: before")
        result = fn(*args, **kwargs).upper()
        print("  shout: after")
        return result
    return wrapper

@timed          # applied second (outer)
@shout          # applied first (inner)
def greet(name: str, punctuation: str = "!") -> str:
    "Greet someone."
    print("    greet runs")
    return f"hi {name}{punctuation}"

print(greet("ada"))
print(greet.__name__, "|", greet.__doc__, "|", inspect.signature(greet))
print("unwrapped:", inspect.unwrap(greet)("raw"))`, out: `decorating greet (import time)
  shout: before
    greet runs
  shout: after
greet measured: True
HI ADA!
greet | Greet someone. | (name: str, punctuation: str = '!') -> str
    greet runs
unwrapped: hi raw!
` },
  codes: [{ title: 'PYTHON', name: "state_and_lazy.py", src: `import functools, time

def counted(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return fn(*args, **kwargs)
    wrapper.calls = 0                  # one counter per decorated function
    return wrapper

@counted
def f(): pass
@counted
def g(): pass
f(); f(); g()
print("calls:", f.calls, g.calls)

def naive_timer(fn):
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            wrapper.seconds = time.perf_counter() - start
    return wrapper

def generator_timer(fn):
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            yield from fn(*args, **kwargs)
        finally:
            wrapper.seconds = time.perf_counter() - start
    return wrapper

def rows():
    for n in range(3):
        time.sleep(0.03)               # the work happens in the loop
        yield n
for timer in (naive_timer, generator_timer):
    timed_rows = timer(rows)
    result = list(timed_rows())
    print(timer.__name__, result, "saw the work:", timed_rows.seconds > 0.05)

def hasty(fn):
    def wrapper(): return fn()
    return wrapper()                   # the brackets are the bug
@hasty
def hello(): return "hi"
try:
    hello()
except TypeError as e:
    print("hasty:", e)`, out: `calls: 2 1
naive_timer [0, 1, 2] saw the work: False
generator_timer [0, 1, 2] saw the work: True
hasty: 'str' object is not callable
` }],
  quiz: [["@a @b def f() is equivalent to…",["f = b(a(f))","f = a(b(f))","f = a(f); f = b(f)"],1,"Applied bottom-up."],["A counter for each decorated function belongs…",["In the module","In the wrapper body","In the decorator body or on the wrapper object"],2,"The decorator body runs once per function."],["A normal timing wrapper around a generator function measures…",["Almost nothing","The whole loop","The first item"],0,"The call only creates the generator."]],
  cheat: ["`@d` over `def f` = `f = d(f)`, once, at the definition (for a module: at import).","Wrapper: `def wrapper(*args, **kwargs)`, and `return fn(*args, **kwargs)`.","`@functools.wraps(fn)`: name, doc, annotations, `__dict__`, `__wrapped__` (signature, unwrap).","`@a @b def f` = `a(b(f))`: applied bottom-up, called top-down. `@app.route` outermost.","State: decorator body = per function, wrapper = per call, module = shared by all.","Registration: return the original function, no wrapper needed.","Generators and coroutines: the work starts after the call; the wrapper must be one too.","Tests: `inspect.unwrap(f)`. Old functions: `@warnings.deprecated(\"…\")` (3.13)."],
}),
/* == end decorator-basics == */
/* == decorator-arguments == */
'decorator-arguments': lesson({
  min: 34,
  learn: ["Write decorator factories with three levels","Say when each level runs and how long its variables live","Support both `@deco` and `@deco(...)`","Read the arguments of a call by name with `signature.bind`","Let wrong settings fail at import","Make a decorator controllable and testable"],
  met: ["Input", "Operation", "Result"],
  boxes: [["fac","Factory","gear","retry(times=3)"],["deco","Decorator","layers","deco(fn)"],["wrap","Wrapper","code","wrapper(*a, **k)"],["fn","Function","flag","the original"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Settings", h: "How do you tell a decorator what to do?", 
      p: ["A call over the network fails now and then, and `@retry` tries it again, three times. For another function you want five attempts, and only for connection errors. So you want to write `@retry(times=5, on=(ConnectionError,))`. Look at what stands behind the `@`: an expression, and Python uses its **value** as the decorator. Here the expression is a call. Hence `retry(times=5)` must return a decorator, and only this decorator receives the function.",
          "This gives three functions, one inside the other. The outer one takes the settings and is called a **decorator factory**. The middle one is the decorator you know: it takes the function. The inner one is the wrapper: it takes the arguments of each call. The name `fetch` finally points to the wrapper, as before. Nothing in the language is new, there is only one call more: `fetch = retry(times=5)(fetch)`."],
      c: ["key","`@retry(times=5)` means `fetch = retry(times=5)(fetch)`: a factory that returns a decorator."], on: ["fac"], o: {"mem":{"l":"Settings","c":["@retry(times=5)","retry(times=5) → deco;  deco(fetch) → wrapper","fetch is the wrapper"],"hl":[2]}},
      f: [["fac","mem","good","retry(times=5) → deco;  deco(fetch) → wrapper"]], note: "@retry(times=5) · def fetch(): ...      ≡      fetch = retry(times=5)(fetch)", m: ["@retry(times=5)","retry(times=5) → deco;  deco(fetch) → wrapper","fetch is the wrapper"] },
    { tag: "CONCEPT", n: "Three levels", h: "How do you write it down?", 
      p: ["Write it from the inside to the outside. First the wrapper, as if the settings were there already: a loop over `range(1, times + 1)`, in it `try: return fn(*args, **kwargs)`, and `except on:` raises again if it was the last attempt. Around it comes `def deco(fn):` with `return wrapper`, and around that `def retry(times=3, on=(Exception,)):` with `return deco`. Each level ends with the `return` of the next one. If one of them is missing, the name becomes None.",
          "The wrapper uses three variables that are not its own: `fn` from the middle level, `times` and `on` from the outer one. All of them come through closure cells. `functools.wraps(fn)` still stands directly above the wrapper, since only there both functions are known. And give the three levels the same names everywhere in your project: the name of the factory, `deco`, `wrapper`. Then everybody sees at a glance which level a line belongs to."],
      c: ["key","Three levels, three returns: factory → `deco` → `wrapper`. `wraps` stands above the wrapper."], on: ["fac"], o: {"mem":{"l":"Three levels","c":["fetch()","wrapper sees fn, times and on through cells","attempt 1, attempt 2, result"],"hl":[2]}},
      f: [["fac","mem","good","wrapper sees fn, times and on through cells"]], note: "def retry(times=3): · def deco(fn): · def wrapper(*a, **k): ... · return wrapper · return deco", m: ["fetch()","wrapper sees fn, times and on through cells","attempt 1, attempt 2, result"] },
    { tag: "THEORY", n: "Lifetimes", h: "How long do the variables of each level live?", 
      p: ["Each level has its time. The body of the **factory** runs once for each `@retry(...)` line, at the definition. The body of **deco** runs once for each function that is decorated, directly afterwards. The body of the **wrapper** runs at every call. Normally the first two run together, one factory call for one function. But if you store a decorator, `slow = retry(times=10)`, and use `@slow` on five functions, the factory has run once and `deco` five times.",
          "So the place decides who shares something. A cache in `deco` belongs to one function. The same cache one level higher, in the factory, is shared by all five functions decorated with `@slow`, and then `f(1)` gets the result of `g(1)`: a bug which you never see with a single function. Put settings into the factory, everything that belongs to a function (cache, counter, signature, lock) into `deco`, and everything for one call into the wrapper."],
      c: ["key","Factory: settings. `deco`: state per function. Wrapper: state per call."], on: ["deco"], o: {"mem":{"l":"Lifetimes","c":["slow = retry(10); @slow on f and g","factory once, deco twice","state in deco: separate. In the factory: shared"],"hl":[2]}},
      f: [["deco","mem","good","factory once, deco twice"]], note: "def deco(fn): cache = {}   # one per function · def wrapper(*a): start = clock()   # one per call", m: ["slow = retry(10); @slow on f and g","factory once, deco twice","state in deco: separate. In the factory: shared"] },
    { tag: "THEORY", n: "Two factories", h: "In which order do @a(1) and @b(2) run?", 
      p: ["With plain decorators you learnt: applied from the bottom up. With factories there is a first phase before that. Python evaluates the expressions behind the `@` **from the top down**: first `a(1)`, then `b(2)`. Only then the function is created, and the two decorators that have come out are applied **from the bottom up**: first that of `b`, then that of `a`. And at a call, the wrapper of `a` runs first, as always.",
          "Usually you notice none of this, since a factory only remembers its settings. It matters if a factory does something: opens a connection, checks a licence, takes the next number from a counter. So a factory should have no effects besides checking its arguments. For reading code the formula is enough: `f = a(1)(b(2)(f))`. Calculate it like any expression: the calls of `a` and `b` on the left come first, and the function goes through from the inside to the outside."],
      c: ["key","Factories run from the top down, decorators from the bottom up, wrappers from the top down."], on: ["fac"], o: {"mem":{"l":"Two factories","c":["@a(1) over @b(2)","a(1), b(2), then deco of b, deco of a","call: wrapper a → wrapper b → f"],"hl":[2]}},
      f: [["fac","mem","good","a(1), b(2), then deco of b, deco of a"]], note: "@a(1) · @b(2) · def f()   ≡   f = a(1)(b(2)(f))", m: ["@a(1) over @b(2)","a(1), b(2), then deco of b, deco of a","call: wrapper a → wrapper b → f"] },
    { tag: "PROBLEM", n: "Forgot ()", h: "What happens with @retry without brackets?", 
      p: ["Then Python calls `retry(fetch)`. The function lands in the first parameter: `times` is now a function. No error yet. The factory returns `deco`, and the name `fetch` points to `deco`. Only when somebody calls `fetch()`, perhaps days later, you read “missing 1 required positional argument: 'fn'”, and nothing in this text speaks of forgotten brackets. The opposite case, `@timed()` with a plain decorator, at least fails at once, at import.",
          "Protect the user of your decorator. Make the settings keyword-only, `def retry(*, times=3)`: then `@retry` without brackets is a TypeError at import, “takes 0 positional arguments but 1 was given”. Or check it with a better text: `if callable(times): raise TypeError(\"write @retry() with brackets\")`. The third possibility is to allow both forms, as `dataclass` and `pytest.fixture` do. That costs one more line and is the next step."],
      c: ["warn","Without brackets the function lands in the first setting, and the error comes only at the first call."], bad: ["fac"], o: {"mem":{"l":"Forgot ()","c":["@retry, no brackets","retry(fetch): times is the function, the result is deco","fetch() → missing argument 'fn'"],"hl":[2]}},
      f: [["fac","mem","bad","retry(fetch): times is the function, the result is deco"]], note: "def retry(*, times=3): ...      # @retry without brackets → TypeError at import", m: ["@retry, no brackets","retry(fetch): times is the function, the result is deco","fetch() → missing argument 'fn'"] },
    { tag: "SOLUTION", n: "Both forms", h: "How does one decorator work with and without brackets?", 
      p: ["The standard pattern makes the function the first **optional** parameter and all configuration **keyword-only**: `def log(fn=None, *, prefix=\"call\"): def deco(f): @functools.wraps(f) def wrapper(*a, **k): ... return wrapper return deco(fn) if fn is not None else deco`. That is the whole trick: one parameter which either is the function or is missing, and one line at the end which decides.",
          "`@log` calls `log(fn)` → decorates immediately. `@log(prefix=\">>\")` calls `log(prefix=\">>\")` with `fn=None` → returns `deco`. The keyword-only `*` is essential: it makes `@log(\">>\")` a TypeError instead of silently treating the string as the function. This is how libraries like `pytest.fixture` and `dataclasses.dataclass` accept both forms. A factory whose settings are all required does not need this: there nobody forgets the brackets, since the import fails at once."],
      c: ["key","`def log(fn=None, *, prefix=\"call\")`, and at the end `return deco(fn) if fn is not None else deco`."], on: ["fac"], o: {"mem":{"l":"Both forms","c":["@log · @log(prefix=\">>\")","fn is the function · fn is None","deco(fn) · deco"],"hl":[2]}},
      f: [["fac","mem","good","fn is the function · fn is None"]], note: "def log(fn=None, *, prefix=\"call\"): ... return deco(fn) if fn is not None else deco", m: ["@log · @log(prefix=\">>\")","fn is the function · fn is None","deco(fn) · deco"] },
    { tag: "CONCEPT", n: "Reading arguments", h: "How do you find user_id in *args?", 
      p: ["Decorators often need a specific argument: validate `user_id`, include `account_id` in a log line, build a cache key. Grabbing `args[0]` breaks when the caller uses keywords. The robust approach binds the call to the original signature: `sig = inspect.signature(fn)` (computed once in `deco`), then in the wrapper `bound = sig.bind(*args, **kwargs); bound.apply_defaults(); user_id = bound.arguments[\"user_id\"]`.",
          "Binding also validates the call (missing or extra arguments raise TypeError before your logic runs). Compute the signature once per function (in `deco`), not on every call, because `inspect.signature` is relatively slow. For a hot function even `bind` may cost too much; then let the decorated function hand over the value by itself, or agree on a fixed first parameter."],
      c: ["key","`inspect.signature(fn)` once in `deco`, `sig.bind(*args, **kwargs)` in the wrapper, then read by name."], on: ["wrap"], o: {"mem":{"l":"Reading arguments","c":["pay(7, amount=5)","bind: user_id → 7, amount → 5, defaults filled in","bound.arguments[\"user_id\"] is 7"],"hl":[2]}},
      f: [["wrap","mem","good","bind: user_id → 7, amount → 5, defaults filled in"]], note: "b = sig.bind(*args, **kwargs); b.apply_defaults(); b.arguments[\"user_id\"]", m: ["pay(7, amount=5)","bind: user_id → 7, amount → 5, defaults filled in","bound.arguments[\"user_id\"] is 7"] },
    { tag: "SOLUTION", n: "Fail early", h: "Which mistakes can you report at import?", 
      p: ["Two of your three levels run at import, and that is a gift: what you check there fails when the program starts, and not on the first request on Saturday night. The factory checks the **settings**: `times` at least 1, `on` contains only exception classes, the role exists. `deco` checks the **function**: does it have the parameter `user` that the wrapper will need? Is it a coroutine function, though this decorator can only do normal ones?",
          "The example is `@require(role=\"admin\")`. `deco` reads the signature, and if `user` is missing, it raises a TypeError with the name of the function. The wrapper then has just one job: find the user in the call, compare the roles, and raise PermissionError or go on. A nice side effect: your tests need no case for a wrong setting, because the import of the module already is this test. And the message should say what to write instead."],
      c: ["key","Check settings in the factory and the function in `deco`. Mistakes then fail at import."], on: ["fac"], o: {"mem":{"l":"Fail early","c":["@require(role=\"admin\") on a function without user","deco sees the signature","TypeError at import, with the function’s name"],"hl":[2]}},
      f: [["fac","mem","good","deco sees the signature"]], note: "if \"user\" not in sig.parameters: raise TypeError(f\"{fn.__name__} needs a 'user' parameter\")", m: ["@require(role=\"admin\") on a function without user","deco sees the signature","TypeError at import, with the function’s name"] },
    { tag: "CONCEPT", n: "Controls", h: "How does the caller reach the cache inside?", 
      p: ["Because the wrapper is an object, you can attach attributes that give callers control: `wrapper.calls = []` (metrics), `wrapper.cache_clear = cache.clear` (like `lru_cache`), `wrapper.disable = lambda: …`. Callers then write `fetch.cache_clear()` in tests. The caller does not need to know how the decorator works inside, only these few names, and they belong in the docstring of the decorator.",
          "Choose the names as in the standard library, then nobody has to learn them: `cache_clear()`, `cache_info()`, `calls`, `reset()`. Do not hang on the mutable dict itself, for then callers change it. Note that `wraps` merges the `__dict__` of the inner function into the outer wrapper: if `fetch` has two decorators, `fetch.cache_clear` still works, though the cache is the inner one. If the wrapper gets more than two or three such attributes, it wants to be an object with methods, and the next lesson shows that form."],
      c: ["key","Hang small functions on the wrapper: `cache_clear`, `reset`. Use the names of the standard library."], on: ["wrap"], o: {"mem":{"l":"Controls","c":["fetch.cache_clear()","an attribute of the wrapper, a method of its dict","the next call asks again"],"hl":[2]}},
      f: [["wrap","mem","good","an attribute of the wrapper, a method of its dict"]], note: "wrapper.cache_clear = cache.clear;  wrapper.calls = 0;  return wrapper", m: ["fetch.cache_clear()","an attribute of the wrapper, a method of its dict","the next call asks again"] },
    { tag: "SOLUTION", n: "Testable", h: "How do you test a retry without waiting?", 
      p: ["A `retry` with a pause of 1, 2 and 4 seconds would make each test seven seconds long, and a limiter “5 per minute” cannot be tested at all in this way. So make time itself a setting: `def retry(*, times=3, base=1.0, sleep=time.sleep)`, and for a limiter `clock=time.monotonic`. Production never mentions them. A test passes `sleep=pauses.append` and gets a list with all the pauses, `[1.0, 2.0]`, in no time.",
          "That is better than patching `time.sleep` from outside: a patch has to know where your decorator looks the name up, and a default value has been fixed since the import, so a patch of `time.sleep` no longer reaches it. Test the decorator itself with a tiny function that fails twice and then succeeds, and check three things: the result, the number of calls, and the pauses. Test the decorated functions separately, through `__wrapped__`."],
      c: ["key","Hand in `sleep` and `clock` as settings with a default. Then tests take no time."], on: ["fac"], o: {"mem":{"l":"Testable","c":["retry(times=3, base=1.0, sleep=pauses.append)","fails, fails, succeeds","pauses == [1.0, 2.0]"],"hl":[2]}},
      f: [["fac","mem","good","fails, fails, succeeds"]], note: "def retry(*, times=3, base=1.0, sleep=time.sleep): ...", m: ["retry(times=3, base=1.0, sleep=pauses.append)","fails, fails, succeeds","pauses == [1.0, 2.0]"] },
    { tag: "THEORY", n: "Without the @", h: "Can you use a factory without the @?", 
      p: ["A decorator factory is **partial application** of a two-argument idea, `decorate(config, fn)`, split into `factory(config)(fn)`. Functional programmers call this **currying**. You could even build one with `functools.partial`: `retry = lambda **cfg: partial(_retry, **cfg)` where `_retry(fn, *, times, exceptions)` returns the wrapper. So nobody forces you to write three levels by hand; they are only the most usual way to remember the settings.",
          "Since it is only a call, you can also use it for functions that you have not written: `get = retry(times=5)(requests.get)`. The library stays as it is, and your name `get` has the retries. In the same way you choose the settings at run time, `fetch = retry(times=cfg.retries)(fetch)`, in a function that builds the application. And you can give a ready-made decorator a name: `db_retry = retry(times=5, on=(OperationalError,))`, then write `@db_retry` everywhere, and the policy stands in one place."],
      c: ["key","`factory(settings)(fn)` works with any function and at any time. Name frequent settings: `@db_retry`."], on: ["fac"], o: {"mem":{"l":"Without the @","c":["db_retry = retry(times=5)","a ready decorator with its settings","@db_retry on twenty functions"],"hl":[2]}},
      f: [["fac","mem","good","a ready decorator with its settings"]], note: "db_retry = retry(times=5, on=(OperationalError,)) · @db_retry · def load(): ...", m: ["db_retry = retry(times=5)","a ready decorator with its settings","@db_retry on twenty functions"] },
    { tag: "CASE", n: "Rate limit", h: "How do you build “2 calls per second, for each user”?", 
      p: ["Now all parts at once. `@limit(calls=2, per=1.0, key=\"user_id\")`. The **factory** takes the settings, checks `calls >= 1` and has `clock=time.monotonic`. **deco** reads the signature, checks that the parameter `user_id` exists, and makes the state: a dict from user to a deque of times. The **wrapper** finds the user with `bind`, removes the times older than `per`, and if there are still two left, it raises `TooManyCalls`. Otherwise it notes the time and calls the function.",
          "Then ask the questions of a code review. Does the dict grow for ever? Yes, one entry per user, so remove empty deques. Threads? Checking and noting are two steps, so a lock around both. Several processes? Each has its own dict, so with four workers a user gets four times as much; then the state has to go to Redis. The module “Rate Limiter” does this in detail. Here the form counts: settings, state per function, work per call."],
      c: ["key","Settings in the factory, state and signature in `deco`, the decision in the wrapper."], on: ["wrap"], o: {"mem":{"l":"Rate limit","c":["user 7 calls three times in a second","two times in the deque","the third: TooManyCalls. User 8 is not affected"],"hl":[2]}},
      f: [["wrap","mem","good","two times in the deque"]], note: "@limit(calls=2, per=1.0, key=\"user_id\") · def send(user_id, text): ...", m: ["user 7 calls three times in a second","two times in the deque","the third: TooManyCalls. User 8 is not affected"] },
    { tag: "TRADE-OFF", n: "Wrong tool", h: "When should it not be a decorator?", 
      p: ["A decorator fixes a behaviour for **all** calls of a function, and it does so at the definition. Sometimes that is too much. If only three lines need the lock or the transaction, use a context manager: `with transaction():`. If one caller wants five attempts and another none, the policy belongs to the call: `call_with_retry(fetch, times=5)`, or a parameter. If the setting is only known at run time, a decorator at import comes too early.",
          "And count the layers. Four decorators above a function of five lines mean: the reader sees the five lines, and the behaviour lies in the four. A debugger steps through each wrapper, a traceback shows them all. Keep decorators for things that do not belong to the task of the function: logging, measuring, rights, retries, caching. What belongs to the task, such as the discount for a customer, should stand visibly in the body."],
      c: ["key","All calls and not part of the task → decorator. A few lines → context manager. Different per call → parameter."], on: ["fn"], o: {"mem":{"l":"Wrong tool","c":["only the last three lines need a lock","with lock:","no decorator"],"hl":[2]}},
      f: [["fn","mem","good","with lock:"]], note: "with transaction(): ...      # for a part   ·   @transactional      # for the complete function", m: ["only the last three lines need a lock","with lock:","no decorator"] },
    { tag: "RECAP", n: "Recap", h: "What belongs to which level?", 
      p: ["Three functions, three times, three tasks. The factory runs at the definition, takes the settings, checks them and remembers them. `deco` runs directly afterwards, takes the function, reads its signature and makes the state that belongs to it. The wrapper runs at each call, finds its arguments with `bind`, does the work and returns the result. If something has the wrong lifetime, it is on the wrong level, and you only need to move it.",
          "For your users: settings by keyword only, a clear error if the brackets are missing, or both forms. Small controls on the wrapper, and `sleep` and `clock` as settings, so that tests are fast. If a decorator has many settings and much state, three nested functions become hard to read. Then a class does the same: `__init__` takes the settings or the function, and `__call__` does the work. That is the next lesson, with a trap that hits every class of this kind."],
      c: ["key","Settings → factory. Per function → `deco`. Per call → wrapper."], on: ["fac"], o: {"mem":{"l":"Recap","c":["cache shared by mistake?","it lies in the factory","move it into deco"],"hl":[2]}},
      f: [["fac","mem","good","it lies in the factory"]], note: "Three levels, each a closure, each with a clear lifetime.", m: ["cache shared by mistake?","it lies in the factory","move it into deco"],
      table: [["Topic","Rule"],["Shape","factory(config) → deco(fn) → wrapper(*a, **k)"],["Lifetimes","factory/deco: per function; wrapper: per call"],["Both syntaxes","fn=None + keyword-only config"],["Arguments","inspect.signature(fn).bind, computed once"],["Fail early","validate config and signature in deco"],["Controls","attributes on wrapper (cache_clear)"],["Order of two factories","factories top-down, decorators bottom-up"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools, inspect

def retry(times=3, exceptions=(Exception,)):
    if callable(times):
        raise TypeError("use @retry() with parentheses")
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except exceptions as e:
                    print(f"  attempt {attempt} failed: {e}")
                    if attempt == times:
                        raise
        return wrapper
    return deco

calls = 0
@retry(times=3, exceptions=(ConnectionError,))
def fetch():
    global calls
    calls += 1
    if calls < 3:
        raise ConnectionError("network down")
    return "data"
print(fetch(), "after", calls, "calls")

def log(fn=None, *, prefix="call"):
    def deco(f):
        @functools.wraps(f)
        def wrapper(*a, **k):
            print(prefix, f.__name__, a, k)
            return f(*a, **k)
        return wrapper
    return deco(fn) if fn is not None else deco

@log
def add(a, b): return a + b
@log(prefix=">>")
def mul(a, b): return a * b
print(add(2, 3), mul(a=4, b=5))

class User:
    def __init__(self, roles): self.roles = roles

def require(*, role):
    def deco(fn):
        sig = inspect.signature(fn)
        if "user" not in sig.parameters:
            raise TypeError(f"{fn.__name__} needs a 'user' parameter")
        @functools.wraps(fn)
        def wrapper(*a, **k):
            user = sig.bind(*a, **k).arguments["user"]
            if role not in user.roles:
                raise PermissionError(f"needs role {role!r}")
            return fn(*a, **k)
        return wrapper
    return deco

@require(role="admin")
def delete_account(account_id, user):
    return f"deleted {account_id}"

print(delete_account(7, user=User({"admin"})))
try:
    delete_account(7, User({"viewer"}))
except PermissionError as e:
    print("refused:", e)`, out: `  attempt 1 failed: network down
  attempt 2 failed: network down
data after 3 calls
call add (2, 3) {}
>> mul () {'a': 4, 'b': 5}
5 20
deleted 7
refused: needs role 'admin'
` },
  codes: [{ title: 'PYTHON', name: "limiter.py", src: `import functools, inspect
from collections import deque

class TooManyCalls(Exception): pass

def limit(*, calls, per, key, clock):
    if calls < 1:
        raise ValueError("calls must be at least 1")          # wrong setting: at import
    def deco(fn):
        sig = inspect.signature(fn)
        if key not in sig.parameters:
            raise TypeError(f"{fn.__name__} has no parameter {key!r}")
        seen = {}                                             # state per function
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            who = sig.bind(*args, **kwargs).arguments[key]
            now = clock()
            times = seen.setdefault(who, deque())
            while times and now - times[0] >= per:
                times.popleft()
            if len(times) >= calls:
                raise TooManyCalls(who)
            times.append(now)
            return fn(*args, **kwargs)
        wrapper.reset = seen.clear                            # a control for the caller
        return wrapper
    return deco

now = 0.0                                                     # a clock for the test
two_per_second = functools.partial(limit, calls=2, per=1.0, clock=lambda: now)

@two_per_second(key="user_id")
def send(user_id, text):
    return f"sent to {user_id}"

print(send(7, "a"), "|", send(text="b", user_id=7), "|", send(8, "c"))
try:
    send(7, "d")
except TooManyCalls as e:
    print("refused: user", e)
now = 1.5
print("later:", send(7, "e"))

try:
    @two_per_second(key="user")
    def post(user_id): pass
except TypeError as e:
    print("at import:", e)

def factory(name):
    print("factory", name, end=" · ")
    def deco(fn):
        print("deco", name, end=" · ")
        return fn
    return deco
@factory("a")
@factory("b")
def f(): pass
print("defined")`, out: `sent to 7 | sent to 7 | sent to 8
refused: user 7
later: sent to 7
at import: post has no parameter 'user'
factory a · factory b · deco b · deco a · defined
` }],
  quiz: [["@retry(times=5) def f(): …  is…",["f = retry(f, times=5)","f = retry(times=5)(f)","f = retry(times=5)"],1,"A factory returning a decorator."],["@a(1) above @b(2): which factory runs first?",["a, factories run top-down","b, like the decorators","It is not defined"],0,"The expressions are evaluated from the top, the decorators applied from the bottom."],["Robust way to read a “user” argument in a wrapper?",["args[0]","inspect.signature(fn).bind(*a, **k)","kwargs[\"user\"]"],1,"Works for positional and keyword calls."]],
  cheat: ["`@f(x)` over `def g` = `g = f(x)(g)`: factory → `deco` → `wrapper`.","Factory: settings. `deco`: state per function. Wrapper: per call.","`@a(1) @b(2)`: factories top-down, decorators bottom-up, wrappers top-down.","Both forms: `def d(fn=None, *, opt=…)` … `return deco(fn) if fn is not None else deco`.","Arguments by name: `sig = inspect.signature(fn)` once, then `sig.bind(*a, **k)`.","Check settings in the factory and the signature in `deco`: errors at import.","Controls: `wrapper.cache_clear`, `wrapper.reset`. Tests: hand in `sleep=` and `clock=`.","Foreign functions: `get = retry(times=5)(requests.get)`."],
}),
/* == end decorator-arguments == */
};
