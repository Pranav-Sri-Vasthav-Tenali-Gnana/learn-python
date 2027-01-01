import { lesson } from '../mk.js';
export default {
/* == parameters == */
'parameters': lesson({
  min: 34,
  learn: ["Use all five kinds of parameters and know their order","Design signatures with positional-only (`/`) and keyword-only (`*`) parameters","Explain how arguments are bound to parameters","Avoid the trap of the mutable default, and know why it exists","Forward arguments with `*args` and `**kwargs` without hiding mistakes","Read signatures with `inspect.signature`, as FastAPI and pytest do"],
  met: ["Input", "Operation", "Result"],
  boxes: [["pos","Positional-only","flag","before /"],["por","Normal","route","by position or by name"],["va","*args","layers","more positions → tuple"],["kw","Keyword-only","key","after * or *args"],["vk","**kwargs","grid","more keywords → dict"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Five kinds", h: "How many kinds of parameters are there?", 
      p: ["Five, and they stand in this order: **positional-only** parameters (before `/`), **positional-or-keyword** parameters (the usual kind), a **var-positional** `*args`, **keyword-only** parameters (after `*` or `*args`), and a **var-keyword** `**kwargs`. Each kind has its own rule for how a caller may fill it. So a signature is more than a list of names: it decides which calls are possible, and which you have to support for ever.",
          "The running example of this lesson is a function `connect(host, port, …)` that gets more and more options over the years. You will rarely need all five kinds at once, but experienced people use `/` and `*` on purpose: to keep the name of a parameter private, or to force callers to name a flag. At the end you will read any signature of the standard library and know why it looks as it does."],
      c: ["key","The order: positional-only, `/`, normal, `*args` (or `*`), keyword-only, `**kwargs`."], on: ["por"], o: {"mem":{"l":"Five kinds","c":["def f(a, b, /, c, *args, e, **kw)","f(1, 2, 3, 4, e=5, g=6)","args = (4,), kw = {\"g\": 6}"],"hl":[2]}},
      f: [["por","mem","good","f(1, 2, 3, 4, e=5, g=6)"]], note: "def f(a, b, /, c, d=1, *args, e, f=2, **kwargs): ...", m: ["def f(a, b, /, c, *args, e, **kw)","f(1, 2, 3, 4, e=5, g=6)","args = (4,), kw = {\"g\": 6}"] },
    { tag: "THEORY", n: "Binding", h: "How do arguments find their parameters?", 
      p: ["At call time Python binds arguments in a fixed procedure: (1) positional arguments fill positional parameters left to right; extras go into `*args` (or raise TypeError if there is none). (2) Keyword arguments fill parameters by name (positional-or-keyword and keyword-only); unknown names go to `**kwargs` (or raise TypeError). (3) Binding the same parameter twice raises “got multiple values for argument”. (4) Missing parameters take their default or raise “missing required argument”.",
          "`inspect.signature(f).bind(*args, **kwargs)` performs exactly this binding without calling the function, and returns a `BoundArguments` object. `.apply_defaults()` fills in what the caller left out. That is a great tool for decorators that need to know which value went to which parameter: for validation, for cache keys, for a log. The error messages name the rule that was broken: “missing 1 required positional argument”, “got multiple values for argument 'a'”, “got an unexpected keyword argument 'timout'”."],
      c: ["key","Positions first, then names, then defaults. `inspect.signature(f).bind(…)` shows the result without a call."], on: ["por"], o: {"mem":{"l":"Binding","c":["f(1, 2, 3, e=4)","positions → names → defaults","a=1, b=2, c=3, d=1, e=4, f=2"],"hl":[2]}},
      f: [["por","mem","good","positions → names → defaults"]], note: "inspect.signature(f).bind(1, 2, 3, e=4).arguments → {\"a\": 1, \"b\": 2, \"c\": 3, \"e\": 4}", m: ["f(1, 2, 3, e=4)","positions → names → defaults","a=1, b=2, c=3, d=1, e=4, f=2"] },
    { tag: "CONCEPT", n: "Positional-only", h: "Why would you forbid a name?", v: "Python 3.8", 
      p: ["Parameters before `/` (Python 3.8+, PEP 570) cannot be passed by name. Why want that? **Freedom to rename**: callers cannot depend on the name, so you can change it later without breaking anyone. **No clashes with **kwargs**: `def update(self, other=(), /, **kwargs)` lets callers pass a key literally called `other` in kwargs. **Matching built-ins**: `len(obj=[1])` fails because many built-ins are positional-only.",
          "Use it for parameters whose names mean nothing to the caller, such as `x`, `obj` or `value`, and in libraries that promise stability. Without `/`, every parameter name is part of your public interface from the first day, whether you wanted it or not: somebody somewhere writes `distance(p=a, q=b)`, and renaming `p` to `start` breaks that call. In `help()` and in the documentation you can now read the sign: everything to the left of the slash is given by position."],
      c: ["key","Use `/` for parameters whose names are your own business, so you can rename them freely."], on: ["pos"], o: {"mem":{"l":"Positional-only","c":["def distance(p, q, /)","distance(p=a, q=b)","TypeError: passed as keyword arguments"],"hl":[2]}},
      f: [["pos","mem","good","distance(p=a, q=b)"]], note: "def distance(p, q, /): ...   distance(p=a, q=b)  →  TypeError", m: ["def distance(p, q, /)","distance(p=a, q=b)","TypeError: passed as keyword arguments"] },
    { tag: "CONCEPT", n: "Keyword-only", h: "Why would you demand a name?", 
      p: ["Parameters after `*` (or after `*args`) must be passed by name. They make call sites readable and safe: `connect(host, port, *, timeout=5, retries=3)` forces `connect(\"db\", 3306, timeout=10)` instead of the cryptic `connect(\"db\", 3306, 10, 3)`. They are especially valuable for **boolean flags**: `sort(items, reverse=True)` is clear, `sort(items, True)` is not. Six months later you will still know what `True` meant.",
          "A keyword-only parameter may be required even if it stands after optional ones: `def f(a=1, *, b)` is legal, since the order does not matter for names. And it is the way to add options later: nobody can have used the new one by position, so no existing call changes its meaning. That is why the standard library puts nearly every new parameter behind the star. The bare `*` itself takes nothing, it only draws the line."],
      c: ["key","Make flags and options keyword-only: calls explain themselves, and the function can grow."], on: ["kw"], o: {"mem":{"l":"Keyword-only","c":["connect(\"db\", 3306, 10)","timeout stands behind the star","TypeError: name it, timeout=10"],"hl":[2]}},
      f: [["kw","mem","good","timeout stands behind the star"]], note: "def connect(host, port, *, timeout=5, retries=3): ...   connect(\"db\", 3306, 10)  →  TypeError", m: ["connect(\"db\", 3306, 10)","timeout stands behind the star","TypeError: name it, timeout=10"] },
    { tag: "CONCEPT", n: "*args/**kwargs", h: "What do the stars do, and where?", 
      p: ["In a signature, `*args` collects extra positional arguments into a **tuple** and `**kwargs` collects extra keyword arguments into a **dict**. At a call site the same symbols **unpack**: `f(*seq)` spreads a sequence into positional arguments, `f(**mapping)` spreads a dict into keyword arguments. Multiple unpackings are allowed: `f(*a, *b, **c, **d)`. So the same sign does opposite things in the two places.",
          "The idiom `def wrapper(*args, **kwargs): return fn(*args, **kwargs)` hands on every call unchanged; decorators are built on it. Details that come up in interviews: `args` is always a new tuple, `kwargs` always a new dict, so changing `kwargs` in the function does not touch the caller’s dict. The order of the keywords is kept. The same key twice, `f(**{\"a\": 1}, a=2)`, is a TypeError and not “the last one wins”, and the keys must be strings. The names are only a convention: `*paths` and `**options` often say more."],
      c: ["key","In the signature, stars collect. In the call, they spread. Together they forward any call."], on: ["va"], o: {"mem":{"l":"*args/**kwargs","c":["f(*[1, 2], **{\"c\": 3})","spread at the call","the same as f(1, 2, c=3)"],"hl":[2]}},
      f: [["va","mem","good","spread at the call"]], note: "def wrapper(*args, **kwargs): return fn(*args, **kwargs)   ·   f(*[1, 2], **{\"e\": 3})", m: ["f(*[1, 2], **{\"c\": 3})","spread at the call","the same as f(1, 2, c=3)"] },
    { tag: "PROBLEM", n: "Swallowed errors", h: "What does **kwargs hide?", 
      p: ["A function with `**kwargs` accepts everything, also nonsense. `connect(\"db\", 3306, timout=30)`, with a letter missing, raises no error if `connect` collects its options in `**options`. The typing mistake lands silently in the dict, the default of 5 seconds stays, and somebody looks for the reason in the network for two days. With a parameter `timeout` that is written out, Python itself says: `got an unexpected keyword argument 'timout'. Did you mean 'timeout'?`.",
          "So write the parameters you know, and use `**kwargs` only where you really hand them on. Then the *last* function in the chain must have a fixed signature, and it finds the mistake. If you have to accept open options, check them: `unknown = options.keys() - ALLOWED` and a TypeError with the names. The second price is invisible: editors cannot complete, `help()` shows `(**kwargs)`, and the next colleague has to read three files to learn what is allowed."],
      c: ["warn","`**kwargs` turns a typing mistake into silence. Write out what you know, check what you collect."], bad: ["vk"], o: {"mem":{"l":"Swallowed errors","c":["connect(\"db\", 3306, timout=30)","lands in **options","no error, and the timeout is still 5"],"hl":[2]}},
      f: [["vk","mem","bad","lands in **options"]], note: "if unknown := options.keys() - ALLOWED: raise TypeError(f\"unknown option: {sorted(unknown)}\")", m: ["connect(\"db\", 3306, timout=30)","lands in **options","no error, and the timeout is still 5"] },
    { tag: "THEORY", n: "Defaults once", h: "When is a default value created?", 
      p: ["A default expression runs **once, when the `def` statement is executed**, and the resulting object is kept in `f.__defaults__` (and `f.__kwdefaults__` for keyword-only parameters). Every call that leaves out the argument gets **that same object**. With immutable defaults nobody notices. With `[]`, `{}` or `set()`, the changes of one call are still there in the next one: the list belongs to the function, not to the call.",
          "This is deliberate. It makes calls cheap, and it gives defaults the values from the place of the definition; that is why `lambda i=i: i` can hold on to a loop value. But the same rule bites in another place too: `def log(message, when=datetime.now())` stamps every message with the time at which the module was imported. A function call in a default is suspicious in general. Linters know both patterns (ruff B006 and B008)."],
      c: ["warn","A default is created once, at `def`, and shared by all calls. No mutable default, and no “now”."], bad: ["por"], o: {"mem":{"l":"Defaults once","c":["def add(item, items=[])","add(\"a\"); add(\"b\")","add.__defaults__ is ([\"a\", \"b\"],)"],"hl":[2]}},
      f: [["por","mem","bad","add(\"a\"); add(\"b\")"]], note: "def add(item, items=[]): ...   add.__defaults__ → ([\"a\", \"b\"],) after two calls", m: ["def add(item, items=[])","add(\"a\"); add(\"b\")","add.__defaults__ is ([\"a\", \"b\"],)"] },
    { tag: "SOLUTION", n: "None as default", h: "How do you get a fresh list each time?", 
      p: ["Take `None` as the default and create the object inside: `def add(item, items=None):` and then `if items is None: items = []`. Ask with `is None`, not with `items = items or []`. The short form also replaces an **empty** list the caller passed on purpose; your function then fills a list of its own, and the caller waits in vain for the entries. If you only read the value, an immutable default is even simpler: `tags=()`.",
          "If `None` itself is a meaningful value, take a private sentinel, `_MISSING = object()`, and ask `if default is _MISSING`. In this way `dict.pop(key)` tells “no default given” from “the default is None”. Python 3.15 has the built-in `sentinel(\"MISSING\")` for it, with a readable repr in `help()`; you met it in the lesson “Names, Objects & References”. In a dataclass the same problem is solved by `field(default_factory=list)`, and a plain `[]` is refused there."],
      c: ["key","Default None, then `if items is None: items = []`. If None has a meaning, use a sentinel."], on: ["por"], o: {"mem":{"l":"None as default","c":["add(\"a\", mine) with mine = []","items or [] makes a new list","mine stays empty: use `is None`"],"hl":[2]}},
      f: [["por","mem","good","items or [] makes a new list"]], note: "_MISSING = object() · def get(key, default=_MISSING): ...  if default is _MISSING: raise KeyError(key)", m: ["add(\"a\", mine) with mine = []","items or [] makes a new list","mine stays empty: use `is None`"] },
    { tag: "CONCEPT", n: "Signatures", h: "How does FastAPI know my parameters?", 
      p: ["`inspect.signature(f)` returns a `Signature` with `Parameter` objects exposing `.kind` (POSITIONAL_ONLY, POSITIONAL_OR_KEYWORD, VAR_POSITIONAL, KEYWORD_ONLY, VAR_KEYWORD), `.default` (or `Parameter.empty`) and `.annotation`. Frameworks use this heavily: **FastAPI** reads your handler’s signature and annotations to decide what comes from the path, query and body; **pytest** reads parameter names to inject fixtures. Neither of them needs any registration of the parameters by hand.",
          "So the “magic” of these frameworks is reading a signature and calling a function with fitting values. You can do the same in ten lines: look up each parameter name in a dict of known objects, and call. A decorator must not destroy this information. `functools.wraps` sets `__wrapped__`, and `inspect.signature` follows it to the original function; without it FastAPI sees only `(*args, **kwargs)` and asks the client for query parameters called `args` and `kwargs`."],
      c: ["key","pytest and FastAPI live from `inspect.signature`: names, kinds, defaults and annotations."], on: ["pos"], o: {"mem":{"l":"Signatures","c":["def test_login(client, user)","signature → names → fixtures","test_login(client=…, user=…)"],"hl":[2]}},
      f: [["pos","mem","good","signature → names → fixtures"]], note: "[(p.name, p.kind.name) for p in inspect.signature(f).parameters.values()]", m: ["def test_login(client, user)","signature → names → fixtures","test_login(client=…, user=…)"] },
    { tag: "VERSION", n: "Typed kwargs", h: "Can a type checker see through **kwargs?", v: "Python 3.12", 
      p: ["For a long time the only possible annotation was `**kwargs: int`, and it means: *every* value is an int. For options of different types that is useless. Since Python 3.12 (PEP 692) you may describe the dict: `class Options(TypedDict, total=False): timeout: float; retries: int`, and then `def connect(host: str, **options: Unpack[Options])`. Now mypy and Pyright find the wrong name and the wrong type at each call, and the editor completes the options.",
          "This is the clean solution when several functions hand on the same options, for example `get`, `post` and `put` of an HTTP client: one TypedDict, used three times. At run time nothing is checked, as with every annotation. For wrappers that pass on *all* parameters of another function there is a different tool, `ParamSpec`: `def timed(fn: Callable[P, R]) -> Callable[P, R]`. Both have a lesson of their own in the module “Advanced Typing”."],
      c: ["key","`**options: Unpack[Options]` with a TypedDict: names and types of the keywords are known to the checker."], on: ["vk"], o: {"mem":{"l":"Typed kwargs","c":["connect(\"db\", timout=3)","the checker compares with Options","error in the editor, before any test"],"hl":[2]}},
      f: [["vk","mem","good","the checker compares with Options"]], note: "def connect(host: str, **options: Unpack[Options]) -> Conn: ...", m: ["connect(\"db\", timout=3)","the checker compares with Options","error in the editor, before any test"] },
    { tag: "CASE", n: "API design", h: "What does a good signature look like?", 
      p: ["Here is a bad one: `def send(to, subject, body, html, cc, bcc, retry, timeout)`. Eight positions, and a call looks like `send(a, \"Hi\", text, False, None, None, 3, 10)`. Nobody can read it, and nobody notices when two values have changed places. Better: `def send(to, subject, body, /, *, html=False, cc=(), bcc=(), retries=3, timeout=10.0)`. What is always needed stands in front; everything else has a name, a safe default, and tuples instead of lists.",
          "When do the options become too many? If several functions take the same five, put them into an object: `@dataclass(frozen=True) class SendOptions`, and hand over one. And look at boolean flags: if `html=True` makes the function do something quite different, two functions are better, `send_text` and `send_html`. Required data in front, options by name, no flag that splits the function in two: with these three rules you answer most design questions about signatures."],
      c: ["key","Required data by position, options by name with immutable defaults. Many shared options become a dataclass."], on: ["pos"], o: {"mem":{"l":"API design","c":["send(a, \"Hi\", text, False, None, None, 3, 10)","options behind the star","send(a, \"Hi\", text, retries=3, timeout=10)"],"hl":[2]}},
      f: [["pos","mem","good","options behind the star"]], note: "def send(to, subject, body, /, *, html=False, cc=(), bcc=(), retries=3, timeout=10.0): ...", m: ["send(a, \"Hi\", text, False, None, None, 3, 10)","options behind the star","send(a, \"Hi\", text, retries=3, timeout=10)"] },
    { tag: "TRADE-OFF", n: "Changing it later", h: "Which changes break the callers?", 
      p: ["A signature that others use is a contract. Harmless: a new keyword-only parameter with a default, and a new positional one with a default **at the end**. Harmful: inserting a parameter in the middle (positions move, often without any error), renaming a parameter that is not positional-only, making an optional one required, and changing a default. The last one is treacherous, because no call fails, it only behaves differently from Tuesday on.",
          "If you must rename, accept both for a while: the new name as a normal parameter, the old one with a sentinel default, and a `DeprecationWarning` when somebody uses it. To make a positional parameter keyword-only, let it still be taken from `*args` for one version, with a warning. Methods have one more rule: an override must accept every call the parent accepts, so it may add optional parameters but not remove or rename any. A type checker tells you when it does not."],
      c: ["key","Adding by name with a default is safe. Moving, renaming and new defaults break callers, some of them silently."], on: ["kw"], o: {"mem":{"l":"Changing it later","c":["def f(a, b) becomes f(a, x, b)","f(1, 2) still runs","but 2 now lands in x"],"hl":[2]}},
      f: [["kw","mem","good","f(1, 2) still runs"]], note: "warnings.warn(\"use timeout=\", DeprecationWarning, stacklevel=2)", m: ["def f(a, b) becomes f(a, x, b)","f(1, 2) still runs","but 2 now lands in x"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Arguments are bound in three rounds: positions from left to right, then names, then defaults. `/` takes away the name, `*` takes away the position, and both are decisions about what you promise to your callers. In a signature the stars collect, in a call they spread. Defaults are created once at `def`, so they have to be immutable; where you need a fresh object, take None or a sentinel and create it inside. Write options out instead of hiding them in `**kwargs`.",
          "So `connect(host, port, /, *, timeout=5, retries=3)` is no decoration: it can be renamed, extended and read, and a typing mistake is an error at once. Good signatures are also the base of everything that reads them, from pytest to FastAPI to your own decorators. What is still open is the inside of a function: where does it look for a name that is neither a parameter nor assigned in it, and how can an inner function remember values? That is the next lesson."],
      c: ["key","Signatures are API design: decide for each parameter whether its name and its position are public."], on: ["por"], o: {"mem":{"l":"Recap","c":["a new function","required in front, options by name, no mutable default","calls that read well and can grow"],"hl":[2]}},
      f: [["por","mem","good","required in front, options by name, no mutable default"]], note: "def connect(host, port, /, *, timeout=5, retries=3): ...", m: ["a new function","required in front, options by name, no mutable default","calls that read well and can grow"],
      table: [["Kind","Syntax","Use for"],["Positional-only","before /","names that are implementation details"],["Positional-or-keyword","plain","normal required data"],["*args","*name","variable number of items, forwarding"],["Keyword-only","after * / *args","flags and options"],["**kwargs","**name","forwarding, open-ended options"],["Defaults","evaluated once","never mutable; None or sentinel"]] },
  ],
  code: { title: 'PYTHON', name: "binding.py", src: `import inspect

def f(a, b, /, c, d=1, *args, e, f=2, **kwargs):
    return a, b, c, d, args, e, f, kwargs

print(f(1, 2, 3, 4, 5, 6, e=7, g=8))
signature = inspect.signature(f)
for p in signature.parameters.values():
    print(f"   {p.name:7}{p.kind.name}")
bound = signature.bind(1, 2, 3, e=4)
bound.apply_defaults()
print(bound.arguments)

def connect(host, port, /, *, timeout=5, retries=3):
    return f"{host}:{port} timeout={timeout} retries={retries}"

print(connect("db", 3306, timeout=10))
for call in ('connect("db", 3306, 10)', 'connect(host="db", port=3306)', 'connect("db")', 'connect("db", 1, timout=3)'):
    try:
        eval(call)
    except TypeError as e:
        print(f"{call:32} {str(e).split('. Did')[0]}")

original = {"timeout": 1}
def change(**options): options["timeout"] = 99      # a new dict, not the caller's
change(**original)
print("caller's dict:", original)`, out: `(1, 2, 3, 4, (5, 6), 7, 2, {'g': 8})
   a      POSITIONAL_ONLY
   b      POSITIONAL_ONLY
   c      POSITIONAL_OR_KEYWORD
   d      POSITIONAL_OR_KEYWORD
   args   VAR_POSITIONAL
   e      KEYWORD_ONLY
   f      KEYWORD_ONLY
   kwargs VAR_KEYWORD
{'a': 1, 'b': 2, 'c': 3, 'd': 1, 'args': (), 'e': 4, 'f': 2, 'kwargs': {}}
db:3306 timeout=10 retries=3
connect("db", 3306, 10)          connect() takes 2 positional arguments but 3 were given
connect(host="db", port=3306)    connect() got some positional-only arguments passed as keyword arguments: 'host, port'
connect("db")                    connect() missing 1 required positional argument: 'port'
connect("db", 1, timout=3)       connect() got an unexpected keyword argument 'timout'
caller's dict: {'timeout': 1}
` },
  codes: [{ title: 'PYTHON', name: "defaults.py", src: `def add(item, items=[]):                 # the trap
    items.append(item)
    return items
add("a")
add("b")
print("shared default:", add.__defaults__)

def add_or(item, items=None):
    items = items or []                  # the second trap: an empty list is false, too
    items.append(item)
    return items
def add_ok(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
mine, yours = [], []
add_or("a", mine)
add_ok("a", yours)
print("with or:", mine, "| with is None:", yours, "| fresh:", add_ok("x"), add_ok("y"))

ALLOWED = {"timeout", "retries"}
def loose(host, **options):              # accepts every typing mistake
    return options.get("timeout", 5)
def strict(host, **options):
    if unknown := options.keys() - ALLOWED:
        raise TypeError(f"unknown option: {sorted(unknown)}")
    return options.get("timeout", 5)
print("loose:", loose("db", timout=30))
try:
    strict("db", timout=30)
except TypeError as e:
    print("strict:", e)`, out: `shared default: (['a', 'b'],)
with or: [] | with is None: ['a'] | fresh: ['x'] ['y']
loose: 5
strict: unknown option: ['timout']
` }, { title: 'PYTHON', name: "mini_pytest.py", src: `# What pytest and FastAPI do with a signature, in a few lines
import inspect

FIXTURES = {}
def fixture(fn):
    FIXTURES[fn.__name__] = fn
    return fn

def call(fn, depth=0):
    """Calls fn and fills each parameter with the fixture of the same name."""
    values = {name: call(FIXTURES[name], depth + 1) for name in inspect.signature(fn).parameters}
    print("  " * depth + f"{fn.__name__}({', '.join(values)})")
    return fn(**values)

@fixture
def database():
    return {"asha": "admin"}

@fixture
def user(database):
    return database["asha"]

def test_user_is_admin(user, database):
    assert user == "admin" and len(database) == 1
    return "passed"

print(call(test_user_is_admin))`, out: `    database()
  user(database)
  database()
test_user_is_admin(user, database)
passed
` }],
  quiz: [["In def f(a, /, b, *, c), how must c be passed?",["Positionally","By keyword","Either way"],1,"Everything after the star is keyword-only."],["When is a default value evaluated?",["On every call","When it is first used","Once, when def runs"],2,"It is stored in __defaults__ and shared by all calls."],["Why is items = items or [] a subtle bug?",["It is a syntax error","It replaces an empty list of the caller by a new one","It is slower"],1,"An empty list is false. Ask with is None."]],
  cheat: ["Order: `def f(pos_only, /, normal, *args, kw_only, **kwargs)`.","`/`: no names to the left, so you can rename them. `*`: names required to the right, so you can add more.","Binding: positions → names → defaults. Look at it with `inspect.signature(f).bind(…)`.","Signature: `*` and `**` collect (new tuple, new dict). Call: they spread.","Defaults are created once at `def`: never `[]`, `{}` or `datetime.now()`.","Fresh object: `items=None`, then `if items is None: items = []` (not `or`).","`**kwargs` hides typing mistakes: write options out, or check `options.keys() - ALLOWED`.","Safe change: a new keyword-only parameter with a default. Not safe: insert, rename, change a default."],
}),
/* == end parameters == */
/* == scope-closures == */
'scope-closures': lesson({
  min: 34,
  learn: ["Apply the LEGB rule","Explain why an assignment makes a name local (UnboundLocalError)","Use `global` and `nonlocal` correctly","Explain how closures hold variables in cells","Find and repair the late-binding bug","Choose between a closure and a class, and know what a closure keeps alive"],
  met: ["Input", "Operation", "Result"],
  boxes: [["l","Local","code","the current function"],["e","Enclosing","layers","outer functions"],["g","Global","globe","the module"],["b","Built-in","grid","len, print, …"],["cell","Cell","lock","a shared variable"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "LEGB", h: "Where does Python look for a name?", 
      p: ["When code reads a name, Python knows four places, in this order: **Local** (the current function), **Enclosing** (outer functions, the nearest first), **Global** (the module), **Built-in** (`len`, `print`, `Exception`). The first match wins. “Global” means global to one *module*, not to the program. And only functions make scopes: an `if`, a `for` or a `with` does not, so a loop variable is still there after the loop.",
          "The rule has a dark side: a nearer name hides a farther one. `list = [1, 2]` at the top of a module hides the built-in, and twenty lines later `list(\"ab\")` fails with “'list' object is not callable”. In this lesson a small function, `counter()`, which returns another function that counts, will show everything: why the inner function still knows `n` after `counter` has ended, and where `n` lives then."],
      c: ["key","LEGB: local, enclosing, global, built-in. The nearest one wins."], on: ["l"], o: {"mem":{"l":"LEGB","c":["print(n) inside inc inside counter","local? no. Enclosing? yes","n of counter"],"hl":[2]}},
      f: [["l","mem","good","local? no. Enclosing? yes"]], note: "list = [1, 2]   # hides the built-in in this module: list(\"ab\") now fails", m: ["print(n) inside inc inside counter","local? no. Enclosing? yes","n of counter"] },
    { tag: "THEORY", n: "Compile-time scope", h: "When is it decided that a name is local?", 
      p: ["If a function **assigns** to a name anywhere in its body (`=`, `+=`, `for x in`, `import x`, `def x`, `with … as x`, `except … as x`), the compiler makes this name **local for the entire function**. This happens before the first line runs. So `def inc(): print(count); count += 1` fails with **UnboundLocalError** on the `print` line, even if the module has a `count`: inside `inc` the name is local everywhere, and at this moment it has no value yet.",
          "The surprise is always the same: a line that worked yesterday fails today, because somebody added an assignment *further down*. Reading alone never has this effect, and neither does a mutation: `items.append(1)` only reads the name `items`. The compiler has good reasons. Local variables live in numbered slots of the frame, which is much faster than a dict, and for that it must know in advance which names are local. The message has been clear since Python 3.11: “cannot access local variable 'count' where it is not associated with a value”."],
      c: ["warn","One assignment in a function makes the name local in the whole function, also above it."], bad: ["l"], o: {"mem":{"l":"Compile-time scope","c":["print(count); count += 1","the compiler sees the assignment: count is local","UnboundLocalError in the print line"],"hl":[2]}},
      f: [["l","mem","bad","the compiler sees the assignment: count is local"]], note: "count = 0 · def inc(): print(count); count += 1   → UnboundLocalError", m: ["print(count); count += 1","the compiler sees the assignment: count is local","UnboundLocalError in the print line"] },
    { tag: "CONCEPT", n: "global/nonlocal", h: "How do you change an outer variable?", 
      p: ["`global x` tells the compiler that assignments to `x` in this function mean the variable of the **module**. `nonlocal x` means the variable of the nearest **enclosing function**; it must exist there, or you get a SyntaxError at once. Without one of the two, an assignment creates a new local. For reading you need neither. And for a mutation you need neither, since no name is bound again: `cache[key] = value` works without any declaration.",
          "Use `nonlocal` for a closure with a little state: a counter, a flag, the time of the last call. Avoid `global` in application code. Variables of a module that change make functions dependent on what ran before: tests influence each other, and two threads or two requests get in each other’s way. If state must be shared, put it into an object and hand it over; for “the current request”, there is `contextvars`."],
      c: ["key","`nonlocal` for the state of a closure. `global` almost never."], on: ["e"], o: {"mem":{"l":"global/nonlocal","c":["nonlocal n; n += 1","the assignment goes to the n of counter","the next call sees the new value"],"hl":[2]}},
      f: [["e","mem","good","the assignment goes to the n of counter"]], note: "def counter(): · n = 0 · def inc(): · nonlocal n; n += 1; return n · return inc", m: ["nonlocal n; n += 1","the assignment goes to the n of counter","the next call sees the new value"] },
    { tag: "THEORY", n: "Cells", h: "How can n survive the end of its function?", 
      p: ["When an inner function uses a variable of an enclosing function, CPython stores that variable in a **cell** object instead of a normal local slot. Both the outer function and every inner function that uses it hold a reference to the **same cell**. The inner function’s `__closure__` is a tuple of these cells; `cell.cell_contents` is the current value.",
          "So a closure captures the **variable** (the cell), not the value at creation time. When the outer function returns, its frame disappears but the cell lives on, kept alive by the inner function. Open “Closure cells” in the Visualizer: the function object shows its closure cells, and two counters made by two calls have two different cells."],
      c: ["key","A closure holds cells, shared places for variables. It sees the CURRENT value, not a snapshot."], on: ["cell"], o: {"mem":{"l":"Cells","c":["c = counter(); c(); c()","counter has ended, its cell lives on","c.__closure__[0].cell_contents is 2"],"hl":[2]}},
      f: [["cell","mem","good","counter has ended, its cell lives on"]], note: "c = counter(); c(); c()  →  c.__closure__[0].cell_contents == 2", m: ["c = counter(); c(); c()","counter has ended, its cell lives on","c.__closure__[0].cell_contents is 2"] },
    { tag: "CONCEPT", n: "Shared cells", h: "Who shares a cell with whom?", 
      p: ["Two inner functions of the **same call** share their cells. If `make_account()` returns `deposit` and `balance`, both look at the same variable `total`, so what one of them writes, the other one reads. That is how a closure can offer several functions around one private state. Two **different calls** share nothing: each call of `make_account()` has a new frame and makes new cells, so two accounts never mix. The rule: one cell per variable and per call of the outer function.",
          "Python closures therefore behave like those of JavaScript, and unlike those of Java, where a lambda may only use variables that never change after the first assignment. It also follows that an inner function can use a name that gets its value only later: `def outer(): def get(): return v; v = 2; return get` works, because `v` is read at the call. If you call `get` before the assignment, the error is a NameError: “cannot access free variable 'v'”."],
      c: ["key","One cell per variable and per call of the outer function. Functions from the same call share it."], on: ["cell"], o: {"mem":{"l":"Shared cells","c":["a and b from two calls of counter()","two calls, two cells","a() three times does not move b"],"hl":[2]}},
      f: [["cell","mem","good","two calls, two cells"]], note: "a, b = counter(), counter();  a(); a()  →  a() == 3, b() == 1", m: ["a and b from two calls of counter()","two calls, two cells","a() three times does not move b"] },
    { tag: "PROBLEM", n: "Late binding", h: "Why do all three functions return 2?", 
      p: ["`funcs = [lambda: i for i in range(3)]` then `[f() for f in funcs]` gives `[2, 2, 2]`, not `[0, 1, 2]`. All three lambdas close over the **same variable** `i` (one cell), and they read it when called, after the loop has finished with `i == 2`. The same bug appears with callbacks registered in a loop (buttons, event handlers, tasks).",
          "Three repairs, and all of them fetch the value **now**. A default argument: `lambda i=i: i`, evaluated at the definition; short, but a caller can overwrite it by accident. `functools.partial(handle, i)`: stores the value and has a clean signature. Or a helper function: `def make(i): return lambda: i`, where each call has a cell of its own. In asyncio the bug hides in `create_task(...)` inside a loop only if you pass a lambda; `create_task(work(i))` is fine, since the argument is evaluated at once."],
      c: ["warn","Functions created in a loop all share the loop variable. Fix the value with `partial`, a default or a helper."], bad: ["cell"], o: {"mem":{"l":"Late binding","c":["[lambda: i for i in range(3)]","all read the same i after the loop","2, 2, 2"],"hl":[2]}},
      f: [["cell","mem","bad","all read the same i after the loop"]], note: "[lambda: i for i in range(3)] → 2, 2, 2   ·   [lambda i=i: i for i in range(3)] → 0, 1, 2", m: ["[lambda: i for i in range(3)]","all read the same i after the loop","2, 2, 2"] },
    { tag: "CONCEPT", n: "Comprehensions", h: "Does the x of a comprehension leak out?", v: "Python 3.12", 
      p: ["No. List, set and dict comprehensions and generator expressions have a scope of their own, so after `[x for x in range(3)]` there is no `x` outside, and an older `x` keeps its value. Up to Python 3.11 each comprehension was really a hidden function. Since 3.12 (PEP 709) the compiler writes the loop directly into the surrounding code, which makes short ones up to twice as fast, but the isolation has stayed. In a traceback you no longer see a frame `<listcomp>`.",
          "Two details. The **walrus** is the exception on purpose: in `[y for x in data if (y := f(x))]` the name `y` belongs to the function around it, so you can look at the last hit afterwards. And in a generator expression the first iterable is evaluated at once, everything else late: `g = (x * k for x in items)` takes `items` now, but reads `k` only while it runs. If `k` changes before that, the result changes as well. It is late binding once more."],
      c: ["key","The loop variable of a comprehension does not leak. A walrus inside it does, on purpose."], on: ["l"], o: {"mem":{"l":"Comprehensions","c":["x = 10; [x for x in range(3)]","a scope of its own, since 3.12 without a function","x is still 10"],"hl":[2]}},
      f: [["l","mem","good","a scope of its own, since 3.12 without a function"]], note: "[y for x in data if (y := f(x)) > 4]; y   # y is known here", m: ["x = 10; [x for x in range(3)]","a scope of its own, since 3.12 without a function","x is still 10"] },
    { tag: "PROBLEM", n: "Class bodies", h: "Why does a method not see the class variable?", 
      p: ["`class Shop: tax = 0.2` and a method with `return price * tax`: NameError. The body of a class runs like a small program of its own, and its names become attributes, but it is **not an enclosing scope** for the functions in it. So a method goes past the class straight to the module. It has to write `self.tax` or `Shop.tax`. That is no oversight: with `self.tax` a subclass or an object can have another value, and a silent connection to the class body would prevent that.",
          "The same rule hits comprehensions in a class body: `class C: k = 2; xs = [1, 2]; ys = [x * k for x in xs]` raises NameError for `k`. Only the first iterable, `xs`, is evaluated in the class itself. Write a small loop or a function, or calculate the value outside. Two newer things behave better: annotations (evaluated only when asked for, since 3.14) and the type parameters in `class Box[T]` may use the names of the class, since they have special scopes."],
      c: ["warn","A class body is no enclosing scope. Methods and comprehensions in it do not see its names."], bad: ["e"], o: {"mem":{"l":"Class bodies","c":["def price(self): return 10 * tax","local? enclosing? global? The class is skipped","NameError: write self.tax"],"hl":[2]}},
      f: [["e","mem","bad","local? enclosing? global? The class is skipped"]], note: "class C: k = 2; ys = [x * k for x in (1, 2)]   → NameError: name 'k' is not defined", m: ["def price(self): return 10 * tax","local? enclosing? global? The class is skipped","NameError: write self.tax"] },
    { tag: "VERSION", n: "locals()", h: "Can you change a variable through locals()?", v: "Python 3.13", 
      p: ["`locals()` in a function returns a dict with the local variables, but the real variables live in slots of the frame. So `locals()[\"x\"] = 5` changes only the dict. What exactly happened was for a long time a matter of luck: the same dict object was returned each time and refreshed now and then, above all under a debugger. Python 3.13 (PEP 667) defines it: inside a function each call of `locals()` returns a **new snapshot**, and writing to it never touches the variables.",
          "At module level, and in a class body, `locals()` is the real namespace, so there writing works, though one should not do it. Debuggers need the real thing, and they get it: `frame.f_locals` has been a live view since 3.13. For your own code the lesson is smaller: `\"{name}\".format(**locals())` is replaced by an f-string, and `exec` in a function cannot create local variables. Give it a dict and read the results from there: `exec(code, ns)`."],
      c: ["key","In a function `locals()` is a snapshot: reading is fine, writing changes nothing."], on: ["l"], o: {"mem":{"l":"locals()","c":["x = 1; locals()[\"x\"] = 5","only the dict changes","x is still 1"],"hl":[2]}},
      f: [["l","mem","good","only the dict changes"]], note: "ns = {}; exec(\"x = 5\", ns); ns[\"x\"]   # instead of exec into local variables", m: ["x = 1; locals()[\"x\"] = 5","only the dict changes","x is still 1"] },
    { tag: "TRADE-OFF", n: "Closure or class", h: "When is a closure the better object?", 
      p: ["A closure is data (the cells) together with behaviour (the function), and that is what an object is. For **one** operation with a little private state it is often simpler than a class: `make_limiter(5)` returns a function `allow()`, and nobody can reach the number inside by accident. Every decorator you write is such an object. The state needs no `self`, no `__init__` and no name for the class.",
          "Take a class as soon as there are several operations, when somebody wants to look inside, or when it has to be reset, tested, copied, pickled or extended. A closure shows only `<function make_limiter.<locals>.allow at 0x…>`, and a debugger does not help much. A good sign that the border is crossed: you attach functions to your function (`inc.reset = reset`), or your `nonlocal` line has three names. For stored arguments without state there is a third way, `functools.partial`, which can be printed and pickled."],
      c: ["key","One behaviour with private state → closure. Several, or a look inside → class. Only fixed arguments → partial."], on: ["cell"], o: {"mem":{"l":"Closure or class","c":["make_limiter(2)","used lives in a cell","allow() → True, True, False"],"hl":[2]}},
      f: [["cell","mem","good","used lives in a cell"]], note: "def make_limiter(n): · used = 0 · def allow(): · nonlocal used · used += 1 · return used <= n · return allow", m: ["make_limiter(2)","used lives in a cell","allow() → True, True, False"] },
    { tag: "CONCEPT", n: "What it keeps alive", h: "What does a small lambda cost you?", 
      p: ["A closure keeps its cells, and therefore their objects, alive as long as the function object exists. Capturing a large object (a DataFrame, a model) in a callback that is stored in a long-lived registry keeps that object in memory indefinitely. Capture only what you need, or capture an identifier and look the object up when called. The function object is small, but what hangs on its cells may be a gigabyte.",
          "The classic leak looks harmless: `button.on_click(lambda: self.refresh())`. The button lives as long as the program, the lambda holds `self`, and `self` holds the whole window, which should have been closed long ago. Unregister the callback, or hold the object by a `weakref`. The second price: nested functions and lambdas cannot be **pickled**, and a process pool must pickle what it sends. So functions for `ProcessPoolExecutor` stand at the top level of a module, and configuration travels through `partial`."],
      c: ["warn","A closure keeps alive whatever it captures, and it cannot be pickled."], bad: ["cell"], o: {"mem":{"l":"What it keeps alive","c":["registry.append(lambda: model.predict(x))","the cell holds the model","memory is free only when the lambda is gone"],"hl":[2]}},
      f: [["cell","mem","bad","the cell holds the model"]], note: "registry.append(functools.partial(predict_by_id, model_id))   # holds only a number", m: ["registry.append(lambda: model.predict(x))","the cell holds the model","memory is free only when the lambda is gone"] },
    { tag: "CASE", n: "Ask the compiler", h: "How do you see what the compiler decided?", 
      p: ["If the scope of a name surprises you, do not guess. The code object of the function knows. For the counter: `counter.__code__.co_cellvars` is `('n',)`, the variables that inner functions use; `inc.__code__.co_freevars` is `('n',)` too, the variables `inc` takes from outside; `inc.__code__.co_varnames` is `()`, since it has no locals of its own; and `co_names` has the globals and attributes. `inspect.getclosurevars(f)` puts it all together, with the current values.",
          "In the bytecode you see the same four kinds again: `LOAD_FAST` for locals, `LOAD_DEREF` for cells, `LOAD_GLOBAL` for the module and the built-ins. In newer versions they have variants such as `LOAD_FAST_BORROW`, but the idea is the same. In an interview one sentence of this kind is worth a lot: “the compiler has already classified the name as local, you can see it in `co_varnames`”. It shows that you can look things up instead of trying things out."],
      c: ["key","`co_varnames` = locals, `co_cellvars` = used by inner functions, `co_freevars` = taken from outside."], on: ["l"], o: {"mem":{"l":"Ask the compiler","c":["why is count unbound?","inc.__code__.co_varnames","('count',): local, so the global is ignored"],"hl":[2]}},
      f: [["l","mem","good","inc.__code__.co_varnames"]], note: "counter.__code__.co_cellvars → ('n',)   ·   inc.__code__.co_freevars → ('n',)", m: ["why is count unbound?","inc.__code__.co_varnames","('count',): local, so the global is ignored"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Which scope a name belongs to is decided when the function is compiled, and which value it has is decided when the line runs. These two sentences explain the whole lesson. An assignment anywhere makes the name local, hence UnboundLocalError. An inner function keeps the variable itself, in a cell, hence counters that live on, and hence three lambdas that all return 2. Class bodies are skipped, comprehensions are closed rooms, and `locals()` is only a photograph.",
          "Use closures where one function needs a little memory or configuration, and take a class when it grows. Keep an eye on what a stored callback holds. When in doubt, print `f.__code__.co_freevars` and `f.__closure__`. With this knowledge decorators are easy, for each of them is a function that returns a closure. Before that, the next lesson shows what the standard library offers for functions as values: `partial`, `cache`, `singledispatch` and their relatives in `functools`."],
      c: ["key","The scope is fixed at compile time. The value is read at run time."], on: ["l"], o: {"mem":{"l":"Recap","c":["a name with a strange value","which scope did the compiler choose? what stands there now?","the reason"],"hl":[2]}},
      f: [["l","mem","good","which scope did the compiler choose? what stands there now?"]], note: "Names resolve at compile time; values are read at run time.", m: ["a name with a strange value","which scope did the compiler choose? what stands there now?","the reason"],
      table: [["Rule","Detail"],["LEGB","local → enclosing → global → built-in"],["Locality","any assignment makes a name local (compile time)"],["global/nonlocal","rebind module / enclosing variable"],["Closures","capture cells (variables), read current values"],["Late binding","freeze with default arg or partial"],["Closures vs classes","one behaviour → closure; many → class"],["Class body, comprehension","no scope for its methods · a closed room"]] },
  ],
  code: { title: 'PYTHON', name: "scopes.py", src: `count = 0
def broken():
    try:
        print(count)
        count = 1              # makes count local for the WHOLE function
    except UnboundLocalError as e:
        print("unbound:", e)
broken()
print("the compiler decided:", broken.__code__.co_varnames)

def counter():
    n = 0
    def inc():
        nonlocal n
        n += 1
        return n
    return inc

c1, c2 = counter(), counter()
c1(); c1(); c2()
print("cells:", c1.__closure__[0].cell_contents, c2.__closure__[0].cell_contents)
print(counter.__code__.co_cellvars, c1.__code__.co_freevars, c1.__code__.co_varnames)

def account():
    total = 0
    def deposit(amount):
        nonlocal total
        total += amount
    def balance():
        return total           # the same cell as in deposit
    return deposit, balance
deposit, balance = account()
deposit(50)
deposit(20)
print("one call, one cell:", balance())

late = [lambda: i for i in range(3)]
fixed = [lambda i=i: i for i in range(3)]
print("late:", [f() for f in late], "fixed:", [f() for f in fixed])`, out: `unbound: cannot access local variable 'count' where it is not associated with a value
the compiler decided: ('count', 'e')
cells: 2 1
('n',) ('n',) ()
one call, one cell: 70
late: [2, 2, 2] fixed: [0, 1, 2]
` },
  codes: [{ title: 'PYTHON', name: "special_rooms.py", src: `x = 10
squares = [x * x for x in range(4)]
hits = [y for v in (1, 5, 9) if (y := v * 2) > 5]
print(squares, "x is still", x, "| walrus y:", y)

items, k = [1, 2, 3], 10
lazy = (v * k for v in items)          # items is taken now, k is read later
items, k = [], 100
print("generator:", list(lazy))

class Shop:
    tax = 2
    def wrong(self): return 10 * tax
    def right(self): return 10 * self.tax
try:
    Shop().wrong()
except NameError as e:
    print("method:", e)
print("with self:", Shop().right())

def snapshot():
    value = 1
    locals()["value"] = 99             # changes only a dict
    return value
print("locals():", snapshot())

def make_limiter(limit):
    used = 0
    def allow():
        nonlocal used
        used += 1
        return used <= limit
    return allow
allow = make_limiter(2)
print("limiter:", allow(), allow(), allow())`, out: `[0, 1, 4, 9] x is still 10 | walrus y: 18
generator: [100, 200, 300]
method: name 'tax' is not defined
with self: 20
locals(): 1
limiter: True True False
` }],
  quiz: [["x = 1; def f(): print(x); x = 2. Calling f()…",["Prints 1","Raises UnboundLocalError","Prints 2"],1,"The assignment makes x local everywhere in f."],["What does a closure capture?",["A copy of the value","Nothing","The variable (a cell), read at the call"],2,"Hence late binding."],["[lambda: i for i in range(3)][0]() returns…",["2","0","An error"],0,"All three share one i, which ends at 2."]],
  cheat: ["Lookup: Local → Enclosing → Global (module) → Built-in. Class bodies are skipped.","Any assignment in a function makes the name local in the whole function: UnboundLocalError.","`nonlocal n`: assign to the enclosing function’s n. `global`: to the module’s. Mutating needs neither.","Closure = function + cells. One cell per variable and call; the current value counts.","Loop bug: `lambda: i` → `partial(f, i)`, `lambda i=i: i` or a helper function.","Comprehension variables do not leak; a walrus in them does.","`locals()` in a function is a snapshot (3.13): writing changes nothing.","Look inside: `f.__code__.co_varnames / co_freevars / co_cellvars`, `f.__closure__[0].cell_contents`."],
}),
/* == end scope-closures == */
/* == functools == */
'functools': lesson({
  min: 34,
  learn: ["Treat functions as objects that you store, pass on and label","Fix arguments with `partial`, also with a `Placeholder`","Use `cache` and `lru_cache` and know their four traps","Cache values per object without a memory leak","Replace isinstance chains with `singledispatch`","Choose between `reduce`, the built-ins, `operator` functions and a loop"],
  met: ["Input", "Operation", "Result"],
  boxes: [["fo","Function objects","code","stored, passed, labelled"],["partial","partial","cut","fixed arguments"],["cache","Caches","bolt","remember results"],["disp","singledispatch","route","choose by type"],["ord","Order & folds","scale","total_ordering, reduce"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Functions are objects", h: "What can you do with a function besides calling it?", 
      p: ["A `def` statement creates a **function object** and binds it to a name. Like any object it can be passed as an argument, returned, stored in a dict, and given attributes. It carries metadata: `__name__`, `__qualname__`, `__doc__`, `__module__`, `__defaults__`, `__kwdefaults__`, `__annotations__`, `__code__` (the compiled bytecode) and `__closure__` (the cells). A function that you never call is still a complete object.",
          "A report exporter will lead through this lesson. It has rows with dates, amounts and lists, and it must format them, sort them, look up exchange rates and call back when it is done. For each of these jobs somebody has written a small class hierarchy at some time. We will need none: a dict of functions chooses the format, `partial` fixes arguments, `cache` remembers rates, `singledispatch` formats by type. All of them are in `functools`, the toolbox of the standard library for functions as values."],
      c: ["key","A function is a value: pass it, return it, store it in a dict, attach attributes to it."], on: ["fo"], o: {"mem":{"l":"Functions are objects","c":["handlers[\"csv\"](rows)","look up a function in a dict, then call it","no if/elif chain"],"hl":[2]}},
      f: [["fo","mem","good","look up a function in a dict, then call it"]], note: "handlers = {\"csv\": to_csv, \"json\": to_json};  handlers[fmt](rows)", m: ["handlers[\"csv\"](rows)","look up a function in a dict, then call it","no if/elif chain"] },
    { tag: "CONCEPT", n: "partial", h: "How do you call a function with half of its arguments today?", 
      p: ["`partial(func, *args, **kwargs)` returns a callable that calls `func` with those arguments filled in plus whatever you pass later: `int_from_binary = partial(int, base=2); int_from_binary(\"1010\") == 10`. It is clearer than a lambda for this purpose, it exposes `.func`, `.args` and `.keywords` for introspection, and unlike lambdas it can be pickled (if the function can). Nothing is called before you call the partial.",
          "Typical uses: callbacks that need extra context (`button.on_click(partial(delete, item_id))`), adapting a function to an API that passes fewer arguments, and fixing the late-binding problem in loops. `partialmethod` does the same for methods defined in a class body. The stored arguments are fixed at once, so a later change of the loop variable no longer matters."],
      c: ["key","Prefer `partial` to a lambda when you only fix arguments: it can be inspected and pickled."], on: ["partial"], o: {"mem":{"l":"partial","c":["partial(int, base=2)","stores int and base=2","to_int(\"1010\") → 10"],"hl":[2]}},
      f: [["partial","mem","good","stores int and base=2"]], note: "to_int = partial(int, base=2); to_int(\"1010\") → 10   ·   partial(delete, item_id)", m: ["partial(int, base=2)","stores int and base=2","to_int(\"1010\") → 10"] },
    { tag: "VERSION", n: "Placeholder", h: "How do you fix the second argument, but not the first?", v: "Python 3.14", 
      p: ["Positional arguments of `partial` were always filled from the left. To fix a later one you needed a keyword, and many functions written in C take none: `str.replace` accepts its texts only by position. Since Python 3.14 `functools.Placeholder` marks a gap: `dashes = partial(str.replace, Placeholder, \" \", \"-\")`, and `dashes(\"a b c\")` gives `a-b-c`. The gaps are filled first, from left to right; a placeholder at the very end is an error, since it would mean nothing.",
          "A second change of 3.14 concerns classes. If you write `double = partial(scale, k=2)` in a class body, the partial now behaves like a method and receives `self`. Before, it did not, and the call failed; Python 3.13 had already given a FutureWarning. Code that must run on older versions uses `partialmethod`, which has always done it, and whoever wants the old behaviour wraps the partial in `staticmethod`. On versions before 3.14 a small lambda replaces the placeholder."],
      c: ["key","`Placeholder` leaves a gap for a positional argument. In a class, `partialmethod` is clear in every version."], on: ["partial"], o: {"mem":{"l":"Placeholder","c":["partial(str.replace, _, \" \", \"-\")","the gap waits for the text","dashes(\"a b c\") → a-b-c"],"hl":[2]}},
      f: [["partial","mem","good","the gap waits for the text"]], note: "from functools import Placeholder as _ ;  dashes = partial(str.replace, _, \" \", \"-\")", m: ["partial(str.replace, _, \" \", \"-\")","the gap waits for the text","dashes(\"a b c\") → a-b-c"] },
    { tag: "THEORY", n: "lru_cache", h: "How does a function remember its results?", 
      p: ["`@lru_cache(maxsize=128)` wraps a function with a dictionary from **arguments** to **results**. The key is built from the positional and keyword arguments, so every argument must be **hashable** (a list argument raises TypeError). When the cache is full, the **least recently used** entry is evicted. `@cache` (3.9+) is `lru_cache(maxsize=None)`: unbounded and slightly faster. With `maxsize=None` nothing is ever thrown out.",
          "The wrapper adds `cache_info()` (hits, misses, size) and `cache_clear()`. Classic use: turning exponential recursion into linear time (`fib(100)` instantly), and caching expensive pure computations such as parsing configuration or loading a tokenizer once. Look at the recursion: without a cache `fib(40)` makes more than 300 million calls, with it 41. Nothing in the formula has changed."],
      c: ["key","The cache is a dict: arguments → result. `cache` grows for ever, `lru_cache(maxsize=…)` throws out the least recently used."], on: ["cache"], o: {"mem":{"l":"lru_cache","c":["fib(100)","each n is calculated once, then looked up","101 entries instead of an endless recursion"],"hl":[2]}},
      f: [["cache","mem","good","each n is calculated once, then looked up"]], note: "@cache · def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)    # fib(100) is instant", m: ["fib(100)","each n is calculated once, then looked up","101 entries instead of an endless recursion"] },
    { tag: "PROBLEM", n: "Cache traps", h: "When does a cache return something wrong?", 
      p: ["**Changeable results**: every caller gets the same object. If one of them appends to the returned list, all later callers receive the longer list. Return a tuple, or a copy. **Functions that are not pure**: if a function reads a file, the clock or a database, the cache keeps the first answer, and there is no expiry time. **Key**: `f(1, 2)` and `f(1, b=2)` are two entries, though they mean the same, and a list as an argument is a TypeError, since keys must be hashable.",
          "**Threads**: the cache itself stays intact, but two threads that miss the same key at the same moment both calculate it. If that is expensive or has an effect, you need a lock of your own. And check whether it is worth it at all: `cache_info()` shows hits and misses, and a cache with hardly any hits costs memory and gives nothing. Before you say “I just put `lru_cache` on it”, go through these four points."],
      c: ["warn","Cache only pure functions with hashable arguments, and return nothing that a caller can change."], bad: ["cache"], o: {"mem":{"l":"Cache traps","c":["tags = load(7); tags.append(\"x\")","the cached list itself was changed","load(7) is wrong for everybody"],"hl":[2]}},
      f: [["cache","mem","bad","the cached list itself was changed"]], note: "load(7) is load(7)   → True: one object for all callers", m: ["tags = load(7); tags.append(\"x\")","the cached list itself was changed","load(7) is wrong for everybody"] },
    { tag: "SOLUTION", n: "Caching in objects", h: "Where do you keep a result that belongs to one object?", 
      p: ["`@lru_cache` on a method looks natural and has a hidden price. The cache belongs to the **class**, and `self` is part of each key. So it holds every object it has ever seen: with `cache` for ever, otherwise until the entry is thrown out. In a service that makes an object per request the memory grows from hour to hour. In addition, all objects share the `maxsize`, and a class with `__eq__` but without `__hash__` cannot be used at all.",
          "Three ways out. For one value without arguments take `@cached_property`: the result lies in the `__dict__` of the object and dies with it. For a method with arguments make the cache per object, in `__init__`: `self.rate = cache(self._rate)`. Or cache a function of the module which receives only an ID, and not `self`. The second way forms a cycle (object → cache → bound method → object), so the garbage collector cleans it up a little later."],
      c: ["key","One value per object → `cached_property`. With arguments → a cache made in `__init__`, or a module function with an ID."], on: ["cache"], o: {"mem":{"l":"Caching in objects","c":["del service","with lru_cache on the method: still held by the cache","with cached_property: really gone"],"hl":[2]}},
      f: [["cache","mem","good","with lru_cache on the method: still held by the cache"]], note: "def __init__(self): · self.rate = cache(self._rate)      # lives and dies with the object", m: ["del service","with lru_cache on the method: still held by the cache","with cached_property: really gone"] },
    { tag: "CONCEPT", n: "singledispatch", h: "How does a function choose its version by type?", 
      p: ["`@singledispatch` turns a function into a **generic function** that chooses an implementation by the type of its **first argument**. Register implementations with `@fn.register` and a type annotation: `@to_json.register def _(value: datetime): return value.isoformat()`. Dispatch follows the MRO, so a registration for a base class also handles subclasses. Since 3.11 the annotation may also be a union: `int | float`.",
          "It replaces long `if isinstance(x, A): … elif isinstance(x, B): …` chains with an **open** extension point: other modules can register new types without editing the original function (the Open/Closed principle from module “OOP Foundations”). `singledispatchmethod` does the same for methods (dispatching on the first argument after self). To see which version would be taken, ask `render.dispatch(bool)`."],
      c: ["key","One function, several versions, chosen by the type of the FIRST argument. New types are added from outside."], on: ["disp"], o: {"mem":{"l":"singledispatch","c":["render(date(2025, 6, 1))","the type date has a version of its own","01 Jun 2025"],"hl":[2]}},
      f: [["disp","mem","good","the type date has a version of its own"]], note: "@singledispatch · def render(x): return str(x) · @render.register · def _(x: list): return \", \".join(map(render, x))", m: ["render(date(2025, 6, 1))","the type date has a version of its own","01 Jun 2025"] },
    { tag: "CONCEPT", n: "total_ordering", h: "Do you have to write all six comparisons?", 
      p: ["`@total_ordering` fills in the missing rich comparisons: define `__eq__` and one of `__lt__`, `__le__`, `__gt__`, `__ge__`, and it derives the other three. It is convenient but slightly slower than writing them; `@dataclass(order=True)` is often the better option for simple field ordering. It works for version numbers, priorities, sizes: wherever one rule decides the whole order.",
          "Two details matter more than the decorator itself. Return `NotImplemented` (not False, and no exception) if the other object has a foreign type; then Python tries the other side and finally raises a clean TypeError. And `__lt__` must fit `__eq__`: two objects that are neither smaller nor larger should also be equal, otherwise sorted lists look random. If you only want to sort, you need none of this: `sorted(versions, key=lambda v: v.parts)` is shorter, and it says what it does."],
      c: ["key","`__eq__` + `__lt__` + `@total_ordering` gives all six. Often a `key=` or `@dataclass(order=True)` is enough."], on: ["ord"], o: {"mem":{"l":"total_ordering","c":["Version(\"1.10\") > Version(\"1.9\")","compares (1, 10) with (1, 9)","True, as text it would be False"],"hl":[2]}},
      f: [["ord","mem","good","compares (1, 10) with (1, 9)"]], note: "@total_ordering · class Version: def __eq__(...); def __lt__(...)   # gets <=, >, >= for free", m: ["Version(\"1.10\") > Version(\"1.9\")","compares (1, 10) with (1, 9)","True, as text it would be False"] },
    { tag: "TRADE-OFF", n: "reduce", h: "When is a fold clearer than a loop?", 
      p: ["`reduce(f, [a, b, c], start)` calculates `f(f(f(start, a), b), c)`: it folds a list into one value. Since 3.14 you may write the start as a keyword, `initial=`. Always give it: without a start value an empty list raises a TypeError. Most folds have a name already, and the name is easier to read: `sum`, `math.prod`, `min`, `max`, `any`, `all`, `\"\".join`, `collections.Counter`. They are also faster, because their loop runs in C.",
          "What remains for `reduce` are folds without a name: putting functions in a row, walking along a path in nested dicts (`reduce(getitem, [\"user\", \"address\"], data)`), or combining sets with `or_`. If the function in it needs more than one line, write a loop: everybody can read it, and a debugger can stop in it. Beware of adding lists with `reduce(add, lists)`: each step copies everything so far, so the work grows with the square. `itertools.chain` does it in one pass."],
      c: ["key","First look for the built-in with a name. `reduce` is for folds that have none, and always with a start value."], on: ["ord"], o: {"mem":{"l":"reduce","c":["reduce(mul, [2, 3, 4], 1)","1·2 → 2·3 → 6·4","24, as math.prod would say"],"hl":[2]}},
      f: [["ord","mem","good","1·2 → 2·3 → 6·4"]], note: "reduce(getitem, [\"user\", \"address\", \"city\"], data)   # data[\"user\"][\"address\"][\"city\"]", m: ["reduce(mul, [2, 3, 4], 1)","1·2 → 2·3 → 6·4","24, as math.prod would say"] },
    { tag: "SOLUTION", n: "operator", h: "What replaces lambda r: r[\"price\"]?", 
      p: ["Instead of `key=lambda r: r[\"price\"]` write `key=itemgetter(\"price\")`; for multiple fields `itemgetter(\"category\", \"price\")` returns a tuple, giving multi-key sorting. `attrgetter(\"customer.name\")` follows dotted attributes; `methodcaller(\"strip\")` calls a method. These are faster than equivalent lambdas (implemented in C) and their intent is obvious. A missing key raises KeyError, just as the brackets in the lambda would do it.",
          "`operator.add`, `operator.mul` and friends turn operators into functions for `reduce`, `map` and dispatch tables: `OPS = {\"+\": operator.add, \"-\": operator.sub}` then `OPS[symbol](a, b)`, a tiny interpreter with no if/elif. The names are easy to remember: one for brackets, one for the dot, one for a call, and the rest are the usual signs of arithmetic."],
      c: ["key","`itemgetter` for [..], `attrgetter` for the dot, `methodcaller` for a call. Several fields give a tuple."], on: ["fo"], o: {"mem":{"l":"operator","c":["itemgetter(\"cat\", \"price\")","(\"a\", 2) < (\"a\", 9) < (\"b\", 3)","sorted by two fields"],"hl":[2]}},
      f: [["fo","mem","good","(\"a\", 2) < (\"a\", 9) < (\"b\", 3)"]], note: "sorted(rows, key=itemgetter(\"category\", \"price\"))   ·   OPS = {\"+\": operator.add}", m: ["itemgetter(\"cat\", \"price\")","(\"a\", 2) < (\"a\", 9) < (\"b\", 3)","sorted by two fields"] },
    { tag: "THEORY", n: "Composition", h: "How do small functions become a pipeline?", 
      p: ["A **higher-order function** takes functions or returns them: `sorted(key=…)`, `map`, `partial`, every decorator. From this grows composition: `clean = pipeline(str.strip, str.lower, drop_accents)` makes one function out of three, and each of them can be tested alone. The implementation is a fold: start with the value and let each function work on the result of the one before. Write the steps in the order in which they run; the mathematical order from right to left is hard to read in code.",
          "Python is not a functional language: there is no tail-call optimisation, a lambda has only one expression, and a long chain gives a traceback in which every frame is called `run`. So keep pipelines short, and give steps real names. But the idea goes far: many design patterns shrink to “hand over a function”. Strategy is a function in a dict, Command is a `partial`, Observer is a list of callbacks. Take a class when a step has state or several methods."],
      c: ["key","Small pure functions, one after the other. Many patterns are in Python simply a function as an argument."], on: ["fo"], o: {"mem":{"l":"Composition","c":["\" ADA \"","strip → lower","\"ada\""],"hl":[2]}},
      f: [["fo","mem","good","strip → lower"]], note: "clean = pipeline(str.strip, str.lower)   ·   strategy = PRICING[plan]; strategy(order)", m: ["\" ADA \"","strip → lower","\"ada\""] },
    { tag: "CASE", n: "Exporter", h: "What does the whole exporter look like?", 
      p: ["Putting it together: a report exporter that formats values by type (`singledispatch`), sorts rows by several fields (`itemgetter`), caches an expensive lookup of currency rates per day (`lru_cache` on a module-level function keyed by date, not on a method), and wires callbacks with `partial`. Each of these tools does one small thing, and each of them was written and tested by somebody else long ago.",
          "Look at what is missing: no base class `Formatter`, no registry class, no cache class, no event system. A new type needs one registered function, from any module. A new format needs one entry in a dict. The rate function is keyed by day and currency, two hashable values, and its result is a number nobody can change, so the cache is safe; yesterday’s rate no longer changes either. Ask exactly these questions for each tool, then the combination is easy to defend in a code review."],
      c: ["key","Look into `functools` and `operator` before you build a framework of your own."], on: ["disp"], o: {"mem":{"l":"Exporter","c":["one row","rate from the cache, format by type, sorted by two fields","a line of the report"],"hl":[2]}},
      f: [["disp","mem","good","rate from the cache, format by type, sorted by two fields"]], note: "render = singledispatch(...) · sorted(key=itemgetter(...)) · @cache rate(day, currency) · partial(done, id)", m: ["one row","rate from the cache, format by type, sorted by two fields","a line of the report"] },
    { tag: "RECAP", n: "Recap", h: "Which tool for which job?", 
      p: ["Each tool answers one question. Do I know some arguments already? `partial`. Will the same pure question be asked again? `cache`. Does the behaviour depend on the type of the first argument? `singledispatch`. Do I need an order? First a `key=`, then `total_ordering`. Do I fold a list into one value? First a built-in with a name, then `reduce`. Do I only take a field? `itemgetter`. All of them are small, and they can be combined, because each of them takes a function and returns a function.",
          "Be most careful with the cache, as it is the only one here that keeps state: it lives as long as the program, holds arguments and results, and never notices that the world has changed. You have now met three decorators in use, `@cache`, `@singledispatch` and `@total_ordering`, without asking how the `@` works. The module “Decorators Inside Out” opens the box: you will write a counter, a timer, a retry and a cache yourself."],
      c: ["key","Ask for the question first, then take the tool."], on: ["fo"], o: {"mem":{"l":"Recap","c":["fixed arguments? asked again? depends on the type?","partial · cache · singledispatch","a few lines instead of a framework"],"hl":[2]}},
      f: [["fo","mem","good","partial · cache · singledispatch"]], note: "Functions are values; functools is their toolbox.", m: ["fixed arguments? asked again? depends on the type?","partial · cache · singledispatch","a few lines instead of a framework"],
      table: [["Tool","Use for"],["partial","pre-filled arguments, callbacks"],["lru_cache / cache","pure functions with hashable args"],["cached_property","per-instance lazy values (not lru_cache on methods)"],["singledispatch","extensible type-based dispatch"],["total_ordering","derive comparisons"],["operator.*getter","fast, clear keys"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `from functools import partial, cache, singledispatch, total_ordering, reduce
from operator import itemgetter, mul
from datetime import date

to_int = partial(int, base=2)
print(to_int("1010"), to_int.func, to_int.keywords)

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(100), fib.cache_info())

@singledispatch
def render(x):
    return str(x)
@render.register
def _(x: list):
    return "[" + ", ".join(render(i) for i in x) + "]"
@render.register
def _(x: date):
    return x.strftime("%d %b %Y")
@render.register
def _(x: int | float):                 # a union: since 3.11
    return f"{x:,}"
print(render([12500, date(2025, 6, 1), [2, "x"]]))

@total_ordering
class Version:
    def __init__(self, s): self.parts = tuple(map(int, s.split(".")))
    def __eq__(self, o): return self.parts == o.parts if isinstance(o, Version) else NotImplemented
    def __lt__(self, o): return self.parts < o.parts if isinstance(o, Version) else NotImplemented
print(Version("1.10.0") > Version("1.9.3"), "as text:", "1.10.0" > "1.9.3")

rows = [{"cat": "b", "price": 3}, {"cat": "a", "price": 9}, {"cat": "a", "price": 2}]
print([(r["cat"], r["price"]) for r in sorted(rows, key=itemgetter("cat", "price"))])
print(reduce(mul, [1, 2, 3, 4], 1))`, out: `10 <class 'int'> {'base': 2}
354224848179261915075 CacheInfo(hits=98, misses=101, maxsize=None, currsize=101)
[12,500, 01 Jun 2025, [2, x]]
True as text: False
[('a', 2), ('a', 9), ('b', 3)]
24
` },
  codes: [{ title: 'PYTHON', name: "cache_traps.py", src: `import gc, weakref
from functools import cache, cached_property, partial

@cache
def tags(user_id):
    return ["new"]
tags(7).append("vip")                  # changes the cached list itself
print("trap 1, shared result:", tags(7))

@cache
def add(a, b=0):
    return a + b
add(1, 2); add(1, b=2); add(1, 2)
print("trap 2, keys:", add.cache_info())

class Leaky:
    @cache
    def rate(self, day): return day * 2
class PerObject:
    def __init__(self): self.rate = cache(self._rate)
    def _rate(self, day): return day * 2
for cls in (Leaky, PerObject):
    service = cls()
    service.rate(1)
    watch = weakref.ref(service)
    del service
    gc.collect()
    print(cls.__name__, "still in memory:", watch() is not None)

class Report:
    @cached_property
    def total(self):
        print("calculating ...")
        return 42
r = Report()
print(r.total, r.total, "total" in vars(r))

try:
    from functools import Placeholder as _
    dashes = partial(str.replace, _, " ", "-")
except ImportError:                    # before Python 3.14
    dashes = lambda text: text.replace(" ", "-")
print(dashes("a b c"))`, out: `trap 1, shared result: ['new', 'vip']
trap 2, keys: CacheInfo(hits=1, misses=2, maxsize=None, currsize=2)
Leaky still in memory: True
PerObject still in memory: False
calculating ...
42 42 True
a-b-c
` }],
  quiz: [["@lru_cache on an instance method causes…",["Faster methods only","Instances kept alive by the cache","A syntax error"],1,"self is part of the key."],["singledispatch chooses the implementation by…",["The return type","The type of the first argument","All argument types"],1,"Single dispatch = first argument."],["A cached function returns a list and a caller appends to it. The next call returns…",["The changed list","The original list","An error"],0,"All callers get the same object."]],
  cheat: ["`partial(f, a, key=v)`: fixes arguments now; `.func`, `.args`, `.keywords`; can be pickled.","`Placeholder` (3.14): a gap for a positional argument. In classes: `partialmethod`.","`@cache` unbounded, `@lru_cache(maxsize=n)` bounded; `cache_info()`, `cache_clear()`.","Cache traps: changeable results, impure functions, different keys for the same call, `self` in the key.","Per object: `@cached_property`, or `self.f = cache(self._f)` in `__init__`.","`@singledispatch` + `@f.register`: by the type of the first argument, along the MRO.","`@total_ordering`: `__eq__` + one comparison; return NotImplemented for foreign types.","Folds: `sum`, `prod`, `any`, `max` first; then `reduce(f, xs, start)`. Fields: `itemgetter`, `attrgetter`."],
}),
/* == end functools == */
};
