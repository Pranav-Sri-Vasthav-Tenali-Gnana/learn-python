import { lesson } from '../mk.js';
export default {
/* == parameters == */
'parameters': lesson({
  learn: ['Use all five parameter kinds and their order', 'Design APIs with positional-only (/) and keyword-only (*) parameters', 'Explain how arguments bind to parameters', 'Avoid the mutable-default trap and know why it exists', 'Forward arguments with *args/**kwargs correctly', 'Inspect signatures with inspect.signature'],
  met: ['Kinds', 'Binding', 'Defaults'],
  boxes: [['pos', 'Positional-only', 'flag', 'before /'], ['por', 'Positional-or-keyword', 'route', 'the default kind'], ['va', '*args', 'layers', 'extra positionals → tuple'], ['kw', 'Keyword-only', 'key', 'after * or *args'], ['vk', '**kwargs', 'grid', 'extra keywords → dict']],
  extra: { sig: { k: 'chips', x: 500, y: 330, w: 860, l: 'def f(a, b, /, c, d=1, *args, e, f=2, **kwargs)', c: ['a, b: positional-only', 'c, d: positional or keyword', 'args: tuple', 'e, f: keyword-only', 'kwargs: dict'] } },
  steps: [
    { tag: 'SETUP', n: 'Five kinds', h: 'Python has five kinds of parameters',
      p: ['A function signature can contain, in this order: **positional-only** parameters (before `/`), **positional-or-keyword** parameters (the usual kind), a **var-positional** `*args`, **keyword-only** parameters (after `*` or `*args`), and a **var-keyword** `**kwargs`. Each kind has defaults rules and binding rules, and choosing the right kind is API design.',
        'The diagram shows a signature using all five. You will rarely use all at once, but senior code uses `/` and `*` deliberately: to keep parameter names private, or to force callers to name boolean flags.'],
      c: ['key', 'Order: positional-only, /, positional-or-keyword, *args (or *), keyword-only, **kwargs.'], on: ['pos', 'por', 'va', 'kw', 'vk'], note: 'def f(a, b, /, c, d=1, *args, e, f=2, **kwargs): ...', m: ['5', '—', '—'] },
    { tag: 'THEORY', n: 'Binding', h: 'Theory: how arguments bind to parameters',
      p: ['At call time Python binds arguments in a fixed procedure: (1) positional arguments fill positional parameters left to right; extras go into `*args` (or raise TypeError if there is none). (2) Keyword arguments fill parameters by name (positional-or-keyword and keyword-only); unknown names go to `**kwargs` (or raise TypeError). (3) Binding the same parameter twice raises “got multiple values for argument”. (4) Missing parameters take their default or raise “missing required argument”.',
        '`inspect.signature(f).bind(*args, **kwargs)` performs exactly this binding without calling the function and returns `BoundArguments`: a great tool for decorators that need to know which value went to which parameter (validation, caching keys, logging). You will use it in module “Decorators Inside Out”.'],
      c: ['tip', 'inspect.signature(f).bind(*a, **k) shows exactly how a call binds, without calling f.'], on: ['por'], note: 'inspect.signature(f).bind(1, 2, 3, e=4).arguments → {"a": 1, "b": 2, "c": 3, "e": 4}', m: ['5', 'rules', '—'] },
    { tag: 'CONCEPT', n: 'Positional-only', h: 'Positional-only parameters (/)',
      p: ['Parameters before `/` (Python 3.8+, PEP 570) cannot be passed by name. Why want that? **Freedom to rename**: callers cannot depend on the name, so you can change it later without breaking anyone. **No clashes with **kwargs**: `def update(self, other=(), /, **kwargs)` lets callers pass a key literally called `other` in kwargs. **Matching built-ins**: `len(obj=[1])` fails because many built-ins are positional-only.',
        'Use it for parameters whose names carry no meaning to callers (`x`, `obj`, `value`) and in library code with a stability promise.'],
      c: ['tip', 'Use / for parameters whose names are implementation details, so you can rename them freely.'], on: ['pos'], note: 'def distance(p, q, /): ...   distance(p=a, q=b)  →  TypeError', m: ['5', 'rules', '—'] },
    { tag: 'CONCEPT', n: 'Keyword-only', h: 'Keyword-only parameters (*)',
      p: ['Parameters after `*` (or after `*args`) must be passed by name. They make call sites readable and safe: `connect(host, port, *, timeout=5, retries=3)` forces `connect("db", 3306, timeout=10)` instead of the cryptic `connect("db", 3306, 10, 3)`. They are especially valuable for **boolean flags**: `sort(items, reverse=True)` is clear, `sort(items, True)` is not.',
        'Keyword-only parameters may be required (no default) even after optional ones: `def f(a=1, *, b)` is legal. They are also how you add new options to a function without breaking existing positional calls.'],
      c: ['key', 'Make flags and options keyword-only: call sites become self-documenting and extensible.'], on: ['kw'], note: 'def connect(host, port, *, timeout=5, retries=3): ...   connect("db", 3306, 10)  →  TypeError', m: ['5', 'rules', '—'] },
    { tag: 'CONCEPT', n: '*args/**kwargs', h: '*args and **kwargs, and unpacking at call sites',
      p: ['In a signature, `*args` collects extra positional arguments into a **tuple** and `**kwargs` collects extra keyword arguments into a **dict**. At a call site the same symbols **unpack**: `f(*seq)` spreads a sequence into positional arguments, `f(**mapping)` spreads a dict into keyword arguments. Multiple unpackings are allowed: `f(*a, *b, **c, **d)`.',
        'The forwarding idiom `def wrapper(*args, **kwargs): return fn(*args, **kwargs)` passes every call through unchanged, which is the foundation of decorators (module “Decorators Inside Out”). The names are convention only; `*items`, `**options` are fine and often clearer.'],
      c: ['tip', 'Signature: * and ** collect. Call site: * and ** unpack. Together they forward any call.'], on: ['va', 'vk'], note: 'def wrapper(*args, **kwargs): return fn(*args, **kwargs)   ·   f(*[1, 2], **{"e": 3})', m: ['5', 'rules', '—'] },
    { tag: 'THEORY', n: 'Defaults evaluated once', h: 'Theory: default values are evaluated once',
      p: ['A default value expression runs **once, when the `def` statement executes**, and the resulting object is stored in `f.__defaults__` (and `f.__kwdefaults__` for keyword-only). Every call that omits the argument receives **that same object**. For immutable defaults this is invisible. For mutable ones (`[]`, `{}`, `set()`) it means state leaks between calls.',
        'This is a deliberate design (it makes defaults cheap and allows memoisation tricks), not a bug, but it bites everyone once. Run the “Mutable default trap” in the Visualizer: both calls point to one list object owned by the function.'],
      c: ['warn', 'Defaults are created once at def time and shared by all calls. Never use a mutable default.'], bad: ['por'], note: 'def add(item, items=[]): ...   add.__defaults__ → ([“a”, “b”],) after two calls', m: ['5', 'rules', 'shared!'] },
    { tag: 'SOLUTION', n: 'None sentinel', h: 'The fix: None (or a private sentinel)',
      p: ['Standard fix: default to `None` and create the object inside: `def add(item, items=None): if items is None: items = []`. Use `is None`, not truthiness (`items = items or []` would replace a caller’s **empty** list with a new one, silently dropping their object).',
        'When `None` is itself a meaningful value, use a private **sentinel**: `_MISSING = object()` then `def get(key, default=_MISSING): ... if default is _MISSING: raise KeyError(key)`. This is how `dict.pop` distinguishes “no default given” from “default is None”.'],
      c: ['tip', 'Default to None and test `is None`. If None is meaningful, use a private sentinel object.'], on: ['por'], note: '_MISSING = object()\ndef get(key, default=_MISSING): ...  if default is _MISSING: raise KeyError(key)', m: ['5', 'rules', 'fixed'] },
    { tag: 'CONCEPT', n: 'Signatures', h: 'Introspecting signatures',
      p: ['`inspect.signature(f)` returns a `Signature` with `Parameter` objects exposing `.kind` (POSITIONAL_ONLY, POSITIONAL_OR_KEYWORD, VAR_POSITIONAL, KEYWORD_ONLY, VAR_KEYWORD), `.default` (or `Parameter.empty`) and `.annotation`. Frameworks use this heavily: **FastAPI** reads your handler’s signature and annotations to decide what comes from the path, query and body; **pytest** reads parameter names to inject fixtures.',
        'Knowing this demystifies “magic”: FastAPI’s dependency injection is signature inspection plus calling functions with the bound values. `functools.wraps` copies `__wrapped__`, and `inspect.signature` follows it, which is why a well-written decorator keeps the original signature visible to these frameworks.'],
      c: ['key', 'FastAPI and pytest are built on inspect.signature: parameter names, kinds, defaults and annotations.'], on: ['pos', 'por', 'kw'], note: '[(p.name, p.kind.name) for p in inspect.signature(f).parameters.values()]', m: ['5', 'inspect', 'fixed'] },
    { tag: 'CASE', n: 'API design', h: 'Case: designing a good function signature',
      p: ['Bad: `def send(to, subject, body, html, cc, bcc, retry, timeout)`: eight positionals, callers write `send(a, "Hi", text, False, None, None, 3, 10)` and nobody can read it. Better: `def send(to, subject, body, /, *, html=False, cc=(), bcc=(), retries=3, timeout=10.0)`. Required data first (positional), options as keyword-only with safe immutable defaults (tuples, not lists).',
        'For many related options, group them: a `@dataclass(frozen=True) class SendOptions` passed as one keyword-only argument. Reviewers at strong companies look for exactly these choices.'],
      c: ['tip', 'Required data positional, options keyword-only with immutable defaults; group many options in a dataclass.'], on: ['pos', 'kw'], note: 'def send(to, subject, body, /, *, html=False, cc=(), bcc=(), retries=3, timeout=10.0): ...', m: ['5', 'inspect', 'designed'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: parameters',
      table: [['Kind', 'Syntax', 'Use for'], ['Positional-only', 'before /', 'names that are implementation details'], ['Positional-or-keyword', 'plain', 'normal required data'], ['*args', '*name', 'variable number of items, forwarding'], ['Keyword-only', 'after * / *args', 'flags and options'], ['**kwargs', '**name', 'forwarding, open-ended options'], ['Defaults', 'evaluated once', 'never mutable; None or sentinel']],
      c: ['tip', 'Next: scope and closures.'], on: ['pos', 'por', 'va', 'kw', 'vk'], note: 'Signatures are API design.', m: ['5', 'inspect', 'designed'] },
  ],
  code: { title: 'PYTHON', src: `import inspect

def f(a, b, /, c, d=1, *args, e, f=2, **kwargs):
    return a, b, c, d, args, e, f, kwargs

print(f(1, 2, 3, 4, 5, 6, e=7, g=8))
sig = inspect.signature(f)
print([(p.name, p.kind.name) for p in sig.parameters.values()])
print(sig.bind(1, 2, 3, e=4).arguments)

try:
    f(a=1, b=2, c=3, e=4)
except TypeError as err:
    print("TypeError:", err)

def add(item, items=[]):
    items.append(item)
    return items
add("a"); add("b")
print(add.__defaults__)            # (['a', 'b'],): the shared default

_MISSING = object()
def get(d, key, default=_MISSING):
    if key in d:
        return d[key]
    if default is _MISSING:
        raise KeyError(key)
    return default
print(get({}, "x", None))

def connect(host, port, *, timeout=5, retries=3):
    return f"{host}:{port} timeout={timeout} retries={retries}"
print(connect("db", 3306, timeout=10))` },
  quiz: [
    ['In def f(a, /, b, *, c), how must c be passed?', ['Positionally', 'By keyword', 'Either'], 1, 'After * is keyword-only.'],
    ['When is a default value evaluated?', ['On every call', 'Once, when def runs', 'When first used'], 1, 'Stored in __defaults__.'],
    ['Why is items = items or [] a subtle bug?', ['Syntax error', 'Replaces a caller’s empty list with a new one', 'Slower'], 1, 'Use is None.'],
  ] }),
/* == end parameters == */
/* == scope-closures == */
'scope-closures': lesson({
  learn: ['Apply the LEGB rule', 'Explain why assignment makes a name local (UnboundLocalError)', 'Use global and nonlocal correctly', 'Explain how closures capture variables in cells', 'Fix the late-binding closure bug', 'Use closures as lightweight objects'],
  met: ['Scope', 'Cells', 'Bugs'],
  boxes: [['l', 'Local', 'code', 'current function'], ['e', 'Enclosing', 'layers', 'outer functions'], ['g', 'Global', 'globe', 'module'], ['b', 'Built-in', 'grid', 'len, print, …'], ['cell', 'Cell', 'lock', 'shared variable box']],
  extra: { leg: { k: 'chips', x: 500, y: 330, w: 860, l: 'NAME RESOLUTION', c: ['L local', 'E enclosing', 'G global', 'B built-in', 'decided at COMPILE time'] } },
  steps: [
    { tag: 'SETUP', n: 'LEGB', h: 'Where does Python look for a name?',
      p: ['When code reads a name, Python searches four scopes in order: **Local** (the current function), **Enclosing** (any outer functions, innermost first), **Global** (the module), **Built-in** (`len`, `print`, `Exception`…). The first match wins. Classes are **not** an enclosing scope for methods, which is why methods must write `self.x` or `ClassName.x`.',
        'The crucial detail: whether a name is local is decided **at compile time**, when Python compiles the function body, not at run time when the line executes.'],
      c: ['key', 'LEGB: local, enclosing, global, built-in. Class bodies are not an enclosing scope for methods.'], on: ['l', 'e', 'g', 'b'], o: { leg: { hl: [0, 1, 2, 3] } }, note: 'len = 5   # shadows the built-in in this module: len([1]) now fails', m: ['LEGB', '—', '—'] },
    { tag: 'THEORY', n: 'Compile-time scope', h: 'Theory: assignment anywhere makes a name local',
      p: ['If a function **assigns** to a name anywhere in its body (`=`, `+=`, `for x in`, `import x`, `def x`, `with … as x`, `except … as x`), the compiler marks that name **local for the entire function**. So `count = 0; def inc(): print(count); count += 1` fails with **UnboundLocalError** on the `print` line: `count` is local throughout `inc`, and it has no value yet.',
        'You can see the compiler’s decision: `inc.__code__.co_varnames` lists locals, `co_freevars` lists names captured from enclosing functions, `co_names` lists globals and attributes. Module “CPython Internals & Performance” shows the bytecode (`LOAD_FAST` for locals, `LOAD_DEREF` for closure variables, `LOAD_GLOBAL` for globals).'],
      c: ['warn', 'Any assignment to a name inside a function makes it local everywhere in that function.'], bad: ['l'], o: { leg: { hl: [4] } }, note: 'count = 0\ndef inc(): print(count); count += 1   → UnboundLocalError', m: ['LEGB', 'compile', 'Unbound'] },
    { tag: 'CONCEPT', n: 'global/nonlocal', h: 'global and nonlocal declarations',
      p: ['`global x` tells the compiler that assignments to `x` in this function target the **module** variable. `nonlocal x` (Python 3) targets the nearest **enclosing function’s** variable; it must already exist there. Without these declarations, assignment creates a new local.',
        'Use `nonlocal` for closures that keep state (counters, accumulators). Avoid `global` in application code: module-level mutable state makes functions hard to test and unsafe under concurrency. If you need shared state, pass an object or use a class.'],
      c: ['tip', 'nonlocal for closure state; avoid global in application code.'], on: ['e', 'g'], note: 'def counter():\n    n = 0\n    def inc():\n        nonlocal n; n += 1; return n\n    return inc', m: ['LEGB', 'compile', 'fixed'] },
    { tag: 'THEORY', n: 'Cells', h: 'Theory: closures capture variables, not values',
      p: ['When an inner function uses a variable of an enclosing function, CPython stores that variable in a **cell** object instead of a normal local slot. Both the outer function and every inner function that uses it hold a reference to the **same cell**. The inner function’s `__closure__` is a tuple of these cells; `cell.cell_contents` is the current value.',
        'So a closure captures the **variable** (the cell), not the value at creation time. When the outer function returns, its frame disappears but the cell lives on, kept alive by the inner function. Open “Closure cells” in the Visualizer: the function object shows its closure cells, and two counters made by two calls have two different cells.'],
      c: ['key', 'A closure holds cells: shared boxes for variables. It sees the variable’s CURRENT value, not a snapshot.'], on: ['cell', 'e'], note: 'c = counter(); c(); c()  →  c.__closure__[0].cell_contents == 2', m: ['LEGB', 'cells', 'fixed'] },
    { tag: 'PROBLEM', n: 'Late binding', h: 'The late-binding bug',
      p: ['`funcs = [lambda: i for i in range(3)]` then `[f() for f in funcs]` gives `[2, 2, 2]`, not `[0, 1, 2]`. All three lambdas close over the **same variable** `i` (one cell), and they read it when called, after the loop has finished with `i == 2`. The same bug appears with callbacks registered in a loop (buttons, event handlers, tasks).',
        'Fixes: bind the current value as a **default argument** (`lambda i=i: i`), which is evaluated at definition time; use `functools.partial(fn, i)`; or create each function in a helper call so each gets its own cell (`def make(i): return lambda: i`). The playground exercise “Late-binding closures” practises this.'],
      c: ['warn', 'Closures created in a loop all share the loop variable. Freeze it with a default argument or partial.'], bad: ['cell'], note: '[lambda: i for i in range(3)] → 2, 2, 2   ·   [lambda i=i: i for i in range(3)] → 0, 1, 2', m: ['LEGB', 'cells', 'late binding'] },
    { tag: 'CONCEPT', n: 'Comprehension scope', h: 'Comprehensions have their own scope',
      p: ['List, set and dict comprehensions and generator expressions run in their own scope (in Python 3), so the loop variable does not leak: after `[x for x in range(3)]`, `x` is not defined outside. Since Python 3.12 (PEP 709), list/dict/set comprehensions are **inlined** for speed, but the scoping behaviour is kept the same.',
        'One exception worth knowing: in a class body, a comprehension cannot see class-level names except the first iterable (`class C: xs = [1, 2]; ys = [x * k for x in xs]` fails if `k` is a class variable), because class bodies are not enclosing scopes. Move such code into a function or classmethod.'],
      c: ['tip', 'Comprehension variables do not leak. In class bodies, comprehensions cannot see other class variables.'], on: ['l'], note: '[x for x in range(3)]; x  → NameError (no leak)', m: ['LEGB', 'cells', 'scoped'] },
    { tag: 'SOLUTION', n: 'Closures as objects', h: 'Closures as lightweight objects',
      p: ['A closure is data (the cells) plus behaviour (the function), which is what an object is. For a single operation with private state, a closure is often simpler than a class: `def make_rate_limiter(max_calls, period): calls = deque(); def allow(): …; return allow`. The state is truly private: no attribute can be poked from outside.',
        'Choose a class when you need several operations on the state, introspection, pickling, or subclassing. Choose a closure for one function with private configuration (decorators are exactly this, module “Decorators Inside Out”).'],
      c: ['key', 'One behaviour + private state → closure. Several behaviours, inspection or inheritance → class.'], on: ['cell', 'l'], note: 'def make_limiter(n):\n    used = 0\n    def allow():\n        nonlocal used\n        used += 1\n        return used <= n\n    return allow', m: ['LEGB', 'cells', 'object'] },
    { tag: 'CONCEPT', n: 'Lifetime & memory', h: 'What closures keep alive',
      p: ['A closure keeps its cells, and therefore their objects, alive as long as the function object exists. Capturing a large object (a DataFrame, a model) in a callback that is stored in a long-lived registry keeps that object in memory indefinitely. Capture only what you need, or capture an identifier and look the object up when called.',
        'Closures also make objects harder to pickle (lambdas and nested functions cannot be pickled by the standard `pickle` module), which matters for `multiprocessing` (module “Concurrency & asyncio”): functions sent to worker processes must be defined at module top level.'],
      c: ['warn', 'Closures keep captured objects alive and are not picklable; mind both with callbacks and multiprocessing.'], on: ['cell'], note: 'registry.append(lambda: model.predict(x))   # model stays in memory while the lambda exists', m: ['LEGB', 'cells', 'lifetime'] },
    { tag: 'CASE', n: 'Debugging scope', h: 'Case: reading co_varnames, co_freevars and co_cellvars',
      p: ['When scope behaviour surprises you, ask the compiler. For the counter example: `counter.__code__.co_cellvars == ("n",)` (variables of `counter` that inner functions capture), `inc.__code__.co_freevars == ("n",)` (variables `inc` takes from outside), `inc.__code__.co_varnames == ()` (no locals of its own).',
        'This is precise, fast debugging, and mentioning it in an interview (“the compiler had already classified the name as local, you can see it in co_varnames”) signals real depth.'],
      c: ['tip', 'co_varnames = locals, co_cellvars = captured by inner functions, co_freevars = taken from outside.'], on: ['l', 'cell'], note: 'counter.__code__.co_cellvars → ("n",)   ·   inc.__code__.co_freevars → ("n",)', m: ['LEGB', 'cells', 'inspected'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: scope and closures',
      table: [['Rule', 'Detail'], ['LEGB', 'local → enclosing → global → built-in'], ['Locality', 'any assignment makes a name local (compile time)'], ['global/nonlocal', 'rebind module / enclosing variable'], ['Closures', 'capture cells (variables), read current values'], ['Late binding', 'freeze with default arg or partial'], ['Closures vs classes', 'one behaviour → closure; many → class']],
      c: ['tip', 'Next: first-class functions and functools.'], on: ['l', 'e', 'g', 'b', 'cell'], note: 'Names resolve at compile time; values are read at run time.', m: ['LEGB', 'cells', 'object'] },
  ],
  code: { title: 'PYTHON', src: `count = 0
def broken():
    try:
        print(count)
        count = 1          # makes count local for the WHOLE function
    except UnboundLocalError as e:
        print("UnboundLocalError:", e)
broken()

def counter():
    n = 0
    def inc():
        nonlocal n
        n += 1
        return n
    return inc

c1, c2 = counter(), counter()
c1(); c1(); c2()
print(c1.__closure__[0].cell_contents, c2.__closure__[0].cell_contents)
print(counter.__code__.co_cellvars, c1.__code__.co_freevars, c1.__code__.co_varnames)

late = [lambda: i for i in range(3)]
fixed = [lambda i=i: i for i in range(3)]
print([f() for f in late], [f() for f in fixed])

[x for x in range(3)]
print("x" in globals())    # False: comprehension variables do not leak` },
  quiz: [
    ['x = 1; def f(): print(x); x = 2. Calling f()…', ['Prints 1', 'UnboundLocalError', 'Prints 2'], 1, 'Assignment makes x local everywhere in f.'],
    ['What does a closure capture?', ['A copy of the value', 'The variable (a cell), read when called', 'Nothing'], 1, 'Hence late binding.'],
    ['[lambda: i for i in range(3)][0]() returns…', ['0', '2', 'Error'], 1, 'All share one i, which ends at 2.'],
  ] }),
/* == end scope-closures == */
/* == functools == */
'functools': lesson({
  learn: ['Treat functions as objects with attributes', 'Use partial and partialmethod', 'Use lru_cache/cache correctly (and know their limits)', 'Use singledispatch for type-based overloading', 'Use total_ordering and reduce', 'Know when operator and itertools beat lambdas'],
  met: ['Tools', 'Caching', 'Dispatch'],
  boxes: [['fo', 'Function objects', 'code', '__name__, __dict__, …'], ['partial', 'partial', 'cut', 'pre-fill arguments'], ['cache', 'lru_cache', 'bolt', 'memoisation'], ['disp', 'singledispatch', 'route', 'overload by type'], ['ord', 'total_ordering', 'scale', '4 from 2']],
  steps: [
    { tag: 'SETUP', n: 'Functions are objects', h: 'Functions are objects like any other',
      p: ['A `def` statement creates a **function object** and binds it to a name. Like any object it can be passed as an argument, returned, stored in a dict, and given attributes. It carries metadata: `__name__`, `__qualname__`, `__doc__`, `__module__`, `__defaults__`, `__kwdefaults__`, `__annotations__`, `__code__` (the compiled bytecode) and `__closure__` (the cells).',
        'This “first-class” status is what makes strategies, callbacks, registries and decorators possible. `functools` is the standard toolbox for working with functions as values.'],
      c: ['key', 'Functions are objects: pass them, return them, store them, attach attributes.'], on: ['fo'], note: 'handlers = {"csv": to_csv, "json": to_json};  handlers[fmt](rows)', m: ['6 tools', '—', '—'] },
    { tag: 'CONCEPT', n: 'partial', h: 'functools.partial: pre-filling arguments',
      p: ['`partial(func, *args, **kwargs)` returns a callable that calls `func` with those arguments filled in plus whatever you pass later: `int_from_binary = partial(int, base=2); int_from_binary("1010") == 10`. It is clearer than a lambda for this purpose, it exposes `.func`, `.args` and `.keywords` for introspection, and unlike lambdas it can be pickled (if the function can).',
        'Typical uses: callbacks that need extra context (`button.on_click(partial(delete, item_id))`), adapting a function to an API that passes fewer arguments, and fixing the late-binding problem in loops. `partialmethod` does the same for methods defined in a class body.'],
      c: ['tip', 'Prefer partial over lambda for pre-filled arguments: clearer, introspectable, picklable.'], on: ['partial'], note: 'to_int = partial(int, base=2); to_int("1010") → 10   ·   partial(delete, item_id)', m: ['6 tools', '—', '—'] },
    { tag: 'THEORY', n: 'lru_cache', h: 'Theory: how lru_cache memoises',
      p: ['`@lru_cache(maxsize=128)` wraps a function with a dictionary from **arguments** to **results**. The key is built from the positional and keyword arguments, so every argument must be **hashable** (a list argument raises TypeError). When the cache is full, the **least recently used** entry is evicted. `@cache` (3.9+) is `lru_cache(maxsize=None)`: unbounded and slightly faster.',
        'The wrapper adds `cache_info()` (hits, misses, size) and `cache_clear()`. Classic use: turning exponential recursion into linear time (`fib(100)` instantly), and caching expensive pure computations such as parsing configuration or loading a tokenizer once.'],
      c: ['key', 'lru_cache keys on hashable arguments, evicts least recently used, exposes cache_info and cache_clear.'], on: ['cache'], note: '@cache\ndef fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)    # fib(100) is instant', m: ['6 tools', 'memo', '—'] },
    { tag: 'PROBLEM', n: 'Cache pitfalls', h: 'lru_cache pitfalls',
      p: ['**Methods**: `@lru_cache` on a method includes `self` in the key and holds a strong reference to every instance it saw, so instances are never garbage collected (a memory leak in long-running services). Prefer `@cached_property` for per-instance values, or a module-level cached function keyed by an ID. **Mutable results**: the cache returns the same object every time; if a caller mutates the returned list, the cached value is corrupted. Return tuples or copies.',
        '**Impure functions**: caching a function that reads time, files or a database returns stale data. **Thread safety**: `lru_cache` keeps its own state consistent under threads, but two threads may both compute the same missing value. Know these before saying “I’d just add lru_cache.”'],
      c: ['warn', 'lru_cache on methods leaks instances; cached mutable results can be corrupted; impure functions go stale.'], bad: ['cache'], note: 'class Svc:\n    @lru_cache        # keeps every Svc instance alive forever\n    def load(self, key): ...', m: ['6 tools', 'memo', 'careful'] },
    { tag: 'CONCEPT', n: 'singledispatch', h: 'singledispatch: overloading by type',
      p: ['`@singledispatch` turns a function into a **generic function** that chooses an implementation by the type of its **first argument**. Register implementations with `@fn.register` and a type annotation: `@to_json.register def _(value: datetime): return value.isoformat()`. Dispatch follows the MRO, so a registration for a base class also handles subclasses.',
        'It replaces long `if isinstance(x, A): … elif isinstance(x, B): …` chains with an **open** extension point: other modules can register new types without editing the original function (the Open/Closed principle from module “OOP Foundations”). `singledispatchmethod` does the same for methods (dispatching on the first argument after self).'],
      c: ['tip', 'singledispatch replaces isinstance chains with an extensible registry keyed by type.'], on: ['disp'], note: '@singledispatch\ndef render(x): return str(x)\n@render.register\ndef _(x: list): return ", ".join(map(render, x))', m: ['6 tools', 'memo', 'dispatch'] },
    { tag: 'CONCEPT', n: 'total_ordering & reduce', h: 'total_ordering, reduce and friends',
      p: ['`@total_ordering` fills in the missing rich comparisons: define `__eq__` and one of `__lt__`, `__le__`, `__gt__`, `__ge__`, and it derives the other three. It is convenient but slightly slower than writing them; `@dataclass(order=True)` is often the better option for simple field ordering.',
        '`reduce(fn, iterable, initial)` folds a sequence into one value (`reduce(operator.mul, nums, 1)` is a product). In most code a loop, `sum`, `math.prod`, `any`, `all`, `min`/`max` with `key=` are clearer; use `reduce` when the operation is genuinely a fold (merging dicts, composing functions).'],
      c: ['tip', 'total_ordering: define __eq__ + one comparison. reduce only for genuine folds; prefer sum/prod/any/all.'], on: ['ord'], note: '@total_ordering\nclass Version: def __eq__(...); def __lt__(...)   # gets <=, >, >= for free', m: ['6 tools', 'memo', 'dispatch'] },
    { tag: 'SOLUTION', n: 'operator module', h: 'operator.itemgetter, attrgetter, methodcaller',
      p: ['Instead of `key=lambda r: r["price"]` write `key=itemgetter("price")`; for multiple fields `itemgetter("category", "price")` returns a tuple, giving multi-key sorting. `attrgetter("customer.name")` follows dotted attributes; `methodcaller("strip")` calls a method. These are faster than equivalent lambdas (implemented in C) and their intent is obvious.',
        '`operator.add`, `operator.mul` and friends turn operators into functions for `reduce`, `map` and dispatch tables: `OPS = {"+": operator.add, "-": operator.sub}` then `OPS[symbol](a, b)`, a tiny interpreter with no if/elif.'],
      c: ['tip', 'itemgetter/attrgetter/methodcaller: faster and clearer than equivalent lambdas.'], on: ['fo'], note: 'sorted(rows, key=itemgetter("category", "price"))   ·   OPS = {"+": operator.add}', m: ['6 tools', 'memo', 'dispatch'] },
    { tag: 'THEORY', n: 'Higher-order', h: 'Theory: higher-order functions and composition',
      p: ['A **higher-order function** takes or returns functions: `map`, `filter`, `sorted(key=…)`, decorators, `partial`. Composition builds pipelines from small pure functions: `compose = lambda *fs: reduce(lambda f, g: lambda x: g(f(x)), fs)` then `clean = compose(str.strip, str.lower, normalise_spaces)`.',
        'Python is not a purely functional language (no tail-call optimisation, lambdas limited to one expression), but small pure functions composed together are easy to test and reuse. The Strategy and Command patterns (module “Design Patterns in Python”) are often just “pass a function” in Python.'],
      c: ['key', 'Higher-order functions and composition: small pure functions combined into pipelines.'], on: ['fo', 'partial'], note: 'clean = compose(str.strip, str.lower)   ·   strategy = PRICING[plan]; strategy(order)', m: ['6 tools', 'memo', 'composed'] },
    { tag: 'CASE', n: 'In practice', h: 'Case: a pluggable formatter with functools',
      p: ['Putting it together: a report exporter that formats values by type (`singledispatch`), sorts rows by several fields (`itemgetter`), caches an expensive lookup of currency rates per day (`lru_cache` on a module-level function keyed by date, not on a method), and wires callbacks with `partial`.',
        'Every piece is a standard tool; there are no custom frameworks. Code like this is what interviewers mean by “idiomatic Python”.'],
      c: ['tip', 'Idiomatic Python reaches for functools/operator before writing custom machinery.'], on: ['partial', 'cache', 'disp'], note: 'render = singledispatch(...) · sorted(key=itemgetter(...)) · @lru_cache rates(date) · partial(callback, id)', m: ['6 tools', 'memo', 'composed'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: functools',
      table: [['Tool', 'Use for'], ['partial', 'pre-filled arguments, callbacks'], ['lru_cache / cache', 'pure functions with hashable args'], ['cached_property', 'per-instance lazy values (not lru_cache on methods)'], ['singledispatch', 'extensible type-based dispatch'], ['total_ordering', 'derive comparisons'], ['operator.*getter', 'fast, clear keys']],
      c: ['tip', 'Next module: decorators inside out.'], on: ['fo', 'partial', 'cache', 'disp', 'ord'], note: 'Functions are values; functools is their toolbox.', m: ['6 tools', 'memo', 'composed'] },
  ],
  code: { title: 'PYTHON', src: `from functools import partial, lru_cache, cache, singledispatch, total_ordering, reduce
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
print(render([1, date(2025, 6, 1), [2, 3]]))

@total_ordering
class Version:
    def __init__(self, s): self.parts = tuple(map(int, s.split(".")))
    def __eq__(self, o): return self.parts == o.parts
    def __lt__(self, o): return self.parts < o.parts
print(Version("1.10.0") > Version("1.9.3"), Version("2.0") >= Version("2.0"))

rows = [{"cat": "b", "price": 3}, {"cat": "a", "price": 9}, {"cat": "a", "price": 2}]
print(sorted(rows, key=itemgetter("cat", "price")))
print(reduce(mul, [1, 2, 3, 4], 1))` },
  quiz: [
    ['@lru_cache on an instance method causes…', ['Faster methods only', 'Instances kept alive by the cache (leak)', 'A syntax error'], 1, 'self is part of the key.'],
    ['singledispatch chooses the implementation by…', ['The return type', 'The type of the first argument', 'All argument types'], 1, 'Single dispatch = first argument.'],
    ['total_ordering requires…', ['All six methods', '__eq__ and one of < <= > >=', 'Nothing'], 1, 'It derives the rest.'],
  ] }),
/* == end functools == */
};
