import { lesson } from '../mk.js';
export default {
/* == memory-gc == */
'memory-gc': lesson({
  learn: ['Explain reference counting and when objects are freed', 'Explain why cycles need the generational garbage collector', 'Use weakref for caches and back-references without leaks', 'Explain small-int caching, string interning and why is on literals is wrong', 'Measure memory with sys.getsizeof, tracemalloc and gc tools', 'Diagnose common memory leaks in long-running services'],
  met: ['Refcount', 'Reachable', 'Freed'],
  boxes: [['name', 'Names', 'key', 'references'], ['obj', 'Object', 'layers', 'ob_refcnt'], ['cyc', 'Cycle', 'route', 'a ↔ b'], ['gc', 'Cycle GC', 'search', 'gen 0/1/2'], ['weak', 'weakref', 'eye', 'no ownership']],
  extra: { gens: { k: 'chips', x: 500, y: 330, w: 860, l: 'MEMORY MANAGEMENT LAYERS', c: ['refcount → freed at 0 (immediate)', 'cycle GC → generations 0/1/2', 'pymalloc → small-object arenas', 'immortal objects (3.12): None, small ints'] } },
  steps: [
    { tag: 'SETUP', n: 'Refcounting', h: 'Reference counting: the primary mechanism',
      p: ['Every CPython object carries a **reference count**: the number of references pointing at it from names, containers, attributes, frames and C code. Binding `a = [1]` sets the count to 1, `b = a` makes it 2, `del a` drops it to 1, and when it reaches **0 the object is freed immediately**, its `__del__` (if any) runs, and the references it held are decremented in turn. `sys.getrefcount(x)` shows the count (one higher than you expect, because the argument itself is a temporary reference).',
        'Immediacy is the big advantage over tracing collectors: files closed by going out of scope are closed **right then** in CPython, memory is returned predictably, and there are no long pauses. The costs: every assignment and container operation touches counts (cache traffic, and the reason for the GIL), and **reference cycles** never reach zero on their own.'],
      c: ['key', 'Refcount hits 0 → object freed immediately (deterministic). Cycles never hit 0 by themselves.'], on: ['name', 'obj'], f: [['name', 'obj', 'good', 'ref']], note: 'a = []; b = a      # refcount 2\ndel a              # 1\nb = None           # 0 → freed now', m: ['2 → 0', 'yes → no', 'immediately'] },
    { tag: 'PROBLEM', n: 'Cycles', h: 'Problem: reference cycles',
      p: ['A cycle is any loop of references: `a.partner = b; b.partner = a`, a node whose children point back to their parent, an exception object stored in a local variable of the frame its traceback references, a closure referring to an object that holds the closure, or a list that contains itself. When the outside names go away, each object in the loop still has a refcount of at least 1 from its neighbour, so refcounting alone never frees them.',
        'Cycles are common in real code: trees with parent pointers, doubly linked lists, observer patterns where subjects and observers reference each other, ORM sessions and identity maps, and caught exceptions (`except E as e:` is cleared automatically at the end of the block for exactly this reason).'],
      c: ['warn', 'Parent pointers, observers, self-referencing containers and stored tracebacks create cycles that refcounting cannot free.'], bad: ['cyc'], f: [['cyc', 'obj', 'bad', 'keeps alive']], note: 'a.partner = b; b.partner = a\ndel a, b         # both still have refcount 1 → leak until the GC runs', m: ['1 each', 'no', 'not yet'] },
    { tag: 'CONCEPT', n: 'Cycle GC', h: 'The generational cycle collector',
      p: ['The `gc` module implements a collector **only for container objects** (lists, dicts, instances, etc.; ints and strings cannot form cycles and are not tracked). It finds groups of objects that are only referenced from **inside** the group: for each tracked object it copies the refcount, subtracts references coming from other tracked objects, and anything left with zero external references and not reachable from an object that has external references is garbage. Those objects are then freed (finalizers run first, PEP 442).',
        'Objects are grouped into **generations** (0, 1, 2) by age, on the observation that most objects die young. A collection of generation 0 runs when allocations minus deallocations exceed a threshold (`gc.get_threshold()`, `(2000, 10, 10)` in 3.14.11 and 3.15); survivors move to older generations, which are collected less often. 3.14.0 replaced this by an incremental collector with only two generations, but because of growing memory in production 3.14.5 went back to the generations, and 3.15 uses them too. The principle, find unreachable cycles periodically, stays.'],
      c: ['key', 'gc finds groups of containers referenced only from within the group; generations make it cheap; it runs on allocation thresholds.'], on: ['gc', 'cyc'], o: { gens: { hl: [1] } }, f: [['gc', 'cyc', 'good', 'collects']], note: 'gc.get_threshold() → (700, 10, 10)   ·   gc.collect() → number of unreachable objects found', m: ['1 each', 'no', 'on collect'] },
    { tag: 'SOLUTION', n: 'weakref', h: 'weakref: referencing without owning',
      p: ['A **weak reference** points to an object without increasing its refcount. `r = weakref.ref(obj)` gives a callable returning the object or `None` once it has been freed. `weakref.WeakValueDictionary` (cache that does not keep values alive), `WeakKeyDictionary` (attach data to objects you do not own without extending their life), `WeakSet` (observers that disappear when unused) and `weakref.finalize(obj, callback)` (cleanup when an object dies, more reliable than `__del__`) cover most needs.',
        'Use them to **break cycles by design**: a child holds a weak reference to its parent; a subject keeps observers in a `WeakSet`; a cache maps ids to objects via `WeakValueDictionary` so it never becomes the only thing keeping big objects alive. Not every object supports weak references: ints, strings, tuples and classes using `__slots__` without `"__weakref__"` do not.'],
      c: ['tip', 'Weak references break ownership cycles: parent links, observer sets, caches. Add "__weakref__" to __slots__ if needed.'], on: ['weak', 'obj'], o: { gens: { hl: [] } }, f: [['weak', 'obj', 'good', 'no +1']], note: 'class Node:\n    def __init__(self, parent=None):\n        self._parent = weakref.ref(parent) if parent else None', m: ['1', 'until owner dies', 'promptly'] },
    { tag: 'CONCEPT', n: '__del__', h: '__del__ and finalizers: use with care',
      p: ['`__del__` runs when an object is about to be destroyed: immediately on refcount zero, or during a GC pass for cyclic garbage. It is **not** a destructor you can rely on for resource cleanup: at interpreter shutdown module globals may already be `None`, exceptions in `__del__` are printed and ignored, and resurrecting `self` (storing it somewhere) is legal but confusing. Since 3.4 (PEP 442) objects with `__del__` in cycles are collected; before that they leaked into `gc.garbage`.',
        'For deterministic cleanup use **context managers** (`with open(...)`) or explicit `close()` methods; for "clean up when this object dies" use `weakref.finalize`, which is guaranteed to run at most once, can be called early, and runs at exit for objects still alive (if `atexit` is true). `tempfile.TemporaryDirectory` uses exactly this pattern.'],
      c: ['warn', 'Do not rely on __del__ for cleanup. Use with-blocks for deterministic release and weakref.finalize as a safety net.'], on: ['obj'], bad: ['gc'], note: 'self._finalizer = weakref.finalize(self, shutil.rmtree, path)\n# runs once: on explicit cleanup(), on GC, or at exit', m: ['0', 'no', 'finalize'] },
    { tag: 'CONCEPT', n: 'Interning', h: 'Small-int cache, interning and immortal objects',
      p: ['CPython pre-creates integers including **-5 to 256** (the range depends on the version) and reuses them, so `a = 256; b = 256; a is b` is True while the same with `100000` may be False (or True, if both constants come from the same code object, which shares constants). Strings that look like identifiers are often **interned** (one shared copy) automatically, and `sys.intern(s)` interns any string explicitly, which saves memory and makes dict lookups faster when the same strings repeat millions of times (CSV column values, JSON keys).',
        'These are **implementation details**: never use `is` to compare numbers or strings; use `==`. `is` is for identity, with singletons like `None`, `True`, `False`, `Ellipsis` and sentinel objects. Since 3.12 (PEP 683) such singletons and small ints are **immortal**: their refcount is never modified, which avoids cache-line contention between threads and is a prerequisite for free-threading.'],
      c: ['warn', 'Small ints (-5..256) and many strings are shared, but that is an implementation detail: compare values with ==, use is only for singletons.'], on: ['obj'], o: { gens: { hl: [3] } }, note: 'x = 256; y = 256; x is y   → True (cached)\nx = int("100000"); y = int("100000"); x is y   → False', m: ['immortal', 'always', 'never'] },
    { tag: 'CONCEPT', n: 'Measuring', h: 'Measuring memory: getsizeof, tracemalloc, gc',
      p: ['`sys.getsizeof(obj)` gives the **shallow** size: a list reports its pointer array, not the objects it points to (a list of 1,000 strings is about 8 KB plus every string separately). For deep sizes, walk references or use `pympler.asizeof`. `tracemalloc.start()` then `snapshot = tracemalloc.take_snapshot(); snapshot.statistics("lineno")[:10]` shows which **source lines** allocated the most memory, and comparing two snapshots pinpoints growth: the standard leak-hunting tool.',
        '`gc.get_objects()`, `gc.get_referrers(obj)` and `objgraph.show_backrefs` answer "who keeps this alive?". In production, track RSS over time (memory that never comes back after load spikes may be allocator fragmentation rather than a leak: CPython’s `pymalloc` keeps arenas for small objects and returns them to the OS only when completely empty).'],
      c: ['tip', 'getsizeof is shallow; tracemalloc snapshot diffs find growth by line; gc.get_referrers shows who holds an object.'], on: ['obj', 'gc'], o: { gens: { hl: [2] } }, note: 'tracemalloc.start(); before = tracemalloc.take_snapshot()\n... ; after = tracemalloc.take_snapshot()\nfor s in after.compare_to(before, "lineno")[:5]: print(s)', m: ['measure', 'tracked', '—'] },
    { tag: 'CASE', n: 'Leak hunting', h: 'Case: the usual suspects in a leaking service',
      p: ['Memory that grows forever in a long-running process is almost never a refcount bug in CPython; it is a **reference you are keeping**: (1) an **unbounded cache** (`@lru_cache(maxsize=None)` on a method keyed by `self` keeps every instance alive forever), (2) a module-level list or dict that only grows (metrics, "seen ids"), (3) **listeners/observers** registered and never removed, (4) **stored exceptions or tracebacks** (they reference every frame and its locals), (5) threads or tasks that never finish, holding their frames.',
        'The workflow: reproduce with load, take tracemalloc snapshots before and after, find the growing line, then use `gc.get_referrers` or objgraph to see who holds the objects, and fix ownership (bound the cache, use weak references, unregister listeners, clear tracebacks with `e.__traceback__ = None` or `traceback.clear_frames`).'],
      c: ['warn', 'Leaks are usually kept references: unbounded caches (lru_cache on methods), growing globals, unremoved listeners, stored tracebacks.'], bad: ['name'], note: 'class Repo:\n    @functools.lru_cache(maxsize=None)   # ✗ caches self → instances never freed\n    def get(self, id): ...', m: ['growing', 'kept', 'never'] },
    { tag: 'TRADE-OFF', n: 'Tuning the GC', h: 'Trade-off: tuning or disabling the GC',
      p: ['The cycle collector costs CPU: generation-2 collections in processes with millions of objects can pause for tens or hundreds of milliseconds. Some large services tune it: Instagram famously **disabled** GC (`gc.disable()`) and later used `gc.freeze()` (3.7+) to move all objects created at start-up into a permanent generation, which avoids copy-on-write page touches in forked workers and skips scanning long-lived objects.',
        'Options: raise thresholds (`gc.set_threshold(50_000, 20, 20)`) for allocation-heavy batch jobs, call `gc.collect()` at known-idle points, `gc.freeze()` after loading in pre-fork servers, or reduce the number of container objects (tuples instead of lists, `__slots__`, NumPy arrays instead of lists of floats). Only tune after measuring with `gc.callbacks` or `gc.set_debug(gc.DEBUG_STATS)`: disabling GC with real cycles turns them into leaks.'],
      c: ['key', 'Tune GC only after measuring: thresholds, gc.freeze() before fork, fewer container objects. Disabling it with cycles = leaks.'], on: ['gc'], note: 'load_app(); gc.freeze()   # pre-fork server: start-up objects never scanned again', m: ['tuned', 'measured', 'less often'] },
    { tag: 'CASE', n: 'Interview angle', h: 'Case: memory questions in interviews',
      p: ['"How does Python manage memory?" Private heap, refcounting for immediate reclamation, a generational cycle collector for reference cycles, and `pymalloc` for small objects (≤512 bytes) in pools and arenas. "When is `__del__` called?" When the refcount hits zero, or when the GC collects a cycle, or maybe never at shutdown. "Why is `a is b` True for 256 and maybe False for 100000?" Small-int cache, an implementation detail.',
        '"How do you find a memory leak?" tracemalloc snapshot comparison, then referrer graphs. "What is a weak reference for?" Caches, observers and back-references that should not keep objects alive. "Does `del x` free memory?" It removes one reference; the object is freed only if that was the last one.'],
      c: ['tip', 'del removes a name, not an object. The object dies when its last reference goes (or when the GC breaks its cycle).'], on: ['name', 'obj', 'gc', 'weak'], note: 'del x   → refcount − 1, freed only if it reaches 0', m: ['interview', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: memory and garbage collection',
      table: [['Mechanism', 'Detail'], ['Refcounting', 'immediate free at 0; deterministic'], ['Cycles', 'need the generational GC'], ['gc thresholds', '(700, 10, 10); generations by age'], ['weakref', 'caches, observers, parent links'], ['__del__', 'unreliable; prefer with/finalize'], ['Interning', '-5..256 cached; compare with =='], ['Tools', 'getsizeof (shallow), tracemalloc, gc.get_referrers']],
      c: ['tip', 'Next: profiling and performance.'], on: ['name', 'obj', 'cyc', 'gc', 'weak'], note: 'Own references deliberately; measure before tuning.', m: ['done', 'managed', 'predictable'] },
  ],
  code: { title: 'PYTHON', src: `import gc, sys, weakref, tracemalloc

a = []
print("refcount", sys.getrefcount(a))      # +1 for the argument
b = a
print("after b = a", sys.getrefcount(a))

class Node:
    def __init__(self, name):
        self.name, self.partner = name, None
    def __repr__(self):
        return "Node(" + self.name + ")"

x, y = Node("x"), Node("y")
x.partner, y.partner = y, x                 # a cycle
probe = weakref.ref(x)
del x, y
print("alive after del:", probe())          # still alive: the cycle holds it
print("gc found", gc.collect(), "unreachable objects")
print("alive after gc:", probe())

cache = weakref.WeakValueDictionary()
n = Node("cached")
cache["k"] = n
print("cache has k:", "k" in cache)
del n
print("cache has k after del:", "k" in cache)

print(sys.getsizeof([]), sys.getsizeof([0] * 100), "shallow sizes")
p, q = 256, int("256")
r, s = 100000, int("100000")
print("256 is:", p is q, " 100000 is:", r is s, " 100000 ==:", r == s)

tracemalloc.start()
before = tracemalloc.take_snapshot()
big = list(map(str, range(2000)))
after = tracemalloc.take_snapshot()
top = after.compare_to(before, "lineno")[0]
print("top growth:", str(top)[:90])
tracemalloc.stop()` },
  quiz: [
    ['When is an object without cycles freed in CPython?', ['At the next GC run', 'Immediately when its refcount reaches 0', 'At exit'], 1, 'Refcounting is immediate and deterministic.'],
    ['Best tool to find which line allocates growing memory?', ['sys.getsizeof', 'tracemalloc snapshot comparison', 'gc.disable'], 1, 'compare_to(..., "lineno") shows growth by line.'],
    ['Why is @lru_cache(maxsize=None) on a method a leak risk?', ['It is slow', 'It keeps self (every instance) alive forever', 'It disables GC'], 1, 'self is part of the cache key.'],
  ] }),
/* == end memory-gc == */
/* == performance == */
'performance': lesson({
  learn: ['Measure correctly with timeit and perf_counter', 'Profile with cProfile/pstats and sampling profilers like py-spy', 'Pick data structures by complexity (list/deque/set/dict/heapq/bisect)', 'Apply idiomatic speed-ups: comprehensions, builtins, local names, generators', 'Use caching and algorithmic changes before micro-optimisation', 'Know when to reach for NumPy, multiprocessing, Cython/Rust or PyPy'],
  met: ['Phase', 'Tool', 'Gain'],
  boxes: [['meas', 'Measure', 'clock', 'timeit, perf_counter'], ['prof', 'Profile', 'chart', 'cProfile, py-spy'], ['algo', 'Algorithm', 'brain', 'big-O, data structures'], ['idiom', 'Idioms', 'code', 'builtins, comprehensions'], ['native', 'Native', 'bolt', 'NumPy, Cython, Rust']],
  extra: { ladder: { k: 'chips', x: 500, y: 330, w: 860, l: 'OPTIMISATION LADDER (TOP FIRST)', c: ['1 measure & profile', '2 better algorithm / structure', '3 avoid repeated work (cache, batch)', '4 idioms & builtins', '5 vectorise / native / parallel'] } },
  steps: [
    { tag: 'SETUP', n: 'Measure first', h: 'Rule one: measure before you optimise',
      p: ['Intuition about where time goes is wrong more often than right: the slow part of a request is usually a database query, an N+1 loop of API calls, JSON serialisation or logging, not the loop you are staring at. "Premature optimisation" wastes time and makes code harder to read; **measured** optimisation of the actual hot spot is engineering. The workflow is always: define the metric (latency p95, throughput, batch duration), reproduce with realistic data, measure, profile, change one thing, measure again.',
        'Use `time.perf_counter()` (monotonic, highest resolution) for wall time, never `time.time()`. For CPU time of the process use `time.process_time()`. Compare against a baseline and keep the benchmark in the repo so regressions are caught later.'],
      c: ['key', 'Define the metric, reproduce, measure, profile, change one thing, re-measure. perf_counter for timing.'], on: ['meas'], o: { ladder: { hl: [0] } }, note: 't = time.perf_counter(); work(); print(time.perf_counter() - t)', m: ['measure', 'perf_counter', 'baseline'] },
    { tag: 'CONCEPT', n: 'timeit', h: 'Micro-benchmarks with timeit',
      p: ['`timeit` runs a snippet many times, disables the GC during timing and uses `perf_counter`. From the shell: `python -m timeit -s "data = list(range(1000))" "sum(data)"` auto-chooses a loop count and reports the best of several repeats. In code: `timeit.repeat(stmt, setup, number=1000, repeat=5)` and take the **minimum** (the least-disturbed run), not the mean, for micro-benchmarks.',
        'Pitfalls: benchmarking something that gets optimised away (constant expressions folded at compile time), including setup cost in the measurement, comparing on tiny inputs when production inputs are large (complexity dominates at scale), and forgetting that results differ across Python versions. For anything bigger than a snippet, use `pyperf` (stable statistics, CPU isolation) or `pytest-benchmark`.'],
      c: ['tip', 'timeit: min of repeats, realistic input sizes, setup separated. pyperf or pytest-benchmark for serious comparisons.'], on: ['meas'], note: 'python -m timeit -s "s = set(range(10_000))" "9_999 in s"\npython -m timeit -s "l = list(range(10_000))" "9_999 in l"', m: ['micro', 'timeit', 'compared'] },
    { tag: 'CONCEPT', n: 'Profilers', h: 'Profiling: cProfile, pstats and sampling profilers',
      p: ['**cProfile** is a deterministic profiler: it records every function call. `python -m cProfile -o out.prof app.py` then `pstats.Stats("out.prof").sort_stats("cumulative").print_stats(15)`. Read **tottime** (time inside the function itself) to find hot code and **cumtime** (including callees) to find hot paths; **ncalls** reveals N+1 patterns (a function called 10,000 times per request). Visualise with snakeviz or gprof2dot. Overhead is significant (can double runtime) and distorts very small functions.',
        '**Sampling profilers** like **py-spy** (`py-spy top --pid 1234`, `py-spy record -o flame.svg -- python app.py`) attach to running processes with negligible overhead, show **flame graphs**, include native frames and can show GIL waits: ideal for production. **Scalene** profiles CPU, memory and GPU per line; **line_profiler** times each line of selected functions. Pick deterministic profiling for development, sampling in production.'],
      c: ['key', 'cProfile: tottime finds hot code, cumtime hot paths, ncalls N+1. py-spy: low-overhead flame graphs of live processes.'], on: ['prof'], o: { ladder: { hl: [0] } }, f: [['meas', 'prof', 'good', 'where?']], note: 'python -m cProfile -s cumtime app.py | head -30\npy-spy record -o flame.svg --pid 1234', m: ['profile', 'cProfile / py-spy', 'hotspots'] },
    { tag: 'CONCEPT', n: 'Data structures', h: 'Algorithms and data structures beat micro-tuning',
      p: ['Know the costs: `list` append/pop at the end O(1), insert/pop at the front O(n), `x in list` O(n); `collections.deque` O(1) at both ends; `set`/`dict` membership and lookup O(1) average; `heapq` push/pop O(log n) for top-k and priority queues; `bisect` O(log n) search in sorted lists; `str` concatenation with `+=` in a loop is O(n²) in general (CPython often resizes in place when the string has no other references, but any extra reference, or another implementation like PyPy, loses that trick; `"".join(parts)` is reliably linear). Replacing `if x in big_list` inside a loop with a set often turns minutes into milliseconds.',
        'Algorithmic wins come from **not doing work**: precompute lookups (dict by id instead of scanning), sort once instead of repeatedly finding the max, stream with generators instead of building huge lists, push filtering into the database (`WHERE` instead of Python loops), batch API and DB calls to kill N+1 round trips. These changes routinely give 10-1000x; micro-optimisations give 10-30%.'],
      c: ['key', 'Membership in a list inside a loop is O(n²): use a set/dict. Batch I/O. Algorithmic fixes give orders of magnitude.'], on: ['algo'], o: { ladder: { hl: [1] } }, note: 'seen = set(ids)               # O(1) membership\ntop10 = heapq.nlargest(10, rows, key=score)\n"".join(parts)                # not s += part', m: ['algorithm', 'big-O', '10-1000×'] },
    { tag: 'CONCEPT', n: 'Caching', h: 'Avoid repeated work: caching and batching',
      p: ['If the same expensive computation repeats with the same inputs, cache it: `functools.lru_cache(maxsize=1024)` or `functools.cache` for pure functions, `functools.cached_property` for per-instance derived values, an explicit dict for memoising inside an algorithm (dynamic programming), or an external cache (Redis) shared across processes with a TTL. Cache keys must be hashable and complete (every input that affects the result).',
        'Caching trades memory and staleness for speed: bound it (`maxsize`), give external caches TTLs, invalidate on writes, and beware caching methods on instances (leaks, previous lesson). Batching is the I/O equivalent: one query `WHERE id IN (...)` instead of 500 queries, `executemany`, bulk APIs. N+1 query patterns in ORMs (`select_related`/`prefetch_related` in Django, `selectinload` in SQLAlchemy) are the most common real-world performance bug.'],
      c: ['tip', 'Cache pure, repeated computations with bounded caches; batch I/O to kill N+1 round trips.'], on: ['algo', 'idiom'], o: { ladder: { hl: [2] } }, note: '@functools.lru_cache(maxsize=4096)\ndef rate(currency, day): ...\nUser.objects.select_related("profile")   # 1 query instead of N+1', m: ['avoid work', 'cache / batch', '10-100×'] },
    { tag: 'CONCEPT', n: 'Idioms', h: 'Idiomatic speed: builtins, comprehensions, locals',
      p: ['Built-in functions run in C: `sum`, `min`, `max`, `any`, `all`, `sorted`, `map` with a builtin, `str.join`, `collections.Counter`, `itertools` are much faster than the equivalent Python loop. Comprehensions beat `for` loops with `.append`. `dict.get` and `setdefault`/`defaultdict` avoid double lookups. In very hot loops, binding attribute lookups to locals (`push = stack.append`) and avoiding repeated global lookups still helps a little in 3.11+.',
        'Generators keep memory flat when you only iterate once (`sum(x * x for x in data)`), but if you need the data twice, a list is faster than recomputing. `__slots__` reduces memory and slightly speeds attribute access for millions of instances. String formatting with f-strings is the fastest form. Use `str.translate`, `re.compile` (once) and `operator.itemgetter`/`attrgetter` as sort keys instead of lambdas.'],
      c: ['tip', 'Push loops into C: builtins, comprehensions, Counter, itertools, join. Compile regexes once; itemgetter over lambda keys.'], on: ['idiom'], o: { ladder: { hl: [3] } }, note: 'total = sum(o.price for o in orders)\ncounts = Counter(words)\nrows.sort(key=itemgetter("date"))', m: ['idioms', 'builtins', '1.2-5×'] },
    { tag: 'CONCEPT', n: 'Going native', h: 'Vectorise, compile or parallelise',
      p: ['When the hot spot is numeric work on many values, **vectorise** with NumPy/pandas/Polars: one C loop over an array replaces millions of Python-level operations (100x is common). When it is custom logic that cannot be vectorised, compile it: **Cython** (annotate types, compile to C), **Rust via PyO3/maturin** (memory-safe, popular for new extensions: Polars, pydantic-core, ruff), **Numba** (`@njit` JIT for numeric loops), or **mypyc** (compiles type-annotated Python).',
        'Alternatively change the runtime: **PyPy** runs long-running pure-Python code several times faster with a tracing JIT (but C-extension compatibility varies). Or parallelise CPU-bound work across processes (previous module). Each step up adds build complexity and deployment cost; only climb as far as the measured need.'],
      c: ['key', 'Numeric arrays → NumPy/Polars. Custom hot loop → Cython/Rust/Numba. Long-running pure Python → consider PyPy. CPU-bound → processes.'], on: ['native'], o: { ladder: { hl: [4] } }, f: [['algo', 'native', 'good', 'if still slow']], note: 'np.sqrt(arr).sum()       # one C loop\n@numba.njit\ndef kernel(a): ...        # compiled numeric loop', m: ['native', 'NumPy / Rust', '10-100×'] },
    { tag: 'PROBLEM', n: 'Anti-patterns', h: 'Problem: performance anti-patterns in real code',
      p: ['Frequent offenders: string building with `+=` in loops; `list.pop(0)` as a queue; `x in list` inside a loop; repeated `len()` or attribute chains on objects that compute expensively (properties doing I/O!); regexes compiled per call in hot paths; loading a whole file into memory to read the first line; logging with f-strings at debug level (`log.debug(f"...{expensive()}")` computes even when debug is off; use `log.debug("%s", value)`); deep copies "just in case".',
        'At the architectural level: N+1 queries, synchronous calls in loops that could be batched or concurrent, missing database indexes, serialising huge payloads with the standard `json` when `orjson` would be 5-10x faster, and caching nothing. Profilers find them in minutes, which is the real argument for profiling first.'],
      c: ['warn', 'Watch for +=-string loops (only fast by a fragile CPython trick), pop(0), list membership in loops, per-call regex compiles, eager debug logging, N+1 queries.'], bad: ['idiom', 'algo'], note: 'log.debug(f"state {dump(state)}")   # ✗ dump runs even with DEBUG off\nlog.debug("state %s", state)        # ✓ formatted lazily', m: ['anti-patterns', 'review', 'lost'] },
    { tag: 'CASE', n: 'Case study', h: 'Case: from 40 seconds to 0.4 seconds',
      p: ['A report job takes 40 s. cProfile shows 95% in `find_customer`, called 200,000 times, each scanning a list of 20,000 customers: O(n·m). Building `by_id = {c.id: c for c in customers}` once makes each lookup O(1): 1.2 s. The profile now shows `datetime.strptime` dominant; parsing a fixed format with slicing or `datetime.fromisoformat` (C-accelerated): 0.6 s. Finally, grouping with `collections.defaultdict(list)` instead of repeated filtering: 0.4 s.',
        'Note what did **not** happen: no Cython, no multiprocessing, no clever bit tricks. Each step was suggested by the profiler and verified by re-measuring. Write the before/after numbers in the pull request; reviewers trust measured changes.'],
      c: ['tip', 'Profile → fix the top item → re-profile. Most wins are a dict, a set, or a better parser, not exotic tools.'], on: ['meas', 'prof', 'algo', 'idiom'], dim: ['native'], note: '40 s → dict index 1.2 s → fromisoformat 0.6 s → defaultdict grouping 0.4 s', m: ['done', 'profiler', '100×'] },
    { tag: 'TRADE-OFF', n: 'Readability', h: 'Trade-off: speed vs readability and cost',
      p: ['Every optimisation has a maintenance cost. Micro-optimisations (`append = lst.append`, manual inlining) make code uglier for small gains and often disappear with the next CPython release, which keeps getting faster (3.11 +25%, 3.12 and 3.13 incremental). Keep them to measured hot loops, with a comment explaining the benchmark. Native extensions add build pipelines, wheels per platform and new failure modes.',
        'Also weigh **hardware cost** against engineer time: doubling a worker count may be cheaper than a week of optimisation, while a 100x algorithmic fix is almost always worth it. And performance includes **latency under load**: concurrency choices, timeouts and caching often matter more to users than raw CPU speed.'],
      c: ['key', 'Optimise measured hot spots, document why, prefer algorithmic fixes; weigh engineer time against hardware cost.'], on: ['algo'], dim: ['idiom'], note: '# hot loop: 3.1 s → 2.4 s measured with pyperf (see bench/report.py)\npush = out.append', m: ['balance', 'judgement', 'sustainable'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: profiling and performance',
      table: [['Step', 'Tools'], ['Measure', 'perf_counter, timeit (min of repeats), pyperf'], ['Profile', 'cProfile + pstats, py-spy, scalene, line_profiler'], ['Algorithm', 'set/dict lookups, deque, heapq, bisect, batching'], ['Avoid work', 'lru_cache, cached_property, select_related'], ['Idioms', 'builtins, comprehensions, join, Counter, itemgetter'], ['Native', 'NumPy/Polars, Cython, Rust/PyO3, Numba, PyPy'], ['Parallel', 'processes for CPU, asyncio/threads for I/O']],
      c: ['tip', 'Next module: typing.'], on: ['meas', 'prof', 'algo', 'idiom', 'native'], note: 'Measure, profile, fix the biggest thing, repeat.', m: ['done', 'all', 'measured'] },
  ],
  code: { title: 'PYTHON', noviz: true, src: `import timeit, cProfile, pstats, io, heapq
from collections import Counter, defaultdict

n = 3000
data = list(range(n))
as_set = set(data)
print("list membership: %.4fs" % min(timeit.repeat(lambda: (n - 1) in data, number=300, repeat=3)))
print("set membership:  %.4fs" % min(timeit.repeat(lambda: (n - 1) in as_set, number=300, repeat=3)))

def concat(k):
    s = ""
    for i in range(k):
        s += str(i)
        keep = s          # a second reference defeats CPython's in-place resize
    return s
def joined(k):
    return "".join(map(str, range(k)))
print("+= (with alias): %.4fs" % min(timeit.repeat(lambda: concat(12000), number=3, repeat=3)))
print("join: %.4fs" % min(timeit.repeat(lambda: joined(12000), number=3, repeat=3)))

customers = [{"id": i, "name": "c%d" % i} for i in range(500)]
orders = [{"cust": i % 500, "amount": i % 7} for i in range(2000)]

def slow_report():
    out = defaultdict(int)
    for o in orders:
        c = next(c for c in customers if c["id"] == o["cust"])   # O(n) scan
        out[c["name"]] += o["amount"]
    return out

def fast_report():
    by_id = {c["id"]: c for c in customers}                     # index once
    out = defaultdict(int)
    for o in orders:
        out[by_id[o["cust"]]["name"]] += o["amount"]
    return out

assert slow_report() == fast_report()
prof = cProfile.Profile()
prof.enable(); slow_report(); prof.disable()
buf = io.StringIO()
pstats.Stats(prof, stream=buf).sort_stats("tottime").print_stats(3)
print("\\n".join(buf.getvalue().splitlines()[:12]))
print("slow: %.4fs  fast: %.4fs" % (timeit.timeit(slow_report, number=3), timeit.timeit(fast_report, number=3)))
print(heapq.nlargest(3, Counter(o["amount"] for o in orders).items(), key=lambda kv: kv[1]))` },
  quiz: [
    ['In cProfile output, which column shows time spent inside the function itself?', ['cumtime', 'tottime', 'ncalls'], 1, 'cumtime includes callees.'],
    ['Biggest typical win for "if x in big_list" inside a loop?', ['Use a set or dict', 'Use a while loop', 'Use NumPy'], 0, 'O(1) membership.'],
    ['Which timeit statistic is best for micro-benchmarks?', ['Mean', 'Minimum of repeats', 'Maximum'], 1, 'The least-disturbed run.'],
  ] }),
/* == end performance == */
/* == bytecode == */
'bytecode': lesson({
  min: 35,
  learn: ["Trace source → tokens → AST → bytecode → evaluation","Read dis output: offsets, opcodes, arguments and line numbers","Explain code objects, frames and the value stack","Describe the 3.11+ specialising adaptive interpreter","Use bytecode knowledge to explain real performance differences","Know what .pyc files are and when they are rebuilt"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","Source","doc",".py text"],["ast","AST","graph","ast.parse"],["code","Code object","code","co_code, consts"],["eval","Eval loop","gear","ceval.c"],["frame","Frame","layers","locals + stack"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Pipeline", h: "What happens between your text and its result?", 
      p: ["CPython does not interpret your source text directly. When a module is imported or a script runs, the source is **tokenized**, **parsed** into an **AST** (abstract syntax tree; since 3.9 by a PEG parser), the AST is **compiled** into **code objects** containing bytecode, constants and names, and then the **evaluation loop** (`_PyEval_EvalFrameDefault` in `Python/ceval.c`) executes the bytecode instruction by instruction, one **frame** per function call.",
          "You can observe each stage from Python: `tokenize` for tokens, `ast.parse` and `ast.dump` for the tree, `compile()` for code objects, `dis.dis` for bytecode, and `sys._getframe()` for frames. Knowing the pipeline explains error types (a `SyntaxError` happens before any code runs, so a syntax error anywhere in a module prevents the whole module from importing), why some optimisations happen at compile time (constant folding), and where time is spent at runtime."],
      c: ["key","Text → tokens → tree → code object → loop. The whole file is translated before its first line runs."], on: ["src"], o: {"mem":{"l":"Pipeline","c":["x = 1 + 2","Assign(BinOp) → LOAD_CONST, STORE_NAME","x is 3"],"hl":[2]}},
      f: [["src","mem","good","Assign(BinOp) → LOAD_CONST, STORE_NAME"]], note: "ast.dump(ast.parse(\"x = 1 + 2\"))   ·   compile(src, \"<s>\", \"exec\")   ·   dis.dis(fn)", m: ["x = 1 + 2","Assign(BinOp) → LOAD_CONST, STORE_NAME","x is 3"] },
    { tag: "THEORY", n: "Code objects", h: "What does a function consist of?", 
      p: ["A function object wraps a **code object** (`fn.__code__`) plus runtime context (globals, defaults, closure cells). The code object is immutable and holds: `co_code` (the raw bytecode bytes), `co_consts` (constants used: numbers, strings, nested code objects for inner functions and comprehensions), `co_names` (global and attribute names), `co_varnames` (local variable names, parameters first), `co_freevars`/`co_cellvars` (closure variables), `co_argcount` and friends, `co_firstlineno` and a line table for tracebacks.",
          "This is why locals are fast: the compiler assigns each local a **slot index**, and `LOAD_FAST 0` reads slot 0 of the frame’s array, no dictionary lookup. Globals and builtins use `LOAD_GLOBAL` with a name lookup (cached since 3.11). Seeing `co_varnames` also explains `UnboundLocalError`: an assignment anywhere in the function makes the name local for the whole function."],
      c: ["key","`fn.__code__` holds everything that never changes: bytecode, constants, names, and the numbered places for the locals."], on: ["code"], o: {"mem":{"l":"Code objects","c":["def add(a, b): c = a + b","co_varnames = ('a', 'b', 'c')","c is place number 2"],"hl":[2]}},
      f: [["code","mem","good","co_varnames = ('a', 'b', 'c')"]], note: "f.__code__.co_varnames   ·   f.__code__.co_consts   ·   f.__code__.co_names", m: ["def add(a, b): c = a + b","co_varnames = ('a', 'b', 'c')","c is place number 2"] },
    { tag: "CONCEPT", n: "Reading dis", h: "How do you read bytecode?", 
      p: ["`dis.dis(fn)` prints one instruction per line: the **source line number** (when it changes), the **byte offset**, the **opcode name**, its **argument** (an index) and, in parentheses, the resolved meaning (the local name, constant value or operator). `>>` marks jump targets. CPython uses a **stack machine**: `LOAD_FAST a` and `LOAD_FAST b` push values (newer versions do both in one instruction), `BINARY_OP +` pops two and pushes the sum, `RETURN_VALUE` pops and returns.",
          "Patterns worth recognising: `LOAD_ATTR` for `obj.attr` (method calls use `LOAD_ATTR` with a method flag in 3.12, then `CALL`), `COMPARE_OP`, `POP_JUMP_IF_FALSE` for `if`, `FOR_ITER`/`JUMP_BACKWARD` for loops, `BUILD_LIST`, `LIST_APPEND` inside comprehensions, `STORE_FAST` for assignment. Since 3.12 comprehensions are **inlined** (PEP 709) instead of creating a hidden nested function, making them faster. `dis.Bytecode(fn)` gives the same data as objects for programmatic analysis."],
      c: ["key","Line, offset, instruction, argument, meaning. Loading puts something on the stack, an operation takes it off and puts the result back."], on: ["code"], o: {"mem":{"l":"Reading dis","c":["a + b","push a, push b, BINARY_OP +","the sum lies on top of the stack"],"hl":[2]}},
      f: [["code","mem","good","push a, push b, BINARY_OP +"]], note: "dis.dis(add)     # RESUME, LOAD_FAST a, LOAD_FAST b, BINARY_OP +, RETURN_VALUE", m: ["a + b","push a, push b, BINARY_OP +","the sum lies on top of the stack"] },
    { tag: "CONCEPT", n: "Frames", h: "Where do the local variables live?", 
      p: ["Each call creates a **frame**: a pointer to the code object, the **local variable slots**, the **value stack**, the instruction pointer, a reference to globals and builtins, and a link to the caller (`f_back`). In 3.11+ frames live in a contiguous per-thread “data stack” and are only materialised as full Python `frame` objects when something asks for them (tracebacks, `sys._getframe`, debuggers), which made calls much cheaper.",
          "Recursion depth is bounded by `sys.getrecursionlimit()` (default 1000) to protect the C stack; deep recursion raises `RecursionError`. In 3.11 pure-Python-to-Python calls no longer consume C stack (“inlined” calls in the eval loop), which is part of why recursion got faster. Generators and coroutines keep their frame alive between `next()` calls: that suspended frame is exactly what `yield` and `await` preserve."],
      c: ["key","One frame per call: places for the locals, a small stack, where we are, and who called. A generator keeps its frame."], on: ["frame"], o: {"mem":{"l":"Frames","c":["f calls g calls h","three frames, linked by f_back","the traceback shows just this chain"],"hl":[2]}},
      f: [["frame","mem","good","three frames, linked by f_back"]], note: "sys._getframe().f_code.co_name   ·   f.f_back.f_lineno   ·   gen.gi_frame.f_locals", m: ["f calls g calls h","three frames, linked by f_back","the traceback shows just this chain"] },
    { tag: "CONCEPT", n: "Names", h: "How does Python know whose x it is?", 
      p: ["Python decides **while compiling** where each name lives, and you can see the decision in the instruction. `LOAD_FAST`: a local variable, a numbered place. `LOAD_DEREF`: a variable of an outer function, kept in a **cell** that both functions share. `LOAD_GLOBAL`: first the dictionary of the module, then the built-ins. In a class body and at the top of a module there are no numbered places; there it is `LOAD_NAME`, and that looks in dictionaries.",
          "Two well-known riddles are solved by this. Whoever assigns a name anywhere in a function makes it local for the **whole** function, so reading it earlier gives an `UnboundLocalError`, even if there is a global of the same name. And closures in a loop all show the last value, because they share one cell and only look into it when they are called. In both cases the bytecode shows the reason in a single line, where a long discussion about “scope” would leave you guessing."],
      c: ["key","FAST: a numbered place. DEREF: a shared cell. GLOBAL: two dictionaries. It is decided before the first line runs."], on: ["code"], o: {"mem":{"l":"Names","c":["def f(): print(x); x = 1","LOAD_FAST x, and the place is still empty","UnboundLocalError"],"hl":[2]}},
      f: [["code","mem","good","LOAD_FAST x, and the place is still empty"]], note: "{i.opname for i in dis.get_instructions(f) if i.argval == \"x\"}", m: ["def f(): print(x); x = 1","LOAD_FAST x, and the place is still empty","UnboundLocalError"] },
    { tag: "THEORY", n: "Specialising interpreter", h: "Why does code get faster while it runs?", 
      p: ["PEP 659 made CPython 3.11 about 25% faster on average. Instructions that run often are **quickened**: after a warm-up count, a generic instruction like `BINARY_OP` is replaced in place by a **specialised** variant based on the types it actually saw: `BINARY_OP_ADD_INT`, `BINARY_OP_ADD_FLOAT`, `LOAD_ATTR_INSTANCE_VALUE`, `LOAD_GLOBAL_MODULE`, `CALL_PY_EXACT_ARGS`. Each specialised instruction checks its assumption cheaply (a “guard”); if it fails repeatedly, it **de-optimises** back to the generic form.",
          "See it with `dis.dis(fn, adaptive=True)` after calling the function a few dozen times. The practical lesson: code with **stable types** at each site (always ints here, always the same class there) runs faster than code that mixes types at the same instruction. That is also why the first hundred runs say little about the speed: measure only when the code is warm."],
      c: ["key","Instructions adapt to the types they see. If the types at one place stay the same, the code there gets faster."], on: ["eval"], o: {"mem":{"l":"Specialising interpreter","c":["add(1, 2) a hundred times","BINARY_OP → BINARY_OP_ADD_INT","add(\"a\", \"b\") a thousand times: BINARY_OP_ADD_UNICODE"],"hl":[2]}},
      f: [["eval","mem","good","BINARY_OP → BINARY_OP_ADD_INT"]], note: "for _ in range(100): add(1, 2)   then   dis.dis(add, adaptive=True)", m: ["add(1, 2) a hundred times","BINARY_OP → BINARY_OP_ADD_INT","add(\"a\", \"b\") a thousand times: BINARY_OP_ADD_UNICODE"] },
    { tag: "VERSION", n: "The JIT", h: "Does Python have a real compiler now?", v: "Python 3.15", 
      p: ["A JIT turns hot code into **machine code** while the program runs. CPython has had one since 3.13, as an experiment for which you had to build Python yourself. Since 3.14 it is contained in the official installers for Windows and macOS, but switched off: `PYTHON_JIT=1` in the environment switches it on. It follows a hot loop, writes down the small steps it takes, removes checks that are not needed twice, and copies prepared pieces of machine code one after the other. Hence the name **copy-and-patch**.",
          "Do not expect miracles. For 3.15 the documentation gives 7 to 8 % on average on Linux with x86-64, and 11 to 12 % on macOS with Apple’s chips; single programs range from somewhat slower to twice as fast. This is a different league from PyPy or from a loop in C, because the values remain Python objects. So for you: try it with your own program, measure, and decide then. And `sys._jit.is_enabled()` tells you what you are actually running; the underscore says that this may change."],
      c: ["key","Since 3.13 there is an experimental JIT, off by default. It brings some per cent, not a multiple. Measure with your own program."], on: ["eval"], o: {"mem":{"l":"The JIT","c":["a hot loop","trace, simplify, machine code","about 7 to 12 % on average in 3.15"],"hl":[2]}},
      f: [["eval","mem","good","trace, simplify, machine code"]], note: "PYTHON_JIT=1 python app.py   ·   sys._jit.is_available(), sys._jit.is_enabled()", m: ["a hot loop","trace, simplify, machine code","about 7 to 12 % on average in 3.15"] },
    { tag: "CONCEPT", n: "Zero-cost try", h: "What does a try block cost?", 
      p: ["Many people avoid `try` in hot code because it is said to be expensive. Look at the bytecode: since 3.11 there is **no instruction** for entering a `try`. The function carries a small table instead: “if something fails between here and there, go on over there”. As long as nothing happens, nobody looks at the table. So a `try` whose block succeeds costs practically nothing, and the code of the `except` lies out of the way at the end.",
          "It is different when the exception **is** raised. Then an object must be created, the traceback written, the table searched and the frames unwound, and that takes many times as long as a simple `if`. From this follows a useful rule of thumb. If the error is rare, take `try`: it costs nothing in the normal case and cannot be overtaken by another process. If every second value is bad, ask first: `d.get(key)` or `if key in d`."],
      c: ["key","A try that succeeds is free since 3.11. An exception that is raised is not. So: rare → try, frequent → ask first."], on: ["code"], o: {"mem":{"l":"Zero-cost try","c":["int(\"42\") in a try","no extra instruction","int(\"x\"): an object, a traceback, a search"],"hl":[2]}},
      f: [["code","mem","good","no extra instruction"]], note: "dis.Bytecode(f).exception_entries     # the table; empty without try", m: ["int(\"42\") in a try","no extra instruction","int(\"x\"): an object, a traceback, a search"] },
    { tag: "CASE", n: "Explaining speed", h: "Why is this line faster than that one?", 
      p: ["Why is a **local** variable faster than a global? `LOAD_FAST` (array index) vs `LOAD_GLOBAL` (dict lookup, even if cached). Why do people write `append = result.append` before a hot loop? It replaces `LOAD_ATTR` + method call setup per iteration with one `LOAD_FAST` (less important since 3.11, still measurable). Why is a **comprehension** faster than a for-loop with `.append`? It uses `LIST_APPEND`, a dedicated opcode, and (3.12) is inlined.",
          "Why is `x in some_set` fast but `x in some_list` slow? Both are one `CONTAINS_OP` instruction; the cost hides in the C implementation (hash lookup vs linear scan), which bytecode does not show. That is the limit of bytecode reasoning: it counts **instructions**, not the work inside each. Always confirm with `timeit`. Bytecode gives you the idea, the clock decides."],
      c: ["key","Few and cheap instructions in the hot loop are good. But what happens inside one instruction often counts far more."], on: ["code"], o: {"mem":{"l":"Explaining speed","c":["x in a list, x in a set","the same instruction: CONTAINS_OP","a million comparisons or one"],"hl":[2]}},
      f: [["code","mem","good","the same instruction: CONTAINS_OP"]], note: "LOAD_FAST (local) < LOAD_GLOBAL (cached) < LOAD_ATTR chains", m: ["x in a list, x in a set","the same instruction: CONTAINS_OP","a million comparisons or one"] },
    { tag: "CONCEPT", n: "Compile-time work", h: "What does the compiler do for you, and what not?", 
      p: ["The compiler does a few safe optimisations: **constant folding** (`60 * 60 * 24` becomes `86400`; `\"a\" * 3` becomes `\"aaa\"` for short results), converting `x in [1, 2, 3]` with a literal list into a tuple constant, dead-code elimination after `return`, and peephole jump optimisations. `if __debug__:` blocks and `assert` statements are removed under `python -O`, which is why you must never use `assert` for real validation.",
          "It does **not** inline functions, hoist loop invariants, or eliminate repeated attribute lookups, because Python semantics allow almost anything to change at runtime (a global can be rebound, `__getattr__` can have side effects). That dynamism is why CPython optimises at **runtime** (specialisation) rather than compile time, and why PyPy’s tracing JIT can be much faster on long-running loops."],
      c: ["warn","`python -O` removes every `assert`. So never check a password, a right or an input with assert."], on: ["ast"], o: {"mem":{"l":"Compile-time work","c":["60 * 60 * 24","LOAD_CONST 86400","calculated once, before the start"],"hl":[2]}},
      f: [["ast","mem","good","LOAD_CONST 86400"]], note: "python -O app.py     # assert user.is_admin is simply gone", m: ["60 * 60 * 24","LOAD_CONST 86400","calculated once, before the start"] },
    { tag: "CONCEPT", n: ".pyc files", h: "What is in the folder __pycache__?", 
      p: ["Compiling is cheap but not free, so CPython caches code objects on disk: importing `utils.py` writes `__pycache__/utils.cpython-314.pyc`, a marshalled code object with a header containing a magic number (bytecode version) and either the source **mtime and size** or a **hash** (PEP 552). On the next import, if the header matches, CPython loads the .pyc and skips parsing and compiling. The main script is never cached, only imported modules.",
          "Practical consequences: bytecode is **version-specific** (a 3.13 .pyc is useless to 3.14); deleting `__pycache__` is always safe; Docker images can precompile with `python -m compileall` for faster cold starts; `PYTHONDONTWRITEBYTECODE=1` disables writing (useful in read-only containers); and .pyc files are not obfuscation: `dis` or decompilers recover the logic easily. Whoever gets the file can read your program."],
      c: ["key","The translated code object, stored for one Python version and checked against the source. You may delete it at any time."], on: ["code"], o: {"mem":{"l":".pyc files","c":["import utils","header fits: load, otherwise translate","the next start is quicker"],"hl":[2]}},
      f: [["code","mem","good","header fits: load, otherwise translate"]], note: "__pycache__/utils.cpython-314.pyc   ·   python -m compileall src/", m: ["import utils","header fits: load, otherwise translate","the next start is quicker"] },
    { tag: "PROBLEM", n: "Misreading dis", h: "Which conclusions are wrong?", 
      p: ["Three common mistakes: (1) counting instructions as if each costs the same: `CALL` into a Python function or `CONTAINS_OP` on a list can be thousands of times more expensive than `LOAD_FAST`. (2) Assuming `dis` output is stable: opcodes change in every minor version (3.11 replaced `BINARY_ADD` etc. with `BINARY_OP`, 3.12 changed `LOAD_ATTR`/`LOAD_METHOD`, 3.13 changed more), so code that inspects bytecode breaks between versions. (3) Thinking a single bytecode is thread-safe “so my operation is atomic”: your operation is usually many bytecodes.",
          "Use bytecode for **understanding** (why `UnboundLocalError`, why closures use `LOAD_DEREF`, why a comprehension has its own scope) and for **teaching**; use profilers and `timeit` for performance decisions. The same holds for tools: coverage and debuggers no longer count instructions themselves, they register with `sys.monitoring` (3.12), and the interpreter tells them about lines, calls and returns. That is quicker and survives a new version."],
      c: ["warn","Instructions are not equally expensive, they change with each version, and one line is several of them."], bad: ["eval"], o: {"mem":{"l":"Misreading dis","c":["n = n + f()","load, call, add, store","four chances for another thread in between"],"hl":[2]}},
      f: [["eval","mem","bad","load, call, add, store"]], note: "BINARY_ADD (up to 3.10)  →  BINARY_OP + (3.11)  →  BINARY_OP_ADD_INT while running", m: ["n = n + f()","load, call, add, store","four chances for another thread in between"] },
    { tag: "INTERVIEW", n: "Interview angle", h: "Is Python compiled or interpreted?", 
      p: ["“Is Python compiled or interpreted?” Both: CPython compiles to bytecode, then interprets bytecode (with runtime specialisation, and an optional JIT in 3.13+). “What is in a .pyc?” A marshalled code object plus a validation header. “Why is my `x += 1` racy?” Several bytecodes. “Why does `def f(): print(x); x = 1` fail?” The compiler marks `x` local for the whole function (`co_varnames`), so `LOAD_FAST` finds an empty slot.",
          "“How does a closure find its variable?” Cells: the outer function stores into a cell (`STORE_DEREF`), the inner one reads with `LOAD_DEREF` from `__closure__`. “Why is Python slower than C?” Dynamic typing means each operation dispatches on types at runtime, objects are heap-allocated with refcounts, and the eval loop has overhead per instruction; specialisation and JITs attack exactly those costs."],
      c: ["key","Both: compiled to bytecode, then interpreted. Locals by number, closures by cell, globals by name."], on: ["code"], o: {"mem":{"l":"Interview angle","c":["“compiled or interpreted?”","bytecode, loop, adapting, optional JIT","four sentences, and you have shown the whole path"],"hl":[2]}},
      f: [["code","mem","good","bytecode, loop, adapting, optional JIT"]], note: "def f(): print(x); x = 1     # UnboundLocalError: x is in co_varnames", m: ["“compiled or interpreted?”","bytecode, loop, adapting, optional JIT","four sentences, and you have shown the whole path"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Your file becomes a tree, the tree becomes code objects, and a loop runs their instructions, one frame for each call. The compiler decides early where a name lives, folds constants, and does little else, because in Python almost anything may still change later. What makes code fast therefore happens **while it runs**: instructions adapt to the types they see, and with the JIT they may even become machine code.",
          "Use `dis` to **understand**: why a name is unbound, why a closure sees the last value, why an update can get lost. Do not use it to judge speed, for a single instruction may hide a million comparisons; there you need a clock. And never build on the exact instructions, because each version changes them. If you want to see all of this from the side of C, read on in the module CPython from the Inside."],
      c: ["key","Read bytecode to understand, measure to optimise."], on: ["src"], o: {"mem":{"l":"Recap","c":["a strange behaviour","dis.dis(fn) on three lines","the reason, in one instruction"],"hl":[2]}},
      f: [["src","mem","good","dis.dis(fn) on three lines"]], note: "python -m dis app.py", m: ["a strange behaviour","dis.dis(fn) on three lines","the reason, in one instruction"],
      table: [["Concept","Detail"],["Pipeline","tokens → AST → code object → eval loop"],["Code object","bytecode, consts, names, local slots"],["Frame","locals, value stack, instruction pointer"],["dis","stack-machine instructions per line"],["3.11+","specialising adaptive interpreter (PEP 659)"],["Compiler","constant folding; no inlining"],[".pyc","cached code object per Python version"],["try","a table, no cost without an error (3.11)"],["JIT","experimental, off by default: PYTHON_JIT=1"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import ast, dis, sys

print(ast.unparse(ast.parse("total=price*qty+60*60")), "|", type(ast.parse("a+b").body[0].value).__name__)

def names(f, **kw): return [i.opname for i in dis.get_instructions(f, **kw)]
def add(a, b):
    c = a + b
    return c
code = add.__code__
print(code.co_varnames, code.co_argcount, "BINARY_OP" in names(add))

for _ in range(100): add(1, 2)                        # one place, always int
print("ints   :", [n for n in names(add, adaptive=True) if n.startswith("BINARY_OP")])
for _ in range(5000): add("a", "b")                   # now always str
print("strings:", [n for n in names(add, adaptive=True) if n.startswith("BINARY_OP")])

day = compile("x = 60 * 60 * 24", "<s>", "exec")      # calculated before the start
print("folded:", 86400 in day.co_consts, " multiplies:", "BINARY_OP" in names(day))

x = "global"
def reads(): return x
def assigns():
    print(x)
    x = 1
def outer():
    n = 0
    def inner(): return n
    return inner
def how(f, name): return [i.opname.split("_")[1] for i in dis.get_instructions(f) if i.argval == name and i.opname.startswith("LOAD")]
print(how(reads, "x"), how(assigns, "x"), how(outer(), "n"))
try: assigns()
except UnboundLocalError as e: print("UnboundLocalError:", e)`, out: `total = price * qty + 60 * 60 | BinOp
('a', 'b', 'c') 2 True
ints   : ['BINARY_OP_ADD_INT']
strings: ['BINARY_OP_ADD_UNICODE']
folded: True  multiplies: False
['GLOBAL'] ['FAST'] ['DEREF']
UnboundLocalError: cannot access local variable 'x' where it is not associated with a value
` },
  codes: [{ title: 'PYTHON', name: "mini_vm.py", src: `import operator

def compile_expr(node):
    """('+', 2, ('*', 'x', 3)) becomes instructions for a stack machine, as CPython does it."""
    if isinstance(node, tuple):
        op, left, right = node
        if isinstance(left, int) and isinstance(right, int):          # constant folding
            return [("LOAD_CONST", OPS[op](left, right))]
        return compile_expr(left) + compile_expr(right) + [("BINARY_OP", op)]
    return [("LOAD_CONST", node)] if isinstance(node, int) else [("LOAD_FAST", node)]

OPS = {"+": operator.add, "*": operator.mul}

def run(code, local, show=False):
    stack = []
    for name, arg in code:
        if name == "LOAD_CONST": stack.append(arg)
        elif name == "LOAD_FAST": stack.append(local[arg])
        else:
            right, left = stack.pop(), stack.pop()
            stack.append(OPS[arg](left, right))
        if show: print(f"{name:10} {arg!s:3} {stack}")
    return stack.pop()

code = compile_expr(("+", ("*", 60, 60), ("*", "x", 3)))
print(run(code, {"x": 5}, show=True))

import dis, sys                                                        # and the real one, step by step
def real(x): return 60 * 60 + x * 3
print([(i.opname.split("_")[0], i.argrepr) for i in dis.get_instructions(real) if i.opname == "BINARY_OP"], real(5))`, out: `LOAD_CONST 3600 [3600]
LOAD_FAST  x   [3600, 5]
LOAD_CONST 3   [3600, 5, 3]
BINARY_OP  *   [3600, 15]
BINARY_OP  +   [3615]
3615
[('BINARY', '*'), ('BINARY', '+')] 3615
` }, { title: 'PYTHON', name: "table.py", src: `import dis, marshal, sys, timeit

def plain(x): return int(x)
def guarded(x):
    try: return int(x)
    except ValueError: return 0
def names(f): return [i.opname for i in dis.get_instructions(f)]

n = names(guarded)
print("the same until return:", names(plain) == n[:n.index("RETURN_VALUE") + 1])
print("tables:", len(dis.Bytecode(plain).exception_entries), len(dis.Bytecode(guarded).exception_entries) > 0)

good = min(timeit.repeat(lambda: guarded("42"), number=20_000, repeat=5))
bad = min(timeit.repeat(lambda: guarded("x"), number=20_000, repeat=5))
print("an exception costs clearly more:", bad > good * 1.5)

data = marshal.dumps(compile("print(6 * 7)", "<cached>", "exec"))      # what lies in a .pyc after the header
exec(marshal.loads(data))

events = []
mon = sys.monitoring                                                   # 3.12: how coverage and debuggers listen
mon.use_tool_id(3, "demo")
mon.register_callback(3, mon.events.PY_START, lambda code, offset: events.append(code.co_name))
mon.set_local_events(3, guarded.__code__, mon.events.PY_START)
guarded("1"); plain("1"); guarded("2")
mon.set_local_events(3, guarded.__code__, 0); mon.free_tool_id(3)
print("heard:", events)`, out: `the same until return: True
tables: 0 True
an exception costs clearly more: True
42
heard: ['guarded', 'guarded']
` }],
  quiz: [["Why is LOAD_FAST faster than LOAD_GLOBAL?",["It is cached on disk","Locals are array slots, globals need a name lookup","It skips type checks"],1,"The compiler assigns locals fixed slot indexes."],["What did 3.11’s PEP 659 add?",["A JIT for all code","A specialising adaptive interpreter","Removal of the GIL"],1,"Instructions specialise to observed types."],["What does python -O remove?",["Comments","assert statements and __debug__ blocks","Type hints"],1,"Never validate input with assert."]],
  cheat: ["Text → tokens → AST → code object → loop: one frame per call, with places for locals and a stack.","`dis.dis(f)`: line, offset, instruction, argument, (meaning). `dis.dis(f, adaptive=True)`: what it has become.","Names: `LOAD_FAST` local, `LOAD_DEREF` closure, `LOAD_GLOBAL` module or built-in. Decided when compiling.","`UnboundLocalError`: an assignment anywhere in the function makes the name local everywhere in it.","3.11+: instructions adapt to the types they see. Always the same types at one place = faster.","JIT: since 3.13, off by default, `PYTHON_JIT=1`; some per cent on average.","`try` without an error costs nothing (3.11), a raised exception does. `python -O` removes every `assert`.","`.pyc`: stored code object per version, may be deleted, protects nothing."],
}),
/* == end bytecode == */
};
