export default {
/* == optimising-python == */
'optimising-python': [
  ["m", "Which lever has the largest effect with much data?", ["Local variables instead of global ones","A better algorithm, because it changes how the time grows","A processor with a higher clock speed","Shorter names"], 1, "All others only bring a fixed factor."],
  ["m", "You ask 50,000 times “is x in there?”. Which container?", ["set","list","tuple","deque"], 0, "A set needs one look, a list searches through everything."],
  ["m", "You need the smallest element again and again while new ones are added. What fits?", ["Sorting the list each time","min(list) each time","heapq","A Counter"], 2, "Push and pop cost only log n steps each."],
  ["m", "Why is `queue.pop(0)` of a long list slow?", ["It searches for the smallest element","It copies the list twice","It calls the garbage collector","All the other elements move one place forward"], 3, "deque.popleft() only moves the beginning."],
  ["m", "What is the N+1 problem?", ["One query for a list, and then one more query for each entry","A loop that runs once too often","An index that is one too large","One process too many in the pool"], 0, "Fetch everything with one query, by a join or a list of ids."],
  ["m", "Why is a loop in Python slower than the same in C?", ["Python calculates with texts","Each step brings administration along: instructions, types, objects, reference counts","Python waits after each step","The numbers are larger"], 1, "The calculation itself is the smallest part."],
  ["m", "What is usually the best way of joining 10,000 pieces of text?", ["text += piece in a loop","reduce with a lambda","\"\".join(parts)","An f-string in a loop"], 2, "join knows the total length and copies each piece once."],
  ["m", "Which statement about local variables is true today?", ["They are ten times faster than globals","They have been removed","Globals are now faster","Since Python 3.11 the gain compared with globals is small, because places are remembered"], 3, "Take constant work out of the loop instead."],
  ["m", "What must be true of the arguments of a function with `lru_cache`?", ["They must be hashable","They must be numbers","There must be only one","They must be texts"], 0, "They are the key in a dict. Give a tuple instead of a list."],
  ["m", "A function with a cache returns a list, and a caller appends something to it. What happens?", ["An error","All later callers receive the changed list","The cache notices it and calculates anew","Nothing, each one gets a copy"], 1, "Return a tuple or a copy."],
  ["m", "`cache_info()` shows a hit rate of 2 per cent. What do you do?", ["Make the cache larger without a limit","Nothing, 2 per cent are good","Probably remove the cache: it costs more than it brings","Call cache_clear each time"], 2, "Perhaps the arguments are too fine, such as exact times."],
  ["m", "For which case is NumPy NOT worth it?", ["A million numbers, the same operation","Distances from each point to each other one","The mean of large columns","Adding three numbers"], 3, "Each call has a fixed cost of about a microsecond."],
  ["m", "What is wrong with `for i in range(len(a)): total += a[i]` with a NumPy array?", ["Each access creates a Python object: slower than with a list","It gives a wrong result","NumPy does not allow it","It changes the array"], 0, "Use a.sum(), so that the loop runs in C."],
  ["m", "Where does a dict built inside the loop, `if x in set(items)`, go wrong?", ["set does not accept lists","The set is built anew in each round, which is slower than searching the list","The result is wrong","Nothing, it is optimal"], 1, "Build it once before the loop."],
  ["m", "Which map is faster than a comprehension?", ["map(lambda x: x + 1, numbers)","map with a function of your own","map(int, texts), because int is written in C","None at all"], 2, "With a lambda a Python function is called for each element."],
  ["m", "You have 1,200 independent calculations in pure Python and 8 cores. What helps?", ["ProcessPoolExecutor","asyncio","Threads in the ordinary build","A larger list"], 0, "The GIL lets only one thread at a time execute Python code in the ordinary build."],
  ["m", "Why is the gain with 8 processes usually below 8?", ["Python limits it to 4","The processes have to wait for the GIL of the others","The results get lost","Starting processes, sending data and uneven pieces cost time"], 3, "And the part that cannot be distributed remains."],
  ["m", "What do you do with the simple, slow version after optimising?", ["Delete it at once","Keep it as a test: both have to give the same results","Use it on Sundays","Publish it as a package"], 1, "So mistakes in the clever version are noticed."],
  ["m", "What should you do before rewriting a calculation in Rust?", ["Rename the variables","Buy a server","Profile, improve the algorithm, and check whether NumPy or Numba is enough","Remove all tests"], 2, "Each lever costs more than the one before."],
  ["m", "The program spends its time in `recv` of the database driver. What helps?", ["Fewer or parallel queries","Numba","__slots__","A comprehension"], 0, "It waits. Faster Python changes nothing here."],
  ["o", `from collections import deque
q = deque([1, 2, 3])
q.append(4); a = q.popleft(); q.appendleft(0)
print(a, list(q))`, ["1 [2, 3, 4, 0]","1 [0, 2, 3, 4]","4 [0, 1, 2, 3]","1 [0, 1, 2, 3, 4]"], 1, "Both ends are quick with a deque."],
  ["o", `import heapq
h = []
for x in (5, 1, 4, 2): heapq.heappush(h, x)
print(heapq.heappop(h), heapq.heappop(h), h[0])`, ["1 2 4","5 1 4","1 2 5","2 4 5"], 0, "h[0] is always the smallest one that is left."],
  ["o", `from functools import lru_cache
calls = 0
@lru_cache(maxsize=2)
def f(x):
    global calls
    calls += 1
    return x
for x in (1, 2, 1, 3, 2): f(x)
print(calls, f.cache_info().hits)`, ["3 2","5 0","2 3","4 1"], 3, "3 throws out the 2, which has not been used for the longest time. So 2 is calculated again."],
  ["o", `calls = 0
def key(x):
    global calls
    calls += 1
    return -x
print(sorted([3, 1, 2, 5, 4], key=key)[0], calls)`, ["5 10","1 5","5 5","5 8"], 2, "The key is calculated only once per element, not once per comparison."],
  ["o", `seen = []
def check(x):
    seen.append(x)
    return x > 2
print(any(check(x) for x in [1, 2, 3, 4, 5]), seen)`, ["True [1, 2, 3, 4, 5]","True [1, 2, 3]","True [3]","False []"], 1, "any stops at the first hit. With a list in brackets everything would have been checked."],
  ["o", `from functools import cache
@cache
def names(line): return ["Harbour"]
names(7).append("Mill")
print(names(7), names(7) is names(7))`, ["['Harbour'] False","['Harbour'] True","['Harbour', 'Mill'] True","['Harbour', 'Mill'] False"], 2, "The cache always gives the same list object."],
  ["o", `def pairs_loop(a, b): return sum(1 for x in a for y in b)
def pairs_set(a, b): return len(a) + len(b)
print(pairs_loop(range(100), range(200)), pairs_set(range(100), range(200)))`, ["20000 300","300 300","20000 20000","100 200"], 0, "Nested loops multiply, prepare and go through only add."],
  ["o", `from bisect import bisect_left
starts = [360, 420, 480, 540]
i = bisect_left(starts, 430)
print(i, starts[i], bisect_left(starts, 420))`, ["1 420 1","2 480 2","3 540 1","2 480 1"], 3, "bisect_left gives the first place whose value is not smaller."],
  ["o", `from collections import Counter
c = Counter("harbour")
print(c["r"], c["z"], sum(c.values()))`, ["2 KeyError 7","2 0 7","1 0 6","2 0 6"], 1, "Something that does not occur counts as 0, without an error."],
  ["o", `def f():
    x = 1
    return x + len("ab") + y
print(f.__code__.co_varnames, f.__code__.co_names)`, ["('x', 'y') ('len',)","() ('x', 'len', 'y')","('x',) ('len', 'y')","('x', 'len', 'y') ()"], 2, "Local names are places with a number. Globals and built-ins are looked up by name."],
  ["o", `from functools import cache
@cache
def total(numbers): return sum(numbers)
try: print(total([1, 2]))
except TypeError as e: print("TypeError", total((1, 2)))`, ["3","TypeError 0","None","TypeError 3"], 3, "A list is not hashable, a tuple is."],
  ["o", `import numpy as np
p = np.array([1.0, 5.0]); s = np.array([0.0, 2.0, 6.0])
d = abs(p[:, None] - s)
print(d.shape, d.argmin(axis=1).tolist())`, ["(2, 3) [0, 2]","(3, 2) [0, 2]","(2, 3) [1, 1]","(6,) [0]"], 0, "Each point with each stop. For 1.0 the distances to 0 and 2 are equal: argmin takes the first.", {"lib":"numpy"}],
  ["t", "In which order do you go about optimising?", "I profile and set a goal. Then I ask whether the work can be left out or has already been done. Next comes the algorithm with a fitting data structure, since that changes the growth. Then I put round trips together, for example database queries. After that I move loops into C with built-ins or NumPy, and only then do I compile the hot spot with Numba, Cython or Rust or distribute it to processes. I measure after each step, check that the results are the same, and stop at the goal."],
  ["t", "Give examples of hidden quadratic code in Python.", "`x in some_list` within a loop searches the list each time, a set repairs it. `list.pop(0)` and `insert(0, x)` move all elements, a deque does not. Building with `a = a + [x]` copies the list each time, instead of append. The same goes for texts with `+=`, where join is right, and for pandas concat in a loop. Slices such as `items[1:]` in a recursion copy everything at each level. With small test data none of this is noticed, so I use a doubling test."],
  ["t", "Why are built-in functions faster than your own loops?", "A Python loop carries out several bytecode instructions per element: load names, check types, create objects, count references. A built-in such as sum or sorted is one instruction for the interpreter, and its loop runs in compiled C code. The administration per element is therefore smaller. The gain is lost if a Python function has to be called for each element, for instance with a lambda in map or reduce. So I look for a built-in with the whole operation, or for NumPy with numbers."],
  ["t", "When is a cache a good idea, and what can go wrong?", "It is good if a function is expensive, is often called with the same arguments and always gives the same result for them. It can go wrong if the result depends on time or a database, since then stale values are returned. Mutable results are shared by all callers. Without a limit the cache is a memory leak, and on methods it holds the objects. With several processes each one has a cache of its own. I look at the hit rate and set maxsize, or an expiry time where data change."],
  ["t", "When do you take NumPy, when Numba and when processes?", "NumPy if the calculation can be expressed as operations on whole arrays: this is short and fast. Numba if I need a loop with conditions or dependencies between the steps over numbers, which can hardly be written with arrays. Processes if there are many independent pieces of ordinary Python that take long enough to make up for the start and the sending of data. They can be combined, for example Numba within each process. I first check that the algorithm itself is right."],
  ["t", "Are micro optimisations such as local variables still worth it?", "Rarely. Since Python 3.11 the specialising interpreter remembers where globals and attributes are found, so that copying them into local names brings only a few per cent in a tight loop. What remains useful is taking constant calculations out of the loop, avoiding function calls in the innermost loop, and not raising exceptions as the normal case there. I do it only at places that the profile shows, and only with a measurement, because the code becomes harder to read."],
  ["t", "How do you choose the right data structure?", "I look at which question is asked most often. Membership or a value for a key: set or dict. The smallest or the most urgent element while others are added: heapq. A place in a sorted sequence: bisect. First in, first out, or the last n entries: deque. Counting: Counter. Access by position and going through in order: list. Many numbers: array or NumPy. I build the structure once before the loop, and pay attention to the memory it needs."],
  ["t", "A page makes 200 database queries. How do you improve it?", "That is usually an N+1 problem: a list is loaded, and for each entry a further query follows, often hidden in an ORM attribute. I make it visible with the query log or by counting queries in a test. Then I load the related data with a join or with one second query for all ids, in Django with select_related or prefetch_related, in SQLAlchemy with selectinload. A test that limits the number of queries prevents it from coming back. After that I check indexes and, if necessary, a cache."],
  ["t", "Why can distributing to several processes make a program slower?", "Starting processes takes time, since each loads the interpreter and the modules. Arguments and results are pickled and sent, which can cost more than the calculation with large data. If the pieces are tiny, administration outweighs everything, so I use chunksize. If they are uneven, all wait for the longest. The processes also share memory bandwidth and caches. And libraries such as NumPy may already use all cores, so that too many threads get in each other's way."],
  ["t", "How do you make sure that an optimisation has not broken anything?", "I keep the simple version and compare the results of both, with fixed cases, with random inputs and with edge cases such as empty data, a single element and duplicates. Hypothesis is well suited for this. With floating-point numbers I allow a small tolerance, because another order of summing gives other roundings. I also measure with realistic data that it is really faster, and write down the reason and the numbers next to the code. If the gain is small, I keep the simple version."],
  ["c", "The nearest departures", "Write `next_departures(departures, questions, k=3)`. `departures` is an unsorted list of `(stop, minute)`, `questions` a list of `(stop, now)`. For each question return a list with at most `k` minutes of this stop that are `>= now`, ascending; for unknown stops an empty list. It has to be quick: go through the departures only once and do not search linearly for each question.", `def next_departures(departures, questions, k=3):
    return [sorted(m for s, m in departures if s == stop and m >= now)[:k] for stop, now in questions]`, `D = [("A", 30), ("B", 5), ("A", 10), ("A", 20), ("A", 40), ("B", 5)]
assert next_departures(D, [("A", 15), ("B", 0), ("A", 41), ("X", 0)]) == [[20, 30, 40], [5, 5], [], []]
assert next_departures(D, [("A", 20)], k=1) == [[20]], "now itself counts"
assert next_departures([], [("A", 0)]) == [[]]
assert next_departures(D, []) == []
class Once(list):
    rounds = 0
    def __iter__(self): Once.rounds += 1; return super().__iter__()
big = Once((f"s{i % 50}", (i * 37) % 1440) for i in range(5000))
copy = list.copy(big)
Q = [(f"s{i % 50}", i % 1440) for i in range(3000)]
got = next_departures(big, Q)
assert Once.rounds <= 1, "go through the departures only once"
assert got[7] == sorted(m for s, m in copy if s == "s7" and m >= 7)[:3] and len(got) == 3000
assert D == [("A", 30), ("B", 5), ("A", 10), ("A", 20), ("A", 40), ("B", 5)], "do not change the input"`, `from bisect import bisect_left
from collections import defaultdict

def next_departures(departures, questions, k=3):
    index = defaultdict(list)
    for stop, minute in departures:
        index[stop].append(minute)
    for minutes in index.values():
        minutes.sort()
    answers = []
    for stop, now in questions:
        minutes = index.get(stop, [])
        i = bisect_left(minutes, now)
        answers.append(minutes[i:i + k])
    return answers`],
  ["c", "All ways from one stop", "Write `from_stop(net, start)`. `net` is a dict `stop → {neighbour: minutes}` (minutes above 0, one-way: only the given direction). Return a dict with the shortest time to every stop that can be reached, including `start: 0`. Use a heap: each stop's neighbours may be looked at only once. A stop that occurs only as a neighbour has no way onward. An unknown `start` raises `KeyError`.", `def from_stop(net, start):
    return {start: 0, **net[start]}`, `N = {"A": {"B": 4, "C": 1}, "C": {"B": 2, "D": 7}, "B": {"D": 1}, "X": {"A": 1}}
assert from_stop(N, "A") == {"A": 0, "C": 1, "B": 3, "D": 4}, from_stop(N, "A")
assert from_stop(N, "B") == {"B": 0, "D": 1}, "D has no way onward"
assert from_stop(N, "X")["D"] == 5
assert from_stop({"A": {}}, "A") == {"A": 0}
assert from_stop({"A": {"B": 1}, "B": {"A": 1}}, "A") == {"A": 0, "B": 1}, "a circle"
try: from_stop(N, "nowhere")
except KeyError: pass
else: raise AssertionError("unknown start")
class Net(dict):
    looks = 0
    def __getitem__(self, k): Net.looks += 1; return super().__getitem__(k)
    def get(self, k, d=None): Net.looks += 1; return super().get(k, d)
grid = Net({(x, y): {(x + 1, y): 1 + (x * y) % 5, (x, y + 1): 1 + (x + y) % 3} for x in range(20) for y in range(20)})
far = from_stop(grid, (0, 0))
assert len(far) == 440 and Net.looks <= 900, f"looked {Net.looks} times: each stop only once"
def slow(goal, memo={}):
    if goal == (0, 0): return 0
    if goal not in memo:
        x, y = goal
        before = [(x - 1, y), (x, y - 1)]
        memo[goal] = min(slow(b) + dict.__getitem__(grid, b)[goal] for b in before if b in grid)
    return memo[goal]
assert all(far[g] == slow(g) for g in far), "not the shortest way"`, `import heapq

def from_stop(net, start):
    net[start]                                  # KeyError for an unknown start
    best, heap = {}, [(0, start)]
    while heap:
        minutes, stop = heapq.heappop(heap)
        if stop in best:
            continue
        best[stop] = minutes
        for other, more in net.get(stop, {}).items():
            if other not in best:
                heapq.heappush(heap, (minutes + more, other))
    return best`],
  ["c", "One question for all", "Write `with_names(rows, fetch_many, size=100)`. `rows` is a list of dicts with the key `\"stop_id\"`. `fetch_many(ids)` asks the database with a list of ids and returns a dict `id → name`; unknown ids are missing in it. Return new dicts with an additional `\"name\"` (None if unknown), in the same order. Ask for each id only once, in ascending order, with at most `size` ids per call, and do not call at all if there is nothing to ask. Do not change `rows`.", `def with_names(rows, fetch_many, size=100):
    return [{**r, "name": fetch_many([r["stop_id"]]).get(r["stop_id"])} for r in rows]`, `NAMES = {i: f"stop {i}" for i in range(1, 500)}
asked = []
def fetch(ids):
    asked.append(list(ids))
    return {i: NAMES[i] for i in ids if i in NAMES}
R = [{"stop_id": 3, "min": 5}, {"stop_id": 1, "min": 6}, {"stop_id": 3, "min": 9}, {"stop_id": 999, "min": 1}]
got = with_names(R, fetch)
assert asked == [[1, 3, 999]], asked
assert got == [{"stop_id": 3, "min": 5, "name": "stop 3"}, {"stop_id": 1, "min": 6, "name": "stop 1"},
               {"stop_id": 3, "min": 9, "name": "stop 3"}, {"stop_id": 999, "min": 1, "name": None}]
assert "name" not in R[0], "do not change rows"
asked.clear(); assert with_names([], fetch) == [] and asked == [], "nothing to ask"
asked.clear(); big = [{"stop_id": i} for i in range(250, 0, -1)]
got = with_names(big, fetch)
assert [len(a) for a in asked] == [100, 100, 50] and asked[0][0] == 1
assert got[0] == {"stop_id": 250, "name": "stop 250"} and len(got) == 250
asked.clear(); with_names(R, fetch, size=2); assert asked == [[1, 3], [999]]`, `def with_names(rows, fetch_many, size=100):
    ids = sorted({r["stop_id"] for r in rows})
    names = {}
    for i in range(0, len(ids), size):
        names.update(fetch_many(ids[i:i + size]))
    return [{**r, "name": names.get(r["stop_id"])} for r in rows]`],
],
/* == end optimising-python == */
/* == startup-time == */
'startup-time': [
  ["m", "What does Python do at the first `import report`?", ["It executes the whole file report.py and all imports in it","It only notes the name","It loads only the functions that are used","It copies the text into your file"], 0, "Afterwards the module is in sys.modules."],
  ["m", "What does a second `import json` in the same process cost?", ["As much as the first","Hardly anything: a look into sys.modules","Half as much","It reads the .pyc file again"], 1, "The module is executed only once."],
  ["m", "Which column of `-X importtime` do you look at first?", ["The name","The number of lines","The cumulative time","The own time"], 2, "It contains everything that the module brings along."],
  ["m", "Why does a module stand below those that it imports in the output of importtime?", ["The output is sorted by size","It is sorted by the alphabet","This is a known bug","It is finished only after them"], 3, "So read from the bottom upwards."],
  ["m", "Why should `__init__.py` be nearly empty?", ["It is executed at the import of any part of the package","Python limits its length","It is not compiled","It is executed twice"], 0, "What it imports is paid for by everybody."],
  ["m", "What is wrong with `db = connect()` at module level of a tool?", ["Global names are forbidden","Every import opens a connection, even for --help and in tests","The connection is read-only","It is executed at each function call"], 1, "Put it into a function with `@functools.cache`."],
  ["m", "When is an import inside a function a good idea?", ["Always","Never","For heavy modules that are rarely needed","Only for modules of the standard library"], 2, "And write a comment, or someone moves it up again."],
  ["m", "What does `if TYPE_CHECKING: import pandas as pd` do in the running program?", ["It loads pandas twice","It checks all types","It loads pandas in the background","Nothing: the condition is False, only the type checker looks at it"], 3, "So types cost no start time."],
  ["m", "When does `lazy import x` of Python 3.15 load the module?", ["When the name x is used for the first time","At the end of the program","In a background thread","When memory is free"], 0, "Until then the name is only a promise."],
  ["m", "Where is `lazy import` not allowed?", ["At the top of a file","Inside a function","In a package","In a script"], 1, "There an ordinary import is already late. In try blocks and with * it is not allowed either."],
  ["m", "A package that is imported lazily is not installed. When do you notice?", ["At the start","When compiling","At the first use","Never"], 2, "For servers that is a reason to load everything at the start."],
  ["m", "What is `__pycache__` good for?", ["It stores results of functions","It holds downloaded packages","It speeds up the running of loops","It stores the bytecode, so that the next start need not compile"], 3, "The date and the size of the source are checked."],
  ["m", "What does `PYTHONDONTWRITEBYTECODE=1` in an image often cause?", ["Every new container compiles all modules again","The program does not start","The image becomes larger","Python runs without a cache for functions"], 0, "Compile while building, for example with compileall."],
  ["m", "Where do you create the database client of a serverless function?", ["In the handler, at each call","At module level, outside the handler","In an environment variable","In a thread per call"], 1, "Warm calls reuse it."],
  ["m", "What is a cold start?", ["A start at night","A start without the internet","The first call in a new environment: package, Python and imports come on top","A start without a cache in the browser"], 2, "Afterwards the environment stays warm for a while."],
  ["m", "What does a readiness probe do?", ["It tells the cluster when the service may get requests","It measures the import time","It restarts the service every hour","It loads the modules"], 0, "So there are no errors during a deployment."],
  ["m", "How do you guard the start time in the CI without false alarms?", ["With a limit of 100 ms","With time.sleep","By looking at it once a year","With a test that checks in a new process which modules are loaded"], 3, "Names do not vary, times do."],
  ["m", "Why does this test need a process of its own?", ["Because of the GIL","In the test process another test may have loaded the module already","Because sys.modules is protected","Because subprocess is faster"], 1, "sys.modules belongs to the whole process."],
  ["m", "What fits a web server that runs for days?", ["Everything lazy","No imports at all","Load everything at the start, then report ready","A restart after each request"], 2, "Otherwise the first user pays for the loading."],
  ["m", "What does `python -X lazy_imports=all` show you in Python 3.15?", ["How much start time could be gained if all imports were lazy","Which modules are missing","Which modules are outdated","The versions of all packages"], 0, "A trial, not a permanent state: side effects of imports then come later as well."],
  ["o", `import sys
sys.modules.pop("colorsys", None)
def f():
    import colorsys
    return "colorsys" in sys.modules
a = "colorsys" in sys.modules
print(a, f(), "colorsys" in sys.modules)`, ["True True True","False True True","False True False","False False False"], 1, "The def alone imports nothing. After the call the module stays loaded."],
  ["o", `import sys, types
m = types.ModuleType("tools"); m.x = 1
sys.modules["tools"] = m
import tools
tools.x += 1
import tools as again
print(again.x, again is tools)`, ["2 True","1 True","1 False","2 False"], 0, "The second import finds the same object in sys.modules."],
  ["o", `import functools
@functools.cache
def stops():
    print("reads", end=" ")
    return 3
print("start", end=" ")
print(stops() + stops())`, ["reads start 6","start reads reads 6","start 6","start reads 6"], 3, "Not at the definition, but at the first call, and only once."],
  ["o", `import types
m = types.ModuleType("trams")
def load(name):
    if name == "report": return "loaded"
    raise AttributeError(name)
m.__getattr__ = load
m.minutes = 5
print(m.minutes, m.report, hasattr(m, "nothing"))`, ["5 loaded True","5 loaded False","loaded loaded False","AttributeError"], 1, "`__getattr__` of a module is asked only for names that are missing."],
  ["o", `from typing import TYPE_CHECKING
if TYPE_CHECKING:
    import a_module_that_does_not_exist
def f(x: "a_module_that_does_not_exist.Table") -> int: return 1
print(TYPE_CHECKING, f(0))`, ["True 1","ModuleNotFoundError","False 1","False None"], 2, "At run time the branch is never entered."],
  ["o", `line = "import time:      3500 |      34500 |   json"
own, total, name = line.removeprefix("import time:").split("|")
print(int(own), int(total) // 1000, name.strip())`, ["3500 34 json","3500 34500 json","34 3500 json","ValueError"], 0, "int ignores spaces at the edges. The times are in microseconds."],
  ["o", `import importlib.util
path = importlib.util.cache_from_source("plan.py").replace("\\\\", "/")
print(path.startswith("__pycache__/plan."), path.endswith(".pyc"))`, ["False True","True False","False False","True True"], 3, "In between stands the version, for example cpython-314, so several versions can live side by side."],
  ["o", `parts = {"compile": 2.1, "imports": 1.6, "data": 3.8, "rest": 0.5}
after = {**parts, "compile": 0, "imports": 0.8, "data": 0.3}
print(round(sum(parts.values()), 1), round(sum(after.values()), 1), max(after, key=after.get))`, ["8.0 1.6 data","8.0 1.6 imports","8.0 5.5 data","3.8 0.8 imports"], 1, "After the repairs another part is the largest."],
  ["o", `made = []
def client(): made.append("client"); return "c"
shared = client()
def handler(event): return shared + str(event)
print([handler(i) for i in range(3)], len(made))`, ["['c0', 'c1', 'c2'] 3","['c', 'c', 'c'] 1","['c0', 'c1', 'c2'] 1","[] 1"], 2, "Created once at module level, used by every call."],
  ["o", `brings = {"cli": ["tools"], "tools": ["report"], "report": ["pandas"], "pandas": ["numpy"], "numpy": []}
def all_of(m, seen=None):
    seen = set() if seen is None else seen
    if m not in seen:
        seen.add(m)
        for x in brings[m]: all_of(x, seen)
    return seen
print(len(all_of("cli")), "numpy" in all_of("tools"))`, ["5 True","2 False","5 False","4 True"], 0, "Imports are a chain: whoever imports tools pays for numpy."],
  ["o", `import sys
sys.modules.pop("colorsys", None)
lazy import colorsys
a = "colorsys" in sys.modules
colorsys.hsv_to_rgb
print(a, "colorsys" in sys.modules)`, ["True True","False False","False True","True False"], 2, "The first use of the name carries out the import.", {"py":"3.15"}],
  ["o", `lazy import surely_not_installed as x
print("starts", end=" ")
try: x.y
except ImportError: print("error at use")`, ["error at use","starts error at use","starts","starts None"], 1, "The line itself does not fail. The price of loading late.", {"py":"3.15"}],
  ["t", "A command-line tool needs a second for --help. How do you go about it?", "I compare it with `python -c pass` to see what belongs to Python itself. Then I run `python -X importtime` twice and look in the cumulative column for the largest modules, from the bottom upwards. Often a heavy package is imported at the top that only one subcommand needs, or an `__init__.py` pulls in everything. I move this import into the function, or use lazy import from 3.15 on, and remove work at module level. Finally I write a test that checks in a new process that the heavy module is not loaded."],
  ["t", "What happens at an import, step by step?", "Python looks in sys.modules. If the module is there, that is all. Otherwise it searches the entries of sys.path for a matching file or package, and for a submodule it imports the parent package first. It loads the bytecode from __pycache__ if it fits the source, or compiles it. It creates the module object, enters it in sys.modules, and executes the code from top to bottom, including its imports. In the end it binds the name in the importing file. So an import runs code and can have side effects."],
  ["t", "What are the advantages and disadvantages of late imports?", "The start becomes faster and needs less memory, and everyone pays only for what they use. Circular imports can also be resolved in this way. On the other hand a missing package or an error in the module is noticed only at the first use, the first call is slower, and with imports in functions one does not see at the top what a file needs. For tools and serverless functions the advantages prevail, for servers that run long I load everything at the start and check it then."],
  ["t", "How does `lazy import` of Python 3.15 work, and what are its rules?", "The statement binds the name to a placeholder and loads nothing. At the first use Python carries out the import and replaces the placeholder with the real module, so later accesses cost nothing extra. It is allowed only at module level, not in functions, classes or try blocks and not with a star. Errors appear at the first use and point at the place of the import. By an option all imports can be made lazy as a trial. Modules with side effects such as registration should be loaded normally."],
  ["t", "How do you shorten the cold start of a serverless function?", "I make the package small and leave out dependencies that are not needed, since both downloading and importing cost time. I measure the imports with importtime and load heavy ones only in the paths that use them. Clients and configuration I create once outside the handler, so that warm calls reuse them. More memory often brings more processor. The bytecode should be in the package. If this is not enough, there are paid ways such as environments kept warm or a start from a snapshot, for which connections and random numbers must be renewed."],
  ["t", "Why should no work be done at module level?", "It is done at every import: in the tool for --help, in tests, in the editor and in each worker. It makes the start slow and couples it to things from outside: if the database is down, the module cannot even be imported. Errors appear at a place where nobody expects them, and tests cannot replace the thing before it is created. So I only define functions, classes and small constants there and put work into a function, if necessary with cache. An exception are clients in serverless functions, which should live as long as the environment."],
  ["t", "How do bytecode files influence the start of containers?", "Python stores compiled modules as .pyc in __pycache__. If they are missing in the image, for example because of PYTHONDONTWRITEBYTECODE or because the installer does not create them, then each new container compiles all modules at its start, since what it writes is lost with it. With large dependencies that takes seconds and processor time, just when it is scarce while scaling. So I compile while building, with compileall or UV_COMPILE_BYTECODE. The image becomes a little larger, every start becomes faster."],
  ["t", "How do you prevent errors for users while a new version is deployed?", "The new instance gets requests only when its readiness check says yes, and this only happens after the modules, data and connections are there. The old one stops accepting new requests on SIGTERM, finishes the running ones and then ends. The instances are replaced one after the other, with enough of them left over. A startup probe gives slow starts more time before the liveness check restarts them. In addition I shorten the start itself, since this also makes scaling and rolling back quicker."],
  ["t", "How do you test that the start stays fast?", "Times vary too much on shared machines, so I test the cause. A test starts a new Python process, imports the entry point and prints sys.modules. It checks that certain heavy packages are not contained and that the number of modules is below a generous limit. A new process is needed because in the test process others may already have imported them. In addition a linter can forbid certain imports at module level. I also record the start time as a trend, without failing on it."],
  ["t", "How can a library offer heavy functions without slowing every import?", "The `__init__.py` does not import the heavy submodules. With a function `__getattr__` at module level, PEP 562, a name such as build_report is resolved at the first access: the function imports the submodule, stores the object and returns it. From Python 3.15 on `lazy from .report import build_report` does this in one line. Packages that are needed only for this part become optional dependencies, as extras, with a clear error message if they are missing. `__dir__` can still list the names, for completion."],
  ["c", "Read importtime", "Write `heaviest(text, n=3)`. `text` is the stderr of `python -X importtime`: lines `import time: <own> | <cumulative> | <name>`, the first of which is a headline with words instead of numbers, and other output may stand between them. The name is indented by two spaces per level (one space always stands after `|`). Return the `n` modules of the **top level** (without indentation) with the largest cumulative time as `(name, milliseconds rounded to one decimal)`, the largest first, with equal ones by name. With `=2` the numbers may be the word `cached`; skip such lines.", `def heaviest(text, n=3):
    rows = [line.split("|") for line in text.splitlines()]
    return sorted((name.strip(), int(total) / 1000) for own, total, name in rows)[:n]`, `T = """import time: self [us] | cumulative | imported package
import time:       120 |        120 |   _json
import time:      3200 |      29600 |     json.decoder
import time:      3500 |      34549 | json
import time:       400 |        400 | csv
hello from the program
import time: cached    | cached     | sys
import time:     90000 |     842100 |   pandas
import time:      1000 |     843100 | trams.report
import time:       400 |        400 | abc
"""
assert heaviest(T) == [("trams.report", 843.1), ("json", 34.5), ("abc", 0.4)], heaviest(T)
assert heaviest(T, 1) == [("trams.report", 843.1)]
assert [x[0] for x in heaviest(T, 9)] == ["trams.report", "json", "abc", "csv"], "only the top level"
assert heaviest("") == [] and heaviest("a | b | c\\nx | y") == [], "other output"`, `def heaviest(text, n=3):
    found = []
    for line in text.splitlines():
        if not line.startswith("import time:"):
            continue
        parts = line.removeprefix("import time:").split("|")
        if len(parts) != 3 or not parts[1].strip().isdigit():
            continue
        name = parts[2]
        if name.startswith("  "):                 # one space always, more = a deeper level
            continue
        found.append((name.strip(), int(parts[1])))
    found.sort(key=lambda x: (-x[1], x[0]))
    return [(name, round(total / 1000, 1)) for name, total in found[:n]]`],
  ["c", "A lazy module", "Write a class `Lazy(load)`. `load()` returns the real object, for example a module. Creating `Lazy` calls nothing. The first access to any attribute, `lazy.x`, calls `load()` once and passes the access on; later ones use the same object. If `load()` raises, the error comes out, and the next access tries again. Setting an attribute, `lazy.x = 1`, also goes to the real object. `bool(Lazy.loaded(lazy))` tells whether it has been loaded, without loading it.", `class Lazy:
    def __init__(self, load): self._real = load()
    def __getattr__(self, name): return getattr(self._real, name)
    @staticmethod
    def loaded(lazy): return True`, `import types
calls = []
def load():
    calls.append(1)
    return types.SimpleNamespace(x=5, load="its own load", _real="its own _real")
z = Lazy(load)
assert calls == [] and not Lazy.loaded(z), "nothing is loaded when it is created"
assert z.x == 5 and z.x == 5 and calls == [1] and Lazy.loaded(z)
assert z.load == "its own load", "names of the module must not collide with yours"
z.x = 7
assert z.x == 7 and calls == [1]
target = types.SimpleNamespace()
y = Lazy(lambda: target); y.colour = "red"
assert target.colour == "red", "setting goes to the real object"
try: z.missing
except AttributeError: pass
else: raise AssertionError("unknown attribute")
tries = []
def shaky():
    tries.append(1)
    if len(tries) == 1: raise ImportError("not there")
    return types.SimpleNamespace(ok=True)
s = Lazy(shaky)
try: s.ok
except ImportError: pass
else: raise AssertionError("the error has to come out")
assert not Lazy.loaded(s) and s.ok is True and len(tries) == 2`, `class Lazy:
    def __init__(self, load):
        object.__setattr__(self, "_Lazy__load", load)

    @staticmethod
    def loaded(lazy):
        return "_Lazy__object" in object.__getattribute__(lazy, "__dict__")

    @staticmethod
    def __get(lazy):
        own = object.__getattribute__(lazy, "__dict__")
        if "_Lazy__object" not in own:
            own["_Lazy__object"] = own["_Lazy__load"]()
        return own["_Lazy__object"]

    def __getattr__(self, name):                  # only for names that Lazy does not have
        return getattr(Lazy.__get(self), name)

    def __setattr__(self, name, value):
        setattr(Lazy.__get(self), name, value)`],
  ["c", "Who is to blame?", "Write `path_to(imports, start, heavy)`. `imports` is a dict from a module to the list of modules it imports, in this order; modules without an entry import nothing. Importing `a.b.c` first executes `a`, then `a.b` and then `a.b.c`, so the parent packages count as imported by it, **before** its own list, the outermost first. Return the shortest chain from `start` to `heavy` as a list of names (both included), or `[]` if `heavy` is not loaded. With several shortest ones take the one that comes first in the order of the imports.", `def path_to(imports, start, heavy):
    return [start, heavy] if heavy in imports.get(start, []) else []`, `I = {"cli": ["trams.tools", "json"], "trams": ["trams.report"], "trams.report": ["pandas"], "json": ["re"], "pandas": ["numpy"]}
assert path_to(I, "cli", "re") == ["cli", "json", "re"]
assert path_to(I, "cli", "pandas") == ["cli", "trams.tools", "trams", "trams.report", "pandas"], path_to(I, "cli", "pandas")
assert path_to(I, "trams.tools", "trams") == ["trams.tools", "trams"], "the parent package is executed"
assert path_to(I, "json", "pandas") == []
assert path_to(I, "cli", "cli") == ["cli"]
assert path_to({"a": ["b", "c"], "b": ["x"], "c": ["x"]}, "a", "x") == ["a", "b", "x"], "the first of the shortest"
assert path_to({"a": ["b"], "b": ["a"]}, "a", "z") == [], "a circle"
assert path_to({"s": ["p.q.r"], "p": ["h"], "p.q": ["h"]}, "s", "h") == ["s", "p.q.r", "p", "h"], "outermost first"`, `from collections import deque

def path_to(imports, start, heavy):
    def loads(name):
        parts = name.split(".")
        parents = [".".join(parts[:i]) for i in range(1, len(parts))]
        return parents + list(imports.get(name, []))
    before, queue = {start: None}, deque([start])
    while queue:
        name = queue.popleft()
        if name == heavy:
            chain = []
            while name is not None:
                chain.append(name)
                name = before[name]
            return chain[::-1]
        for other in loads(name):
            if other not in before:
                before[other] = name
                queue.append(other)
    return []`],
],
/* == end startup-time == */
/* == benchmarking == */
'benchmarking': [
  ["m", "Why does timeit call a statement many times in a loop?", ["A single call is too short compared with the clock","To fill the memory","To find errors","Because Python optimises loops away"], 0, "The total is divided by the number of loops."],
  ["m", "Which clock do you take for measuring a duration?", ["time.time()","time.perf_counter()","datetime.now()","time.localtime()"], 1, "It only runs forward and has fine steps. The time of day can be corrected."],
  ["m", "What does `time.process_time()` not count?", ["The time in C functions","The time in other threads of the process","The time in which the process sleeps or waits","The first second"], 2, "So the comparison with perf_counter shows whether a program calculates or waits."],
  ["m", "Why is the minimum a good value for a pure calculation?", ["It is the easiest to calculate","It is always the first one","It includes the warm-up","Disturbances only add time, so the quickest run is the least disturbed"], 3, "For network calls take median and percentiles instead."],
  ["m", "You measure `data.sort()` in a loop without copying. What do you measure?", ["After the first round only sorting an already sorted list","The average case","The worst case","The creation of the list"], 0, "Sort a fresh copy in each round."],
  ["m", "Why does `timeit(\"24 * 60 * 60\")` tell you nothing about multiplying?", ["The numbers are too small","The compiler has already calculated the constant","timeit refuses constants","The GC is off"], 1, "The bytecode only loads 86400."],
  ["m", "What does timeit do with the garbage collector while measuring?", ["It runs it before each loop","It measures it separately","It switches it off","Nothing"], 2, "If it belongs to your case, call gc.enable() in the setup."],
  ["m", "Why does pyperf start many processes?", ["To use all the cores","To test for data races","Because of the GIL","Some noise is fixed for each process, such as hash seed and place in memory"], 3, "Repeats within one process cannot show it."],
  ["m", "What does “not significant” mean in a comparison?", ["Chance alone could easily produce such a difference","The code is wrong","The new version is slower","The gain is too expensive"], 0, "With more runs or less noise the answer may change."],
  ["m", "Why do you measure old and new alternately?", ["It is quicker","So that slow changes, for example a processor getting warm, hit both equally","pyperf demands it","To keep the cache empty"], 1, "Otherwise the second version always has the warm laptop."],
  ["m", "You double the input and the time becomes four times as long. How does the function grow?", ["Linearly","Logarithmically","Quadratically","It does not grow"], 2, "With ten times the data it takes a hundred times as long."],
  ["m", "A function takes 50 % of the time. How much faster can the whole become at most by optimising it?", ["10 times","1.5 times","Without limit","2 times"], 3, "The other half remains: 1 / (1 − 0.5)."],
  ["m", "What does p99 = 300 ms mean?", ["99 per cent of the requests are answered within 300 ms","99 requests take 300 ms together","The mean of the slowest is 300 ms","One per cent of the time is lost"], 0, "One in a hundred takes longer."],
  ["m", "What is coordinated omission?", ["Two tools measure at the same time","The load tool waits for a slow answer and so does not send the requests that would have suffered","The server leaves out requests","The first runs are not counted"], 1, "Send at a fixed rate, and measure from the planned time."],
  ["m", "For a command-line tool that is started a hundred times a day, which time counts?", ["The warm one after ten rounds","The minimum within one process","The cold one of the whole process","The process_time of the function"], 2, "For example with hyperfine from outside."],
  ["m", "Which check belongs before every comparison of two versions?", ["That both have the same length","That both use NumPy","That both have type hints","That both give the same result"], 3, "A quick wrong answer is worthless."],
  ["m", "What is the best guard against slowness in CI that never fails by chance?", ["Counting queries or calls","A limit in milliseconds","A faster CI machine","Measuring once at night"], 0, "Counts are the same at each run."],
  ["m", "A test in the CI demands “below 100 ms”, and it fails now and then. What is better?", ["Limit 101 ms","Measure old and new in the same job and compare the ratio with a generous limit","Repeat the job until it passes","Delete all benchmarks"], 1, "The noise of the machine then hits both."],
  ["m", "Your five repeats differ by 10 per cent. What can you NOT show with them?", ["That something is ten times faster","That it grows quadratically","That something is 5 per cent faster","That it runs"], 2, "The difference is smaller than the noise."],
  ["m", "A micro benchmark shows that f is 3 times faster. What do you still not know?", ["Which version is quicker","The time of f","The number of loops","Whether anybody notices it in the whole program"], 3, "This depends on the share of f, which a profiler shows."],
  ["o", `import statistics as st
times = [81, 80, 95, 80, 140]
print(min(times), st.median(times), st.mean(times))`, ["80 81 95.2","80 95 95.2","80 81 81","80 80 95.2"], 0, "One hiccup moves the mean, but hardly the median."],
  ["o", `def whole(p, s): return 1 / ((1 - p) + p / s)
print(round(whole(0.05, 10), 2), round(whole(0.5, 10), 2), round(whole(0.5, 1e9), 2))`, ["10.0 10.0 1000000000.0","1.05 1.82 2.0","1.5 5.0 2.0","1.05 5.5 1000000000.0"], 1, "With a share of a half the limit is 2, however fast the part becomes."],
  ["o", `data = [3, 1, 2]
seen = []
def statement():
    seen.append(data == sorted(data))
    data.sort()
for _ in range(3): statement()
print(seen)`, ["[False, False, False]","[True, True, True]","[False, True, True]","[False, True, False]"], 2, "From the second round on the benchmark sorts a sorted list."],
  ["o", `numbers = iter(range(5))
totals = [sum(numbers) for _ in range(3)]
print(totals)`, ["[10, 10, 10]","[10, 10, 0]","StopIteration","[10, 0, 0]"], 3, "After the first round the iterator is empty, and the benchmark measures nothing."],
  ["o", `code = (lambda: 24 * 60 * 60).__code__
other = (lambda n: n * 60 * 60).__code__
print(86400 in code.co_consts, 86400 in other.co_consts)`, ["True False","False False","True True","False True"], 0, "With a variable the compiler cannot calculate in advance."],
  ["o", `import time
a = time.perf_counter(); c = time.process_time()
time.sleep(0.3)
wall, cpu = time.perf_counter() - a, time.process_time() - c
print(wall > 0.25, cpu > 0.25)`, ["True True","True False","False False","False True"], 1, "Sleeping is no calculating.", {"local":"the browser counts waiting as calculation"}],
  ["o", `def steps(n):
    count = 0
    for i in range(n):
        for j in range(i): count += 1
    return count
print(round(steps(200) / steps(100), 1), round(steps(400) / steps(200), 1))`, ["2.0 2.0","2.0 4.0","4.0 4.0","8.0 8.0"], 2, "Doubling gives four times the steps: quadratic, although the inner loop is only half as long."],
  ["o", `import timeit
calls = []
t = timeit.repeat(lambda: calls.append(1), number=100, repeat=3)
print(len(t), len(calls))`, ["1 100","3 100","300 300","3 300"], 3, "Three total times, each for 100 calls. For one call you have to divide."],
  ["o", `latency = [20] * 98 + [500, 2000]
latency.sort()
def p(q): return latency[max(0, -(-q * len(latency) // 100) - 1)]
print(p(50), p(98), p(99), sum(latency) / 100)`, ["20 20 500 44.6","20 500 2000 44.6","20 20 2000 20.0","44.6 20 500 20"], 0, "p99: 99 of 100 values are at most 500. The mean fits nobody."],
  ["o", `print(round(1 - 0.99 ** 50, 2), round(1 - 0.99 ** 1, 2))`, ["0.01 0.01","0.39 0.01","0.5 0.01","0.99 0.01"], 1, "A page with 50 calls meets at least one of the slowest per cent in 39 of 100 cases."],
  ["o", `import functools
work = 0
@functools.cache
def f(x):
    global work
    work += 1
    return x * x
for _ in range(1000): f(7)
print(work, f.cache_info().hits)`, ["1000 0","1 1000","1 999","0 1000"], 2, "The benchmark would measure 999 looks into a dict."],
  ["o", `old, new = [100, 102, 101], [98, 103, 99]
pairs = [n / o for o, n in zip(old, new)]
print([round(x, 2) for x in pairs], max(old) < min(new), max(new) < min(old))`, ["[0.98, 1.01, 0.98] True False","[1.02, 0.99, 1.02] False False","[0.98, 1.01, 0.98] False True","[0.98, 1.01, 0.98] False False"], 3, "The ranges overlap in both directions: nothing is proven."],
  ["t", "How do you benchmark two versions of a function honestly?", "First I make sure that both return the same results for realistic data. Then I measure with timeit or better pyperf: with the setup apart, a warm-up, many repeats in several processes, and old and new alternately. I compare not single numbers but distributions, and let pyperf or a permutation test say whether the difference could be chance. I test several input sizes, because the growth matters more than a constant factor. Finally I measure the effect in the whole program."],
  ["t", "Why does the same code take different times, and what do you do about it?", "Other processes, interrupts, the clock speed of the processor, its caches and the temperature all change the time. Within Python there are garbage collection, hash randomisation and the place of objects in memory, which stay fixed for one process. I close other programs, repeat many times and in several processes, and look at the spread. For pure calculation I use the minimum, since noise only adds. If the wanted difference is smaller than the noise, I count operations or instructions instead."],
  ["t", "When do you use the minimum, when the median and when percentiles?", "The minimum suits short, deterministic calculations: the quickest run is the one with the least disturbance and comes closest to the true cost. The median suits measurements with outliers when I want the typical case. Percentiles such as p95 and p99 describe services, since there the variation belongs to the thing itself, and users feel the slow cases. The mean is good for total costs, for example how many machines I need, but it hides outliers."],
  ["t", "Name typical mistakes in micro benchmarks.", "The compiler folds constants, so that nothing is left to measure. A list is sorted in place and is already sorted from the second round on. An iterator is exhausted, or a cache is filled. The creation of the test data is included. The data are too small or too regular, so that growth and cache effects are invisible. The versions return different results. It is measured only once, or with time.time. And the function has hardly any share in the running time of the program."],
  ["t", "What is Amdahl’s law, and what follows from it for optimising?", "If a part has the share p of the running time and becomes s times faster, the whole becomes 1 / ((1 − p) + p / s) times faster. Even with an infinitely fast part the limit is 1 / (1 − p). With a share of 5 per cent there are at most 5 per cent to gain. So I first look with a profiler for the parts with a large share, and I stop when the remaining shares are small. The same law limits the gain by several cores, because the sequential part remains."],
  ["t", "How do you find out how a function scales?", "I run it with inputs of the size n, 2n, 4n and so on and look at the factor between neighbouring times. About 1 means constant or logarithmic, about 2 linear or n log n, about 4 quadratic. This test is robust, because factors of 2 and 4 are larger than any noise. Even better, I count comparisons, queries or calls, which is exactly repeatable and suits a unit test. Important are data that look like the real ones, as some algorithms have special best and worst cases."],
  ["t", "What is the difference between a warm and a cold measurement?", "A cold run includes imports, opening connections, empty caches and an interpreter that has not yet specialised its instructions. A warm run is measured after some rounds that are not counted. For a server that runs for days I am interested in the warm state, and separately in the first request after a deployment. For command-line tools and serverless functions the cold start is what users wait for, so I measure whole processes from outside. A report has to say which of the two it shows."],
  ["t", "How do you keep an eye on performance in CI without false alarms?", "I avoid fixed limits in milliseconds, because shared machines vary by 10 to 20 per cent. Instead the job measures the old and the new version alternately on the same machine and compares the ratio, with an alarm only above a clear threshold. I store the results to see slow trends. Where possible I count instead of measuring: database queries, calls, allocations or processor instructions. Such tests are deterministic and can be ordinary unit tests that fail immediately."],
  ["t", "What must be considered when measuring the latency of a service?", "I use percentiles and not only the mean, since a few very slow requests disappear in it. The load has to be realistic: real mixes of requests and a fixed arrival rate. A tool that waits for each answer sends less while the server hangs and so hides the problem, which is called coordinated omission. I raise the load step by step, because close to the capacity the queues and the latencies grow steeply, and I watch processor, memory and database at the same time."],
  ["t", "A colleague says: “My change makes it 20 per cent faster.” What do you ask?", "What exactly was measured: the function or the whole request, warm or cold, with which data? How often, in how many processes, and how large is the spread? Were old and new measured alternately on the same quiet machine? Do both return the same result? How does it behave with ten times the data? And which share of the running time does this function have? If the answers are missing, I suggest pyperf with compare_to, and look at whether the more complicated code is worth the gain."],
  ["c", "How many loops?", "Write `autorange(call, clock, target=0.2)`, the calibration of timeit. It tries the numbers of loops 1, 2, 5, 10, 20, 50, 100 … and for each measures how long `number` calls of `call()` take by `clock()`, which returns seconds. As soon as a measurement reaches at least `target`, return `(number, seconds)`, where `seconds` is the time of this whole measurement.", `def autorange(call, clock, target=0.2):
    start = clock()
    call()
    return 1, clock() - start`, `class Clock:
    now = 0
    def __call__(self): return self.now / 1000
def case(ms, **k):
    c, calls = Clock(), []
    def call(): c.now += ms; calls.append(1)
    n, s = autorange(call, c, **k)
    return n, round(s, 6), len(calls)
assert case(500) == (1, 0.5, 1)
assert case(200) == (1, 0.2, 1), "exactly the target is enough"
assert case(110) == (2, 0.22, 3), "1 loop, then 2"
assert case(50) == (5, 0.25, 8)
assert case(3) == (100, 0.3, 188)
assert case(1, target=0.9) == (1000, 1.0, 1888)`, `def autorange(call, clock, target=0.2):
    base = 1
    while True:
        for factor in (1, 2, 5):
            number = base * factor
            start = clock()
            for _ in range(number):
                call()
            seconds = clock() - start
            if seconds >= target:
                return number, seconds
        base *= 10`],
  ["c", "Could it be chance?", "Write `verdict(old, new, rounds=2000, seed=0, limit=0.01)`. Take the difference of the means. In each round shuffle all values together (with `random.Random(seed)`), cut them into two groups of the original sizes and count how often the absolute difference of the means is at least as large as the real one (allow 1e-12 for rounding). If this share is below `limit`, return `\"faster\"` or `\"slower\"` (for the new one), otherwise `\"not proven\"`. `old` and `new` must not be changed.", `import random
from statistics import mean

def verdict(old, new, rounds=2000, seed=0, limit=0.01):
    return "faster" if mean(new) < mean(old) else "slower"`, `import random as _r
g = _r.Random(3)
a = [100 + g.gauss(0, 3) for _ in range(20)]
b = [100 + g.gauss(0, 3) for _ in range(20)]
c = [90 + g.gauss(0, 3) for _ in range(20)]
copy = a[:], c[:]
assert verdict(a, c) == "faster" and verdict(c, a) == "slower"
assert (a, c) == copy, "do not change the lists"
assert verdict(a, b) == "not proven", "the same code twice"
assert verdict([5, 5, 5], [5, 5, 5]) == "not proven"
assert verdict([100], [50]) == "not proven", "one value each proves nothing"
assert verdict([100, 101, 99], [50, 51, 49]) == "not proven", "three each: chance does it in 1 of 10 cases"
assert verdict([100, 101, 99], [50, 51, 49], limit=0.2) == "faster"
assert verdict(a, c[:8]) == "faster", "different sizes"`, `import random
from statistics import mean

def verdict(old, new, rounds=2000, seed=0, limit=0.01):
    rng = random.Random(seed)
    real = mean(new) - mean(old)
    pool, hits = list(old) + list(new), 0
    for _ in range(rounds):
        rng.shuffle(pool)
        d = mean(pool[len(old):]) - mean(pool[:len(old)])
        hits += abs(d) >= abs(real) - 1e-12
    if hits / rounds >= limit:
        return "not proven"
    return "faster" if real < 0 else "slower"`],
  ["c", "Name the growth", "Write `growth(count, sizes=(64, 128, 256, 512))`. `count(n)` returns the number of steps for the size n (always above 0). Look at the factors between neighbouring sizes and take the last one. Return `\"constant or logarithmic\"` for a factor below 1.5, `\"linear\"` below 3, `\"quadratic\"` below 6, otherwise `\"worse\"`. `count` may be called only once per size. Raise `ValueError` if there are fewer than two sizes or if a size is not exactly double the one before.", `def growth(count, sizes=(64, 128, 256, 512)):
    return "linear"`, `import math
asked = []
def track(f):
    def count(n): asked.append(n); return f(n)
    return count
assert growth(track(lambda n: 7)) == "constant or logarithmic"
assert asked == [64, 128, 256, 512], "once per size"
assert growth(lambda n: math.log2(n)) == "constant or logarithmic"
assert growth(lambda n: 3 * n + 50) == "linear"
assert growth(lambda n: n * math.log2(n)) == "linear", "n log n looks nearly linear"
assert growth(lambda n: n * n / 2) == "quadratic"
assert growth(lambda n: n ** 3) == "worse"
assert growth(lambda n: 1000 * n + n * n, sizes=(10, 20)) == "linear", "too small: the square is still hidden"
assert growth(lambda n: 1000 * n + n * n, sizes=(100_000, 200_000)) == "quadratic"
for bad in ((), (5,), (10, 30), (10, 20, 30)):
    try: growth(lambda n: n, bad)
    except ValueError: pass
    else: raise AssertionError(bad)`, `def growth(count, sizes=(64, 128, 256, 512)):
    if len(sizes) < 2 or any(b != 2 * a for a, b in zip(sizes, sizes[1:])):
        raise ValueError("each size must be double the one before")
    steps = [count(n) for n in sizes]
    factor = steps[-1] / steps[-2]
    if factor < 1.5:
        return "constant or logarithmic"
    if factor < 3:
        return "linear"
    return "quadratic" if factor < 6 else "worse"`],
],
/* == end benchmarking == */
/* == cpu-profiling == */
'cpu-profiling': [
  ["m", "What does cumtime in the table of cProfile contain?", ["Only the own code of the function","The function with everything it calls","The time since the start of the program","The time of all its callers"], 1, "The own part alone is called tottime."],
  ["m", "A function has a tiny time per call and a million calls. Where do you look first?", ["At its first line","At the garbage collector","At the caller: why so many calls?","At the operating system"], 2, "`print_callers` shows who calls it."],
  ["m", "How does a tracing profiler such as cProfile get its data?", ["It is told about every call and every return","It looks at the stack 1,000 times a second","It reads the source text","It counts processor instructions"], 0, "Hence exact counts, and an extra cost per call."],
  ["m", "What does a sampling profiler NOT tell you?", ["The share of time of a function","The calling paths","The broadest function","How often a function was called"], 3, "Many short calls and one long call give the same samples."],
  ["m", "Why does cProfile make some programs look different from what they are?", ["It rounds all times to seconds","The extra cost per call weighs heavily on tiny functions","It switches off the cache","It leaves out C functions"], 1, "Counts are exact, times are only hints."],
  ["m", "Which tool can look into a running server without changing it?", ["timeit","line_profiler","py-spy","cProfile"], 2, "It reads the memory of the process from outside."],
  ["m", "Why does py-spy often need root or SYS_PTRACE?", ["It reads the memory of a foreign process","It changes the program","It opens a port below 1024","It installs a driver"], 0, "That is a strong right, for memory may contain secrets."],
  ["m", "What does the horizontal axis of a flame graph show?", ["The course of time from left to right","The number of calls","The line numbers","Shares of the samples, in the order of the names"], 3, "What ran earlier or later cannot be seen in it."],
  ["m", "What is a plateau in a flame graph?", ["A function without a caller","A broad box with little or nothing beyond it: it works itself","A deep but thin tower","The end of the measurement"], 1, "This is where the time is spent."],
  ["m", "Users wait two seconds, but the processor is idle. Which profile helps?", ["A CPU time profile","A profile of the imports","A wall time profile","None"], 2, "Waiting for database or locks costs no CPU time."],
  ["m", "What is `profiling.tracing` in Python 3.15?", ["The former cProfile under its new name","A distributed tracing system","The new sampler","A tool for memory"], 0, "The sampler is called profiling.sampling."],
  ["m", "What happens to the old pure-Python module `profile`?", ["It becomes the default","It is renamed to sampling","Nothing","It is deprecated and will be removed in Python 3.17"], 3, "Importing it gives a warning in 3.15. cProfile stays."],
  ["m", "What must fit for `python -m profiling.sampling attach PID`?", ["The target must have been started with cProfile","Profiler and target must have the same minor version of Python","The target must be stopped","The target must have debug symbols"], 1, "It reads the inner structures of the interpreter, which differ between versions."],
  ["m", "Main has a cumtime of 3.0 s and a tottime of 0.0 s. What does this mean?", ["main is broken","main has to be rewritten in C","main only calls others that do the work","The profiler has not measured main"], 2, "Go down the branch with the largest cumtime."],
  ["m", "You improved the hottest function. What next?", ["Measure without the profiler, then profile again: the picture has changed","Improve the second function of the old profile","Rewrite everything in the same way","Switch the profiler off for ever"], 0, "And if the goal is reached, stop."],
  ["m", "Which tool shows the time of single lines?", ["cProfile","py-spy dump","timeit","line_profiler, or the heat map of profiling.sampling"], 3, "cProfile knows only whole functions."],
  ["m", "`json.loads` takes 60 per cent of the time. What do you ask first?", ["Which faster JSON package is there?","Why is it called so often, and with the same data?","Is the processor too slow?","Can it be rewritten in C?"], 1, "It already is C. The saved call is the cheapest."],
  ["m", "What is continuous profiling?", ["cProfile in an endless loop","Profiling each commit in CI","A sampler at a low rate that always runs in production","A flame graph with animation"], 2, "So you can look afterwards at a bad minute of yesterday."],
  ["m", "An asyncio server waits in 500 tasks. What does an ordinary sampler show?", ["Mostly the event loop, because waiting tasks are not on the stack","All 500 tasks as boxes","Nothing, it crashes","The database queries"], 0, "profiling.sampling has --async-aware for this."],
  ["m", "How many samples do you need to see that a function has about 60 per cent of the time?", ["One","At least a million","As many as there are calls","A few hundred to a thousand are enough"], 3, "With 1,000 samples the error is about 3 points."],
  ["o", `import cProfile, pstats
def leaf(): return 1
def branch(): return leaf() + leaf()
def main(): return sum(branch() for _ in range(5))
with cProfile.Profile() as p: main()
calls = {k[2]: v[1] for k, v in pstats.Stats(p).stats.items()}
print(calls["main"], calls["branch"], calls["leaf"])`, ["1 5 5","1 5 10","1 1 2","5 5 10"], 1, "Every call is counted, exactly and repeatably."],
  ["o", `own = {"main": 0.1, "match": 0.2, "find": 2.4, "load": 0.3}
calls = {"main": ["match", "load"], "match": ["find"]}
def cum(f): return own[f] + sum(cum(g) for g in calls.get(f, []))
print(round(cum("main"), 1), round(cum("match"), 1), round(cum("find"), 1))`, ["0.1 0.2 2.4","3.0 0.2 2.4","3.0 2.6 2.4","3.0 2.4 2.4"], 2, "cumtime = own time plus the cumtime of everything called."],
  ["o", `from collections import Counter
samples = ["main;load", "main;match;find", "main;match;find", "main;match", "main;match;find"]
own = Counter(s.split(";")[-1] for s in samples)
print(own.most_common(1), sum("match" in s.split(";") for s in samples))`, ["[('find', 3)] 4","[('main', 5)] 4","[('find', 3)] 3","[('match', 4)] 4"], 0, "The last name of a stack was working itself. match is on the stack in four samples."],
  ["o", `from math import sqrt
def error(p, n): return 2 * sqrt(p * (1 - p) / n)
print(f"{error(.6, 100):.1%} {error(.6, 10_000):.1%}")`, ["9.8% 0.1%","1.0% 0.1%","60.0% 60.0%","9.8% 1.0%"], 3, "A hundred times as many samples make the error ten times smaller."],
  ["o", `import cProfile, pstats
def f(n): return n if n < 2 else f(n - 1) + f(n - 2)
with cProfile.Profile() as p: f(5)
primitive, total = next(v[:2] for k, v in pstats.Stats(p).stats.items() if k[2] == "f")
print(primitive, total)`, ["15 15","1 15","1 5","5 15"], 1, "The table prints this as 15/1: 15 calls, only one of which did not come from f itself."],
  ["o", `def walk(samples):
    widths = {}
    for path, n in samples:
        for i in range(1, len(path) + 1): widths[path[:i]] = widths.get(path[:i], 0) + n
    return widths
w = walk([(("m", "a", "x"), 3), (("m", "b", "x"), 5), (("m", "a"), 2)])
print(w["m",], w["m", "a"], w["m", "a", "x"])`, ["10 3 8","10 5 8","10 5 3","3 3 3"], 2, "x appears twice in the picture, because the path belongs to the box."],
  ["o", `import cProfile, pstats
def work(): return sorted([3, 1, 2])
with cProfile.Profile() as p: work()
names = {k[2] for k in pstats.Stats(p).stats}
print("work" in names, any("sorted" in n for n in names), "print" in names)`, ["True True False","True False False","True True True","False True False"], 0, "Built-in functions written in C are counted as well. print ran outside of the measured part."],
  ["o", `import time
def wait(): time.sleep(0.2)
wall, cpu = time.perf_counter(), time.process_time()
wait()
wall, cpu = time.perf_counter() - wall, time.process_time() - cpu
print("CPU profile sees it:", cpu > 0.15, "| wall profile sees it:", wall > 0.15)`, ["CPU profile sees it: True | wall profile sees it: True","CPU profile sees it: True | wall profile sees it: False","CPU profile sees it: False | wall profile sees it: False","CPU profile sees it: False | wall profile sees it: True"], 3, "While waiting no processor time is used.", {"local":"the browser counts waiting as calculation"}],
  ["o", `import cProfile, pstats, io
def slow(): return sum(range(1000))
def main(): slow(); slow()
with cProfile.Profile() as p: main()
out = io.StringIO()
pstats.Stats(p, stream=out).sort_stats("cumtime").print_callers("slow")
print("main" in out.getvalue(), "Ordered by: cumulative time" in out.getvalue())`, ["False True","True True","True False","False False"], 1, "print_callers shows for a function who calls it, and how often."],
  ["o", `before = {"find": 2.4, "load": 0.4, "page": 0.2}
after = {**before, "find": 0.0}
def top(p): t = sum(p.values()); k = max(p, key=p.get); return k, round(p[k] / t, 2)
print(top(before), top(after))`, ["('find', 0.8) ('find', 0.0)","('find', 0.8) ('load', 0.13)","('find', 0.8) ('load', 0.67)","('find', 2.4) ('load', 0.4)"], 2, "After the repair load has two thirds, although it has not become slower. The whole has shrunk."],
  ["o", `import sys
def names():
    f, out = sys._getframe(), []
    while f: out.append(f.f_code.co_name); f = f.f_back
    return out
def inner(): return names()
def outer(): return inner()
s = outer()
print(s[:3])`, ["['names', 'inner', 'outer']","['outer', 'inner', 'names']","['names', 'outer', 'inner']","['inner', 'outer', 'names']"], 0, "From the innermost frame outward by f_back. A sampler does the same from outside."],
  ["o", `import warnings, sys
with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    import profile
import cProfile, profiling.tracing
print(len(seen) >= 1, cProfile.Profile is profiling.tracing.Profile)`, ["False True","True False","False False","True True"], 3, "`profile` warns that it will be removed in 3.17, and cProfile is another name of profiling.tracing.", {"py":"3.15"}],
  ["t", "What is the difference between a tracing and a sampling profiler?", "A tracing profiler such as cProfile is told about each call and each return. It delivers exact counts and complete calling relations, but costs time per call and so distorts programs with many small functions. A sampling profiler such as py-spy or profiling.sampling looks at the stack at regular intervals. The overhead is small and independent of the number of calls, so it suits production. It delivers shares with a statistical error and no counts. I like to use both."],
  ["t", "How do you read the output of cProfile?", "I first sort by cumtime and follow the branch with the largest times from the top, which shows which part of the program is expensive. Then I sort by tottime to see which functions do the work themselves. ncalls tells me whether a function is slow or is only called too often. In the second case print_callers leads me to the caller. For recursive functions there are two numbers in ncalls, all calls and the ones from outside. I treat the times as hints because of the overhead."],
  ["t", "A production service uses 100 per cent CPU. What do you do?", "I find the process and look into it with py-spy top or, from 3.15 on, with profiling.sampling attach, without restarting it. I record about 30 seconds as a flame graph and look for broad plateaus. A dump shows whether a thread is stuck in an endless loop. I compare with a healthy instance and with the last deployment. If users suffer, I first take the instance out of the load balancer or roll back, but after saving the profile, since it is lost with a restart."],
  ["t", "How do you read a flame graph, and which mistake is common?", "Every box is a function, and it lies on its caller. The width is the share of the samples in which it was on the stack. I look for broad boxes with little beyond them, because these work themselves. The height only shows the depth of calls. The common mistake is to read the horizontal axis as a course of time: the boxes are sorted by name and merged. Another is to look at colours, which usually have no meaning. The same function may appear at several places with different callers."],
  ["t", "When do you look at CPU time and when at wall time?", "If the processors are busy and I want more throughput, CPU time shows who uses them. If a request takes long while the machine is idle, it waits: for the database, the network, a lock or a sleep. In a CPU profile this is invisible, so I take wall time, where the waiting functions become broad. For asyncio I need a tool that knows tasks, because waiting tasks are not on the stack. For waiting between services distributed tracing is better."],
  ["t", "What does Python 3.15 bring for profiling?", "There is a new package named profiling. profiling.tracing is the former cProfile, which remains as a name. profiling.sampling is a new sampling profiler that reads from outside, can start a program or attach to a running process, and takes 1,000 samples per second by default. It writes tables, flame graphs, heat maps by line and formats for the Firefox Profiler, and knows modes for wall time, CPU time and the GIL as well as asyncio tasks. Profiler and target need the same minor version. The module profile is deprecated and goes in 3.17."],
  ["t", "Why should you not simply optimise the function at the top of the profile?", "The profile shows where time is spent, not whether the work is necessary. Perhaps the function is called 500 times with the same argument, and the right change is in the caller: call it once, or fetch everything in one query. A leaf such as json.loads or a regular expression is often well written already. In addition, tiny functions look too expensive in a tracing profiler. And if the goal is already reached or the share is small, no optimisation is worth it at all."],
  ["t", "Describe your method for making a program faster.", "I fix a measurable goal and a realistic test case. I check whether the program calculates or waits. Then I profile and look for the largest share, and ask whether the work can be avoided, done once or done with a better data structure. I change exactly one thing, check that the result has stayed the same, and measure without the profiler. Then I profile again, because the shares have moved. I stop when the goal is reached and keep a test or a benchmark so that it stays that way."],
  ["t", "Can you use cProfile in production?", "Only with care. It has a cost per call, which can noticeably slow a service with many small functions, and it must be built into the code. By default it only watches the thread that started it. For a single request, for example switched on by a header for administrators, it can be useful. In general I prefer a sampler from outside: it needs no change and no restart, has little overhead, and I can point it at exactly the instance that is slow at the moment."],
  ["t", "Which errors do people make when profiling?", "They profile with tiny test data, so that imports and start dominate. They measure the first request with empty caches, or a laptop instead of the real load. They mix up tottime and cumtime, or wall time and CPU time. They average over an hour and so miss the bad minute. They change several things at once. They forget to measure without the profiler. And they go on optimising after the goal has been reached, at the expense of readable code."],
  ["c", "From samples to a table", "Write `table(samples)`. `samples` is a list of texts like `\"main;match;find 330\"`: the path with `;`, a space and the number of samples. Return a list of tuples `(name, own, total)` with percentages rounded to one decimal: `own` counts samples in which the function stands last, `total` samples in which it occurs at all. A function that occurs several times in one path (recursion) counts only once for `total`. Sort by `own` from large to small, then by name. Without samples return `[]`.", `def table(samples):
    rows = []
    for line in samples:
        path, n = line.rsplit(" ", 1)
        names = path.split(";")
        rows.append((names[-1], int(n), int(n)))
    return rows`, `S = ["main;load 100", "main;match;find 330", "main;match 20", "main;match;find;same 400", "main;page 150"]
t = table(S)
assert t[0] == ("same", 40.0, 40.0), t
assert t[1] == ("find", 33.0, 73.0), "find: 330 itself, 730 with same"
assert ("main", 0.0, 100.0) in t, "main never works itself but is always there"
assert ("match", 2.0, 75.0) in t
assert [x[0] for x in t] == ["same", "find", "page", "load", "match", "main"]
assert table(["f;f;f 3", "f;g 1"]) == [("f", 75.0, 100.0), ("g", 25.0, 25.0)], "recursion counts once"
assert table(["b 1", "a 1"]) == [("a", 50.0, 50.0), ("b", 50.0, 50.0)]
assert table(["my func;<lambda> 2"])[0][0] == "<lambda>", "names may contain spaces"
assert table([]) == []`, `from collections import Counter

def table(samples):
    own, total, n_all = Counter(), Counter(), 0
    for line in samples:
        path, n = line.rsplit(" ", 1)
        names, n = path.split(";"), int(n)
        n_all += n
        own[names[-1]] += n
        for name in set(names):
            total[name] += n
    rows = [(k, round(own[k] / n_all * 100, 1), round(total[k] / n_all * 100, 1)) for k in total]
    return sorted(rows, key=lambda r: (-r[1], r[0]))`],
  ["c", "A tracing profiler", "Write a class `Tracer(clock)`. `enter(name)` and `leave()` are called when a function begins and ends; `clock()` returns the present time. `table()` returns a dict `name → (calls, tottime, cumtime)`. tottime is the time in the function without what it calls, cumtime with it. For recursion cumtime is counted only for the outermost call of a name. `leave()` without an open call raises `RuntimeError`.", `class Tracer:
    def __init__(self, clock):
        self.clock, self.calls = clock, {}
    def enter(self, name):
        self.calls[name] = self.calls.get(name, 0) + 1
    def leave(self): pass
    def table(self): return {n: (c, 0, 0) for n, c in self.calls.items()}`, `class Clock:
    now = 0
    def __call__(self): return self.now
c = Clock(); t = Tracer(c)
t.enter("main"); c.now += 1
for _ in range(3):
    t.enter("find"); c.now += 5
    t.enter("same"); c.now += 2; t.leave()
    t.leave()
c.now += 1; t.leave()
assert t.table() == {"main": (1, 2, 23), "find": (3, 15, 21), "same": (3, 6, 6)}, t.table()
c = Clock(); r = Tracer(c)
def f(n):
    r.enter("f"); c.now += 1
    if n: f(n - 1)
    r.leave()
f(3); f(0)
assert r.table() == {"f": (5, 5, 5)}, "recursion: cumtime only for the outermost call"
c = Clock(); m = Tracer(c)
m.enter("a"); m.enter("b"); m.enter("a"); c.now += 4; m.leave(); m.leave(); m.leave()
assert m.table() == {"a": (2, 4, 4), "b": (1, 0, 4)}, "also through another function"
try: m.leave()
except RuntimeError: pass
else: raise AssertionError("leave without enter")`, `class Tracer:
    def __init__(self, clock):
        self.clock, self.stack, self.stats = clock, [], {}

    def enter(self, name):
        self.stats.setdefault(name, [0, 0, 0])[0] += 1
        self.stack.append([name, self.clock(), 0])          # name, start, time of the children

    def leave(self):
        if not self.stack:
            raise RuntimeError("no open call")
        name, start, children = self.stack.pop()
        spent = self.clock() - start
        s = self.stats[name]
        s[1] += spent - children
        if all(frame[0] != name for frame in self.stack):
            s[2] += spent
        if self.stack:
            self.stack[-1][2] += spent

    def table(self):
        return {name: tuple(s) for name, s in self.stats.items()}`],
  ["c", "What has become slower?", "Write `compare(before, after, limit=2.0)`. Both are dicts from a path (text) to the number of samples; the totals may differ. Calculate the share of each path in per cent, take `after − before` in percentage points and return a list `(path, points)` of all paths whose change is at least `limit` in either direction, points rounded to one decimal, the largest increase first (with equal points by path). A path missing on one side has the share 0 there. An empty profile raises `ValueError`.", `def compare(before, after, limit=2.0):
    return sorted((k, after[k] - before[k]) for k in before)`, `old = {"main;load": 100, "main;find": 800, "main;page": 100}
new = {"main;load": 200, "main;find": 1600, "main;page": 200}
assert compare(old, new) == [], "twice as many samples, the same shares"
fixed = {"main;load": 100, "main;page": 100}
assert compare(old, fixed) == [("main;load", 40.0), ("main;page", 40.0), ("main;find", -80.0)]
regex = {"main;load": 100, "main;find": 790, "main;page": 100, "main;page;re": 110}
assert compare(old, regex) == [("main;page;re", 10.0), ("main;find", -8.2)], compare(old, regex)
assert compare(old, regex, limit=0.5) == [("main;page;re", 10.0), ("main;load", -0.9), ("main;page", -0.9), ("main;find", -8.2)]
for a, b in (({}, old), (old, {}), ({"x": 0}, old)):
    try: compare(a, b)
    except ValueError: pass
    else: raise AssertionError((a, b))`, `def compare(before, after, limit=2.0):
    a, b = sum(before.values()), sum(after.values())
    if not a or not b:
        raise ValueError("a profile without samples")
    points = {k: 100 * (after.get(k, 0) / b - before.get(k, 0) / a) for k in before.keys() | after.keys()}
    changed = [(k, round(p, 1)) for k, p in points.items() if abs(p) >= limit]
    return sorted(changed, key=lambda x: (-x[1], x[0]))`],
],
/* == end cpu-profiling == */
/* == memory-profiling == */
'memory-profiling': [
  ["m", "What is a memory leak in pure Python code usually?", ["Objects that are still held by something, for example a growing list","Memory without any reference","A bug in the garbage collector","A forgotten free()"], 0, "Whatever is reachable stays. So look for the holder."],
  ["m", "When does CPython free an object without a cycle?", ["At the next run of the garbage collector","At once, when its last reference disappears","At the end of the function that created it","When memory becomes scarce"], 1, "That is reference counting. The collector is needed only for cycles."],
  ["m", "What does `del x` do?", ["It deletes the object","It starts the collector","It removes the name x; the object goes only if nobody else holds it","It sets x to None"], 2, "Another reference, for example in a list, keeps the object alive."],
  ["m", "Which question does tracemalloc answer?", ["Who holds an object?","How long does a line take?","Which C library allocates?","In which line was the memory that is still occupied allocated?"], 3, "For the holder you need gc.get_referrers or objgraph."],
  ["m", "Why do you compare two snapshots instead of looking at one?", ["The largest line may be data that are meant to be there","One snapshot is not precise","tracemalloc demands it","The first one is always empty"], 0, "What grows with the number of requests is suspicious."],
  ["m", "What does `sys.getsizeof([big1, big2])` return?", ["The size of the list with all its elements","Only the size of the list itself, that is, its pointers","The size of the largest element","The number of elements"], 1, "The elements are objects of their own."],
  ["m", "Why is `@functools.lru_cache(maxsize=None)` on a method dangerous?", ["The method becomes slower","It does not work with self","The cache belongs to the class and holds every self for ever","It is not thread-safe"], 2, "With each object everything that hangs on it stays too."],
  ["m", "What does a stored exception hold through its traceback?", ["Only its message","Only the line numbers","Nothing","The frames, and with them all local variables of the functions"], 3, "Store the text, or set `__traceback__` to None."],
  ["m", "Two objects point at each other, and nobody else points at them. What happens?", ["The garbage collector frees them at some later time","They are freed at once","They stay for ever","Python reports an error"], 0, "Their reference counts never reach zero by themselves."],
  ["m", "How do you avoid a cycle between parent and child?", ["With gc.disable()","The child holds the parent by weakref.ref","With a global list","With deepcopy"], 1, "A weak reference does not count."],
  ["m", "Memory is at 300 MB after the first big request and stays there after a thousand more. What is this?", ["A leak","A cycle","A high-water mark: Python keeps free memory for new objects","A mistake of the operating system"], 2, "A leak would go on rising with each repetition."],
  ["m", "RSS of the process rises, but tracemalloc remains flat. Where do you look?", ["In the lists of the program","In the source text","In the generations of the collector","In C libraries or fragmentation, for example with memray"], 3, "tracemalloc only sees what goes through Python's memory management."],
  ["m", "What does the width of a box mean in a flame graph of memray?", ["Amount of memory","Time","Number of calls","Age of the objects"], 0, "The picture is read as in CPU profiling, but it shows bytes."],
  ["m", "What does `gc.get_referrers(obj)` return?", ["The objects that obj points at","The containers that point at obj","The number of references","The line in which obj was created"], 1, "In the other direction there is get_referents."],
  ["m", "Why are the generations of the garbage collector useful?", ["They save the objects in three files","They make cycles impossible","Most objects die young, so the young ones are checked often and the old ones seldom","They speed up reference counting"], 2, "Searching everything each time would be too expensive."],
  ["m", "What happened to the incremental garbage collector of 3.14.0?", ["It was taken back in 3.14.5 and is not in 3.15, because some programs needed much more memory","It became the default for all versions","It was moved into a package","It replaced reference counting"], 0, "The collector with generations is back."],
  ["m", "What is the best way to keep “the last 100 errors”?", ["A list, and cut it when somebody looks","A dict with the time as the key","A list without a limit","collections.deque(maxlen=100)"], 3, "It throws away the oldest one by itself."],
  ["m", "How can a test check that an object is not leaked?", ["With sys.getsizeof before and after","Keep a weakref, delete the names, and check that it returns None","With time.sleep and a look at the task manager","With id()"], 1, "If there are cycles, call gc.collect() first."],
  ["m", "You have to add up a million lines of a file. What needs the least memory?", ["readlines() and a loop","A list of floats, then sum","A generator expression over the file, given to sum","A NumPy array of texts"], 2, "Only one line exists at a time."],
  ["m", "What is `gunicorn --max-requests 2000`?", ["A plaster: workers restart after 2,000 requests, and leaked memory is gone","A limit for the load","A repair of the leak","A profiler"], 0, "Useful until the cause has been found."],
  ["o", `import weakref
class Stop: pass
s = Stop(); w = weakref.ref(s)
board = [s]
del s
a = w() is None
board.clear()
print(a, w() is None)`, ["True True","False True","False False","True False"], 1, "The list still held it. After clear() the count is zero and it goes at once."],
  ["o", `import gc, weakref
gc.disable()
class Node: pass
a, b = Node(), Node()
a.other, b.other = b, a
w = weakref.ref(a)
del a, b
before = w() is None
gc.collect()
print(before, w() is None)
gc.enable()`, ["True True","False False","False True","True False"], 2, "Reference counting does not see the cycle, the collector does."],
  ["o", `import functools, gc, weakref
class T:
    @functools.cache
    def f(self): return 1
t = T(); t.f(); w = weakref.ref(t)
del t; gc.collect()
print(w() is None, T.f.cache_info().currsize)`, ["False 1","True 0","True 1","False 0"], 0, "The cache holds self as part of the key."],
  ["o", `from collections import deque
last = deque(maxlen=3)
for i in range(6): last.append(i)
print(list(last), len(last))`, ["[0, 1, 2] 3","[0, 1, 2, 3, 4, 5] 6","[5, 4, 3] 3","[3, 4, 5] 3"], 3, "The oldest ones fall out at the other end."],
  ["o", `import sys
short, long = "a", "a" * 10_000
print(sys.getsizeof([short]) == sys.getsizeof([long]), sys.getsizeof(long) > 10_000)`, ["False True","True True","False False","True False"], 1, "getsizeof of the list counts only the pointer to its element."],
  ["o", `import tracemalloc
tracemalloc.start()
data = bytearray(3_000_000)
del data
now, peak = tracemalloc.get_traced_memory()
tracemalloc.stop()
print(now > 3_000_000, peak > 3_000_000)`, ["True True","False False","False True","True False"], 2, "The present value has fallen, the peak is remembered."],
  ["o", `import weakref
class Big: pass
def f():
    big = Big()
    try: raise ValueError
    except ValueError as e: return weakref.ref(big), e
w, error = f()
a = w() is None
error.__traceback__ = None
print(a, w() is None)`, ["False True","True True","False False","True False"], 0, "The traceback held the frame of f, and this held big."],
  ["o", `import gc
class Visit: pass
def count(): return sum(type(o) is Visit for o in gc.get_objects())
keep = []
for i in range(5):
    v = Visit()
    if i % 2: keep.append(v)
del v
print(count(), len(keep))`, ["5 2","0 2","3 2","2 2"], 3, "Only those that are held by the list are left."],
  ["o", `import sys
rows = ["Harbour;1", "Harbour;2", "Harbour;3"]
names = [r.split(";")[0] for r in rows]
print(names[0] == names[1], names[0] is names[1], sys.intern(names[0]) is sys.intern(names[1]))`, ["True True True","True False True","True False False","False False True"], 1, "split creates a new text each time. intern gives one common object."],
  ["o", `import tracemalloc
def make(n): return [object() for _ in range(n)]
tracemalloc.start()
first = make(1000); a = tracemalloc.take_snapshot()
second = make(3000); b = tracemalloc.take_snapshot()
tracemalloc.stop()
top = b.compare_to(a, "lineno")[0]
print(3000 <= top.count_diff < 3100, top.count >= 4000)`, ["False True","True False","True True","False False"], 2, "count_diff is the growth, count the total of the line."],
  ["o", `import weakref
class Stop: pass
class Line:
    def __init__(self):
        self.stop = Stop()
        self.stop.line = weakref.ref(self)
line = Line(); stop = line.stop
same = stop.line() is line
del line
print(same, stop.line())`, ["True None","True True","False None","False False"], 0, "The way back does not count, so the line goes with its last name."],
  ["o", `import weakref
class Page: pass
cache = weakref.WeakValueDictionary()
page = Page()
cache["a"] = page
cache["b"] = other = Page()
del page
print(sorted(cache))`, ["['a', 'b']","[]","['a']","['b']"], 3, "The entry disappears by itself when nobody else holds the value."],
  ["t", "How do you find a memory leak in a Python service?", "First I check that it is one: does memory rise again with each repetition of the same work, or only up to a high-water mark? Then I reproduce it with a loop of requests on one instance. With tracemalloc I take a snapshot after the warm-up and one after some thousand requests and compare them by line. What grows with the number of requests is the suspect. With gc.get_referrers or objgraph I find who holds these objects. After the repair I write a test that counts the objects. If tracemalloc stays flat, I use memray."],
  ["t", "Name typical causes of leaks in Python.", "A dict that serves as a cache without a limit or expiry. functools.cache on methods, which holds every self. Lists or dicts at module level into which something is only added. Listeners and callbacks that never sign off. Stored exceptions, whose traceback holds all local variables. Threads, tasks or generators that never end. Cycles that contain large objects and wait for the collector. And memory within C extensions that Python does not see at all."],
  ["t", "How does memory management work in CPython?", "Every object has a reference count. When it reaches zero, the object is freed immediately. Since groups of objects that point at each other never reach zero, there is also a garbage collector for containers. It looks for groups that cannot be reached from outside, by generations, the young ones often and the old ones seldom. Small objects come from arenas of CPython's own allocator. These go back to the operating system only when they are completely empty, so a process often stays large."],
  ["t", "The process still needs 300 MB after everything was freed. Is it a leak?", "Not necessarily. CPython manages small objects in pools and arenas and gives an arena back only when no object is left in it. A few survivors can keep a lot of memory, and the C allocator also keeps free pieces. This memory is used again for new objects. I repeat the same work: if the value stays the same, it is a high-water mark. If this is a problem, I process data in pieces, do the big job in a child process that ends afterwards, or let workers restart."],
  ["t", "What are reference cycles, and are they bad?", "Objects that refer to each other in a circle, for example a parent that knows its children while each child knows its parent. Reference counting alone cannot free them, but the garbage collector does, at a time that is not fixed. For small objects this is harmless. With large data or open resources the delay is a problem, so I use a weak reference for the way back, cut the connection in close(), and release files or connections with a context manager instead of relying on __del__."],
  ["t", "What is the difference between tracemalloc and memray?", "tracemalloc is part of the standard library and records the memory that goes through Python's memory management, together with the lines that asked for it. It can be switched on during the run and compares snapshots, but it slows the program down. memray hooks into the allocation functions of the system and also sees C and C++ libraries, with native stacks. It writes a file from which it creates flame graphs, and can attach to a running process. It runs on Linux and macOS."],
  ["t", "What do weak references serve for?", "They refer to an object without keeping it alive. When the last ordinary reference is gone, the object is freed, and the weakref returns None. I use them for the way back from child to parent, for caches such as WeakValueDictionary whose entries may disappear with the object, for lists of listeners, and in tests, to prove that an object really goes. Not every type supports them: int, str, tuple, list and dict do not directly, and classes with __slots__ need `__weakref__` in it."],
  ["t", "How can you reduce the memory needed for a large file?", "I do not read it all at once but go through it line by line or in pieces, with generators for the steps in between. If I need the numbers together, I store them in an array, NumPy or a column format instead of a list of Python floats. For many equal small objects I use __slots__ or tuples. Texts that repeat I keep only once, with sys.intern or a dict. Large intermediate results I let go early. If all that is not enough, a database or DuckDB does the work outside of the Python heap."],
  ["t", "When would you call gc.collect(), gc.disable() or gc.freeze()?", "Seldom. gc.collect() is useful in tests that check for leaks, or once after a phase that has left many cycles. Calling it regularly only hides a cause and costs time. gc.disable() can make sense while creating millions of objects that all stay, if it is switched on again afterwards and I have measured the gain. gc.freeze() is meant for servers that load everything and then fork workers: the existing objects are no longer searched, and the shared memory pages stay shared longer."],
  ["t", "How do you keep memory problems out of production?", "Every cache gets a limit or an expiry time, and collections of “the last n” are deques with maxlen. I watch the memory of each instance over days and set an alarm on a steady rise, not only on a maximum. For important paths there is a test that runs them a thousand times and counts objects or checks a weakref. Containers have a memory limit, so that one process does not pull the others down. Restarting workers after a number of requests is a safety net, documented as such."],
  ["c", "What has grown?", "Write `growth(before, after, requests)`. Both snapshots are dicts from a line (text) to `(bytes, count)`. Return a list `(line, more_bytes, objects_per_request)` of all lines whose number of objects has grown by at least 0.9 per request, `objects_per_request` rounded to two decimals. The most additional bytes first, with equal ones by line. New lines count as grown from 0. `requests` below 1 raises `ValueError`.", `def growth(before, after, requests):
    return [(line, size, n / requests) for line, (size, n) in after.items()]`, `a = {"plan.py:12": (40_000_000, 90_000), "page.py:8": (50_000, 200), "board.py:40": (100_000, 1000)}
b = {"plan.py:12": (40_000_000, 90_000), "page.py:8": (61_000, 260), "board.py:40": (2_100_000, 5000), "log.py:3": (640_000, 8000)}
assert growth(a, b, 4000) == [("board.py:40", 2_000_000, 1.0), ("log.py:3", 640_000, 2.0)], growth(a, b, 4000)
assert growth(b, a, 4000) == [], "less is not growth"
assert growth({}, {"x:1": (10, 9)}, 10) == [("x:1", 10, 0.9)], "0.9 is enough"
assert growth({}, {"x:1": (10, 8)}, 10) == []
assert growth({}, {"b": (5, 3), "a": (5, 3)}, 3) == [("a", 5, 1.0), ("b", 5, 1.0)]
for n in (0, -1):
    try: growth(a, b, n)
    except ValueError: pass
    else: raise AssertionError(n)`, `def growth(before, after, requests):
    if requests < 1:
        raise ValueError("at least one request")
    found = []
    for line, (size, count) in after.items():
        old_size, old_count = before.get(line, (0, 0))
        each = (count - old_count) / requests
        if each >= 0.9:
            found.append((line, size - old_size, round(each, 2)))
    return sorted(found, key=lambda x: (-x[1], x[0]))`],
  ["c", "Who is garbage?", "Write `garbage(refs, roots)`, the idea of the garbage collector. `refs` is a dict from an object (name) to the list of objects it points at. `roots` are the names that the program itself still holds. Return a pair of sorted lists `(by_count, cycles)`: `by_count` contains the unreachable objects that disappear by reference counting alone (count zero, then those whose count falls to zero through that, and so on). `cycles` contains the unreachable ones that only the collector finds. An object may point at the same one several times.", `def garbage(refs, roots):
    return sorted(set(refs) - set(roots)), []`, `G = {"main": ["plan"], "plan": ["a", "b"], "a": [], "b": ["a"]}
assert garbage(G, ["main"]) == ([], [])
assert garbage({**G, "x": ["y"], "y": ["a"]}, ["main"]) == (["x", "y"], []), "x has no holder, then y"
C = {"main": [], "line": ["stop"], "stop": ["line"]}
assert garbage(C, ["main"]) == ([], ["line", "stop"])
assert garbage(C, ["main", "stop"]) == ([], []), "a root keeps both"
D = {"line": ["stop", "big"], "stop": ["line"], "big": [], "top": ["line"]}
assert garbage(D, []) == (["top"], ["big", "line", "stop"]), "big hangs on the cycle"
assert garbage({"self": ["self"]}, []) == ([], ["self"])
assert garbage({"p": ["q", "q"], "q": []}, []) == (["p", "q"], []), "two references to the same one"
assert garbage({}, []) == ([], [])
R = {"a": ["b"], "b": []}
garbage(R, []); assert R == {"a": ["b"], "b": []}, "do not change refs"`, `def garbage(refs, roots):
    reachable, todo = set(), list(roots)
    while todo:
        name = todo.pop()
        if name not in reachable:
            reachable.add(name)
            todo.extend(refs[name])
    counts = dict.fromkeys(refs, 0)
    for targets in refs.values():
        for t in targets:
            counts[t] += 1
    for name in roots:
        counts[name] += 1
    gone, todo = set(), [n for n, c in counts.items() if c == 0]
    while todo:
        name = todo.pop()
        gone.add(name)
        for t in refs[name]:
            counts[t] -= 1
            if counts[t] == 0:
                todo.append(t)
    return sorted(gone), sorted(set(refs) - reachable - gone)`],
  ["c", "A cache that does not leak", "Write a class `Cache(limit)` with `get(key, make)`: if `key` is there, return its value; otherwise call `make()`, store the result and return it. It contains at most `limit` entries; if there are more, the one that has not been used for the longest time goes (a `get` counts as use). If `make()` raises, nothing is stored and nothing is thrown out. `len(cache)` gives the number, `cache.hits` the number of hits. A stored `None` is a hit as well. `limit` below 1 raises `ValueError`.", `class Cache:
    def __init__(self, limit): self.data, self.hits = {}, 0
    def __len__(self): return len(self.data)
    def get(self, key, make):
        if self.data.get(key) is None: self.data[key] = make()
        return self.data[key]`, `import gc, weakref
made = []
def maker(x):
    def make(): made.append(x); return x
    return make
c = Cache(2)
assert [c.get(k, maker(k)) for k in "abab"] == list("abab")
assert made == ["a", "b"] and c.hits == 2 and len(c) == 2
c.get("a", maker("a")); c.get("c", maker("c"))
assert len(c) == 2
made.clear(); c.get("a", maker("a")); assert made == [], "a was used last, so b had to go"
c.get("b", maker("b")); assert made == ["b"]
n = Cache(1); n.get("x", lambda: None); n.get("x", lambda: 1 / 0)
assert n.hits == 1, "None is a value like any other"
try: n.get("y", lambda: 1 / 0)
except ZeroDivisionError: pass
else: raise AssertionError("the error has to come out")
assert len(n) == 1 and n.get("x", lambda: "new") is None, "a failed make throws nothing out"
class Page: pass
p = Cache(1); w = weakref.ref(p.get(1, Page)); p.get(2, Page); gc.collect()
assert w() is None, "what has been thrown out must really be free"
try: Cache(0)
except ValueError: pass
else: raise AssertionError("limit 0")`, `class Cache:
    def __init__(self, limit):
        if limit < 1:
            raise ValueError("limit must be at least 1")
        self.limit, self.data, self.hits = limit, {}, 0

    def __len__(self):
        return len(self.data)

    def get(self, key, make):
        if key in self.data:
            self.hits += 1
            value = self.data.pop(key)          # take out and put at the end
        else:
            value = make()
            if len(self.data) >= self.limit:
                del self.data[next(iter(self.data))]
        self.data[key] = value
        return value`],
],
/* == end memory-profiling == */
/* == production-debugging == */
'production-debugging': [
  ["m", "A service hangs. What do you do before the restart?", ["Save the stacks of all threads","Delete the log","Update all packages","Raise the memory limit"], 0, "With the restart the evidence is gone."],
  ["m", "The process hangs at 100 per cent of one core. What is likely?", ["It waits for the database","It calculates: an endless loop, a wild regular expression or far more data","A deadlock","It is already dead"], 1, "A deadlock needs no processor time."],
  ["m", "Why do you make two dumps some seconds apart?", ["The first one is always wrong","One is for the archive","The same stacks mean standing still, different ones mean progress","py-spy demands it"], 2, "One photograph does not show movement."],
  ["m", "What does `PYTHONFAULTHANDLER=1` do?", ["It prevents segmentation faults","It restarts the process","It writes a core dump","It prints the Python stacks when the process crashes in C"], 3, "It costs nothing during the run, so switch it on everywhere."],
  ["m", "How do you print the stacks of a running service with `kill -USR1`?", ["By calling faulthandler.register(signal.SIGUSR1) at the start","It works by itself","By calling sys.settrace","With logging.basicConfig"], 0, "Without a handler SIGUSR1 would end the process."],
  ["m", "What does `faulthandler.dump_traceback_later(60)` do?", ["It ends the program after 60 seconds","It prints the stacks if it is not cancelled within 60 seconds","It prints the last 60 lines","It waits for 60 seconds"], 1, "An alarm clock for jobs. With exit=True it also ends the process."],
  ["m", "The innermost line of a stack is `recv` in socket.py. What is the thread waiting for?", ["A lock","An empty queue","The other side of a network connection","The garbage collector"], 2, "Then look at the first line of your own code: it says why."],
  ["m", "Many threads stand in `acquire`, one stands somewhere else. What do you look at?", ["The oldest thread in acquire","The number of threads","The version of Python","The one that is somewhere else: it probably holds the lock"], 3, "What it is waiting for is the real cause."],
  ["m", "How do you avoid a deadlock with two locks?", ["All threads take them in the same order","With more threads","With a longer time slice","With time.sleep between them"], 0, "For example sorted by name."],
  ["m", "What does `python -m pdb -p 4711` do since Python 3.14?", ["It starts port 4711","It attaches the debugger to the running process 4711","It opens a core dump","It repeats the last 4,711 steps"], 1, "The process halts while you are at the prompt."],
  ["m", "When does `pdb -p` not help?", ["When the process has many modules","When it was started without debug symbols","When the main thread is stuck in C code or a lock, so that no safe moment comes","When it uses dataclasses"], 2, "Then a tool that only reads memory is better, such as py-spy."],
  ["m", "Why does the stack of an asyncio server show only `select`?", ["The tasks have ended","select is the name of the handler","py-spy does not know asyncio at all","Waiting tasks are objects in memory and not on the stack"], 3, "`python -m asyncio pstree PID` shows them since 3.14."],
  ["m", "Exit code 137 of a container: what do you check first?", ["Whether it was killed for too much memory","Whether a unit test failed","Whether the port was in use","Whether the licence has expired"], 0, "137 = 128 + 9, SIGKILL."],
  ["m", "Exit code 139 means …", ["a normal stop","a segmentation fault, a crash in C code","an exception in Python","a missing file"], 1, "139 = 128 + 11, SIGSEGV."],
  ["m", "What does `subprocess.run(…).returncode == -15` mean on Linux?", ["15 errors","The program returned 15","The process was ended by signal 15, SIGTERM","15 seconds were exceeded"], 2, "Python shows signals as negative numbers, the shell as 143."],
  ["m", "Why must a core dump be protected?", ["It contains the whole memory, with passwords and customers' data","It can be executed","It changes when it is read","It is protected by copyright"], 0, "The same goes for `py-spy dump --locals`."],
  ["m", "What is wrong with `requests.get(url)` in a service?", ["It has to be post","The result is not checked for None","It is only allowed in the main thread","There is no timeout: if the answer never comes, it waits for ever"], 3, "`timeout=(3, 10)`: connecting and reading."],
  ["m", "What makes a good health check?", ["It always answers “ok”","It checks whether the service really gets work done, and has a timeout itself","It restarts the database","It runs once a day"], 1, "Otherwise a hanging service looks healthy."],
  ["m", "A coroutine calls `requests.get`. What happens to the other tasks?", ["They go on running","They are cancelled","They all stand still until the answer is there","They get their own thread"], 2, "Use an async client or `asyncio.to_thread`."],
  ["m", "You have ten hanging instances and angry users. What is a good compromise?", ["Take one out of the traffic and keep it for the examination, restart the others","Restart all of them at once without a dump","Leave all of them for the examination","Wait until they recover"], 0, "Dump, help the users, and keep one piece of evidence."],
  ["o", `code = 137
signal = code - 128 if code > 128 else None
print(signal, 143 - 128, 139 - 128)`, ["137 15 11","9 15 11","9 11 15","None 15 11"], 1, "SIGKILL, SIGTERM and SIGSEGV."],
  ["o", `import subprocess, sys
def run(c): return subprocess.run([sys.executable, "-c", c], capture_output=True).returncode
print(run("pass"), run("1 / 0"), run("raise SystemExit(4)"))`, ["0 1 4","0 0 4","None 1 4","0 1 1"], 0, "An exception that nobody catches gives 1.", {"local":"it starts processes of its own"}],
  ["o", `import threading
lock = threading.Lock()
a = lock.acquire()
b = lock.acquire(timeout=0.05)
lock.release()
c = lock.acquire(blocking=False)
print(a, b, c)`, ["True True True","True False False","True False True","The program hangs"], 2, "With a timeout acquire returns False instead of waiting for ever."],
  ["o", `import threading
r = threading.RLock()
def inner():
    with r: return "inside"
with r: print(inner())`, ["The program hangs","RuntimeError","None","inside"], 3, "An RLock may be taken again by the same thread. With an ordinary Lock it would hang."],
  ["o", `import sys
def where():
    f, names = sys._getframe(1), []
    while f and f.f_code.co_name != "<module>":
        names.append(f.f_code.co_name); f = f.f_back
    return names
def recv(): return where()
def coordinates(): return recv()
def save_route(): return coordinates()
print(save_route())`, ["['recv', 'coordinates', 'save_route']","['save_route', 'coordinates', 'recv']","['where', 'recv', 'coordinates', 'save_route']","['recv']"], 0, "The innermost first, as py-spy and faulthandler print it."],
  ["o", `import asyncio
async def job(): await asyncio.Event().wait()
async def main():
    ts = [asyncio.create_task(job(), name=n) for n in "ab"]
    await asyncio.sleep(0)
    names = sorted(t.get_name() for t in asyncio.all_tasks() if not t.get_name().startswith("Task-"))
    for t in ts: t.cancel()
    return names
print(asyncio.run(main()))`, ["[]","['a', 'b']","['a']","['Task-1', 'a', 'b']"], 1, "all_tasks gives everything that has not ended. Tasks without a name of their own are called Task-1, Task-2 …, and those are left out here."],
  ["o", `import threading
from collections import Counter
places = ["acquire"] * 11 + ["recv"]
c = Counter(places)
print(c.most_common(1)[0], min(c, key=c.get))`, ["('recv', 1) acquire","('acquire', 12) recv","('acquire', 11) recv","('acquire', 11) acquire"], 2, "In a dump the interesting thread is often the one that stands somewhere else."],
  ["o", `import queue
q = queue.Queue()
try: q.get(timeout=0.05)
except queue.Empty: print("empty", q.qsize())`, ["None 0","The program hangs","empty 1","empty 0"], 3, "With a timeout get raises Empty. Without one it would wait for ever."],
  ["o", `import traceback
def f(): raise ValueError("line 7")
try: f()
except ValueError as e:
    tb = traceback.extract_tb(e.__traceback__)
    print(tb[-1].name, len(tb))`, ["f 2","<module> 2","f 1","ValueError 2"], 0, "The last entry of a traceback is the innermost: “most recent call last”."],
  ["o", `import asyncio
async def slow(): await asyncio.sleep(10)
async def main():
    try:
        async with asyncio.timeout(0.05): await slow()
    except TimeoutError: return "gave up"
print(asyncio.run(main()))`, ["None","gave up","It waits for 10 seconds","CancelledError"], 1, "asyncio.timeout cancels the inside and raises TimeoutError outside."],
  ["o", `held = {"T1": "stop", "T2": "line"}
wants = {"T1": "line", "T2": "stop"}
owner = {lock: t for t, lock in held.items()}
t, seen = "T1", []
while t not in seen:
    seen.append(t); t = owner[wants[t]]
print(seen, t)`, ["['T1'] T2","['T2', 'T1'] T2","['T1', 'T2'] T1","It never ends"], 2, "T1 waits for T2 and T2 for T1: the chain comes back to its beginning."],
  ["o", `import subprocess, sys
c = "import faulthandler\\ndef geo(): faulthandler._sigsegv()\\ngeo()"
def err(*o): return subprocess.run([sys.executable, *o, "-c", c], capture_output=True, text=True).stderr
print("in geo" in err(), "in geo" in err("-X", "faulthandler"))`, ["True True","False False","True False","False True"], 3, "Without faulthandler the crash says nothing about the Python code.", {"local":"it starts processes of its own"}],
  ["t", "A Python service no longer answers. How do you go about it?", "I first look from outside: does the process use processor time or not, how much memory, are database and network well? Before a restart I save the stacks of all threads with py-spy dump, twice, some seconds apart. The innermost line says what each thread is waiting for, the first line of our code why. I take one instance out of the load balancer and keep it, and restart the others so that users can work again. After that I look for the cause, add timeouts, and search for the same mistake elsewhere."],
  ["t", "What is a deadlock, and how do you find and avoid it?", "Two or more threads hold something and wait for what the other holds, so none of them ever gets on. In a dump I see several threads in acquire, and in their stacks which locks they have already taken. I avoid it with a fixed order for all locks, by holding them briefly and never while waiting for the network, and by timeouts on acquire. Where possible I need no shared locks at all, but queues. Transactions in a database can deadlock in the same way; it then ends one of them with an error."],
  ["t", "What does faulthandler offer, and why should it be on in every service?", "It prints the Python stacks of all threads if the process crashes through a signal such as SIGSEGV or SIGABRT. Without it the log contains nothing about the Python code. It can also be bound to a signal such as SIGUSR1, so that a running process prints its stacks on request, and it has an alarm clock for jobs that take too long. It costs practically nothing and needs no package. I switch it on by the environment variable PYTHONFAULTHANDLER, so that no code has to be changed."],
  ["t", "How do you debug an asyncio application that hangs?", "I distinguish two cases. If the loop is blocked, a dump with py-spy shows the synchronous call or the calculation in which it is stuck; the remedy is an async library or asyncio.to_thread. If the loop is at rest and tasks wait, the stack only shows select. Then I use `python -m asyncio ps` or `pstree` since 3.14, or all_tasks and print_stack in the program, to see what the tasks await, for example a connection from an exhausted pool. In tests debug mode reports slow callbacks. I also give waits a timeout."],
  ["t", "What do the exit codes 1, 137, 139 and 143 tell you?", "1 is an exception that nobody caught, with a traceback in the log. Codes above 128 mean a signal, and the number minus 128 is its number. 137 is SIGKILL, in containers mostly because the memory limit was exceeded, so I look at OOMKilled in the description of the pod and at the memory curve. 139 is SIGSEGV, a crash in C code, where faulthandler and the versions of extensions help. 143 is SIGTERM, an ordered stop, for instance by a deployment."],
  ["t", "What can you do with `python -m pdb -p` and sys.remote_exec, and what are the limits?", "Since Python 3.14 I can attach the debugger to a running process that was not prepared for it, and look at variables and stacks. remote_exec runs a script in the other process, for example to print statistics. It happens at the next safe point in the main thread. If this is stuck in C code or a lock, nothing happens, and I use py-spy. While the prompt is open, the process stands still, so I first take it out of the traffic. Rights like those of a debugger are required, and it can be switched off by an environment variable."],
  ["t", "How do you prepare a service so that incidents become short?", "Every outside call gets a timeout, also locks and subprocesses. faulthandler is on, and stacks can be requested by a signal. Logs are structured, unbuffered and have a request id. Metrics show latency, errors, queue length and the age of the oldest job, with alarms. The health check tests real work. A supervisor replaces workers without a sign of life after saving their stacks. A runbook contains the commands and the order. And we practise it, including whether py-spy may attach in the container."],
  ["t", "What is a core dump, and when do you need it?", "It is a copy of the memory of a process at the moment of its crash. I need it if native code crashes and the Python line from faulthandler is not enough. With gdb and its Python extension I can look at the C stacks, the Python stacks and variables afterwards. It must be allowed first, by ulimit or the settings of the system or container. The file is large and contains secrets, so it belongs on protected storage and is deleted after use. Often an update of the extension in question is the quicker way."],
  ["t", "Why is a missing timeout so dangerous?", "If the other side disappears without closing the connection, for example because of a restarted firewall, no answer and no error ever arrives. The thread waits for ever. One after the other all workers of a pool get stuck in this way, until the service no longer answers, though the processor is idle. If the thread also holds a lock or a database connection, it stops others too. So each call gets a time to connect and one to read, the whole request a limit, and repeats have a limited number with growing pauses."],
  ["t", "What belongs into the examination after an incident?", "A short record: what the users noticed, from when to when, what was done, and the cause that was found, with the dump or profile as proof. I ask why it was possible, why it was not noticed earlier and why it took as long as it did. From this follow a few concrete tasks with a person responsible: the repair, a test, an alarm, a search for the same mistake elsewhere. It is not about guilt. If people are blamed, they hide information next time, and everybody learns less."],
  ["c", "Read the dump", "Write `suspects(dump, mine)`. `dump` is a dict from thread name to a list of texts `\"file:function\"`, the innermost first. `mine` is a set of files of your own. For each thread determine the pair `(function of the innermost line, first line whose file is in mine)`, with None as the second if there is none. Return a list `(pair, thread names sorted)`, the *rarest* pair first, with equal numbers in the order of the first thread name. Threads with an empty stack are left out.", `def suspects(dump, mine):
    return [((stack[0], None), [name]) for name, stack in dump.items()]`, `A = ["threading.py:acquire", "planner.py:save_route", "main.py:run"]
B = ["socket.py:recv", "requests.py:get", "geo.py:coordinates", "planner.py:save_route"]
D = {"w3": A, "w1": A, "w2": B, "pool": ["queue.py:get", "thread.py:_worker"], "new": []}
mine = {"planner.py", "geo.py", "main.py"}
got = suspects(D, mine)
assert got == [(("get", None), ["pool"]), (("recv", "geo.py:coordinates"), ["w2"]),
               (("acquire", "planner.py:save_route"), ["w1", "w3"])], got
assert suspects({}, mine) == []
assert suspects({"x": ["geo.py:loop"]}, mine) == [(("loop", "geo.py:loop"), ["x"])], "the innermost may be your own"
E = {"b": ["C:/lib/ssl.py:read", "geo.py:a"], "a": ["C:/lib/ssl.py:read", "geo.py:b"]}
assert suspects(E, mine) == [(("read", "geo.py:b"), ["a"]), (("read", "geo.py:a"), ["b"])], "a path may contain a colon"`, `def suspects(dump, mine):
    groups = {}
    for name, stack in dump.items():
        if not stack:
            continue
        waits = stack[0].rsplit(":", 1)[1]
        own = next((line for line in stack if line.rsplit(":", 1)[0] in mine), None)
        groups.setdefault((waits, own), []).append(name)
    found = [(pair, sorted(names)) for pair, names in groups.items()]
    return sorted(found, key=lambda g: (len(g[1]), g[1][0]))`],
  ["c", "Find the deadlock", "Write `deadlock(held, wants)`. `held` is a dict from thread to a set of the locks it holds (a lock belongs to at most one thread), `wants` a dict from thread to the one lock it is waiting for. Return the threads that block each other in a circle as a list, in the order of waiting, beginning with the alphabetically smallest, or `[]` if there is no circle. Threads that only wait for the circle do not belong to it. A thread that waits for a lock of its own is a circle alone. If there are several circles, return the one with the smallest first name.", `def deadlock(held, wants):
    return sorted(wants)`, `assert deadlock({"T1": {"stop"}, "T2": {"line"}}, {"T1": "line", "T2": "stop"}) == ["T1", "T2"]
assert deadlock({"T1": {"stop"}}, {"T2": "stop", "T3": "stop"}) == [], "T1 is still working"
assert deadlock({"b": {"x"}, "c": {"y"}, "a": {"z"}}, {"a": "x", "b": "y", "c": "z"}) == ["a", "b", "c"]
assert deadlock({"b": {"x"}, "c": {"y"}, "a": {"z"}}, {"a": "y", "c": "x", "b": "z"}) == ["a", "c", "b"], "the order of waiting"
assert deadlock({"m": {"1"}, "n": {"2"}}, {"a": "1", "m": "2", "n": "1"}) == ["m", "n"], "a only waits for the circle"
assert deadlock({"T": {"plan"}}, {"T": "plan"}) == ["T"], "a lock of its own"
two = deadlock({"p": {"1"}, "q": {"2"}, "c": {"3"}, "d": {"4"}}, {"p": "2", "q": "1", "c": "4", "d": "3"})
assert two == ["c", "d"]
assert deadlock({}, {"a": "free"}) == [] and deadlock({}, {}) == []`, `def deadlock(held, wants):
    owner = {lock: t for t, locks in held.items() for lock in locks}
    for start in sorted(wants):
        chain, t = [], start
        while t in wants and t not in chain:
            chain.append(t)
            t = owner.get(wants[t])
        if t == start and chain:
            return chain
    return []`],
  ["c", "An alarm clock for jobs", "Write a class `Watch(limit, clock)`. `start(name)` begins a job, `beat(name)` reports a sign of life, `stop(name)` ends it. `overdue()` returns the names of the running jobs whose last sign of life (or start) is **more** than `limit` ago, the longest overdue first, with equal ones by name. Each job is reported only once by `overdue()`, until it gives another sign of life. `beat` and `stop` of an unknown job raise `KeyError`; `start` of a running one raises `ValueError`.", `class Watch:
    def __init__(self, limit, clock): self.limit, self.clock, self.seen = limit, clock, {}
    def start(self, name): self.seen[name] = self.clock()
    def beat(self, name): self.seen[name] = self.clock()
    def stop(self, name): self.seen.pop(name)
    def overdue(self): return [n for n, t in self.seen.items() if self.clock() - t > self.limit]`, `class Clock:
    now = 100
    def __call__(self): return self.now
c = Clock(); w = Watch(30, c)
w.start("plan"); c.now += 10; w.start("mail"); w.start("board")
c.now += 20; assert w.overdue() == [], "exactly 30 is not yet more"
c.now += 1; assert w.overdue() == ["plan"]
assert w.overdue() == [], "report only once"
c.now += 20; assert w.overdue() == ["board", "mail"], "equal ones by name"
w.beat("plan"); c.now += 31; assert w.overdue() == ["plan"], "after a sign of life it counts anew"
w.stop("plan"); w.stop("mail"); w.stop("board"); c.now += 99; assert w.overdue() == []
w.start("plan"); c.now += 5; w.start("x"); c.now += 40
assert w.overdue() == ["plan", "x"], "the longest overdue first"
for bad in (lambda: w.beat("?"), lambda: w.stop("?")):
    try: bad()
    except KeyError: pass
    else: raise AssertionError("unknown job")
try: w.start("x")
except ValueError: pass
else: raise AssertionError("already running")
w.stop("plan"); w.start("plan"); c.now += 31; assert w.overdue() == ["plan"], "started anew"`, `class Watch:
    def __init__(self, limit, clock):
        self.limit, self.clock = limit, clock
        self.seen, self.told = {}, set()

    def start(self, name):
        if name in self.seen:
            raise ValueError(f"{name} is already running")
        self.seen[name] = self.clock()

    def beat(self, name):
        self.seen[name]                       # KeyError for an unknown job
        self.seen[name] = self.clock()
        self.told.discard(name)

    def stop(self, name):
        del self.seen[name]
        self.told.discard(name)

    def overdue(self):
        now = self.clock()
        late = [n for n, t in self.seen.items() if now - t > self.limit and n not in self.told]
        self.told.update(late)
        return sorted(late, key=lambda n: (self.seen[n], n))`],
],
/* == end production-debugging == */
};
