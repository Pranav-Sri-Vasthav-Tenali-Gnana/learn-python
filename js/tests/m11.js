export default {
/* == memory-gc == */
'memory-gc': [
  ["m", "When is an object without cycles freed in CPython?", ["At exit","Immediately when its reference count drops to zero","At the next GC run","Never"], 1, "Nobody has to come by and look: the last reference takes the object with it."],
  ["m", "Why does CPython need a cycle collector?", ["For speed","To free ints","For threads","Objects in reference cycles never reach refcount zero on their own"], 3, "The neighbours in the cycle keep each other at a count of at least 1."],
  ["m", "Which objects does the cycle GC track?", ["Container objects that can hold references (lists, dicts, instances…)","All objects","Only ints","Only strings"], 0, "Atomic objects cannot form cycles."],
  ["m", "`gc.get_threshold()` returns `(2000, 10, 10)` on current versions. What does the 2000 mean?", ["At most 2000 objects are allowed","The collector runs every 2000 ms","The youngest generation is examined when 2000 more containers were created than freed","Objects larger than 2000 bytes are examined"], 2, "It was 700 up to 3.13. Older generations are examined less often."],
  ["m", "What does `del x` do?", ["Frees the object","Calls gc.collect","Zeroes memory","Removes the name; the object is freed only if no references remain"], 3, "If another name still points at the object, it simply lives on."],
  ["m", "What does `weakref.ref(obj)` do?", ["Copies obj","Creates a reference that does not keep obj alive; calling it returns obj or None","Pins obj","Freezes obj"], 1, "It does not count, so a cache or an observer list does not keep the object alive."],
  ["m", "Which types cannot be weakly referenced by default?", ["Class instances","functions","int, str, tuple (and slotted classes without __weakref__)","sets"], 2, "With `__slots__ = (\"x\", \"__weakref__\")` instances can be weakly referenced again."],
  ["m", "WeakValueDictionary is ideal for…", ["caches that should not keep values alive","counting","sorting","locking"], 0, "An entry disappears by itself when nobody else uses the value."],
  ["m", "Why is __del__ unreliable for cleanup?", ["It is slow","Timing is not guaranteed (cycles, interpreter shutdown), exceptions are ignored","It is deprecated","It runs twice"], 1, "Use context managers or weakref.finalize."],
  ["m", "`int(\"1000\") is int(\"1000\")` is False on 3.14 and True on 3.15. Why?", ["int() was rewritten","`is` now compares values","3.15 caches every integer","The range of integers created in advance was extended"], 3, "It went up to 256 before, now to 1024. A detail of the version: compare with ==."],
  ["m", "What does `sys.intern(s)` do?", ["Returns a canonical shared copy of the string","Encrypts s","Copies s","Deletes s"], 0, "Saves memory, speeds comparisons."],
  ["m", "What does `sys.getsizeof(lst)` include?", ["All elements recursively","The whole program","Only the list object itself (pointer array), not its elements","Nothing"], 2, "It is a shallow size: the list object and its pointers."],
  ["m", "Best tool to find which line allocates growing memory?", ["print","gc.disable","sys.getsizeof","tracemalloc snapshot comparison"], 3, "`after.compare_to(before, \"lineno\")` lists the lines that have grown most."],
  ["m", "What does `gc.get_referrers(obj)` answer?", ["Size of obj","Which objects hold references to obj","obj type","obj refcount"], 1, "So you find the dictionary or list that keeps an object alive."],
  ["m", "Most common cause of memory “leaks” in Python services?", ["Bugs in CPython","The GIL","References the program keeps: unbounded caches, growing globals, unremoved listeners, stored tracebacks","Ints"], 2, "It is nearly always a reference that your own code keeps."],
  ["m", "What does `gc.freeze()` (3.7+) do?", ["Moves all current objects to a permanent generation ignored by future collections","Disables Python","Freezes threads","Locks memory"], 0, "Pre-fork optimisation."],
  ["m", "Immortal objects (3.12) are…", ["objects that cannot be deleted by del","objects whose refcount is never modified (None, True, small ints)","module globals","interned strings only"], 1, "So several threads can use None without fighting over its counter (PEP 683)."],
  ["m", "Why can RSS stay high after freeing many small objects?", ["Leak always","GC is off","The GIL","pymalloc keeps arenas until they are completely empty (fragmentation)"], 3, "Not necessarily a leak."],
  ["m", "What does `except E as e` do at the end of the block, and why?", ["Deletes e to break the traceback → frame → exception cycle","Nothing","Logs e","Copies e"], 0, "An exception holds its traceback, this holds the frame, and the frame holds e."],
  ["m", "`@functools.lru_cache` on an instance method can leak because…", ["It is slow","It disables GC","self is part of the key, keeping instances alive","It copies objects"], 2, "Give each instance a cache of its own, or limit the size."],
  ["o", `import sys
def added():
    a = []
    before = sys.getrefcount(a)
    b = a
    c = [a]
    return sys.getrefcount(a) - before
print(added())`, ["1","3","0","2"], 3, "b and the entry in c. Comparing before and after is right on every version, the number itself is not."],
  ["o", `import gc, weakref
class N: pass
x, y = N(), N()
x.o, y.o = y, x
r = weakref.ref(x)
del x, y
alive_before = r() is not None
gc.collect()
print(alive_before, r() is None)`, ["False True","True True","True False","False False"], 1, "Cycle survives until the collector runs."],
  ["o", `import weakref
class Big: pass
cache = weakref.WeakValueDictionary()
b = Big()
cache["k"] = b
print("k" in cache)
del b
print("k" in cache)`, ["True\nTrue","False\nFalse","True\nFalse","KeyError"], 2, "When b goes, nobody holds the value any more, and the entry disappears."],
  ["o", `x, y = 256, int("256")
p, q = 100000, int("100000")
print(x is y, p is q, p == q)`, ["True False True","True True True","False False True","True False False"], 0, "256 is created in advance and shared, 100000 is created anew each time."],
  ["o", `import sys
a = "".join(["dyn", "amic_key"])
b = "dynamic_key"
print(a == b, a is b, sys.intern(a) is sys.intern(b))`, ["True True True","True False True","False False True","True False False"], 1, "Equal but distinct until interned."],
  ["o", `import sys
small = [0] * 10
big = [0] * 1000
print(sys.getsizeof(big) > sys.getsizeof(small), sys.getsizeof([[0] * 1000]) < sys.getsizeof(big))`, ["True False","False True","False False","True True"], 3, "Shallow sizes: the outer list holds one pointer."],
  ["o", `import weakref
class Res: pass
log = []
r = Res()
weakref.finalize(r, log.append, "finalized")
del r
print(log)`, ["['finalized']","[]","None","TypeError"], 0, "finalize runs when the object dies."],
  ["o", `import tracemalloc
tracemalloc.start()
before = tracemalloc.take_snapshot()
data = [bytes(1000) for _ in range(200)]
after = tracemalloc.take_snapshot()
top = after.compare_to(before, "lineno")[0]
print(top.size_diff > 150_000, top.count_diff >= 200)
tracemalloc.stop()`, ["False False","True False","True True","TypeError"], 2, "Growth attributed to the line."],
  ["o", `class Node:
    __slots__ = ("v",)
import weakref
try:
    weakref.ref(Node())
    print("fine")
except TypeError:
    print("no weakref slot")`, ["fine","AttributeError","None","no weakref slot"], 3, "With __slots__ there is no place for weak references unless you add \"__weakref__\"."],
  ["o", `def f():
    try:
        1 / 0
    except ZeroDivisionError as e:
        saved = e
    return saved.__traceback__ is not None
print(f())`, ["False","True","NameError","None"], 1, "Saving the exception keeps its traceback (and frames) alive."],
  ["o", `import weakref
class Parent:
    def __init__(self):
        self.child = Child(self)
class Child:
    def __init__(self, parent):
        self.parent = weakref.ref(parent)
p = Parent()
c = p.child
print(c.parent() is p, end=" ")
del p
print(c.parent())`, ["True <Parent object>","False None","True None","AttributeError"], 2, "Upwards the reference is weak. So there is no cycle, and the parent is freed at once."],
  ["o", `import gc
class A: pass
a = A()
print(gc.is_tracked(a), gc.is_tracked(42), gc.is_tracked("s"), gc.is_tracked([]))`, ["True False False True","True True True True","False False False True","True False True True"], 0, "Numbers and strings hold no other objects, so they cannot be part of a cycle."],
  ["t", "Explain how CPython manages memory: refcounting, the cycle GC and pymalloc.", "Every object has a reference count updated on every reference change; when it reaches zero the object is deallocated immediately and its references released (deterministic cleanup). Reference cycles never reach zero, so a generational cycle collector periodically examines container objects, subtracts internal references, and frees groups unreachable from outside. Allocation of small objects (≤512 bytes) goes through pymalloc, which manages pools and arenas to make allocation fast and reduce fragmentation; large objects use the system allocator. Implications: prompt release of resources in the common case, occasional GC pauses for programs with many containers, and memory that may not return to the OS immediately."],
  ["t", "What are weak references for, with three examples?", "A weak reference lets you refer to an object without keeping it alive. Examples: (1) caches (`WeakValueDictionary`) that return existing objects while something else uses them but do not prevent collection; (2) observer/listener registries (`WeakSet`, `weakref.WeakMethod` for bound methods) so subscribers disappear when their owners die, avoiding leaks; (3) back-references in trees (child → parent) to avoid cycles; also associating extra data with objects you do not own (`WeakKeyDictionary`). Requirements: the object’s type must support weakrefs (not int/str/tuple; slotted classes need \"__weakref__\")."],
  ["t", "How do you find a memory leak in a long-running Python service?", "Confirm growth (RSS and Python-level allocations over time under steady load). Reproduce locally. Use tracemalloc: start early, take snapshots before and after repeated operations, and compare by line to find where growing allocations come from. Then find who keeps those objects alive with `gc.get_referrers`, objgraph’s backref graphs, or a heap snapshot tool (memray, guppy). Typical culprits: unbounded caches (including lru_cache on methods), module-level collections, listeners never removed, stored exceptions/tracebacks, long-lived tasks or threads holding frames. Fix ownership (bound caches, weak references, unregister, clear tracebacks), add a regression test that checks memory after N iterations, and monitor."],
  ["t", "Why should you not rely on __del__, and what should you use instead?", "`__del__` runs when the refcount hits zero, or when the GC collects a cycle containing the object, or possibly never (interpreter shutdown, other implementations with different GCs). Exceptions inside it are printed and ignored, module globals may be None at shutdown, and it can resurrect objects. So resources released in `__del__` may leak or close at unpredictable times. Use context managers (`with`) or explicit close() for deterministic release, and `weakref.finalize` as a safety net (runs at most once, at GC or exit, can be called early)."],
  ["t", "What is interning, and why must you not use `is` to compare values?", "Interning means reusing one shared object for equal immutable values: CPython caches small ints (-5..256), interns many identifier-like strings automatically, shares constants within a code object, and lets you intern strings explicitly with sys.intern (useful for memory and fast dict lookups on repeated keys). Because whether two equal values are the same object depends on version, how they were created, and compile-time constant sharing, `a is b` for numbers or strings gives inconsistent results. Use `==` for values; use `is` only for singletons (None, True, False, sentinels)."],
  ["t", "When and how would you tune the garbage collector?", "Tune only after measuring GC cost (gc.callbacks timing, gc.set_debug(gc.DEBUG_STATS), profiling pauses). Options: raise thresholds for allocation-heavy batch jobs creating many short-lived containers; call `gc.collect()` at idle points; `gc.freeze()` after start-up in pre-fork servers so long-lived objects are not rescanned (and copy-on-write pages are not touched in workers); disable GC temporarily during a bulk load known to create no cycles. Reducing container churn (tuples, slots, NumPy arrays) helps more. Disabling GC permanently turns any cycle into a leak."],
  ["t", "Explain why `sys.getsizeof` can mislead and how to measure real memory usage.", "`sys.getsizeof` reports only the shallow size of one object: a list’s pointer array, not the elements; a dict’s table, not keys and values; an instance’s object header, not its `__dict__`. Shared objects (interned strings, small ints) make deep sums ambiguous too. For deep sizes walk the object graph (pympler.asizeof, handling shared objects once); for process-level usage use tracemalloc (Python allocations by line), memray or heap profilers, and RSS from the OS. Compare before/after measurements rather than absolute numbers."],
  ["t", "How do exceptions and tracebacks cause memory retention?", "A traceback references the frames of every function it passed through, and each frame references its local variables, which may include large objects. Storing an exception (in a list of errors, an attribute, a future) keeps all of that alive. Inside a function, assigning the caught exception to a local creates a cycle (frame → exception → traceback → frame), which only the cycle GC can break; that is why Python deletes the `except ... as e` name automatically. Mitigate by storing only what you need (type, message, formatted traceback string), calling `traceback.clear_frames(tb)`, or setting `e.__traceback__ = None` when keeping exceptions."],
  ["t", "What changed with immortal objects (PEP 683) and why does it matter?", "Since 3.12 certain objects (None, True, False, small ints, interned strings created at start-up, some static types) are immortal: their reference count is set to a special value and never modified. This avoids writing to their memory on every reference change, which reduces cache-line contention between cores, makes copy-on-write after fork more effective, and is a prerequisite for per-interpreter GILs and free-threading. For user code nothing changes semantically, except that sys.getrefcount for such objects returns a huge constant."],
  ["t", "What memory considerations matter for large data processing in Python?", "Python objects have significant overhead (an int is ~28 bytes, a small dict hundreds), so millions of small objects cost far more than the raw data. Strategies: stream instead of materialising (generators, chunked reads); use compact representations (tuples, `__slots__`, `array`, NumPy/Arrow/Polars columns); intern repeated strings or use categoricals; avoid copies (memoryview, slicing views in NumPy); free large intermediates early (del, smaller scopes); and process in chunks or out-of-core. Measure with tracemalloc/memray and watch peak memory, not just steady state."],
  ["c", "Leak-free observer registry", "Write `Signal` with `connect(callback)` (accepting functions and **bound methods**), `send(*args)` returning results of live callbacks, and `__len__` counting live callbacks. Store bound methods with `weakref.WeakMethod` and functions with `weakref.ref`, so deleting the owner object removes its callback automatically.", `class Signal:
    def __init__(self):
        self.callbacks = []
    def connect(self, cb):
        self.callbacks.append(cb)
    def send(self, *args):
        return [cb(*args) for cb in self.callbacks]
    def __len__(self):
        return len(self.callbacks)`, `import gc
class Listener:
    def __init__(self, name): self.name = name
    def on(self, x): return self.name + str(x)
def plain(x): return "fn" + str(x)
s = Signal()
a, b = Listener("a"), Listener("b")
s.connect(a.on); s.connect(b.on); s.connect(plain)
assert s.send(1) == ["a1", "b1", "fn1"] and len(s) == 3
del a; gc.collect()
assert s.send(2) == ["b2", "fn2"] and len(s) == 2`, `import weakref

class Signal:
    def __init__(self):
        self._refs = []
    def connect(self, cb):
        ref = weakref.WeakMethod(cb) if hasattr(cb, "__self__") else weakref.ref(cb)
        self._refs.append(ref)
    def _live(self):
        live = [(r, r()) for r in self._refs]
        self._refs = [r for r, cb in live if cb is not None]
        return [cb for _, cb in live if cb is not None]
    def send(self, *args):
        return [cb(*args) for cb in self._live()]
    def __len__(self):
        return len(self._live())`],
  ["c", "Deep size estimate", "Write `deep_size(obj)` that sums `sys.getsizeof` over obj and everything reachable through lists, tuples, sets, dicts (keys and values) and instance `__dict__`s, counting each object once (by id) to handle sharing and cycles.", `import sys

def deep_size(obj):
    return sys.getsizeof(obj)`, `import sys
shared = "x" * 100
data = [shared, shared, {"k": [1, 2]}]
data.append(data)
expected = (sys.getsizeof(data) + sys.getsizeof(shared) + sys.getsizeof(data[2]) + sys.getsizeof("k")
            + sys.getsizeof(data[2]["k"]) + sys.getsizeof(1) + sys.getsizeof(2))
assert deep_size(data) == expected, (deep_size(data), expected)
class P:
    def __init__(self): self.payload = [0] * 50
p = P()
assert deep_size(p) > sys.getsizeof(p) + sys.getsizeof(p.payload)`, `import sys

def deep_size(obj):
    seen = set()
    stack = [obj]
    total = 0
    while stack:
        o = stack.pop()
        if id(o) in seen:
            continue
        seen.add(id(o))
        total += sys.getsizeof(o)
        if isinstance(o, dict):
            stack.extend(o.keys()); stack.extend(o.values())
        elif isinstance(o, (list, tuple, set, frozenset)):
            stack.extend(o)
        elif hasattr(o, "__dict__") and not isinstance(o, type):
            stack.append(vars(o))
    return total`],
  ["c", "Bounded LRU memo that does not leak instances", "Write decorator `memo_method(maxsize)` for instance methods that caches results **per instance** in a `weakref.WeakKeyDictionary` (instance → OrderedDict of args → result) with LRU eviction at `maxsize` entries per instance. Instances must be collectable after deletion.", `import functools

def memo_method(maxsize):
    def deco(fn):
        return functools.lru_cache(maxsize)(fn)
    return deco`, `import gc, weakref
calls = []
class Repo:
    @memo_method(2)
    def get(self, k):
        calls.append(k); return k * 2
r = Repo()
r.get(1); r.get(1); r.get(2); r.get(3); r.get(1)
assert calls == [1, 2, 3, 1], calls
w = weakref.ref(r)
del r; gc.collect()
assert w() is None, "instance kept alive"`, `import functools, weakref
from collections import OrderedDict

def memo_method(maxsize):
    def deco(fn):
        caches = weakref.WeakKeyDictionary()
        @functools.wraps(fn)
        def wrapper(self, *args):
            cache = caches.setdefault(self, OrderedDict())
            if args in cache:
                cache.move_to_end(args)
                return cache[args]
            result = fn(self, *args)
            cache[args] = result
            if len(cache) > maxsize:
                cache.popitem(last=False)
            return result
        return wrapper
    return deco`],
],
/* == end memory-gc == */
/* == performance == */
'performance': [
  ["m", "First step before optimising?", ["Rewrite in C","Measure and profile to find the actual hot spot","Add caching everywhere","Use threads"], 1, "Otherwise you polish a place that takes two per cent of the time."],
  ["m", "Which clock should you use for timing code?", ["time.time()","datetime.now()","time.clock()","time.perf_counter()"], 3, "It only runs forwards and has the finest steps. time.time() can jump."],
  ["m", "For timeit micro-benchmarks, report…", ["the minimum of several repeats","the mean","the maximum","the first run"], 0, "Disturbances only make a run slower, so the quickest one is the cleanest."],
  ["m", "In cProfile output, tottime is…", ["total including callees","number of calls","time inside the function itself","wall time"], 2, "cumtime also contains everything that the function calls."],
  ["m", "What is py-spy?", ["A linter","A test runner","A debugger only","A low-overhead sampling profiler that attaches to running processes"], 3, "It samples from outside, so the process needs no preparation and no restart."],
  ["m", "Membership test in a list inside a loop costs…", ["O(1) per test","O(n) per test, O(n·m) overall","O(log n)","Nothing"], 1, "A set or dict needs about one step per lookup."],
  ["m", "Which is O(1) at both ends?", ["list","tuple","collections.deque","str"], 2, "With a list, pop(0) has to move all the other entries."],
  ["m", "Best way to build a big string from parts?", ["\"\".join(parts)","+= in a loop","format in a loop","reduce"], 0, "Each += may copy everything so far. join knows the full length beforehand."],
  ["m", "heapq is best for…", ["sorting once","top-k and priority queues (O(log n) push/pop)","membership","random access"], 1, "heapq.nlargest(10, rows) needs no complete sorting."],
  ["m", "The N+1 query problem is…", ["a math error","a GIL issue","a cache bug","one query for a list plus one per item, instead of a batched query"], 3, "In Django select_related or prefetch_related, in SQLAlchemy selectinload."],
  ["m", "Logging `log.debug(f\"{expensive()}\")` costs…", ["the expensive call even when debug logging is disabled","nothing when debug is off","only memory","a thread"], 0, "Use log.debug(\"%s\", value)."],
  ["m", "When is NumPy much faster than Python loops?", ["Always","String processing","Numeric operations on whole arrays (vectorised C loops)","Small lists"], 2, "Avoid Python-level loops over arrays."],
  ["m", "What does lru_cache trade for speed?", ["CPU","Correctness","Nothing","Memory and potential staleness"], 3, "So limit it with maxsize, and think about when an entry becomes wrong."],
  ["m", "Why can a generator expression be slower than a list comprehension in some cases?", ["They are always faster","Per-item generator resumption overhead; if you need the data twice, recomputing is worse","They use threads","They are interpreted twice"], 1, "In return it needs memory for only one element at a time."],
  ["m", "A part takes 10 % of the running time. What is the most you can gain by making it faster?", ["10 times the speed","50 %","About 10 % of the time","It depends only on the number of cores"], 2, "Amdahl: the other 90 % stay as they are. So look at the largest share first."],
  ["m", "What is new about `profiling.sampling` in Python 3.15?", ["It looks into a process from outside at short intervals and hardly slows it down","It counts every call exactly","It works only with Cython code","It replaces timeit"], 0, "It can also attach to a running process. cProfile remains, as a tracing profiler."],
  ["m", "Which is an algorithmic improvement rather than micro-optimisation?", ["Caching attribute lookups in locals","Replacing nested scans with a dict index","Using f-strings","Removing comments"], 1, "From n · m steps to n + m. Tricks with locals save only a few per cent."],
  ["m", "What does `operator.itemgetter(\"k\")` improve over a lambda key?", ["Correctness","Memory","Nothing","Readability and slightly speed (C implementation)"], 3, "It runs in C and says clearly what is compared. attrgetter does the same for attributes."],
  ["m", "Compile a regex used in a hot loop…", ["once outside the loop (re.compile)","every iteration","never","with eval"], 0, "re has a small cache of its own, but one compile outside is clearer."],
  ["m", "Which statement about micro-optimisations is right?", ["Always worth it","Never","Only in measured hot loops, documented, since CPython releases keep improving","Only in tests"], 2, "They make the code harder to read, and the next version may make them useless."],
  ["o", `nums = list(range(1000))
s = set(nums)
print(999 in nums, 999 in s, type(s).__name__)`, ["True False set","False True set","True True list","True True set"], 3, "The answer is the same. The list needs up to 1,000 steps, the set about one."],
  ["o", `from collections import deque
d = deque([1, 2, 3], maxlen=3)
d.append(4); d.appendleft(0)
print(list(d))`, ["[0, 1, 2, 3, 4]","[0, 2, 3]","[2, 3, 4]","[0, 1, 2]"], 1, "maxlen removes an entry at the opposite end when a new one comes in."],
  ["o", `import heapq
scores = {"a": 5, "b": 9, "c": 7, "d": 1}
print(heapq.nlargest(2, scores, key=scores.get), heapq.nsmallest(1, scores.values()))`, ["['b', 'a'] [1]","[9, 7] [1]","['b', 'c'] [1]","TypeError"], 2, "With key= you get the names with the largest values, without sorting them all."],
  ["o", `import bisect
grades = [60, 70, 80, 90]
letters = "FDCBA"
print([letters[bisect.bisect(grades, s)] for s in (55, 70, 85, 99)])`, ["['F', 'C', 'B', 'A']","['F', 'D', 'B', 'A']","['D', 'C', 'B', 'A']","IndexError"], 0, "Binary search thresholds."],
  ["o", `from collections import Counter
c = Counter("mississippi")
print(c.most_common(2), c["s"])`, ["[('s', 4), ('i', 4)] 4","[('i', 4), ('s', 4)] 4","[('i', 4), ('p', 2)] 4","TypeError"], 1, "Two letters appear four times. The one that was seen first comes first."],
  ["o", `import statistics
times = [10] * 9 + [500]
print(statistics.mean(times), statistics.median(times), max(times))`, ["59 59 500","10 10.0 500","59 500 10","59 10.0 500"], 3, "Nine of ten are quick, but the average suggests 59. So give median and p95."],
  ["o", `import cProfile, pstats, io
def slow(): return sum(i * i for i in range(2000))
p = cProfile.Profile()
p.enable(); slow(); p.disable()
s = io.StringIO()
pstats.Stats(p, stream=s).sort_stats("cumulative").print_stats()
print("slow" in s.getvalue())`, ["True","False","None","TypeError"], 0, "The table lists each function that was called in between."],
  ["o", `from functools import lru_cache
@lru_cache(maxsize=None)
def ways(n):
    return 1 if n <= 1 else ways(n - 1) + ways(n - 2)
print(ways(80), ways.cache_info().misses)`, ["37889062373143906 80","23416728348467685 81","37889062373143906 81","RecursionError"], 2, "Memoised Fibonacci-like recursion: 81 distinct n."],
  ["o", `customers = [{"id": i, "n": f"c{i}"} for i in range(5)]
orders = [{"c": i % 5} for i in range(12)]
by_id = {c["id"]: c for c in customers}
counts = {}
for o in orders:
    name = by_id[o["c"]]["n"]
    counts[name] = counts.get(name, 0) + 1
print(counts)`, ["{'c0': 2, 'c1': 2, 'c2': 2, 'c3': 3, 'c4': 3}","{'c0': 12}","KeyError","{'c0': 3, 'c1': 3, 'c2': 2, 'c3': 2, 'c4': 2}"], 3, "The dict is built once, then each order needs only one lookup."],
  ["o", `parts = []
for i in range(5):
    parts.append(str(i))
print("".join(parts), "-".join(map(str, range(3))))`, ["0 1 2 3 4 0-1-2","01234 0-1-2","01234 012","TypeError"], 1, "join puts the parts together in a single pass."],
  ["o", `from operator import itemgetter, attrgetter
rows = [("b", 2), ("a", 2), ("c", 1)]
print(sorted(rows, key=itemgetter(1, 0)))`, ["[('a', 2), ('b', 2), ('c', 1)]","[('c', 1), ('b', 2), ('a', 2)]","[('c', 1), ('a', 2), ('b', 2)]","TypeError"], 2, "First by field 1, and with equal values by field 0."],
  ["o", `import re
pat = re.compile(r"(\\d+)-(\\d+)")
print([int(a) + int(b) for a, b in pat.findall("1-2 10-20 x-y")])`, ["[3, 30]","[3]","['1-2', '10-20']","TypeError"], 0, "findall returns the two groups of each match; x-y does not fit."],
  ["t", "Describe your workflow for making a slow Python function faster.", "Define the goal and metric (latency, throughput, memory) with realistic inputs; write or keep a benchmark (timeit/pyperf or a scripted run) and tests for correctness. Profile (cProfile with sort by cumulative/tottime, or py-spy/scalene) to find the hot spots. Fix the biggest problem first, usually algorithmic or I/O-related (better data structures, batching, caching, avoiding repeated work). Re-measure after each change, keep changes that matter, and document numbers in the PR. Only then consider micro-optimisations, vectorisation, compiled extensions or parallelism, and stop when the goal is met."],
  ["t", "Explain the difference between deterministic and sampling profilers and when to use each.", "Deterministic profilers (cProfile, profile) record every function call and return, giving exact call counts and per-function times, but add significant overhead that distorts small functions and makes them unsuitable for production. Sampling profilers (py-spy, scalene, pyinstrument) periodically capture stacks, with low overhead and statistical accuracy, can attach to running processes, show native frames and produce flame graphs. Use cProfile in development to find call counts and N+1 patterns; use sampling profilers in production or for long-running workloads, and line profilers (line_profiler, scalene) to zoom into one function."],
  ["t", "How do data structure choices affect performance in Python? Give examples.", "Lists: O(1) append/pop at end, O(n) insert/pop at front and membership. deque: O(1) at both ends (queues, sliding windows). set/dict: O(1) average membership and lookup (deduplication, indexes, joins). heapq: O(log n) push/pop (priority queues, top-k, merging sorted streams). bisect: O(log n) search in sorted lists (range lookups, thresholds). Counter/defaultdict: concise counting/grouping in C-backed loops. Examples: replacing `if x in big_list` with a set turned O(n·m) into O(n); `list.pop(0)` queues replaced by deque; building a dict index instead of scanning for each lookup."],
  ["t", "What are the most common performance anti-patterns in Python web services?", "N+1 database queries (loading related objects in a loop); unbounded or missing pagination; doing I/O sequentially that could be batched or concurrent; missing indexes; serialising huge responses with slow JSON libraries; computing expensive values per request that could be cached; eager debug logging and string formatting; CPU-heavy work in request threads or the event loop; creating clients/connections per request instead of pooling; and loading whole files or result sets into memory. Most are found quickly with APM traces, query logging and profilers."],
  ["t", "When should you use caching, and what are its risks?", "Cache when the same expensive computation or I/O repeats with the same inputs and results can tolerate some staleness: memoising pure functions (lru_cache), per-instance derived values (cached_property), HTTP responses, database reads (Redis with TTL), compiled templates/regexes. Risks: stale data (need TTLs or invalidation on writes), memory growth (bound sizes), cache stampedes (many concurrent misses recompute; use single-flight or locks), keys that miss inputs (wrong results), caching mutable objects that callers modify, and complexity in multi-instance deployments (local caches diverge)."],
  ["t", "When should you reach for NumPy, Cython/Rust, Numba or PyPy?", "NumPy/pandas/Polars: numeric or tabular data where operations can be expressed on whole arrays/columns (vectorisation gives 10-100x). Numba: numeric loops that cannot be vectorised easily, with minimal code changes (@njit). Cython or Rust (PyO3/maturin): custom hot logic needing native speed, control over memory or releasing the GIL for parallelism, at the cost of a build pipeline. PyPy: long-running pure-Python applications that benefit from a tracing JIT, if their C-extension dependencies work. Always profile first; the hot spot may be I/O, an algorithm, or a library call where none of these help."],
  ["t", "How do you benchmark correctly and avoid misleading results?", "Use realistic input sizes and data distributions; separate setup from the measured code; repeat runs and report the minimum (micro-benchmarks) or distributions/percentiles (end-to-end); warm up (3.11+ specialises after a few dozen calls); control noise (no other heavy processes, CPU frequency scaling; pyperf can isolate); check the result so the work is not optimised away; compare against a baseline on the same machine and Python version. Beware micro-benchmarks that do not reflect production bottlenecks, and always confirm improvements end to end."],
  ["t", "How can logging and string formatting hurt performance, and how do you avoid it?", "Formatting messages eagerly (`log.debug(f\"state {expensive_repr(obj)}\")`) computes the string and any embedded expensive calls even when the log level filters the record out. High-volume logging with complex formatting, synchronous handlers writing to slow destinations, and logging inside tight loops add measurable overhead. Use lazy %-style arguments (`log.debug(\"state %s\", obj)`), guard expensive diagnostics with `if log.isEnabledFor(logging.DEBUG):`, use QueueHandler for non-blocking output, sample high-volume logs, and avoid logging per item in hot loops."],
  ["t", "Explain amortised complexity with list.append and why string += is risky.", "list.append is amortised O(1): the list over-allocates capacity, so most appends just write into spare space, and occasional resizes copy all elements but happen geometrically rarely, averaging O(1) per append. String concatenation `s += t` creates a new string each time because strings are immutable, copying everything: O(n) per step and O(n²) overall. CPython has an optimisation that resizes in place when the string has a single reference, which often hides the cost, but it fails when another reference exists, in other implementations, or in some contexts. Collect parts in a list and `\"\".join` them for guaranteed linear time."],
  ["t", "What is the trade-off between performance work and code maintainability?", "Optimised code is often longer, less idiomatic and more fragile: local aliases, manual inlining, caches with invalidation logic, vectorised expressions that are hard to read, native extensions needing separate build pipelines. That cost is paid by every future reader and maintainer. So optimise only measured bottlenecks that matter for users or costs, prefer algorithmic improvements that also simplify code, isolate optimised sections behind clear interfaces with tests and benchmarks, document why (with numbers), and revisit when Python versions or requirements change. Sometimes scaling hardware is cheaper than engineering time."],
  ["c", "From O(n·m) to O(n + m)", "Write `join_orders(customers, orders)` returning a list of `(customer_name, order_total)` for each order in input order, where customers is a list of dicts with `id`/`name` and orders have `customer_id`/`total`. Orders with unknown customers are skipped. It must handle 20,000 customers × 20,000 orders quickly (build an index).", `def join_orders(customers, orders):
    out = []
    for o in orders:
        for c in customers:
            if c["id"] == o["customer_id"]:
                out.append((c["name"], o["total"]))
    return out`, `import time
cs = [{"id": i, "name": "c%d" % i} for i in range(20000)]
os_ = [{"customer_id": (i * 7) % 20003, "total": i} for i in range(20000)]
t = time.perf_counter()
r = join_orders(cs, os_)
assert time.perf_counter() - t < 0.5, "too slow"
assert r[:2] == [("c0", 0), ("c7", 1)] and len(r) == sum(1 for o in os_ if o["customer_id"] < 20000)`, `def join_orders(customers, orders):
    names = {c["id"]: c["name"] for c in customers}
    return [(names[o["customer_id"]], o["total"]) for o in orders if o["customer_id"] in names]`],
  ["c", "Top-k streaming", "Write `top_k(stream, k, key)` returning the k items with the largest key values in descending order using a bounded heap of size k (do not sort the whole stream). Ties keep the earliest item first. The stream may be a generator.", `def top_k(stream, k, key):
    return sorted(stream, key=key)[-k:][::-1]   # sorts everything, and ties come out in the wrong order`, `import itertools
data = [("a", 5), ("b", 9), ("c", 7), ("d", 9), ("e", 1)]
assert top_k(iter(data), 3, key=lambda x: x[1]) == [("b", 9), ("d", 9), ("c", 7)]
assert top_k(iter([]), 2, key=abs) == []
big = (i % 1000 for i in range(200000))
assert top_k(big, 2, key=lambda x: x) == [999, 999]`, `import heapq, itertools

def top_k(stream, k, key):
    heap = []
    counter = itertools.count()
    for item in stream:
        entry = (key(item), -next(counter), item)
        if len(heap) < k:
            heapq.heappush(heap, entry)
        elif entry > heap[0]:
            heapq.heapreplace(heap, entry)
    return [item for _, _, item in sorted(heap, reverse=True)]`],
  ["c", "Memoised path counter", "Count paths in a grid from the top-left to the bottom-right moving only right or down, avoiding blocked cells given as a set of (r, c). Write `paths(rows, cols, blocked)` using memoisation (functools.cache or a dict) so a 60x60 grid is instant.", `def paths(rows, cols, blocked):
    def go(r, c):
        if (r, c) in blocked or r >= rows or c >= cols:
            return 0
        if (r, c) == (rows - 1, cols - 1):
            return 1
        return go(r + 1, c) + go(r, c + 1)
    return go(0, 0)`, `import time
assert paths(3, 3, set()) == 6 and paths(3, 3, {(1, 1)}) == 2 and paths(2, 2, {(0, 0)}) == 0
t = time.perf_counter()
assert paths(11, 11, set()) == 184756
assert time.perf_counter() - t < 0.05, "too slow: memoise the recursion"
assert paths(60, 60, set()) == 24356699707654619143838606602026720`, `from functools import lru_cache

def paths(rows, cols, blocked):
    blocked = frozenset(blocked)
    @lru_cache(maxsize=None)
    def go(r, c):
        if (r, c) in blocked or r >= rows or c >= cols:
            return 0
        if (r, c) == (rows - 1, cols - 1):
            return 1
        return go(r + 1, c) + go(r, c + 1)
    return go(0, 0)`],
],
/* == end performance == */
/* == bytecode == */
'bytecode': [
  ["m", "What does CPython execute?", ["Source text directly","Bytecode instructions in code objects, run by the evaluation loop","Machine code always","AST nodes"], 1, "The source is translated first, then the evaluation loop runs the instructions."],
  ["m", "Correct pipeline order?", ["AST → tokens → bytecode","bytecode → AST → tokens","source → machine code","tokens → AST → code object → eval loop"], 3, "The tree comes from the PEG parser (3.9), the code object from the tree."],
  ["m", "Where is a function’s bytecode?", ["fn.__code__.co_code","fn.__dict__","fn.__bytes__","sys.modules"], 0, "Plus co_consts, co_names, co_varnames."],
  ["m", "Why are local variables fast?", ["They are cached on disk","They are in registers","They are array slots accessed by index (LOAD_FAST)","They are global"], 2, "The compiler gives each local a number, so no dictionary is searched."],
  ["m", "What causes UnboundLocalError?", ["A typo","Global keyword","Closures","A name assigned anywhere in the function is local everywhere; reading it before assignment"], 3, "co_varnames shows it."],
  ["m", "Which instruction reads a closure variable?", ["LOAD_FAST","LOAD_DEREF","LOAD_GLOBAL","LOAD_ATTR"], 1, "Outer and inner function share a cell, and the inner one reads from it."],
  ["m", "What did PEP 659 (3.11) add?", ["A JIT","No-GIL","The specialising adaptive interpreter","Pattern matching"], 2, "It made 3.11 about 25 % faster on average than 3.10."],
  ["m", "What is a specialised instruction?", ["A variant like BINARY_OP_ADD_INT used when observed types are stable","A JIT-compiled function","A C extension","A decorator"], 0, "It checks cheaply whether the types still fit, and takes the short way."],
  ["m", "What happens if a specialised instruction’s guard keeps failing?", ["Crash","It de-optimises back to the generic instruction","It raises TypeError","It recompiles the module"], 1, "This is why it is called adaptive: it may later adapt to other types."],
  ["m", "What is constant folding?", ["Removing constants","Caching globals","Inlining functions","Computing constant expressions like 60 * 60 at compile time"], 3, "`60 * 60` stands in the bytecode as 3600 already."],
  ["m", "What does `python -O` remove?", ["assert statements and if __debug__ blocks","Comments","Docstrings","Type hints"], 0, "With `-OO` the docstrings go as well. So never check input with assert."],
  ["m", "What does a .pyc file contain?", ["Machine code","Source code","A marshalled code object with a header (magic number, mtime/size or hash)","Encrypted code"], 2, "The header tells whether the file fits this version and this source."],
  ["m", "Is a 3.11 .pyc usable by 3.12?", ["Yes","Only for pure Python","Only with -O","No: bytecode is version-specific (magic number)"], 3, "The magic number differs, so the source is simply translated again."],
  ["m", "Are .pyc files a protection mechanism?", ["Yes","No: they are easily disassembled/decompiled","Only with -O","Only for C"], 1, "`dis` shows the instructions, and decompilers give the logic back."],
  ["m", "What is a frame?", ["A GUI element","A module","The runtime state of one call: locals, value stack, instruction pointer, caller link","A thread"], 2, "Generators keep theirs."],
  ["m", "What does a `try` block cost since Python 3.11 if no exception is raised?", ["Practically nothing: a table says where to go on after an error","One instruction for entering and one for leaving","As much as an if","As much as a function call"], 0, "The table is only looked at when something has failed. The exception itself is the expensive part."],
  ["m", "Which tool shows bytecode?", ["inspect.getsource","dis.dis","ast.dump","tokenize"], 1, "dis.Bytecode(fn) gives the same information as objects."],
  ["m", "Why is reasoning only from instruction counts misleading?", ["It is always right","dis is wrong","Bytecode is cached","Instructions differ hugely in cost (a CALL or CONTAINS_OP on a list vs LOAD_FAST)"], 3, "One CONTAINS_OP may be one lookup or a million comparisons. Use timeit."],
  ["m", "What is true of the JIT compiler in CPython 3.14 and 3.15?", ["It is experimental and off by default; PYTHON_JIT=1 switches it on","It is always on","It makes Python as fast as C","It replaces the bytecode"], 0, "On average it brings some per cent, so measure with your own program."],
  ["m", "What does `sys.getrecursionlimit()` protect?", ["Memory leaks","The GIL","The C stack from overflowing on deep recursion","Imports"], 2, "The default is 1000. Beyond it you get a RecursionError instead of a crash."],
  ["o", `def f(a, b):
    c = a + b
    return c
print(f.__code__.co_varnames, f.__code__.co_argcount)`, ["('a', 'b') 2","('c',) 0","('a', 'b', 'c') 3","('a', 'b', 'c') 2"], 3, "The parameters come first, then the other local variables."],
  ["o", `import dis
print([i.opname for i in dis.get_instructions(compile("x = 60 * 60 * 24", "<s>", "exec"))][1:3])`, ["['LOAD_CONST', 'LOAD_CONST']","['LOAD_CONST', 'STORE_NAME']","['BINARY_OP', 'STORE_NAME']","['RESUME', 'LOAD_CONST']"], 1, "Folded into one constant."],
  ["o", `import dis
def f():
    return total
def g(total):
    return total
def kind(fn):
    return [i.opname.split("_")[1] for i in dis.get_instructions(fn) if i.argval == "total"]
print(kind(f), kind(g))`, ["['FAST'] ['FAST']","['GLOBAL'] ['GLOBAL']","['GLOBAL'] ['FAST']","['NAME'] ['FAST']"], 2, "Without an assignment or parameter the name is global. A parameter has a numbered place."],
  ["o", `x = 1
def f():
    try:
        print(x)
    except UnboundLocalError:
        print("unbound")
    x = 2
f()
print("x" in f.__code__.co_varnames)`, ["unbound\nTrue","1\nFalse","unbound\nFalse","1\nTrue"], 0, "The assignment further down makes x local for the whole function."],
  ["o", `def outer():
    n = 0
    def inner():
        return n
    return inner
print(outer.__code__.co_cellvars, outer().__code__.co_freevars)`, ["() ('n',)","('n',) ('n',)","('n',) ()","() ()"], 1, "The outer function owns the cell, the inner one has the name as a free variable."],
  ["o", `import dis
def g(): return len([1, 2])
print([i.opname for i in dis.get_instructions(g)][1])`, ["LOAD_FAST","CALL","BUILD_LIST","LOAD_GLOBAL"], 3, "Built-in names are looked up after the globals, by the same instruction."],
  ["o", `import dis
def add(a, b): return a + b
for _ in range(60): add(1, 2)
names = [i.opname for i in dis.get_instructions(add, adaptive=True)]
print(any(n.startswith("BINARY_OP_ADD") for n in names))`, ["True","False","TypeError","None"], 0, "After the warm-up the instruction has adapted to int."],
  ["o", `import sys
def depth(n):
    return depth(n + 1) if n < 50 else sys._getframe().f_back.f_code.co_name
print(depth(0))`, ["<module>","None","depth","RecursionError"], 2, "The caller of the innermost depth() is depth() itself."],
  ["o", `def gen():
    x = yield 1
    yield x * 2
g = gen()
next(g)
print(dict(g.gi_frame.f_locals), g.send(5))`, ["{'x': 5} 10","{'x': None} 10","TypeError","{} 10"], 3, "Frame locals before send: x not yet assigned."],
  ["o", `import ast
tree = ast.parse("a = b + 1")
print(type(tree.body[0]).__name__, type(tree.body[0].value).__name__, tree.body[0].targets[0].id)`, ["Expr BinOp a","Assign BinOp a","Assign Add b","Module BinOp a"], 1, "The tree has a node for the assignment, and its value is a binary operation."],
  ["o", `code = compile("print(sum(range(4)))", "<demo>", "exec")
print(type(code).__name__, code.co_filename)
exec(code)`, ["function <demo>\n6","code <string>\n6","code <demo>\n6","code <demo>\n10"], 2, "compile() returns a code object, and exec() runs it."],
  ["o", `import dis
def comp(xs): return [x * 2 for x in xs]
ops = {i.opname for i in dis.get_instructions(comp)}
print("LIST_APPEND" in ops, "MAKE_FUNCTION" in ops)`, ["True False","True True","False True","False False"], 0, "Since 3.12 there is no hidden function for a list comprehension."],
  ["t", "Describe the path from source code to execution in CPython.", "The tokenizer turns source text into tokens; the PEG parser (3.9+) builds an AST; the compiler performs some optimisations (constant folding, dead-code removal) on the AST and generates code objects (bytecode plus constants, names and line tables) for the module and each function/class body; imported modules cache code objects in .pyc files. At runtime the evaluation loop executes bytecode in frames, one per call, with the specialising adaptive interpreter rewriting hot instructions to type-specialised variants (3.11+), and optionally a JIT in 3.13+ builds. You can inspect each stage with tokenize, ast, compile, dis and sys._getframe."],
  ["t", "What does a code object contain and how does it relate to a function object?", "A code object is immutable and static: bytecode (`co_code`), constants (`co_consts`, including nested code objects), names used for globals/attributes (`co_names`), local variable names (`co_varnames`), closure variables (`co_cellvars`, `co_freevars`), argument counts, flags (generator, coroutine), filename, first line and line tables. A function object wraps a code object with runtime context: the globals dict, default values, keyword defaults, closure cells, annotations, name and qualname. Many function objects can share one code object (e.g. closures created in a loop)."],
  ["t", "Explain the 3.11+ specialising adaptive interpreter and what it means for writing fast code.", "Each bytecode instruction has inline cache space. After an instruction executes enough times (warm-up), the interpreter replaces it in place with a specialised version based on observed operand types: integer addition, attribute access on instances of a known class layout, calls to Python functions with exact argument counts, global loads from unchanged dicts. Specialised instructions check cheap guards and de-optimise if the assumptions stop holding. Practical implication: code where each site sees consistent types (monomorphic) runs faster than highly polymorphic code; avoid mutating classes and globals in hot paths. Most code benefits without changes."],
  ["t", "Why does UnboundLocalError happen, using compiler terms?", "At compile time the compiler scans each function body: any name that is assigned (including augmented assignment, for targets, imports, except-as, with-as, def/class statements) becomes a local variable stored in a fast slot, unless declared global or nonlocal. All references to that name inside the function use LOAD_FAST. If a read executes before any assignment, the slot is empty and Python raises UnboundLocalError (a subclass of NameError), even when a global with the same name exists. The fix is declaring the scope, renaming, or passing the value in."],
  ["t", "What are .pyc files, when are they regenerated, and what operational settings matter?", "Importing a module writes `__pycache__/name.cpython-XY.pyc` containing a header (magic number identifying the bytecode version, flags, and either source mtime+size or a source hash) followed by the marshalled code object. On import, if the header matches the source, the cached code is used; otherwise the module is recompiled and the cache rewritten. The main script is not cached. Operationally: precompile in images with `python -m compileall` for faster cold starts, use `PYTHONDONTWRITEBYTECODE=1` in read-only environments, hash-based pycs (PEP 552) for reproducible builds, and never ship .pyc-only as protection."],
  ["t", "What optimisations does the CPython compiler do, and which does it deliberately not do?", "It folds constant expressions (arithmetic on literals, short string/tuple multiplications), converts membership tests against literal lists/sets to tuple/frozenset constants, removes unreachable code after return/raise, simplifies jumps, strips asserts and __debug__ blocks under -O, and (3.12) inlines comprehensions. It does not inline function calls, hoist loop-invariant expressions, eliminate repeated attribute lookups, or specialise by types at compile time, because Python semantics allow almost everything to change at runtime (globals rebinding, __getattr__, monkeypatching). Optimisation happens at runtime instead (specialisation, JIT)."],
  ["t", "How do frames relate to generators and coroutines?", "Normally a frame is created on call and discarded on return. A generator or coroutine owns its frame: calling the function creates the object with an unstarted frame; each resume (next, send, await step) continues executing that frame from its saved instruction pointer with its locals intact; yield/await suspends it again. The frame is released when the generator finishes or is closed. This is why generators can keep state cheaply, why `gi_frame.f_locals` shows their variables, and why tracebacks through coroutines show suspended frames."],
  ["t", "How would you use dis to explain a behaviour to a colleague?", "Pick a small function that shows the behaviour (e.g. why `x += 1` is not atomic, why a closure sees late values, why a comprehension does not leak its variable), run `dis.dis(fn)`, and walk through the instructions: loads push values, operations pop and push, stores write locals/globals/cells. Point out the specific instructions (LOAD_GLOBAL/BINARY_OP/STORE_GLOBAL as three steps; LOAD_DEREF reading a cell at call time). Use it for understanding semantics, not for performance claims (instruction costs vary and opcodes change between versions)."],
  ["t", "What is the role of sys.getrecursionlimit and why did 3.11/3.12 change recursion behaviour?", "The recursion limit (default 1000) bounds the depth of Python-level recursion to avoid overflowing the C stack, raising RecursionError instead of crashing. In 3.11 Python-to-Python calls stopped consuming C stack frames (the eval loop handles them inline), making calls cheaper and deep Python recursion less risky; 3.12 separated the Python recursion limit from C recursion protection. Still, Python lacks tail-call optimisation: convert deep recursion to iteration or explicit stacks for large inputs instead of raising the limit."],
  ["t", "Why is Python slower than C, and how do modern CPython versions narrow the gap?", "Dynamic typing means each operation inspects types at runtime and dispatches; all values are heap-allocated objects with reference counts; attribute access involves dictionary lookups and descriptor protocols; the interpreter loop adds overhead per bytecode instruction; and function calls are relatively expensive. CPython 3.11+ attacks these with adaptive specialisation (type-specific fast paths), cheaper frames and inlined Python calls, zero-cost exception handling, inlined comprehensions, immortal objects, and an experimental JIT. For heavy numeric work, native libraries remain the main tool."],
  ["c", "Find globals used by a function", "Write `globals_used(fn)` returning a sorted list of global (or builtin) names the function reads, using `dis.get_instructions` and the `LOAD_GLOBAL` opname (argval holds the name). Ignore attribute names.", `def globals_used(fn):
    return sorted(fn.__code__.co_names)`, `import math
LIMIT = 3
def f(xs):
    total = sum(x for x in xs if x < LIMIT)
    return math.sqrt(total) + len(xs)
assert globals_used(f) == ["LIMIT", "len", "math", "sum"], globals_used(f)
def g(): return 1
assert globals_used(g) == []`, `import dis

def globals_used(fn):
    names = set()
    def walk(code):
        for ins in dis.get_instructions(code):
            if ins.opname == "LOAD_GLOBAL":
                names.add(ins.argval)
        for const in code.co_consts:
            if hasattr(const, "co_code"):
                walk(const)
    walk(fn.__code__)
    return sorted(names)`],
  ["c", "Count instructions by name", "Write `opcode_histogram(fn)` returning a dict opname → count for the function’s bytecode (excluding `CACHE` and `RESUME`), and `has_loop(fn)` returning True if the function contains a backward jump (`JUMP_BACKWARD`).", `def opcode_histogram(fn):
    return {}
def has_loop(fn):
    return False`, `def looped(n):
    t = 0
    for i in range(n):
        t += i
    return t
def straight(a): return a + 1
h = opcode_histogram(looped)
assert h.get("FOR_ITER") == 1 and "RESUME" not in h and sum(h.values()) > 5
assert has_loop(looped) and not has_loop(straight)
assert opcode_histogram(straight).get("BINARY_OP") == 1`, `import dis
from collections import Counter

def opcode_histogram(fn):
    return dict(Counter(i.opname for i in dis.get_instructions(fn) if i.opname not in ("CACHE", "RESUME")))

def has_loop(fn):
    return any(i.opname.startswith("JUMP_BACKWARD") for i in dis.get_instructions(fn))`],
  ["c", "AST-based linter rule", "Write `find_mutable_defaults(source)` that parses Python source with `ast` and returns a sorted list of function names whose parameter defaults include a list, dict or set literal (or `list()`, `dict()`, `set()` calls).", `def find_mutable_defaults(source):
    return [line.split("(")[0][4:] for line in source.splitlines() if "=[]" in line]`, `src = '''
def ok(a, b=None): pass
def bad1(a, items=[]): pass
def bad2(*, opts={}): pass
async def bad3(x=set()): pass
def ok2(t=(1, 2)): pass
'''
assert find_mutable_defaults(src) == ["bad1", "bad2", "bad3"], find_mutable_defaults(src)`, `import ast

def find_mutable_defaults(source):
    bad = set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            defaults = node.args.defaults + [d for d in node.args.kw_defaults if d is not None]
            for d in defaults:
                if isinstance(d, (ast.List, ast.Dict, ast.Set)) or (
                    isinstance(d, ast.Call) and isinstance(d.func, ast.Name) and d.func.id in ("list", "dict", "set")):
                    bad.add(node.name)
    return sorted(bad)`],
],
/* == end bytecode == */
};
