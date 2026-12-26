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
/* == capacity-workers == */
'capacity-workers': [
  ["m", "What does Little’s law say?", ["The number inside equals arrivals per time multiplied by the duration of the stay","Small services are faster than large ones","Twice the servers bring twice the throughput","The waiting time is always 10 % of the work"], 0, "L = λ × W, for a café as for a connection pool."],
  ["m", "500 requests per second take 40 ms each. How many are under way on average?", ["200","12.5","20","40"], 2, "500 × 0.04 = 20, by Little’s law."],
  ["m", "A service has 40 places, a request takes 0.5 s. What is the highest throughput?", ["20 per second","80 per second","40 per second","200 per second"], 1, "Places divided by duration: 40 ÷ 0.5."],
  ["m", "A partner becomes ten times slower. What happens to a service whose requests consist mostly of waiting for it?", ["Nothing, the CPU has time","It gets faster","Only the logs grow","Its highest throughput falls to about a tenth"], 3, "The places are occupied for ten times as long."],
  ["m", "Why should a worker not be planned for 95 % utilisation?", ["Because the waiting time grows as 1 ÷ (1 − utilisation), to about twenty times the work","Because the CPU gets too hot","Because Python allows only 80 %","Because logs need the rest"], 0, "Requests arrive by chance, and a full worker cannot catch up."],
  ["m", "What is better at the same load?", ["Four queues with one worker each","One common queue for four workers","No difference","One queue per customer"], 1, "Nobody stands idle while others are waiting next door."],
  ["m", "From what do you calculate the number of cores?", ["From the duration of a request","From the number of users in the table","From arrivals × CPU time per request, divided by the utilisation you aim for","From the size of the pool"], 2, "Waiting needs places, but no cores."],
  ["m", "What does `os.cpu_count()` return in a container that is limited to 2 CPUs?", ["Always 2","Always 1","An error","Often the number of cores of the whole machine"], 3, "So write the number of workers into the configuration."],
  ["m", "A request calculates for 10 ms and waits for 90. How many threads does one core need?", ["1","9","10","100"], 2, "1 + 90 ÷ 10: while one calculates, nine wait."],
  ["m", "What is still missing when a service is converted to asyncio?", ["A limit of its own for the scarce things behind it, for example a Semaphore","More processes than cores","A larger pool of threads","Nothing, asyncio limits everything itself"], 0, "Places are cheap now, so thousands of tasks can fall upon the database."],
  ["m", "400 requests per second hold a connection for 5 ms each. How many are lent on average?", ["80","20","5","2"], 3, "400 × 0.005 = 2. Usually astonishingly few."],
  ["m", "Eight processes, each with `pool_size=5, max_overflow=5`. How many connections can there be during a rolling deployment?", ["80","Up to 160","40","10"], 1, "8 × 10 = 80, and old and new processes run side by side for a while."],
  ["m", "Why does a very large pool often make the database slower?", ["Because connections are encrypted","Because the pool sorts them","Because it has only a few cores, and too many queries get in each other’s way","Because Python can open only 100"], 2, "The queue has moved to a place where it does more harm."],
  ["m", "Which place of a chain determines its throughput?", ["The narrowest","The first","The last","The average of all"], 0, "Widening another one brings nothing, and often does harm."],
  ["m", "5 % of the work can only be done one after the other. How much faster can it become at most?", ["5 times","95 times","Without a limit","20 times"], 3, "Amdahl’s law: 1 ÷ 0.05 is the limit, for any number of servers."],
  ["m", "Why can more servers make a system slower?", ["Because the network has no room","Because the effort for agreement grows with the number of pairs","Because Python counts servers","Because load balancers are slow"], 1, "That is the β in the Universal Scalability Law."],
  ["m", "50 per second can be done, 60 arrive. What happens with an unlimited queue?", ["Every sixth request is refused","The service calculates faster","After a short time it works only for people who have already given up","The waiting time stays at one second"], 2, "The CPU is full and the useful work near zero."],
  ["m", "What does refusing early mean?", ["Starting the service later","Answering at once with 503 or 429 when the bounded queue is full","Dropping the connection without an answer","Refusing all requests on weekends"], 1, "With `Retry-After`, in a millisecond. The others are served quickly."],
  ["m", "For what is autoscaling too slow?", ["For the difference between day and night","For growth over months","For weekends","For a wave that comes within seconds, such as a television spot"], 3, "Measuring, deciding, starting a machine and importing take minutes."],
  ["m", "By which number do you scale a service that mostly waits?", ["By requests under way per container","By CPU","By the size of the log","By the free disk"], 0, "The CPU stays low even when all places are taken."],
  ["o", `def inside(rate, ms): return rate * ms / 1000

print(inside(400, 50), inside(50, 4000), inside(400, 6))`, ["20.0 200.0 24.0","8.0 0.01 66.7","20.0 200.0 2.4","20000 200000 2400"], 2, "The same formula for the whole service and for the pool."],
  ["o", `places = 4 * 8
print([round(places / seconds) for seconds in (0.1, 0.2, 2)])`, ["[3, 6, 64]","[320, 160, 16]","[320, 160, 160]","[32, 32, 32]"], 1, "The longer the stay, the smaller the largest throughput."],
  ["o", `from math import ceil
def cores(load, goal): return ceil(sum(rate * ms for rate, ms in load) / 1000 / goal)

load = [(400, 12), (20, 40)]
print(cores(load, 1), cores(load, 0.6), cores(load, 0.8))`, ["5 9 7","6 10 8","6 9 7","6 10 7"], 3, "5.6 cores of work: 5.6 → 6, 9.33 → 10, 7.0 → 7."],
  ["o", `def threads(cpu, wait): return 1 + wait // cpu

print(threads(40, 360), threads(12, 30), threads(50, 0))`, ["10 3 1","9 2 0","10 4 1","400 42 50"], 0, "Pure calculation needs one thread per core and no more."],
  ["o", `def factor(utilisation): return round(1 / (1 - utilisation))

print([factor(u) for u in (0.5, 0.8, 0.9, 0.95)])`, ["[1, 2, 9, 19]","[2, 8, 9, 10]","[2, 4, 8, 16]","[2, 5, 10, 20]"], 3, "From 90 to 95 % the waiting time doubles for five percent more throughput."],
  ["o", `chain = {"balancer": 5000, "workers": 160, "pool": 400, "database": 90}
def rate(c): return min(c.values())

before = rate(chain); chain["workers"] *= 8
print(before, rate(chain), min(chain, key=chain.get))`, ["160 400 pool","90 720 database","90 90 database","160 1280 workers"], 2, "Eight times the workers, not one request more."],
  ["o", `def usl(n, a=0.03, b=0.0005): return n / (1 + a * (n - 1) + b * n * (n - 1))

values = {n: round(usl(n), 1) for n in (1, 32, 64)}
print(values[1], values[64] < values[32], values[32] < 16)`, ["1.0 False True","1.0 True True","1.0 True False","32.0 False False"], 1, "32 servers do the work of 13, and 64 even a little less."],
  ["o", `from collections import deque
queue, refused = deque(), 0
for second in range(3):
    for i in range(6):
        if len(queue) >= 4: refused += 1
        else: queue.append((second, i))
    for _ in range(3): queue.popleft()
print(refused, len(queue))`, ["0 9","6 1","8 1","9 4"], 2, "First second: 2 refused, 1 left. After that 3 fit in each time, so 3 are refused."],
  ["o", `def connections(processes, pool, overflow, deploying): return processes * (pool + overflow) * (2 if deploying else 1)

print(connections(12, 2, 1, False), connections(12, 2, 1, True), connections(32, 20, 0, False) > 100)`, ["24 48 False","36 36 True","72 72 True","36 72 True"], 3, "Count for all processes, and twice for the deployment."],
  ["o", `import asyncio
async def main():
    gate, now, most = asyncio.Semaphore(3), 0, 0
    async def task():
        nonlocal now, most
        async with gate:
            now += 1; most = max(most, now)
            await asyncio.sleep(0)
            now -= 1
    await asyncio.gather(*(task() for _ in range(10)))
    print(most, now)
asyncio.run(main())`, ["3 0","10 0","3 3","1 0"], 0, "Ten tasks exist, but at most three are behind the gate."],
  ["o", `arrived, patience = [0, 0, 0, 0, 0], 50      # five at once, 20 ms each
clock, useful = 0, 0
for a in arrived:
    clock = max(clock, a) + 20
    useful += clock - a <= patience
print(clock, useful)`, ["100 5","50 2","100 2","20 1"], 2, "Three are worked on for nobody. A queue of at most two would have been enough."],
  ["o", `import heapq
def makespan(jobs, workers):
    free = [0] * workers
    for job in jobs: heapq.heappush(free, heapq.heappop(free) + job)
    return max(free)

print(makespan([5, 1, 1, 1, 1, 1], 1), makespan([5, 1, 1, 1, 1, 1], 2), makespan([5, 1, 1, 1, 1, 1], 5))`, ["10 5 2","10 5 5","10 6 5","5 5 5"], 1, "The longest job sets the limit. From two workers on, more bring nothing."],
  ["t", "How do you determine the number of processes and threads for a web service?", "I measure the CPU time and the waiting time per request and take the expected rate. Cores are the rate times the CPU time divided by a goal of about 60 percent, and with the GIL I start about one process per core. Threads per process are one plus waiting time divided by CPU time, with some reserve for fluctuations, often between 4 and 16. With asyncio threads are not needed for waiting, but I limit the access to scarce resources with semaphores. In containers I write the numbers down explicitly, because cpu_count shows the machine. Then I check the sum of all connections against the limit of the database, add a container for a failure, and confirm the plan by a load test."],
  ["t", "Explain Little’s law and give three applications.", "In a stable system the average number of things inside equals the arrival rate times the average time of stay. First: 400 requests per second with 50 milliseconds each mean 20 under way, so at least 20 places are necessary. Second, turned round: with 32 places and 0.2 seconds per request at most 160 per second are possible, and if a partner slows down, this limit falls accordingly. Third, for a part: if 400 requests hold a connection for 6 milliseconds each, 2.4 connections are lent on average. The law needs no assumptions about the distribution of arrivals, only that the system does not fill up for ever. So it is also a good check for dashboards whose numbers do not fit together."],
  ["t", "Why does increasing the number of workers often make things worse?", "Because the throughput of a chain depends on its narrowest link, and that is often the database or a partner and not the workers. More workers send more simultaneous work to it. A database with eight cores cannot execute 64 queries at once; they share the CPU, hold locks longer and need more memory, so that each takes longer. In addition every process needs memory of its own, more processes than cores cause switching, and each brings its own connection pool. The queue moves from the entrance, where it was visible and harmless, into the database. Therefore I first look for the bottleneck, set limits that become smaller towards the inside, and shorten the time spent there."],
  ["t", "How large should a database pool be?", "I calculate the average with Little’s law: requests per second times the time for which a connection is held. That is mostly a small number. I multiply it for peaks and distribute it over the processes, so that a process typically gets a few connections, two to five. Then I check the sum: all processes of all services, twice during a rolling deployment, plus jobs and administrators, has to stay clearly below max_connections. As a limit from the other side the database can process only a few queries per core at the same time. A short time limit for waiting shows early that something is wrong. If the pool is regularly empty, I first look for transactions that stay open too long and do not enlarge it blindly."],
  ["t", "What do you do against overload?", "First a bounded queue at the entrance: whoever finds it full immediately gets 503 or 429 with Retry-After, which costs hardly any work. So the accepted requests stay fast. Requests that have waited longer than the client’s time limit are dropped, since nobody needs the answer any more. Every stage has time limits that become shorter towards the inside. Important requests such as payments have priority, and extras such as recommendations are switched off. Clients repeat only with growing, random distances and a limited budget. Before expected peaks I scale up in advance, since autoscaling needs minutes. With a load test above capacity I check that useful throughput stays stable and that the system recovers afterwards."],
  ["t", "Why is a utilisation of 60 to 70 percent a sensible goal?", "Requests come by chance and need different amounts of time, so queues form even below full load. For one worker the time in the system grows roughly as one divided by one minus the utilisation: five times the work at 80 percent, ten times at 90, twenty times at 95. A little more load then has a large effect on the waiting time. With a reserve the service also survives the failure of a container, a deployment, a slower query and the minutes until autoscaling has reacted. For batch work without people waiting the utilisation may be much higher. With many workers at a common queue it may be higher than with few, too, which is an argument for larger units."],
  ["t", "Explain Amdahl’s law and the Universal Scalability Law.", "Amdahl says that the part of the work which cannot be done in parallel limits the speedup: with 5 percent it is never more than 20 times, regardless of the number of servers. The Universal Scalability Law by Neil Gunther adds a second effect, the agreement between the participants, for example invalidating caches or waiting for each other’s locks. This effort grows with the number of pairs. So the throughput first rises almost linearly, becomes flatter, reaches a maximum and then falls. In practice I measure with one, two, four and eight units, fit the two parameters and see from that whether further servers make sense or whether I have to remove what they share, for example a counter in one row."],
  ["t", "What must be considered when a Python service runs in a container with a CPU limit?", "cpu_count returns the cores of the machine, so a formula such as two times cores plus one starts far too many processes. The function process_cpu_count takes the assigned cores into account, but not a time quota. I therefore set the number of workers explicitly, in line with the limit. If a container uses up its quota, the kernel pauses it until the next period, which appears as sudden latency although average CPU looks low; I watch the throttling metrics. Libraries such as NumPy also start threads according to the cores of the machine and have to be limited. Memory counts for all processes together, and at the limit the kernel kills a process, which appears as OOMKilled."],
  ["t", "How do you choose between a fixed reserve and autoscaling?", "Autoscaling fits slow changes such as the course of the day, and it saves money at night. It needs a metric, a decision, a machine and the start of the application, together one to several minutes, so it is too slow for a sudden wave. For known events I scale up by schedule beforehand. For unknown ones I keep a reserve that covers at least the failure of one unit, and early refusal bridges the time. The metric has to fit: CPU for calculating services, requests under way or queue age for waiting ones. An upper limit protects the database from too many connections. I scale down slowly, so that the system does not swing back and forth."],
  ["t", "A colleague says: “With asyncio we no longer need capacity planning.” What do you answer?", "asyncio makes waiting places cheap, so the number of threads is no longer the limit. All the others remain. The CPU time per request is the same, and one process still uses one core, so the number of cores is calculated as before. The database still allows a limited number of connections, and partners have their limits. In fact the danger grows, because thousands of tasks can now start at the same time and overwhelm what lies behind them, while with 32 threads there was an accidental protection. So I need explicit limits: semaphores, pool sizes, a bounded number of requests under way and time limits. Besides, a single piece of blocking code stops all of them."],
  ["c", "A plan from measured numbers", "Write `plan(load, cpus, goal=0.6, spare=1)`. `load` is a list of tuples `(rate per second, CPU ms, waiting ms)` with whole numbers, `cpus` the CPUs per container. Return a dict: `cores` = CPU work ÷ goal (rounded up), `containers` = as many as needed for these cores (at least 1) plus `spare`, `threads` = 1 + total waiting ÷ total CPU over the whole mix (weighted by the rates, rounded up), `under_way` = average number of requests in the system, rounded to 1 place.", `def plan(load, cpus, goal=0.6, spare=1):
    cores = sum(rate * (cpu + wait) for rate, cpu, wait in load) / 1000
    return {"cores": cores, "containers": cores // cpus, "threads": 1, "under_way": 0}`, `lab = [(400, 12, 30), (20, 40, 360)]
p = plan(lab, 2)
assert p["cores"] == 10, p
assert p["containers"] == 6, p
assert p["threads"] == 5, "1 + 19200 / 5600 = 4.43"
assert p["under_way"] == 24.8, p
assert plan(lab, 4, spare=0)["containers"] == 3
assert plan([(100, 6, 0)], 1) == {"cores": 1, "containers": 2, "threads": 1, "under_way": 0.6}, plan([(100, 6, 0)], 1)
assert plan([(100, 30, 30)], 2, goal=0.5) == {"cores": 6, "containers": 4, "threads": 2, "under_way": 6.0}
assert plan([(1, 1, 999)], 8)["containers"] == 2`, `from math import ceil

def plan(load, cpus, goal=0.6, spare=1):
    cpu_ms = sum(rate * cpu for rate, cpu, _ in load)
    wait_ms = sum(rate * wait for rate, _, wait in load)
    cores = ceil(round(cpu_ms / 1000 / goal, 9))
    return {"cores": cores,
            "containers": max(1, ceil(cores / cpus)) + spare,
            "threads": 1 + ceil(wait_ms / cpu_ms),
            "under_way": round((cpu_ms + wait_ms) / 1000, 1)}`],
  ["c", "Refuse early", "Write the class `Admission(inside, waiting, max_wait)`. `arrive(now, name)` returns \"run\" if a place is free, \"wait\" if there is room in the queue, otherwise \"refuse\". `done(now)` reports that a running one has finished and returns the name of the next one that may run now, or None. Whoever has already waited longer than `max_wait` is thrown away (not returned); collect their names in the list `expired`. Nobody may overtake: as long as somebody waits, there is no free place.", `class Admission:
    def __init__(self, inside, waiting, max_wait):
        self.queue, self.expired = [], []
    def arrive(self, now, name):
        self.queue.append(name)
        return "wait"
    def done(self, now):
        return self.queue.pop() if self.queue else None`, `a = Admission(2, 2, 100)
assert [a.arrive(0, n) for n in "abcde"] == ["run", "run", "wait", "wait", "refuse"]
assert a.done(10) == "c", "first come, first served"
assert a.arrive(10, "f") == "wait" and a.arrive(10, "g") == "refuse"
assert a.done(100) == "d", "exactly max_wait is still allowed"
assert a.done(111) is None and a.expired == ["f"]
assert a.arrive(112, "h") == "run" and a.arrive(112, "i") == "wait"
b = Admission(1, 3, 10)
assert [b.arrive(t, n) for t, n in ((0, "a"), (1, "b"), (2, "c"), (30, "d"))] == ["run", "wait", "wait", "wait"]
assert b.done(35) == "d" and b.expired == ["b", "c"], "skip all expired ones"
assert b.done(36) is None and b.arrive(37, "x") == "run"
c = Admission(1, 0, 10); assert c.arrive(0, "a") == "run" and c.arrive(0, "b") == "refuse"`, `from collections import deque

class Admission:
    def __init__(self, inside, waiting, max_wait):
        self.free, self.waiting, self.max_wait = inside, waiting, max_wait
        self.queue, self.expired = deque(), []

    def arrive(self, now, name):
        if self.free:
            self.free -= 1
            return "run"
        if len(self.queue) < self.waiting:
            self.queue.append((now, name))
            return "wait"
        return "refuse"

    def done(self, now):
        while self.queue:
            since, name = self.queue.popleft()
            if now - since <= self.max_wait:
                return name
            self.expired.append(name)
        self.free += 1
        return None`],
  ["c", "Check Little’s law in a log", "A log contains lines `(time in ms, name, \"in\" or \"out\")`, sorted by time. Write `little(log)` and return a tuple `(average number inside, highest number inside, average stay in ms)`. The average number is weighted by time: from the first to the last entry. Stays count only for names that have both entries. All values are rounded to 2 places; an empty log returns `(0.0, 0, 0.0)`, and if no time passes, the average number is 0.0.", `def little(log):
    inside = sum(1 if kind == "in" else -1 for _, _, kind in log)
    return inside, inside, 0`, `assert little([]) == (0.0, 0, 0.0)
assert little([(0, "a", "in"), (100, "a", "out")]) == (1.0, 1, 100.0)
assert little([(0, "a", "in"), (50, "b", "in"), (100, "a", "out"), (200, "b", "out")]) == (1.25, 2, 125.0)
assert little([(0, "a", "in"), (10, "a", "out"), (90, "b", "in"), (100, "b", "out")]) == (0.2, 1, 10.0), "empty times count too"
assert little([(0, "a", "in"), (10, "b", "in"), (40, "b", "out")]) == (1.75, 2, 30.0), "a is still inside"
assert little([(5, "a", "in")]) == (0.0, 1, 0.0)
import random
rng, events = random.Random(2), []
for i in range(500):
    t = rng.randrange(10_000); events += [(t, i, "in"), (t + rng.randrange(1, 400), i, "out")]
events.sort(key=lambda e: e[0])
avg, _, stay = little(events); span = events[-1][0] - events[0][0]
assert abs(avg - 500 / span * stay) < 0.02, "L = λ × W"`, `def little(log):
    if not log:
        return 0.0, 0, 0.0
    inside = most = area = 0
    last, came, stays = log[0][0], {}, []
    for now, name, kind in log:
        area += inside * (now - last)
        last = now
        if kind == "in":
            inside += 1
            came[name] = now
        else:
            inside -= 1
            stays.append(now - came.pop(name))
        most = max(most, inside)
    span = last - log[0][0]
    return (round(area / span, 2) if span else 0.0, most, round(sum(stays) / len(stays), 2) if stays else 0.0)`],
],
/* == end capacity-workers == */
};
