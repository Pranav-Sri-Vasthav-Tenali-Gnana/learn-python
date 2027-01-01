export default {
/* == iterator-protocol == */
'iterator-protocol': [
  ["m", "Which methods define an iterator?", ["__getitem__ only","__len__ and __iter__","__iter__ and __next__","__next__ only"], 2, "__next__ gives the items, and the __iter__ of an iterator returns the iterator itself."],
  ["m", "What is the difference between an iterable and an iterator?", ["None","Iterators are lists","Iterables are always lazy","An iterable produces a fresh iterator via __iter__; an iterator produces values via __next__ and is consumed"], 3, "Lists are iterables; list_iterator is an iterator."],
  ["m", "How does an iterator signal the end?", ["Returns None","Returns False","Raises StopIteration","Raises IndexError"], 2, "for loops catch StopIteration."],
  ["m", "What does `for x in obj` call first?", ["obj.__next__()","len(obj)","obj.__getitem__(0) always","iter(obj), i.e. obj.__iter__()"], 3, "Then repeatedly next() on the iterator."],
  ["m", "Fallback when a class has no __iter__ but has __getitem__?", ["TypeError","Uses __len__","iter() uses __getitem__ with 0, 1, 2… until IndexError","Uses __contains__"], 2, "The legacy sequence protocol."],
  ["m", "Why should a container’s __iter__ return a new iterator each time?", ["Speed","Required by the GIL","Memory","So nested or repeated loops work independently"], 3, "Returning self makes the container single-use."],
  ["m", "What does `iter(callable, sentinel)` do?", ["Calls callable once","Iterates over a callable’s arguments","Calls callable repeatedly until it returns sentinel","Error"], 2, "E.g. reading blocks until b\"\"."],
  ["m", "What does `next(it, default)` do at the end?", ["Raises StopIteration","Returns None","Restarts","Returns default"], 3, "Useful for first-match lookups."],
  ["m", "Which built-ins return iterators (single-pass) in Python 3?", ["list, tuple","range, dict","map, filter, zip, reversed, enumerate","str, bytes"], 2, "range is a lazy sequence, not an iterator."],
  ["m", "Is `range(10)` an iterator?", ["Yes","Only in loops","It is a list","No, it is a lazy immutable sequence (re-iterable, supports len and indexing)"], 3, "iter(range(10)) is a range_iterator."],
  ["m", "What happens if you call next() on an exhausted iterator?", ["Restarts","Returns last value","StopIteration again (iterators stay exhausted)","Returns None"], 2, "Well-behaved iterators keep raising."],
  ["m", "How does `x in iterator` behave?", ["Does not consume","Raises TypeError","Always False","Consumes items up to and including the match"], 3, "Membership on iterators is destructive."],
  ["m", "What does `__length_hint__` provide?", ["Exact length","Iteration order","An estimate used to pre-size containers","Nothing"], 2, "list() asks for it (operator.length_hint) to reserve memory; it may be wrong."],
  ["m", "Dict views (`d.keys()`) are…", ["iterators","lists","copies","iterable views reflecting live changes"], 3, "They are re-iterable and set-like for keys/items."],
  ["m", "Modifying a dict’s size while iterating over it…", ["is fine","silently skips","raises RuntimeError","copies the dict"], 2, "Iterate over list(d) to modify."],
  ["m", "`for x in nums: if x == 2: nums.remove(x)` with `nums = [1, 2, 2, 3]`. What is left?", ["[1, 3]","[1, 2, 3]","RuntimeError is raised","[1, 2, 2, 3]"], 1, "After the removal the second 2 moves to a place that has already been visited."],
  ["m", "Two lists must belong together row by row. How do you notice that one of them is too short?", ["zip always raises an error then","`zip(a, b, strict=True)` raises ValueError","zip fills up with None, so you check for None","Only by comparing `len(zip(a, b))`"], 1, "Without strict=True zip stops at the shorter one. Since 3.14 `map` has the same switch."],
  ["m", "Which is the correct way to make a class iterable without writing __next__?", ["Impossible","Write __iter__ as a generator function (yield inside)","Subclass list","Use __getattr__"], 1, "Each call returns a new generator."],
  ["m", "Unpacking `a, b = obj` works for…", ["only tuples","any iterable producing exactly two items","only lists","dicts only"], 1, "Unpacking uses iteration."],
  ["m", "Which ABC describes something with __iter__ and __next__?", ["collections.abc.Iterable","collections.abc.Iterator","collections.abc.Sequence","collections.abc.Container"], 1, "Iterator is a subclass of Iterable."],
  ["o", `nums = [1, 2, 3]
it = iter(nums)
print(next(it), list(it), list(it))`, ["1 [2, 3] []","1 [1, 2, 3] [1, 2, 3]","1 [2, 3] [2, 3]","StopIteration"], 0, "An iterator is consumed once."],
  ["o", `m = map(str, [1, 2])
first = list(m)
print(first, list(m), next(m, "empty"))`, ["['1', '2'] ['1', '2'] 1","['1', '2'] [] empty","['1', '2'] [] None","StopIteration"], 1, "map returns an iterator: after one pass it is empty and stays empty."],
  ["o", `r = range(3)
print(list(r), list(r), len(r), r[1])`, ["[0, 1, 2] [] 3 1","[0, 1, 2] [0, 1, 2] 3 1","[0, 1, 2] [0, 1, 2] 3 TypeError","TypeError"], 1, "range is a re-iterable sequence."],
  ["o", `it = iter([1, 2, 3, 4])
print(3 in it, list(it))`, ["True [4]","True [1, 2, 3, 4]","True []","False [4]"], 0, "Membership consumed 1, 2, 3."],
  ["o", `class Countdown:
    def __init__(self, n): self.n = n
    def __iter__(self):
        k = self.n
        while k > 0:
            yield k
            k -= 1
c = Countdown(3)
print(list(c), list(c), [(a, b) for a in Countdown(2) for b in Countdown(2)])`, ["[3, 2, 1] [3, 2, 1] [(2, 2), (2, 1), (1, 2), (1, 1)]","[3, 2, 1] [] [(2, 2), (2, 1)]","[3, 2, 1] [3, 2, 1] [(2, 2)]","TypeError"], 0, "A generator __iter__ makes the container re-iterable."],
  ["o", `class Once:
    def __init__(self): self.i = 0
    def __iter__(self): return self
    def __next__(self):
        if self.i >= 2: raise StopIteration
        self.i += 1
        return self.i
o = Once()
print(list(o), list(o))`, ["[1, 2] [1, 2]","[1, 2] []","[] []","[1] [2]"], 1, "Iterator returning self is single-use."],
  ["o", `print(list(zip("ab", [1, 2, 3])), list(enumerate("xy", 1)))`, ["[('a', 1), ('b', 2)] [(1, 'x'), (2, 'y')]","[('a', 1), ('b', 2), (None, 3)] [(1, 'x'), (2, 'y')]","[('a', 1), ('b', 2)] [(0, 'x'), (1, 'y')]","ValueError"], 0, "zip stops at shortest; enumerate start=1."],
  ["o", `class Seq:
    def __getitem__(self, i):
        if i > 2: raise IndexError
        return i * 10
print(list(Seq()), 20 in Seq())`, ["[0, 10, 20] True","TypeError","[] False","[0, 10, 20] False"], 0, "Legacy __getitem__ iteration."],
  ["o", `d = {"a": 1}
keys = d.keys()
d["b"] = 2
print(list(keys), keys & {"b", "z"})`, ["['a', 'b'] {'b'}","['a'] set()","['a', 'b'] set()","TypeError"], 0, "Views are live and set-like."],
  ["o", `data = iter([5, 8, 11, 14])
print(next((x for x in data if x % 2 == 0), None), next(data))`, ["8 11","8 5","None 5","8 14"], 0, "next with a generator expression finds the first match and consumes up to it."],
  ["o", `a, *rest = range(4)
*init, last = "abc"
print(a, rest, init, last)`, ["0 [1, 2, 3] ['a', 'b'] c","0 (1, 2, 3) ('a', 'b') c","0 [1, 2, 3] ['a', 'b', 'c'] c","ValueError"], 0, "Starred targets collect into lists."],
  ["o", `blocks = iter(["x", "y", "", "z"])
print(list(iter(lambda: next(blocks), "")))`, ["['x', 'y']","['x', 'y', '', 'z']","['x', 'y', 'z']","StopIteration"], 0, "Two-argument iter stops at the sentinel."],
  ["t", "Explain the iterator protocol and how a for loop uses it.", "An iterable implements `__iter__` returning an iterator; an iterator implements `__next__` returning the next value or raising StopIteration, and `__iter__` returning itself. `for x in obj:` calls `iter(obj)` once, then repeatedly calls `next()` on the iterator, binding each value to x, and stops cleanly when StopIteration is raised. The same protocol powers unpacking, `in`, list(), sum(), comprehensions, `*args` expansion and every itertools function, which is why making your class iterable makes it work with the whole language."],
  ["t", "Why should containers return a new iterator from __iter__ instead of self?", "If `__iter__` returns self and the class stores iteration state (an index) on itself, the container can only be iterated once, and nested loops over the same object interfere (the inner loop advances the outer one). Users expect lists, sets and dicts to be re-iterable. The clean design separates the container (iterable, holds data) from the iterator (holds position). The simplest way is to write `__iter__` as a generator function, which returns a fresh generator object each call."],
  ["t", "Which built-ins return single-pass iterators, and what bugs does that cause?", "map, filter, zip, enumerate, reversed, iter(), generator expressions, file objects and `dict.items()`-style iterator objects (but not the views themselves), and most itertools functions return iterators that are consumed once. Bugs: iterating twice silently yields nothing the second time (e.g. computing a total and then a max over the same map object), `x in it` consumes elements, debugging with `print(list(it))` exhausts it before the real code runs, and passing an iterator to a function that loops twice. Materialise with list() when you need multiple passes, or use itertools.tee carefully."],
  ["t", "How does the legacy __getitem__ iteration protocol work, and when might you meet it?", "If an object has no `__iter__` but has `__getitem__`, `iter(obj)` creates an iterator that calls `obj[0]`, `obj[1]`, … until IndexError (or StopIteration) is raised. `in` similarly scans with __getitem__ if `__contains__` is missing. You meet it with older code and some sequence-like classes; it is why defining `__getitem__` alone makes a class iterable. It is surprising for mapping-like classes whose `__getitem__` expects string keys (iteration would call obj[0] and raise KeyError), so define `__iter__` explicitly."],
  ["t", "What does `iter(callable, sentinel)` do and give a practical use?", "The two-argument form creates an iterator that calls the zero-argument callable on each `next()` and stops when the returned value equals the sentinel. It replaces while-loops that read until a terminator. Example: reading a binary file in fixed-size chunks `for block in iter(functools.partial(f.read, 65536), b\"\"):`, or consuming a queue until a stop marker `for item in iter(q.get, None):`."],
  ["t", "Why does modifying a dict or set during iteration raise an error, while modifying a list does not?", "Dicts and sets track their size and a version during iteration; adding or removing keys can resize the hash table and reorder entries, which would make the iterator skip or repeat items, so CPython raises RuntimeError when the size changes. (Changing values of existing keys is allowed.) List iterators just use an index, so removals shift later items and cause silent skipping (worse: no error). Iterate over a copy (`list(d)`, `xs[:]`) or build a new collection with a comprehension."],
  ["t", "Explain zip’s behaviour with unequal lengths and the options available.", "By default zip stops when the shortest input is exhausted, silently dropping the remaining items of longer inputs, a classic source of data-loss bugs when inputs should have matched. Options: `zip(a, b, strict=True)` (3.10+) raises ValueError if lengths differ, the right choice when lengths must match; `itertools.zip_longest(a, b, fillvalue=...)` pads shorter inputs. Note zip also partially consumes iterators: with strict=False, one extra item may be read from a longer iterator."],
  ["t", "How would you make a custom collection class work with len, in, iteration and indexing?", "Implement `__len__`, `__iter__` (generator), `__contains__` (fast membership, otherwise Python scans via iteration) and `__getitem__` (support ints and slices; raise IndexError/KeyError properly). Or inherit from `collections.abc.Sequence` (implement `__getitem__` and `__len__`, and get `__iter__`, `__contains__`, `__reversed__`, index and count as mixins) or `collections.abc.Mapping`/`Set`. Inheriting the ABCs also makes isinstance checks work and documents the contract."],
  ["t", "What is lazy iteration and why does it matter for memory and latency?", "Lazy iteration produces items on demand rather than building the whole collection first. Memory stays constant regardless of input size (stream a 10 GB log file line by line), the first result is available immediately (lower latency), and work can stop early (`next()`, `any()`, `break`) without computing the rest. The trade-offs: single-pass semantics, no len() or random access, errors surface when items are consumed rather than up front, and debugging is harder because nothing happens until iteration."],
  ["t", "How does unpacking (a, *rest = it) relate to iteration?", "Unpacking calls iter() on the right-hand side and pulls items with next(): exactly as many as targets (raising ValueError if too few or too many), or with a starred target collecting the remaining items into a list. That is why any iterable can be unpacked (strings, generators, dict keys, files), and why unpacking a generator consumes it. Starred unpacking (PEP 3132) and unpacking in calls and displays (`[*a, *b]`, `{**d1, **d2}`) all build on the same protocol."],
  ["c", "A re-iterable range of floats", "Write class `FRange(start, stop, step)` that is re-iterable (supports nested loops), yields floats from start up to (not including) stop, supports `len()` and `in` (membership with a tolerance of 1e-9 to the grid). Reject step <= 0 with ValueError.", `class FRange:
    def __init__(self, start, stop, step):
        self.cur, self.stop, self.step = start, stop, step
    def __iter__(self):
        return self
    def __next__(self):
        if self.cur >= self.stop:
            raise StopIteration
        v = self.cur
        self.cur += self.step
        return v`, `r = FRange(0, 1, 0.25)
assert list(r) == [0, 0.25, 0.5, 0.75] and list(r) == [0, 0.25, 0.5, 0.75]
assert [(a, b) for a in FRange(0, 2, 1) for b in FRange(0, 2, 1)] == [(0, 0), (0, 1), (1, 0), (1, 1)]
assert len(r) == 4 and 0.5 in r and 0.6 not in r and 1 not in r
try:
    FRange(0, 1, 0); raise AssertionError("step <= 0 must raise")
except ValueError:
    pass`, `import math

class FRange:
    def __init__(self, start, stop, step):
        if step <= 0:
            raise ValueError("step must be positive")
        self.start, self.stop, self.step = start, stop, step
    def __len__(self):
        return max(0, math.ceil((self.stop - self.start) / self.step - 1e-12))
    def __iter__(self):
        for i in range(len(self)):
            yield self.start + i * self.step
    def __contains__(self, x):
        if not (self.start <= x < self.stop):
            return False
        k = (x - self.start) / self.step
        return abs(k - round(k)) < 1e-9`],
  ["c", "Chunked reader with iter(callable, sentinel)", "Write `chunks(f, size)` that yields successive strings of up to `size` characters from file-like object `f` until it is exhausted, using the two-argument `iter()` and `functools.partial`. It must be lazy (a generator or iterator).", `def chunks(f, size):
    return [f.read()]`, `import io, inspect
data = io.StringIO("abcdefghij")
g = chunks(data, 4)
assert not isinstance(g, list)
assert list(g) == ["abcd", "efgh", "ij"]
assert list(chunks(io.StringIO(""), 3)) == []`, `import functools

def chunks(f, size):
    return iter(functools.partial(f.read, size), "")`],
  ["c", "Safe pairwise zip", "Write `pairs(a, b)` returning a list of tuples like zip but raising `ValueError` mentioning both lengths if the inputs have different lengths. Inputs may be iterators (no len()). Do not consume more than necessary beyond detecting the mismatch.", `def pairs(a, b):
    return list(zip(a, b))`, `assert pairs([1, 2], "ab") == [(1, "a"), (2, "b")]
try:
    pairs(iter([1, 2, 3]), iter("ab")); raise AssertionError("expected ValueError")
except ValueError as e:
    assert "3" in str(e) and "2" in str(e), e
try:
    pairs([1], [1, 2]); raise AssertionError("expected ValueError")
except ValueError:
    pass
assert pairs([], []) == []`, `def pairs(a, b):
    ita, itb = iter(a), iter(b)
    out = []
    sentinel = object()
    while True:
        x, y = next(ita, sentinel), next(itb, sentinel)
        if x is sentinel and y is sentinel:
            return out
        if x is sentinel or y is sentinel:
            na = len(out) + (x is not sentinel) + sum(1 for _ in ita)
            nb = len(out) + (y is not sentinel) + sum(1 for _ in itb)
            raise ValueError(f"length mismatch: {na} vs {nb}")
        out.append((x, y))`],
],
/* == end iterator-protocol == */
/* == generators-deep == */
'generators-deep': [
  ["m", "What does calling a generator function return?", ["The first value","None","A generator object; no body code has run","A list"], 2, "Execution starts at the first next()."],
  ["m", "What does `yield` do?", ["Returns and ends the function","Starts a thread","Creates a list","Produces a value and suspends the frame until resumed"], 3, "State is preserved between calls."],
  ["m", "What does `gen.send(v)` do?", ["Adds v to output","Restarts","Resumes the generator and makes the current yield expression evaluate to v","Closes"], 2, "Two-way communication."],
  ["m", "Why must you call `next(g)` (or `g.send(None)`) before sending a value?", ["Style","To reset it","Not required","The generator must first advance to a yield to receive a value"], 3, "Sending a non-None value to a just-started generator raises TypeError."],
  ["m", "What does `return value` inside a generator do?", ["Yields value","Ignored","Raises StopIteration(value); value is the result of `yield from`","SyntaxError"], 2, "Generator return values (PEP 380)."],
  ["m", "What does `yield from sub` do?", ["Yields the sub generator object","Copies sub","Runs sub in a thread","Delegates: yields all of sub’s values, forwards send/throw, and evaluates to sub’s return value"], 3, "Transparent delegation."],
  ["m", "What does `g.close()` do?", ["Deletes g","Returns the last value","Raises GeneratorExit at the paused yield so finally blocks run","Resets"], 2, "The generator can clean up; afterwards it is closed for good."],
  ["m", "What does `g.throw(Exc)` do?", ["Raises in the caller","Ignores","Closes silently","Raises Exc inside the generator at the paused yield"], 3, "The generator may handle it and yield again."],
  ["m", "If a generator catches GeneratorExit and yields again…", ["fine","it restarts","RuntimeError: generator ignored GeneratorExit","nothing"], 2, "Must exit after GeneratorExit."],
  ["m", "What happens to StopIteration raised inside a generator body (PEP 479)?", ["Ends the generator silently","Ignored","Propagates as StopIteration","It is converted to RuntimeError"], 3, "Prevents silent truncation bugs."],
  ["m", "A generator expression `(x*x for x in xs)` evaluates `xs`…", ["lazily at first next","never","immediately (the outermost iterable), the rest lazily","twice"], 2, "Only the first iterable is evaluated eagerly."],
  ["m", "`def read(path): with open(path) as f: for line in f: yield line`. The caller leaves its loop with `break`, but still holds the generator. The file is…", ["closed by the break","closed, since a generator never holds files","empty","open, since the generator waits inside the with"], 3, "Use `contextlib.closing(read(path))`, or call `close()`."],
  ["m", "How many times can a generator object be iterated?", ["Unlimited","Twice","Once","Until reset()"], 2, "Create a new one to restart."],
  ["m", "What is a coroutine-style generator (pre-async)?", ["A thread","A class","An async def","A generator driven by send() to consume values (e.g. a running averager)"], 3, "Historical basis of asyncio."],
  ["m", "What does `gi_frame` / `inspect.getgeneratorstate(g)` tell you?", ["Memory size","Its return value","Whether the generator is created, running, suspended or closed","Thread id"], 2, "GEN_CREATED, GEN_RUNNING, GEN_SUSPENDED, GEN_CLOSED."],
  ["m", "Is `try/finally` around yield guaranteed to run if the consumer stops early?", ["Never","Yes when the generator is closed or garbage-collected (close() raises GeneratorExit)","Only with send","Only in async"], 1, "Prefer explicit closing with contextlib.closing."],
  ["m", "`rows = batches(data, size=0)`, and `batches` is a generator function that first checks `size`. When does the ValueError come?", ["At the call","At the first next(), perhaps far away from the call","Never","At import"], 1, "The body starts only with the first next(). A normal function around it checks at once."],
  ["m", "What is the value of `yield` when the generator is resumed by next()?", ["0","None","The previous value","Error"], 1, "next(g) is send(None)."],
  ["m", "`contextlib.contextmanager` uses a generator to…", ["iterate files","split setup (before yield) and teardown (after yield)","cache","run async"], 1, "Exceptions are thrown into the generator at the yield."],
  ["m", "Which statement about recursive generators (tree walks) is best?", ["Not possible","Use yield from on the recursive call","Use return","Use global lists"], 1, "Each level hands on the values of the levels below it."],
  ["o", `log = []
def gen():
    log.append("start")
    yield 1
    log.append("middle")
    yield 2
g = gen()
log.append("created")
next(g); next(g)
print(*log)`, ["created start middle","start created middle","start middle created","created start middle end"], 0, "Nothing runs until the first next. The end is not reached after two of them."],
  ["o", `def averager():
    total = n = 0
    avg = None
    while True:
        x = yield avg
        total += x; n += 1
        avg = total / n
g = averager()
next(g)
print(g.send(10), g.send(20), g.send(60))`, ["10.0 15.0 30.0","10 30 90","None 10.0 15.0","TypeError"], 0, "Running average via send."],
  ["o", `def inner():
    yield 1
    yield 2
    return "done"
def outer():
    r = yield from inner()
    yield r
print(list(outer()))`, ["[1, 2, 'done']","[1, 2]","['done']","[1, 2, None]"], 0, "yield from evaluates to the return value."],
  ["o", `log = []
def g():
    try:
        yield 1
        yield 2
    finally:
        log.append("cleanup")
it = g()
log.append(next(it))
it.close()
log.append("after")
print(*log)`, ["1 after","1 cleanup after","cleanup 1 after","1 after cleanup"], 1, "close() raises GeneratorExit at the first yield, so finally runs there."],
  ["o", `def g():
    while True:
        try:
            yield "ok"
        except ValueError:
            yield "handled"
it = g()
print(next(it), it.throw(ValueError), next(it))`, ["ok handled ok","ok ValueError ok","ok handled handled","ok ok ok"], 0, "throw raises at the yield; the generator recovers."],
  ["o", `def g():
    yield 1
    raise StopIteration
try:
    print(list(g()))
except RuntimeError as e:
    print("RuntimeError")`, ["[1]","RuntimeError","[1, None]","StopIteration"], 1, "PEP 479: in a generator you finish with return, not with raise StopIteration."],
  ["o", `xs = [1, 2, 3]
g = (x * 10 for x in xs)
xs = [7, 8]
print(list(g))`, ["[10, 20, 30]","[70, 80]","[]","TypeError"], 0, "The outermost iterable was evaluated when the genexp was created."],
  ["o", `import inspect
def g():
    yield 1
it = g()
s1 = inspect.getgeneratorstate(it)
next(it)
s2 = inspect.getgeneratorstate(it)
list(it)
print(s1, s2, inspect.getgeneratorstate(it))`, ["GEN_CREATED GEN_SUSPENDED GEN_CLOSED","GEN_RUNNING GEN_SUSPENDED GEN_CLOSED","GEN_CREATED GEN_RUNNING GEN_CLOSED","GEN_SUSPENDED GEN_SUSPENDED GEN_CLOSED"], 0, "Before the first next, waiting at the yield, and after the end."],
  ["o", `def walk(tree):
    for node in tree:
        if isinstance(node, list):
            yield from walk(node)
        else:
            yield node
print(list(walk([1, [2, [3, 4]], 5])))`, ["[1, 2, 3, 4, 5]","[1, [2, [3, 4]], 5]","[1, 2, [3, 4], 5]","RecursionError"], 0, "Recursive flattening with yield from."],
  ["o", `got = []
def g():
    x = yield 1
    got.append(x)
    y = yield 2
    got.append(y)
    yield 3
it = g()
next(it); next(it); it.send("b")
print(got)`, ["[1, 2]","[None, 'b']","['b']","[None, None]"], 1, "next() sends None, send(\"b\") gives the second yield expression its value."],
  ["o", `def g():
    yield 1
it = g()
try:
    it.send("x")
except TypeError as e:
    print("TypeError")`, ["TypeError","1","None","x"], 0, "Cannot send non-None to a just-started generator."],
  ["o", `def nums():
    for i in range(5):
        yield i
g = nums()
print(sum(g), max(nums()), sum(g))`, ["10 4 0","10 4 10","10 4 None","ValueError"], 0, "g is exhausted after the first sum."],
  ["t", "Explain how a generator works internally: what is suspended and what is resumed?", "Calling a generator function creates a generator object holding an unstarted frame (code, local variables, instruction pointer, value stack). Each `next()` resumes the frame from where it stopped and runs until the next `yield`, which hands a value to the caller and suspends the frame again with all locals intact. When the function returns, StopIteration (carrying the return value) is raised. Because the frame survives between calls, generators can keep state (counters, open files, loop positions) without classes, which is also how asyncio coroutines were originally built."],
  ["t", "What are send, throw and close for, with a practical example of each?", "`send(v)` resumes the generator and makes the paused `yield` expression evaluate to v, turning the generator into a consumer (a running averager, a parser state machine fed tokens). `throw(exc)` raises an exception inside the generator at the paused yield, letting it handle errors (contextmanager uses it to deliver exceptions from the with-block). `close()` throws GeneratorExit so finally blocks and context managers inside the generator run cleanup (closing files when a consumer stops early). In modern code send/throw are mostly seen inside frameworks (contextlib, older coroutine libraries); close matters whenever generators hold resources."],
  ["t", "Explain `yield from` beyond “yield each item”.", "`yield from sub` delegates completely to a sub-generator: values yielded by sub go straight to the caller, values sent with send() and exceptions thrown with throw() are forwarded into sub, close() closes sub, and when sub returns, the return value becomes the value of the `yield from` expression. This made it possible to factor generator logic into sub-generators transparently (recursive tree walks, protocol parsers) and was the foundation of pre-async/await coroutines (PEP 380, then asyncio’s `yield from` style)."],
  ["t", "What does PEP 479 change, and why?", "Before PEP 479 (default since 3.7), a StopIteration raised accidentally inside a generator body (for example by a bare `next(it)` on an exhausted iterator) silently ended the generator, truncating output with no error. Now any StopIteration escaping a generator body is converted to RuntimeError. The fix in code is to catch StopIteration explicitly or use `next(it, default)`, and to use `return` (not `raise StopIteration`) to end a generator."],
  ["t", "When would you choose a generator over a list-returning function?", "Choose a generator when data is large or unbounded (log streams, database cursors, paginated APIs), when the consumer may stop early (searching for the first match), when you want to build processing pipelines that stay memory-flat, or when producing items has latency and you want the first ones quickly. Return a list when the consumer needs multiple passes, len(), random access or sorting, when the data is small, or when you want errors to surface eagerly at call time rather than during later iteration."],
  ["t", "How do generators manage resources, and how can that go wrong?", "A generator can open a resource in a try/finally or with-block around its yields; cleanup runs when the generator finishes, is closed explicitly, or is garbage-collected (close() raises GeneratorExit at the paused yield). Problems: if the consumer stops early and keeps a reference, the resource stays open until the generator is collected (non-deterministic in other implementations like PyPy); exceptions in cleanup during GC are only printed. Use `contextlib.closing(gen)` or `with` around consumption, or design APIs where the caller owns the resource and passes it in."],
  ["t", "Explain the eager evaluation rule for generator expressions.", "In `(f(x) for x in xs if p(x))` the outermost iterable `xs` is evaluated immediately when the generator expression is created (so errors in it appear early and rebinding the name later does not matter), while everything else (the condition, the expression, inner for clauses) is evaluated lazily as items are requested. This can surprise people who rebind the source variable expecting the generator to follow, or who expect a NameError in the inner part to appear at creation time."],
  ["t", "How did generators lead to async/await?", "Generators can suspend and resume with state, and `send`/`throw` let a scheduler pass results and errors back in. Frameworks (Twisted inlineCallbacks, Tornado, early asyncio with `@coroutine` and `yield from`) used generators as coroutines: a task yielded a future, the event loop resumed it with send(result) when the future completed. PEP 492 (3.5) introduced native `async def`/`await` with dedicated coroutine objects, separating “produces values” (generators) from “waits for things” (coroutines), but the suspension mechanism is the same frame machinery."],
  ["t", "What is a generator-based pipeline, and what are its strengths and weaknesses?", "A pipeline chains generator stages: `lines = read(path); records = parse(lines); valid = (r for r in records if r.ok); totals = aggregate(valid)`. Each stage pulls items from the previous one on demand, so only one item is in flight at a time and memory stays flat. Strengths: composable, testable stages; streaming; early exit. Weaknesses: single-threaded (no parallelism), error handling per item must be explicit, debugging lazy chains is harder, and stages that need the whole dataset (sorting, grouping unsorted data) break streaming."],
  ["t", "Compare a generator with a class implementing __iter__/__next__ for the same iterator.", "A generator function expresses the same state machine much more concisely: local variables replace instance attributes, the position is the instruction pointer, and StopIteration is automatic on return. It also supports send/throw/close for free. A class is preferable when the iterator needs extra public methods or attributes (peek(), position, reset), must be picklable, or must expose richer behaviour (len hints, custom repr). Many classes use a generator for `__iter__` internally to get the best of both."],
  ["c", "Running statistics coroutine", "Write a generator `running_stats()` driven with `send(x)` that returns a dict `{\"n\", \"mean\", \"min\", \"max\"}` after each value. It must be primed with `next()` (which yields None). Sending None should yield the current stats without adding a value.", `def running_stats():
    values = []
    while True:
        x = yield
        values.append(x)`, `g = running_stats()
assert next(g) is None
assert g.send(4) == {"n": 1, "mean": 4.0, "min": 4, "max": 4}
g.send(10)
assert g.send(1) == {"n": 3, "mean": 5.0, "min": 1, "max": 10}
assert g.send(None) == {"n": 3, "mean": 5.0, "min": 1, "max": 10}`, `def running_stats():
    n, total, lo, hi = 0, 0.0, None, None
    stats = None
    while True:
        x = yield stats
        if x is None:
            continue
        n += 1
        total += x
        lo = x if lo is None else min(lo, x)
        hi = x if hi is None else max(hi, x)
        stats = {"n": n, "mean": total / n, "min": lo, "max": hi}`],
  ["c", "Flatten with yield from and depth", "Write generator `flatten(items, depth=None)` that flattens nested lists/tuples (not strings) up to `depth` levels (None = fully), using `yield from` recursion.", `def flatten(items, depth=None):
    return [x for sub in items for x in sub]`, `assert list(flatten([1, [2, (3, [4])], "ab"])) == [1, 2, 3, 4, "ab"]
assert list(flatten([1, [2, [3, [4]]]], depth=1)) == [1, 2, [3, [4]]]
assert list(flatten([[1], [[2]]], depth=0)) == [[1], [[2]]]
import inspect
assert inspect.isgenerator(flatten([]))`, `def flatten(items, depth=None):
    for x in items:
        if isinstance(x, (list, tuple)) and (depth is None or depth > 0):
            yield from flatten(x, None if depth is None else depth - 1)
        else:
            yield x`],
  ["c", "Generator with guaranteed cleanup", "Write generator `read_records(source, log)` that appends \"open\" to `log`, yields stripped non-empty lines from the iterable `source`, and **always** appends \"closed\" to `log` when finished, closed early, or when an error is thrown in. Lines starting with \"#\" are skipped.", `def read_records(source, log):
    log.append("open")
    for line in source:
        yield line.strip()
    log.append("closed")`, `log = []
assert list(read_records(["a\\n", "#c\\n", "  \\n", " b "], log)) == ["a", "b"] and log == ["open", "closed"]
log = []
g = read_records(["x", "y", "z"], log)
assert next(g) == "x"
g.close()
assert log == ["open", "closed"]
log = []
g = read_records(["x", "y"], log)
next(g)
try:
    g.throw(ValueError("bad"))
except ValueError:
    pass
assert log == ["open", "closed"]`, `def read_records(source, log):
    log.append("open")
    try:
        for line in source:
            line = line.strip()
            if line and not line.startswith("#"):
                yield line
    finally:
        log.append("closed")`],
],
/* == end generators-deep == */
/* == itertools-pipelines == */
'itertools-pipelines': [
  ["m", "What does `itertools.chain(a, b)` do?", ["Concatenates into a list","Zips them","Sorts them","Lazily yields items from a, then from b"], 3, "chain.from_iterable for an iterable of iterables."],
  ["m", "`itertools.islice(it, 5)` …", ["slices lists only","copies the iterator","lazily takes the first 5 items from any iterator","supports negative indexes"], 2, "No negative indexes."],
  ["m", "What must be true for `groupby` to group all equal keys together?", ["Nothing","Keys must be ints","Input must be a list","The input must be sorted (or grouped) by the same key"], 3, "groupby groups consecutive runs."],
  ["m", "What does `itertools.tee(it, 2)` return?", ["Two copies made eagerly","A list of lists","Two independent iterators backed by a buffer","A tuple of lists"], 2, "Buffer grows if they drift apart."],
  ["m", "Which tool produces the cartesian product of iterables?", ["combinations","permutations","chain","product"], 3, "product(a, b) == nested loops."],
  ["m", "combinations(\"abc\", 2) yields…", ["ab ba ac ca bc cb","aa ab ac","ab ac bc (unordered, no repeats)","abc"], 2, "permutations yields ordered pairs."],
  ["m", "What does `accumulate([1, 2, 3])` yield?", ["6","1, 2, 3","3, 2, 1","1, 3, 6"], 3, "Running totals (or any binary func)."],
  ["m", "What does `itertools.batched(it, 3)` (3.12) yield?", ["Lists of 3","Strings","Tuples of up to 3 items","Generators"], 2, "The last batch may be shorter."],
  ["m", "Which is infinite?", ["islice","chain","accumulate on a list","count, cycle, repeat (without times)"], 3, "Combine with islice or takewhile."],
  ["m", "What does `takewhile(pred, it)` do?", ["Filters all","Skips first items","Yields items while pred is true, then stops","Sorts"], 2, "dropwhile is the complement."],
  ["m", "What does `pairwise(\"abcd\")` (3.10) yield?", ["ab, cd","ab, bc, cd","a, b, c, d","abcd"], 1, "Each item is paired with its neighbour, so the pairs overlap."],
  ["m", "Why do pipelines of generators keep memory flat?", ["They compress data","Each stage processes one item at a time on demand","They use disk","They run in C"], 1, "Pull-based streaming."],
  ["m", "What does `starmap(pow, [(2, 3), (3, 2)])` yield?", ["(2, 3), (3, 2)","6, 6","5, 5","8, 9"], 3, "Unpacks argument tuples."],
  ["m", "Using groupby on unsorted data gives…", ["an error","multiple groups for the same key","sorted output","one group"], 1, "groupby only compares neighbours, so sort by the same key first."],
  ["m", "After advancing the outer groupby iterator, the previous group’s sub-iterator…", ["still works","is invalid (empty) because groups share the underlying iterator","restarts","raises"], 1, "Materialise groups you need: list(g)."],
  ["m", "Which module provides heap-based merging of sorted iterables?", ["itertools.merge","heapq.merge","bisect.merge","collections.merge"], 1, "heapq.merge holds only the front item of each source."],
  ["m", "What does `zip(*matrix)` do?", ["Flattens","Transposes rows to columns","Sorts","Copies"], 1, "Unpacking rows as arguments."],
  ["m", "`map(save, rows)` stands on a line of its own. What happens?", ["All the rows are saved","Nothing: map is lazy, and nobody asks for its items","Only the first row is saved","TypeError, since the result is not used"], 1, "A pipeline needs an end that pulls. For effects write a for loop."],
  ["m", "`itertools.compress(\"abcd\", [1, 0, 1, 0])` yields…", ["b, d","a, b","a, c","abcd"], 2, "Selectors pick items."],
  ["m", "Which tool repeats an iterable forever?", ["repeat","cycle","count","chain"], 1, "cycle saves a copy of items internally."],
  ["o", `from itertools import groupby
data = "aabbbcaa"
print([(k, len(list(g))) for k, g in groupby(data)])`, ["[('a', 2), ('b', 3), ('c', 1), ('a', 2)]","[('a', 4), ('b', 3), ('c', 1)]","[('a', 2), ('b', 3), ('c', 1)]","TypeError"], 0, "Consecutive runs only."],
  ["o", `from itertools import islice, count
print(list(islice(count(10, 5), 3)), list(islice("abcdef", 1, None, 2)))`, ["[10, 15, 20] ['b', 'd', 'f']","[10, 11, 12] ['b', 'd', 'f']","[10, 15, 20] ['a', 'c', 'e']","TypeError"], 0, "count(start, step); islice(start, stop, step)."],
  ["o", `from itertools import accumulate, pairwise
print(list(accumulate([1, 2, 3, 4])), list(pairwise([1, 4, 9])))`, ["[1, 3, 6, 10] [(1, 4), (4, 9)]","[10] [(1, 4), (9,)]","[1, 2, 3, 4] [(1, 4), (4, 9)]","[1, 3, 6, 10] [(1, 4)]"], 0, "Running totals; overlapping pairs."],
  ["o", `from itertools import chain
print(list(chain([1, 2], "ab")), list(chain.from_iterable([[1], [2, 3]])))`, ["[1, 2, 'a', 'b'] [1, 2, 3]","[[1, 2], 'ab'] [[1], [2, 3]]","[1, 2, 'ab'] [1, 2, 3]","TypeError"], 0, "chain reads one source after the other, without a list in between."],
  ["o", `from itertools import product, combinations, permutations
print(len(list(product("ab", repeat=2))), len(list(combinations(range(4), 2))), len(list(permutations(range(3)))))`, ["4 6 6","4 6 3","2 6 6","4 4 6"], 0, "product: 2 times 2, combinations: 6 pairs of 4, permutations: 3 times 2 times 1."],
  ["o", `from itertools import takewhile, dropwhile
xs = [1, 3, 5, 2, 7]
print(list(takewhile(lambda x: x < 4, xs)), list(dropwhile(lambda x: x < 4, xs)))`, ["[1, 3] [5, 2, 7]","[1, 3, 2] [5, 7]","[1, 3] [5, 7]","[1, 3, 2] [5, 2, 7]"], 0, "They stop/start at the first failure."],
  ["o", `from itertools import batched
print(list(batched(range(7), 3)))`, ["[(0, 1, 2), (3, 4, 5), (6,)]","[[0, 1, 2], [3, 4, 5], [6]]","[(0, 1, 2), (3, 4, 5)]","TypeError"], 0, "Tuples; last batch shorter."],
  ["o", `from itertools import tee
a, b = tee(iter([1, 2, 3]))
print(next(a), next(a), list(b), list(a))`, ["1 2 [1, 2, 3] [3]","1 2 [3] [3]","1 2 [1, 2, 3] []","1 2 [] [3]"], 0, "Independent iterators."],
  ["o", `from itertools import groupby
rows = [("x", 1), ("y", 2), ("x", 3)]
rows.sort(key=lambda r: r[0])
print({k: sum(v for _, v in g) for k, g in groupby(rows, key=lambda r: r[0])})`, ["{'x': 4, 'y': 2}","{'x': 1, 'y': 2, 'x2': 3}","{'x': 3, 'y': 2}","TypeError"], 0, "After sorting, equal keys are neighbours and form one group."],
  ["o", `import heapq
print(list(heapq.merge([1, 4, 9], [2, 3, 10], [5])))`, ["[1, 2, 3, 4, 5, 9, 10]","[1, 4, 9, 2, 3, 10, 5]","[[1, 4, 9], [2, 3, 10], [5]]","TypeError"], 0, "Lazy merge of sorted inputs."],
  ["o", `matrix = [[1, 2, 3], [4, 5, 6]]
print(list(zip(*matrix)))`, ["[(1, 4), (2, 5), (3, 6)]","[(1, 2, 3), (4, 5, 6)]","[[1, 4], [2, 5], [3, 6]]","TypeError"], 0, "zip(*matrix) turns rows into columns."],
  ["o", `log = []
def read(lines):
    for l in lines:
        log.append("read " + l)
        yield l
def upper(it):
    for x in it:
        yield x.upper()
pipe = upper(read(["a", "b"]))
log.append("built")
log.append(next(pipe))
print(log)`, ["['read a', 'read b', 'built', 'A']","['built', 'read a', 'read b', 'A']","['built', 'read a', 'A']","['built', 'A']"], 2, "Building reads nothing, and one next() pulls exactly one item through both steps."],
  ["t", "Explain why itertools.groupby requires sorted input and a common bug with its groups.", "groupby scans the input once and starts a new group every time the key changes; it never looks back, so equal keys that are not adjacent produce separate groups. To group all equal keys together, sort by the same key first (O(n log n)) or use a dict of lists (`defaultdict(list)`) in one pass when order does not matter. The second bug: each group is an iterator sharing the underlying input; advancing to the next group invalidates the previous one, so storing groups for later (`groups = list(groupby(...))`) gives empty groups. Materialise each group with list(g) while iterating."],
  ["t", "Design a memory-efficient pipeline to process a 20 GB log file. What would each stage be?", "Stage 1: open the file and iterate lines lazily (`for line in f`). Stage 2: parse each line into a record with a generator, skipping or counting malformed lines. Stage 3: filter (generator expression). Stage 4: aggregate incrementally (Counter, running sums, heaps for top-k) without storing all records. Optional: islice for sampling, batched for bulk writes, `heapq.merge` to combine pre-sorted shards. The whole pipeline holds only one line (or one batch) at a time. Use `with` to close the file, handle encoding errors explicitly, and add progress counters. For parallelism, split the file by byte ranges or shards and run pipelines in processes."],
  ["t", "What is tee and why can it consume lots of memory?", "`itertools.tee(it, n)` returns n independent iterators over one source iterator by buffering items: each item read from the source is stored until every tee’d iterator has consumed it. If one iterator advances far ahead of another, the buffer grows to hold all items in between, potentially the entire input. Use tee only when the consumers advance roughly together (lookahead by one, pairwise patterns). Otherwise just materialise to a list. Also never use the original iterator after tee-ing it."],
  ["t", "Compare product, permutations and combinations with examples of when you would use each.", "`product(a, b)` gives every pair (a cartesian product, equivalent to nested loops): grid searches over hyperparameters, all test-case combinations. `permutations(items, r)` gives ordered arrangements without repetition: route orderings, scheduling (n! grows explosively). `combinations(items, r)` gives unordered subsets: choosing pairs to compare, team selection. `combinations_with_replacement` allows repeats. All are lazy, but their counts grow fast, so consider early filtering or a smarter algorithm before enumerating."],
  ["t", "How do accumulate, pairwise and batched replace common hand-written loops?", "`accumulate` replaces running-total loops (cumulative sums, running max with `func=max`, compound interest). `pairwise` replaces index-based comparisons of neighbours (`for a, b in pairwise(xs)` to compute deltas or detect changes) without index errors. `batched` replaces chunking loops for bulk API calls or database inserts. They are implemented in C, lazy, and express intent clearly, which reduces off-by-one errors."],
  ["t", "What are the downsides of very long lazy pipelines?", "Errors surface far from where data is consumed and tracebacks run through many generator frames; nothing executes until the final consumer pulls, which surprises readers; stages cannot be inspected without consuming data; and some operations silently break streaming (sorted(), list(), len()). Mitigate with small, named, individually tested stage functions, logging or counters per stage, explicit error handling per item (skip and record bad rows), and occasional materialisation at checkpoints where debugging matters more than memory."],
  ["t", "When would you use heapq.merge, and what does it assume?", "heapq.merge lazily merges several already-sorted iterables into one sorted stream using a heap of the current head of each input: O(n log k) time and O(k) memory for k inputs. Use it for external sorting (sort chunks that fit in memory, write them, then merge), combining sorted log shards by timestamp, or merging sorted database cursors. It assumes each input is sorted by the same key (pass key= and reverse= consistently); otherwise the output is not sorted and no error is raised."],
  ["t", "Explain the difference between eager and lazy evaluation in comprehensions vs generator expressions.", "A list comprehension builds the whole list immediately, using memory proportional to the input, but the result can be reused, indexed and measured. A generator expression produces items on demand, using constant memory, and can only be consumed once. Use generator expressions as arguments to reducing functions (`sum(x*x for x in xs)`, `any(...)`, `\"\".join(...)`) and in pipelines; use list comprehensions when you need the data more than once or need len/sorting. Set and dict comprehensions are eager too."],
  ["t", "How would you implement a sliding window over an iterator?", "Keep a `collections.deque(maxlen=n)`: append each item from the iterator; once the deque is full, yield `tuple(window)` for each new item. This is O(1) per step and works on any iterator, including infinite streams. `itertools.pairwise` covers n=2. For numeric windows (moving average) maintain a running sum: add the new item and subtract the one falling out instead of summing the window each time."],
  ["t", "Why are itertools functions usually faster than equivalent Python loops?", "They are implemented in C: the per-item loop, function calls and object handling happen without executing Python bytecode for each step. Combined with builtins like map, sum and sorted, they push hot loops out of the interpreter. The gain is largest for simple per-item operations; if each item requires a Python-level lambda or function call, that call dominates and the advantage shrinks. Readability is often the bigger win."],
  ["c", "Sliding window", "Write generator `windows(iterable, n)` yielding tuples of `n` consecutive items using a `collections.deque(maxlen=n)`. Yield nothing if there are fewer than n items. Raise ValueError if n < 1.", `def windows(iterable, n):
    items = list(iterable)
    return [tuple(items[i:i + n]) for i in range(len(items))]`, `import inspect
assert list(windows([1, 2, 3, 4], 2)) == [(1, 2), (2, 3), (3, 4)]
assert list(windows("abc", 3)) == [("a", "b", "c")]
assert list(windows([1], 2)) == []
from itertools import count, islice
assert list(islice(windows(count(), 3), 2)) == [(0, 1, 2), (1, 2, 3)]
try:
    list(windows([1], 0)); raise AssertionError("n < 1 must raise")
except ValueError:
    pass`, `from collections import deque

def windows(iterable, n):
    if n < 1:
        raise ValueError("n must be >= 1")
    window = deque(maxlen=n)
    for item in iterable:
        window.append(item)
        if len(window) == n:
            yield tuple(window)`],
  ["c", "Group totals from a stream", "Write `totals_by(records, key, value)` returning a dict of key → sum of values, in **first-seen key order**, for an unsorted iterable of dicts, in a single pass (no sorting).", `from itertools import groupby

def totals_by(records, key, value):
    return {k: sum(r[value] for r in g) for k, g in groupby(records, key=lambda r: r[key])}`, `rows = [{"c": "x", "v": 1}, {"c": "y", "v": 2}, {"c": "x", "v": 3}]
assert totals_by(rows, "c", "v") == {"x": 4, "y": 2}
assert list(totals_by(rows, "c", "v")) == ["x", "y"]
assert totals_by(iter(rows), "c", "v") == {"x": 4, "y": 2}`, `def totals_by(records, key, value):
    out = {}
    for r in records:
        out[r[key]] = out.get(r[key], 0) + r[value]
    return out`],
  ["c", "Lazy log pipeline", "Implement a lazy pipeline `error_rate(lines)` → for lines like `\"2026-01-01 GET /x 200\"`, skip blank/malformed lines (fewer than 4 fields or non-numeric status), and return `(errors, total)` where errors are status >= 500. Use generator stages; it must work on an infinite-safe iterator (consume each line once).", `def error_rate(lines):
    rows = [l.split() for l in lines]
    total = len(rows)
    errors = len([r for r in rows if int(r[3]) >= 500])
    return errors, total`, `lines = iter(["d GET /a 200", "", "d GET /b 503", "garbage", "d POST /c 500", "d GET /d abc"])
assert error_rate(lines) == (2, 3)
assert error_rate([]) == (0, 0)`, `def parse(lines):
    for line in lines:
        parts = line.split()
        if len(parts) >= 4 and parts[3].isdigit():
            yield int(parts[3])

def error_rate(lines):
    errors = total = 0
    for status in parse(lines):
        total += 1
        errors += status >= 500
    return errors, total`],
],
/* == end itertools-pipelines == */
};
