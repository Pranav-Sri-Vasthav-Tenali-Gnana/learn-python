export default {
/* == load-testing-python == */
'load-testing-python': [
  ["m", "What should be fixed before the first load test?", ["The number of servers","The tool","A question with numbers: how many per minute, how fast, how many errors","The colour of the report"], 2, "Without a goal you cannot say whether a result is good."],
  ["m", "Which three numbers belong together in every result?", ["CPU, memory, disk","Throughput, latency, errors","Users, tasks, pauses","Average, minimum, maximum"], 1, "A service that refuses everything has a wonderful latency."],
  ["m", "Throughput stays flat, latency climbs. What does it mean?", ["Something is full, and requests are waiting","The test is over","The network is too fast","The cache works"], 0, "This bend is the capacity you are looking for."],
  ["m", "What is a user in Locust?", ["A thread of the operating system","A process","A browser window","An object of a class whose tasks run in a greenlet"], 3, "That is why hundreds of them fit into one process."],
  ["m", "What does `name=\"/albums/[id]\"` do in a request?", ["It calls a random album","It puts all albums into one line of the statistics","It checks the address","It logs in"], 1, "Otherwise every number would become an entry of its own."],
  ["m", "What is characteristic of the closed model?", ["The number of arrivals per second is fixed","Nobody waits","A fixed number of customers, and each waits for the answer before asking again","It runs without a network"], 2, "If the service becomes slow, the load falls by itself."],
  ["m", "300 customers, pause 2 s, answer 1 s. How many requests per second?", ["300","150","200","100"], 3, "300 ÷ (1 + 2) = 100."],
  ["m", "For which case does the open model fit?", ["A public website during a television spot","30 workers that take from a queue","200 employees with one program each","One nightly job"], 0, "New people arrive without knowing how slow the shop is at the moment."],
  ["m", "60 requests arrive per second, 50 can be done. What happens?", ["The waiting time settles at a higher value","The queue grows by 10 per second without end","Every sixth request is answered with an error","Nothing, 60 is only the average"], 1, "After a minute 600 are waiting, about 12 seconds each."],
  ["m", "What is coordinated omission?", ["Several generators start at the same time","Errors are left out of the report","The waiting generator does not send, and so does not measure, at the bad moments","Two services agree on a time limit"], 2, "Remedy: send at a fixed rate and measure from the planned time."],
  ["m", "How do you come close to the open model with Locust?", ["With `between(0, 0)`","With a single user","With `on_start`","With `constant_throughput` and many more users than needed"], 3, "Then enough users are free even when answers are slow."],
  ["m", "All customers call the same album. What is wrong?", ["The album becomes too popular","The answer comes from the cache, and the rest of the system is not tested","Locust forbids it","The error rate rises"], 1, "Use different data, distributed as in the log."],
  ["m", "Why should a stand-in for a partner answer slowly?", ["Because the waiting for the partner holds threads and connections, as in reality","So that the test takes longer","To spare the generator","Because fast answers are not allowed"], 0, "An immediate answer hides half of your problems."],
  ["m", "Which kind of test finds a slow memory leak?", ["Smoke test","Spike test","Soak test","Stress test"], 2, "Moderate load for many hours."],
  ["m", "95 answers take 100 ms, 5 take 4,000 ms. What is the p99?", ["100 ms","295 ms","3,960 ms","4,000 ms"], 3, "The slowest one percent lies within the five slow ones."],
  ["m", "Why can percentiles of two servers not be averaged?", ["Because they are integers","Because it depends on how many requests each server had","Because the clocks differ","Because Prometheus forbids it"], 1, "Add the counts per range and read off the percentile again."],
  ["m", "A page makes 20 requests, 1 % of all requests are slow. How many page views meet at least one slow one?", ["1 %","5 %","About 18 %","20 %"], 2, "1 − 0.99²⁰ ≈ 18 %: rare for a request, frequent for a page."],
  ["m", "The service has 30 % CPU and throughput does not rise. What do you look at first?", ["Whether the generator itself is at its limit","Whether the service is written in Python","The logo of the site","The average"], 0, "One Python process uses one core. Locust warns above 90 % CPU."],
  ["m", "Which systems may you put under load?", ["All public ones","All that use HTTPS","Those of the competitors, at night","Only your own, by agreement with those who operate them"], 3, "To a foreign service a load test is an attack."],
  ["m", "What is a good load test in the pipeline?", ["Two hours at the limit of capacity","Small, a few minutes, with wide limits","The one with the most users","One without limits, just for the curves"], 1, "It finds steps backwards, not the capacity."],
  ["o", `def throughput(users, answer, pause): return users / (answer + pause)

print([round(throughput(500, a, 5)) for a in (0, 0.2, 5, 20)])`, ["[100, 96, 50, 20]","[100, 96, 100, 100]","[500, 96, 50, 20]","[100, 100, 100, 100]"], 0, "The slower the answers, the less a closed test sends."],
  ["o", `waiting, history = 0, []
for second in range(1, 61):
    waiting = max(0, waiting + 60 - 50)
    if second in (1, 30, 60): history.append((waiting, waiting / 50))
print(history)`, ["[(10, 0.2), (30, 0.6), (60, 1.2)]","[(10, 0.2), (10, 0.2), (10, 0.2)]","[(10, 0.2), (300, 6.0), (600, 12.0)]","[(60, 1.2), (300, 6.0), (600, 12.0)]"], 2, "Above capacity the waiting time grows with every second."],
  ["o", `from statistics import mean, median
times = [100] * 95 + [4000] * 5
print(mean(times), median(times), sum(t <= mean(times) for t in times))`, ["295 295 50","295 100.0 95","100 100.0 95","295 100.0 50"], 1, "Nobody experienced the average, and 95 of 100 were better than it."],
  ["o", `def percentile(times, q):
    times = sorted(times)
    return times[min(len(times) - 1, int(len(times) * q))]

a, b = [100] * 900, [900] * 100
print(percentile(a, .95), percentile(b, .95), percentile(a + b, .95), percentile(a + b, .5))`, ["100 900 500 100","100 900 100 100","100 900 900 500","100 900 900 100"], 3, "10 % of all requests were on the slow server, so the common p95 is a slow one."],
  ["o", `planned = [0, 1, 2, 3, 4]                    # a request each second, one connection
now, sent, late = 0, [], []
for p, work in zip(planned, [0.1, 3, 0.1, 0.1, 0.1]):
    start = max(now, p); now = start + work
    sent.append(round(now - start, 1)); late.append(round(now - p, 1))
print(max(sent[2:]), max(late[2:]))`, ["0.1 2.1","0.1 0.1","2.1 2.1","3 3"], 0, "Measured from sending, everything looks good. Measured from the plan, the third request came 2.1 s late."],
  ["o", `class Shape:
    stages = [(60, 50), (120, 1000), (180, 50)]
    def tick(self, t):
        return next((users for until, users in self.stages if t < until), None)

print([Shape().tick(t) for t in (0, 60, 119, 179, 180)])`, ["[50, 50, 1000, 50, 50]","[50, 1000, 1000, 50, 50]","[50, 1000, 1000, 50, None]","[50, 1000, 50, 50, None]"], 2, "At second 60 the next stage begins, and `None` ends the test."],
  ["o", `import random
rng = random.Random(3)
tasks = rng.choices(["look", "order"], weights=[10, 1], k=11_000)
share = tasks.count("look") / tasks.count("order")
print(8 < share < 12, len(set(tasks)))`, ["False 2","True 2","True 11000","False 1"], 1, "Weights are proportions, not exact numbers."],
  ["o", `print([f"{1 - 0.99 ** n:.0%}" for n in (1, 20, 100)])`, ["['1%', '20%', '100%']","['1%', '2%', '10%']","['99%', '82%', '37%']","['1%', '18%', '63%']"], 3, "With 100 requests per page almost two of three views meet a slow one."],
  ["o", `from bisect import bisect_left
limits, counts = [100, 200, 500], [0, 0, 0, 0]
for t in (80, 100, 101, 450, 9000): counts[bisect_left(limits, t)] += 1
print(counts)`, ["[2, 1, 1, 1]","[1, 2, 1, 1]","[2, 1, 2, 0]","[1, 1, 1, 2]"], 0, "100 still belongs to the range “up to 100”. The last field counts all above."],
  ["o", `def verdict(fail_ratio, p95): return 1 if fail_ratio > 0.001 or p95 > 500 else 0

runs = [(0, 240), (0.02, 90), (0.0005, 510), (0.001, 500)]
print([verdict(*r) for r in runs])`, ["[0, 0, 1, 1]","[0, 1, 1, 1]","[0, 1, 1, 0]","[1, 0, 0, 1]"], 2, "The second is fast because it refuses. Exactly at the limit is still allowed."],
  ["o", `steps = {50: 48, 100: 95, 200: 168, 400: 171, 800: 160}   # users: done per second
best = max(steps.values())
print(min(u for u, x in steps.items() if x >= 0.95 * best))`, ["400","200","100","800"], 1, "With 200 users the service already does almost as much as it ever will: the bend."],
  ["o", `before, now = [210, 190, 205, 220, 200], 236
usual = sorted(before)[len(before) // 2]
print(usual, now > 1.05 * usual, now > 1.3 * usual)`, ["205 False False","200 True False","205 True True","205 True False"], 3, "Compared with the median, 15 % slower is no reason yet to stop the pipeline."],
  ["t", "How do you plan a load test for a web shop?", "I begin with the question and the goals: how many orders and page views per minute are expected, which p95 and which error rate are acceptable. From the logs I take the proportions of the actions, the distribution of the data and the usual pauses, and write scenarios from that, with many different users and products. The test environment gets as many rows as production, and stand-ins for partners with realistic delays. Then I run a smoke test, a load test at the expected level and a stress test in steps up to the bend, and also a spike and a soak test. During the run I watch the service from inside: CPU, pools, queues, database. After each run I change one thing and write down the result."],
  ["t", "Explain the open and the closed model of a load test.", "In the closed model there is a fixed number of users, each of whom sends a request, waits for the answer, pauses and sends again. The throughput is users divided by the sum of answering time and pause, so a slower service gets less load. It fits internal tools and workers. In the open model requests arrive at a rate that does not depend on the service, as on a public website. If the rate is above capacity, the queue and the waiting time grow without limit. A closed test of a public service gives results that are too good. In Locust I approach the open model with constant_throughput and a surplus of users; tools such as k6 offer arrival rates directly."],
  ["t", "What is coordinated omission, and how do you avoid it?", "If the generator waits for each answer before sending the next request, it sends nothing during a standstill of the service. So the period in which many users would have waited is represented by only a few measurements, and the high percentiles look far too good. With ten users and a standstill of ten seconds there are ten bad values instead of a hundred. I avoid it by sending at a fixed rate that does not depend on the answers, with enough users or connections in reserve, and by measuring the latency from the moment at which the request was planned. Besides, I look at the curves over time, since a hole in throughput shows such a standstill."],
  ["t", "Why do you look at percentiles and not at the average?", "The average mixes many fast and a few very slow requests into a value that nobody experiences. The median shows the normal case, p95 and p99 show what the unlucky ones get, and since one page consists of many requests, a rare slow one affects many page views. Goals and alarms therefore refer to percentiles. It is important not to average percentiles of several servers or minutes, but to add up the counts of the histograms and calculate from them. I also look at the maximum and at the course over time, and state how many requests the percentile is based on, since a p99 from 50 measurements is chance."],
  ["t", "Throughput no longer rises although the CPU of the service is at 35 %. How do you proceed?", "First I check the generator: is its CPU full, are there enough connections, is the network the limit? If it is not, the requests in the service are waiting for something. I look at the pools for database connections and threads, at locks, at the database itself, at the event loop and at external partners. A sampling profiler such as py-spy shows where the threads stand, and traces show which part of a request takes the time. Typical causes are a pool that is too small, a transaction that stays open during an external call, or a blocking call in async code. Then I change exactly this one thing and repeat the same run. More servers would only move the problem."],
  ["t", "What makes a scenario realistic?", "The proportions of the actions match the log, including rare but expensive ones such as search and ordering. The data are varied and distributed as in reality: some popular things, many rare ones, so the cache has a realistic hit rate. There are pauses as people make them, and logins happen as often as they really do. The database contains as many rows as in production, invented or anonymised. External partners are replaced by stand-ins that answer as slowly as the original and sometimes fail. Finally I check the content of the answers, since an error page with the status 200 would otherwise count as a success. A smoke test first proves that the scenario does what it should."],
  ["t", "How do you integrate load tests into a pipeline without constant false alarms?", "I separate two purposes. After each deployment to the test environment a small test runs for a few minutes with moderate load and checks wide limits such as an error rate below 0.1 percent and a p95 below a fixed goal. I compare with the median of the last runs and react only to clear differences, since machines in the cloud fluctuate. The large test to determine capacity runs regularly or before special events and is evaluated by people. In addition I use numbers that do not fluctuate, for example the number of queries per request, as ordinary tests. Locust gives an exit code, which I set in the quitting event according to my limits."],
  ["t", "How do you know that the generator is not the bottleneck?", "I watch its CPU, its network and its open connections during the run, exactly like those of the service. A Python process uses one core, and Locust warns when it gets too full. As a check I double the number of generator processes at the same total load: if throughput or latency changes, the generator had been the limit. I also compare the latency that Locust measures with the one the service itself records; a large difference points to the generator or to the way between them. As remedies I use FastHttpUser, several processes or machines, lighter scenarios without parsing large answers, and a generator that does not run on the machine of the service."],
  ["t", "What do you look at in a stress test after the peak?", "Whether and how quickly the service returns to normal. When the load falls to its former level, queues must empty, latency must fall and errors must end without anybody restarting something. If it stays broken, the cause is mostly amplification: clients repeat their requests, caches are empty, workers do work for users who left long ago, or all connections are being opened again. Then I add time limits, a bounded queue that refuses early, repeats with growing distance and a budget. I also look at how it breaks: a quick refusal with 429 or 503 for a part of the users is far better than time limits for everybody."],
  ["t", "Which rules do you observe so that a load test does no harm?", "I test only systems that we operate ourselves, in agreement with the people responsible, and preferably in a separate environment. I announce the time so that nobody gets woken by an alarm, and I have a way to stop it at once. Mails, payments and partners are replaced by stand-ins, since a load test with real ones would send thousands of mails or hit somebody else’s service. The accounts and data are invented. With cloud providers I check the rules and the costs beforehand, because automatic scaling can become expensive. If a test in production is needed, I start small, raise the load in steps, choose quiet hours and define limits at which it stops itself."],
  ["c", "Read a run", "Write `summary(times, errors, seconds)`. `times` are the latencies of successful requests in ms, `errors` is the number of failed ones. Return a dict with `throughput` (successful ones per second, rounded to 1 place), `fail_ratio` (failed ÷ all, rounded to 4 places, 0.0 if there was none at all), `p50`, `p95`, `p99`. A percentile is the smallest measured value that at least q percent of the values do not exceed (nearest rank). Without successful requests the percentiles are None. `times` must stay unchanged.", `def summary(times, errors, seconds):
    times.sort()
    n = len(times)
    return {"throughput": n / seconds, "fail_ratio": errors / n, "p50": times[n // 2],
            "p95": times[int(n * .95)], "p99": times[int(n * .99)]}`, `t = list(range(100, 0, -1))
r = summary(t, 0, 30)
assert t[0] == 100, "the list must stay unchanged"
assert r == {"throughput": 3.3, "fail_ratio": 0.0, "p50": 50, "p95": 95, "p99": 99}, r
r = summary([10, 20], 1, 2); assert (r["p50"], r["p95"], r["p99"]) == (10, 20, 20) and r["fail_ratio"] == 0.3333
r = summary([100] * 95 + [4000] * 5, 0, 1); assert (r["p95"], r["p99"]) == (100, 4000)
assert summary([7], 0, 1)["p50"] == 7
assert summary([], 5, 10) == {"throughput": 0.0, "fail_ratio": 1.0, "p50": None, "p95": None, "p99": None}
assert summary([], 0, 10)["fail_ratio"] == 0.0
big = summary(list(range(1, 1001)), 0, 1); assert (big["p95"], big["p99"]) == (950, 990), "careful with floating point"`, `def summary(times, errors, seconds):
    ordered, n = sorted(times), len(times)

    def percentile(q):
        if not n:
            return None
        return ordered[max(1, -(-n * q // 100)) - 1]

    total = n + errors
    return {"throughput": round(n / seconds, 1),
            "fail_ratio": round(errors / total, 4) if total else 0.0,
            "p50": percentile(50), "p95": percentile(95), "p99": percentile(99)}`],
  ["c", "The queue at the counter", "Write `latencies(arrivals, work, workers)` for the open model. `arrivals` are times in ms in any order, `work` is the time each request needs, `workers` the number that can be served at the same time. Requests are served in the order of arrival by whoever becomes free first. Return the latencies (end − arrival) in the order of arrival.", `def latencies(arrivals, work, workers):
    return [work for _ in arrivals]`, `assert latencies([], 10, 1) == []
assert latencies([0, 100, 200], 50, 1) == [50, 50, 50]
assert latencies([0, 0, 0], 100, 1) == [100, 200, 300]
assert latencies([0, 0, 0], 100, 2) == [100, 100, 200]
assert latencies([30, 0, 10], 100, 1) == [100, 190, 270], "sorted by arrival"
assert latencies([0, 10, 20, 500], 100, 2) == [100, 100, 180, 100], "the queue gets empty again"
flood = latencies([i * 10 for i in range(1000)], 25, 2)
assert flood[-1] > 2400 and flood[0] == 25, "100 arrive per second, 80 are done"
import time; s = time.perf_counter()
latencies(list(range(100_000)), 5, 200); assert time.perf_counter() - s < 5, "a heap for the workers"`, `import heapq

def latencies(arrivals, work, workers):
    free, result = [], []
    for now in sorted(arrivals):
        start = now
        if len(free) == workers:
            start = max(now, heapq.heappop(free))
        heapq.heappush(free, start + work)
        result.append(start + work - now)
    return result`],
  ["c", "Where is the bend?", "Write `bend(steps, max_p95, max_fail=0.01)`. `steps` is a list of tuples `(users, throughput, p95, fail_ratio)` in any order. Return a tuple `(users, reason)`: `users` is the highest step up to which **every** step (from the smallest on) keeps the limits: `p95 <= max_p95`, `fail_ratio <= max_fail`, and the throughput has grown by at least 10 % compared with the step before (not checked for the first). `reason` names what the next step violates, checked in the order \"errors\", \"latency\", \"flat\", or \"none\" if all steps are good. If already the first step is bad, `users` is 0.", `def bend(steps, max_p95, max_fail=0.01):
    good = [s for s in steps if s[2] <= max_p95]
    return good[-1][0], "latency"`, `S = [(50, 48, 110, 0), (100, 95, 120, 0), (200, 168, 180, 0), (400, 171, 1900, 0), (800, 160, 9000, .2)]
assert bend(S, 500) == (200, "latency")
assert bend(S[::-1], 500) == (200, "latency"), "any order"
assert bend(S, 5000) == (200, "flat"), bend(S, 5000)
assert bend(S, 100) == (0, "latency")
assert bend(S[:3], 500) == (200, "none")
assert bend([(10, 10, 50, .01), (20, 20, 900, .02)], 500) == (10, "errors"), "errors first"
assert bend([(10, 100, 50, 0), (20, 110, 50, 0), (30, 120, 50, 0)], 500) == (20, "flat"), "exactly 10 % is enough"
assert bend([(10, 10, 50, 0), (20, 20, 900, 0), (30, 40, 50, 0)], 500) == (10, "latency"), "a later good step does not count"
assert bend([], 500) == (0, "none")`, `def bend(steps, max_p95, max_fail=0.01):
    best, before = 0, None
    for users, done, p95, fail in sorted(steps):
        if fail > max_fail:
            return best, "errors"
        if p95 > max_p95:
            return best, "latency"
        if before is not None and done * 100 < before * 110:
            return best, "flat"
        best, before = users, done
    return best, "none"`],
],
/* == end load-testing-python == */
};
