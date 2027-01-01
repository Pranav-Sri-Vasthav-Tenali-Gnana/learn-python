export default {
/* == decorator-arguments == */
'decorator-arguments': [
  ["m", "`@retry(times=3)` evaluates to…", ["retry(fn, times=3)","retry.times = 3","a SyntaxError","retry(times=3)(fn): a factory returning a decorator"], 3, "Three levels: factory, decorator, wrapper."],
  ["m", "`@a(1)` stands above `@b(2)`. In which order do the factories and the decorators run at the definition?", ["b(2), a(1), then a’s decorator, b’s decorator","a(1), a’s decorator, b(2), b’s decorator","Everything from the bottom up","a(1), b(2), then b’s decorator, a’s decorator"], 3, "The expressions behind the @ are evaluated from the top, the results applied from the bottom."],
  ["m", "Writing `@retry` (no parentheses) on a factory `retry(times=3)` passes the function as…", ["fn","nothing","times","kwargs"], 2, "The function lands in the first config parameter."],
  ["m", "The standard pattern to support both @deco and @deco(...)?", ["Two functions","Metaclasses","Not possible","def deco(fn=None, *, opt=...): return deco_impl(fn) if fn else deco_impl"], 3, "Keyword-only options plus optional first argument."],
  ["m", "`slow = retry(times=10)` is stored and used as `@slow` on five functions. A cache lies in the body of the **factory**. Who shares it?", ["Nobody, each call has its own","Each function has its own","All five functions, since the factory ran only once","All functions of the program"], 2, "State per function belongs into deco, which ran five times."],
  ["m", "Where should per-call state be kept?", ["Factory body","Decorator body","Inside the wrapper (locals)","Module globals"], 2, "Locals of the wrapper are new at each call."],
  ["m", "Where should a per-function cache live?", ["Module global","In the wrapper locals","In kwargs","In the decorator body (closure) or as an attribute of wrapper"], 3, "One cache per decorated function."],
  ["m", "How can a decorator inspect arguments by name regardless of how they were passed?", ["args[0]","locals()","inspect.signature(fn).bind(*args, **kwargs)","fn.__code__.co_varnames"], 2, "Bind applies real rules."],
  ["m", "When should decorator arguments be validated?", ["On each call","Never","At exit","At decoration time, in the factory"], 3, "Fail fast at import."],
  ["m", "What is a decorator with arguments implemented as a class?", ["Impossible","A metaclass","A class whose __init__ takes config and __call__(fn) returns the wrapper","A property"], 2, "Alternative to the 3-level closure."],
  ["m", "retry should NOT retry which errors by default?", ["ConnectionError","TimeoutError","Programming errors like TypeError/KeyError","Transient network errors"], 2, "Retrying bugs hides them."],
  ["m", "Factory parameters should be…", ["positional only","globals","*args","keyword-only (clear call sites, avoids @deco vs @deco() confusion)"], 3, "Each call says what it sets, and a missing pair of brackets is noticed at import."],
  ["m", "A decorator factory that accepts a list default `def tags(extra=[])`…", ["is fine","raises","shares the list across all decorations","copies it"], 2, "Mutable default bug applies at factory level."],
  ["m", "Why does `retry` take `sleep=time.sleep` as a setting?", ["It is faster than a global lookup","A test passes its own function and needs no waiting","time.sleep cannot be called in a closure","So that wraps can copy it"], 1, "With `sleep=pauses.append` the test even sees all the pauses in a list."],
  ["m", "What is a sensible backoff for retries?", ["Fixed 0s","Exponential with jitter and a cap","Random 0-60s","Linear 1s forever"], 1, "Avoids thundering herds."],
  ["m", "If a factory returns `deco` but you forget to return `wrapper` inside deco, the decorated name becomes…", ["wrapper","None","the original","deco"], 1, "Calling it raises TypeError: NoneType not callable."],
  ["m", "How do you detect at runtime that `@deco` was used without parentheses in the optional-args pattern?", ["isinstance(first_arg, str)","len(kwargs) == 0","Impossible","callable(first_arg) and no other args"], 3, "Combine with keyword-only options to avoid ambiguity."],
  ["m", "A rate-limit decorator `@limit(calls=5, per=1.0)` should keep timestamps…", ["per call","per decorated function (closure), possibly per key","globally for all functions","in kwargs"], 1, "Lifetime matches the decorated function."],
  ["m", "Can decorator factories be used without @ syntax?", ["No","Yes: wrapped = retry(times=3)(fn)","Only in classes","Only for lambdas"], 1, "Useful for decorating third-party functions."],
  ["m", "What happens if a factory reads config at decoration time from a global that changes later?", ["Uses new value automatically","Uses the value captured at decoration time","Raises","Undefined"], 1, "Read inside the wrapper for dynamic config."],
  ["o", `def repeat(n):
    def deco(fn):
        def w(*a):
            return [fn(*a) for _ in range(n)]
        return w
    return deco
@repeat(3)
def hi(x): return x
print(hi("a"))`, ["['a', 'a', 'a']","a","['a']","TypeError"], 0, "Factory with three levels."],
  ["o", `def tag(label="x"):
    def deco(fn):
        def w(): return label + ":" + fn()
        return w
    return deco
@tag
def f(): return "f"
print(callable(f), f.__name__)`, ["True w","True deco","False f","True f"], 1, "Without (), tag(f) returned deco; f is now deco."],
  ["o", `import functools
def log(fn=None, *, prefix="call"):
    def deco(f):
        @functools.wraps(f)
        def w(*a):
            return prefix + " " + f.__name__ + str(f(*a))
        return w
    return deco(fn) if fn is not None else deco
@log
def a(): return 1
@log(prefix="run")
def b(): return 2
print(a(), b())`, ["call a1 run b2","call a1 call b2","TypeError","a1 b2"], 0, "Both forms supported."],
  ["o", `def counter():
    def deco(fn):
        n = 0
        def w():
            nonlocal n
            n += 1
            return fn.__name__ + str(n)
        return w
    return deco
c = counter()
@c
def x(): pass
@c
def y(): pass
print(x(), x(), y())`, ["x1 x2 y1","x1 x2 y3","x1 x1 y1","y1 y2 y3"], 0, "n lives in deco: one per decorated function."],
  ["o", `attempts = []
def retry(times, on=(ValueError,)):
    def deco(fn):
        def w():
            for i in range(times):
                try:
                    return fn()
                except on:
                    attempts.append(i)
            return "gave up"
        return w
    return deco
@retry(3)
def flaky():
    raise ValueError
print(flaky(), attempts)`, ["gave up [0, 1, 2]","None [0, 1, 2]","ValueError","gave up [1, 2, 3]"], 0, "Three attempts, then the fallback return."],
  ["o", `def retry(times, on=(ValueError,)):
    def deco(fn):
        def w():
            for _ in range(times):
                try:
                    return fn()
                except on:
                    pass
        return w
    return deco
@retry(2)
def bug():
    raise KeyError("k")
try:
    bug()
except KeyError:
    print("not retried")`, ["not retried","None","KeyError","(no output)"], 0, "Only listed exceptions are retried."],
  ["o", `def prefix(p):
    print("factory", p, end=" ")
    def deco(fn):
        print("decorate", fn.__name__, end=" ")
        return fn
    return deco
@prefix("a")
def f(): pass
print("done")`, ["factory a decorate f done","done factory a decorate f","decorate f factory a done","factory a done"], 0, "Both outer levels run at definition time."],
  ["o", `import inspect
def validate(**rules):
    def deco(fn):
        sig = inspect.signature(fn)
        def w(*a, **k):
            b = sig.bind(*a, **k)
            for name, check in rules.items():
                if not check(b.arguments[name]):
                    return "bad " + name
            return fn(*a, **k)
        return w
    return deco
@validate(qty=lambda v: v > 0)
def order(item, qty): return item * qty
print(order("x", 2), order("x", qty=0))`, ["xx bad qty","xx xx","bad qty bad qty","TypeError"], 0, "bind maps positional and keyword arguments."],
  ["o", `log = []
def fac(n):
    log.append("F" + n)
    def deco(fn):
        log.append("D" + n)
        def w():
            log.append("W" + n)
            return fn()
        return w
    return deco
@fac("1")
@fac("2")
def f(): pass
f()
print(*log)`, ["F2 F1 D2 D1 W1 W2","F1 F2 D2 D1 W1 W2","F1 D1 F2 D2 W1 W2","F1 F2 D1 D2 W2 W1"], 1, "Factories from the top, decorators from the bottom, wrappers from the top."],
  ["o", `def cache(maxsize):
    def deco(fn):
        store = {}
        def w(x):
            if x not in store:
                if len(store) >= maxsize:
                    store.pop(next(iter(store)))
                store[x] = fn(x)
            return store[x]
        w.store = store
        return w
    return deco
@cache(2)
def sq(x): return x * x
for v in [1, 2, 3, 2]:
    sq(v)
print(sorted(sq.store))`, ["[2, 3]","[1, 2, 3]","[1, 2]","[3]"], 0, "Oldest key 1 evicted when 3 is added."],
  ["o", `class Repeat:
    def __init__(self, n): self.n = n
    def __call__(self, fn):
        def w(*a): return [fn(*a) for _ in range(self.n)]
        return w
@Repeat(2)
def one(): return 1
print(one())`, ["[1, 1]","1","<Repeat>","TypeError"], 0, "A class-based decorator factory."],
  ["o", `def flag(**opts):
    def deco(fn):
        fn.opts = opts
        return fn
    return deco
@flag(admin=True, cached=False)
def view(): return "ok"
print(view(), view.opts)`, ["ok {'admin': True, 'cached': False}","ok {}","TypeError","None {'admin': True, 'cached': False}"], 0, "Annotating the original function."],
  ["t", "Explain the three levels of a decorator factory and what each level’s variables live for.", "The factory (`retry(times=3)`) receives configuration and returns a decorator; it runs once per `@retry(...)` application. The decorator (`deco(fn)`) receives the function and returns the wrapper; it also runs once per decorated function. The wrapper receives each call’s arguments and runs per call. Variables in the factory and decorator bodies are therefore shared by all calls of one decorated function (good for per-function caches, counters, compiled regexes), while wrapper locals are per call. Module-level variables would be shared across every decorated function, usually a bug."],
  ["t", "How do you implement a decorator usable both as @deco and @deco(option=1)? What are the pitfalls?", "Make the function the first optional positional parameter and all options keyword-only: `def deco(fn=None, *, option=1): ... return impl(fn) if fn is not None else impl`. With bare @deco Python calls deco(fn); with @deco(option=1) it calls deco(option=1) and then the returned impl(fn). Pitfalls: positional options would be confused with the function (hence keyword-only); a callable configuration value could be mistaken for the function; documentation must show both forms; type hints need overloads to describe the two return types precisely."],
  ["t", "Design a production retry decorator. What parameters and behaviours does it need?", "Parameters: number of attempts (or a total deadline), which exceptions are retryable (transient errors only, never programming errors), backoff strategy (exponential base with a cap) with jitter, an optional predicate on results (retry on HTTP 503), and hooks for logging/metrics. Use an injectable sleep (and async sleep for coroutines) so tests are fast. Behaviour: re-raise the last exception (or a RetryError chaining it) after the final attempt; preserve metadata with wraps; ensure idempotency of the wrapped operation (retrying a non-idempotent POST can double-charge); respect cancellation and timeouts; log attempt numbers with context."],
  ["t", "Why validate decorator arguments in the factory rather than in the wrapper?", "Factory code runs at import/definition time, so a bad configuration (`times=0`, negative delay, a non-exception class in `on=`) fails immediately with a clear traceback pointing at the decorated definition, instead of surfacing later on the first call in production (possibly in an error path that rarely runs). It also keeps the wrapper fast, since checks are not repeated per call. Typical checks: types, ranges, and detecting misuse such as `@retry` without parentheses (`if callable(times): raise TypeError(\"use @retry()\")`)."],
  ["t", "Compare closure-based and class-based decorator factories.", "Closure-based factories are concise and idiomatic: configuration and state live in cells, the wrapper is a plain function (works naturally as a method), and functools.wraps applies directly. Class-based factories (`__init__` takes options, `__call__(fn)` returns a wrapper) shine when the decorator has many options, needs methods (reset, stats), or benefits from inheritance to create variants. If the class instance itself becomes the wrapper (`__call__(*args)` runs per call), it must implement `__get__` to work on methods. Choose by complexity."],
  ["t", "How do you write a decorator that uses the decorated function’s arguments by name (e.g. audit the user_id argument)?", "Compute `sig = inspect.signature(fn)` once in the decorator body; in the wrapper call `bound = sig.bind(*args, **kwargs)` and `bound.apply_defaults()`, then read `bound.arguments[\"user_id\"]`. This works whether the caller passed the argument positionally, by keyword, or relied on a default, and raises the same TypeError as a real call for invalid calls. Validate at decoration time that the parameter exists (`if \"user_id\" not in sig.parameters: raise TypeError`) so misconfiguration fails at import."],
  ["t", "Describe a rate-limiting decorator and where its state should live.", "A decorator factory `@rate_limit(calls=10, per=1.0)` can keep a token bucket or a deque of recent call timestamps in the decorator closure (one limiter per decorated function), or a dict of limiters keyed by an argument (per user). The wrapper checks the limiter and either waits (sleep until a slot frees) or raises a RateLimited error. Use a monotonic clock, guard state with a lock for threads (asyncio.Lock for async), bound per-key dicts with eviction, and for multi-process deployments move state to Redis."],
  ["t", "What are common mistakes with decorator factories and parentheses?", "Using `@factory` without parentheses passes the function as the first config argument (confusing errors on call); using `@plain_decorator()` with parentheses calls the decorator with no function (TypeError: missing argument); forgetting to return the inner decorator or wrapper (name becomes None); and placing mutable defaults in factory parameters (shared across decorations). Prevent with keyword-only options, the optional-argument pattern, runtime checks (`callable(first)`), type hints with overloads, and tests that exercise both forms."],
  ["t", "How would you make a configurable decorator easy to test?", "Inject side-effectful dependencies as factory parameters with production defaults: `sleep=time.sleep`, `clock=time.monotonic`, `logger=log`. Tests pass fakes (a sleep that records delays, a clock you advance). Expose state on the wrapper (`wrapper.stats`, `wrapper.reset()`), keep `__wrapped__` via wraps so the undecorated function can be tested alone. Test the decorator with tiny functions that fail N times then succeed, assert on attempts and delays, and test configuration validation errors."],
  ["t", "When is a decorator the wrong tool compared with a context manager or explicit call?", "Decorators fix behaviour for every call of a function at definition time. If the behaviour should apply only to part of a function (a block needing a lock or transaction), use a context manager. If the policy varies per call site (different retry counts for different callers), pass a policy object or call a helper explicitly. Decorators also hide control flow: heavy stacks of decorators make debugging and reading harder. Many libraries offer both forms (contextlib.ContextDecorator) so users can choose."],
  ["c", "retry with backoff", "Write `retry(times=3, on=(Exception,), base=0.0, sleep=time.sleep)`: retries the call on the listed exceptions, sleeping `base * 2 ** attempt` between attempts (attempt starts at 0), re-raising the last error after `times` attempts. Other exceptions propagate immediately. Validate `times >= 1` at decoration time (ValueError). Use wraps.", `import time

def retry(times=3, on=(Exception,), base=0.0, sleep=time.sleep):
    def deco(fn):
        def wrapper(*a, **k):
            return fn(*a, **k)
        return wrapper
    return deco`, `slept = []
n = {"c": 0}
@retry(times=4, on=(ConnectionError,), base=0.5, sleep=slept.append)
def flaky():
    n["c"] += 1
    if n["c"] < 3:
        raise ConnectionError
    return "ok"
assert flaky() == "ok" and n["c"] == 3 and slept == [0.5, 1.0], slept
@retry(times=2, on=(ConnectionError,), sleep=slept.append)
def bug():
    raise KeyError
try:
    bug()
except KeyError:
    pass
@retry(times=2, on=(ValueError,), sleep=lambda s: None)
def always():
    raise ValueError("last")
try:
    always()
except ValueError as e:
    assert str(e) == "last"
try:
    retry(times=0)
    raise AssertionError("times=0 must raise ValueError")
except ValueError:
    pass
assert flaky.__name__ == "flaky"`, `import time, functools

def retry(times=3, on=(Exception,), base=0.0, sleep=time.sleep):
    if times < 1:
        raise ValueError("times must be >= 1")
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*a, **k):
            for attempt in range(times):
                try:
                    return fn(*a, **k)
                except on:
                    if attempt == times - 1:
                        raise
                    sleep(base * 2 ** attempt)
        return wrapper
    return deco`],
  ["c", "Optional-argument decorator", "Write `log_calls(fn=None, *, prefix=\"call\")` usable as `@log_calls` and `@log_calls(prefix=\"x\")`; each call appends `f\"{prefix} {name}\"` to the list `LOG` and returns the function’s result.", `LOG = []

def log_calls(fn, prefix="call"):
    def wrapper(*a, **k):
        LOG.append(prefix + " " + fn.__name__)
        return fn(*a, **k)
    return wrapper`, `LOG.clear()
@log_calls
def a(): return 1
@log_calls(prefix="run")
def b(x): return x
assert a() == 1 and b(5) == 5
assert LOG == ["call a", "run b"], LOG
assert a.__name__ == "a"`, `import functools
LOG = []

def log_calls(fn=None, *, prefix="call"):
    def deco(f):
        @functools.wraps(f)
        def wrapper(*a, **k):
            LOG.append(prefix + " " + f.__name__)
            return f(*a, **k)
        return wrapper
    return deco(fn) if fn is not None else deco`],
  ["c", "Argument validator factory", "Write `require(**checks)` where each check is a predicate for a named parameter; before calling, bind arguments (with defaults applied) and raise `ValueError(\"<name> failed check\")` for the first failing predicate. Raise `TypeError` at decoration time if a check names a parameter the function does not have.", `def require(**checks):
    def deco(fn):
        def wrapper(*args, **kwargs):
            return fn(*args, **kwargs)
        return wrapper
    return deco`, `@require(qty=lambda q: q > 0, price=lambda p: p >= 0)
def total(price, qty=1): return price * qty
assert total(10) == 10 and total(2, qty=3) == 6
for call in [lambda: total(10, 0), lambda: total(-1)]:
    try:
        call(); raise AssertionError("expected ValueError")
    except ValueError as e:
        assert "failed check" in str(e)
try:
    @require(nope=lambda v: True)
    def f(x): return x
    raise AssertionError("unknown parameter must raise TypeError")
except TypeError:
    pass`, `import inspect, functools

def require(**checks):
    def deco(fn):
        sig = inspect.signature(fn)
        unknown = set(checks) - set(sig.parameters)
        if unknown:
            raise TypeError("unknown parameters: " + ", ".join(sorted(unknown)))
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            bound = sig.bind(*args, **kwargs)
            bound.apply_defaults()
            for name, check in checks.items():
                if not check(bound.arguments[name]):
                    raise ValueError(name + " failed check")
            return fn(*args, **kwargs)
        return wrapper
    return deco`],
],
/* == end decorator-arguments == */
/* == class-decorators == */
'class-decorators': [
  ["m", "What makes an instance usable as a decorator wrapper?", ["__init__","__get__","__call__","__wrap__"], 2, "With __call__ the instance itself can be called like a function."],
  ["m", "Why does a class-based wrapper break on methods without extra work?", ["Classes cannot be called","wraps fails","Methods are static","Its instance is not a descriptor, so it does not bind self"], 3, "Functions bind via __get__; plain objects do not."],
  ["m", "How do you fix the method-binding problem in a class-based decorator?", ["Use staticmethod","Inherit from function","Implement __get__ returning a bound version (e.g. functools.partial(self.__call__, obj) or types.MethodType)","Use __slots__"], 2, "With __get__ it is a descriptor and binds like a function."],
  ["m", "A class decorator (decorating a class) receives…", ["an instance","the metaclass","the module","the class object"], 3, "Returns a (usually the same) class."],
  ["m", "Which standard decorator operates on classes?", ["@property","@staticmethod","@dataclass","@wraps"], 2, "Also @total_ordering, @functools.singledispatchmethod is method-level."],
  ["m", "How to preserve metadata on a class-based wrapper instance?", ["Nothing needed","Inherit from fn","__slots__","functools.update_wrapper(self, fn) in __init__"], 3, "wraps is for functions; update_wrapper works on instances."],
  ["m", "Are class decorators inherited by subclasses?", ["Yes","Only with super()","No: they ran on the parent class object only","Only for dataclass"], 2, "Use __init_subclass__ for inherited behaviour."],
  ["m", "Order: `@classmethod` and a custom `@log` decorator. Which is generally outermost?", ["@log","Order irrelevant","Both inside","@classmethod/@staticmethod"], 3, "A classmethod object cannot be called, so your decorator belongs below it, on the plain function."],
  ["m", "What advantage does a class-based decorator have?", ["Speed","No need for __call__","State and helper methods (reset, stats) with clear structure","Automatic binding"], 2, "Good for complex stateful decorators."],
  ["m", "A class decorator that wraps every method of a class should iterate over…", ["dir(cls)","cls.__mro__","globals()","vars(cls).items(), checking callables (and skipping dunders as needed)"], 3, "vars gives the class’s own namespace."],
  ["m", "Decorating methods inside the class body with a function decorator…", ["fails","needs __get__","works; the wrapper is a function so it binds normally","needs a metaclass"], 2, "Functions are descriptors, so the wrapper receives self."],
  ["m", "What does `types.MethodType(func, obj)` create?", ["A copy of func","A static method","A class","A bound method of func to obj"], 3, "Binding by hand, as __get__ of a function does it."],
  ["m", "What does @dataclass do conceptually?", ["Creates a metaclass","Converts to a dict","Reads annotations and adds __init__, __repr__, __eq__ (and more) to the class","Adds slots always"], 2, "Generated via code templates."],
  ["m", "`@functools.total_ordering` is a decorator applied to…", ["functions","modules","methods only","classes"], 3, "It adds the missing comparison methods to the class."],
  ["m", "`@CountCalls` (a class with `__get__`) decorates the method `hi`. Objects `a` and `b` call it once each. What is `Greeter.hi.count`?", ["1, each object has its own counter","2, the decorator object exists once in the class","0, the class itself has not called it","AttributeError"], 1, "The decorator ran once, at the definition of the class. State per object belongs in the object."],
  ["m", "Where does a class decorator run relative to __init_subclass__?", ["Before","After the class is created (after __init_subclass__)","At first instantiation","Never together"], 1, "Decorators run last."],
  ["m", "What is `__wrapped__` set to by update_wrapper(self, fn)?", ["self","fn","None","the class"], 1, "The same as with wraps, so signature and unwrap work."],
  ["m", "`@Retry(times=5)` is a class whose `__call__(self, fn)` returns an ordinary wrapper function. Does it need `__get__` to work on methods?", ["Yes, every decorator class does","No, the wrapper is a function and binds by itself","Only with update_wrapper","Only for class methods"], 1, "Here the object is only the decorator. What stands in the class afterwards is a function."],
  ["m", "Which statement about decorating a class with a function that replaces it by a subclass is true?", ["Always safe","Can confuse pickling, isinstance and super() unless done carefully","Impossible","Preferred over modification"], 1, "Prefer modifying and returning the same class."],
  ["m", "Why can `@dataclass(slots=True)` surprise you?", ["It deletes the methods of the class","It returns a new class, since slots can only be fixed at creation","It makes the class a singleton","It runs again for every subclass"], 1, "Anything that kept the old class, such as a registry, now knows another class."],
  ["o", `class Count:
    def __init__(self, fn):
        self.fn, self.calls = fn, 0
    def __call__(self, *a):
        self.calls += 1
        return self.fn(*a)
@Count
def add(x, y): return x + y
add(1, 2); add(3, 4)
print(add.calls, type(add).__name__)`, ["2 Count","2 function","0 Count","TypeError"], 0, "The name now refers to a Count instance."],
  ["o", `class Count:
    def __init__(self, fn):
        self.fn = fn
    def __call__(self, *a):
        return self.fn(*a)
class A:
    @Count
    def hi(self): return "hi"
try:
    print(A().hi())
except TypeError:
    print("TypeError")`, ["hi","TypeError","None","AttributeError"], 1, "self is not passed: no __get__."],
  ["o", `import functools
class Count:
    def __init__(self, fn):
        functools.update_wrapper(self, fn)
        self.fn = fn
    def __call__(self, *a):
        return self.fn(*a)
    def __get__(self, obj, objtype=None):
        return self if obj is None else functools.partial(self.__call__, obj)
class A:
    @Count
    def hi(self): return "hi from " + type(self).__name__
print(A().hi(), A.hi.__name__)`, ["hi from A hi","TypeError","hi from A Count","hi from Count hi"], 0, "__get__ binds the instance."],
  ["o", `def add_repr(cls):
    def __repr__(self):
        return cls.__name__ + str(vars(self))
    cls.__repr__ = __repr__
    return cls
@add_repr
class P:
    def __init__(self): self.x = 1
print(P())`, ["P{'x': 1}","<P object>","P(x=1)","TypeError"], 0, "Class decorator adds a method."],
  ["o", `REG = {}
def register(cls):
    REG[cls.__name__.lower()] = cls
    return cls
@register
class Csv: pass
@register
class Json: pass
print(sorted(REG), REG["csv"] is Csv)`, ["['csv', 'json'] True","['Csv', 'Json'] True","[] False","['csv'] True"], 0, "Registry without modification."],
  ["o", `def shout_methods(cls):
    for name, val in list(vars(cls).items()):
        if callable(val) and not name.startswith("__"):
            def make(f):
                return lambda self, *a: f(self, *a).upper()
            setattr(cls, name, make(val))
    return cls
@shout_methods
class G:
    def hi(self): return "hi"
    def bye(self): return "bye"
g = G()
print(g.hi(), g.bye())`, ["HI BYE","hi bye","BYE BYE","TypeError"], 0, "make(f) avoids late binding."],
  ["o", `import functools
def excited(cls):
    orig = cls.greet
    @functools.wraps(orig)
    def greet(self): return orig(self) + "!"
    cls.greet = greet
    return cls
@excited
class A:
    def greet(self): return "hi"
class B(A):
    def greet(self): return "hey"
print(A().greet(), B().greet())`, ["hi! hey","hi! hey!","hi hey","TypeError"], 0, "B overrides greet; the class decorator only modified A."],
  ["o", `from dataclasses import dataclass
@dataclass
class P:
    x: int
    y: int = 0
print(P(1), P(1) == P(1, 0), hasattr(P, "__hash__") and P.__hash__ is None)`, ["P(x=1, y=0) True True","P(x=1) True False","P(x=1, y=0) False True","<P> True True"], 0, "eq=True without frozen sets __hash__ to None."],
  ["o", `import types
class Count:
    def __init__(self, fn): self.fn, self.n = fn, 0
    def __call__(self, *a):
        self.n += 1
        return self.fn(*a)
    def __get__(self, obj, owner=None):
        return self if obj is None else types.MethodType(self, obj)
class A:
    @Count
    def hi(self): return "hi"
a, b = A(), A()
a.hi(); b.hi(); b.hi()
print(A.hi.n, a.hi == a.hi, a.hi is a.hi)`, ["1 True True","3 True False","3 True True","2 False False"], 1, "One Count object for all instances. Each access makes a new bound method, which is equal but not identical."],
  ["o", `import functools
class Memo:
    def __init__(self, fn):
        self.fn, self.cache = fn, {}
        functools.update_wrapper(self, fn)
    def __call__(self, n):
        if n not in self.cache:
            self.cache[n] = self.fn(n)
        return self.cache[n]
@Memo
def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(20), len(fib.cache), fib.__name__)`, ["6765 21 fib","6765 20 fib","6765 21 Memo","TypeError"], 0, "Recursive calls go through the instance (the global name)."],
  ["o", `class Tagged:
    def __init__(self, tag): self.tag = tag
    def __call__(self, cls):
        cls.tag = self.tag
        return cls
@Tagged("v2")
class Api: pass
print(Api.tag, type(Api).__name__)`, ["v2 type","v2 Tagged","None type","TypeError"], 0, "A class-based decorator factory for classes."],
  ["o", `class Base:
    pass
def mark(cls):
    cls.marked = True
    return cls
@mark
class A(Base): pass
class B(A): pass
print(A.marked, B.marked, "marked" in vars(B))`, ["True True False","True False False","True True True","AttributeError"], 0, "B inherits the attribute but the decorator did not run on B."],
  ["t", "Why do class-based decorators fail on methods, and how does implementing __get__ fix it?", "Method binding happens through the descriptor protocol: when you access `obj.method`, Python finds a function in the class and calls `function.__get__(obj, cls)` to create a bound method that passes obj as self. An instance of an ordinary class has no `__get__`, so `obj.method` returns the wrapper instance itself, and calling it passes no self. Implementing `__get__(self, obj, objtype)` makes the wrapper a (non-data) descriptor: return `self` when accessed on the class (obj is None) and a bound callable otherwise (`functools.partial(self.__call__, obj)` or `types.MethodType(self, obj)`). Now the wrapped method receives self correctly."],
  ["t", "Compare function-based and class-based decorators.", "Function-based decorators (closures) are short, bind correctly as methods automatically (the wrapper is a function), and work with functools.wraps directly. They suit most cases. Class-based decorators make state and helper methods explicit (`calls`, `reset()`, `stats()`), allow inheritance for variants, and are easier to introspect in debuggers. Costs: you must use `update_wrapper` and implement `__get__` to support methods, and per-call overhead is slightly higher. Use classes when the decorator has rich state or configuration."],
  ["t", "What can a class decorator do, and when is it preferable to a metaclass or __init_subclass__?", "A class decorator receives the finished class and can add or replace methods, generate code from annotations (dataclass), validate structure, register the class, or wrap methods. It is explicit at the use site and does not affect subclasses (they are not decorated). Prefer it for one-off transformations of specific classes. Use `__init_subclass__` when every subclass of a base should be processed (registration, validation), and a metaclass only when you need class-level behaviour (operators on the class), a custom namespace (__prepare__) or control of instantiation for a whole hierarchy."],
  ["t", "How does @dataclass generate methods, and what options matter most?", "dataclass reads the class annotations in order to build a list of fields (with defaults and `field()` options), then generates source code for methods such as `__init__`, `__repr__`, `__eq__` and optionally ordering methods, `__hash__`, `__match_args__`, and compiles them with exec, attaching them to the class. Key options: `frozen=True` (immutability, hashability), `order=True` (comparison by field tuple), `slots=True` (3.10, memory and attribute safety), `kw_only=True` (keyword-only init), `eq=False` (identity semantics), `field(default_factory=list)` for mutable defaults, and `__post_init__` for validation."],
  ["t", "Why is a singleton implemented with a class decorator considered problematic?", "The decorator typically replaces the class with a function that returns the cached instance, so the name no longer refers to a class: `isinstance(x, Config)` fails, you cannot subclass it, class attributes and static methods are inaccessible through the name, type checkers are confused, and pickling breaks. Alternatives: a module-level instance (modules are already singletons), dependency injection of one instance, or a metaclass `__call__` cache if a class-level guarantee is truly required. Singletons also hurt testability because state persists between tests."],
  ["t", "How would you write a decorator that wraps every public method of a class (e.g. for logging)?", "Write a function taking `cls`, iterate over `list(vars(cls).items())` (a copy, since you modify the class), select plain functions (`inspect.isfunction`) whose names do not start with an underscore, wrap each with a function decorator that uses functools.wraps, and `setattr(cls, name, wrapped)`. Handle staticmethod/classmethod objects by unwrapping `__func__` and re-wrapping in the same type. Return cls. Watch for late binding in loops (use a helper function to create each wrapper), inherited methods (not in vars(cls)), and performance."],
  ["t", "What does functools.update_wrapper do differently from wraps?", "They are the same mechanism: `wraps(fn)` is a decorator factory that calls `update_wrapper(wrapper, fn)`. update_wrapper is the direct function form, convenient when the wrapper is an object you are constructing, e.g. in a class-based decorator’s `__init__`: `functools.update_wrapper(self, fn)` copies `__name__`, `__doc__`, `__qualname__`, `__module__`, annotations, merges `__dict__` into the instance’s dict and sets `self.__wrapped__ = fn`."],
  ["t", "Explain how classmethod/staticmethod interact with other decorators.", "classmethod and staticmethod return descriptor objects, not functions. A function decorator applied outside them receives a descriptor (not callable before 3.10 for staticmethod), so wraps and calling fail; apply custom decorators to the function first (below @classmethod), keeping @classmethod/@staticmethod outermost. Python 3.9 allowed classmethod to wrap other descriptors (e.g. properties), but that chaining was deprecated in 3.11 and removed in 3.13; do not rely on it. When wrapping methods programmatically, unwrap via `__func__` and re-apply the same descriptor type."],
  ["t", "How would you count calls per instance (not per class) for a decorated method?", "The decorator wraps the function once at class creation, so state stored on the wrapper is shared across all instances. To count per instance, store state on the instance: inside the wrapper, `self.__dict__.setdefault(\"_calls\", Counter())[fn.__name__] += 1`, or keep a `weakref.WeakKeyDictionary` mapping instances to counts in the decorator closure (does not keep instances alive and works with slots if __weakref__ is present). Avoid a plain dict keyed by self: it leaks every instance."],
  ["t", "What are the pros and cons of decorators that replace a class with a subclass or proxy?", "Pros: you can add behaviour without modifying the original class (useful for third-party classes) and keep the original available. Cons: the decorated name refers to a different class, which affects `__name__`/`__qualname__` (pickling), `super()` calls inside methods, isinstance checks against the original, class identity in registries, and type checking. Prefer modifying and returning the same class, or composition (wrapping instances) when you cannot modify the class."],
  ["c", "A class-based counting decorator that works on methods", "Write class `CountCalls` used as `@CountCalls` on functions **and methods**. It exposes `.calls`, preserves `__name__`/`__doc__`, and binds `self` correctly when used on a method.", `class CountCalls:
    def __init__(self, fn):
        self.fn = fn
        self.calls = 0
    def __call__(self, *args, **kwargs):
        self.calls += 1
        return self.fn(*args, **kwargs)`, `@CountCalls
def f(x):
    "doc f"
    return x
class A:
    @CountCalls
    def m(self, y): return (type(self).__name__, y)
assert f(1) == 1 and f.calls == 1 and f.__name__ == "f" and f.__doc__ == "doc f"
a = A()
assert a.m(2) == ("A", 2) and a.m(3) == ("A", 3)
assert A.m.calls == 2`, `import functools

class CountCalls:
    def __init__(self, fn):
        functools.update_wrapper(self, fn)
        self.fn = fn
        self.calls = 0
    def __call__(self, *args, **kwargs):
        self.calls += 1
        return self.fn(*args, **kwargs)
    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return functools.partial(self.__call__, obj)`],
  ["c", "Log every public method", "Write class decorator `log_methods(cls)` that wraps every public plain method (not starting with `_`) defined on the class so each call appends `\"ClassName.method\"` to `LOG` before running. Keep method names with wraps and return the class itself.", `LOG = []

def log_methods(cls):
    return cls`, `LOG.clear()
@log_methods
class Acct:
    def __init__(self): self.bal = 0
    def deposit(self, n): self.bal += n; return self.bal
    def withdraw(self, n): self.bal -= n; return self.bal
    def _secret(self): return 1
a = Acct()
assert a.deposit(5) == 5 and a.withdraw(2) == 3 and a._secret() == 1
assert LOG == ["Acct.deposit", "Acct.withdraw"], LOG
assert Acct.deposit.__name__ == "deposit"`, `import functools, inspect
LOG = []

def log_methods(cls):
    def wrap(name, fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            LOG.append(cls.__name__ + "." + name)
            return fn(*args, **kwargs)
        return wrapper
    for name, value in list(vars(cls).items()):
        if not name.startswith("_") and inspect.isfunction(value):
            setattr(cls, name, wrap(name, value))
    return cls`],
  ["c", "A frozen-attributes class decorator", "Write `frozen_after_init(cls)` that makes instances immutable once `__init__` finishes: setting or deleting attributes afterwards raises `AttributeError`, while `__init__` itself can assign freely. Return the same class.", `def frozen_after_init(cls):
    return cls`, `@frozen_after_init
class P:
    def __init__(self, x, y):
        self.x, self.y = x, y
p = P(1, 2)
assert (p.x, p.y) == (1, 2)
for action in (lambda: setattr(p, "x", 5), lambda: delattr(p, "y")):
    try:
        action(); raise AssertionError("must be frozen")
    except AttributeError:
        pass
q = P(3, 4)
assert q.x == 3`, `def frozen_after_init(cls):
    orig_init = cls.__init__
    def __init__(self, *args, **kwargs):
        object.__setattr__(self, "_frozen", False)
        orig_init(self, *args, **kwargs)
        object.__setattr__(self, "_frozen", True)
    def __setattr__(self, name, value):
        if getattr(self, "_frozen", False):
            raise AttributeError("frozen: cannot set " + name)
        object.__setattr__(self, name, value)
    def __delattr__(self, name):
        if getattr(self, "_frozen", False):
            raise AttributeError("frozen: cannot delete " + name)
        object.__delattr__(self, name)
    cls.__init__, cls.__setattr__, cls.__delattr__ = __init__, __setattr__, __delattr__
    return cls`],
],
/* == end class-decorators == */
/* == decorator-patterns == */
'decorator-patterns': [
  ["m", "Which pattern does `@app.route(\"/x\")` implement?", ["Caching","Retry","Timing","Registration"], 3, "It records the view function."],
  ["m", "An authorization decorator should check permissions…", ["at import time","in __init__","inside the wrapper on every call","never"], 2, "Rights belong to the request, and they can change between two calls."],
  ["m", "How should a decorator handle an async function?", ["Wrap with a sync wrapper","Use asyncio.run in the wrapper","It cannot","Detect it (inspect.iscoroutinefunction) and return an async wrapper that awaits"], 3, "Sync wrappers return an unawaited coroutine."],
  ["m", "Wrapping an async function with a plain sync timing wrapper measures…", ["the full await time","nothing","only coroutine creation (almost zero)","an error"], 2, "The body runs when awaited later."],
  ["m", "A validation decorator that uses type hints should read them with…", ["fn.__annotations__ raw always","dir(fn)","eval","typing.get_type_hints(fn) (resolves strings/forward refs)"], 3, "Handles postponed annotations."],
  ["m", "What does a “circuit breaker” decorator do?", ["Retries forever","Caches results","Stops calling a failing dependency for a cool-down period after repeated failures","Logs calls"], 2, "Fail fast instead of piling up timeouts."],
  ["m", "What is `contextlib.ContextDecorator` for?", ["Async only","Caching","Classes only","Making a context manager usable as a decorator too"], 3, "with-block or @decorator."],
  ["m", "Signature-preserving decorators matter for which frameworks most?", ["NumPy","requests","FastAPI, pytest, Click, Typer","logging"], 2, "They build behaviour from signatures."],
  ["m", "A caching decorator for methods should usually key on…", ["self (the object) only","id(self) without care","nothing","an explicit, hashable identity plus arguments, without keeping self alive"], 3, "Avoid leaks; consider cached_property or per-instance caches."],
  ["m", "What does a “trace/observability” decorator typically add?", ["Retries","Caching","Spans/metrics with function name, duration and outcome","Validation"], 2, "OpenTelemetry provides such decorators."],
  ["m", "Where should the decision “is the user an admin?” come from in a decorator?", ["A global set at import","The request/context available at call time (argument or ContextVar)","The decorator arguments only","Environment variables"], 1, "Decorator args configure the rule; call context supplies the user."],
  ["m", "A `@timeout(seconds)` decorator is straightforward to implement correctly for…", ["sync CPU code","async code via asyncio.timeout","any code with signals on all platforms","threads"], 1, "Killing sync code safely is hard; async has cancellation."],
  ["m", "Which is a risk of decorators that swallow exceptions (e.g. @suppress)?", ["Speed","Hidden bugs and None results flowing onward","Memory","None"], 1, "Return explicit results or log loudly."],
  ["m", "What does `@functools.singledispatchmethod` do?", ["Caches methods","Dispatches a method on the type of its first non-self argument","Makes methods static","Retries"], 1, "singledispatch for methods."],
  ["m", "Client, service and database driver each retry three times. How many queries can one click cause?", ["3","9","27","6"], 2, "The attempts multiply: 3 × 3 × 3. So retry in one layer only."],
  ["m", "Idempotency matters for which decorator?", ["@timed","@retry","@register","@deprecated"], 1, "Retrying non-idempotent operations duplicates effects."],
  ["m", "A decorator that injects a database session into the function is an example of…", ["Strategy","Dependency injection (Concatenate in typing)","Singleton","Visitor"], 1, "It adds a leading parameter."],
  ["m", "Why log with `stacklevel=2` (or more) in decorator-based logging helpers?", ["Faster","So the log record points at the caller, not the wrapper","Required","Prevents duplicates"], 1, "Same idea as warnings stacklevel."],
  ["m", "Best way to make a decorator configurable per environment (prod vs test)?", ["if statements on globals at import","Read configuration at call time or inject dependencies","Monkeypatch after import","Two copies of code"], 1, "Decorator bodies run once at import."],
  ["m", "`@cached` stands **above** `@require(role=\"admin\")`. What can happen?", ["The guard runs twice","Nothing is ever stored","The guard raises at import","A guest gets the stored answer that was made for an admin"], 3, "A hit answers before the guard is asked. The guard belongs above the cache."],
  ["o", `import asyncio, inspect, functools
def timed(fn):
    if inspect.iscoroutinefunction(fn):
        @functools.wraps(fn)
        async def aw(*a): return "async " + await fn(*a)
        return aw
    @functools.wraps(fn)
    def w(*a): return "sync " + fn(*a)
    return w
@timed
async def get(): return "a"
@timed
def put(): return "p"
async def main():
    print(await get(), put(), inspect.iscoroutinefunction(get))
await main()`, ["async a sync p True","sync a sync p False","async a sync p False","TypeError"], 0, "Separate async wrapper keeps it a coroutine function."],
  ["o", `def sync_wrapper(fn):
    def w(*a): return fn(*a)
    return w
@sync_wrapper
async def job(): return 1
import inspect
r = job()
print(type(r).__name__, inspect.iscoroutinefunction(job))
r.close()`, ["coroutine False","int False","coroutine True","int True"], 0, "The sync wrapper returns an unawaited coroutine."],
  ["o", `ROUTES = {}
def route(path):
    def deco(fn):
        ROUTES[path] = fn
        return fn
    return deco
@route("/")
def home(): return "home"
@route("/about")
def about(): return "about"
print({p: f() for p, f in ROUTES.items()})`, ["{'/': 'home', '/about': 'about'}","{}","{'home': '/', 'about': '/about'}","TypeError"], 0, "The decorator stores each function and returns it unchanged."],
  ["o", `import functools
def requires(role):
    def deco(fn):
        @functools.wraps(fn)
        def w(user, *a):
            if role not in user["roles"]:
                return "403"
            return fn(user, *a)
        return w
    return deco
@requires("admin")
def delete(user, item): return "deleted " + item
print(delete({"roles": ["admin"]}, "x"), delete({"roles": []}, "y"))`, ["deleted x 403","403 403","deleted x deleted y","TypeError"], 0, "The wrapper checks the role at each call."],
  ["o", `from contextlib import ContextDecorator
log = []
class tag(ContextDecorator):
    def __init__(self, name): self.name = name
    def __enter__(self): log.append("+" + self.name)
    def __exit__(self, *exc): log.append("-" + self.name)
@tag("deco")
def f(): log.append("body")
f()
with tag("with"):
    log.append("block")
print(*log)`, ["+deco body -deco +with block -with","body +deco -deco +with block -with","+deco -deco body +with -with block","TypeError"], 0, "One class for both: around a function as a decorator, around a part as a with block."],
  ["o", `import functools
def suppress(*errs):
    def deco(fn):
        @functools.wraps(fn)
        def w(*a):
            try:
                return fn(*a)
            except errs:
                return None
        return w
    return deco
@suppress(ZeroDivisionError)
def div(a, b): return a / b
print(div(4, 2), div(1, 0))`, ["2.0 None","2 None","2.0 ZeroDivisionError","None None"], 0, "Swallowed errors become None."],
  ["o", `state = {"fails": 0, "open": False}
def breaker(limit):
    def deco(fn):
        def w():
            if state["open"]:
                return "fast-fail"
            try:
                return fn()
            except IOError:
                state["fails"] += 1
                if state["fails"] >= limit:
                    state["open"] = True
                return "error"
        return w
    return deco
@breaker(2)
def call(): raise IOError
print([call() for _ in range(4)])`, ["['error', 'error', 'fast-fail', 'fast-fail']","['error', 'error', 'error', 'error']","['error', 'fast-fail', 'fast-fail', 'fast-fail']","IOError"], 0, "Opens after 2 failures."],
  ["o", `import functools, typing
def typed(fn):
    hints = typing.get_type_hints(fn)
    @functools.wraps(fn)
    def w(**kw):
        for k, v in kw.items():
            if not isinstance(v, hints[k]):
                return "bad " + k
        return fn(**kw)
    return w
@typed
def mk(name: str, age: int): return name + str(age)
print(mk(name="a", age=3), mk(name="a", age="3"))`, ["a3 bad age","a3 a3","bad name bad age","TypeError"], 0, "Runtime type checks from hints."],
  ["o", `import asyncio, functools
def timeout(sec):
    def deco(fn):
        @functools.wraps(fn)
        async def w(*a):
            try:
                async with asyncio.timeout(sec):
                    return await fn(*a)
            except TimeoutError:
                return "timeout"
        return w
    return deco
@timeout(0.05)
async def slow(d):
    await asyncio.sleep(d)
    return "done"
print(await slow(0.01), await slow(1))`, ["done timeout","timeout timeout","done done","TimeoutError"], 0, "Async-aware timeout via cancellation."],
  ["o", `from functools import singledispatchmethod
class Fmt:
    @singledispatchmethod
    def show(self, x): return "obj"
    @show.register
    def _(self, x: int): return "int"
    @show.register
    def _(self, x: str): return "str"
f = Fmt()
print(f.show(1), f.show("s"), f.show(1.5))`, ["int str obj","obj obj obj","int str float","TypeError"], 0, "Dispatch on the first argument after self."],
  ["o", `import functools
def memo(fn):
    cache = {}
    @functools.wraps(fn)
    def w(*a):
        if a not in cache:
            cache[a] = fn(*a)
        return cache[a]
    w.cache = cache
    return w
@memo
def slow_sq(x):
    print("computing", x, end=" ")
    return x * x
print(slow_sq(3) + slow_sq(3), len(slow_sq.cache))`, ["computing 3 18 1","computing 3 computing 3 18 2","18 1","computing 3 9 1"], 0, "Second call is a cache hit."],
  ["o", `def once(fn):
    done = []
    def w(*a):
        if not done:
            done.append(fn(*a))
        return done[0]
    return w
@once
def init(x):
    print("init", x, end=" ")
    return x
print(init(1), init(2))`, ["init 1 1 1","init 1 init 2 1 2","1 1","init 2 2 2"], 0, "Runs only the first time."],
  ["t", "How do you write a decorator that works correctly for both sync and async functions?", "Inspect the function at decoration time with `inspect.iscoroutinefunction(fn)`. If it is async, define and return an `async def wrapper(*args, **kwargs)` that awaits `fn(*args, **kwargs)` and does the before/after work around the await (timing, error handling, timeouts with asyncio.timeout); otherwise return a normal sync wrapper. Apply functools.wraps to both. A single sync wrapper around an async function would return the coroutine immediately: timing measures nothing, try/except never sees errors, and the result is an unawaited coroutine. Also mark the wrapper as a coroutine function (since the async def wrapper is one, introspection keeps working)."],
  ["t", "Describe how authorization decorators in web frameworks work and their pitfalls.", "A decorator like `@requires(\"admin\")` wraps a view; on each call it obtains the current user from the request (argument, framework global like flask.g, or a ContextVar), checks the role or permission, and either calls the view or returns/raises 401/403. Pitfalls: decorator order (route registration must receive the protected function), forgetting the decorator on new endpoints (prefer deny-by-default middleware or router-level dependencies), checking only roles instead of object-level permissions (can this user edit this record?), and leaking existence of resources through different error codes. Centralised policy functions plus tests for every endpoint help."],
  ["t", "What is a circuit breaker, and how would you implement it as a decorator?", "A circuit breaker stops calling a failing dependency after repeated failures (open state), fails fast for a cool-down period, then lets a trial call through (half-open); success closes the circuit, failure reopens it. It prevents piling up timeouts and gives the dependency time to recover. Implementation: decorator factory with `failure_threshold`, `reset_timeout`, which exceptions count, an injected clock; state (failures, state, opened_at) kept per decorated function (or per dependency key) with a lock for threads; raise a CircuitOpen error in open state; expose state for metrics. Libraries: pybreaker, or resilience features in service meshes."],
  ["t", "How do you keep decorated functions compatible with frameworks that inspect signatures?", "Always use functools.wraps so `__wrapped__` is set; inspect.signature then reports the original parameters (FastAPI builds request parsing, pytest injects fixtures, Click builds options from it). If the decorator changes the signature (injects or removes a parameter), set `wrapper.__signature__` explicitly to the new signature (e.g. drop the injected parameter with `sig.replace(parameters=...)`). Also preserve async-ness (async wrapper for async functions) and type hints (ParamSpec in annotations) so static tools see the right shape."],
  ["t", "What are the dangers of a @suppress or @safe decorator that returns None on exceptions?", "It converts errors into None values that propagate far from the cause, producing confusing failures later (AttributeError on None) or silently wrong results (missing data treated as empty). It hides bugs that should be fixed and can mask security problems. If you need graceful degradation, catch specific expected exceptions, log them with context, return an explicit fallback value or a Result object, and count them in metrics. contextlib.suppress is acceptable for narrow, expected cases (FileNotFoundError when deleting)."],
  ["t", "Compare decorators with middleware for cross-cutting concerns.", "Decorators apply to individual functions, are explicit at the definition site and allow per-function configuration (a specific rate limit or cache TTL). Middleware (WSGI/ASGI middleware, framework dependencies, interceptors) applies to every request centrally, which is better for concerns that must never be forgotten (authentication, request ids, error handling, CORS, compression). A common design: middleware for universal concerns, decorators (or framework dependencies) for endpoint-specific policies, keeping each layer small and tested."],
  ["t", "How would you implement a caching decorator safe for methods and concurrent use?", "Key the cache by an explicit, hashable representation of the arguments; for methods avoid keeping `self` alive: store per-instance caches on the instance (`instance.__dict__` like cached_property) or in a `WeakKeyDictionary` keyed by instance. Add a maxsize with LRU eviction and optional TTL. For threads protect the dict with a lock, and add single-flight: the first caller computes while others wait on a Future for the same key, avoiding duplicate expensive work. For async use asyncio.Lock/asyncio.Future similarly. Expose cache_clear and stats."],
  ["t", "What does ContextDecorator enable, and when would you use it?", "`contextlib.ContextDecorator` (and `@contextmanager`-generated objects, which inherit its behaviour) lets one object work both as a context manager and as a function decorator: `@timer()` wraps the whole function in `with timer():`. Use it for concerns that sometimes apply to a whole function and sometimes to a block: timing, tracing spans, transactions, temporarily changing settings, suppressing specific warnings. Note that one instance is reused across calls when used as a decorator, so state must be reset in `__enter__` or created per call (contextmanager handles this by recreating the generator)."],
  ["t", "How do decorators support plugin and event systems?", "Registration decorators record functions or classes in a registry at import time: `@bus.on(\"order_placed\")`, `@app.route`, `@cli.command`, `@pytest.fixture`. They return the original object, so there is no runtime overhead, and the registry can store metadata (priority, filters) passed as decorator arguments. Discovery then requires that modules be imported (explicit imports, entry points). Tests can create isolated registries; unregistration can be supported for dynamic plugins. Typed decorators (ParamSpec, type[E]) keep handler signatures checked."],
  ["t", "What makes a decorator production-ready? Give a checklist.", "functools.wraps (metadata, __wrapped__, signature); forwards *args/**kwargs and returns the result; async-aware; configuration validated at decoration time; injectable dependencies (clock, sleep, logger) for tests; state scoped correctly (per function or per instance, bounded, thread-safe); exceptions handled deliberately (no silent swallowing, CancelledError never caught by Exception handlers); minimal per-call overhead; documented ordering requirements; type hints with ParamSpec; tests for success, failure and metadata. Also consider observability: log with stacklevel so records point at the caller, and emit metrics."],
  ["c", "Async-aware timing decorator", "Write `timed(fn)` that works for sync and async functions: it stores the last duration (seconds, float >= 0) on `wrapper.last` and returns the result. For async functions the wrapper must itself be a coroutine function and measure the awaited time.", `import time

def timed(fn):
    def wrapper(*a, **k):
        t = time.perf_counter()
        r = fn(*a, **k)
        wrapper.last = time.perf_counter() - t
        return r
    return wrapper`, `import asyncio, inspect
@timed
def s(x): return x * 2
@timed
async def a(d):
    await asyncio.sleep(d)
    return "ok"
assert s(2) == 4 and s.last >= 0
assert inspect.iscoroutinefunction(a), "async wrapper required"
assert await a(0.05) == "ok" and a.last >= 0.04, a.last
assert a.__name__ == "a"`, `import time, functools, inspect

def timed(fn):
    if inspect.iscoroutinefunction(fn):
        @functools.wraps(fn)
        async def awrapper(*a, **k):
            t = time.perf_counter()
            try:
                return await fn(*a, **k)
            finally:
                awrapper.last = time.perf_counter() - t
        awrapper.last = None
        return awrapper
    @functools.wraps(fn)
    def wrapper(*a, **k):
        t = time.perf_counter()
        try:
            return fn(*a, **k)
        finally:
            wrapper.last = time.perf_counter() - t
    wrapper.last = None
    return wrapper`],
  ["c", "Circuit breaker", "Write `breaker(threshold, reset_after, clock)`: after `threshold` consecutive failures the circuit opens and calls raise `CircuitOpen` without calling the function, until `reset_after` seconds pass; then one trial call is allowed (success closes and resets the count, failure reopens). Successful calls reset the failure count.", `class CircuitOpen(Exception):
    pass

def breaker(threshold, reset_after, clock):
    def deco(fn):
        return fn
    return deco`, `now = [0.0]
calls = []
ok = {"v": False}
@breaker(2, 10, clock=lambda: now[0])
def svc():
    calls.append(now[0])
    if not ok["v"]:
        raise IOError("down")
    return "up"
for _ in range(2):
    try: svc()
    except IOError: pass
try:
    svc(); raise AssertionError("should be open")
except CircuitOpen:
    pass
assert len(calls) == 2
now[0] = 11; ok["v"] = True
assert svc() == "up" and len(calls) == 3
ok["v"] = False
try: svc()
except IOError: pass
assert svc.__name__ == "svc"`, `import functools

class CircuitOpen(Exception):
    pass

def breaker(threshold, reset_after, clock):
    def deco(fn):
        state = {"fails": 0, "opened": None}
        @functools.wraps(fn)
        def wrapper(*a, **k):
            if state["opened"] is not None:
                if clock() - state["opened"] < reset_after:
                    raise CircuitOpen(fn.__name__)
                state["opened"] = None          # half-open: allow one trial
                state["fails"] = threshold - 1
            try:
                result = fn(*a, **k)
            except Exception:
                state["fails"] += 1
                if state["fails"] >= threshold:
                    state["opened"] = clock()
                raise
            state["fails"] = 0
            return result
        return wrapper
    return deco`],
  ["c", "Event registry with priorities", "Write `Registry` with `on(event, priority=0)` (a registration decorator returning the function unchanged) and `emit(event, payload)` that calls handlers for that event in descending priority (ties keep registration order) and returns their results as a list.", `class Registry:
    def __init__(self):
        self.handlers = {}
    def on(self, event, priority=0):
        def deco(fn):
            self.handlers[event] = fn
        return deco
    def emit(self, event, payload):
        return [self.handlers[event](payload)]`, `r = Registry()
@r.on("save")
def audit(p): return "audit " + p
@r.on("save", priority=10)
def validate(p): return "validate " + p
@r.on("save")
def notify(p): return "notify " + p
assert r.emit("save", "x") == ["validate x", "audit x", "notify x"], r.emit("save", "x")
assert r.emit("other", "y") == []
assert audit("z") == "audit z"`, `class Registry:
    def __init__(self):
        self.handlers = {}
        self._seq = 0
    def on(self, event, priority=0):
        def deco(fn):
            self._seq += 1
            self.handlers.setdefault(event, []).append((-priority, self._seq, fn))
            return fn
        return deco
    def emit(self, event, payload):
        return [fn(payload) for _, _, fn in sorted(self.handlers.get(event, []), key=lambda t: t[:2])]`],
],
/* == end decorator-patterns == */
/* == decorator-basics == */
'decorator-basics': [
  ["m", "`@d` above `def f` is equivalent to…", ["f = d","d(f) on every call","f.decorate(d)","f = d(f) right after the def"], 3, "Pure shorthand: the name is bound to whatever d returns."],
  ["m", "When does the decorator function body (outside the wrapper) run?", ["On every call","Never","At interpreter exit","Once, when the decorated def executes (usually import time)"], 3, "Only the wrapper runs at each call."],
  ["m", "`@a` then `@b` over `def f` means…", ["f = b(a(f))","f = a(f) and b(f)","f = a(b(f))","Order does not matter"], 2, "Decorators are applied from the bottom up."],
  ["m", "Calling a function decorated `@a @b` runs wrappers in which order?", ["b then a","f first","random","a then b then f"], 3, "Outermost wrapper first."],
  ["m", "What does `functools.wraps` NOT copy?", ["__name__","__doc__","The function’s behaviour/code","__qualname__"], 2, "It copies metadata and sets __wrapped__."],
  ["m", "Why does FastAPI or pytest need decorated functions to use wraps?", ["Speed","Logging","They inspect signatures; wraps’ __wrapped__ lets inspect.signature report the original","Security"], 2, "Without it they see (*args, **kwargs)."],
  ["m", "Most common bug in a wrapper?", ["Using *args","Using wraps","Naming it wrapper","Forgetting to return fn(*args, **kwargs)’s result"], 3, "The decorated function then returns None."],
  ["m", "What does `return wrapper()` (instead of `return wrapper`) in a decorator do?", ["Same thing","Raises SyntaxError","Calls the wrapper at decoration time and binds the name to its result","Makes it async"], 2, "Later calls then fail with “object is not callable”."],
  ["m", "Can a decorator return the original function unchanged?", ["No","Only for classes","Only with wraps","Yes, e.g. registration decorators"], 3, "Zero overhead, full introspection."],
  ["m", "How do you reach the undecorated function when wraps was used?", ["fn.__func__","fn.__code__","inspect.unwrap(fn) or fn.__wrapped__","Impossible"], 2, "Useful in tests, to check the plain logic."],
  ["m", "Which statement about decorating with `@property` is true?", ["It returns a function","It runs per call","It is not a decorator","It returns a descriptor object, not a function"], 3, "Decorators may return any object."],
  ["m", "A decorator that reads an environment variable in its body reads it…", ["once at decoration (import) time","on every call","never","lazily"], 0, "Put per-call logic in the wrapper."],
  ["m", "What signature should a general-purpose wrapper have?", ["def wrapper(x)","def wrapper(self)","def wrapper(*args, **kwargs)","def wrapper()"], 2, "Accept and forward everything, then it fits any function."],
  ["m", "Which is a valid decorator expression since Python 3.9 (PEP 614)?", ["Only names","Only calls","Only attributes","Any expression, e.g. @buttons[0].on_click"], 3, "Before 3.9 only names with dots and one call were allowed."],
  ["m", "Where does Flask’s @app.route need to go relative to @login_required?", ["Above it (outermost), so it registers the protected wrapper","Below it","Anywhere","In a separate file"], 0, "route registers what it receives."],
  ["m", "Decorating a function changes `f.__qualname__` without wraps to…", ["the same","None","decorator.<locals>.wrapper","f"], 2, "Hence confusing tracebacks."],
  ["m", "What is the overhead of a wrapper per call?", ["Zero","A thread switch","A copy of arguments","One extra Python function call plus argument packing"], 3, "Matters only in very hot paths."],
  ["m", "Is `__wrapped__` followed by inspect.signature?", ["No","Yes, unless follow_wrapped=False","Only for methods","Only in 3.13"], 1, "Signature reports the original."],
  ["m", "A normal timing wrapper (`start`, `return fn(...)`, `finally: stop`) decorates a generator function. What does it measure?", ["The time of the complete loop","The time up to the first item","Almost nothing: the call only creates the generator","It raises a TypeError"], 2, "The body runs in the loop, after the call. The wrapper must itself be a generator (`yield from`)."],
  ["m", "A cache dict is defined at module level and used by all functions decorated with `@memo`. Key: the arguments. What goes wrong?", ["Nothing, a module is the right place","`f(1)` and `g(1)` share an entry, so g may return the result of f","The cache is emptied at each call","It only works with keyword arguments"], 1, "State per function belongs in the body of the decorator, which runs once per function."],
  ["o", `def shout(fn):
    def wrapper(*a, **k):
        return fn(*a, **k).upper()
    return wrapper
@shout
def greet(n):
    "Say hi."
    return "hi " + n
print(greet("ada"), greet.__name__, greet.__doc__)`, ["HI ADA wrapper None","HI ADA greet Say hi.","hi ada greet Say hi.","HI ADA wrapper Say hi."], 0, "Without wraps the metadata is the wrapper’s."],
  ["o", `log = []
def a(fn):
    def w(): log.append("a"); return fn()
    return w
def b(fn):
    def w(): log.append("b"); return fn()
    return w
@a
@b
def f(): log.append("f")
f()
print(log)`, ["['b', 'a', 'f']","['a', 'b', 'f']","['f', 'b', 'a']","['a', 'f']"], 1, "The call goes from the top layer to the bottom."],
  ["o", `def register(fn):
    print("registering", fn.__name__, end=" ")
    return fn
@register
def job(): return "ran"
print(job())`, ["ran registering job","registering job ran","registering job","ran"], 1, "Decorator body runs at definition."],
  ["o", `def broken(fn):
    def wrapper(*a):
        fn(*a)
    return wrapper
@broken
def add(x, y): return x + y
print(add(1, 2))`, ["3","None","TypeError","wrapper"], 1, "The wrapper calls fn, but it does not return the result."],
  ["o", `import functools
def deco(fn):
    @functools.wraps(fn)
    def wrapper(*a, **k): return fn(*a, **k) * 2
    return wrapper
@deco
@deco
def one(): return 1
print(one(), one.__wrapped__(), functools.reduce(lambda f, _: f.__wrapped__, range(2), one)())`, ["4 2 1","2 1 1","4 4 1","4 2 2"], 0, "Each layer doubles; unwrapping twice reaches the original."],
  ["o", `import inspect, functools
def deco(fn):
    @functools.wraps(fn)
    def w(*args, **kwargs): return fn(*args, **kwargs)
    return w
@deco
def area(w: int, h: int = 1) -> int: return w * h
print(inspect.signature(area))`, ["(*args, **kwargs)","(w: int, h: int = 1) -> int","(w, h=1)","()"], 1, "signature follows __wrapped__."],
  ["o", `calls = 0
def count(fn):
    def w(*a):
        global calls
        calls += 1
        return fn(*a)
    return w
@count
def f(x): return x
f(1); f(2)
g = count(f)
g(3)
print(calls)`, ["3","4","2","1"], 1, "g has two counting layers."],
  ["o", `def counted(fn):
    def w():
        w.calls += 1
        return fn()
    w.calls = 0
    return w
def f(): return "f"
a = counted(f)
b = counted(f)
a(); a(); b()
print(a.calls, b.calls)`, ["2 1","3 3","2 2","UnboundLocalError"], 0, "Each run of the decorator makes a new wrapper with a counter of its own, even for the same function."],
  ["o", `def trace(fn):
    def w(*a, **k):
        print("->", fn.__name__, a, k, end=" ")
        return fn(*a, **k)
    return w
@trace
def power(b, e=2): return b ** e
print(power(3, e=3))`, ["-> power (3,) {'e': 3} 27","27 -> power (3,) {'e': 3}","-> w (3,) {'e': 3} 27","-> power (3, 3) {} 27"], 0, "fn is the original function; it prints before returning."],
  ["o", `def deco(fn):
    def wrapper(): return fn()
    return wrapper()
@deco
def hello(): return "hi"
print(hello)`, ["<function wrapper>","hi","TypeError","None"], 1, "wrapper() was called at decoration time."],
  ["o", `import functools
def deco(fn):
    @functools.wraps(fn)
    def w(): return fn()
    return w
def f(): pass
f.tag = "x"
g = deco(f)
print(g.tag, g is f)`, ["x False","AttributeError","x True","None False"], 0, "wraps merges the __dict__ of the original into the wrapper."],
  ["o", `handlers = {}
def on(event):
    def deco(fn):
        handlers[event] = fn
        return fn
    return deco
@on("start")
def boot(): return "booted"
print(list(handlers), handlers["start"] is boot, boot())`, ["['start'] True booted","[] True booted","['start'] False booted","['boot'] True booted"], 0, "Registration returns the same function."],
  ["t", "Explain exactly what the @ syntax does and why decorators are “just functions”.", "`@expr` above a def evaluates expr, defines the function, then calls `expr(function)` and binds the original name to the result. Nothing else happens: no protocol, no special type. Any callable that takes a function and returns something works. So decorators combine three ordinary features: functions are objects (can be passed and returned), closures (the wrapper remembers the original function and configuration), and argument forwarding with *args/**kwargs. Understanding this makes decorators debuggable: rewrite `@d def f` as `f = d(f)` and reason about it."],
  ["t", "What does functools.wraps copy and why does each piece matter?", "It calls update_wrapper, copying `__module__`, `__name__`, `__qualname__`, `__doc__`, `__annotations__` (and `__type_params__` in 3.12+), merging `__dict__`, and setting `__wrapped__`. Names and qualnames make logs, tracebacks, metrics and Flask endpoint names correct; docstrings keep help() and documentation tools working; annotations keep type-driven frameworks working; the merged dict preserves attributes set by inner decorators; `__wrapped__` lets inspect.signature report the real parameters (FastAPI, pytest fixtures, Click) and lets tests unwrap to the raw function."],
  ["t", "Explain import time vs call time for decorators and give real examples of import-time behaviour.", "The decorator itself runs once, when the def statement executes, which for module-level functions is when the module is imported. The wrapper it returns runs on every call. Import-time behaviour is what registration frameworks rely on: Flask `@app.route` adds URL rules, Celery `@app.task` registers tasks, pytest `@fixture` registers fixtures, click `@command` builds the CLI, and plugin registries record handlers. The flip side: slow work or reading configuration in the decorator body happens at import, so per-call logic must live in the wrapper."],
  ["t", "How do stacked decorators compose, and why does order matter? Give an example.", "`@a @b def f` is `f = a(b(f))`: b wraps the original, a wraps b’s wrapper. Calls enter a’s wrapper first, then b’s, then f; results return through b then a. Order changes semantics: `@cache` above `@retry` caches the final successful result (retries happen only on cache misses), while `@retry` above `@cache` retries a call that may simply hit a cached failure or cached result. In Flask `@app.route` must be outermost so the registered view is the protected one. `@staticmethod`/`@classmethod` should generally be outermost."],
  ["t", "List the classic decorator bugs and how to avoid each.", "(1) Not returning the wrapped function’s result → always `return fn(*args, **kwargs)`. (2) `return wrapper()` instead of `return wrapper`. (3) A fixed signature like `def wrapper(x)` → use *args/**kwargs. (4) Missing functools.wraps → lost metadata and signatures. (5) State in the wrong scope (module-level cache shared by all decorated functions). (6) Wrapping async functions with a sync wrapper (the coroutine is returned unawaited, so timing and error handling see nothing) → detect `inspect.iscoroutinefunction` and write an async wrapper. Tests that check return values, metadata and signatures catch most of these."],
  ["t", "When should a decorator return the original function instead of a wrapper?", "When the decorator only needs to record or annotate something at definition time: registering handlers, routes, plugins, CLI commands, marking a function with an attribute (`fn._public = True`). Returning the original function adds zero per-call overhead, keeps the exact signature and identity, and makes stacking with other decorators predictable. Use a wrapper only when behaviour must change around each call (timing, caching, retries, authorization, validation)."],
  ["t", "How can you test code that is decorated with retry or cache decorators?", "Options: call the undecorated function through `fn.__wrapped__` or `inspect.unwrap(fn)` to test pure logic; configure the decorator for tests (e.g. retry with zero delay via injected sleep, or a module-level setting); test the decorator itself separately with a tiny fake function (counting calls, raising on demand); clear caches between tests (`fn.cache_clear()`), or design the decorator so its state can be reset. Avoid patching the decorator after import: decoration already happened at import time."],
  ["t", "What are the costs of decorators in performance-critical code?", "Each wrapper layer adds a Python-level function call, argument tuple/dict packing and unpacking, and possibly extra work (timing, logging). For a function called millions of times in a tight loop, several layers can noticeably slow it down. Mitigations: keep wrappers lean, avoid decorators on hot inner functions, use registration decorators that return the original, move decoration to coarser-grained functions, or make expensive behaviour conditional (check a flag once). Always measure with timeit or a profiler before optimising."],
  ["t", "Why might a decorator break pickling or multiprocessing, and how does wraps help?", "Pickle serialises functions by reference: module plus qualified name. A wrapper whose `__qualname__` is `deco.<locals>.wrapper` cannot be found by that name, so pickling fails (common when sending decorated functions to a ProcessPoolExecutor). With functools.wraps, `__qualname__` and `__module__` match the original name, and since the module attribute with that name is the wrapper itself, pickle finds it. That is another practical reason to always use wraps."],
  ["t", "Explain how a decorator can be applied to a class, and what it receives.", "A class decorator receives the class object after the class statement runs and must return a class (usually the same one, modified): `@dataclass` generates methods from annotations, `@total_ordering` adds comparison methods, `@functools.cache`-style registries record classes, and custom decorators can add methods, validate attributes or wrap methods. It runs after `__init_subclass__` and metaclass processing. Unlike metaclasses, class decorators are not inherited by subclasses, which can be a feature (explicit) or a limitation."],
  ["c", "A metadata-preserving timer", "Write `timed(fn)` that measures each call with `time.perf_counter`, appends `(fn.__name__, seconds)` to the list `TIMINGS`, returns the original result, records timings even when the function raises (then re-raises), and preserves name, doc and signature.", `import time
TIMINGS = []

def timed(fn):
    def wrapper(*args):
        start = time.perf_counter()
        fn(*args)
        TIMINGS.append((fn.__name__, time.perf_counter() - start))
    return wrapper`, `import inspect
TIMINGS.clear()
@timed
def add(a, b=1):
    "Add."
    return a + b
@timed
def boom():
    raise ValueError("x")
assert add(2, b=3) == 5
try:
    boom()
except ValueError:
    pass
assert [n for n, _ in TIMINGS] == ["add", "boom"] and all(s >= 0 for _, s in TIMINGS)
assert add.__name__ == "add" and add.__doc__ == "Add." and str(inspect.signature(add)) == "(a, b=1)"`, `import time, functools
TIMINGS = []

def timed(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            TIMINGS.append((fn.__name__, time.perf_counter() - start))
    return wrapper`],
  ["c", "Call counter with reset", "Write `counted(fn)` so the decorated function has an attribute `calls` (int) incremented on each call, and `reset()` that sets it back to 0. Counters are per decorated function.", `def counted(fn):
    calls = 0
    def wrapper(*a, **k):
        calls += 1
        return fn(*a, **k)
    return wrapper`, `@counted
def f(x): return x
@counted
def g(): return 1
f(1); f(2); g()
assert f.calls == 2 and g.calls == 1
f.reset()
assert f.calls == 0 and f(5) == 5 and f.calls == 1`, `import functools

def counted(fn):
    @functools.wraps(fn)
    def wrapper(*a, **k):
        wrapper.calls += 1
        return fn(*a, **k)
    def reset():
        wrapper.calls = 0
    wrapper.calls = 0
    wrapper.reset = reset
    return wrapper`],
  ["c", "Deprecation decorator", "Write `deprecated(fn)` that emits `DeprecationWarning` with message `\"<name> is deprecated\"` and `stacklevel=2` on every call, then calls the function. Keep metadata with wraps.", `import warnings

def deprecated(fn):
    warnings.warn(fn.__name__ + " is deprecated", DeprecationWarning)
    return fn`, `import warnings
@deprecated
def old(x): return x * 2
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    assert old(2) == 4 and old(3) == 6
assert len(w) == 2 and issubclass(w[0].category, DeprecationWarning)
assert "old is deprecated" in str(w[0].message) and old.__name__ == "old"`, `import warnings, functools

def deprecated(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        warnings.warn(fn.__name__ + " is deprecated", DeprecationWarning, stacklevel=2)
        return fn(*args, **kwargs)
    return wrapper`],
],
/* == end decorator-basics == */
};
