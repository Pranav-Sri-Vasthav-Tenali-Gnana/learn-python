import { lesson } from '../mk.js';

export default {
/* == benchmarking == */
'benchmarking': lesson({
  min: 34,
  learn: ["Measure a small piece of code with timeit without the usual mistakes","Choose the right clock","Explain why the same code takes a different time at each run","Compare two versions so that chance does not decide","Measure how the time grows, not only how long it takes","Judge whether a faster function makes the program faster"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","The code","code","two versions"],["clock","The clock","clock","perf_counter"],["noise","The noise","chart","everything else on the computer"],["say","The verdict","scale","faster, slower or unknown"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Is it faster now?", h: "Twenty per cent faster, says who?", 
      p: ["The tram company has a page that shows the next trams at a stop. A colleague has rewritten the function `next_trams` and writes: “20 per cent faster!” They measured once before and once after, with `time.time()`, on a laptop with a video call running. You try it, and the new version is 5 per cent slower. You try again, and now it is 11 per cent faster. Who is right?",
          "Nobody knows yet, for the measurement was not good enough to see such a difference. A computer does a hundred things at once, and a time is never a fixed number but a **distribution**. Honest benchmarking means: measure the right thing, repeat it often enough, know the noise, and only then say “faster”. This lesson deals with small pieces of code. Where the time of a whole program goes is shown by the profilers in the next lesson."],
      c: ["key","One measurement is an anecdote. A time is a distribution, and you compare distributions."], on: ["say"], o: {"mem":{"l":"Is it faster now?","c":["old 100 ms, new 80 ms, each measured once","repeated twice","5 % slower, then 11 % faster"],"hl":[2]}},
      f: [["say","mem","good","repeated twice"]], note: "python -m timeit -s \"from trams import next_trams, plan\" \"next_trams(plan, 'Harbour')\"", m: ["old 100 ms, new 80 ms, each measured once","repeated twice","5 % slower, then 11 % faster"] },
    { tag: "CONCEPT", n: "timeit", h: "How do you measure something that takes a microsecond?", 
      p: ["A single call of a quick function takes less time than reading the clock. So the module **timeit** calls it many times in a loop and divides. `python -m timeit -s \"setup\" \"statement\"` first finds out how many loops are needed to reach 0.2 seconds. Then it repeats this whole measurement five times and prints the best: `100000 loops, best of 5: 2.39 usec per loop`. The setup in `-s` runs before and is not counted.",
          "In code you write `timeit.repeat(lambda: f(data), number=1000, repeat=5)` and get a list with five total times, which you divide by 1000 yourself. While measuring, timeit switches the **garbage collector** off, so that it does not strike by chance. If creating many objects belongs to your function, switch it on in the setup with `gc.enable()`. In Python 3.15 you can set the target time with `--target-time`, for quieter results."],
      c: ["key","Many loops, several repeats, setup apart. `python -m timeit` finds the number of loops by itself."], on: ["code"], o: {"mem":{"l":"timeit","c":["a call of 2 µs","100,000 loops, five times","best of 5: 2.39 usec per loop"],"hl":[2]}},
      f: [["code","mem","good","100,000 loops, five times"]], note: "min(timeit.repeat(\"f(data)\", globals=globals(), number=1000)) / 1000", m: ["a call of 2 µs","100,000 loops, five times","best of 5: 2.39 usec per loop"] },
    { tag: "THEORY", n: "The clocks", h: "Which clock is the right one?", 
      p: ["`time.time()` is the time of day. It may jump, because the computer compares itself with a server on the internet, and then a function has taken minus three milliseconds. For durations take **`time.perf_counter()`**: it only runs forward and has the finest steps the system offers, mostly below a microsecond. Its value has no meaning of its own, only the difference counts. `perf_counter_ns()` returns whole nanoseconds, without rounding.",
          "`time.process_time()` counts only the time in which your process really **calculated**, over all its threads. While it sleeps or waits for the network, this clock stands still. The comparison of the two tells a lot: one second by perf_counter but 0.05 by process_time means that the code is waiting, and a quicker algorithm would not help. On Windows its steps are rough, 15.6 milliseconds, so measure long enough with it."],
      c: ["key","perf_counter for durations, process_time for pure calculation. Never time.time()."], on: ["clock"], o: {"mem":{"l":"The clocks","c":["sleep(1), then a short calculation","perf_counter, process_time","1.05 s and 0.05 s: it waits"],"hl":[2]}},
      f: [["clock","mem","good","perf_counter, process_time"]], note: "start = time.perf_counter(); f(); print(time.perf_counter() - start)", m: ["sleep(1), then a short calculation","perf_counter, process_time","1.05 s and 0.05 s: it waits"] },
    { tag: "PROBLEM", n: "Noise", h: "Why does the same code take a different time?", 
      p: ["The code is the same, the numbers are the same, but the times are 81, 80, 95, 80, 140 milliseconds. Between them something else ran: the virus scanner, a browser tab, the operating system. The processor changes its clock speed with its temperature, and a laptop on battery is slower. Data may lie in the cache or not. All these disturbances have one thing in common: they make it **slower**, never quicker than the machine can.",
          "So for small pieces of pure calculation the **minimum** is a good value: the run with the least disturbance. The mean is pulled up by a single hiccup. For things that vary by nature, such as network calls, the minimum lies, since users do not get the best case; there take the median and high percentiles. In any case look at the spread. If the runs differ by 10 per cent, you cannot prove a gain of 5 per cent with them."],
      c: ["warn","Noise only adds time. Minimum for pure calculation, median and percentiles for everything else, and always look at the spread."], bad: ["noise"], o: {"mem":{"l":"Noise","c":["81, 80, 95, 80, 140 ms","mean, median, minimum","95.2, 81, 80"],"hl":[2]}},
      f: [["noise","mem","bad","mean, median, minimum"]], note: "statistics.median(times), min(times), max(times) - min(times)", m: ["81, 80, 95, 80, 140 ms","mean, median, minimum","95.2, 81, 80"] },
    { tag: "PROBLEM", n: "The wrong thing", h: "What do many benchmarks really measure?", 
      p: ["A benchmark always gives a number, even if it measures nonsense. `timeit(\"24 * 60 * 60\")` measures nothing: the compiler has already calculated 86400. `data.sort()` in the loop sorts once, and all further rounds receive a sorted list, the easiest case. An iterator is empty after the first round. A function with `@cache` is called once and then only looked up. And if the test data are created inside, you measure `random`.",
          "So first check that both versions deliver the **same result**, and then look at what the loop contains. Create fresh data for each round if the function changes them: `sorted(data)` or `data.copy()`, whose time you know. Use data like the real ones: the real length, real texts, as many hits and misses as in life. With ten stops everything is quick. The company has 1,200 stops and 90,000 departures a day."],
      c: ["warn","Folded constants, sorted lists, empty iterators, filled caches: check what the second round still does."], bad: ["code"], o: {"mem":{"l":"The wrong thing","c":["data.sort() a thousand times","sorted after the first round","you measure sorting a sorted list"],"hl":[2]}},
      f: [["code","mem","bad","sorted after the first round"]], note: "timeit.repeat(\"d = data.copy(); d.sort()\", globals=globals())", m: ["data.sort() a thousand times","sorted after the first round","you measure sorting a sorted list"] },
    { tag: "CONCEPT", n: "Warming up", h: "Why is the first run always slower?", 
      p: ["The first call imports modules, opens files, fills caches and creates objects that are later reused. The interpreter itself warms up as well: since Python 3.11 it replaces general instructions by **specialised** ones after a few rounds, when `a + b` has always added two ints. With a JIT, whether that of PyPy, Numba or the experimental one of CPython, the difference is even larger, for machine code is created during the first rounds.",
          "What do you want to know? For a server that runs for days, the warm state counts: run some rounds without counting, then measure. For a command-line tool or a serverless function, each start is cold, and the **first** run is the only one there is. Then measure the whole process from outside, for example with `hyperfine \"python trams.py\"`. Do not mix the two, and write in the report which one you have measured."],
      c: ["key","Warm for servers, cold for tools. Decide first, then measure, and say which."], on: ["clock"], o: {"mem":{"l":"Warming up","c":["round 1: 9 ms, from round 3 on: 2 ms","throw the first rounds away","2 ms, the warm time"],"hl":[2]}},
      f: [["clock","mem","good","throw the first rounds away"]], note: "for _ in range(10): f(data)   # warm up, not counted", m: ["round 1: 9 ms, from round 3 on: 2 ms","throw the first rounds away","2 ms, the warm time"] },
    { tag: "CONCEPT", n: "pyperf", h: "What does a tool for serious measurements do?", 
      p: ["timeit runs in one process. But some of the noise is fixed **per process**: where in memory the objects lie, and with which random seed texts are hashed. So a process can be 3 per cent slower from start to end, and all five repeats agree about the wrong number. The package **pyperf** starts 20 processes one after the other, lets each warm up, takes three values from each, and calculates mean and spread over all.",
          "`python -m pyperf timeit -s … …` works like timeit. In a file you write `pyperf.Runner().bench_func(\"next\", next_trams, plan, \"Harbour\")` and save with `-o old.json`. If the runs are too different, pyperf warns that the result may be unstable. `pyperf system tune` makes Linux quieter, with a fixed clock speed. The core developers of Python use it to compare versions, in the collection `pyperformance`."],
      c: ["key","pyperf measures in many processes, with warm-up, and warns if the result is unstable."], on: ["noise"], o: {"mem":{"l":"pyperf","c":["one process: 80 ms ± 1","20 processes","82 ms ± 3, the honest spread"],"hl":[2]}},
      f: [["noise","mem","good","20 processes"]], note: "python -m pyperf timeit -s \"from trams import *\" \"next_trams(plan, 'Harbour')\" -o old.json", m: ["one process: 80 ms ± 1","20 processes","82 ms ± 3, the honest spread"] },
    { tag: "THEORY", n: "Two versions", h: "When may you say “faster”?", 
      p: ["You have 20 times of the old and 20 of the new version. The means differ by 3 per cent. Is that the code or chance? Think the other way round: **if both were equally quick**, how often would shuffling the 40 numbers give a difference as large as this one? If it happens in 30 of 100 cases, you have shown nothing. If it happens in 1 of 1,000, chance is a bad explanation. This is a permutation test, and ten lines of Python are enough.",
          "`pyperf compare_to old.json new.json` does it for you and otherwise writes “not significant”. Two more things: measure **alternately**, old, new, old, new, or else the laptop is warm and slow when the second version has its turn. And significant does not mean important. A proven gain of 0.5 per cent is not worth code that is harder to read. Decide beforehand from which size a gain would be worth it."],
      c: ["key","Would chance produce this difference too? Measure alternately, test, and then ask whether it matters."], on: ["say"], o: {"mem":{"l":"Two versions","c":["means differ by 3 %","shuffled 1,000 times, 300 differ as much","not proven"],"hl":[2]}},
      f: [["say","mem","good","shuffled 1,000 times, 300 differ as much"]], note: "python -m pyperf compare_to old.json new.json", m: ["means differ by 3 %","shuffled 1,000 times, 300 differ as much","not proven"] },
    { tag: "CONCEPT", n: "How it grows", h: "What does one number not show?", 
      p: ["For 100 departures the old version takes 5 µs and the new one 9 µs. With 90,000 it takes 4,500 µs, and the new one 12. Whoever measured only the small case would have thrown away the better version. So measure at **several sizes** and look at how the time grows. If you double the length and the time doubles, it is linear. If it becomes four times as much, it is quadratic, and with ten times the data you wait a hundred times as long.",
          "This doubling test is also **resistant to noise**: whether the factor is 2 or 4 can be seen on any laptop, even during a video call. It is even better to count instead of measuring: how many comparisons, database queries, allocated objects? These numbers are the same at each run. You can write them into an ordinary test: `next_trams` may ask the database only once, regardless of how many stops there are."],
      c: ["key","Double the input and look at the factor: 2 is linear, 4 is quadratic. Counting has no noise."], on: ["code"], o: {"mem":{"l":"How it grows","c":["n = 10,000 → 20,000","time × 1, × 2, × 4","constant (or log), linear, quadratic"],"hl":[2]}},
      f: [["code","mem","good","time × 1, × 2, × 4"]], note: "assert calls(n=200) <= calls(n=100) + 1", m: ["n = 10,000 → 20,000","time × 1, × 2, × 4","constant (or log), linear, quadratic"] },
    { tag: "PROBLEM", n: "The whole", h: "Does the page become faster too?", 
      p: ["The function is now ten times faster, but the page still takes 200 milliseconds. How? The function took 10 of the 200. Now it takes 1, and the page 191. This is **Amdahl’s law**: if a part has the share p of the time and becomes s times faster, the whole becomes 1 / ((1 − p) + p / s) times faster. With a share of 5 per cent the most that you can gain is 5 per cent, even with an infinitely fast function.",
          "So before every benchmark comes the question of the share, and only a profiler answers it. A micro benchmark is right when you already know that this line is the hot one, or when you write a library that others call a million times. Otherwise you optimise what is easy to measure instead of what is slow. And in the end measure the whole again: the request, the job, the start of the program, under conditions like in reality."],
      c: ["warn","Ten times faster at 5 per cent of the time is 4.7 per cent for the whole. Find the share first."], bad: ["say"], o: {"mem":{"l":"The whole","c":["share 5 %, ten times faster","1 / (0.95 + 0.005)","the page is 1.047 times faster"],"hl":[2]}},
      f: [["say","mem","bad","1 / (0.95 + 0.005)"]], note: "whole = 1 / ((1 - p) + p / s)", m: ["share 5 %, ten times faster","1 / (0.95 + 0.005)","the page is 1.047 times faster"] },
    { tag: "CONCEPT", n: "Under load", h: "What do users feel?", 
      p: ["A server has no “time per request”, it has a distribution. If 99 requests take 20 ms and one takes 2 seconds, the mean is 40 ms, a number that nobody ever experienced. So one gives **percentiles**: p50 is the middle, p99 the value that 99 per cent stay below. And whoever opens a page with 50 calls meets the p99 almost every second time, because 0.99 to the power of 50 is only 0.6.",
          "When testing under load there is a famous trap, *coordinated omission*. A tool sends a request, waits for the answer and then sends the next. If the server hangs for ten seconds, the tool sends nothing in this time, and in the list stands **one** slow request instead of the thousand that real users would have sent. Tools with a fixed rate, such as k6 with arrival rate or wrk2, count from the planned time. Measure throughput and latency together, for just below the limit the queue grows."],
      c: ["key","p50, p95 and p99 instead of the mean. Send at a fixed rate, whatever the server does."], on: ["noise"], o: {"mem":{"l":"Under load","c":["99 × 20 ms and 1 × 2,000 ms","mean 39.8 ms","p50 = 20 ms, slowest 2,000 ms"],"hl":[2]}},
      f: [["noise","mem","good","mean 39.8 ms"]], note: "statistics.quantiles(times, n=100)[98]   # p99", m: ["99 × 20 ms and 1 × 2,000 ms","mean 39.8 ms","p50 = 20 ms, slowest 2,000 ms"] },
    { tag: "SOLUTION", n: "In the CI", h: "How do you notice that it got slower?", 
      p: ["Programs become slower in small steps: 2 per cent here, 3 there, and after a year the page takes twice as long. So a few benchmarks belong into the CI. But the computers there are shared, and their noise is often 10 to 20 per cent. A fixed limit in milliseconds fails at random, and after the third false alarm nobody looks any more. Better: measure the old and the new version **on the same machine in the same job**, and compare the ratio.",
          "Alarm only for clear changes, for example above 20 per cent, and draw the course over weeks. `pytest-benchmark` and `asv` store such courses. Another way is to count **instructions** instead of time, with Valgrind, as the service CodSpeed does: this is repeatable to a fraction of a per cent. And tests that count queries or calls are the cheapest guards of all, because they never fail by chance."],
      c: ["key","Old against new on the same machine, generous limits, and count wherever it is possible."], on: ["say"], o: {"mem":{"l":"In the CI","c":["limit 100 ms on a shared CI machine","sometimes 95, sometimes 130","false alarms; the ratio new / old is steadier"],"hl":[2]}},
      f: [["say","mem","good","sometimes 95, sometimes 130"]], note: "assert new_time < 1.2 * old_time   # both measured alternately in this job", m: ["limit 100 ms on a shared CI machine","sometimes 95, sometimes 130","false alarms; the ratio new / old is steadier"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["First the share: does this piece take a part worth talking about? Then check that both versions return the same. Use realistic data and several sizes. Measure with perf_counter or timeit, warm up if the program runs long, repeat, alternately, in several processes. For calculations look at the minimum, for everything else at median and percentiles. Say “faster” only if chance does not explain it, and in the end measure the whole program once more.",
          "With this the question about `next_trams` is settled. The two versions are equal within the noise: the 20 per cent were the video call. But the doubling test showed that both grow quadratically with the number of departures, because each of them searches the whole list for each tram. This was the real find. Where in the program such places lie, without testing each function, is what the profiler shows. It is the next lesson."],
      c: ["key","Share, same result, real data, repeat, compare, whole. A difference below the noise is no difference."], on: ["say"], o: {"mem":{"l":"The rules","c":["“20 per cent faster”","measured alternately, 20 processes","not significant, but both are quadratic"],"hl":[2]}},
      f: [["say","mem","good","measured alternately, 20 processes"]], note: "timeit → pyperf → compare_to → the whole program", m: ["“20 per cent faster”","measured alternately, 20 processes","not significant, but both are quadratic"],
      table: [["Question","Tool"],["Which of two lines is quicker?","python -m timeit"],["Is a gain of 3 % real?","pyperf compare_to"],["Does it calculate or wait?","perf_counter against process_time"],["How does it grow?","doubling test, or counting"],["What do users feel?","p50, p95, p99 at a fixed rate"],["What does it bring for the whole?","Amdahl: 1 / ((1 − p) + p / s)"]] },
  ],
  code: { title: 'PYTHON', name: "measure.py", src: `import time, timeit

class FakeClock:
    """A clock that we move ourselves, so that this program prints the same every time."""
    def __init__(self): self.now = 0.0
    def __call__(self): return self.now

def calibrate(call, clock, target=0.2):
    """What \`python -m timeit\` does: 1, 2, 5, 10, 20, 50 … loops, until it takes long enough."""
    number = 1
    while True:
        for factor in (1, 2, 5):
            n = number * factor
            start = clock()
            for _ in range(n): call()
            if clock() - start >= target: return n, (clock() - start) / n
        number *= 10

clock = FakeClock()
def costs(seconds):
    def call(): clock.now += seconds
    return call
for seconds in (0.5, 0.003, 0.0001):
    n, each = calibrate(costs(seconds), clock)
    print(f"a call of {seconds * 1000:5} ms → {n:4} loops, {each * 1000:.3g} ms per loop")

# the real thing, with a difference that no noise can hide
stops = [f"stop {i}" for i in range(20_000)]
as_set = set(stops)
slow = min(timeit.repeat(lambda: "nowhere" in stops, number=20, repeat=3))
fast = min(timeit.repeat(lambda: "nowhere" in as_set, number=20, repeat=3))
print("list and set agree:", ("nowhere" in stops) == ("nowhere" in as_set), "  set more than 10 times faster:", slow > 10 * fast)

# measuring nothing: the compiler has done the work already
print("constants of the function:", 86400 in (lambda: 24 * 60 * 60).__code__.co_consts)

# waiting is not calculating
wall, cpu = time.perf_counter(), time.process_time()
time.sleep(0.3)
wall, cpu = time.perf_counter() - wall, time.process_time() - cpu
print("waited, hardly calculated:", wall > 0.25, cpu < 0.15)`, out: `a call of 500.0 ms →    1 loops, 500 ms per loop
a call of   3.0 ms →  100 loops, 3 ms per loop
a call of   0.1 ms → 5000 loops, 0.1 ms per loop
list and set agree: True   set more than 10 times faster: True
constants of the function: True
waited, hardly calculated: True True
` },
  codes: [{ title: 'PYTHON', name: "verdict.py", src: `import random, statistics as st

rng = random.Random(5)
def run(true_ms, n=20):
    """Simulated times: the true value, a little noise, and now and then a hiccup. Noise only adds."""
    return [true_ms + rng.expovariate(1 / 2) + (rng.uniform(20, 60) if rng.random() < 0.1 else 0) for _ in range(n)]

def report(name, times):
    print(f"{name:11} min {min(times):6.1f}   median {st.median(times):6.1f}   mean {st.mean(times):6.1f}   max {max(times):6.1f}")

def by_chance(old, new, rounds=2000):
    """Permutation test: how often do shuffled numbers differ as much as the real ones?"""
    real, pool, hits = abs(st.median(old) - st.median(new)), old + new, 0
    for _ in range(rounds):
        rng.shuffle(pool)
        hits += abs(st.median(pool[:len(old)]) - st.median(pool[len(old):])) >= real
    return hits / rounds

old, same, better = run(80), run(80), run(74)
for name, times in (("old", old), ("same code", same), ("really new", better)): report(name, times)
for name, times in (("same code", same), ("really new", better)):
    p = by_chance(old, times)
    print(f"old against {name}: chance does it in {p:.1%} of the cases → {'faster' if p < 0.01 else 'not proven'}")

def whole(share, times_faster): return 1 / ((1 - share) + share / times_faster)
print("Amdahl:", *(f"share {p:.0%}, 10 × faster → whole {whole(p, 10):.2f} ×;" for p in (0.05, 0.5, 0.95)))

latency = [20] * 99 + [2000]
print("mean", st.mean(latency), " p50", st.median(latency), " slowest", max(latency), f"  page with 50 calls hits a slow one: {1 - 0.99 ** 50:.0%}")`, out: `old         min   80.0   median   81.7   mean   82.2   max   88.1
same code   min   80.0   median   83.2   mean   96.0   max  141.8
really new  min   74.1   median   75.7   mean   82.1   max  133.8
old against same code: chance does it in 14.2% of the cases → not proven
old against really new: chance does it in 0.0% of the cases → faster
Amdahl: share 5%, 10 × faster → whole 1.05 ×; share 50%, 10 × faster → whole 1.82 ×; share 95%, 10 × faster → whole 6.90 ×;
mean 39.8  p50 20.0  slowest 2000   page with 50 calls hits a slow one: 39%
` }, { title: 'PYTHON', name: "growth.py", src: `from bisect import bisect_right
from collections import defaultdict

class Counter:
    n = 0

def next_trams_scan(departures, stop, now):
    """Looks at every departure of the day."""
    found = []
    for s, minute in departures:
        Counter.n += 1
        if s == stop and minute > now: found.append(minute)
    return sorted(found)[:3]

def make_index(departures):
    index = defaultdict(list)
    for s, minute in sorted(departures): index[s].append(minute)
    return index

def next_trams_index(index, stop, now):
    minutes = index[stop]
    def key(m): Counter.n += 1; return m                           # counts the looks of the binary search
    i = bisect_right(minutes, now, key=key)
    return minutes[i:i + 3]

def plan(n): return [(f"stop {i % 40}", (i * 7) % 1440) for i in range(n)]

print(f"{'n':>7} {'scan':>8} {'factor':>7} {'index':>6}")
before = None
for n in (2_000, 4_000, 8_000, 16_000):
    departures = plan(n)
    index = make_index(departures)
    Counter.n = 0; a = next_trams_scan(departures, "stop 7", 600); scan = Counter.n
    Counter.n = 0; b = next_trams_index(index, "stop 7", 600); looked = Counter.n
    assert a == b                                                  # first the same result, then the speed
    print(f"{n:>7} {scan:>8} {'' if before is None else format(scan / before, '.1f'):>7} {looked:>6}")
    before = scan`, out: `      n     scan  factor  index
   2000     2000              5
   4000     4000     2.0      7
   8000     8000     2.0      8
  16000    16000     2.0      9
` }, { title: 'PYTHON', name: "bench_trams.py", norun: true, src: `# python bench_trams.py -o new.json      (20 processes, warm-up, 3 values each)
# python -m pyperf compare_to old.json new.json --table
import pyperf
from trams import load_plan, next_trams

plan = load_plan("tests/real_day.csv")                              # 90,000 departures, like in reality

def fresh(loops):
    """For functions that change their data: copy outside of the measured time."""
    copies = [plan.copy() for _ in range(loops)]
    start = pyperf.perf_counter()
    for p in copies: p.sort_by_time()
    return pyperf.perf_counter() - start

runner = pyperf.Runner()
runner.bench_func("next_trams, busy stop", next_trams, plan, "Harbour")
runner.bench_func("next_trams, unknown stop", next_trams, plan, "nowhere")
runner.bench_time_func("sort_by_time", fresh)` }, { title: 'SHELL', name: "commands.sh", src: `python -m timeit -s "d = list(range(1000))" "sum(d)"          # quick look
python -m timeit --target-time 1 "sorted(range(1000, 0, -1))"   # Python 3.15: longer, quieter
python -m pyperf timeit -s "d = list(range(1000))" "sum(d)" -o old.json
python -m pyperf compare_to old.json new.json                   # or: "not significant"
sudo python -m pyperf system tune                               # Linux: fixed clock speed
hyperfine --warmup 3 "python trams.py" "python trams_new.py"   # whole processes from outside` }],
  quiz: [["Which value do you take for a pure calculation measured ten times?",["The mean","The minimum","The maximum"],1,"Noise only adds time, so the quickest run is the least disturbed one."],["perf_counter says 2 s, process_time 0.05 s. What does it mean?",["The code mostly waits","The clock is broken","The code calculates on 40 cores"],0,"A quicker algorithm would not help here."],["A function has 5 % of the time and becomes 100 times faster. How much faster is the whole?",["100 times","5 times","About 5 per cent"],2,"Amdahl: 1 / (0.95 + 0.0005) = 1.05."]],
  cheat: ["Quick: `python -m timeit -s \"setup\" \"statement\"`, in code `min(timeit.repeat(f, number=1000)) / 1000`.","Clock: `time.perf_counter()` for durations, `time.process_time()` for calculation, never `time.time()`.","Traps: folded constants, `sort()` of a sorted list, empty iterators, filled caches, data too small.","Minimum for pure calculation; median, p95 and p99 for everything with waiting.","Serious: `pyperf` (20 processes, warm-up), `compare_to` tells you if it is significant.","Doubling test: factor 2 = linear, 4 = quadratic. Counting has no noise.","Amdahl: whole = 1 / ((1 − p) + p / s). Look for the share p first.","CI: old against new in the same job, limit above 20 %, count queries and calls."],
}),
/* == end benchmarking == */
};
