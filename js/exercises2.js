// Exercises for modules 09-14 (same shape as exercises.js). Starters must fail their tests; solutions must pass.
export const EXERCISES2 = [
  { id: 'init-subclass-registry', lv: 'Metaprogramming', t: 'Self-registering handlers with __init_subclass__', lesson: 'init-subclass',
    goal: 'Make every subclass of `Handler` register itself in `Handler.registry` under the class keyword `kind=` (for example `class Csv(Handler, kind="csv")`). Reject subclasses that do not define a `handle` method with a `TypeError` at class-definition time. `Handler` itself must not be registered.',
    start: `class Handler:
    registry = {}

class Csv(Handler):
    def handle(self, data):
        return "csv:" + data

print(Handler.registry)`,
    tryit: ['Add `def __init_subclass__(cls, /, kind, **kw):` to `Handler` and call `super().__init_subclass__(**kw)`.', 'Store `Handler.registry[kind] = cls`.', 'Check `"handle" in vars(cls)` (or `callable(getattr(cls, "handle", None))`) and raise TypeError otherwise.', 'Change `Csv` to `class Csv(Handler, kind="csv")`.'],
    tests: `assert Handler.registry.get("csv") is Csv
assert Csv().handle("x") == "csv:x"
class Json(Handler, kind="json"):
    def handle(self, data): return "json:" + data
assert Handler.registry["json"] is Json
try:
    class Broken(Handler, kind="broken"):
        pass
    raise AssertionError("a subclass without handle() must raise TypeError")
except TypeError:
    pass
assert "broken" not in Handler.registry
assert Handler not in Handler.registry.values()`,
    sol: `class Handler:
    registry = {}

    def __init_subclass__(cls, /, kind, **kw):
        super().__init_subclass__(**kw)
        if not callable(getattr(cls, "handle", None)):
            raise TypeError(cls.__name__ + " must define handle()")
        Handler.registry[kind] = cls

class Csv(Handler, kind="csv"):
    def handle(self, data):
        return "csv:" + data` },

  { id: 'signature-typecheck', lv: 'Metaprogramming', t: 'A runtime type-checking decorator', lesson: 'introspection',
    goal: 'Write `@typechecked` that checks every argument against its annotation (only plain classes like `int`, `str`, `float`; ignore missing annotations) using `inspect.signature(...).bind` and `typing.get_type_hints`. Raise `TypeError` naming the parameter. Keep the function’s metadata with `functools.wraps`, and make defaults count too.',
    start: `import functools, inspect, typing

def typechecked(fn):
    return fn

@typechecked
def transfer(src: str, dst: str, amount: int, note="") -> str:
    return src + "->" + dst + ":" + str(amount)

print(transfer("a", "b", 5))
print(transfer("a", "b", "5"))   # should raise TypeError`,
    tryit: ['Compute `sig = inspect.signature(fn)` and `hints = typing.get_type_hints(fn)` once, outside the wrapper.', 'In the wrapper: `bound = sig.bind(*args, **kwargs); bound.apply_defaults()`.', 'For each `name, value in bound.arguments.items()`: if `name in hints and name != "return"` and `not isinstance(value, hints[name])`, raise `TypeError(f"{name} must be {hints[name].__name__}")`.'],
    tests: `assert transfer("a", "b", 5) == "a->b:5"
assert transfer(src="a", dst="b", amount=1) == "a->b:1"
try:
    transfer("a", "b", "5"); raise AssertionError("expected TypeError")
except TypeError as e:
    assert "amount" in str(e), e
try:
    transfer("a", 2, 5); raise AssertionError("expected TypeError")
except TypeError as e:
    assert "dst" in str(e), e
assert transfer.__name__ == "transfer"
assert "amount" in str(inspect.signature(transfer))`,
    sol: `import functools, inspect, typing

def typechecked(fn):
    sig = inspect.signature(fn)
    hints = typing.get_type_hints(fn)
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        bound = sig.bind(*args, **kwargs)
        bound.apply_defaults()
        for name, value in bound.arguments.items():
            expected = hints.get(name)
            if isinstance(expected, type) and not isinstance(value, expected):
                raise TypeError(f"{name} must be {expected.__name__}, got {type(value).__name__}")
        return fn(*args, **kwargs)
    return wrapper

@typechecked
def transfer(src: str, dst: str, amount: int, note="") -> str:
    return src + "->" + dst + ":" + str(amount)` },

  { id: 'safe-calc', lv: 'Metaprogramming', t: 'A safe formula evaluator (no eval)', lesson: 'introspection',
    goal: 'Implement `calc(expr, names)` that evaluates arithmetic formulas with `+ - * / **`, unary minus, numbers, parentheses and variables from `names`, by walking `ast.parse(expr, mode="eval")`. Anything else (calls, attributes, unknown names) must raise `ValueError`. The starter uses `eval`, which is unsafe.',
    start: `def calc(expr, names):
    return eval(expr, {}, names)     # unsafe!

print(calc("price * qty - 5", {"price": 20, "qty": 3}))`,
    tryit: ['Parse with `ast.parse(expr, mode="eval").body`.', 'Write a recursive `ev(node)` handling `ast.Constant` (int/float only), `ast.Name` (look up in names), `ast.BinOp` and `ast.UnaryOp`.', 'Map operator node types to functions with a dict: `{ast.Add: operator.add, ...}`.', 'Raise `ValueError` for any other node type.'],
    tests: `assert calc("price * qty - 5", {"price": 20, "qty": 3}) == 55
assert calc("-(2 + 3) ** 2", {}) == -25
assert calc("10 / 4", {}) == 2.5
for bad in ["__import__('os')", "x.real", "open('f')", "y + 1", "'a' * 3", "[1, 2]"]:
    try:
        calc(bad, {"x": 1})
        raise AssertionError("should reject " + bad)
    except ValueError:
        pass`,
    sol: `import ast, operator

BIN = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
       ast.Div: operator.truediv, ast.Pow: operator.pow}
UN = {ast.USub: operator.neg, ast.UAdd: operator.pos}

def calc(expr, names):
    def ev(node):
        if isinstance(node, ast.Constant) and type(node.value) in (int, float):
            return node.value
        if isinstance(node, ast.Name):
            if node.id not in names:
                raise ValueError("unknown name " + node.id)
            return names[node.id]
        if isinstance(node, ast.BinOp) and type(node.op) in BIN:
            return BIN[type(node.op)](ev(node.left), ev(node.right))
        if isinstance(node, ast.UnaryOp) and type(node.op) in UN:
            return UN[type(node.op)](ev(node.operand))
        raise ValueError("not allowed: " + type(node).__name__)
    try:
        tree = ast.parse(expr, mode="eval")
    except SyntaxError as e:
        raise ValueError(str(e))
    return ev(tree.body)` },

  { id: 'async-worker-pool', lv: 'Concurrency', t: 'A bounded async worker pool', lesson: 'async-patterns',
    goal: 'Implement `async def process_all(items, workers)` that processes every item with `handle(item)` using exactly `workers` worker tasks reading from an `asyncio.Queue(maxsize=workers)`. Return results **in input order**. Never run more than `workers` handles at once. Failed items (exceptions) must produce `None` instead of crashing everything.',
    start: `import asyncio

active = peak = 0
async def handle(x):
    global active, peak
    active += 1; peak = max(peak, active)
    await asyncio.sleep(0.01)
    active -= 1
    if x == 3:
        raise ValueError("bad item")
    return x * 10

async def process_all(items, workers):
    return await asyncio.gather(*(handle(x) for x in items))

print(await process_all(range(8), 2), "peak", peak)`,
    tryit: ['Create `q = asyncio.Queue(maxsize=workers)` and `results = [None] * len(items)`.', 'Each worker loops: `i, x = await q.get()`, `try: results[i] = await handle(x) except Exception: results[i] = None finally: q.task_done()`.', 'Start workers with `asyncio.create_task`, `await q.put((i, x))` for each item, then `await q.join()` and cancel the workers.'],
    tests: `import asyncio
peak = 0
items = list(range(10))
res = await process_all(items, 3)
assert res == [0, 10, 20, None, 40, 50, 60, 70, 80, 90], res
assert peak <= 3, "peak was " + str(peak)
peak = 0
assert await process_all([], 2) == []`,
    sol: `import asyncio

active = peak = 0
async def handle(x):
    global active, peak
    active += 1; peak = max(peak, active)
    await asyncio.sleep(0.01)
    active -= 1
    if x == 3:
        raise ValueError("bad item")
    return x * 10

async def process_all(items, workers):
    items = list(items)
    results = [None] * len(items)
    q = asyncio.Queue(maxsize=workers)

    async def worker():
        while True:
            i, x = await q.get()
            try:
                results[i] = await handle(x)
            except Exception:
                results[i] = None
            finally:
                q.task_done()

    tasks = [asyncio.create_task(worker()) for _ in range(workers)]
    for pair in enumerate(items):
        await q.put(pair)
    await q.join()
    for t in tasks:
        t.cancel()
    return results` },

  { id: 'timeout-retry', lv: 'Concurrency', t: 'Retry with timeouts and backoff (async)', lesson: 'asyncio-internals',
    goal: 'Write `async def call_with_retry(fn, attempts=3, timeout=0.05, base=0.001)`: await `fn()` inside `asyncio.timeout(timeout)`; on `TimeoutError` or `ConnectionError` wait `base * 2 ** attempt` and retry; after the last attempt re-raise the last error. Other exceptions must propagate immediately without retrying. Return the result on success.',
    start: `import asyncio

async def call_with_retry(fn, attempts=3, timeout=0.05, base=0.001):
    return await fn()

calls = 0
async def flaky():
    global calls
    calls += 1
    if calls < 3:
        await asyncio.sleep(1)       # hangs → should time out
    return "ok"

print(await call_with_retry(flaky), calls)`,
    tryit: ['Loop `for attempt in range(attempts):`.', 'Inside: `async with asyncio.timeout(timeout): return await fn()`.', '`except (TimeoutError, ConnectionError):` → if last attempt `raise`, else `await asyncio.sleep(base * 2 ** attempt)`.'],
    tests: `import asyncio, time
calls = 0
t = time.perf_counter()
assert await call_with_retry(flaky) == "ok" and calls == 3
assert time.perf_counter() - t < 0.5, "should not wait for the 1s sleeps"
n = {"c": 0}
async def always_down():
    n["c"] += 1
    raise ConnectionError("down")
try:
    await call_with_retry(always_down, attempts=4)
    raise AssertionError("expected ConnectionError")
except ConnectionError:
    assert n["c"] == 4, n
m = {"c": 0}
async def bug():
    m["c"] += 1
    raise KeyError("bug")
try:
    await call_with_retry(bug)
except KeyError:
    assert m["c"] == 1, "non-transient errors must not be retried"`,
    sol: `import asyncio

async def call_with_retry(fn, attempts=3, timeout=0.05, base=0.001):
    for attempt in range(attempts):
        try:
            async with asyncio.timeout(timeout):
                return await fn()
        except (TimeoutError, ConnectionError):
            if attempt == attempts - 1:
                raise
            await asyncio.sleep(base * 2 ** attempt)

calls = 0
async def flaky():
    global calls
    calls += 1
    if calls < 3:
        await asyncio.sleep(1)
    return "ok"` },

  { id: 'dedupe-fast', lv: 'Performance', t: 'From O(n²) to O(n)', lesson: 'performance',
    goal: '`first_duplicates(items)` returns the items that appear more than once, in order of their **second** appearance, each reported once. The starter is O(n²) and too slow for 12,000 items. Make it O(n) with a set (or dict) without changing results.',
    start: `def first_duplicates(items):
    out = []
    for i, x in enumerate(items):
        if x in items[:i] and x not in out:
            out.append(x)
    return out

print(first_duplicates([3, 1, 3, 2, 1, 3, 4]))   # [3, 1]`,
    tryit: ['Keep `seen = set()` and `reported = set()`.', 'For each x: if x in seen and x not in reported → append and add to reported; then add x to seen.', 'Membership in a set is O(1); slicing `items[:i]` is O(n) per step.'],
    tests: `import time
assert first_duplicates([3, 1, 3, 2, 1, 3, 4]) == [3, 1]
assert first_duplicates([]) == [] and first_duplicates([1, 2]) == []
assert first_duplicates(["a", "b", "b", "a"]) == ["b", "a"]
big = list(range(8000)) + list(range(7999, -1, -2))
t = time.perf_counter()
r = first_duplicates(big)
assert time.perf_counter() - t < 0.3, "too slow: still O(n^2)?"
assert r[:3] == [7999, 7997, 7995] and len(r) == 4000`,
    sol: `def first_duplicates(items):
    seen, reported, out = set(), set(), []
    for x in items:
        if x in seen and x not in reported:
            out.append(x)
            reported.add(x)
        seen.add(x)
    return out` },

  { id: 'weak-cache', lv: 'Performance', t: 'A cache that does not leak', lesson: 'memory-gc',
    goal: '`ImageCache.get(path)` loads an `Image` once and returns the same object while someone still uses it. The starter keeps every image alive forever. Use `weakref.WeakValueDictionary` so images disappear from the cache once no other reference exists.',
    start: `import gc

class Image:
    loads = 0
    def __init__(self, path):
        Image.loads += 1
        self.path = path

class ImageCache:
    def __init__(self):
        self._items = {}
    def get(self, path):
        if path not in self._items:
            self._items[path] = Image(path)
        return self._items[path]
    def __len__(self):
        return len(self._items)

cache = ImageCache()
a = cache.get("a.png"); b = cache.get("a.png")
print(a is b, Image.loads)
del a, b; gc.collect()
print("cached after del:", len(cache))   # should be 0`,
    tryit: ['`import weakref` and use `self._items = weakref.WeakValueDictionary()`.', 'Careful: `if path not in d: d[path] = Image(path); return d[path]` can race with collection; keep a strong local reference: `img = d.get(path); if img is None: img = d[path] = Image(path); return img`.'],
    tests: `import gc
Image.loads = 0
cache = ImageCache()
a = cache.get("a.png"); b = cache.get("a.png")
assert a is b and Image.loads == 1
del a, b; gc.collect()
assert len(cache) == 0, "image still cached after last reference dropped"
c = cache.get("a.png")
assert Image.loads == 2 and len(cache) == 1`,
    sol: `import gc, weakref

class Image:
    loads = 0
    def __init__(self, path):
        Image.loads += 1
        self.path = path

class ImageCache:
    def __init__(self):
        self._items = weakref.WeakValueDictionary()
    def get(self, path):
        img = self._items.get(path)
        if img is None:
            img = self._items[path] = Image(path)
        return img
    def __len__(self):
        return len(self._items)` },

  { id: 'parse-settings', lv: 'Typing', t: 'Typed settings parsed from the environment', lesson: 'runtime-validation',
    goal: 'Implement `Settings.from_env(env: dict)` for a frozen dataclass with `database_url: str` (required, must start with "postgres"), `workers: int = 4` (1-64), `debug: bool = False` (accepts "true/false/1/0/yes/no", any case). Keys are prefixed `APP_` and upper-case. Collect **all** problems and raise one `ValueError` listing every bad field.',
    start: `from dataclasses import dataclass

@dataclass(frozen=True)
class Settings:
    database_url: str
    workers: int = 4
    debug: bool = False

    @classmethod
    def from_env(cls, env):
        return cls(env["APP_DATABASE_URL"], env.get("APP_WORKERS", 4), env.get("APP_DEBUG", False))

print(Settings.from_env({"APP_DATABASE_URL": "postgres://db", "APP_WORKERS": "8", "APP_DEBUG": "yes"}))`,
    tryit: ['Build `errors = []` and a `values = {}` dict.', 'Convert `workers` with `int()` inside try/except and check the range; map debug strings through a dict `{"true": True, "1": True, "yes": True, "false": False, ...}` after `.lower()`.', 'If errors: `raise ValueError("; ".join(errors))`, mentioning each field name.'],
    tests: `s = Settings.from_env({"APP_DATABASE_URL": "postgres://db", "APP_WORKERS": "8", "APP_DEBUG": "Yes"})
assert s == Settings("postgres://db", 8, True), s
assert Settings.from_env({"APP_DATABASE_URL": "postgresql://x"}) == Settings("postgresql://x", 4, False)
try:
    Settings.from_env({"APP_WORKERS": "lots", "APP_DEBUG": "maybe"})
    raise AssertionError("expected ValueError")
except ValueError as e:
    msg = str(e)
    for field in ("database_url", "workers", "debug"):
        assert field in msg, "missing error for " + field + ": " + msg
try:
    Settings.from_env({"APP_DATABASE_URL": "mysql://x", "APP_WORKERS": "100"})
    raise AssertionError("expected ValueError")
except ValueError as e:
    assert "database_url" in str(e) and "workers" in str(e)`,
    sol: `from dataclasses import dataclass

BOOLS = {"true": True, "1": True, "yes": True, "false": False, "0": False, "no": False}

@dataclass(frozen=True)
class Settings:
    database_url: str
    workers: int = 4
    debug: bool = False

    @classmethod
    def from_env(cls, env):
        errors, values = [], {}
        url = env.get("APP_DATABASE_URL")
        if url is None:
            errors.append("database_url: required")
        elif not url.startswith("postgres"):
            errors.append("database_url: must be a postgres URL")
        else:
            values["database_url"] = url
        if "APP_WORKERS" in env:
            try:
                w = int(env["APP_WORKERS"])
                if not 1 <= w <= 64:
                    errors.append("workers: must be 1-64")
                else:
                    values["workers"] = w
            except ValueError:
                errors.append("workers: not an integer")
        if "APP_DEBUG" in env:
            key = str(env["APP_DEBUG"]).lower()
            if key in BOOLS:
                values["debug"] = BOOLS[key]
            else:
                errors.append("debug: not a boolean")
        if errors:
            raise ValueError("; ".join(errors))
        return cls(**values)` },

  { id: 'paramspec-logged', lv: 'Typing', t: 'A signature-preserving logging decorator', lesson: 'generics',
    goal: 'Write `logged` typed with `ParamSpec` and `TypeVar` (`Callable[P, R] -> Callable[P, R]`) that appends `(fn.__name__, args, kwargs)` to `CALLS` and returns the result. The decorated function must keep its name, docstring and `inspect.signature`, and the wrapper must be annotated with `*args: P.args, **kwargs: P.kwargs`.',
    start: `import functools, inspect
from typing import Callable, ParamSpec, TypeVar

P = ParamSpec("P")
R = TypeVar("R")
CALLS = []

def logged(fn):
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper

@logged
def area(w: float, h: float = 1.0) -> float:
    "Rectangle area."
    return w * h

print(area(3, h=2), CALLS, area.__name__, inspect.signature(area))`,
    tryit: ['Annotate: `def logged(fn: Callable[P, R]) -> Callable[P, R]:`.', 'Decorate the wrapper with `@functools.wraps(fn)` and annotate it `def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:`.', 'Append `(fn.__name__, args, kwargs)` to CALLS before returning.'],
    tests: `import inspect, typing
CALLS.clear()
assert area(3, h=2) == 6
assert CALLS == [("area", (3,), {"h": 2})], CALLS
assert area.__name__ == "area" and area.__doc__ == "Rectangle area."
assert str(inspect.signature(area)) == "(w: float, h: float = 1.0) -> float"
hints = typing.get_type_hints(logged)
assert hints.get("return") is not None and "P" in str(hints["fn"]), hints
assert inspect.unwrap(area) is not area, "use functools.wraps so __wrapped__ is set"`,
    sol: `import functools, inspect
from typing import Callable, ParamSpec, TypeVar

P = ParamSpec("P")
R = TypeVar("R")
CALLS = []

def logged(fn: Callable[P, R]) -> Callable[P, R]:
    @functools.wraps(fn)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        CALLS.append((fn.__name__, args, kwargs))
        return fn(*args, **kwargs)
    return wrapper

@logged
def area(w: float, h: float = 1.0) -> float:
    "Rectangle area."
    return w * h` },

  { id: 'patch-where-used', lv: 'Testing', t: 'Mock where the name is looked up', lesson: 'testing-deep',
    goal: 'Two in-memory modules exist: `payments.charge` and `orders.place_order`, which did `from payments import charge`. Complete `test_place_order()` so it patches the **right** target with `unittest.mock.patch(..., autospec=True)`, makes it return `"ok-fake"`, asserts `place_order(50)` returns `"ok-fake"`, and asserts the mock was called once with `50`. Return the mock.',
    start: `import sys, types
from unittest import mock

payments = types.ModuleType("payments")
exec("def charge(amount):\\n    raise RuntimeError('real payment attempted!')", payments.__dict__)
sys.modules["payments"] = payments
orders = types.ModuleType("orders")
exec("from payments import charge\\ndef place_order(amount):\\n    return charge(amount)", orders.__dict__)
sys.modules["orders"] = orders

def test_place_order():
    with mock.patch("payments.charge", return_value="ok-fake") as m:
        result = orders.place_order(50)
        assert result == "ok-fake"
        return m

print(test_place_order())`,
    tryit: ['Run it: the real charge runs, because `orders` holds its own reference named `charge`.', 'Patch `"orders.charge"` instead.', 'Add `autospec=True` and `m.assert_called_once_with(50)`.'],
    tests: `m = test_place_order()
assert m.call_count == 1
m.assert_called_once_with(50)
try:
    m(1, 2, 3)
    raise AssertionError("autospec=True should reject wrong signatures")
except TypeError:
    pass
try:
    orders.place_order(1)
    raise AssertionError("patch must be undone after the test")
except RuntimeError:
    pass`,
    sol: `import sys, types
from unittest import mock

payments = types.ModuleType("payments")
exec("def charge(amount):\\n    raise RuntimeError('real payment attempted!')", payments.__dict__)
sys.modules["payments"] = payments
orders = types.ModuleType("orders")
exec("from payments import charge\\ndef place_order(amount):\\n    return charge(amount)", orders.__dict__)
sys.modules["orders"] = orders

def test_place_order():
    with mock.patch("orders.charge", autospec=True, return_value="ok-fake") as m:
        result = orders.place_order(50)
        assert result == "ok-fake"
        m.assert_called_once_with(50)
        return m` },

  { id: 'load-plugins', lv: 'Testing', t: 'Load plugins from "module:attr" strings', lesson: 'import-system',
    goal: 'Implement `load_plugins(specs)` where `specs` maps names to `"module:attr"` strings (the entry-point format). Import each with `importlib.import_module`, fetch the attribute (dotted paths like `"os.path:join"` or `"collections:OrderedDict.fromkeys"` allowed), and return `(loaded, errors)`: `loaded` maps name → object, `errors` maps name → a short message. One bad plugin must not stop the others.',
    start: `import importlib

def load_plugins(specs):
    loaded = {}
    for name, spec in specs.items():
        module, attr = spec.split(":")
        loaded[name] = getattr(__import__(module), attr)
    return loaded, {}

print(load_plugins({"join": "os.path:join", "bad": "no_such_mod:x"}))`,
    tryit: ['Use `importlib.import_module(module)` (handles dotted module names; `__import__` returns the top package).', 'Walk dotted attributes: `obj = mod; for part in attr.split("."): obj = getattr(obj, part)`.', 'Wrap each plugin in `try/except (ImportError, AttributeError, ValueError) as e:` and record `errors[name] = type(e).__name__ + ": " + str(e)`.'],
    tests: `import os.path, collections
loaded, errors = load_plugins({
    "join": "os.path:join",
    "fromkeys": "collections:OrderedDict.fromkeys",
    "missing_mod": "no_such_mod:x",
    "missing_attr": "json:nope",
    "malformed": "json",
})
assert loaded["join"] is os.path.join
assert loaded["fromkeys"] == collections.OrderedDict.fromkeys
assert set(errors) == {"missing_mod", "missing_attr", "malformed"}, errors
assert "ModuleNotFoundError" in errors["missing_mod"] or "ImportError" in errors["missing_mod"]
assert "AttributeError" in errors["missing_attr"]`,
    sol: `import importlib

def load_plugins(specs):
    loaded, errors = {}, {}
    for name, spec in specs.items():
        try:
            module, _, attr = spec.partition(":")
            if not attr:
                raise ValueError("expected module:attr, got " + repr(spec))
            obj = importlib.import_module(module)
            for part in attr.split("."):
                obj = getattr(obj, part)
            loaded[name] = obj
        except (ImportError, AttributeError, ValueError) as e:
            errors[name] = type(e).__name__ + ": " + str(e)
    return loaded, errors` },

  { id: 'token-bucket', lv: 'Interview', t: 'Build a token-bucket rate limiter', lesson: 'build-lru-cache',
    goal: 'Implement `TokenBucket(rate, capacity, clock)` with `allow(cost=1) -> bool` and `retry_after(cost=1) -> float`. Tokens start full, refill lazily at `rate` per second up to `capacity`, and each allowed request removes `cost` tokens. Use the injected `clock` (a function returning seconds), never `time.time()`.',
    start: `class TokenBucket:
    def __init__(self, rate, capacity, clock):
        self.count = 0
        self.capacity = capacity
    def allow(self, cost=1):
        self.count += 1
        return self.count <= self.capacity
    def retry_after(self, cost=1):
        return 0.0

now = [0.0]
tb = TokenBucket(2, 3, lambda: now[0])
print([tb.allow() for _ in range(4)])`,
    tryit: ['Store `tokens = capacity` and `last = clock()`.', 'In `allow`: `now = clock(); tokens = min(capacity, tokens + (now - last) * rate); last = now`.', 'If `tokens >= cost`: subtract and return True; else False. `retry_after` = `max(0, (cost - tokens) / rate)`.'],
    tests: `now = [0.0]
tb = TokenBucket(2, 3, lambda: now[0])
assert [tb.allow() for _ in range(4)] == [True, True, True, False]
assert abs(tb.retry_after() - 0.5) < 1e-9, tb.retry_after()
now[0] = 0.5
assert tb.allow() is True and tb.allow() is False
now[0] = 100.0
assert [tb.allow() for _ in range(4)] == [True, True, True, False], "never exceed capacity after idling"
now[0] = 101.0
assert tb.allow(cost=2) is True and tb.allow() is False`,
    sol: `class TokenBucket:
    def __init__(self, rate, capacity, clock):
        self.rate, self.capacity, self.clock = rate, capacity, clock
        self.tokens, self.last = float(capacity), clock()
    def _refill(self):
        now = self.clock()
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
    def allow(self, cost=1):
        self._refill()
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False
    def retry_after(self, cost=1):
        self._refill()
        return max(0.0, (cost - self.tokens) / self.rate)` },
];
