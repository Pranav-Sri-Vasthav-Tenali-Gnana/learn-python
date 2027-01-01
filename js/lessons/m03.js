import { lesson } from '../mk.js';
export default {
/* == decorator-basics == */
'decorator-basics': lesson({
  learn: ['Explain exactly what @decorator does', 'Write a decorator that forwards any call', 'Preserve metadata with functools.wraps (and know what it copies)', 'Explain when decorators run (import time vs call time)', 'Predict the order of stacked decorators', 'Unwrap a decorated function'],
  met: ['Layers', 'Metadata', 'Timing'],
  boxes: [['orig', 'Original function', 'code', 'greet'], ['deco', 'Decorator', 'gear', 'shout(fn)'], ['wrap', 'Wrapper', 'layers', 'closure over fn'], ['name', 'Name greet', 'key', 'now → wrapper']],
  extra: { flow: { k: 'chips', x: 500, y: 330, w: 860, l: '@shout ABOVE def greet MEANS', c: ['1 def greet → function object', '2 shout(greet) → wrapper', '3 greet = wrapper', 'later: greet("ada") runs wrapper'] } },
  steps: [
    { tag: 'SETUP', n: 'Just syntax', h: 'A decorator is a function that replaces a function',
      p: ['A decorator is any callable that takes a function and returns something (usually another function) to use instead. The `@` syntax is pure shorthand: `@shout` above `def greet(...)` means exactly `greet = shout(greet)` right after the function is defined. Nothing else: no special protocol, no magic.',
        'So everything you learnt in module “Functions & Closures” applies: functions are objects (they can be passed in), closures capture variables (the wrapper remembers `fn`), and `*args/**kwargs` forward any call. A decorator is those three ideas combined. Open the “Decorator wrapping” example in the Visualizer and watch the name `greet` move from the original function to the wrapper.'],
      c: ['key', '@deco above def f  ≡  f = deco(f). Nothing more.'], on: ['orig', 'deco'], o: { flow: { hl: [0, 1, 2] } }, note: '@shout\ndef greet(name): ...      ≡      def greet(name): ...;  greet = shout(greet)', f: [['orig', 'deco', 'good', 'passed in']], m: ['1', '—', '—'] },
    { tag: 'CONCEPT', n: 'The wrapper', h: 'The standard shape: a closure that forwards the call',
      p: ['`def shout(fn):\n    def wrapper(*args, **kwargs):\n        result = fn(*args, **kwargs)\n        return result.upper()\n    return wrapper`. The wrapper accepts **any** arguments, calls the original `fn` (captured in its closure cell) with exactly those arguments, can run code **before** the call (validate, log, start a timer), **after** it (transform the result, record metrics), or **instead of** it (return a cached value, refuse access), and returns the result.',
        'Forgetting `return fn(...)` is the most common bug: the decorated function then always returns None. Forgetting `*args, **kwargs` makes the wrapper break for any signature other than the one you tested.'],
      c: ['warn', 'Always return fn(*args, **kwargs)’s result and accept *args, **kwargs, or you break callers.'], on: ['wrap', 'deco'], note: 'def wrapper(*args, **kwargs):\n    # before\n    result = fn(*args, **kwargs)\n    # after\n    return result', f: [['deco', 'wrap', 'good', 'returns']], m: ['2', '—', '—'] },
    { tag: 'PROBLEM', n: 'Lost identity', h: 'Without wraps, the function loses its identity',
      p: ['After decoration, `greet.__name__` is `"wrapper"`, `greet.__doc__` is None, and `inspect.signature(greet)` shows `(*args, **kwargs)`. That breaks more than aesthetics: logs and tracebacks show `wrapper`, documentation tools lose docstrings, **FastAPI** sees no parameters (it builds the API from the signature), **pytest** cannot inject fixtures, and Flask complains about duplicate endpoint names because every view is called `wrapper`.',
        'This is why every production decorator uses `functools.wraps`.'],
      c: ['warn', 'Without wraps: wrong __name__, no docstring, no signature: FastAPI, pytest and Flask misbehave.'], bad: ['name'], note: 'greet.__name__ → "wrapper"   ·   inspect.signature(greet) → (*args, **kwargs)', m: ['2', 'lost', '—'] },
    { tag: 'THEORY', n: 'functools.wraps', h: 'Theory: what functools.wraps copies',
      p: ['`@functools.wraps(fn)` on the wrapper calls `functools.update_wrapper(wrapper, fn)`, which copies `__module__`, `__name__`, `__qualname__`, `__doc__`, `__annotations__` and (3.12+) `__type_params__` from `fn`, **updates** `wrapper.__dict__` with `fn.__dict__` (so attributes set on the original survive), and sets **`wrapper.__wrapped__ = fn`**.',
        '`__wrapped__` is the important one: `inspect.signature` follows it, so the decorated function reports the original signature, and `inspect.unwrap(greet)` walks the chain back to the undecorated function (handy in tests: call the raw logic without the retry or cache decorator).'],
      c: ['key', 'wraps copies name, qualname, doc, module, annotations, merges __dict__, and sets __wrapped__ for signature and unwrap.'], on: ['wrap', 'name'], note: '@functools.wraps(fn)\ndef wrapper(*args, **kwargs): ...     # greet.__wrapped__ is the original', m: ['2', 'kept', '—'] },
    { tag: 'THEORY', n: 'When it runs', h: 'Theory: import time vs call time',
      p: ['A decorator **runs once, when the decorated `def` executes**, which for module-level functions means at **import time**. The wrapper runs **every time the function is called**. Code in the decorator body but outside the wrapper (registering the function, reading configuration, printing) happens during import, before `main()` ever runs.',
        'This distinction matters: registration decorators (Flask’s `@app.route`, Celery’s `@app.task`, pytest fixtures) rely on import-time execution; expensive work placed in the decorator body slows every import; and a decorator that reads an environment variable at import time will not see later changes. Put per-call logic inside the wrapper.'],
      c: ['key', 'Decorator body: once at import (definition) time. Wrapper body: every call.'], on: ['deco', 'wrap'], o: { flow: { hl: [3] } }, note: 'def register(fn): print("import time"); return fn    # prints when the module is imported', m: ['2', 'kept', 'import vs call'] },
    { tag: 'CONCEPT', n: 'Stacking', h: 'Stacking decorators: bottom-up application, top-down calls',
      p: ['`@a\n@b\ndef f(): ...` means `f = a(b(f))`: decorators are **applied bottom-up** (b wraps the original, a wraps b’s result). When called, control flows **top-down** through the layers: a’s wrapper runs first, calls b’s wrapper, which calls the original; results return back up through b then a.',
        'Order changes behaviour. `@cache` above `@retry` caches the final result after retries; `@retry` above `@cache` retries a cached call (which may return a cached failure… or never retry because the cache answered). In Flask, `@app.route` must be the **top** (outermost) decorator, with `@login_required` below it: `route` registers whatever function it receives, so it must receive the already-protected wrapper. Reason it out every time with `f = a(b(f))`.'],
      c: ['tip', 'Apply bottom-up, call top-down. Write it as f = a(b(f)) to reason about order.'], on: ['deco', 'wrap'], note: '@a\n@b\ndef f()  ≡  f = a(b(f))   ·   call: a-wrapper → b-wrapper → f → back up', m: ['3', 'kept', 'ordered'] },
    { tag: 'CONCEPT', n: 'Not just functions', h: 'Decorators can return anything',
      p: ['A decorator may return the **same function** after side effects (registration: `def register(fn): REGISTRY[fn.__name__] = fn; return fn`), a **wrapper** (most common), an **object** (a class instance with `__call__`, like `functools.lru_cache` returns), or even a non-callable (`property` returns a descriptor). Returning the original function unchanged keeps it fast and introspectable; prefer that when you only need to record something.',
        'Decorators can also be applied to **classes** (`@dataclass`, `@total_ordering`), receiving the class and returning a class. Lesson 3 covers those.'],
      c: ['tip', 'For registration, return the original function: zero call overhead, full introspection.'], on: ['deco'], note: 'def register(fn): HANDLERS[fn.__name__] = fn; return fn     # no wrapper at all', m: ['3', 'kept', 'ordered'] },
    { tag: 'CONCEPT', n: 'Unwrapping', h: 'Unwrapping and testing decorated functions',
      p: ['With `wraps` in place, `inspect.unwrap(f)` follows `__wrapped__` to the innermost function, and `f.__wrapped__` gives one level. In tests this lets you check pure logic without the slow or stateful layer (`fetch.__wrapped__(...)` skips retry and caching).',
        'Be careful not to rely on unwrapping in production paths: the decorator usually exists for a reason (authorization, transactions). And note that decorators applied with `@` cannot be “removed” later; if you need a toggle, check a flag inside the wrapper.'],
      c: ['tip', 'inspect.unwrap(f) or f.__wrapped__ reaches the undecorated function, useful in tests.'], on: ['orig', 'wrap'], note: 'raw = inspect.unwrap(fetch)   # bypasses retry/cache layers in a unit test', m: ['3', 'kept', 'testable'] },
    { tag: 'PROBLEM', n: 'Common bugs', h: 'The five classic decorator bugs',
      p: ['(1) **Not returning** the result of `fn(...)`. (2) **Calling** the decorator target too early: `return wrapper()` instead of `return wrapper`. (3) **Fixed signature** `def wrapper(x)` instead of `*args, **kwargs`. (4) **No wraps**. (5) **State in the wrong place**: a counter defined in the decorator body is shared by every call (intended) but a list defined there is shared across all decorated functions only if the decorator is a single closure… define state where its lifetime is right.',
        'Add a sixth for async code: wrapping an `async def` with a plain `def wrapper` returns a coroutine without awaiting it, so timing and error handling inside the wrapper see nothing (lesson 4).'],
      c: ['warn', 'Return the result, return the wrapper (not wrapper()), forward *args/**kwargs, use wraps, mind async.'], bad: ['wrap'], note: 'return wrapper()  ✗   ·   def wrapper(x)  ✗   ·   fn(*args)  without return  ✗', m: ['3', 'kept', 'testable'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: decorator basics',
      table: [['Fact', 'Detail'], ['@d over f', 'f = d(f)'], ['Wrapper', 'closure, *args/**kwargs, returns fn’s result'], ['wraps', 'name, doc, qualname, annotations, __dict__, __wrapped__'], ['Timing', 'decorator at import, wrapper per call'], ['Stacking', 'apply bottom-up, call top-down'], ['Returns', 'wrapper, same fn, object or descriptor']],
      c: ['tip', 'Next: decorators that take arguments.'], on: ['orig', 'deco', 'wrap', 'name'], note: 'Three ideas: first-class functions + closures + forwarding.', m: ['3', 'kept', 'testable'] },
  ],
  code: { title: 'PYTHON', src: `import functools, inspect, time

def timed(fn):
    print(f"decorating {fn.__name__} (import time)")
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(f"{fn.__name__} took {time.perf_counter() - start:.6f}s")
    return wrapper

def shout(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        print("shout: before")
        result = fn(*args, **kwargs).upper()
        print("shout: after")
        return result
    return wrapper

@timed          # applied second (outer)
@shout          # applied first (inner)
def greet(name: str, punctuation: str = "!") -> str:
    "Greet someone."
    print("  greet runs")
    return f"hi {name}{punctuation}"

print(greet("ada"))
print(greet.__name__, greet.__doc__, inspect.signature(greet))
print(inspect.unwrap(greet)("raw"))` },
  quiz: [
    ['@a @b def f() is equivalent to…', ['f = b(a(f))', 'f = a(b(f))', 'f = a(f); f = b(f)'], 1, 'Applied bottom-up.'],
    ['When does code in the decorator body (outside wrapper) run?', ['On every call', 'Once, when the function is defined (import time)', 'Never'], 1, 'Wrapper runs per call.'],
    ['What does functools.wraps set that inspect.signature follows?', ['__name__', '__wrapped__', '__call__'], 1, 'Signature and unwrap follow __wrapped__.'],
  ] }),
/* == end decorator-basics == */
/* == decorator-arguments == */
'decorator-arguments': lesson({
  learn: ['Write decorator factories with three levels of nesting', 'Support both @deco and @deco(...) syntax', 'Keep state per decorated function or per decorator call', 'Read the decorated function’s arguments with signature.bind', 'Validate decorator arguments early', 'Explain each level’s lifetime'],
  met: ['Levels', 'State', 'Syntax'],
  boxes: [['fac', 'Factory', 'gear', 'retry(times=3)'], ['deco', 'Decorator', 'layers', 'deco(fn)'], ['wrap', 'Wrapper', 'code', 'wrapper(*a, **k)'], ['fn', 'Function', 'flag', 'the original']],
  extra: { lv: { k: 'chips', x: 500, y: 330, w: 860, l: '@retry(times=3) ABOVE def fetch MEANS', c: ['1 retry(times=3) → deco', '2 deco(fetch) → wrapper', '3 fetch = wrapper', 'each level is a closure over the one above'] } },
  steps: [
    { tag: 'SETUP', n: 'Parameters', h: 'Decorators that need configuration',
      p: ['`@retry` with a fixed 3 attempts is limiting; you want `@retry(times=5, exceptions=(ConnectionError,))`. Look at what `@` expects: an expression that evaluates to a **decorator**. So `retry(times=5)` must **return a decorator**. That decorator receives the function and returns the wrapper.',
        'Result: three nested functions. The outer one is a **decorator factory** (takes configuration), the middle one is the **decorator** (takes the function), the inner one is the **wrapper** (takes the call’s arguments).'],
      c: ['key', '@retry(times=5) means fn = retry(times=5)(fn): a factory that returns a decorator.'], on: ['fac', 'deco', 'wrap'], o: { lv: { hl: [0, 1, 2] } }, note: '@retry(times=5)\ndef fetch(): ...      ≡      fetch = retry(times=5)(fetch)', f: [['fac', 'deco', 'good', 'returns'], ['deco', 'wrap', 'good', 'returns']], m: ['3 levels', '—', '—'] },
    { tag: 'CONCEPT', n: 'Three levels', h: 'Writing the three levels',
      p: ['`def retry(times=3, exceptions=(Exception,)):\n    def deco(fn):\n        @functools.wraps(fn)\n        def wrapper(*args, **kwargs):\n            for attempt in range(1, times + 1):\n                try:\n                    return fn(*args, **kwargs)\n                except exceptions:\n                    if attempt == times:\n                        raise\n        return wrapper\n    return deco`.',
        'Each level is a **closure** over the level above: `wrapper` sees `fn` (from `deco`) and `times`/`exceptions` (from `retry`). The playground exercise “retry(times, exceptions)” has you write exactly this with tests, including the rule that exceptions not listed are **not** retried.'],
      c: ['tip', 'Factory returns deco; deco returns wrapper; wrapper sees both fn and the configuration through closures.'], on: ['fac', 'deco', 'wrap', 'fn'], note: 'retry(...) → deco · deco(fn) → wrapper · wrapper(*a, **k) → result', m: ['3 levels', '—', '—'] },
    { tag: 'THEORY', n: 'Lifetimes', h: 'Theory: what each level’s variables live for',
      p: ['**Factory variables** (`times`, `exceptions`) are created once per `@retry(...)` expression, i.e. once per decorated function, and are shared by all calls of that function. **Decorator variables** (anything defined in `deco` before `wrapper`) are also once per decorated function. **Wrapper locals** are fresh on every call.',
        'This tells you where to put state: per-function counters or caches belong in `deco` (or as attributes on `wrapper`, which are visible to callers: `wrapper.calls = 0`); per-call state belongs in `wrapper`. A cache dict placed at module level would be shared across **all** functions using the decorator, which is usually a bug.'],
      c: ['key', 'Factory/deco variables: once per decorated function, shared by its calls. Wrapper locals: per call.'], on: ['deco', 'wrap'], note: 'def deco(fn): cache = {}   # one cache per decorated function\n    def wrapper(*a): ...      # per-call locals', m: ['3 levels', 'scoped', '—'] },
    { tag: 'PROBLEM', n: 'Forgot ()', h: 'The @retry vs @retry() mistake',
      p: ['With a three-level factory, writing `@retry` (no parentheses) calls `retry(fetch)`: `times` becomes the **function**, and `fetch` becomes `deco`, the inner decorator. Calling `fetch()` then fails with a confusing error (missing argument `fn`). Writing `@timed()` on a two-level decorator fails the other way.',
        'Two remedies: be consistent (factories always with parentheses) and make the factory **validate** its arguments: `if callable(times): raise TypeError("use @retry() with parentheses")`, or support both forms (next step).'],
      c: ['warn', '@factory without () passes the function as the first config argument: confusing errors later.'], bad: ['fac'], note: '@retry\ndef fetch(): ...    →  retry(fetch): times = fetch  ✗', m: ['3 levels', 'scoped', 'ambiguous'] },
    { tag: 'SOLUTION', n: 'Optional args', h: 'Supporting both @deco and @deco(...)',
      p: ['The standard pattern makes the function the first **optional** parameter and all configuration **keyword-only**: `def log(fn=None, *, prefix="call"):\n    def deco(f):\n        @functools.wraps(f)\n        def wrapper(*a, **k): ...\n        return wrapper\n    return deco(fn) if fn is not None else deco`.',
        '`@log` calls `log(fn)` → decorates immediately. `@log(prefix=">>")` calls `log(prefix=">>")` with `fn=None` → returns `deco`. The keyword-only `*` is essential: it makes `@log(">>")` a TypeError instead of silently treating the string as the function. This is how libraries like `pytest.fixture` and `dataclasses.dataclass` accept both forms.'],
      c: ['key', 'fn=None first, configuration keyword-only, return deco(fn) if fn else deco.'], on: ['fac', 'deco'], note: 'def log(fn=None, *, prefix="call"): ... return deco(fn) if fn is not None else deco', m: ['2 or 3', 'scoped', 'both forms'] },
    { tag: 'CONCEPT', n: 'Reading arguments', h: 'Reading the decorated function’s arguments properly',
      p: ['Decorators often need a specific argument: validate `user_id`, include `account_id` in a log line, build a cache key. Grabbing `args[0]` breaks when the caller uses keywords. The robust approach binds the call to the original signature: `sig = inspect.signature(fn)` (computed once in `deco`), then in the wrapper `bound = sig.bind(*args, **kwargs); bound.apply_defaults(); user_id = bound.arguments["user_id"]`.',
        'Binding also validates the call (missing or extra arguments raise TypeError before your logic runs). Compute the signature once per function (in `deco`), not on every call, because `inspect.signature` is relatively slow.'],
      c: ['tip', 'Bind calls with inspect.signature(fn).bind(...) and apply_defaults(); compute the signature once in deco.'], on: ['wrap', 'fn'], note: 'sig = inspect.signature(fn)          # once\nb = sig.bind(*args, **kwargs); b.apply_defaults(); b.arguments["user_id"]', m: ['2 or 3', 'scoped', 'bound'] },
    { tag: 'SOLUTION', n: 'Validation decorator', h: 'Example: @require(role="admin")',
      p: ['A realistic factory: `def require(*, role):\n    def deco(fn):\n        sig = inspect.signature(fn)\n        if "user" not in sig.parameters: raise TypeError(f"{fn.__name__} needs a user parameter")\n        @functools.wraps(fn)\n        def wrapper(*a, **k):\n            user = sig.bind(*a, **k).arguments["user"]\n            if role not in user.roles: raise PermissionError(role)\n            return fn(*a, **k)\n        return wrapper\n    return deco`.',
        'Notice the **definition-time check** in `deco`: decorating a function without a `user` parameter fails at import, not in production on the first request. Fail early wherever the decorator can know something is wrong.'],
      c: ['key', 'Check what you can at decoration time (missing parameters, bad config) so mistakes fail at import.'], on: ['fac', 'deco', 'wrap'], note: '@require(role="admin")\ndef delete_account(user, account_id): ...', m: ['3 levels', 'scoped', 'validated'] },
    { tag: 'CONCEPT', n: 'Exposing state', h: 'Exposing state and controls on the wrapper',
      p: ['Because the wrapper is an object, you can attach attributes that give callers control: `wrapper.calls = []` (metrics), `wrapper.cache_clear = cache.clear` (like `lru_cache`), `wrapper.disable = lambda: …`. Callers then write `fetch.cache_clear()` in tests.',
        'Keep these attributes small and documented. If the wrapper needs a lot of state and methods, a **class-based decorator** (next lesson) is cleaner.'],
      c: ['tip', 'Attach controls to the wrapper (cache_clear, calls) like functools.lru_cache does.'], on: ['wrap'], note: 'wrapper.cache = {};  wrapper.cache_clear = wrapper.cache.clear;  return wrapper', m: ['3 levels', 'exposed', 'validated'] },
    { tag: 'THEORY', n: 'Why closures', h: 'Theory: decorator factories are partial application',
      p: ['A decorator factory is **partial application** of a two-argument idea, `decorate(config, fn)`, split into `factory(config)(fn)`. Functional programmers call this **currying**. You could even build one with `functools.partial`: `retry = lambda **cfg: partial(_retry, **cfg)` where `_retry(fn, *, times, exceptions)` returns the wrapper.',
        'Seeing it this way removes the mystery of the three levels: the outer level just remembers configuration until the function arrives. It also suggests the alternative in the next lesson: a class whose `__init__` takes configuration and whose `__call__` takes the function.'],
      c: ['key', 'factory(config)(fn) is currying: the outer level just holds configuration until fn arrives.'], on: ['fac'], note: 'def _retry(fn, *, times, exceptions): ...;  retry = lambda **cfg: partial(_retry, **cfg)', m: ['3 levels', 'curried', 'validated'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: decorators with arguments',
      table: [['Topic', 'Rule'], ['Shape', 'factory(config) → deco(fn) → wrapper(*a, **k)'], ['Lifetimes', 'factory/deco: per function; wrapper: per call'], ['Both syntaxes', 'fn=None + keyword-only config'], ['Arguments', 'inspect.signature(fn).bind, computed once'], ['Fail early', 'validate config and signature in deco'], ['Controls', 'attributes on wrapper (cache_clear)']],
      c: ['tip', 'Next: class-based decorators and decorating classes.'], on: ['fac', 'deco', 'wrap', 'fn'], note: 'Three levels, each a closure, each with a clear lifetime.', m: ['3 levels', 'curried', 'validated'] },
  ],
  code: { title: 'PYTHON', src: `import functools, inspect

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
    print("PermissionError:", e)` },
  quiz: [
    ['@retry(times=5) def f(): …  is…', ['f = retry(f, times=5)', 'f = retry(times=5)(f)', 'f = retry(times=5)'], 1, 'A factory returning a decorator.'],
    ['How do you support both @log and @log(prefix=…)?', ['Two different functions', 'fn=None first + keyword-only config', 'Impossible'], 1, 'Return deco(fn) if fn else deco.'],
    ['Robust way to read a “user” argument in a wrapper?', ['args[0]', 'inspect.signature(fn).bind(*a, **k)', 'kwargs["user"]'], 1, 'Works for positional and keyword calls.'],
  ] }),
/* == end decorator-arguments == */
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
};
