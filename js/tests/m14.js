export default {
/* == tricky-outputs == */
'tricky-outputs': [
  ["m", "Why does `def f(x=[])` accumulate values across calls?", ["A bug in CPython","The default list is created once at def time and shared","Lists are global","GC"], 1, "Write `x=None` and create the list inside the function."],
  ["m", "Why do lambdas created in a loop all return the last loop value?", ["Lambdas copy globals","Loops are lazy","GIL","They capture the variable, looked up at call time"], 3, "With `lambda i=i: i` the value is fixed in each round."],
  ["m", "`[[0] * 3] * 3` creates…", ["one row referenced three times","3 independent rows","a 9-element list","an error"], 0, "`[[0] * 3 for _ in range(3)]` makes three rows of their own."],
  ["m", "Why should you not write `a is b` to compare two numbers?", ["`is` only works with texts","`is` converts both to bool","Whether equal numbers are the same object is a detail of CPython and depends on the version","`is` is slower than =="], 2, "Small ints are shared: up to 256 in 3.14, up to 1024 in 3.15. `==` is always right."],
  ["m", "Why is `float(\"nan\") == float(\"nan\")` False?", ["Bug","Different types","Rounding","IEEE 754 defines NaN as unequal to everything, including itself"], 3, "To recognise it, take `math.isnan(x)`."],
  ["m", "Why does `{1: \"a\", True: \"b\"}` have one key?", ["Dict bug","True == 1 and hash(True) == hash(1)","Sorting","bool is a string"], 1, "For the dict they are equal. The first key stays, the value is replaced."],
  ["m", "What does `return` inside `finally` do to an exception from `try`?", ["Re-raises","Logs it","Swallows it","Wraps it"], 2, "The return wins over everything that was on its way. 3.14 warns about it."],
  ["m", "Why does `t[0] += [2]` raise but still modify t[0] when t is a tuple?", ["list.__iadd__ mutates first, then the tuple item assignment fails","Lucky","Tuples are mutable","GC"], 0, "So you get the error and the changed list as well."],
  ["m", "What is `1 < 2 > 1.5`?", ["Error","True: chained as (1 < 2) and (2 > 1.5)","False","1.5"], 1, "Each pair is compared, and the results are joined with and."],
  ["m", "What does `0 or [] or \"x\"` return?", ["True","False","[]","\"x\" (the first truthy operand)"], 3, "or gives back the first true value, not True."],
  ["m", "Why does `round(2.5)` return 2?", ["Banker’s rounding (round half to even)","Truncation","Float error","Bug"], 0, "In the exact middle it takes the even neighbour. For money take Decimal."],
  ["m", "Why is `round(2.675, 2)` 2.67?", ["Banker’s rounding","Bug","2.675 is stored as 2.67499999… in binary floating point","Truncation"], 2, "`Decimal(\"2.675\")` keeps the number exactly as it is written."],
  ["m", "Removing items from a list while iterating it…", ["works","raises always","copies the list","skips elements because later items shift left"], 3, "Build a new list instead, or run over a copy."],
  ["m", "Defining __eq__ without __hash__ makes instances…", ["hashable by id","unhashable","hashable by value","immutable"], 1, "Python sets `__hash__` to None, so that equal objects cannot have different hashes."],
  ["m", "In a diamond D(B, C), `super()` inside B refers to…", ["A","object","C (next in D’s MRO) when called on a D instance","B itself"], 2, "super() follows the MRO of the object: D, B, C, A."],
  ["o", `def f(x, acc=[]):
    acc.append(x)
    return acc
f(1)
print(f(2), f(3, []))`, ["[1, 2] [3]","[2] [3]","[1, 2, 3] [3]","[1, 2] [1, 2, 3]"], 0, "The default list is always the same one, but the 3 gets a list of its own."],
  ["o", `fs = [lambda: i for i in range(3)]
print([f() for f in fs], [(lambda i=i: i)() for i in range(3)])`, ["[0, 1, 2] [0, 1, 2]","[2, 2, 2] [0, 1, 2]","[2, 2, 2] [2, 2, 2]","[0, 1, 2] [2, 2, 2]"], 1, "In the second list the value is fixed in each round."],
  ["o", `x = 1
def f():
    try:
        return x
    finally:
        pass
def g():
    print(x)
    x = 2
try:
    g()
except UnboundLocalError:
    print(f(), "unbound")`, ["1","unbound","2 unbound","1 unbound"], 3, "In g the assignment makes x local, f only reads and takes the outer one."],
  ["o", `t = ([1],)
try:
    t[0] += [2]
except TypeError:
    print("TypeError", t)`, ["TypeError ([1, 2],)","TypeError ([1],)","([1, 2],)","TypeError"], 0, "The list is extended first, and only then does the assignment fail."],
  ["o", `g = (x * x for x in range(3))
print(sum(g), sum(g), list(g))`, ["5 5 [0, 1, 4]","5 0 [0, 1, 4]","5 0 []","TypeError"], 2, "After the first sum the generator is used up, without any error."],
  ["o", `print(round(0.5), round(1.5), round(2.5), round(-0.5))`, ["1 2 3 -1","0 1 2 0","1 2 2 -1","0 2 2 0"], 3, "In the exact middle the even neighbour wins. For -0.5 this is 0."],
  ["o", `xs = [2, 4, 6, 8]
for x in xs:
    xs.remove(x)
print(xs)`, ["[]","[4, 8]","[2, 4, 6, 8]","[8]"], 1, "After removing, everything moves up one place, and the loop jumps over it."],
  ["o", `d = {}
d[1] = "int"; d[1.0] = "float"; d[True] = "bool"
print(d, len(d))`, ["{1: 'int', 1.0: 'float', True: 'bool'} 3","{True: 'bool'} 1","{1: 'bool'} 1","{1.0: 'bool'} 1"], 2, "All three are equal and have the same hash. The first key stays."],
  ["o", `a = [1, 2, 3]
b = a
a = a + [4]
c = b
c += [5]
print(a, b)`, ["[1, 2, 3, 4] [1, 2, 3, 5]","[1, 2, 3, 4, 5] [1, 2, 3, 4, 5]","[1, 2, 3, 4] [1, 2, 3]","[1, 2, 3, 4, 5] [1, 2, 3, 5]"], 0, "`a + [4]` makes a new list, `+=` changes the one that b and c share."],
  ["o", `class A:
    x = []
    def add(self, v): self.x.append(v)
a, b = A(), A()
a.add(1); b.add(2)
b.x = [9]
print(a.x, b.x, A.x)`, ["[1] [9] []","[1, 2] [9] [1, 2]","[1, 2] [9] [9]","[9] [9] [9]"], 1, "append hits the list of the class. The assignment gives b its own list."],
  ["o", `def gen():
    try:
        yield 1
        yield 2
    finally:
        print("cleanup")
for v in gen():
    print(v)
    break
print("after")`, ["1\nafter","1\nafter\ncleanup","1\n2\ncleanup\nafter","1\ncleanup\nafter"], 3, "With break nobody holds the generator any more, so its finally runs at once in CPython."],
  ["o", `x = [1, 2, 3]
y = x
x *= 2
z = x
x = x * 2
print(len(y), len(z), len(x))`, ["6 6 12","3 6 12","6 12 12","3 3 12"], 0, "`*=` changes the list that y and z see as well, `x * 2` makes a new one."],
  ["t", "Walk through how you approach a “predict the output” question in an interview.", "Read the snippet slowly and identify suspicious constructs: default arguments, closures in loops, `is` comparisons, mutation through aliases, finally blocks, generators, class attributes, operator overloading, chained comparisons, float arithmetic. For each, recall the underlying rule (defaults evaluated once, closures look up variables at call time, `+=` calls `__iadd__`, etc.). Then trace execution step by step, tracking names and the objects they point to, writing intermediate state if needed. State the output and explain the rule. If unsure, say what you would check (e.g. small-int caching is implementation-defined). Interviewers value the reasoning more than the answer."],
  ["t", "Explain three distinct ways aliasing causes surprising output.", "(1) Shared mutable defaults: the default list is one object reused by every call. (2) Repeated references in containers: `[[0]*n]*m` and `dict.fromkeys(keys, [])` put the same inner list in every slot, so a change in one place shows everywhere. (3) Assignment creates aliases, not copies: `b = a` then `b.append(x)` or `b += [x]` mutates a as well, while `b = b + [x]` creates a new list and breaks the alias. The fix in each case is to create independent objects explicitly (None defaults, comprehensions, copies) and to know which operations mutate versus rebind."],
  ["t", "Why do floating-point results surprise people, and how should money be handled?", "Binary floating point cannot represent most decimal fractions exactly: 0.1 is stored as the nearest binary fraction, so `0.1 + 0.2 == 0.30000000000000004`, `round(2.675, 2) == 2.67`, and summing many values accumulates error. Python’s round also uses half-to-even. For money and other decimal quantities use `decimal.Decimal` constructed from strings, with explicit quantize and rounding mode (ROUND_HALF_UP if required by business rules), or store integer minor units (paise/cents). Compare floats with `math.isclose`, not ==."],
  ["t", "Explain why `x += y` can behave differently from `x = x + y`.", "`x = x + y` calls `__add__`, which creates a new object, and rebinds x; other references to the old object are unaffected. `x += y` first tries `__iadd__`, which for mutable types (lists, sets with |=, bytearray) mutates the object in place and returns it, so every alias sees the change; only if `__iadd__` is missing does Python fall back to `__add__` plus rebinding (immutable types like ints, strings, tuples). The tuple case shows both steps: `t[0] += [2]` mutates the list via `__iadd__`, then fails to assign into the tuple."],
  ["t", "Why must you never return from a finally block?", "A return (or break/continue) in finally overrides whatever was happening: it replaces the return value from try or except, and it silently discards any exception that was propagating, including KeyboardInterrupt or errors you need to see. Bugs disappear without trace and functions return values even when they failed. Python 3.14 adds a SyntaxWarning (PEP 765) for these statements in finally. Keep finally for cleanup only; compute return values in try/except/else."],
  ["t", "Describe the hash/eq-related tricks: NaN in lists, True/1 keys, and unhashable instances.", "Containers check identity before equality, so the same NaN object is found in a list even though NaN != NaN, while a different NaN object is not. Dict keys and set members are equal if their hashes match and they compare equal: True, 1 and 1.0 are equal with equal hashes, so they collapse into one key (keeping the first key object). Defining `__eq__` in a class without `__hash__` sets `__hash__` to None, making instances unhashable to protect the contract that equal objects must hash equally. These all follow from the rule: identity first, then hash, then equality."],
  ["t", "Why does modifying a list while iterating skip elements, and how do you avoid it?", "The list iterator keeps an index. When you remove the current element, every later element shifts one position left, so the next iteration’s index points past the element that moved into the current slot, which is therefore skipped. Inserting causes elements to be processed twice. Dicts and sets detect size changes and raise RuntimeError instead. Avoid by iterating over a copy (`for x in xs[:]`), building a new list (`xs = [x for x in xs if keep(x)]`), or iterating backwards by index when removing in place."],
  ["t", "Explain generator exhaustion with an example of a real bug.", "Generators, map, filter, zip and file objects are iterators: once consumed, they are empty. Real bug: `rows = (parse(l) for l in f)`; `total = sum(r.amount for r in rows)`; `count = len(list(rows))` returns 0 because the first pass consumed everything. Another: a function that checks `if any(...)` on an iterator and then iterates it again, missing the items consumed by any. Fix by materialising to a list when multiple passes are needed, recreating the generator, or computing all aggregates in one pass."],
  ["t", "What is the behaviour of class attributes vs instance attributes in trick questions?", "Reading `obj.attr` falls back to the class when the instance lacks the attribute, so a mutable class attribute (`items = []`) is shared by all instances and mutating it through any instance (`self.items.append`) affects everyone. Assigning `obj.attr = value` always creates or replaces an instance attribute, shadowing the class attribute for that instance only; `self.count += 1` reads the class value and writes an instance attribute. The correct patterns: per-instance state in __init__, explicit class-level updates via the class name or type(self)."],
  ["t", "How do short-circuit operators and truthiness lead to bugs?", "`and`/`or` return one of their operands and stop evaluating as soon as the result is known. `value = user_input or default` replaces legitimate falsy values (0, \"\", [], False) with the default, e.g. a timeout of 0 becomes 30. Truthiness checks like `if items:` treat empty and None the same, and `if obj:` can call `__len__` or `__bool__` with side effects (querysets) or raise (NumPy arrays). Use explicit comparisons: `value if value is not None else default`, `if items is None`, `if len(arr)`."],
  ["c", "Fix the classic traps", "Fix `make_callbacks(n)` (late binding: callback i must return i), `add_tag(tag, tags=[])` (mutable default: fresh list per call when not given), and `grid(r, c)` (aliasing: independent rows).", `def make_callbacks(n):
    return [lambda: i for i in range(n)]

def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags

def grid(r, c):
    return [[0] * c] * r`, `assert [f() for f in make_callbacks(3)] == [0, 1, 2]
assert add_tag("a") == ["a"] and add_tag("b") == ["b"]
mine = ["x"]
assert add_tag("y", mine) is mine and mine == ["x", "y"]
g = grid(2, 2); g[0][0] = 1
assert g == [[1, 0], [0, 0]]`, `def make_callbacks(n):
    return [lambda i=i: i for i in range(n)]

def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags

def grid(r, c):
    return [[0] * c for _ in range(r)]`],
  ["c", "Money rounding done right", "Write `split_bill(total, people)` taking a string amount like \"100.00\" and returning a list of `Decimal` shares (2 decimal places) that sum exactly to the total, distributing leftover paise one by one to the first people. Use `decimal`, never float.", `def split_bill(total, people):
    share = round(float(total) / people, 2)
    return [share] * people`, `from decimal import Decimal
s = split_bill("100.00", 3)
assert s == [Decimal("33.34"), Decimal("33.33"), Decimal("33.33")] and sum(s) == Decimal("100.00")
assert split_bill("0.05", 2) == [Decimal("0.03"), Decimal("0.02")]
assert all(isinstance(x, Decimal) for x in split_bill("10", 4))`, `from decimal import Decimal, ROUND_DOWN

def split_bill(total, people):
    total = Decimal(total).quantize(Decimal("0.01"))
    base = (total / people).quantize(Decimal("0.01"), rounding=ROUND_DOWN)
    shares = [base] * people
    leftover = int((total - base * people) / Decimal("0.01"))
    for i in range(leftover):
        shares[i] += Decimal("0.01")
    return shares`],
  ["c", "Safe removal while iterating", "Write `remove_matching(items, pred)` that removes every item satisfying `pred` **in place** (the same list object must be mutated) and returns the number removed. Do not skip elements.", `def remove_matching(items, pred):
    n = 0
    for x in items:
        if pred(x):
            items.remove(x)
            n += 1
    return n`, `xs = [2, 4, 6, 8, 1]
ref = xs
assert remove_matching(xs, lambda v: v % 2 == 0) == 4 and xs == [1] and xs is ref
ys = ["a", "a", "b", "a"]
assert remove_matching(ys, lambda v: v == "a") == 3 and ys == ["b"]`, `def remove_matching(items, pred):
    before = len(items)
    items[:] = [x for x in items if not pred(x)]
    return before - len(items)`],
  ["m", "`class Cart: items = []`. Why does `a.items.append(\"x\")` also change `b.items`?", ["append copies into all objects","a and b are the same object","The list belongs to the class; both objects find the same one there","Lists are always global"], 2, "Only an assignment to self.items in `__init__` gives each object a list of its own."],
  ["m", "`class Counter: n = 0`. After `a.n += 1`, where is the 1?", ["In the class, so every object sees it","In both","Nowhere, it raises an error","In the object a; the class still has 0"], 3, "It is read from the class and written into the object."],
  ["m", "Which object does `except ValueError as e` leave under the name `e` after the block?", ["The exception","Nothing: the name is deleted","None","The traceback"], 1, "Otherwise exception, traceback and frame would hold on to each other. Keep it under another name."],
  ["m", "`x = 1` stands at the top. In a function you find `print(x)` and later `x = 2`. What happens?", ["It prints 1","It prints 2","UnboundLocalError: x is local in the whole function","NameError, because x is not global"], 2, "This is decided when compiling, not when the line runs."],
  ["m", "What does `False == False in [False]` mean?", ["`(False == False) and (False in [False])`","`(False == False) in [False]`","`False == (False in [False])`","It is a SyntaxError"], 0, "in and == form a chain like `a < b < c`. So the result is True."],
],
/* == end tricky-outputs == */
/* == build-plugin-system == */
'build-plugin-system': [
  ["m", "Core idea of an event-driven plugin system?", ["Plugins edit core code","Core publishes events and exposes contracts; plugins register handlers","One giant module","Shared globals"], 1, "So a new plugin needs no change in the core, not even one line."],
  ["m", "Why are events often frozen dataclasses?", ["Speed","Pickling only","Required","So one handler cannot mutate what the next sees"], 3, "Whoever wants to change something returns a new event, openly."],
  ["m", "Which typing construct suits a plugin contract without inheritance?", ["Protocol (optionally runtime_checkable)","ABC","NewType","TypedDict"], 0, "Whoever has the right methods fits, without inheriting from your class."],
  ["m", "How do installed packages announce plugins?", ["Editing your config","Env vars","Entry point groups in their pyproject.toml","sys.path"], 2, "The host finds them with `entry_points(group=...)`, without knowing them."],
  ["m", "A registration decorator for handlers should return…", ["a wrapper always","None","the bus","the original function unchanged"], 3, "It only takes note. So the function can be called and tested as before."],
  ["m", "Why walk `type(event).__mro__` during dispatch?", ["Speed","So handlers for base event classes also receive subclass events","Required","Sorting"], 1, "So a log can listen to Event and hears everything."],
  ["m", "One plugin raises during dispatch. The host should…", ["crash","retry forever","catch per handler, log with plugin name, continue (maybe circuit-break)","ignore silently"], 2, "The order of a customer must not fail because of the statistics."],
  ["m", "Which exceptions must plugin isolation NOT swallow?", ["BaseException types like KeyboardInterrupt and CancelledError","ValueError","KeyError","RuntimeError"], 0, "So catch Exception and not BaseException, or nobody can stop the program."],
  ["m", "Async handlers run concurrently in a TaskGroup should…", ["share one try/except outside","each be wrapped with their own timeout and try/except so one failure does not cancel others","run sequentially","use threads"], 1, "In a TaskGroup one error that gets out cancels all the others."],
  ["m", "What does an api_version field on plugins enable?", ["Speed","Sorting","Pickling","Refusing or adapting incompatible plugins at load time"], 3, "Better a clear sentence at the start than a missing method later on."],
  ["m", "Why pass a Context object to plugin setup?", ["Plugins get a small controlled API instead of reaching into globals; tests pass fakes","Speed","Required by Python","Logging only"], 0, "You decide what a plugin may touch, and a test hands in a fake."],
  ["m", "Teardown order of plugins should be…", ["random","alphabetical","reverse of setup order (ExitStack)","same as setup"], 2, "What was started last may still need what was started before it."],
  ["m", "Plugin dependencies (“requires storage”) are resolved with…", ["random order","alphabetical","threads","topological sort, failing clearly on cycles"], 3, "`graphlib.TopologicalSorter` does this and reports circles."],
  ["m", "Is it safe to load plugins from user uploads?", ["Yes with eval restrictions","No: in-process plugins run arbitrary code; isolate untrusted extensions out of process","Yes with __builtins__ removed","Yes in 3.12"], 1, "Importing alone already runs its code, with all your rights."],
  ["m", "Which library is pytest’s plugin manager?", ["blinker","stevedore","pluggy","click"], 2, "It knows specifications, implementations and the order of the calls."],
  ["m", "Which Flask-related library provides signals?", ["blinker","pluggy","celery","attrs"], 0, "Signals with the Observer pattern, small and without plugins to install."],
  ["m", "Veto hooks (before_delete) differ from notification hooks because…", ["they are async","handlers can stop the operation (chain of responsibility)","they run last","no difference"], 1, "The name should show it: before_ may forbid, after_ only hears of it."],
  ["m", "A circuit breaker on a plugin means…", ["restart the app","retry faster","log only","disable a repeatedly failing plugin for a while"], 3, "So a broken plugin does not cost time and log lines for ever."],
  ["m", "Contract tests for plugins are…", ["a shared test suite every plugin implementation must pass","unit tests of the host","performance tests","end-to-end tests"], 0, "The host delivers them, and every author can run them."],
  ["m", "Why make plugin discovery deterministic?", ["Speed","Required","Reproducible behaviour, ordering and debugging across machines","Memory"], 2, "Otherwise the order depends on what the file system returns."],
  ["o", `from dataclasses import dataclass, FrozenInstanceError
@dataclass(frozen=True)
class OrderPlaced:
    order_id: int
e = OrderPlaced(1)
try:
    e.order_id = 2
except FrozenInstanceError:
    print("events are immutable", e)`, ["OrderPlaced(order_id=2)","AttributeError","None","events are immutable OrderPlaced(order_id=1)"], 3, "Nobody can change an event for those who come after."],
  ["o", `class Bus:
    def __init__(self): self.subs = {}
    def on(self, kind, priority=0):
        def deco(fn):
            self.subs.setdefault(kind, []).append((priority, fn)); return fn
        return deco
    def emit(self, e):
        hs = [h for c in type(e).__mro__ for h in self.subs.get(c, [])]
        return [fn(e) for _, fn in sorted(hs, key=lambda p: -p[0])]
class Event: pass
class Paid(Event): pass
bus = Bus()
@bus.on(Event, priority=1)
def audit(e): return "audit"
@bus.on(Paid, priority=5)
def receipt(e): return "receipt"
print(bus.emit(Paid()), bus.emit(Event()), receipt(None))`, ["['audit', 'receipt'] ['audit'] receipt","['receipt', 'audit'] ['audit'] receipt","['receipt'] [] receipt","TypeError"], 1, "Paid is also an Event, so audit hears it. And receipt is still an ordinary function."],
  ["o", `handlers = [lambda e: e * 2, lambda e: 1 / 0, lambda e: e + 1]
results, failures = [], []
for i, h in enumerate(handlers):
    try:
        results.append(h(5))
    except Exception as ex:
        failures.append((i, type(ex).__name__))
print(results, failures)`, ["[10]","ZeroDivisionError","[10, 6] [(1, 'ZeroDivisionError')]","[10, None, 6] []"], 2, "The error stays with the one handler, and the third runs all the same."],
  ["o", `from typing import Protocol, runtime_checkable
@runtime_checkable
class Plugin(Protocol):
    name: str
    def setup(self, ctx) -> None: ...
class Good:
    name = "good"
    def setup(self, ctx): pass
class Bad:
    def setup(self, ctx): pass
print(isinstance(Good(), Plugin), isinstance(Bad(), Plugin))`, ["True False","True True","False False","TypeError"], 0, "Bad has no name. The check looks whether everything is there, not whether the types fit."],
  ["o", `from contextlib import ExitStack
log = []
class P:
    def __init__(self, n): self.n = n
    def setup(self): log.append("setup " + self.n)
    def teardown(self): log.append("teardown " + self.n)
with ExitStack() as stack:
    for p in [P("a"), P("b")]:
        p.setup(); stack.callback(p.teardown)
    log.append("run")
print(log)`, ["['setup a', 'setup b', 'run', 'teardown a', 'teardown b']","['setup a', 'setup b', 'run', 'teardown b', 'teardown a']","['run']","TypeError"], 1, "What was started last is stopped first, as with a stack."],
  ["o", `import importlib.metadata as md
eps = [md.EntryPoint(name=n, value=v, group="app.plugins") for n, v in [("b", "json:loads"), ("a", "json:dumps")]]
loaded = {ep.name: ep.load() for ep in sorted(eps, key=lambda e: e.name)}
print(list(loaded), loaded["a"]({"x": 1}))`, ["['b', 'a'] {\"x\": 1}","['a', 'b'] {'x': 1}","ImportError","['a', 'b'] {\"x\": 1}"], 3, "Sorted by name, so the order is the same on every computer."],
  ["o", `from graphlib import TopologicalSorter
deps = {"analytics": {"storage"}, "storage": set(), "email": {"storage", "templates"}, "templates": set()}
print(list(TopologicalSorter(deps).static_order())[:2])`, ["['storage', 'templates']","['analytics', 'email']","['templates', 'storage']","CycleError"], 0, "Both need nothing, so they come before those that need them."],
  ["o", `from graphlib import TopologicalSorter, CycleError
try:
    list(TopologicalSorter({"a": {"b"}, "b": {"a"}}).static_order())
except CycleError:
    print("cycle detected")`, ["['a', 'b']","[]","cycle detected","KeyError"], 2, "A circle can never be started, and this says so clearly."],
  ["o", `import asyncio
async def ok(e): return "ok"
async def bad(e): raise ValueError("boom")
async def slow(e): await asyncio.sleep(1); return "slow"
async def safe(h, e):
    try:
        async with asyncio.timeout(0.05):
            return await h(e)
    except Exception as ex:
        return type(ex).__name__
async with asyncio.TaskGroup() as tg:
    ts = [tg.create_task(safe(h, 1)) for h in (ok, bad, slow)]
print([t.result() for t in ts])`, ["['ok']","ValueError","['ok', 'ValueError', 'slow']","['ok', 'ValueError', 'TimeoutError']"], 3, "Each has its own time limit and its own except, so nobody pulls the others down."],
  ["o", `fails = {}
def run(plugin, fn, limit=2):
    if fails.get(plugin, 0) >= limit: return "skipped"
    try:
        return fn()
    except Exception:
        fails[plugin] = fails.get(plugin, 0) + 1
        return "failed"
print([run("x", lambda: 1 / 0) for _ in range(4)], run("y", lambda: "ok"))`, ["['failed', 'failed', 'failed', 'failed'] ok","['failed', 'failed', 'skipped', 'skipped'] ok","['failed', 'skipped', 'skipped', 'skipped'] ok","ZeroDivisionError"], 1, "After two failures x is switched off. y is not affected."],
  ["o", `class Ctx:
    def __init__(self, config): self._config = config
    def config_for(self, name): return dict(self._config.get(name, {}))
ctx = Ctx({"email": {"host": "smtp"}})
c = ctx.config_for("email")
c["host"] = "hacked"
print(ctx.config_for("email"), ctx.config_for("none"))`, ["{'host': 'hacked'} {}","KeyError","{'host': 'smtp'} {}","{} {}"], 2, "The context hands out a copy, so the plugin cannot change the original."],
  ["o", `VERSION = 2
plugins = [("a", 2), ("b", 1), ("c", 2)]
loaded = [n for n, v in plugins if v == VERSION]
rejected = [n for n, v in plugins if v != VERSION]
print(loaded, rejected)`, ["['a', 'c'] ['b']","['a', 'b', 'c'] []","['b'] ['a', 'c']","[] ['a', 'b', 'c']"], 0, "Only those with the right version are loaded, the others are named."],
  ["t", "Design an event-driven plugin system end to end.", "Contracts: frozen dataclass events, a Plugin Protocol (name, api_version, setup(ctx), teardown()), and a small Context API (config_for, logger, bus, http client). Registration: plugins subscribe handlers with `@bus.on(EventType, priority=...)` decorators that return the original function. Discovery: entry points (`importlib.metadata.entry_points(group=\"app.plugins\")`) for installed packages or a config list for in-repo ones; load deterministically, validate protocol and api_version, resolve declared dependencies topologically, call setup in order and register teardown in an ExitStack. Dispatch: MRO-aware handler lookup, priority ordering, per-handler isolation (catch Exception, log with plugin name, metrics, circuit breaker), async variant with TaskGroup and per-handler timeouts. Testing: contract test suite, fake context, fresh bus per test."],
  ["t", "How do you isolate failures caused by plugins?", "Wrap each handler invocation in try/except Exception (never BaseException), logging the plugin name, event type and traceback, incrementing failure metrics, and continuing with remaining handlers. Track consecutive failures per plugin and open a circuit (skip the plugin) after a threshold, with periodic retries. Apply timeouts (easy for async handlers via asyncio.timeout; for sync handlers consider running them in a thread pool with timeouts). Validate plugins at load time to fail early. For truly untrusted plugins, run them out of process (subprocess, container, WebAssembly) with restricted permissions and communicate via messages."],
  ["t", "Compare decorator registration, __init_subclass__ registration and entry points for plugins.", "Decorator registration (`@bus.on(Event)` or `@register(\"csv\")`) is explicit at the definition site, works for functions and classes, and allows metadata arguments; it requires the module to be imported. `__init_subclass__` registers every subclass of a base automatically, good for class-based plugins with configuration keywords; equally import-dependent. Entry points are declared in package metadata, so the host discovers installed plugins without importing everything or knowing their module names; they connect separately distributed packages. Typical combination: entry points to find and import plugin modules, and decorators or `__init_subclass__` inside those modules to register specific handlers."],
  ["t", "How do you version a plugin API?", "Treat it as a public API: define an explicit `api_version` integer (or semantic version) in the plugin contract; the host declares the versions it supports and refuses or adapts plugins outside that range, with clear error messages. Evolve events by adding optional fields (backwards compatible), never removing or renaming fields without a deprecation period; introduce new event types rather than changing semantics of existing ones; provide adapters for old plugin versions where practical. Document the contract, publish a changelog and a contract test suite, and keep the surface small to limit breaking changes."],
  ["t", "How do synchronous and asynchronous plugins coexist in one host?", "Detect at registration whether a handler is a coroutine function. In an async host, `publish_async` runs async handlers concurrently (TaskGroup with per-handler timeouts and error isolation) and runs sync handlers either inline (if fast) or via `asyncio.to_thread` (if they may block). In a sync host, async handlers require running an event loop (asyncio.run per publish is expensive) or a dedicated loop thread with run_coroutine_threadsafe. Pick one primary mode for the host and document what plugin authors should write; offer both publish and publish_async only if necessary."],
  ["t", "What are the security considerations for plugin systems?", "In-process plugins execute arbitrary code with the host’s permissions: they can read secrets, modify global state, open network connections and monkeypatch the host. So only load plugins from trusted sources: pinned and reviewed dependencies, allow-lists of entry point names, signed packages where possible. Do not import modules from user-controlled paths. For third-party or user-supplied extensions, use isolation: separate processes with limited OS permissions, containers, WebAssembly runtimes, or remote services with an API, plus resource limits (CPU, memory, time). Restricted-builtins tricks are not a sandbox."],
  ["t", "How do you test a plugin system?", "Host tests: a fresh bus per test; fake plugins covering success, exceptions, slow handlers, wrong api_version, missing protocol members, dependency cycles; assertions on dispatch order, isolation (other handlers still run), circuit breaker behaviour and teardown order. Plugin tests: instantiate the plugin with a fake Context, publish events directly, assert outcomes on fakes (mailer outbox, repository). Contract tests: a reusable suite (shipped as a pytest plugin) that every plugin implementation must pass. Add integration tests that load real plugins through entry points in a test environment."],
  ["t", "Compare building your own plugin system with pluggy or blinker.", "pluggy (used by pytest, tox, datasette) defines hook specifications and implementations with markers, supports ordering (tryfirst/trylast), hook wrappers around other implementations, first-result semantics and plugin registration/unregistration: a mature choice for extensible applications. blinker provides simple named signals (observer pattern) for in-process notifications (Flask). A custom system offers full control (typed events, async dispatch, specific isolation and lifecycle) but must be designed, tested and maintained. Choose existing libraries unless your requirements (typing, async, isolation) clearly exceed them."],
  ["t", "How do the course topics come together in a plugin system?", "Data model and attribute lookup (Protocols, MRO-aware dispatch), decorators (registration returning the original function), class hooks (`__init_subclass__` registries), descriptors and dataclasses (frozen events, value objects), design patterns (observer, registry, chain of responsibility for veto hooks, strategy for plugins), import system and packaging (entry points, importlib), typing (Protocols, generics, ParamSpec for typed decorators), concurrency (TaskGroup, timeouts, cancellation), exceptions (isolation, ExceptionGroups, notes), context managers (ExitStack teardown) and testing (fakes, contract tests). Being able to connect these in a design discussion is exactly what senior interviews probe."],
  ["c", "Typed event bus with isolation", "Write `EventBus` with `on(kind, priority=0)` decorator (returns the function), `publish(event)` that runs handlers for the event class and its bases (MRO order, then by descending priority, ties in registration order), isolates exceptions (records `(handler_name, exception_type_name)` in `bus.errors`), and returns the list of results from successful handlers.", `class EventBus:
    def __init__(self):
        self.handlers = {}
        self.errors = []
    def on(self, kind, priority=0):
        def deco(fn):
            self.handlers[kind] = fn
        return deco
    def publish(self, event):
        return [self.handlers[type(event)](event)]`, `class Event: pass
class OrderPlaced(Event):
    def __init__(self, oid): self.oid = oid
bus = EventBus()
@bus.on(Event)
def audit(e): return "audit"
@bus.on(OrderPlaced, priority=10)
def receipt(e): return f"receipt {e.oid}"
@bus.on(OrderPlaced)
def boom(e): raise RuntimeError
@bus.on(OrderPlaced)
def stats(e): return "stats"
assert bus.publish(OrderPlaced(7)) == ["receipt 7", "stats", "audit"], bus.publish(OrderPlaced(7))
assert ("boom", "RuntimeError") in bus.errors
assert bus.publish(Event()) == ["audit"] and receipt(OrderPlaced(1)) == "receipt 1"`, `class EventBus:
    def __init__(self):
        self._handlers = {}
        self._seq = 0
        self.errors = []
    def on(self, kind, priority=0):
        def deco(fn):
            self._seq += 1
            self._handlers.setdefault(kind, []).append((priority, self._seq, fn))
            return fn
        return deco
    def publish(self, event):
        results = []
        for cls in type(event).__mro__:
            for _, _, fn in sorted(self._handlers.get(cls, []), key=lambda t: (-t[0], t[1])):
                try:
                    results.append(fn(event))
                except Exception as e:
                    self.errors.append((fn.__name__, type(e).__name__))
        return results`],
  ["c", "Plugin loader with dependencies and teardown", "Write `start_plugins(plugins)` where each plugin has `name`, `requires` (tuple of names), `setup(log)` and `teardown(log)`. Start them in dependency order (alphabetical among independent plugins), raising `RuntimeError` mentioning \"cycle\" on cycles and \"missing\" for unknown requirements. Return a function `stop()` that tears them down in reverse start order. `log` is a list passed to every call.", `def start_plugins(plugins, log):
    for p in plugins:
        p.setup(log)
    def stop():
        pass
    return stop`, `class P:
    def __init__(self, name, requires=()): self.name, self.requires = name, requires
    def setup(self, log): log.append("up " + self.name)
    def teardown(self, log): log.append("down " + self.name)
log = []
stop = start_plugins([P("email", ("storage", "templates")), P("templates"), P("storage")], log)
assert log == ["up storage", "up templates", "up email"], log
stop()
assert log[3:] == ["down email", "down templates", "down storage"]
for bad, word in [([P("a", ("b",)), P("b", ("a",))], "cycle"), ([P("a", ("zzz",))], "missing")]:
    try:
        start_plugins(bad, []); raise AssertionError
    except RuntimeError as e:
        assert word in str(e)`, `from graphlib import TopologicalSorter, CycleError

def start_plugins(plugins, log):
    by_name = {p.name: p for p in plugins}
    for p in plugins:
        for r in p.requires:
            if r not in by_name:
                raise RuntimeError(f"missing dependency {r!r} for {p.name!r}")
    ts = TopologicalSorter({p.name: set(p.requires) for p in plugins})
    try:
        ts.prepare()
    except CycleError as e:
        raise RuntimeError("cycle: " + " -> ".join(e.args[1])) from None
    order = []
    while ts.is_active():
        ready = sorted(ts.get_ready())
        for name in ready:
            order.append(name)
            ts.done(name)
    started = []
    for name in order:
        by_name[name].setup(log)
        started.append(by_name[name])
    def stop():
        for p in reversed(started):
            p.teardown(log)
    return stop`],
  ["c", "Async publish with timeouts", "Write `async def publish_async(handlers, event, timeout)` running all handlers (each `async def h(event)`) concurrently, giving each its own timeout, and returning a list of `(handler_name, status, value)` in handler order where status is \"ok\" (value = result), \"timeout\" (value None) or \"error\" (value = exception type name). One failure must not cancel the others.", `import asyncio

async def publish_async(handlers, event, timeout):
    return [(h.__name__, "ok", await h(event)) for h in handlers]`, `import asyncio, time
async def fast(e): return e * 2
async def broken(e): raise KeyError
async def slow(e):
    await asyncio.sleep(1)
    return "late"
t = time.perf_counter()
r = await publish_async([fast, broken, slow], 5, timeout=0.05)
assert r == [("fast", "ok", 10), ("broken", "error", "KeyError"), ("slow", "timeout", None)], r
assert time.perf_counter() - t < 0.5`, `import asyncio

async def publish_async(handlers, event, timeout):
    async def run(h):
        try:
            async with asyncio.timeout(timeout):
                return (h.__name__, "ok", await h(event))
        except TimeoutError:
            return (h.__name__, "timeout", None)
        except Exception as e:
            return (h.__name__, "error", type(e).__name__)
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(run(h)) for h in handlers]
    return [t.result() for t in tasks]`],
  ["t", "What kinds of events does a plugin system need, and what happens in each case if a handler crashes?", "Three kinds. A notification (after_save) only tells what has happened: all handlers run, return values are ignored, and a crash is caught per handler, logged with the name of the plugin, and the next one runs. A change (before_render) goes from hand to hand: each handler returns a new event, usually with dataclasses.replace; if one crashes, the host goes on with the last good event. A veto (before_delete) asks for permission: a handler says no with an exception of its own that carries a reason, and the bus must not treat it as an error. If a veto handler really crashes, this must be decided beforehand: a fraud or permission check should fail closed (no), a check of convenience may fail open. Names such as before_ and after_ show the kind, and priorities fix the order."],
],
/* == end build-plugin-system == */
/* == build-lru-cache == */
'build-lru-cache': [
  ["m", "Which data structures give O(1) get and put for an LRU cache?", ["A list","A hash map plus a doubly linked list","A heap","A sorted list"], 1, "The dict finds the node, and the list changes the order with a few arrows."],
  ["m", "Why does each linked-list node store its key?", ["For hashing","For printing","Not needed","To delete the map entry when evicting from the tail"], 3, "When evicting you come from the list, and the dict entry has to go as well."],
  ["m", "Why use sentinel head/tail nodes?", ["They remove empty-list and boundary special cases","Speed only","Required by Python","Memory"], 0, "Every real node then always has two neighbours."],
  ["m", "Which OrderedDict methods implement LRU?", ["sort and pop","insert and remove","move_to_end and popitem(last=False)","append and pop"], 2, "Inside there is the same thing: a dict and a linked list, both steps O(1)."],
  ["m", "Does `get` update recency in an LRU cache?", ["No","Only on misses","Only with TTL","Yes, a read counts as a use"], 3, "Ask anyway in the interview. It shows that you have seen the question."],
  ["m", "What does put on an existing key do?", ["Duplicates","Updates the value and marks it most recently used without eviction","Evicts","Ignores"], 1, "The number of entries stays the same, so nobody has to go."],
  ["m", "Main thread-safety issue in an LRU cache?", ["None","Hash collisions","Concurrent pointer updates corrupt the list; protect get/put with a lock","GIL"], 2, "Even get changes the order, so it needs the lock as well."],
  ["m", "Thundering herd / cache stampede means…", ["Many concurrent misses for the same key all recompute","Too many hits","Evictions","TTL expiry"], 0, "Let one fetch it, while the others wait for its Future."],
  ["m", "Lazy TTL expiry means…", ["A background thread deletes entries","Expired entries are detected and removed when accessed","No expiry","Expiry at restart"], 1, "In addition you can clear up from time to time, so that they do not take up memory."],
  ["m", "How to cache a legitimate None result?", ["Not possible","Store \"None\"","Raise","Use a sentinel object to distinguish missing from cached None"], 3, "`MISSING = object()` cannot be confused with any real value."],
  ["m", "Token bucket allows…", ["bursts up to capacity while enforcing an average rate","no bursts","fixed windows only","unlimited rate"], 0, "The reserve allows a short burst, the rate holds in the long run."],
  ["m", "Why is a fixed-window rate limiter imprecise?", ["Too slow","Memory","Clients can send up to 2N requests around a window boundary","Clock skew only"], 2, "N at the end of one window and N at the start of the next."],
  ["m", "Which clock should a rate limiter use?", ["time.time","datetime.now","random","time.monotonic (never jumps backwards)"], 3, "Ordinary time may be set back or forward, for example by NTP."],
  ["m", "How do you rate-limit across multiple servers?", ["Local dicts","Shared state, e.g. Redis with an atomic Lua script","Threads","Sleep"], 1, "The script reads and writes in one go, so nobody gets in between."],
  ["m", "Per-user limiter dicts must be…", ["unbounded","sorted","bounded (e.g. an LRU of buckets) to avoid memory growth","global"], 2, "Otherwise each new user leaves a bucket behind for ever."],
  ["m", "Differential testing of an LRU means…", ["comparing random operations against a simple reference implementation","testing twice","testing different versions","testing threads"], 0, "It finds wrong arrows that no test written by hand would think of."],
  ["m", "Weakness of LRU for scans?", ["None","A one-time scan of many keys evicts all hot entries","Too slow","Memory"], 1, "A report that reads everything once is enough for that."],
  ["m", "What does functools.lru_cache add that a dict cache lacks?", ["Persistence","TTL","Thread pools","Bounded size with LRU eviction, cache_info and cache_clear"], 3, "But it knows no expiry. You must add that yourself."],
  ["m", "Complexity of OrderedDict.move_to_end?", ["O(1)","O(n)","O(log n)","O(n log n)"], 0, "Only a few arrows are changed, however long the list is."],
  ["m", "Retry-After for a token bucket rejection equals…", ["always 1s","capacity / rate","(cost - tokens) / rate seconds","0"], 2, "This is the time until enough tokens have been refilled."],
  ["o", `from collections import OrderedDict
d = OrderedDict.fromkeys("abc")
d.move_to_end("a")
d.popitem(last=False)
print(list(d))`, ["['a', 'b', 'c']","['b', 'c']","['b', 'a']","['c', 'a']"], 3, "After a has moved to the end, b is the oldest and goes."],
  ["o", `from functools import lru_cache
@lru_cache(maxsize=2)
def f(x): return x * 2
f(1); f(2); f(1); f(3); f(2)
print(f.cache_info().hits, f.cache_info().misses, f.cache_info().currsize)`, ["2 3 2","1 4 2","1 3 3","0 5 2"], 1, "1 and 2 miss, 1 hits, 3 misses and throws out 2, so 2 misses again."],
  ["o", `class Node:
    __slots__ = ("k", "prev", "next")
    def __init__(self, k=None): self.k, self.prev, self.next = k, None, None
head, tail = Node(), Node()
head.next, tail.prev = tail, head
def push_front(n):
    n.prev, n.next = head, head.next
    head.next.prev = n; head.next = n
for k in "abc": push_front(Node(k))
out, n = [], head.next
while n is not tail: out.append(n.k); n = n.next
print(out, tail.prev.k)`, ["['a', 'b', 'c'] c","['c', 'b', 'a'] c","['c', 'b', 'a'] a","TypeError"], 2, "New ones come to the front. The oldest stands in front of tail."],
  ["o", `now = [0.0]
tokens, last, rate, cap = 3.0, 0.0, 2.0, 3.0
def allow():
    global tokens, last
    tokens = min(cap, tokens + (now[0] - last) * rate); last = now[0]
    if tokens >= 1: tokens -= 1; return True
    return False
r = [allow() for _ in range(4)]
now[0] = 0.5
print(r, allow(), allow())`, ["[True, True, True, False] True False","[True, True, True, True] True True","[True, True, True, False] False False","[True, False, False, False] True True"], 0, "Half a second at a rate of 2 makes exactly one token."],
  ["o", `MISSING = object()
cache = {"k": None}
v = cache.get("k", MISSING)
print(v is MISSING, v, cache.get("x", MISSING) is MISSING)`, ["True None True","False None True","False None False","KeyError"], 1, "Only a sentinel can tell “None is stored” from “nothing is there”."],
  ["o", `import time
class TTL:
    def __init__(self, ttl, clock): self.ttl, self.clock, self.d = ttl, clock, {}
    def put(self, k, v): self.d[k] = (v, self.clock() + self.ttl)
    def get(self, k):
        hit = self.d.get(k)
        if hit is None or hit[1] <= self.clock():
            self.d.pop(k, None); return None
        return hit[0]
t = [0]
c = TTL(10, lambda: t[0])
c.put("a", 1)
t[0] = 5; r1 = c.get("a")
t[0] = 10; r2 = c.get("a")
print(r1, r2, c.d)`, ["1 1 {'a': (1, 10)}","None None {}","1 None {'a': (1, 10)}","1 None {}"], 3, "At 10 it has expired. It is removed when somebody asks for it."],
  ["o", `from collections import deque
log, limit, window = deque(), 3, 10
def allow(t):
    while log and log[0] <= t - window: log.popleft()
    if len(log) < limit: log.append(t); return True
    return False
print([allow(t) for t in [0, 1, 2, 3, 10, 11]])`, ["[True, True, True, False, True, True]","[True, True, True, True, True, True]","[True, True, True, False, False, True]","[True, True, True, False, True, False]"], 0, "At 10 the entry of 0 drops out, at 11 the one of 1."],
  ["o", `import random
from collections import OrderedDict
class Ref:
    def __init__(s, c): s.c, s.d = c, OrderedDict()
    def get(s, k):
        if k not in s.d: return None
        s.d.move_to_end(k); return s.d[k]
    def put(s, k, v):
        s.d[k] = v; s.d.move_to_end(k)
        if len(s.d) > s.c: s.d.popitem(last=False)
r = Ref(2)
r.put("a", 1); r.put("b", 2); r.get("a"); r.put("c", 3)
print(list(r.d.items()))`, ["[('b', 2), ('c', 3)]","[('a', 1), ('b', 2)]","[('a', 1), ('c', 3)]","[('c', 3)]"], 2, "a was used last, so b had to go when c came."],
  ["o", `def fixed_window(times, limit, size):
    counts, out = {}, []
    for t in times:
        w = t // size
        counts[w] = counts.get(w, 0) + 1
        out.append(counts[w] <= limit)
    return out
print(fixed_window([8, 9, 10, 11], limit=2, size=10))`, ["[True, True, False, False]","[True, False, True, False]","[False, False, True, True]","[True, True, True, True]"], 3, "Two in the first window and two in the second, and all within three seconds."],
  ["o", `from functools import lru_cache
@lru_cache
def names():
    return ["ada"]
@lru_cache
def add(a, b):
    return a + b
names().append("oops")
add(1, 2); add(a=1, b=2); add(1, 2)
print(names(), add.cache_info().hits, add.cache_info().misses)`, ["['ada'] 2 1","['ada', 'oops'] 1 2","['ada', 'oops'] 2 1","['ada'] 1 2"], 1, "Everybody gets the same list. And a call with keywords is an entry of its own."],
  ["o", `import threading
lock = threading.Lock()
store = {}
def get_or_compute(k, fn):
    with lock:
        if k in store: return store[k], "hit"
    v = fn()
    with lock:
        store.setdefault(k, v)
        return store[k], "miss"
print(get_or_compute("x", lambda: 1), get_or_compute("x", lambda: 2))`, ["(1, 'miss') (2, 'miss')","(1, 'hit') (1, 'hit')","(1, 'miss') (1, 'hit')","TypeError"], 2, "The second call finds the 1. The calculation took place outside the lock."],
  ["o", `class Bucket:
    def __init__(s, rate, cap): s.rate, s.cap, s.tokens = rate, cap, cap
    def retry_after(s, cost=1): return max(0.0, (cost - s.tokens) / s.rate)
b = Bucket(4, 2)
b.tokens = 0.5
print(b.retry_after(), b.retry_after(2))`, ["0.125 0.375","0.5 1.5","0.25 0.5","0 0"], 0, "Half a token is there. Missing are 0.5 and 1.5, divided by 4."],
  ["t", "Design an LRU cache with O(1) operations and explain each part.", "Use a hash map from key to node and a doubly linked list of nodes ordered by recency, with sentinel head and tail. get(key): look up the node in the map (O(1)); on a hit, unlink it and insert it after head (O(1) with prev/next pointers) and return the value; on a miss return a default. put(key, value): if present, update and move to front; otherwise create a node, add it to the map and the front; if size exceeds capacity, remove the node before tail and delete its key from the map (the node stores its key for this). All operations are O(1) time; memory is O(capacity). In Python, OrderedDict provides the same structure (move_to_end, popitem(last=False))."],
  ["t", "How would you make an LRU cache thread-safe without hurting performance too much?", "Guard get and put with a single lock (both modify the recency list); keep critical sections tiny (only pointer and dict operations). Compute values outside the lock, which introduces the stampede problem: several threads may miss the same key and compute it concurrently. Solve with single-flight: store an in-flight Future per key under the lock; the first caller computes and sets the result, others wait on the Future. For very high concurrency, shard the cache into N independent LRUs keyed by hash(key) % N, each with its own lock, reducing contention."],
  ["t", "Add TTL expiry to an LRU cache: options and trade-offs.", "Store an expiry timestamp in each node. Lazy expiry: on get, if expired, remove the entry and treat as a miss; cheap and simple but expired entries occupy memory until accessed or evicted. Proactive expiry: periodically sweep from the LRU end, or keep a min-heap (or timing wheel) of expiry times to remove entries as they expire; more memory/complexity but bounded staleness and memory. Use an injected monotonic clock for testability; decide whether reads refresh TTL (sliding expiration) or not (absolute)."],
  ["t", "Compare rate-limiting algorithms.", "Fixed window counter: count requests per calendar window; simple and cheap, but allows up to 2N requests across window boundaries. Sliding window log: store timestamps of recent requests and count those within the window; exact but O(N) memory per client. Sliding window counter: weighted combination of the current and previous window counts; cheap approximation with good accuracy. Token bucket: tokens refill at a constant rate up to a burst capacity; each request consumes tokens; O(1) per client, supports bursts, intuitive parameters. Leaky bucket: requests queue and drain at a fixed rate, smoothing traffic. Token bucket is the most common answer for APIs."],
  ["t", "How do you implement a token bucket without background threads?", "Store `tokens` and `last` timestamp per bucket. On each request: read now from a monotonic clock, add `(now - last) * rate` tokens capped at capacity, set last = now; if tokens >= cost, subtract and allow, otherwise reject (or compute retry-after = (cost - tokens) / rate). This lazy refill is exact and O(1). For per-client limits keep buckets in a bounded map (LRU or expire idle buckets); in distributed systems run the same arithmetic atomically in Redis (Lua script or a single atomic command) keyed by client."],
  ["t", "How would you test an LRU cache thoroughly?", "Unit tests for edge cases: capacity 1; get refreshes recency (put a, put b, get a, put c → b evicted); put on an existing key updates and refreshes without eviction; get of a missing key returns the default; cached None distinguished from a miss; eviction order after many operations; stats (hits, misses, evictions). TTL tests with a fake clock. A randomised differential test: thousands of random get/put operations on your cache and on a trivial reference implementation (OrderedDict-based), asserting identical results after each operation; with a fixed seed for reproducibility. Concurrency tests hammer it from threads to detect corruption."],
  ["t", "What alternatives to LRU exist and when are they better?", "LFU evicts the least frequently used item, resisting one-off scans but adapting slowly to changing popularity. 2Q, SLRU and ARC keep separate lists for recently and frequently used items, balancing recency and frequency. W-TinyLFU (Caffeine) uses a frequency sketch to admit items, achieving near-optimal hit rates. FIFO and random eviction are simpler and sometimes good enough (CDNs). Choose based on access patterns: LRU for strong recency locality, scan-resistant policies when large sequential reads are common, size-aware eviction when item sizes vary greatly."],
  ["t", "How would you cache expensive function results in a web service?", "Identify pure, repeated computations or reads; decide the cache level: in-process (functools.lru_cache/cachetools TTLCache) for per-instance hot data, or shared (Redis/Memcached) for consistency across instances. Define keys that include every input (and version), TTLs or explicit invalidation on writes, maximum sizes, and protection against stampedes (single-flight locks, stale-while-revalidate, jittered expiries). Never cache user-specific or permission-dependent data under shared keys. Measure hit rates and latency, and keep the system correct when the cache is empty or unavailable."],
  ["t", "Analyse the memory overhead of a Python LRU with millions of entries.", "Each entry needs a dict slot (key and value references, plus hash), a node object (with __slots__ around 56-72 bytes; without slots several hundred bytes due to the instance dict), plus the key and value objects themselves. Millions of small entries can consume hundreds of MB. OrderedDict has similar overhead internally. Reduce by using __slots__, storing compact values (tuples, ints, bytes), sharing/interning keys, bounding the cache by bytes rather than count, or moving the cache out of process (Redis) or into a native implementation."],
  ["t", "Explain how you would present the LRU solution in a live interview.", "Clarify requirements (operations, capacity, read-refresh semantics, concurrency, TTL), state the target complexity, describe the two data structures and why each is needed, then code incrementally: node class with slots, sentinels, `_unlink`/`_push_front` helpers, then get and put. Walk through an example trace aloud and test edge cases (capacity 1, updating an existing key). Finally discuss follow-ups: OrderedDict as the production choice, thread safety and single-flight, TTL, memory, alternatives (LFU/ARC), and how you would test it (differential tests)."],
  ["c", "LRU cache from scratch", "Implement `LRU(capacity)` with `get(key, default=None)`, `put(key, value)`, `__len__`, `keys()` (most recent first) and counters `hits`, `misses`, `evictions`, using a dict + doubly linked list with sentinels (no OrderedDict). Capacity < 1 raises ValueError.", `class LRU:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = {}
    def get(self, key, default=None):
        return self.data.get(key, default)
    def put(self, key, value):
        self.data[key] = value`, `c = LRU(2)
c.put("a", 1); c.put("b", 2)
assert c.get("a") == 1
c.put("c", 3)
assert c.get("b") is None and c.keys() == ["c", "a"] and len(c) == 2
c.put("a", 10)
assert c.keys() == ["a", "c"] and c.get("a") == 10
assert (c.hits, c.misses, c.evictions) == (2, 1, 1), (c.hits, c.misses, c.evictions)
try:
    LRU(0); raise AssertionError
except ValueError:
    pass
import random
from collections import OrderedDict
random.seed(3)
mine, ref = LRU(3), OrderedDict()
for _ in range(2000):
    k = random.choice("abcdef")
    if random.random() < 0.5:
        expected = ref.get(k)
        if k in ref: ref.move_to_end(k)
        assert mine.get(k) == expected
    else:
        v = random.randint(0, 99)
        ref[k] = v; ref.move_to_end(k)
        if len(ref) > 3: ref.popitem(last=False)
        mine.put(k, v)
assert mine.keys() == list(reversed(ref))`, `class _Node:
    __slots__ = ("key", "value", "prev", "next")
    def __init__(self, key=None, value=None):
        self.key, self.value, self.prev, self.next = key, value, None, None

class LRU:
    def __init__(self, capacity):
        if capacity < 1:
            raise ValueError("capacity must be >= 1")
        self.capacity, self.map = capacity, {}
        self.head, self.tail = _Node(), _Node()
        self.head.next, self.tail.prev = self.tail, self.head
        self.hits = self.misses = self.evictions = 0
    def _unlink(self, n):
        n.prev.next, n.next.prev = n.next, n.prev
    def _push_front(self, n):
        n.prev, n.next = self.head, self.head.next
        self.head.next.prev = n
        self.head.next = n
    def get(self, key, default=None):
        n = self.map.get(key)
        if n is None:
            self.misses += 1
            return default
        self.hits += 1
        self._unlink(n); self._push_front(n)
        return n.value
    def put(self, key, value):
        n = self.map.get(key)
        if n is not None:
            n.value = value
            self._unlink(n); self._push_front(n)
            return
        n = self.map[key] = _Node(key, value)
        self._push_front(n)
        if len(self.map) > self.capacity:
            lru = self.tail.prev
            self._unlink(lru)
            del self.map[lru.key]
            self.evictions += 1
    def __len__(self):
        return len(self.map)
    def keys(self):
        out, n = [], self.head.next
        while n is not self.tail:
            out.append(n.key)
            n = n.next
        return out`],
  ["c", "TTL + LRU decorator", "Write `cached(maxsize, ttl, clock=time.monotonic)` decorator caching by positional args with LRU eviction (OrderedDict) and TTL expiry (lazy), caching None correctly, exposing `wrapper.info()` returning `(hits, misses)` and `wrapper.clear()`.", `import time, functools

def cached(maxsize, ttl, clock=time.monotonic):
    def deco(fn):
        return functools.lru_cache(maxsize)(fn)
    return deco`, `now = [0.0]
calls = []
@cached(maxsize=2, ttl=10, clock=lambda: now[0])
def f(x):
    calls.append(x)
    return None if x == 0 else x * 2
f(0); f(0); f(1); f(2); f(1)
assert calls == [0, 1, 2] and f.info() == (2, 3), (calls, f.info())
f(3)
f(0)
assert calls[-1] == 0, "0 should have been evicted (LRU)"
now[0] = 20
f(3)
assert calls[-1] == 3, "expired entry must be recomputed"
f.clear(); f(3)
assert calls.count(3) == 3`, `import time, functools
from collections import OrderedDict

def cached(maxsize, ttl, clock=time.monotonic):
    def deco(fn):
        store = OrderedDict()
        stats = {"hits": 0, "misses": 0}
        @functools.wraps(fn)
        def wrapper(*args):
            entry = store.get(args)
            if entry is not None and entry[1] > clock():
                stats["hits"] += 1
                store.move_to_end(args)
                return entry[0]
            stats["misses"] += 1
            value = fn(*args)
            store[args] = (value, clock() + ttl)
            store.move_to_end(args)
            if len(store) > maxsize:
                store.popitem(last=False)
            return value
        wrapper.info = lambda: (stats["hits"], stats["misses"])
        wrapper.clear = store.clear
        return wrapper
    return deco`],
  ["c", "Per-client sliding-window limiter", "Write `SlidingLimiter(limit, window, clock)` with `allow(client)` permitting at most `limit` requests per `window` seconds per client (sliding log with a deque per client) and `retry_after(client)` returning seconds until the next request would be allowed (0 if allowed now). Idle clients’ deques may be dropped when empty.", `class SlidingLimiter:
    def __init__(self, limit, window, clock):
        self.limit = limit
    def allow(self, client):
        return True
    def retry_after(self, client):
        return 0`, `t = [0.0]
L = SlidingLimiter(2, 10, clock=lambda: t[0])
assert [L.allow("a"), L.allow("a"), L.allow("a")] == [True, True, False]
assert L.allow("b") is True
t[0] = 4
assert L.retry_after("a") == 6
t[0] = 10
assert L.allow("a") is True and L.allow("a") is True and L.allow("a") is False
assert L.retry_after("zzz") == 0`, `from collections import deque

class SlidingLimiter:
    def __init__(self, limit, window, clock):
        self.limit, self.window, self.clock = limit, window, clock
        self.logs = {}
    def _prune(self, client):
        log = self.logs.get(client)
        if log is None:
            return deque()
        now = self.clock()
        while log and log[0] <= now - self.window:
            log.popleft()
        if not log:
            self.logs.pop(client, None)
            return deque()
        return log
    def allow(self, client):
        log = self._prune(client)
        if len(log) >= self.limit:
            return False
        log.append(self.clock())
        self.logs[client] = log
        return True
    def retry_after(self, client):
        log = self._prune(client)
        if len(log) < self.limit:
            return 0
        return log[0] + self.window - self.clock()`],
],
/* == end build-lru-cache == */
};
