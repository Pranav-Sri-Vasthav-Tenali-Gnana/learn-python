export default {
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
print(wall > 0.25, cpu > 0.25)`, ["True True","True False","False False","False True"], 1, "Sleeping is no calculating."],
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
print("CPU profile sees it:", cpu > 0.15, "| wall profile sees it:", wall > 0.15)`, ["CPU profile sees it: True | wall profile sees it: True","CPU profile sees it: True | wall profile sees it: False","CPU profile sees it: False | wall profile sees it: False","CPU profile sees it: False | wall profile sees it: True"], 3, "While waiting no processor time is used."],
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
};
