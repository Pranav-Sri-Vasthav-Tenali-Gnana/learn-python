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
/* == cpu-profiling == */
'cpu-profiling': lesson({
  min: 36,
  learn: ["Find the slow place with cProfile and read its table","Tell own time from cumulative time","Explain how a sampling profiler works and when it is the better choice","Use py-spy and profiling.sampling of Python 3.15 on a running program","Read a flame graph","Avoid the typical wrong conclusions"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","The program","code","1,000 functions"],["trace","Tracing profiler","eye","counts every call"],["sample","Sampling profiler","clock","looks 1,000 times a second"],["graph","The picture","flag","where the time goes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Where does the time go?", h: "Three seconds, but where?", 
      p: ["Every morning the tram company calculates its board: load the timetable, sort out the stops, calculate delays, write the page. It takes three seconds. The team has guesses: “Surely the calculation of the delays”, “No, loading the file”. Someone already rewrites the delays with NumPy. After two days they are ten times faster, and the board takes 2.9 seconds. The delays were only a tenth of a second.",
          "People guess badly about where a program spends its time, even in their own code. A **profiler** measures it. There are two kinds. A tracing profiler notes every single call, and a sampling profiler looks at regular intervals at what the program is doing right now. This lesson shows both, their pictures, and the mistakes one can make when reading them. The typical result is surprising: a few lines take nearly all the time."],
      c: ["key","Do not guess. Profile first, then change the place that takes the time."], bad: ["code"], o: {"mem":{"l":"Where does the time go?","c":["3.0 s, two days of work on the delays","profile: delays 0.1 s, find_stop 2.4 s","the work went to the wrong place"],"hl":[2]}},
      f: [["code","mem","bad","profile: delays 0.1 s, find_stop 2.4 s"]], note: "python -m cProfile -s cumtime board.py", m: ["3.0 s, two days of work on the delays","profile: delays 0.1 s, find_stop 2.4 s","the work went to the wrong place"] },
    { tag: "CONCEPT", n: "cProfile", h: "What does Python bring along?", 
      p: ["**cProfile** is in the standard library and needs no change in the code: `python -m cProfile -s cumtime board.py` runs the program and then prints a table with one line per function. In the code, for a single part, you write `with cProfile.Profile() as p:` and afterwards `pstats.Stats(p).sort_stats(\"cumtime\").print_stats(15)`. With `-o board.prof` the result goes to a file, which `snakeviz` shows as a picture.",
          "cProfile is a **tracing** profiler: the interpreter reports to it each call and each return, also those of functions written in C, such as `str.split`. So the number of calls is exact, and it is the same at each run. The price: every call costs a little extra, and a program with many tiny functions can become twice as slow. In Python 3.15 it has the new name `profiling.tracing`; `cProfile` goes on working."],
      c: ["key","`python -m cProfile -s cumtime program.py`: every call counted, no change in the code."], on: ["trace"], o: {"mem":{"l":"cProfile","c":["board.py","cProfile notes call and return","900,000 calls, one line per function"],"hl":[2]}},
      f: [["trace","mem","good","cProfile notes call and return"]], note: "with cProfile.Profile() as p: main()", m: ["board.py","cProfile notes call and return","900,000 calls, one line per function"] },
    { tag: "THEORY", n: "The table", h: "What do tottime and cumtime mean?", 
      p: ["Each line has five numbers and a name. **ncalls**: how often the function was called. **tottime**: the time in the function itself, without the functions that it calls. **cumtime**: the time from its beginning to its end, with everything it calls. `main` therefore always stands at the top by cumtime, with nearly the whole time, but with a tottime of almost zero: it does nothing itself, it only gives orders.",
          "Read in two steps. Sorted by cumtime, go from the top down: which branch takes the time? `main` 3.0, below it `match_stops` 2.5, below it `find_stop` 2.4. Then sorted by tottime: who does the work itself? If a function has a large tottime and **few** calls, its own code is slow. If it has a tiny time per call but **a million** calls, the function is innocent: the question is who calls it so often. `print_callers(\"find_stop\")` answers that."],
      c: ["key","tottime = own work. cumtime = with everything below. Many calls: look at the caller."], on: ["trace"], o: {"mem":{"l":"The table","c":["find_stop: ncalls 90,000, tottime 2.4, cumtime 2.4","27 µs per call, but 90,000 calls","who calls it so often?"],"hl":[2]}},
      f: [["trace","mem","good","27 µs per call, but 90,000 calls"]], note: "stats.sort_stats(\"tottime\").print_stats(10); stats.print_callers(\"find_stop\")", m: ["find_stop: ncalls 90,000, tottime 2.4, cumtime 2.4","27 µs per call, but 90,000 calls","who calls it so often?"] },
    { tag: "PROBLEM", n: "The profiler disturbs", h: "Can you trust the times?", 
      p: ["A tracing profiler adds a fixed cost to every call. For a function that runs for a second you do not notice it. But a small function that needs 50 nanoseconds may appear three times as expensive. So the table exaggerates code with many small calls, and undervalues long loops without calls. Whoever then writes everything into one large function has a nicer profile, and the program without the profiler is hardly faster.",
          "Two more limits: cProfile shows **functions**, not lines. In a function of 200 lines you do not see which one is slow. Line profilers such as `line_profiler` help there, for a few marked functions, at an even higher price. And by default cProfile only watches the thread in which it was started. So use its *counts*, which are exact, and take its *times* as hints. Check each improvement with a benchmark without a profiler."],
      c: ["warn","Tracing makes small functions look expensive. Counts are exact, times are hints. Check without the profiler."], bad: ["trace"], o: {"mem":{"l":"The profiler disturbs","c":["tiny(): really 50 ns, with cProfile 150 ns","× 1,000,000 calls","0.1 s too much in the table"],"hl":[2]}},
      f: [["trace","mem","bad","× 1,000,000 calls"]], note: "kernprof -l -v board.py   # line_profiler, for functions with @profile", m: ["tiny(): really 50 ns, with cProfile 150 ns","× 1,000,000 calls","0.1 s too much in the table"] },
    { tag: "CONCEPT", n: "Sampling", h: "How can you measure without touching the program?", 
      p: ["Walk past an office a hundred times a day and look in at the window. If someone is telephoning 60 times, they telephone about 60 per cent of the day. You need not note each call. So works a **sampling profiler**: a thousand times a second it looks at which functions are on the stack at this moment, and counts. The program does not notice it, or hardly, however many calls it makes.",
          "The result is a statistic. After 1,000 samples a share of 60 per cent is true to within about 3 points. Something that takes 0.01 per cent of the time may be missing entirely, but this is no loss, because it is not worth improving anyway. What you do **not** get is the number of calls: “300 samples in find_stop” can be one long call or a million short ones. For this the tracing profiler is there. The two complement each other."],
      c: ["key","Look at regular intervals and count. Hardly any overhead, shares instead of counts."], on: ["sample"], o: {"mem":{"l":"Sampling","c":["1,000 looks at the stack","800 × main → match_stops → find_stop","80 % of the time, ± 2.5 points"],"hl":[2]}},
      f: [["sample","mem","good","800 × main → match_stops → find_stop"]], note: "error of a share p with n samples ≈ 2 · √(p · (1 − p) / n)", m: ["1,000 looks at the stack","800 × main → match_stops → find_stop","80 % of the time, ± 2.5 points"] },
    { tag: "CONCEPT", n: "py-spy", h: "The server is slow NOW. What do you do?", 
      p: ["**py-spy** is a program of its own that reads the memory of another Python process from outside. The slow server need not be restarted, need not be changed and does not know anything about it. `py-spy top --pid 4711` shows live which functions are taking the time, like the task manager. `py-spy record -o profile.svg --pid 4711 --duration 30` watches for 30 seconds and draws a flame graph. `py-spy dump --pid 4711` prints once where each thread is right now.",
          "With `--gil` it counts only threads that hold the GIL, and with `--native` it also looks into C extensions. Because reading foreign memory is a strong right, it usually needs root on Linux and macOS. In a container the capability `SYS_PTRACE` is needed. And py-spy must know the inner structures of your Python version: after a new Python release first look whether it is already supported."],
      c: ["key","py-spy looks into a running process from outside: top, record, dump. No restart, no change."], on: ["sample"], o: {"mem":{"l":"py-spy","c":["server with pid 4711, 100 % CPU","py-spy top --pid 4711","78 % in find_stop, seen after 5 seconds"],"hl":[2]}},
      f: [["sample","mem","good","py-spy top --pid 4711"]], note: "py-spy record -o profile.svg --pid 4711 --duration 30", m: ["server with pid 4711, 100 % CPU","py-spy top --pid 4711","78 % in find_stop, seen after 5 seconds"] },
    { tag: "VERSION", n: "profiling.sampling", h: "What is new in Python 3.15?", v: "3.15", 
      p: ["Python 3.15 brings a sampling profiler along, in the new package **profiling**. `python -m profiling.sampling run board.py` starts and measures a program, `attach 4711` measures a running process, and `dump 4711` prints its stacks. It takes 1,000 samples per second by default, and more on request with `-r 10khz`. Like py-spy it reads from outside, so the program hardly becomes slower. Its nickname is *Tachyon*.",
          "The output is chosen by an option: a table, `--flamegraph`, `--heatmap` with the times at each source line, `--gecko` for the Firefox Profiler, `--collapsed` as plain text, or `--live` as a display that is updated all the time. `--mode cpu` leaves out waiting, `--mode gil` counts only while the GIL is held, and `--async-aware` puts the tasks of asyncio in order. The profiler and the target must have the same minor version. The old pure-Python module `profile` will disappear in 3.17."],
      c: ["key","Python 3.15: `python -m profiling.sampling run | attach | dump`, with flame graph, without a package."], on: ["sample"], o: {"mem":{"l":"profiling.sampling","c":["running process 4711","python -m profiling.sampling attach --flamegraph -o f.html 4711","the picture in the browser"],"hl":[2]}},
      f: [["sample","mem","good","python -m profiling.sampling attach --flamegraph -o f.html 4711"]], note: "python -m profiling.sampling run --flamegraph -o board.html board.py", m: ["running process 4711","python -m profiling.sampling attach --flamegraph -o f.html 4711","the picture in the browser"] },
    { tag: "CONCEPT", n: "The flame graph", h: "How do you read the picture?", 
      p: ["Every sample is a stack: `main; match_stops; find_stop`. In a **flame graph** each function is a box. It lies on (or in the other direction hangs under) the one that called it. The **width** is the share of the samples, that is, the time. All samples with the same path are put together into one box. Depth only means how deep the calls are nested, and says nothing about time. The colours usually mean nothing either.",
          "Attention: the horizontal axis is **not the course of time**. The boxes are sorted by name. Whether `load` ran before or after `render` cannot be seen. Look for broad boxes that have nothing, or little, beyond them: a **plateau** is a function that works itself. A tall thin tower is deep but cheap. If you compare before and after, a *differential* flame graph colours what has grown and what has shrunk."],
      c: ["key","Width = share of time. Look for broad plateaus. The horizontal axis is not a course of time."], on: ["graph"], o: {"mem":{"l":"The flame graph","c":["find_stop: 80 % broad, nothing beyond it","a plateau: its own work","start here"],"hl":[2]}},
      f: [["graph","mem","good","a plateau: its own work"]], note: "main;match_stops;find_stop 812", m: ["find_stop: 80 % broad, nothing beyond it","a plateau: its own work","start here"], hub: [["java","jfr-jmc-profiling"]] },
    { tag: "THEORY", n: "Wall or CPU", h: "Is it calculating at all?", 
      p: ["A page takes two seconds, and the processor is bored. A profiler that only counts **CPU time** shows nothing special, because waiting costs no CPU time. A profiler for **wall time** counts every sample, also the ones in which the thread waits for the database, a lock or `time.sleep`. Then the function that reads from the socket becomes the broadest box. Both are true. You only have to know which one you are looking at.",
          "cProfile measures wall time by default. py-spy leaves out idle threads unless you give `--idle`. profiling.sampling starts with wall and has `--mode cpu`. A rule: if the machine is at its limit, look at CPU time. If users wait and the machine is idle, look at wall time. In programs with asyncio waiting tasks are not on the stack at all, and an ordinary profiler shows only the event loop. There you need one that knows tasks, or a trace of the request."],
      c: ["key","Machine busy: CPU time. Users wait and the machine is idle: wall time."], on: ["sample"], o: {"mem":{"l":"Wall or CPU","c":["handler: 1.9 s waiting for SQL, 0.1 s calculating","CPU profile: 0.1 s in render","wall profile: 1.9 s in recv"],"hl":[2]}},
      f: [["sample","mem","good","CPU profile: 0.1 s in render"]], note: "python -m profiling.sampling run --mode cpu board.py", m: ["handler: 1.9 s waiting for SQL, 0.1 s calculating","CPU profile: 0.1 s in render","wall profile: 1.9 s in recv"] },
    { tag: "CASE", n: "From profile to repair", h: "What was it with the tram board?", 
      p: ["The profile of the board: 80 per cent of the time in `find_stop`, called 90,000 times by `match_stops`. The function runs through the list of the 1,200 stops and compares the name. Per call that is 27 microseconds, not much. But for 90,000 departures it is 2.4 seconds, and 54 million comparisons. The repair is one line: build a dict `{name: stop}` once and look it up. Then `find_stop` disappears from the profile.",
          "Now profile **again**, for the picture has changed. The whole takes 0.6 seconds, and now loading the file with 0.4 is the broadest box. Whether this is worth more work is decided by the goal: the board has to be ready in one second, so stop. This is the whole method: set a goal, profile, change the broadest thing, measure, profile again, stop at the goal. The delays with NumPy were never needed."],
      c: ["key","Goal, profile, change one thing, measure again, stop at the goal."], on: ["code"], o: {"mem":{"l":"From profile to repair","c":["find_stop in a list: 2.4 s","dict built once","0.01 s; whole 3.0 s → 0.6 s"],"hl":[2]}},
      f: [["code","mem","good","dict built once"]], note: "by_name = {s.name: s for s in stops}", m: ["find_stop in a list: 2.4 s","dict built once","0.01 s; whole 3.0 s → 0.6 s"] },
    { tag: "PROBLEM", n: "Wrong conclusions", h: "What does a profile not show?", 
      p: ["A profile shows where time goes, not whether it is **necessary**. A function that calls `json.loads` 500 times makes json look slow. The real mistake is that the same file is read 500 times. So always ask upwards: why is this called at all, and why so often? The best optimisation is often a call that no longer happens. Do not begin with the leaf, begin with the question who needs it.",
          "More traps: profiling with toy data, where start and imports dominate. Profiling the first request, in which caches are still empty. Profiling on the laptop, although the server has other data and another load. Recursion: cumtime is then hard to interpret. A mean over an hour, in which the one slow minute disappears. And the garbage collector: its time appears at whichever function just happened to create the object that set it off."],
      c: ["warn","The profile says where, not why. Ask the caller, and use real data under a real load."], bad: ["graph"], o: {"mem":{"l":"Wrong conclusions","c":["json.loads: 60 % of the time","who calls? load_config, 500 times","read it once"],"hl":[2]}},
      f: [["graph","mem","bad","who calls? load_config, 500 times"]], note: "stats.print_callers(\"loads\")", m: ["json.loads: 60 % of the time","who calls? load_config, 500 times","read it once"] },
    { tag: "TRADE-OFF", n: "Which tool?", h: "Which one do you reach for?", 
      p: ["On your own computer, with a script that you can restart, begin with cProfile or with `profiling.sampling run`. You get an overview in one minute, and exact counts from cProfile. If a single function stands out and is long, a line profiler shows the lines, or the heat map in 3.15. `pyinstrument` samples as well and prints a readable tree, and `scalene` tells Python time from C time and shows memory next to it.",
          "In production only sampling is an option, from outside, because it hardly slows anything down: py-spy, or `profiling.sampling attach` from 3.15 on. Large companies let a sampler run **all the time** on all servers at a low rate, called continuous profiling, for example with Pyroscope or Parca. Then you can ask on Tuesday what was different on Monday at 14:05. But if the problem is between services, no profiler helps, only distributed tracing."],
      c: ["key","Script: cProfile. Server: py-spy or profiling.sampling. Always on: continuous profiling. Between services: tracing."], on: ["graph"], o: {"mem":{"l":"Which tool?","c":["“slow yesterday at 14:05”","continuous profiling, compared with 13:05","a new regular expression, 30 % of the CPU"],"hl":[2]}},
      f: [["graph","mem","good","continuous profiling, compared with 13:05"]], note: "py-spy top --pid 4711   # does not disturb the server", m: ["“slow yesterday at 14:05”","continuous profiling, compared with 13:05","a new regular expression, 30 % of the CPU"] },
    { tag: "RECAP", n: "The method", h: "What do you take along?", 
      p: ["Set a goal. Look whether the machine calculates or waits. Profile with real data. Read from the top: cumtime shows the branch, tottime the worker, ncalls whether it is called too often. In a flame graph look for broad plateaus. Then ask upwards whether the work is needed at all. Change one thing, check with a benchmark without the profiler, profile again, and stop when the goal is reached.",
          "Tracing counts every call exactly and slows down. Sampling looks now and then, hardly disturbs and can look into running servers. From 3.15 on, both live in the package `profiling`. The board is ready in 0.6 seconds, thanks to one dict. But at the end of the week the server of the departures page is stopped by the operating system: not enough memory, once more. A profiler for time does not help with that. The next lesson shows the one for **memory**."],
      c: ["key","Goal → profile → broadest thing → ask the caller → change → measure → stop."], on: ["graph"], o: {"mem":{"l":"The method","c":["3.0 s","profile, one dict, measured again","0.6 s, goal reached, finished"],"hl":[2]}},
      f: [["graph","mem","good","profile, one dict, measured again"]], note: "cProfile · profiling.sampling · py-spy · line_profiler · pyinstrument", m: ["3.0 s","profile, one dict, measured again","0.6 s, goal reached, finished"],
      table: [["Question","Tool"],["Which function, and how often?","cProfile (profiling.tracing)"],["What is the running server doing?","py-spy top, or profiling.sampling attach"],["Where is the thread stuck?","py-spy dump"],["Which line?","line_profiler, or --heatmap in 3.15"],["What was yesterday at 14:05?","continuous profiling"],["Which service is slow?","distributed tracing"]] },
  ],
  code: { title: 'PYTHON', name: "table.py", src: `import cProfile, pstats

STOPS = [f"stop {i}" for i in range(400)]
DEPARTURES = [f"stop {i * 7 % 400}" for i in range(2_000)]

def same(a, b): return a == b
def find_stop(name):
    for i, stop in enumerate(STOPS):
        if same(stop, name): return i
def match_stops(): return [find_stop(d) for d in DEPARTURES]
def render(found): return ", ".join(map(str, found))
def main(): return render(match_stops())

def profile(f):
    with cProfile.Profile() as p: result = f()
    table = pstats.Stats(p).stats                    # (file, line, name) → (calls, ncalls, tottime, cumtime, callers)
    return result, {name: v for (_, _, name), v in table.items()}

before, t = profile(main)
for name in ("main", "match_stops", "find_stop", "same"):
    calls = t[name][1]
    print(f"{name:12} ncalls {calls:7,}   called by {[c[2] for c in t[name][4]]}")
print("main: hardly any own time:", t["main"][2] < 0.1 * t["main"][3], "  find_stop has most of it:", t["find_stop"][3] > 0.8 * t["main"][3])

# the repair, and a second profile
INDEX = {name: i for i, name in enumerate(STOPS)}
def find_stop(name): return INDEX[name]
after, t2 = profile(main)
print("same result:", before == after, "  calls of same():", t2.get("same", (0, 0))[1])
print("more than 10 times faster:", t["main"][3] > 10 * t2["main"][3])`, out: `main         ncalls       1   called by []
match_stops  ncalls       1   called by ['main']
find_stop    ncalls   2,000   called by ['match_stops']
same         ncalls 401,000   called by ['find_stop']
main: hardly any own time: True   find_stop has most of it: True
same result: True   calls of same(): 0
more than 10 times faster: True
` },
  codes: [{ title: 'PYTHON', name: "sampler.py", local: "it needs a second thread that looks at the first", src: `import sys, threading, time
from collections import Counter

def busy(seconds):                                          # works by the clock, so the shares are fixed
    end = time.perf_counter() + seconds
    while time.perf_counter() < end: sum(range(50))
def load(): busy(0.5)
def find_stop(): busy(1.5)
def match_stops(): find_stop()
def main(): load(); match_stops()

def sample(f, every=0.002):
    """What a sampling profiler does: look at the stack again and again, and count."""
    target, stacks, stop = threading.get_ident(), Counter(), threading.Event()
    def look():
        while not stop.wait(every):
            frame, names = sys._current_frames()[target], []
            while frame: names.append(frame.f_code.co_name); frame = frame.f_back
            names.reverse()
            if "main" in names: stacks[";".join(names[names.index("main"):])] += 1
    watcher = threading.Thread(target=look); watcher.start()
    f(); stop.set(); watcher.join()
    return stacks

stacks = sample(main)
total = sum(stacks.values())
def share(name): return sum(n for s, n in stacks.items() if name in s.split(";")) / total
print("main is in every sample:", share("main") == 1)
print("find_stop between 50 and 95 %:", 0.5 < share("find_stop") < 0.95)
print("match_stops as broad as find_stop:", abs(share("match_stops") - share("find_stop")) < 0.1)
print("load is seen, but less often:", 0 < share("load") < share("find_stop"))`, out: `main is in every sample: True
find_stop between 50 and 95 %: True
match_stops as broad as find_stop: True
load is seen, but less often: True
` }, { title: 'PYTHON', name: "flame.py", src: `from collections import Counter

SAMPLES = """main;load;parse 90
main;load;read 60
main;match_stops;find_stop;same 330
main;match_stops;find_stop 400
main;match_stops 20
main;render 100"""

def read(text):
    for line in text.splitlines():
        path, n = line.rsplit(" ", 1)
        yield path.split(";"), int(n)

def flame(stacks, width=64):
    """Adds up all samples by their path. Width = share. Sorted by name, NOT by time."""
    total, boxes, own = 0, Counter(), Counter()
    for path, n in stacks:
        total += n
        own[path[-1]] += n                                 # the last one was just working itself
        for i in range(1, len(path) + 1): boxes[tuple(path[:i])] += n
    def draw(level, prefix, start, line):
        for path in sorted(p for p in boxes if len(p) == level and p[:-1] == prefix):
            size = round(boxes[path] / total * width)
            line.setdefault(level, [" "] * width)[start:start + size] = f"[{path[-1][:size - 2]:─^{size - 2}}]"
            draw(level + 1, path, start, line)
            start += size
        return line
    for level, line in sorted(draw(1, (), 0, {}).items()): print("".join(line).rstrip())
    return total, own

total, own = flame(read(SAMPLES))
print("\\nown time (plateaus):", ", ".join(f"{name} {n / total:.0%}" for name, n in own.most_common(4)))`, out: `[─────────────────────────────main─────────────────────────────]
[──load──][─────────────────match_stops──────────────────][rend]
[pars][re][──────────────────find_stop──────────────────]
          [───────same────────]

own time (plateaus): find_stop 40%, same 33%, render 10%, parse 9%
` }, { title: 'SHELL', name: "commands.sh", src: `python -m cProfile -s cumtime board.py | head -30                 # table, every call counted
python -m cProfile -o board.prof board.py && snakeviz board.prof  # as a picture
py-spy top --pid 4711                                             # the running server, live
py-spy record -o profile.svg --pid 4711 --duration 30             # flame graph
docker run --cap-add SYS_PTRACE …                                 # otherwise py-spy may not look
# Python 3.15, without a package:
python -m profiling.sampling run --flamegraph -o board.html board.py
python -m profiling.sampling attach -d 30 --mode cpu 4711
python -m profiling.sampling run --heatmap -o lines board.py      # times at each source line` }],
  quiz: [["A function has cumtime 3.0 s and tottime 0.001 s. What does it do?",["It calculates for 3 s itself","It calls others that take the time","It waits for a lock"],1,"Its own work is nothing. Go down to what it calls."],["The production server is at 100 % CPU. Which tool can look in without a restart?",["cProfile","timeit","py-spy, or profiling.sampling attach from 3.15 on"],2,"A sampler from outside reads the stacks of the running process."],["What does the width of a box in a flame graph mean?",["The share of samples, that is time","The number of calls","When the function ran"],0,"The horizontal axis is not a course of time, and calls are not counted."]],
  cheat: ["Overview: `python -m cProfile -s cumtime x.py`; in code `with cProfile.Profile() as p:` and `pstats.Stats(p)`.","tottime = the function itself, cumtime = with all it calls, ncalls = exact number of calls.","Many cheap calls: `print_callers(name)`, the caller is the problem.","Running process: `py-spy top | record | dump --pid N`; container needs SYS_PTRACE.","3.15: `python -m profiling.sampling run | attach | dump`, `--flamegraph`, `--heatmap`, `--mode cpu`.","Flame graph: width = share, look for plateaus, not a course of time.","CPU time if the machine is busy, wall time if users wait and it is idle.","Goal → profile → broadest thing → change → benchmark without profiler → again."],
}),
/* == end cpu-profiling == */
};
