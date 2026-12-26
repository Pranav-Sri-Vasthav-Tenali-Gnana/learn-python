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
};
