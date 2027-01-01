import { lesson } from '../mk.js';
export default {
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
/* == class-decorators == */
'class-decorators': lesson({
  min: 35,
  learn: ["Write a decorator as a class with `__call__`","Explain why it breaks on methods, and repair it with `__get__`","Keep state per function or per object","Stack decorators with `classmethod`, `staticmethod` and `property`","Decorate classes, and know when a new class comes back","Choose between decorator, `__init_subclass__` and metaclass"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cls","Decorator class","gear","__init__(fn)"],["call","__call__","bolt","runs per call"],["get","__get__","route","binds to objects"],["target","Decorated class","layers","@dataclass etc."]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Callables", h: "Can an object take the place of a function?", 
      p: ["`@X` only requires that `X(fn)` returns something usable. A **class** works: `X(fn)` calls `X.__init__`, and the resulting **instance** replaces the function. If the class defines `__call__`, the instance is callable, so `greet(\"ada\")` calls `instance.__call__(\"ada\")`. Configuration goes in `__init__`, per-call logic in `__call__`, and the state is ordinary instance attributes. So nothing forces a decorator to be a function: what counts is only what comes out.",
          "We follow one example through the lesson: `CountCalls`, which counts the calls of a function. As a closure it was a wrapper with an attached attribute. As a class it reads like any other class: `__init__` receives the function, `self.count` is the state, and `__call__` is what the wrapper was. The number is then simply `greet.count`, and a `reset()` is an ordinary method. It works at once for functions. For methods it does not, and the reason for that is the most interesting part of the lesson."],
      c: ["key","`@CountCalls` makes an object, and this object replaces the function. `__call__` makes it callable."], on: ["cls"], o: {"mem":{"l":"Callables","c":["@CountCalls above greet","greet = CountCalls(greet)","greet(\"ada\") calls greet.__call__(\"ada\")"],"hl":[2]}},
      f: [["cls","mem","good","greet = CountCalls(greet)"]], note: "class CountCalls: · def __init__(self, fn): self.fn = fn; self.count = 0 · def __call__(self, *a, **k): self.count += 1; return self.fn(*a, **k)", m: ["@CountCalls above greet","greet = CountCalls(greet)","greet(\"ada\") calls greet.__call__(\"ada\")"] },
    { tag: "THEORY", n: "Metadata", h: "How does the object get the name of the function?", 
      p: ["An object has no `__name__`, so logs would show `<__main__.CountCalls object at 0x…>`. `functools.wraps` is made for a wrapper function that you define below it; here the wrapper is `self`, so call `functools.update_wrapper(self, fn)` in `__init__`. It copies the same things and sets `__wrapped__`, so `inspect.signature(greet)` is right again. Call it **first**: it also merges the `__dict__` of `fn` into `self`, and if `fn` is itself such an object, it would otherwise overwrite your `count`.",
          "What it cannot change is the type. `inspect.isfunction(greet)` is False, and a few tools ask exactly that. For a decorated `async def` function `inspect.iscoroutinefunction(greet)` is False as well, so a framework runs it like a normal function and forgets the `await`. Since Python 3.12 you can say it: `inspect.markcoroutinefunction(self)`. All this is the reason why function decorators are the default choice."],
      c: ["key","`functools.update_wrapper(self, fn)`, as the first line of `__init__`. The type is still not “function”."], on: ["cls"], o: {"mem":{"l":"Metadata","c":["update_wrapper(self, fn)","name, doc, __wrapped__ and __dict__ are copied to the object","signature right, isfunction False"],"hl":[2]}},
      f: [["cls","mem","good","name, doc, __wrapped__ and __dict__ are copied to the object"]], note: "def __init__(self, fn): · functools.update_wrapper(self, fn) · self.fn = fn", m: ["update_wrapper(self, fn)","name, doc, __wrapped__ and __dict__ are copied to the object","signature right, isfunction False"] },
    { tag: "PROBLEM", n: "Methods break", h: "Why is self missing?", 
      p: ["Put `@CountCalls` above a **method**, and `Greeter().hi(\"Ada\")` raises a TypeError: an argument is missing. To see why, recall how a method gets its `self`. In the class lies a plain function. When you write `g.hi`, Python finds it in the class and asks: does it have `__get__`? A function has, and its `__get__` returns a **bound method**, which remembers `g`. The brackets then call this method, and it puts `g` in front.",
          "Your object lies in the class in the same place, but `CountCalls` has no `__get__`. So `g.hi` simply returns the object itself, as with any class attribute. `g` is mentioned nowhere, `__call__` receives only `\"Ada\"`, and the original function takes this for `self`. A function decorator never has the problem, since its wrapper is a function and binds like every other one. You know the rule from “Attribute Lookup, Descriptors & __slots__”, here it bites."],
      c: ["warn","Without `__get__` an object in a class is a plain attribute. Nobody passes `self`."], bad: ["get"], o: {"mem":{"l":"Methods break","c":["g.hi","function: __get__ → bound method · CountCalls: no __get__ → the object itself","hi(\"Ada\") without self"],"hl":[2]}},
      f: [["get","mem","bad","function: __get__ → bound method · CountCalls: no __get__ → the object itself"]], note: "class Greeter: · @CountCalls · def hi(self, name): ... · Greeter().hi(\"Ada\")  →  TypeError: missing argument", m: ["g.hi","function: __get__ → bound method · CountCalls: no __get__ → the object itself","hi(\"Ada\") without self"] },
    { tag: "SOLUTION", n: "__get__", h: "How do you make it bind like a function?", 
      p: ["Give the class a `__get__`, and do in it what a function does. `def __get__(self, obj, owner=None):` is called with the object on the left of the dot. `if obj is None: return self`, because that is the access through the class, `Greeter.hi`, where you want to reach `count`. Otherwise `return types.MethodType(self, obj)`: this is a real bound method around your callable object, which puts `obj` in front at each call.",
          "You often see `functools.partial(self.__call__, obj)` instead. That works too, but `MethodType` keeps more: `g.hi.__name__`, `g.hi.__self__` and the signature without `self` are as with a normal method. Either way, each access makes a small new object, exactly as with functions. Write these three lines into **every** decorator class, even if you plan it for functions only: sooner or later somebody puts it on a method, and the error message does not name the cause."],
      c: ["key","`return self if obj is None else types.MethodType(self, obj)`: three lines, always."], on: ["get"], o: {"mem":{"l":"__get__","c":["g.hi(\"Ada\")","__get__(g) → MethodType(counter, g) → counter(g, \"Ada\")","hi gets its self"],"hl":[2]}},
      f: [["get","mem","good","__get__(g) → MethodType(counter, g) → counter(g, \"Ada\")"]], note: "def __get__(self, obj, owner=None): · return self if obj is None else types.MethodType(self, obj)", m: ["g.hi(\"Ada\")","__get__(g) → MethodType(counter, g) → counter(g, \"Ada\")","hi gets its self"] },
    { tag: "CONCEPT", n: "Per object", h: "Does each object have its own counter?", 
      p: ["No, and this surprises many. The decorator ran **once**, when the class was defined. There is one `CountCalls` object in the class, and all `Greeter` objects use it. `a.hi(\"x\")` and `b.hi(\"y\")` give `Greeter.hi.count == 2`. For statistics that is right. For a cache it is dangerous: the key must contain the object, otherwise `b` gets the results of `a`, and if it contains it, the cache holds every object, just as `lru_cache` does on a method.",
          "If you need a state per object, put it there. `__call__` receives the object as its first argument, and `__get__` receives it as `obj`. So write into `obj.__dict__`, for example `vars(obj).setdefault(\"_calls\", {})`, or use a `weakref.WeakKeyDictionary` in the decorator, which forgets an object as soon as nobody else uses it. `functools.cached_property` takes the first way: it stores the value in the object, under the name of the method."],
      c: ["warn","The decorator exists once per class, not once per object. State per object belongs in the object."], on: ["call"], o: {"mem":{"l":"Per object","c":["a.hi(\"x\"); b.hi(\"y\")","one CountCalls in the class","Greeter.hi.count == 2"],"hl":[2]}},
      f: [["call","mem","good","one CountCalls in the class"]], note: "counts = vars(obj).setdefault(\"_calls\", {}); counts[name] = counts.get(name, 0) + 1", m: ["a.hi(\"x\"); b.hi(\"y\")","one CountCalls in the class","Greeter.hi.count == 2"] },
    { tag: "CONCEPT", n: "With settings", h: "Where do the settings go in a class?", 
      p: ["With `@Retry(times=5)` the brackets belong to the **creation** of the object: `__init__` receives the settings, and no function yet. Then Python calls the object with the function, so `__call__(self, fn)` is now the decorator, and it returns a wrapper. This wrapper is best an ordinary function: then it binds to objects by itself, `wraps` works, and you need no `__get__`. The class has replaced only the outer of the three levels.",
          "So `__call__` has two meanings, depending on the form. In `@CountCalls` it runs at **each call** of the function; in `@Retry(times=5)` it runs **once**, at the decoration. Do not mix the two in one class, for instance with “if `self.fn` is None”; nobody can read that. The second form is very useful: settings get names and a `repr`, they can be compared and inherited, and one object, `db_retry = Retry(times=5)`, decorates as many functions as you like."],
      c: ["key","Settings in `__init__`, the function in `__call__`, and the wrapper a normal function: no `__get__` needed."], on: ["cls"], o: {"mem":{"l":"With settings","c":["@Retry(times=5) above load","Retry(times=5) is an object; calling it with load returns a wrapper","load is a function again"],"hl":[2]}},
      f: [["cls","mem","good","Retry(times=5) is an object; calling it with load returns a wrapper"]], note: "class Retry: · def __init__(self, times): ... · def __call__(self, fn): ... return wrapper", m: ["@Retry(times=5) above load","Retry(times=5) is an object; calling it with load returns a wrapper","load is a function again"] },
    { tag: "CONCEPT", n: "Stacks", h: "Above or below @classmethod?", 
      p: ["`staticmethod`, `classmethod` and `property` return **descriptor objects**, not functions. Your function decorator must therefore usually go **below** them (closer to `def`): `@classmethod @timed def create(cls): ...` decorates the plain function, then classmethod wraps it. Putting `@timed` above `@classmethod` hands your decorator a classmethod object, which is not callable in older Pythons and loses binding. Look at the types, then the order needs no memorising.",
          "Therefore: descriptors on top, your own function decorators directly above the `def`. `@classmethod`, then `@timed`, then `def create(cls)`. In this order `timed` sees a plain function, and `classmethod` receives a plain function too. `abstractmethod` is the exception that goes to the very inside, since it only sets a mark. And `classmethod` above `property`, which worked from 3.9 on, was deprecated in 3.11 and no longer works since 3.13; for a property of a class you write a small descriptor."],
      c: ["key","`property`, `classmethod`, `staticmethod` on top, your decorators below them."], on: ["get"], o: {"mem":{"l":"Stacks","c":["@timed above @classmethod","timed receives a classmethod object","TypeError: 'classmethod' object is not callable"],"hl":[2]}},
      f: [["get","mem","good","timed receives a classmethod object"]], note: "@classmethod · @timed · def create(cls): ...     ✓    (timed sees the plain function)", m: ["@timed above @classmethod","timed receives a classmethod object","TypeError: 'classmethod' object is not callable"] },
    { tag: "CONCEPT", n: "Decorating classes", h: "What does @dataclass receive?", 
      p: ["The finished **class**. `@deco` above `class C:` means `C = deco(C)`, after the body has run and the class has been created. Most class decorators change something in the class and return **the same** class. `@dataclass` reads the annotations and adds `__init__`, `__repr__` and `__eq__`. `@total_ordering` adds comparisons. A `@register` only writes the class into a dict, and a `@check` raises an error if something is missing, which then happens at import.",
          "You can write one in a few lines: `def add_repr(cls):`, in it a function `__repr__(self)` that builds a text from `vars(self)`, then `cls.__repr__ = __repr__` and `return cls`. Forget the `return`, and the name of your class is None. Remember too that the decorator runs for this one class. A subclass inherits the added methods, like all methods, but the decorator does **not** run again for it, so a subclass is not registered."],
      c: ["key","It receives the finished class, adds or checks something, and returns the same class."], on: ["target"], o: {"mem":{"l":"Decorating classes","c":["@add_repr above class Point","adds Point.__repr__ and returns Point","the same class, one method more"],"hl":[2]}},
      f: [["target","mem","good","adds Point.__repr__ and returns Point"]], note: "@dataclass · class Point: x: int; y: int      ≡      Point = dataclass(Point)", m: ["@add_repr above class Point","adds Point.__repr__ and returns Point","the same class, one method more"] },
    { tag: "PROBLEM", n: "Another class", h: "What if a different class comes back?", 
      p: ["A decorator may return something else, and then many quiet assumptions break. The classic `@singleton` returns a function: `Config` is then no class any more, `isinstance(x, Config)` raises a TypeError, and nobody can inherit from it. If it returns a subclass, the name in `repr` and in pickled data no longer fits. And everything that got hold of the **old** class before, such as a registry in `__init_subclass__`, now knows a class that nobody uses.",
          "The standard library itself does it in one place: `@dataclass(slots=True)` must create a **new** class, since `__slots__` can only be fixed when a class is made. For years that broke `super()` without arguments in such classes, with a strange TypeError; it still fails in Python 3.13 and works since 3.14. So the rule is: change the class and return it. If you want one object, make one object in a module. If you need `slots`, know what happens."],
      c: ["warn","Returning a different class breaks `isinstance`, pickle, registries, and up to 3.13 even `super()` with slots."], bad: ["target"], o: {"mem":{"l":"Another class","c":["@singleton above class Config","Config is now a function","isinstance(x, Config) → TypeError"],"hl":[2]}},
      f: [["target","mem","bad","Config is now a function"]], note: "@dataclass(slots=True) · class P: ...      # a NEW class, not the one you wrote", m: ["@singleton above class Config","Config is now a function","isinstance(x, Config) → TypeError"] },
    { tag: "THEORY", n: "Three hooks", h: "Decorator, __init_subclass__ or metaclass?", 
      p: ["Three ways to customise classes, from lightest to heaviest. **Class decorator**: runs once on the decorated class only; not inherited (subclasses are not decorated unless you decorate them too). **`__init_subclass__`** (3.6+): a classmethod on a base class that runs for **every subclass** when it is defined; perfect for registries and validation of a whole hierarchy. **Metaclass**: controls class creation itself (namespace, `__new__`), inherited by all subclasses, most powerful and most intrusive (module “Metaprogramming”). The order of the three is easy to remember: first the metaclass creates the class, then `__init_subclass__` of the parent runs, and the decorator comes last.",
          "Interview answer: “Decorator for one class, `__init_subclass__` for a hierarchy, metaclass only when I need to control the class creation process itself.” In the order of the steps: always try the left one first, and go on only if it is not enough. Most programmers never write a metaclass, but they use some every day, in `Enum` and in `ABC`."],
      c: ["key","One class → decorator. All subclasses → `__init_subclass__`. The creation itself → metaclass."], on: ["cls"], o: {"mem":{"l":"Three hooks","c":["class B(A), A is a plugin","the decorator of A does not run, __init_subclass__ does","B is registered by itself"],"hl":[2]}},
      f: [["cls","mem","good","the decorator of A does not run, __init_subclass__ does"]], note: "class Plugin: · def __init_subclass__(cls, **kw): super().__init_subclass__(**kw); REGISTRY[cls.__name__] = cls", m: ["class B(A), A is a plugin","the decorator of A does not run, __init_subclass__ does","B is registered by itself"] },
    { tag: "SOLUTION", n: "All methods", h: "How do you log every method of a class?", 
      p: ["Go through the class once and replace its functions. `for name, value in list(vars(cls).items()):`. Take `vars(cls)`, not `dir(cls)`: it contains only what this class itself defines, and `value` is the raw function. The `list` is necessary, since you change the class while you walk through it. Leave out names beginning with `_`, and take only real functions (`inspect.isfunction`), so that properties and static methods stay as they are. Then `setattr(cls, name, logged(value))`.",
          "Here waits an old acquaintance: if you define the wrapper directly in the loop, all methods call the **last** function, because the closures share the loop variable. So the wrapping belongs in a function of its own, `logged(fn)`, which is an ordinary decorator. And be careful with such sweeping blows: they hide from the reader that something happens at every method, and in a hot class they cost at every call."],
      c: ["key","`vars(cls)`, `inspect.isfunction`, and a separate decorator function instead of a closure in the loop."], on: ["target"], o: {"mem":{"l":"All methods","c":["for name, fn in list(vars(cls).items())","setattr(cls, name, logged(fn))","each method has its own wrapper"],"hl":[2]}},
      f: [["target","mem","good","setattr(cls, name, logged(fn))"]], note: "if not name.startswith(\"_\") and inspect.isfunction(fn): setattr(cls, name, logged(fn))", m: ["for name, fn in list(vars(cls).items())","setattr(cls, name, logged(fn))","each method has its own wrapper"] },
    { tag: "TRADE-OFF", n: "Function or class", h: "Which form do you choose?", 
      p: ["**Function decorators**: shortest, bind to methods automatically, `inspect.isfunction` stays True, pickling of module-level decorated functions works. Use them by default. **Class decorators**: clearer when there is lots of state or several public operations (`stats()`, `reset()`, `enable()`), and easier to subclass; remember `__get__` and `update_wrapper`. With those the decorated name stays a real function, and every tool that looks at functions is content.",
          "A middle ground: a function decorator that attaches a small object or a few callables to the wrapper (`wrapper.cache_clear`). That is what `functools.lru_cache` exposes to users. So the decision is less hard than it looks: start with a function, attach up to three names, and change to a class when the wrapper begins to look like an object. The users of your decorator do not notice the change, because `@cached` above their function stays the same line."],
      c: ["key","Function by default. Class for much state and several operations, then with `update_wrapper` and `__get__`."], on: ["cls"], o: {"mem":{"l":"Function or class","c":["one counter, one reset","function with two attributes · statistics, limits, switch on and off","class"],"hl":[2]}},
      f: [["cls","mem","good","function with two attributes · statistics, limits, switch on and off"]], note: "function: simple, binds, introspectable   ·   class: stateful API, needs __get__", m: ["one counter, one reset","function with two attributes · statistics, limits, switch on and off","class"] },
    { tag: "CASE", n: "Client method", h: "What does a complete decorator class look like?", 
      p: ["An `ApiClient` has a method `fetch`, and the provider allows two calls per second. We write `@RateLimited(calls=2, per=1.0)`. `RateLimited` is the second form: `__init__` takes the settings and checks them, `__call__(fn)` returns an object of a small second class, `_Limited`. This one has the function, the times of the last calls and the statistics; it has `__call__` for the calls, `__get__` for the use as a method, and `stats()` for the operations people.",
          "Now the questions of this lesson decide the details. One limit for **all** clients, or one per client? With the times in `_Limited` all share it, and that is right here, since the provider counts your account, not your objects. Does `ApiClient.fetch.stats()` work? Yes, since `__get__` returns the object itself when called through the class. And is the time handed in as `clock`? Yes, or nobody could test it. The program of this step shows all of it."],
      c: ["key","Settings class + callable object with state, `__get__` and `stats()`. Ask who shares the state."], on: ["call"], o: {"mem":{"l":"Client method","c":["a.fetch, b.fetch, a.fetch","one limit for all clients","the third call is refused"],"hl":[2]}},
      f: [["call","mem","good","one limit for all clients"]], note: "class ApiClient: · @RateLimited(calls=2, per=1.0) · def fetch(self, url): ...    →  ApiClient.fetch.stats()", m: ["a.fetch, b.fetch, a.fetch","one limit for all clients","the third call is refused"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Two different things are called “class decorator”. First, a **class that decorates**: its object replaces the function, `__init__` receives `fn`, `__call__` is the wrapper, `update_wrapper` copies the labels, and `__get__` makes it bind. Second, a decorator **for classes**: it receives the finished class, adds something, and returns the same class. Say in an interview which one you mean, it makes a good impression at once.",
          "Whenever something behaves strangely, ask who is in the place of the function: a function binds, an object without `__get__` does not, a `classmethod` object cannot be called. And ask how often something exists: once per function, once per class, or once per object. With that you can read any decorator. The next lesson shows those you will meet and write in real projects: retries, caches, guards, and decorators for async functions."],
      c: ["key","An object can decorate. To work on methods it must bind, so it needs `__get__`."], on: ["cls"], o: {"mem":{"l":"Recap","c":["TypeError: missing 1 argument, on a method","the decorator is an object without __get__","add three lines"],"hl":[2]}},
      f: [["cls","mem","good","the decorator is an object without __get__"]], note: "Objects can decorate; to decorate methods they must bind.", m: ["TypeError: missing 1 argument, on a method","the decorator is an object without __get__","add three lines"],
      table: [["Topic","Rule"],["Class decorator","__init__(fn) + __call__ + update_wrapper"],["Methods","implement __get__ → partial(__call__, obj)"],["Descriptor stacks","property/classmethod/staticmethod on top"],["Decorating classes","C = deco(C); usually return same class"],["Hooks","decorator (one) · __init_subclass__ (all) · metaclass (creation)"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools, inspect, types

class CountCalls:
    def __init__(self, fn):
        functools.update_wrapper(self, fn)       # first: it also merges __dict__
        self.fn = fn
        self.count = 0
    def __call__(self, *args, **kwargs):
        self.count += 1
        return self.fn(*args, **kwargs)
    def __get__(self, obj, owner=None):          # makes it bind like a function
        return self if obj is None else types.MethodType(self, obj)

class Forgetful:                             # the same, without __get__
    def __init__(self, fn): self.fn = fn
    def __call__(self, *args): return self.fn(*args)

class Greeter:
    @CountCalls
    def hi(self, name):
        return f"hi {name}"
    @Forgetful
    def bye(self, name):
        return f"bye {name}"

a, b = Greeter(), Greeter()
print(a.hi("Ada"), "|", b.hi("Bo"), "| shared counter:", Greeter.hi.count)
print(a.hi.__name__, inspect.signature(a.hi), inspect.isfunction(Greeter.hi))
try:
    a.bye("Ada")
except TypeError as e:
    print("no __get__:", e)

def timed(fn):
    @functools.wraps(fn)
    def wrapper(*a, **k):
        return fn(*a, **k)
    return wrapper
class Repo:
    @classmethod
    @timed                           # timed sees the plain function
    def create(cls):
        return cls()
print("classmethod on top:", type(Repo.create()).__name__)
try:
    class Wrong:
        @timed                       # timed receives a classmethod object
        @classmethod
        def create(cls): return cls()
    Wrong().create()
except TypeError as e:
    print("the other way round:", e)`, out: `hi Ada | hi Bo | shared counter: 2
hi (name) False
no __get__: Greeter.bye() missing 1 required positional argument: 'name'
classmethod on top: Repo
the other way round: 'classmethod' object is not callable
` },
  codes: [{ title: 'PYTHON', name: "client.py", src: `import functools, types
from collections import deque

class _Limited:                                  # takes the place of the function
    def __init__(self, fn, calls, per, clock):
        functools.update_wrapper(self, fn)
        self.fn, self.calls, self.per, self.clock = fn, calls, per, clock
        self.times, self.done, self.refused = deque(), 0, 0
    def __call__(self, *args, **kwargs):
        now = self.clock()
        while self.times and now - self.times[0] >= self.per:
            self.times.popleft()
        if len(self.times) >= self.calls:
            self.refused += 1
            return "refused"
        self.times.append(now)
        self.done += 1
        return self.fn(*args, **kwargs)
    def __get__(self, obj, owner=None):
        return self if obj is None else types.MethodType(self, obj)
    def stats(self):
        return {"done": self.done, "refused": self.refused}

class RateLimited:                               # holds the settings
    def __init__(self, calls, per, clock):
        self.settings = (calls, per, clock)
    def __call__(self, fn):
        return _Limited(fn, *self.settings)

now = 0.0
class ApiClient:
    def __init__(self, name): self.name = name
    @RateLimited(calls=2, per=1.0, clock=lambda: now)
    def fetch(self, url): return f"{self.name}: {url}"

a, b = ApiClient("a"), ApiClient("b")
print(a.fetch("/x"), "|", b.fetch("/y"), "|", a.fetch("/z"))
now = 2.0
print(a.fetch("/z"), ApiClient.fetch.stats())

PLUGINS, CHECKED = [], []
def register(cls):                               # a decorator for ONE class
    CHECKED.append(cls.__name__)
    return cls
class Plugin:
    def __init_subclass__(cls, **kw):            # runs for EVERY subclass
        super().__init_subclass__(**kw)
        PLUGINS.append(cls.__name__)
@register
class Csv(Plugin): pass
class FastCsv(Csv): pass
print("decorator:", CHECKED, "__init_subclass__:", PLUGINS)`, out: `a: /x | b: /y | refused
a: /z {'done': 3, 'refused': 1}
decorator: ['Csv'] __init_subclass__: ['Csv', 'FastCsv']
` }],
  quiz: [["Why does a class-based decorator break on methods?",["Classes cannot be called","Its object has no __get__, so self is not bound","update_wrapper is missing"],1,"Implement __get__."],["Where should @classmethod go relative to @timed?",["Below it","Above it (outermost)","Order does not matter"],1,"Function wrappers go underneath descriptors."],["Two objects of a class call a method decorated with @CountCalls once each. Greeter.hi.count is…",["1","2","0"],1,"The decorator exists once per class."]],
  cheat: ["Class as decorator: `__init__(self, fn)` + `__call__(self, *a, **k)`; its object replaces the function.","First line: `functools.update_wrapper(self, fn)`. The type is no longer “function”.","Methods: `def __get__(self, obj, owner=None): return self if obj is None else types.MethodType(self, obj)`.","One object per decorated function: all instances of the class share its state.","With settings: `__init__(settings)`, `__call__(fn)` returns a normal wrapper function.","Stacks: `classmethod`, `staticmethod`, `property` on top, your own decorators below.","Decorator for a class: `C = deco(C)`; change it and return the same class.","One class → decorator. All subclasses → `__init_subclass__`. Creation itself → metaclass."],
}),
/* == end class-decorators == */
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
/* == decorator-patterns == */
'decorator-patterns': lesson({
  min: 36,
  learn: ["Build a retry with back-off, a cap and jitter, and know what must not be retried","Build a cache decorator with a sound key","Write registration, guard and circuit breaker decorators","Write one decorator for normal and async functions","Keep the types of a decorated function with `ParamSpec`","Put several decorators into the right order"],
  met: ["Input", "Operation", "Result"],
  boxes: [["retry","Retry","bolt","back-off + jitter"],["cache","Cache","layers","remember results"],["reg","Register","flag","routes, plugins"],["guard","Guard","shield","check, then call"],["async","Async-aware","clock","await inside"],["types","Typed","code","ParamSpec"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Patterns", h: "Which decorators do real projects use?", 
      p: ["Most production decorators fall into a few families: **resilience** (retry, timeout, circuit breaker), **performance** (cache, memoise, rate limit), **wiring** (register routes, tasks, plugins, CLI commands), **guards** (validate input, check permissions, require login), **observability** (log, time, trace) and **transactions** (wrap in a DB transaction). Most projects have one of each, and after a year somebody has added five more without need.",
          "Look for the three places that you know from the first lesson, and each family explains itself. Guards work **before** the call and can prevent it. Measuring and tracing work **before and after**. Retry and cache decide **how often** the function runs: several times, or not at all. Registration does nothing at the call, only at the import. We take a small order service through the lesson: it has routes, rights, a payment provider that fails now and then, and functions that are `async`."],
      c: ["key","Six families: resilience, speed, wiring, guards, observation, transactions. Each uses one place around the call."], on: ["retry"], o: {"mem":{"l":"Patterns","c":["@retry · @cache · @route · @require · @timed · @atomic","before, after, instead of, or only at import","the same three lines around fn"],"hl":[2]}},
      f: [["retry","mem","good","before, after, instead of, or only at import"]], note: "@app.route(\"/orders\") · @require(role=\"sales\") · @timed · def orders(user): ...", m: ["@retry · @cache · @route · @require · @timed · @atomic","before, after, instead of, or only at import","the same three lines around fn"] },
    { tag: "SOLUTION", n: "Back-off", h: "How long do you wait before the next attempt?", 
      p: ["Retrying immediately hammers a struggling service. **Exponential back-off** waits `base * 2 ** (attempt - 1)` seconds between attempts (0.1, 0.2, 0.4, 0.8…), capped at a maximum. **Jitter** adds randomness (`random.uniform(0, delay)`, “full jitter”) so that thousands of clients that failed at the same moment do not all retry at the same moment (the thundering herd).",
          "Look at the numbers with `base=0.1`: the pauses are at most 0.1, 0.2, 0.4, 0.8 seconds. Without the cap, attempt 12 would wait more than three minutes. With full jitter each client draws a number between 0 and this limit, so a thousand clients spread over the whole interval and no longer knock all at once. If the server itself says how long to wait, in the header `Retry-After`, believe the server and not your formula. And set a limit for the total time too, since the user is waiting."],
      c: ["key","`min(cap, base * 2 ** n)`, and of that a random part. Plus a limit for attempts and total time."], on: ["retry"], o: {"mem":{"l":"Back-off","c":["attempts 1, 2, 3, 4 with base 0.1","at most 0.1 · 0.2 · 0.4 · 0.8 s, each drawn at random","1000 clients no longer come together"],"hl":[2]}},
      f: [["retry","mem","good","at most 0.1 · 0.2 · 0.4 · 0.8 s, each drawn at random"]], note: "delay = min(cap, base * 2 ** (attempt - 1));  time.sleep(random.uniform(0, delay))", m: ["attempts 1, 2, 3, 4 with base 0.1","at most 0.1 · 0.2 · 0.4 · 0.8 s, each drawn at random","1000 clients no longer come together"] },
    { tag: "PROBLEM", n: "What not to retry", h: "When does a retry make it worse?", 
      p: ["**Wrong errors**: a TypeError or “422 invalid” fails the tenth time as well. Retry only what may pass: timeouts, lost connections, 429 and 503. **Operations with an effect**: a payment request runs into a timeout, but the money has been taken; the answer was lost, not the request. A second attempt pays twice. So retry only operations that may run twice without harm, or send an **idempotency key**, with which the other side recognises the repetition.",
          "**Nested retries**: if the client, the service and the database driver each try three times, one click becomes 3 × 3 × 3 = 27 queries, and just when the database is already struggling. Retry in **one** layer, usually the one nearest to the failing call or the outermost one, and nowhere else. Ready libraries such as `tenacity` give you all the switches, but these three decisions they cannot make for you. They belong in the review of every `@retry`."],
      c: ["warn","Retry only passing errors, only repeatable operations, and only in one layer."], bad: ["retry"], o: {"mem":{"l":"What not to retry","c":["three layers with three attempts each","3 × 3 × 3","27 queries for one click"],"hl":[2]}},
      f: [["retry","mem","bad","3 × 3 × 3"]], note: "@retry(on=(TimeoutError, ConnectionError))      # never: on=(Exception,)", m: ["three layers with three attempts each","3 × 3 × 3","27 queries for one click"] },
    { tag: "SOLUTION", n: "Caching", h: "What belongs in a cache decorator?", 
      p: ["Key design questions: **key** (build from bound arguments: `sig.bind(*a, **k)`, `apply_defaults()`, then a tuple of sorted items, so `f(1, b=2)` and `f(1, 2)` share an entry), **expiry** (store `(value, expires_at)` and check `time.monotonic()`), **size** (bound it, evict oldest), **errors** (do not cache exceptions unless you mean to), **mutability** (return copies or immutable values). Each of these five points is a bug that somebody has already had.",
          "Now think of errors and lifetime. If the function raises, store nothing, otherwise one short failure stays for ten minutes. If the result may be None, `if cached is None` mixes up “not there” and “the answer is None”; use `if key in cache`. For methods do not put `self` into the key, as the lesson on `functools` has shown. And remember that this cache lives in one process: with four workers there are four, and each is out of date in its own way. A short lifetime or a shared cache is the usual answer."],
      c: ["key","Key from `bind`, lifetime with a monotonic clock, a limited size, no errors in the cache."], on: ["cache"], o: {"mem":{"l":"Caching","c":["f(1, b=2) and f(1, 2)","bind + apply_defaults → the same pairs of names and values","one entry instead of two"],"hl":[2]}},
      f: [["cache","mem","good","bind + apply_defaults → the same pairs of names and values"]], note: "b = sig.bind(*a, **k); b.apply_defaults(); key = tuple(b.arguments.items())", m: ["f(1, b=2) and f(1, 2)","bind + apply_defaults → the same pairs of names and values","one entry instead of two"] },
    { tag: "CONCEPT", n: "Circuit breaker", h: "What if the provider is down for an hour?", 
      p: ["Then each request waits for its timeout, threads and connections pile up, and your own service falls too. A **circuit breaker** is the fuse for this. It counts failures in a row. After, for example, five it opens: for thirty seconds every call is refused **at once**, without asking the provider. Then it lets one call through as a test (“half open”). If this one succeeds, the circuit closes again, if not, it stays open for another thirty seconds.",
          "As a decorator it has state per function, in `deco`, and a `clock` as a setting. Two decisions are yours. What does the caller get when it is open: an error, an older value, a simpler answer? And what counts as a failure: a timeout does, a “not found” does not. Retry and breaker complete each other: retry helps with an error of a second, the breaker with one of an hour. In this order: `@retry` outside must not retry “circuit open”."],
      c: ["key","Count failures in a row; then refuse at once for a while; then one test call."], on: ["retry"], o: {"mem":{"l":"Circuit breaker","c":["five timeouts in a row","open: refuse at once for 30 s, then one test","the service stays alive, the provider can recover"],"hl":[2]}},
      f: [["retry","mem","good","open: refuse at once for 30 s, then one test"]], note: "closed → (5 failures) → open → (30 s) → half open → one test → closed or open", m: ["five timeouts in a row","open: refuse at once for 30 s, then one test","the service stays alive, the provider can recover"] },
    { tag: "SOLUTION", n: "Registration", h: "How does a framework find your functions?", 
      p: ["Frameworks map names to functions with decorators: Flask/FastAPI `@app.get(\"/items/{id}\")`, Celery `@app.task`, Click `@cli.command()`, pytest `@pytest.fixture`. The core is tiny: the decorator stores `fn` in a registry under a key and **returns `fn` unchanged**: `def route(path): def deco(fn): ROUTES[path] = fn; return fn; return deco`. That is why `orders` can still be called and tested like any normal function.",
          "Because registration happens at **import time**, the modules containing decorated functions must be imported for the registry to fill: the reason apps import their routers/tasks modules explicitly, and a classic “my route is not found” bug when a module is never imported. Importing them in one list is dull, but everybody can see what is there."],
      c: ["key","Store `fn` and return `fn`. It works only if the module is imported."], on: ["reg"], o: {"mem":{"l":"Registration","c":["@route(\"/orders\")","ROUTES[\"/orders\"] = orders, at import","no wrapper, no cost per call"],"hl":[2]}},
      f: [["reg","mem","good","ROUTES[\"/orders\"] = orders, at import"]], note: "def route(path): · def deco(fn): ROUTES[path] = fn; return fn · return deco", m: ["@route(\"/orders\")","ROUTES[\"/orders\"] = orders, at import","no wrapper, no cost per call"] },
    { tag: "SOLUTION", n: "Guards", h: "Who may call this function?", 
      p: ["Guards run **before** the call and refuse it if conditions fail: `@require(role=\"admin\")` (bind arguments, check `user.roles`, raise PermissionError), `@validate(schema=OrderIn)` (parse input with Pydantic and pass a model instead of a dict), `@login_required` (check the request’s session). The function below can then rely on it: whoever arrives there has the right role and valid data, and it needs no second check.",
          "Rules: fail with specific exceptions that the framework turns into the right HTTP status (403, 422), check at definition time whatever can be checked then, and keep business logic out of the decorator: a guard decides **whether** to call, not **what** the function does. Your RAG assistant’s clearance filter is the same principle applied to data instead of calls. It is checked at each call, since rights can change between two calls."],
      c: ["key","A guard decides whether to call, with a precise exception. It contains no business rules."], on: ["guard"], o: {"mem":{"l":"Guards","c":["orders(user) with role \"guest\"","the wrapper checks before the call","PermissionError, orders never ran"],"hl":[2]}},
      f: [["guard","mem","good","the wrapper checks before the call"]], note: "@require(role=\"sales\") · def orders(user): ...", m: ["orders(user) with role \"guest\"","the wrapper checks before the call","PermissionError, orders never ran"] },
    { tag: "PROBLEM", n: "Async trap", h: "Why does @retry not retry an async function?", 
      p: ["Calling an `async def` function does **not** run it. It returns a coroutine, at once and without an error. A plain wrapper, `return fn(*args, **kwargs)`, is finished at that moment: its clock shows 0.000 s, its `try/except` has seen no error, its loop has returned at the first attempt. The work happens later, when the caller writes `await`, and by then the wrapper has long been gone. Nothing warns you: the function still works, only the decorator has no effect.",
          "A second damage is less visible. `inspect.iscoroutinefunction(decorated)` is now False, since the wrapper is a normal function. FastAPI then thinks it has a blocking function and runs it in a thread pool. You notice the trap with one simple test: decorate an async function that always fails, and check that your retry has called it three times. Every decorator that does something **after** the call needs this test."],
      c: ["warn","A plain wrapper around `async def` is finished before the work begins. It measures, catches and repeats nothing."], bad: ["async"], o: {"mem":{"l":"Async trap","c":["@retry above async def pay","fn() returns a coroutine without an error","“success” at the first attempt, the error comes at the await"],"hl":[2]}},
      f: [["async","mem","bad","fn() returns a coroutine without an error"]], note: "def wrapper(*a, **k): return fn(*a, **k)   # returns an un-awaited coroutine ✗", m: ["@retry above async def pay","fn() returns a coroutine without an error","“success” at the first attempt, the error comes at the await"] },
    { tag: "SOLUTION", n: "Sync + async", h: "How do you write one decorator for both?", 
      p: ["Ask once, when decorating: `if inspect.iscoroutinefunction(fn):` and then return an `async def` wrapper which does `return await fn(*args, **kwargs)` inside its `try`. Otherwise return the normal one. Both stand below each other in `deco`, and the same lines appear twice; that is the price, and it is smaller than all tricks to avoid it. Put the common part, such as calculating the pause or storing the time, into a small helper function.",
          "In the async version everything that waits must wait with `await`: `await asyncio.sleep(pause)` and not `time.sleep`, which would stop the event loop and with it all other requests. Instead of a `threading.Lock` use an `asyncio.Lock`. And be careful with `except BaseException`: a cancelled task raises `CancelledError`, and a retry must never swallow that. Use `inspect.iscoroutinefunction`; the function of the same name in `asyncio` has been deprecated since 3.14."],
      c: ["key","Decide at decoration time. The async wrapper awaits inside the `try` and sleeps with `asyncio.sleep`."], on: ["async"], o: {"mem":{"l":"Sync + async","c":["@timed on get (async) and put (normal)","iscoroutinefunction? yes → async wrapper, no → normal wrapper","both measured correctly"],"hl":[2]}},
      f: [["async","mem","good","iscoroutinefunction? yes → async wrapper, no → normal wrapper"]], note: "if inspect.iscoroutinefunction(fn): · async def wrapper(*a, **k): ... return await fn(*a, **k)", m: ["@timed on get (async) and put (normal)","iscoroutinefunction? yes → async wrapper, no → normal wrapper","both measured correctly"] },
    { tag: "THEORY", n: "Typing decorators", h: "Does the editor still know the parameters?", 
      p: ["With the obvious hint `def timed(fn: Callable) -> Callable` it does not. For the type checker, `orders` is then “some callable”: every call is accepted, and completion shows nothing. `wraps` helps at run time, not here. The right form says “what goes in comes out again”, and for that it needs two type variables: **`P`** for all the parameters together (a `ParamSpec`) and **`R`** for the result. Since Python 3.12 you write them directly: `def timed[**P, R](fn: Callable[P, R]) -> Callable[P, R]:`.",
          "In the wrapper they appear as `*args: P.args, **kwargs: P.kwargs`, always both together, and `-> R`. Before 3.12 you define them first, `P = ParamSpec(\"P\")` and `R = TypeVar(\"R\")`. If your decorator passes something extra to the function, a session or a user, use `Concatenate[Session, P]`: the function takes a session and P, the decorated one only P. And for an async function the result type is `Awaitable[R]`, so a decorator for both kinds needs two `@overload` lines."],
      c: ["key","`def deco[**P, R](fn: Callable[P, R]) -> Callable[P, R]`: the checker keeps the original signature."], on: ["types"], o: {"mem":{"l":"Typing decorators","c":["orders(usr=ada)","with Callable: accepted · with ParamSpec: unknown name “usr”","the mistake is seen in the editor"],"hl":[2]}},
      f: [["types","mem","good","with Callable: accepted · with ParamSpec: unknown name “usr”"]], note: "def timed[**P, R](fn: Callable[P, R]) -> Callable[P, R]: · def wrapper(*args: P.args, **kwargs: P.kwargs) -> R: ...", m: ["orders(usr=ada)","with Callable: accepted · with ParamSpec: unknown name “usr”","the mistake is seen in the editor"] },
    { tag: "CASE", n: "Transactions", h: "Can a decorator also be a with block?", 
      p: ["`@atomic()` starts a database transaction, calls the function, and ends with COMMIT or, after an error, with ROLLBACK. The same logic is useful for a **part** of a function, as `with atomic():`. You need not write it twice. Write a context manager with `__enter__` and `__exit__` and let it inherit from `contextlib.ContextDecorator`: then the object can also be used as a decorator. What you make with `@contextmanager` has this ability already. Django’s `transaction.atomic` works in this way.",
          "Two traps. As a decorator without brackets, `@atomic`, the class would receive the function as its first setting, so write `@atomic()`. And with async functions the old problem came back: up to Python 3.14 the block ended **before** the coroutine was awaited, so COMMIT came first and the work after it. Python 3.15 recognises coroutine and generator functions here and keeps the block open. For older versions use `@asynccontextmanager`, whose objects decorate async functions correctly."],
      c: ["key","`ContextDecorator`: one class for `@atomic()` and `with atomic():`. Async functions only from 3.15 on."], on: ["guard"], o: {"mem":{"l":"Transactions","c":["@atomic() above async def move, Python 3.14","BEGIN, COMMIT, and then the work","in 3.15: BEGIN, work, COMMIT"],"hl":[2]}},
      f: [["guard","mem","good","BEGIN, COMMIT, and then the work"]], note: "class atomic(ContextDecorator): · def __enter__(self): begin() · def __exit__(self, et, e, tb): rollback() if et else commit()", m: ["@atomic() above async def move, Python 3.14","BEGIN, COMMIT, and then the work","in 3.15: BEGIN, work, COMMIT"] },
    { tag: "TRADE-OFF", n: "Right order", h: "In which order do five decorators stand?", 
      p: ["Write down what each layer must see, then the order follows. **Registration** is at the top: the framework must get the completely wrapped function, otherwise requests go past the guard. Then the **guard**: whoever may not call should cost nothing and must not get anything out of the cache. Then **measuring**, if you want to know what the user feels, including all attempts. Then the **cache**: a hit makes the rest unnecessary. Then **retry**, and right above the function the **transaction**, so that each attempt gets a fresh one.",
          "Change two lines, and the meaning changes. With the cache above the guard, a guest receives the answer that was stored for the boss. With the transaction above the retry, all attempts run in the same transaction, which after the first error is already broken. With the clock below the retry, you measure single attempts, and the report looks fine although users wait for seconds. So treat the order like code: it deserves a comment and a test."],
      c: ["key","Register → guard → measure → cache → retry → transaction → function."], on: ["reg"], o: {"mem":{"l":"Right order","c":["@cache above @require","a hit answers before the guard is asked","the guest sees the data of the boss"],"hl":[2]}},
      f: [["reg","mem","good","a hit answers before the guard is asked"]], note: "@route(\"/orders\") · @require(role=\"sales\") · @timed · @cached(ttl=60) · @retry(times=3) · @atomic()", m: ["@cache above @require","a hit answers before the guard is asked","the guest sees the data of the boss"] },
    { tag: "CONCEPT", n: "Checklist", h: "When is a decorator ready for production?", 
      p: ["Go through these points. **Identity**: `wraps`, and the types with `ParamSpec`. **Results and errors**: the result is returned, exceptions go through unchanged or as a documented type, and nothing is swallowed. **Kinds of functions**: normal, async, methods, generators, or a clear TypeError at decoration time for a kind that is not supported. **State**: one per function, limited in size, protected by a lock if threads use it.",
          "**Settings**: keyword-only, checked at import, with `clock` and `sleep` for tests. **Visibility**: a log line or a counter for everything unusual: a retry, an open circuit, a refused call. Otherwise your service hides its problems from you; a retry that always helps at the second attempt is an error nobody knows of. And the hardest point: could a plain call, `call_with_retry(fn)`, do the same more clearly? A decorator hides something. It should be worth it."],
      c: ["key","Identity, errors, async, state, settings, visibility. And the question whether it must be a decorator."], on: ["guard"], o: {"mem":{"l":"Checklist","c":["a retry that always succeeds at attempt 2","no log line: nobody knows · a counter: seen on the first day","a real fault is found"],"hl":[2]}},
      f: [["guard","mem","good","no log line: nobody knows · a counter: seen on the first day"]], note: "log.warning(\"retry %s: attempt %d after %r\", fn.__name__, attempt, error)", m: ["a retry that always succeeds at attempt 2","no log line: nobody knows · a counter: seen on the first day","a real fault is found"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["The patterns look different, but they are the same few lines: something before the call, after it, or instead of it. What makes them good are decisions, not code. A retry needs to know which errors pass and which operations may run twice. A cache needs a key that means the call, and a lifetime. A guard must stand where nothing can go past it. And with an `async` function everything after the call must happen after the `await`.",
          "That completes the module. You can take a decorator apart into three levels, know when each runs, can make it bind to methods, and can put several into the right order. For libraries look first at what exists: `functools`, `tenacity`, `contextlib`, your framework. In the next module, “Iteration & Generators”, you get to know the other great tool for hiding work from the caller: functions that can pause in the middle."],
      c: ["key","The code is short. The decisions are the work: which errors, which key, which order."], on: ["retry"], o: {"mem":{"l":"Recap","c":["a new decorator","before, after or instead of? which errors? which order? async too?","write the test, then the wrapper"],"hl":[2]}},
      f: [["retry","mem","good","before, after or instead of? which errors? which order? async too?"]], note: "Small closures, big leverage.", m: ["a new decorator","before, after or instead of? which errors? which order? async too?","write the test, then the wrapper"],
      table: [["Pattern","Key points"],["Retry","transient errors, idempotent ops, back-off + cap + jitter"],["Cache","bound-argument keys, TTL, size limit, no error caching"],["Register","store and return fn; module must be imported"],["Guards","specific exceptions, fail early, no business logic"],["Async","async wrapper with await; detect at decoration time"],["Typing","ParamSpec + TypeVar"],["Order","register · guard · measure · cache · retry · transaction"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import asyncio, functools, inspect

def backoff(attempt, base=0.1, cap=2.0):
    return min(cap, base * 2 ** (attempt - 1))
print("upper limits:", [backoff(n) for n in range(1, 8)])

def retry(*, times, on, sleep, asleep=None):
    def deco(fn):
        def pause(attempt, error):             # the part that both wrappers share
            if attempt == times:
                raise error
            return backoff(attempt)
        if inspect.iscoroutinefunction(fn):
            @functools.wraps(fn)
            async def awrapper(*args, **kwargs):
                for attempt in range(1, times + 1):
                    try:
                        return await fn(*args, **kwargs)
                    except on as e:
                        await asleep(pause(attempt, e))
            return awrapper
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except on as e:
                    sleep(pause(attempt, e))
        return wrapper
    return deco

pauses, calls = [], []
async def fake_sleep(seconds): pauses.append(seconds)
policy = retry(times=3, on=(ConnectionError,), sleep=pauses.append, asleep=fake_sleep)

@policy
def load():
    calls.append("load")
    if calls.count("load") < 3: raise ConnectionError("down")
    return "data"
@policy
async def pay():
    calls.append("pay")
    if calls.count("pay") < 2: raise ConnectionError("down")
    return "paid"
async def main():
    print(load(), "|", await pay(), "|", calls, pauses)
    try:
        print(await broken())
    except ConnectionError as e:
        print("the plain wrapper caught nothing:", e)
print("still a coroutine function:", inspect.iscoroutinefunction(pay))

def naive(fn):                                 # the async trap
    def wrapper():
        try:
            return fn()
        except ConnectionError:
            return "caught"
    return wrapper
@naive
async def broken(): raise ConnectionError("down")
await main()`, out: `upper limits: [0.1, 0.2, 0.4, 0.8, 1.6, 2.0, 2.0]
still a coroutine function: True
data | paid | ['load', 'load', 'load', 'pay', 'pay'] [0.1, 0.2, 0.1]
the plain wrapper caught nothing: down
` },
  codes: [{ title: 'PYTHON', name: "stack.py", src: `import functools, inspect, sys
from contextlib import ContextDecorator

ROUTES, log = {}, []

def route(path):
    def deco(fn):
        ROUTES[path] = fn                      # gets the completely wrapped function
        return fn
    return deco

def require(*, role):
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(user, *args):
            if role not in user["roles"]:
                raise PermissionError(f"needs {role}")
            return fn(user, *args)
        return wrapper
    return deco

def cached(fn):
    store = {}
    sig = inspect.signature(fn)
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        b = sig.bind(*args, **kwargs)
        b.apply_defaults()
        key = tuple((k, v) for k, v in b.arguments.items() if k != "user")
        if key not in store:
            store[key] = fn(*args, **kwargs)
        return store[key]
    wrapper.store = store
    return wrapper

class atomic(ContextDecorator):
    def __enter__(self): log.append("BEGIN")
    def __exit__(self, et, e, tb): log.append("ROLLBACK" if et else "COMMIT")

@route("/orders")
@require(role="sales")
@cached
@atomic()
def orders(user, limit=10):
    log.append("query")
    return f"{limit} orders"

boss, guest = {"roles": ["sales"]}, {"roles": []}
handler = ROUTES["/orders"]
print(handler(boss), "|", handler(boss, 10), "|", log)
try:
    handler(guest)
except PermissionError as e:
    print("guest:", e)

wrong = cached(require(role="sales")(lambda user, limit=10: "secret"))
print(wrong(boss), "| cache above the guard, guest gets:", wrong(guest))

with atomic():                                 # the same class as a block
    log.append("partial work")
print(log[-3:])

log.clear()
@atomic()
async def move(): log.append("work")
await move()
right_order = log == ["BEGIN", "work", "COMMIT"]
print("async: right order only from 3.15 on:", right_order == (sys.version_info >= (3, 15)))`, out: `10 orders | 10 orders | ['BEGIN', 'query', 'COMMIT']
guest: needs sales
secret | cache above the guard, guest gets: secret
['BEGIN', 'partial work', 'COMMIT']
async: right order only from 3.15 on: True
` }],
  quiz: [["Why add jitter to retry delays?",["Faster retries","Avoid many clients retrying at the same instant","Required by HTTP"],1,"Thundering herd."],["A plain wrapper around an async def…",["Works fine","Returns an un-awaited coroutine; timing and errors are missed","Raises SyntaxError"],1,"Wrapper must be async and await."],["Where does the guard stand relative to the cache?",["Above it","Below it","It makes no difference"],0,"Otherwise a hit answers without any check."]],
  cheat: ["Retry: passing errors only, repeatable operations only, one layer, `min(cap, base * 2 ** n)` with jitter.","Cache: key from `sig.bind` + `apply_defaults`, a lifetime, a limit, no errors stored.","Circuit breaker: n failures in a row → refuse at once for a while → one test call.","Registration: store and return `fn`; the module must be imported.","Async: decide with `inspect.iscoroutinefunction(fn)`; `await` in the `try`, `asyncio.sleep`.","Types: `def deco[**P, R](fn: Callable[P, R]) -> Callable[P, R]`.","`ContextDecorator`: `@atomic()` and `with atomic():`; async functions only since 3.15.","Order: register · guard · measure · cache · retry · transaction · function."],
}),
/* == end decorator-patterns == */
};
