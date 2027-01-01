export default {
/* == parameters == */
'parameters': [
  ["m", "In `def f(a, b, /, c, *, d)`, which parameters are positional-only?", ["a, b","c","d","a, b, c"], 0, "Everything before / is positional-only."],
  ["m", "In `def f(a, b, /, c, *, d)`, which must be passed by keyword?", ["a","c","d","b"], 2, "Everything after * (or *args) is keyword-only."],
  ["m", "When are default argument values evaluated?", ["On every call","Lazily on first use","At import of the caller","Once, when the def statement executes"], 3, "Defaults are stored in __defaults__ / __kwdefaults__."],
  ["m", "What type is `args` in `def f(*args)`?", ["list","generator","dict","tuple"], 3, "Extra positional arguments are collected into a tuple."],
  ["m", "What happens to the caller’s dict `d` when `f(**d)` is called and f changes its `kwargs`?", ["d is changed as well","d is emptied by the call","Nothing: kwargs is always a new dict","It raises RuntimeError"], 2, "The call spreads d into single keywords, and the function collects them in a dict of its own."],
  ["m", "Why use positional-only parameters?", ["Speed","They are required for C functions only","Type checking","Freedom to rename parameters without breaking callers, and allowing names in **kwargs"], 3, "Names are not part of the API; e.g. dict(**kwargs) style signatures."],
  ["m", "What does `f(*[1, 2], **{\"c\": 3})` do?", ["Passes a list and a dict","Error","Unpacks to f(1, 2, c=3)","Passes 2 arguments"], 2, "Unpacking at the call site."],
  ["m", "Which signature correctly avoids the mutable default bug?", ["def f(x=[])","def f(x=list)","def f(x=())","def f(x=None): x = [] if x is None else x"], 3, "None sentinel; build a fresh list per call. (A tuple default is also safe if you do not mutate it.)"],
  ["m", "When is `None` an inappropriate sentinel?", ["Never","When the parameter is a list","When None is itself a meaningful value callers may pass","For keyword-only parameters"], 2, "Then use a private sentinel: _MISSING = object()."],
  ["m", "What error does `def f(a=1, b):` produce?", ["None","TypeError at call","NameError","SyntaxError: parameter without a default follows parameter with a default"], 3, "Positional parameters with defaults must come last (keyword-only params are exempt)."],
  ["m", "Is `def f(*, a=1, b):` valid?", ["No","Only in 3.12","Yes: keyword-only parameters can be required after defaulted ones","Only with /"], 2, "Keyword-only parameters have no ordering restriction."],
  ["m", "What does `f(1, a=2)` raise for `def f(a)`?", ["Nothing","SyntaxError","ValueError","TypeError: got multiple values for argument a"], 3, "a is bound positionally and by keyword."],
  ["m", "`def connect(host, **options)` is called with `timout=30` (a typing mistake). What happens?", ["TypeError: unexpected keyword argument","Python corrects the name to timeout","No error: the wrong name lands in options and the default timeout stays","SyntaxError at compile time"], 2, "Only a parameter that is written out lets Python find the mistake. Otherwise check the names yourself."],
  ["m", "Where are keyword-only defaults stored?", ["__defaults__","__annotations__","__dict__","__kwdefaults__"], 3, "__defaults__ holds positional defaults only."],
  ["m", "Which call is valid for `def f(a, /, b)`?", ["f(1, b=2)","f(a=1, b=2)","f(b=2, 1)","f()"], 0, "a cannot be given by keyword; positional args cannot follow keywords."],
  ["m", "What is the benefit of keyword-only boolean flags (`def save(obj, *, overwrite=False)`)?", ["Speed","Type safety at runtime","Call sites become self-documenting: save(x, overwrite=True) instead of save(x, True)","Less memory"], 2, "Avoids mystery booleans."],
  ["m", "What does `inspect.signature(f).bind(*args, **kwargs)` do?", ["Calls f","Returns defaults","Compiles f","Maps arguments to parameters with real binding rules, raising TypeError if invalid"], 3, "Useful in decorators and validation."],
  ["m", "Can `**kwargs` receive a key that matches a positional-only parameter name?", ["No, never","Yes: def f(a, /, **kw): f(1, a=2) gives kw == {\"a\": 2}","Only for strings","SyntaxError"], 1, "That is one reason positional-only exists."],
  ["m", "What does `**options: Unpack[Options]` with a TypedDict give you (PEP 692, Python 3.12)?", ["A check of names and types at run time","Faster calls","A type checker that knows the allowed keywords and their types","Default values for missing options"], 2, "It is an annotation: mypy and Pyright use it, the running program does not."],
  ["m", "Default values like `def f(when=datetime.now())` …", ["give the current time on each call","freeze the time at definition","are invalid","are lazy"], 1, "Evaluated once; use None and compute inside."],
  ["o", `def f(x, acc=[]):
    acc.append(x)
    return acc
print(f(1), f(2), f(3, []))`, ["[1] [2] [3]","[1, 2] [1, 2] [3]","[1] [1, 2] [3]","[1, 2, 3] [1, 2, 3] [3]"], 1, "f(1) and f(2) return the same shared list (printed after both calls)."],
  ["o", `def f(a, b=2, *args, c, d=4, **kw):
    return a, b, args, c, d, kw
print(f(1, 9, 8, 7, c=3, e=5))`, ["(1, 9, (8, 7), 3, 4, {'e': 5})","(1, 2, (9, 8, 7), 3, 4, {'e': 5})","(1, 9, [8, 7], 3, 4, {'e': 5})","TypeError"], 0, "Positional fill a, b, then the rest go to args."],
  ["o", `def f(a, /, **kw):
    return a, kw
print(f(1, a=2))`, ["(1, {'a': 2})","TypeError","(2, {})","(1, {})"], 0, "a is positional-only, so the keyword a goes to **kw."],
  ["o", `def f(*, x):
    return x
try:
    f(1)
except TypeError:
    print("TypeError", end=" ")
print(f(x=1))`, ["1 1","TypeError 1","TypeError","1"], 1, "x is keyword-only, so the call by position is refused."],
  ["o", `def f(a, b):
    return a - b
args = {"b": 1, "a": 10}
print(f(**args), f(*args.values()))`, ["9 -9","9 9","-9 9","9 TypeError"], 0, "** binds by name (a=10, b=1); *values() passes 1, 10 positionally in insertion order."],
  ["o", `def f(x=[]):
    x.append(1)
    return len(x)
f(); f()
print(f.__defaults__)`, ["([],)","([1, 1],)","([1],)","None"], 1, "The default list lives in __defaults__ and accumulates."],
  ["o", `def f(a, *args, **kwargs):
    print(a, args, kwargs)
f(*range(3), **dict(z=1))`, ["0 (1, 2) {'z': 1}","(0, 1, 2) () {'z': 1}","0 [1, 2] {'z': 1}","TypeError"], 0, "Unpacking range then dict."],
  ["o", `_MISSING = object()
def get(d, k, default=_MISSING):
    if k in d:
        return d[k]
    if default is _MISSING:
        return "raise"
    return default
print(get({}, "x"), get({}, "x", None))`, ["raise raise","raise None","None None","None raise"], 1, "A sentinel distinguishes “not given” from None."],
  ["o", `def f(a, b=1, *, c=2):
    pass
print(f.__defaults__, f.__kwdefaults__)`, ["(1,) {'c': 2}","(1, 2) None","{'b': 1, 'c': 2} None","(1,) (2,)"], 0, "Positional defaults vs keyword-only defaults."],
  ["o", `def f(**kw):
    return list(kw)
print(f(z=1, a=2, m=3))`, ["['a', 'm', 'z']","['z', 'a', 'm']","['m', 'a', 'z']","{'z', 'a', 'm'}"], 1, "kwargs preserve call order."],
  ["o", `def total(*nums, start=0):
    return start + sum(nums)
print(total(1, 2, 3), total(start=10), total(1, start=5))`, ["6 10 6","6 0 6","16 10 6","6 10 5"], 0, "start is keyword-only after *nums."],
  ["o", `def add(item, items=None):
    items = items or []
    items.append(item)
    return items
mine = []
result = add("a", mine)
print(mine, result)`, ["['a'] ['a']","[] ['a']","[] []","['a'] []"], 1, "An empty list is false, so `or` replaces the caller’s list by a new one. Ask with `is None`."],
  ["t", "List all parameter kinds in Python’s order and explain what each is for.", "Order: positional-only (before `/`), positional-or-keyword, `*args` (extra positionals as a tuple) or a bare `*`, keyword-only, `**kwargs` (extra keywords as a dict). Positional-only keeps parameter names out of the public API (rename freely; allows the same names in **kwargs; matches C builtins like len). Positional-or-keyword is the flexible default. *args supports variadic calls. Keyword-only forces explicit, self-documenting call sites for options and flags. **kwargs accepts arbitrary options, useful for forwarding in wrappers and for extensible APIs."],
  ["t", "Explain the mutable default argument bug, why it happens, and two fixes.", "Default values are evaluated once when `def` runs and stored on the function (`__defaults__`). A mutable default such as `[]` or `{}` is therefore shared by every call that does not pass the argument, so mutations accumulate across calls. Fixes: (1) use `None` and create a fresh object inside (`if items is None: items = []`); (2) use an immutable default (a tuple) when you only read it; (3) a private sentinel object when None is meaningful. Linters (ruff B006) flag the pattern."],
  ["t", "When would you design an API with keyword-only arguments?", "For optional settings and flags whose meaning is unclear positionally (`connect(host, *, timeout=5, retries=3, verify=True)`), for parameters likely to grow over time (adding new keyword-only options never breaks existing positional calls), and to prevent argument-order mistakes for parameters of the same type. It also lets you reorder or add parameters later. The cost is slightly more typing at call sites, which is usually a readability win."],
  ["t", "How does argument binding work when a call has both positional and keyword arguments?", "Python fills parameters left to right from positional arguments; extra positionals go to *args or raise TypeError. Then each keyword argument binds to the parameter with that name (positional-only names excluded), going to **kwargs if no such parameter exists, or raising TypeError if there is no **kwargs. A parameter bound twice raises “multiple values”. Remaining parameters take defaults; missing required ones raise TypeError. `inspect.signature(f).bind(...)` reproduces exactly this algorithm without calling the function."],
  ["t", "What is the difference between *args/**kwargs in a definition and * / ** at a call site?", "In a definition they collect: extra positional arguments into a tuple, extra keyword arguments into a dict. At a call site they unpack: `f(*seq)` spreads an iterable into positional arguments and `f(**mapping)` spreads a mapping into keyword arguments (keys must be strings). Together they enable perfect forwarding in wrappers: `def wrapper(*args, **kwargs): return fn(*args, **kwargs)`. Since 3.5 multiple unpackings are allowed in one call: `f(*a, *b, **c, **d)`."],
  ["t", "Why might a library author use a sentinel object instead of None for a default?", "When None is a legitimate value the caller may want to pass (e.g. “set this field to null”, or `dict.get(k, default)` where the default could be None), you need a way to detect “argument not provided at all”. A unique `_MISSING = object()` (or an Enum member for better typing and repr) can never be passed accidentally. Compare with `is`, give it a clear repr for docs, and in typed code use a single-member Enum so the type checker can narrow `param is MISSING`."],
  ["t", "How do default values interact with closures and late binding in loops?", "Because defaults are evaluated at definition time, `lambda i=i: i` captures the current loop value, while a bare `lambda: i` looks up i when called (late binding). This makes default parameters a classic tool to freeze values in callbacks created in loops. The trade-off: it exposes an extra parameter that callers could override accidentally. `functools.partial(fn, i)` is a cleaner alternative when the callback should not accept that argument."],
  ["t", "How would you evolve a function signature without breaking callers?", "Add new parameters as keyword-only with defaults; never insert new positional parameters before existing ones. To rename a parameter, accept the old name temporarily via **kwargs (or a decorator) with a DeprecationWarning, or make it positional-only if names should never have been public. To remove a parameter, deprecate first. Keep return types compatible. Tests that call with keywords and positionally catch accidental breaks; type checkers catch call sites inside your codebase."],
  ["t", "What are the performance and readability trade-offs of **kwargs-heavy APIs?", "**kwargs makes APIs flexible and forwarding easy, but hides the real parameters: IDEs cannot complete them, typos are silently accepted unless you validate keys, type checkers cannot check values (unless you use `Unpack[TypedDict]`, PEP 692), and documentation must list options separately. Prefer explicit keyword-only parameters for known options, and reserve **kwargs for genuine forwarding (wrappers, subclass constructors) or open-ended metadata. Always reject unknown keys in validation-sensitive APIs."],
  ["t", "Explain what `def f(a, b, /)` means for a function like `len` or `math.pow`, and why builtins work this way.", "Parameters before `/` can only be passed positionally, so `len(obj=x)` is invalid. Many builtins implemented in C historically had no parameter names visible to Python, and PEP 570 (3.8) made the same semantics expressible in Python. Benefits: names are not part of the contract (can change), calls are marginally faster, and it avoids collisions with **kwargs (e.g. `dict.update(self, other=(), /, **kwargs)` must accept a keyword called other)."],
  ["c", "Fix the defaults", "Rewrite `log_event(name, tags=[], when=time.time())` so each call gets fresh tags and the current time; `tags` and `when` become keyword-only. Return `(name, tags, when)`.", `import time

def log_event(name, tags=[], when=time.time()):
    tags.append(name)
    return name, tags, when`, `import time, inspect
a = log_event("a")
time.sleep(0.01)
b = log_event("b")
assert a[1] == ["a"] and b[1] == ["b"], (a, b)
assert b[2] > a[2]
mine = []
assert log_event("c", tags=mine)[1] is mine and mine == ["c"]
assert inspect.signature(log_event).parameters["tags"].kind.name == "KEYWORD_ONLY"`, `import time

def log_event(name, *, tags=None, when=None):
    if tags is None:
        tags = []
    if when is None:
        when = time.time()
    tags.append(name)
    return name, tags, when`],
  ["c", "A flexible API with strict options", "Write `connect(host, port=5432, /, *, timeout=5.0, retries=3, **options)` that returns a dict of all settings, but raises `TypeError(\"unknown option: X\")` for any key in options not in `{\"ssl\", \"user\"}`. `host` and `port` must be positional-only.", `def connect(host, port=5432, timeout=5.0, retries=3, **options):
    return dict(host=host, port=port, timeout=timeout, retries=retries, **options)`, `assert connect("db") == {"host": "db", "port": 5432, "timeout": 5.0, "retries": 3}
assert connect("db", 1, timeout=1, ssl=True)["ssl"] is True
for bad in [lambda: connect(host="db"), lambda: connect("db", 1, 2), lambda: connect("db", sll=True)]:
    try:
        bad(); raise AssertionError("should raise TypeError")
    except TypeError as e:
        pass
try:
    connect("db", colour=1)
except TypeError as e:
    assert "colour" in str(e)`, `def connect(host, port=5432, /, *, timeout=5.0, retries=3, **options):
    allowed = {"ssl", "user"}
    for key in options:
        if key not in allowed:
            raise TypeError("unknown option: " + key)
    return dict(host=host, port=port, timeout=timeout, retries=retries, **options)`],
  ["c", "Bind and describe a call", "Write `describe_call(fn, *args, **kwargs)` returning a dict of parameter name → value after applying defaults (do not call fn). Invalid calls must raise TypeError exactly as a real call would.", `def describe_call(fn, *args, **kwargs):
    return dict(zip(fn.__code__.co_varnames, args))`, `def transfer(src, dst, /, amount, *, currency="INR", **meta): pass
assert describe_call(transfer, "a", "b", 5) == {"src": "a", "dst": "b", "amount": 5, "currency": "INR", "meta": {}}
assert describe_call(transfer, "a", "b", amount=1, note="x")["meta"] == {"note": "x"}
try:
    describe_call(transfer, "a", dst="b", amount=1)
    raise AssertionError("dst is positional-only")
except TypeError:
    pass`, `import inspect

def describe_call(fn, *args, **kwargs):
    bound = inspect.signature(fn).bind(*args, **kwargs)
    bound.apply_defaults()
    return dict(bound.arguments)`],
],
/* == end parameters == */
/* == scope-closures == */
'scope-closures': [
  ["m", "What does LEGB stand for?", ["Local, Enclosing, Global, Built-in","Local, External, Global, Base","Lambda, Enclosing, Global, Built-in","Local, Enclosing, Generic, Built-in"], 0, "The lookup order for names in functions."],
  ["m", "When does Python decide that a name is local to a function?", ["At runtime when assigned","When declared with var","Never","At compile time: any assignment in the body makes it local everywhere in that function"], 3, "Hence UnboundLocalError."],
  ["m", "What does `nonlocal x` do?", ["Makes x global","Creates a new local","Binds assignments to x in the nearest enclosing function scope","Deletes x"], 2, "Needed to rebind a closure variable."],
  ["m", "What is a closure?", ["A function with no arguments","A finished generator","A class method","A function together with references to variables from enclosing scopes that it uses"], 3, "Captured variables live in cell objects."],
  ["m", "Where are captured variables stored?", ["In __defaults__","In globals","In cell objects, reachable via fn.__closure__","In the code object constants"], 2, "cell.cell_contents gives the value."],
  ["m", "Why do lambdas created in a loop all see the last loop value?", ["A bug in CPython","Lambdas copy globals","The GIL","Closures capture variables, not values, and look them up at call time"], 3, "Late binding: all of them read the one variable after the loop."],
  ["m", "Which scope does a class body create for methods defined inside it?", ["An enclosing scope","Global scope","Not an enclosing scope: methods cannot see class-body names directly","Built-in scope"], 2, "Use self.x or ClassName.x."],
  ["m", "Do comprehensions have their own scope in Python 3?", ["No","Only list comprehensions","Only generator expressions","Yes: the loop variable does not leak"], 3, "PEP 709 inlined them in 3.12 but kept scoping semantics."],
  ["m", "What does `global x` inside a function do?", ["Makes assignments to x affect the module-level name","Reads x only","Imports x","Makes x constant"], 0, "Use sparingly; prefer returning values."],
  ["m", "Is mutating a global list inside a function allowed without `global`?", ["No","Only for dicts","Yes, because mutation is not rebinding","Only with nonlocal"], 2, "Only assignment to the name needs the declaration."],
  ["m", "How long does a closure variable live?", ["Until the outer function returns","Until garbage collection runs","Forever","As long as any inner function referencing its cell is alive"], 3, "Cells keep it alive."],
  ["m", "Where does `except E as e` leave the name e after the block?", ["Deleted","Bound to the exception","Set to None","Global"], 0, "Prevents reference cycles through tracebacks."],
  ["m", "What does the walrus operator in a comprehension bind to?", ["The comprehension scope","A global always","The enclosing function (or module) scope","Nothing"], 2, "PEP 572 special rule."],
  ["m", "`deposit` and `balance` are returned by one call of `make_account()` and both use `total`. What do they share?", ["Nothing, each has a copy of total","The frame of make_account, which keeps running","A global variable called total","The same cell, so balance sees what deposit writes"], 3, "One cell per variable and per call of the outer function. A second call makes a second cell."],
  ["m", "Two closures created by the same outer call share…", ["The same cells for shared variables","Nothing","Copies of variables","Only globals"], 0, "They see each other’s nonlocal updates."],
  ["m", "What does `locals()` return inside a function?", ["A live writable view","globals()","A snapshot dict, new at each call since 3.13; writing to it changes no variable","The closure cells"], 2, "PEP 667 clarified the semantics."],
  ["m", "Built-in names like `len` can be shadowed by…", ["Nothing","Only imports","Only classes","A global or local variable with the same name"], 3, "Avoid naming variables list, id, type, input."],
  ["m", "`functools.partial(f, 1)` vs `lambda x: f(1, x)` regarding binding?", ["partial evaluates and stores 1 immediately","Both late-bind","lambda stores 1 immediately","They are identical objects"], 0, "partial captures values, not variables."],
  ["m", "Which statement creates a new scope?", ["if","for","def / lambda / class / comprehension","with"], 2, "Blocks like if/for/with/try do not create scopes."],
  ["m", "`g = (x * k for x in items)` is created, then `items` and `k` are bound to other objects. What does `g` use?", ["The old items and the old k","The new items and the new k","The old items and the new k","It raises RuntimeError"], 2, "The first iterable is evaluated at once, everything else while the generator runs."],
  ["o", `fs = [lambda: i for i in range(3)]
gs = [lambda i=i: i for i in range(3)]
print([f() for f in fs], [g() for g in gs])`, ["[0, 1, 2] [0, 1, 2]","[2, 2, 2] [0, 1, 2]","[2, 2, 2] [2, 2, 2]","[0, 1, 2] [2, 2, 2]"], 1, "Late binding vs default-argument binding."],
  ["o", `def counter():
    n = 0
    def inc():
        nonlocal n
        n += 1
        return n
    return inc
a, b = counter(), counter()
a(); a()
print(a(), b())`, ["3 1","3 3","1 1","2 1"], 0, "Each call to counter creates a new cell."],
  ["o", `x = "global"
def outer():
    x = "enclosing"
    def inner():
        return x
    return inner()
print(outer(), x)`, ["global global","enclosing global","enclosing enclosing","global enclosing"], 1, "LEGB: enclosing before global."],
  ["o", `x = 1
def f():
    try:
        print(x)
    except UnboundLocalError:
        print("unbound")
    x = 2
f()`, ["1","unbound","2","None"], 1, "x is local throughout f."],
  ["o", `def make():
    items = []
    def add(v):
        items.append(v)
        return items
    return add
add = make()
add(1)
print(add(2), add.__closure__[0].cell_contents)`, ["[1, 2] [1, 2]","[2] [1, 2]","[1, 2] []","TypeError"], 0, "Mutating a captured list needs no nonlocal."],
  ["o", `total = 0
def add(n):
    global total
    total += n
add(2); add(3)
print(total)`, ["0","5","3","UnboundLocalError"], 1, "global rebinds the module name."],
  ["o", `class Shop:
    tax = 2
    def total(self, price):
        return price * tax
tax = 5
print(Shop().total(10))`, ["20","50","NameError","10"], 1, "A class body is no enclosing scope: the method finds the tax of the module. `self.tax` would be 2."],
  ["o", `def outer():
    def get():
        return v
    try:
        get()
    except NameError as e:
        first = type(e).__name__
    v = 2
    return first, get()
print(outer())`, ["('UnboundLocalError', 2)","('NameError', 2)","(2, 2)","('NameError', None)"], 1, "The cell exists, but it is empty at the first call. After the assignment the same function finds the value."],
  ["o", `def outer():
    v = 1
    def get():
        return v
    v = 2
    return get
print(outer()())`, ["1","2","NameError","None"], 1, "The closure reads the cell when called, after v = 2."],
  ["o", `def f():
    a = 1
    def g():
        b = 2
        return locals()
    return sorted(g())
print(f())`, ["['a', 'b']","['b']","['a']","[]"], 1, "g does not reference a, so a is not captured."],
  ["o", `if (n := 5) > 3:
    big = [y for x in range(3) if (y := x * n) > 4]
print(n, big, y)`, ["5 [5, 10] 10","5 [5, 10] NameError","5 [0, 5, 10] 10","3 [5, 10] 10"], 0, "The walrus target y binds in the enclosing (module) scope."],
  ["o", `def make_adders():
    return [lambda x, n=n: x + n for n in (1, 2)]
a1, a2 = make_adders()
print(a1(10), a2(10))`, ["12 12","11 12","11 11","TypeError"], 1, "Default-argument binding freezes n."],
  ["t", "Explain LEGB and the compile-time rule that causes UnboundLocalError.", "Name lookup in a function searches Local, then Enclosing function scopes, then Global (module), then Built-ins. Which scope a name belongs to is decided by the compiler: if a function assigns to a name anywhere (assignment, augmented assignment, for target, import, def, except-as, with-as), that name is local for the entire function unless declared `global` or `nonlocal`. So reading the name before its assignment finds an empty local slot and raises UnboundLocalError, even if a global with the same name exists. Fix by declaring the scope, renaming, or passing the value as a parameter."],
  ["t", "How do closures capture variables, and what is a cell?", "When an inner function references a variable of an enclosing function, the compiler stores that variable in a cell object instead of a plain local slot. Both functions access the variable through the cell (`LOAD_DEREF`/`STORE_DEREF`), and the inner function keeps a tuple of cells in `__closure__` (names in `__code__.co_freevars`). Because the cell holds a reference to the variable, not a snapshot of its value, the inner function sees later changes (late binding) and keeps the variable alive after the outer function returns."],
  ["t", "Describe the late-binding closure bug and three ways to fix it.", "Creating functions in a loop (`[lambda: i for i in range(3)]`) captures the loop variable i itself; when the functions run later, i holds its final value, so all return the same result. Fixes: (1) bind the value at definition time with a default argument `lambda i=i: i`; (2) use `functools.partial(fn, i)` which stores the value; (3) create each function in a factory call (`def make(i): return lambda: i`) so each has its own cell. Option 3 or partial avoids exposing an overridable parameter."],
  ["t", "When should you use nonlocal vs a class to keep state?", "`nonlocal` is fine for small, private state in a closure: a counter, a cached value, a flag in a decorator. It keeps the state truly encapsulated and the code short. When state grows (several variables, several operations, need for introspection, reset, testing, or serialisation), a class is clearer: explicit attributes, methods, a repr, and easier mocking. Closures over mutable containers (`state = {}`) are a sign you are reinventing an object."],
  ["t", "Why can a method not see class-level names directly, and how do comprehensions in class bodies interact with this?", "A class body executes in its own namespace, but that namespace is not an enclosing scope for functions defined inside it; otherwise every method would implicitly close over class attributes and break attribute lookup semantics (instance overrides, inheritance). Methods access class attributes via `self.x` or `type(self).x`. Comprehensions are implemented as nested scopes too (still semantically, even after 3.12 inlining), so `[n * i for i in range(3)]` in a class body cannot see the class variable n in its body; only the outermost iterable is evaluated in the class scope."],
  ["t", "What problems do global variables cause, and what are better alternatives?", "Globals create hidden coupling (any function can change them), make tests order-dependent and hard to isolate, cause thread-safety issues, and complicate reuse (only one configuration per process). Reassigning them requires `global`, which is a code smell in most functions. Alternatives: pass values as parameters and return results; group related state into objects injected where needed; use constants (UPPER_CASE, never reassigned) for configuration; `contextvars.ContextVar` for per-request/task context; and module-level singletons only for truly process-wide resources such as a logger."],
  ["t", "How would you explain what `functools.partial` captures compared with a lambda?", "`partial(f, *args, **kwargs)` evaluates its arguments immediately and stores the resulting objects in the partial object (`.func`, `.args`, `.keywords`). A lambda captures variables through closure cells and looks them up when called. So partial avoids late-binding surprises, is introspectable and picklable (if f is), and works well with `inspect.signature`. A lambda is more flexible (can reorder or transform arguments) but its captured variables can change after creation."],
  ["t", "What is a ContextVar and why is it better than a global for request context in async code?", "`contextvars.ContextVar` stores values per execution context. Each asyncio Task runs in a copy of the context taken at creation, so setting a request id in one task does not affect concurrently running tasks; `asyncio.to_thread` also copies the context. A plain global (or threading.local) would be shared by all tasks on the same thread, leaking data between concurrent requests. Use ContextVar for request ids, current user, tracing spans and similar ambient context; set it with a token and reset it in finally."],
  ["t", "Explain why `x += 1` inside a nested function fails without nonlocal even though `x.append(1)` works.", "`x += 1` is an assignment to x, so the compiler makes x local to the inner function; reading it for the addition then finds an unbound local and raises UnboundLocalError. `x.append(1)` only reads the name x (to get the list object) and mutates that object; no assignment to the name happens, so x resolves to the enclosing scope through a cell. Declare `nonlocal x` to rebind the enclosing variable, or keep state in a mutable container (less clear)."],
  ["t", "How do closures relate to decorators and callbacks in real codebases?", "Every function-based decorator is a closure: the wrapper captures the decorated function (and configuration for decorator factories) in cells. Callbacks for event handlers, retry policies and GUI buttons are often closures that capture the context they need (an id, a connection). Understanding closures explains decorator state lifetime (per decorated function), the need for nonlocal for counters, why loops creating callbacks need value binding, and memory leaks when long-lived callbacks capture large objects or self (use weak references or explicit unregistration)."],
  ["c", "A configurable counter factory", "Write `make_counter(start=0, step=1)` returning a function `inc()` that returns the next value each call, plus attributes `inc.reset()` (back to start) and `inc.peek()` (current value without incrementing). Each counter is independent.", `def make_counter(start=0, step=1):
    count = start
    def inc():
        count += step
        return count
    return inc`, `a = make_counter(); b = make_counter(10, 5)
assert [a(), a(), a()] == [1, 2, 3]
assert b() == 15 and a.peek() == 3
a.reset()
assert a.peek() == 0 and a() == 1 and b() == 20`, `def make_counter(start=0, step=1):
    count = start
    def inc():
        nonlocal count
        count += step
        return count
    def reset():
        nonlocal count
        count = start
    def peek():
        return count
    inc.reset, inc.peek = reset, peek
    return inc`],
  ["c", "Fix the callback loop", "`make_handlers(names)` should return a dict name → function that returns `\"handled \" + name`. The starter returns the wrong name for every handler. Fix it without default arguments (use a factory or partial).", `def make_handlers(names):
    handlers = {}
    for name in names:
        handlers[name] = lambda: "handled " + name
    return handlers`, `import inspect
h = make_handlers(["a", "b", "c"])
assert h["a"]() == "handled a" and h["c"]() == "handled c"
assert all(len(inspect.signature(f).parameters) == 0 for f in h.values()), "no extra parameters"`, `import functools

def _handle(name):
    return "handled " + name

def make_handlers(names):
    return {name: functools.partial(_handle, name) for name in names}`],
  ["c", "Memoize with a closure", "Write `memoize(fn)` using a closure (no functools) that caches results by positional arguments, exposes `wrapper.cache` (the dict) and `wrapper.hits` (an int updated on each cache hit).", `def memoize(fn):
    def wrapper(*args):
        return fn(*args)
    return wrapper`, `calls = []
@memoize
def sq(x):
    calls.append(x)
    return x * x
assert sq(3) == 9 and sq(3) == 9 and sq(4) == 16
assert calls == [3, 4], calls
assert sq.cache == {(3,): 9, (4,): 16} and sq.hits == 1`, `def memoize(fn):
    cache = {}
    def wrapper(*args):
        if args in cache:
            wrapper.hits += 1
            return cache[args]
        result = cache[args] = fn(*args)
        return result
    wrapper.cache, wrapper.hits = cache, 0
    return wrapper`],
],
/* == end scope-closures == */
/* == functools == */
'functools': [
  ["m", "What does `functools.lru_cache(maxsize=128)` do when full?", ["Raises","Clears everything","Evicts the least recently used entry","Grows"], 2, "Bounded LRU memoisation."],
  ["m", "What is `functools.cache` (3.9+)?", ["A disk cache","A TTL cache","A per-instance cache","lru_cache(maxsize=None): unbounded memoisation"], 3, "Unbounded: beware memory growth."],
  ["m", "Requirements for lru_cache arguments?", ["Must be ints","Must be immutable classes only","Must be hashable","None"], 2, "They form the cache key."],
  ["m", "What does `functools.partial(pow, exp=2)` produce?", ["A new function object copy","A lambda","A bound method","A partial object that calls pow with exp=2 plus given args"], 3, "It stores func, args and keywords."],
  ["m", "What does `functools.reduce(f, [a, b, c], init)` compute?", ["f(a, b, c)","map then sum","f(f(f(init, a), b), c)","[f(a), f(b), f(c)]"], 2, "A fold from the left: each result goes into the next call."],
  ["m", "What does `functools.singledispatch` dispatch on?", ["Return type","All argument types","Keyword names","The type of the first argument"], 3, "Use singledispatchmethod for methods (dispatch on the arg after self)."],
  ["m", "What does `@functools.total_ordering` require?", ["__lt__ only","All six","__eq__ and one of __lt__, __le__, __gt__, __ge__","__hash__"], 2, "It fills in the rest."],
  ["m", "What does `functools.wraps(fn)` set that enables inspect.unwrap?", ["__name__","__call__","__code__","__wrapped__"], 3, "Also copies name, doc, qualname, module, annotations, dict."],
  ["m", "What is `cache_info()` on an lru_cache-decorated function?", ["The cached values","The source","hits, misses, maxsize, currsize","A timing report"], 2, "Use cache_clear() to empty it."],
  ["m", "Why is lru_cache on an instance method risky?", ["It does not work","It is slow","It breaks inheritance","self is part of the key, keeping instances alive (leak) and sharing one cache across instances"], 3, "Use cached_property or a per-instance cache."],
  ["m", "`functools.cached_property` …", ["recomputes each access","is a data descriptor","computes once per instance and stores the value in the instance __dict__","is thread-safe by locking (3.12+)"], 2, "Non-data descriptor; since 3.12 it no longer locks."],
  ["m", "`f` is decorated with `@cache` and has the signature `f(a, b=0)`. How many entries do `f(1, 2)` and `f(1, b=2)` make?", ["One, the values are the same","None, keywords are not cached","One, and the second call raises TypeError","Two, the key is built from the way of calling"], 3, "The cache does not know the signature. Positional and keyword arguments give different keys."],
  ["m", "What does `operator.itemgetter(\"a\", \"b\")` return when called on a dict?", ["A dict","A list","A tuple (d[\"a\"], d[\"b\"])","The first value"], 2, "Handy as a sort key."],
  ["m", "Main difference between `map(f, xs)` and `[f(x) for x in xs]`?", ["None","map is always faster","comprehensions are lazy","map returns a lazy iterator"], 3, "In Python 3 map is lazy."],
  ["m", "What does `functools.Placeholder` (3.14) do in `partial(str.replace, Placeholder, \" \", \"-\")`?", ["It passes None as the first argument","It leaves a gap that the first argument of the later call fills","It makes all arguments optional","It fixes the type of the argument"], 1, "So you can fix later positional arguments of functions that take no keywords."],
  ["m", "`lru_cache(typed=True)` means…", ["Type hints are enforced","1 and 1.0 are cached separately","Only typed args cached","Thread-safe"], 1, "Distinguishes argument types in keys."],
  ["m", "Which tool registers implementations for different types with a decorator?", ["@overload","@singledispatch with @f.register","@total_ordering","@partial"], 1, "typing.overload is static-only."],
  ["m", "What does `functools.partialmethod` help with?", ["Static methods","Caching","Partial application in classes, binding self correctly","Properties"], 2, "Up to 3.13 a plain partial in a class did not receive self; since 3.14 it does."],
  ["m", "Is lru_cache thread-safe?", ["No, corrupts","Its internal structure is thread-safe, but the function may run more than once for the same key concurrently","Yes and computes once","Only with typed=True"], 1, "No single-flight guarantee."],
  ["m", "What is `functools.reduce` usually better replaced by?", ["Nothing","Built-ins like sum, max, any, math.prod or a loop for readability","map","filter"], 1, "Guido moved reduce out of builtins for readability reasons."],
  ["o", `from functools import lru_cache
calls = 0
@lru_cache(maxsize=2)
def f(x):
    global calls
    calls += 1
    return x
for v in [1, 2, 1, 3, 1, 2]:
    f(v)
print(calls, f.cache_info().hits)`, ["4 2","5 1","3 3","6 0"], 0, "1 miss, 2 miss, 1 hit, 3 miss (evicts 2), 1 hit, 2 miss."],
  ["o", `from functools import partial
def power(base, exp):
    return base ** exp
square = partial(power, exp=2)
print(square(5), square.args, square.keywords)`, ["25 () {'exp': 2}","25 (5,) {}","10 () {'exp': 2}","TypeError"], 0, "Only the keyword was stored, so args is empty."],
  ["o", `from functools import reduce
print(reduce(lambda acc, x: acc * 10 + x, [1, 2, 3], 0))`, ["6","123","321","0"], 1, "((0*10+1)*10+2)*10+3."],
  ["o", `from functools import singledispatch
@singledispatch
def show(x): return "object"
@show.register
def _(x: int): return "int"
@show.register
def _(x: list): return "list"
print(show(1), show(True), show([1]), show("s"))`, ["int int list object","int object list object","int bool list object","object object list object"], 0, "bool is a subclass of int; dispatch uses the MRO."],
  ["o", `from functools import total_ordering
@total_ordering
class V:
    def __init__(self, n): self.n = n
    def __eq__(self, o): return self.n == o.n
    def __lt__(self, o): return self.n < o.n
print(V(1) <= V(2), V(3) >= V(2), V(2) > V(2))`, ["True True False","True False False","True True True","TypeError"], 0, "total_ordering derived <=, >=, >."],
  ["o", `from functools import cached_property
class C:
    @cached_property
    def heavy(self):
        print("compute", end=" ")
        return 42
c = C()
print(c.heavy, c.heavy, "heavy" in vars(c))`, ["compute 42 42 True","compute compute 42 42 False","42 42 True","compute 42 42 False"], 0, "Computed once, stored in the instance dict."],
  ["o", `from functools import partial, Placeholder as _
dashes = partial(str.replace, _, " ", "-")
half = partial(pow, _, 2)
print(dashes("a b c"), half(5))`, ["a-b-c 25","a b c 32","a-b-c 32","TypeError"], 0, "Both first arguments are gaps: the text, and the base of the power."],
  ["o", `from functools import cache
@cache
def tags(uid):
    return ["new"]
tags(7).append("vip")
tags(8)
print(tags(7), tags(8), tags.cache_info().hits)`, ["['new'] ['new'] 2","['new', 'vip'] ['new'] 2","['new', 'vip'] ['new', 'vip'] 2","['new', 'vip'] ['new'] 4"], 1, "The cached list itself was changed. Calls: miss 7, miss 8, hit 7, hit 8."],
  ["o", `from functools import wraps
def deco(fn):
    @wraps(fn)
    def w(*a): return fn(*a)
    return w
@deco
def hello():
    "doc"
print(hello.__name__, hello.__doc__, hello.__wrapped__.__name__)`, ["w None hello","hello doc hello","hello None hello","w doc w"], 1, "wraps copies metadata and sets __wrapped__."],
  ["o", `from operator import itemgetter, attrgetter
rows = [{"n": "b", "a": 2}, {"n": "a", "a": 2}, {"n": "c", "a": 1}]
print([r["n"] for r in sorted(rows, key=itemgetter("a", "n"))])`, ["['c', 'a', 'b']","['a', 'b', 'c']","['c', 'b', 'a']","['b', 'a', 'c']"], 0, "The key is a tuple: first a, then n decides."],
  ["o", `from functools import lru_cache
@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(30), fib.cache_info().currsize)`, ["832040 31","832040 30","1346269 31","832040 2"], 0, "One entry for each n from 0 to 30."],
  ["o", `def compose(*fs):
    def run(x):
        for f in reversed(fs):
            x = f(x)
        return x
    return run
inc = lambda x: x + 1
dbl = lambda x: x * 2
print(compose(inc, dbl)(5), compose(dbl, inc)(5))`, ["11 12","12 11","11 11","12 12"], 0, "compose(inc, dbl)(5) = inc(dbl(5))."],
  ["t", "Explain how lru_cache works and the trade-offs of using it.", "lru_cache wraps a function with a dict keyed by the call arguments (positional plus keyword items, optionally types) and a doubly linked list tracking recency; on a hit it returns the stored result and moves the entry to the front, on a miss it calls the function, stores the result and evicts the least recently used entry if maxsize is exceeded. Trade-offs: only for pure functions with hashable arguments; results are shared (returning mutable objects lets callers corrupt the cache); memory grows up to maxsize (unbounded with cache/maxsize=None); keys keep arguments alive (methods keep self alive); no TTL or invalidation beyond cache_clear; concurrent misses may compute twice."],
  ["t", "When is singledispatch a better choice than isinstance chains?", "singledispatch turns a long `if isinstance(x, A): ... elif isinstance(x, B): ...` into separately registered implementations, so new types can be supported without editing the original function (open/closed principle), even from other modules or plugins. Dispatch respects inheritance via the MRO and ABCs. It dispatches only on the first argument (or the first after self with singledispatchmethod), so it is not a general multiple-dispatch tool; for two-argument type combinations consider explicit tables or the visitor pattern."],
  ["t", "Compare partial, lambda and a nested function for creating specialised callables.", "partial stores concrete arguments eagerly, is introspectable (`.func`, `.args`, `.keywords`), works with `inspect.signature`, and is picklable when the function is. A lambda is concise and can reorder or transform arguments but late-binds captured variables and is not picklable. A nested def allows multiple statements, a docstring and a name in tracebacks. Use partial for fixing arguments, lambda for tiny one-off key functions, and a named function for anything with logic or reused across the codebase."],
  ["t", "What does total_ordering do and what are its costs?", "Given `__eq__` and one ordering method, total_ordering adds the other three ordering methods implemented in terms of the provided ones, saving boilerplate and keeping them consistent. Costs: the derived methods are slower (extra calls, NotImplemented handling) and their error messages less direct; for performance-critical comparisons or dataclasses, `@dataclass(order=True)` (comparing field tuples) or defining all methods may be better. Ensure `__eq__` and `__lt__` return NotImplemented for foreign types."],
  ["t", "Explain cached_property versus property plus lru_cache.", "cached_property is a non-data descriptor: the first access calls the method and stores the result in the instance `__dict__` under the same name; later lookups find the dict entry first and never call the descriptor again. Delete the attribute to invalidate. It requires a `__dict__` (not pure __slots__). property + lru_cache caches in a function-level cache keyed by self, keeping instances alive and sharing a size-limited cache across all instances; it also recomputes after eviction. cached_property is the right tool for expensive, per-instance derived values of effectively immutable objects."],
  ["t", "Why are functions being first-class objects important for Python design patterns?", "Because functions can be passed, returned, stored and given attributes, many classic patterns collapse into simple functions: Strategy becomes passing a function (`sorted(key=...)`), Command becomes a stored callable or partial, Observer becomes a list of callbacks, Factory becomes a dict of constructors, Template Method becomes a higher-order function. This reduces boilerplate class hierarchies. Classes remain useful when the strategy has state, multiple related methods, or needs configuration and introspection."],
  ["t", "How would you cache a function whose arguments include a list or dict?", "lru_cache requires hashable arguments, so convert at the boundary: a wrapper that turns lists into tuples and dicts into `frozenset(d.items())` (or a sorted tuple of items) before calling the cached inner function, or a custom key function (e.g. `cachetools.cached(cache, key=...)`). Be careful that the conversion is cheap relative to the work saved and canonical (equal inputs give equal keys), and that the cached result is not mutated by callers (return immutable results or copies)."],
  ["t", "When should you prefer a comprehension to map/filter/reduce?", "Comprehensions are usually more readable when the transformation needs an expression (`[x * 2 for x in xs if x > 0]`) because they avoid lambdas and read left to right. map is concise and slightly faster when applying an existing named function (`map(str, nums)`), and both map and generator expressions are lazy. reduce is rarely the clearest choice; specialised built-ins (sum, max, any, all, math.prod, str.join) or a plain loop communicate intent better. Use reduce for genuine folds without a builtin, such as composing functions or merging dicts."],
  ["t", "Describe how you would implement a TTL cache decorator, and what lru_cache lacks.", "lru_cache has no expiry: stale data stays until evicted. A TTL cache stores `(value, expires_at)` per key (using an injected monotonic clock), returns the value only if not expired, otherwise recomputes and stores. Bound the size (evict oldest or LRU), expose `cache_clear` and stats, use `functools.wraps`, build keys from args and sorted kwargs, and use a sentinel to cache None. For concurrency add a lock around the dict and optionally single-flight per key. Libraries like cachetools (TTLCache) provide this."],
  ["t", "What are the pitfalls of attaching attributes to functions (fn.calls = 0)?", "It is legal and useful (decorators expose `cache_info`, `__wrapped__`, counters), but attributes set on a function are lost if another decorator wraps it without functools.wraps (wraps merges `__dict__`), they are shared globally (not per caller or thread), and type checkers do not know about them unless you use a Protocol. For more than one or two attributes, a callable class instance (`__call__`) is clearer and testable."],
  ["c", "Dispatch by type", "Use `functools.singledispatch` to write `to_json(value)` that converts: dict (recursively, keys to str), list/tuple (to list, recursively), `datetime.date` (ISO string), `decimal.Decimal` (string), set (sorted list), and leaves str/int/float/bool/None unchanged. Unknown types raise TypeError.", `import datetime, decimal

def to_json(value):
    return value`, `import datetime, decimal
v = {"when": datetime.date(2026, 1, 2), "amt": decimal.Decimal("1.50"), "tags": {"b", "a"}, 1: (1, [2])}
assert to_json(v) == {"when": "2026-01-02", "amt": "1.50", "tags": ["a", "b"], "1": [1, [2]]}, to_json(v)
assert to_json(None) is None and to_json(True) is True
try:
    to_json(object()); raise AssertionError("expected TypeError")
except TypeError:
    pass`, `import datetime, decimal
from functools import singledispatch

@singledispatch
def to_json(value):
    raise TypeError("cannot serialise " + type(value).__name__)

@to_json.register(str)
@to_json.register(int)
@to_json.register(float)
@to_json.register(type(None))
def _(value):
    return value

@to_json.register
def _(value: dict):
    return {str(k): to_json(v) for k, v in value.items()}

@to_json.register(list)
@to_json.register(tuple)
def _(value):
    return [to_json(v) for v in value]

@to_json.register
def _(value: set):
    return sorted(to_json(v) for v in value)

@to_json.register
def _(value: datetime.date):
    return value.isoformat()

@to_json.register
def _(value: decimal.Decimal):
    return str(value)`],
  ["c", "A TTL cache decorator", "Write `ttl_cache(seconds, clock=time.monotonic)` caching results by args/kwargs for `seconds`, recomputing after expiry, caching None correctly, and exposing `wrapper.cache_clear()`.", `import time, functools

def ttl_cache(seconds, clock=time.monotonic):
    def deco(fn):
        return functools.lru_cache()(fn)
    return deco`, `now = [0.0]
calls = []
@ttl_cache(10, clock=lambda: now[0])
def get(x, y=0):
    calls.append((x, y))
    return None if x == 0 else x + y
get(1); get(1); get(1, y=2); get(0); get(0)
assert calls == [(1, 0), (1, 2), (0, 0)], calls
now[0] = 11
get(1)
assert calls[-1] == (1, 0) and len(calls) == 4
get.cache_clear(); get(1, y=2)
assert len(calls) == 5 and get.__name__ == "get"`, `import time, functools

def ttl_cache(seconds, clock=time.monotonic):
    def deco(fn):
        store = {}
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            key = (args, tuple(sorted(kwargs.items())))
            hit = store.get(key)
            if hit is not None and hit[1] > clock():
                return hit[0]
            value = fn(*args, **kwargs)
            store[key] = (value, clock() + seconds)
            return value
        wrapper.cache_clear = store.clear
        return wrapper
    return deco`],
  ["c", "Pipelines of functions", "Write `pipeline(*steps)` returning a function that applies steps left to right, and `pipeline.describe` style: the returned function must have `__name__` equal to the step names joined by `\" | \"`. With no steps it is the identity.", `def pipeline(*steps):
    def run(x):
        for s in reversed(steps):
            x = s(x)
        return x
    return run`, `def strip(s): return s.strip()
def upper(s): return s.upper()
p = pipeline(strip, upper, len)
assert p("  ab ") == 2
assert p.__name__ == "strip | upper | len", p.__name__
assert pipeline()(5) == 5`, `from functools import reduce

def pipeline(*steps):
    def run(x):
        return reduce(lambda acc, f: f(acc), steps, x)
    run.__name__ = " | ".join(s.__name__ for s in steps) or "identity"
    return run`],
],
/* == end functools == */
};
