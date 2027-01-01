import { lesson } from '../mk.js';
export default {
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
};
