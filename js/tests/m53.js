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
/* == gc-memory-services == */
'gc-memory-services': [
  ["m", "What does exit code 137 with the reason OOMKilled mean?", ["The program raised a MemoryError","The kernel ended the process with signal 9 because the memory limit was exceeded","The program ended normally","A health check failed"], 1, "Signal 9 cannot be caught, so the log of the application contains nothing."],
  ["m", "You add the RSS of eight workers. What is wrong with the sum?", ["RSS does not contain the heap","RSS is measured in pages","Shared pages are counted eight times","RSS falls while measuring"], 2, "PSS divides them fairly, USS shows only what belongs to one process."],
  ["m", "Which number decides about the kill of a container?", ["The memory of all its processes together in the cgroup","What `tracemalloc` shows","The RSS of the first process","The number of objects"], 0, "That includes `/dev/shm` and in-memory folders. Kubernetes shows the working set."],
  ["m", "Memory rises during the first hours and then remains level. What is it?", ["A leak","Cycles","A broken metric","Warming up: imports, pools and caches fill up"], 3, "Harmless, if you have reserved for it."],
  ["m", "Why draw memory over the number of requests instead of over time?", ["Because time is inexact","Because the slope then is the growth per request, equal for all containers","Because requests are easier to count","Because Kubernetes demands it"], 1, "If it also rises without traffic, look for something that runs on a clock."],
  ["m", "A service builds ZIP files of 400 MB in memory. What is the best remedy?", ["A larger container","`gc.collect()` after each request","To stream: read a part, write it out, forget it","`max_requests = 1`"], 2, "Then the peak is one photo and not an album."],
  ["m", "Why does a process stay large although many small objects have been freed?", ["An arena goes back only when it is completely empty","Python never gives memory back","The collector is switched off","The objects are still in the log"], 0, "A few survivors, spread out, hold everything. That is no leak."],
  ["m", "A cache holds 10,000 entries of 100 KB in each of 10 processes. How much memory?", ["1 GB","100 MB","1 MB","10 GB"], 3, "10,000 × 100 KB = 1 GB, times ten processes."],
  ["m", "How should a cache be limited whose entries are of very different size?", ["By the number of entries","By the number of bytes","By time only","Not at all"], 1, "For example `cachetools.LRUCache(maxsize=…, getsizeof=len)`."],
  ["m", "How do you find a good value for `--max-requests`?", ["Always 1,000","As many as there are users","The room for growth divided by the growth per request, with a reserve","The number of cores times 1,000"], 2, "With 1,000 a busy process may restart every minute."],
  ["m", "What is `--max-requests-jitter` for?", ["So that not all processes restart at the same moment","It makes requests random","It measures fluctuations","It limits the waiting time"], 0, "They all start together and count equally fast."],
  ["m", "Why is an orderly end at 75 % better than the kill at 100 %?", ["It is quicker","It saves CPU","It repairs the leak","Running requests are finished, and none is lost"], 3, "Signal 9 cuts off everything at once."],
  ["m", "On what does the duration of a full pass of the garbage collector depend?", ["On the amount of garbage","On the number of living containers it has to look at","On the number of requests","On the size of the texts"], 1, "A large price list costs time in every pass although it never becomes garbage."],
  ["m", "What does `gc.freeze()` do at the end of the start?", ["It stops the program","It forbids new objects","It moves everything loaded so far to a generation that is never examined","It compresses the memory"], 2, "Before that a `gc.collect()`, so that no garbage is frozen."],
  ["m", "Why do pages shared after a fork get copied although Python only reads?", ["Because the reference count lies in the object and changes","Because Linux copies all pages after a while","Because of `print`","Because reading locks the page"], 0, "And the collector writes into the head of each container, too."],
  ["m", "Which data stay shared well after a fork?", ["A million dicts","A list of strings that everybody goes through","Instances of dataclasses","A large NumPy array or a file opened with mmap"], 3, "One counter for hundreds of megabytes instead of one per value."],
  ["m", "What must not be done before the fork with preload?", ["Import modules","Open connections and start threads","Read the configuration","Call `gc.freeze()`"], 1, "Connections would belong to two processes at once, and threads do not exist in the child."],
  ["m", "Which label of a metric is a leak?", ["`status`","`method`","`path` with the id of the album","`route=\"/albums/{id}\"`"], 2, "Each new value creates a series that lives for ever."],
  ["m", "When is a regular restart enough as an answer to growth?", ["If it is small, known and cannot be influenced by strangers","Always","Never","If the service has only one process"], 0, "And with an alarm on the slope, so that the net does not hide a new leak."],
  ["m", "Only one of six containers grows. What do you ask first?", ["Whether the others are broken","Whether the collector is faster there","Whether the metric is in MB","What is special about the requests it gets"], 3, "For example long connections or a customer with huge exports."],
  ["o", `start, limit, growth = 200, 400, 80          # MB, MB, bytes per request
room = (limit - start) * 1_000_000 // growth
print(room, round(1000 / 15), round(100_000 / 15 / 3600, 1))`, ["2500 67 1.9","2500000 67 1.9","2500000 15 6.7","200000000 1000 100"], 1, "Room for 2.5 million requests. 1,000 last 67 seconds, 100,000 nearly two hours."],
  ["o", `processes = [dict(own=130, shared=90), dict(own=130, shared=90)]
rss = sum(p["own"] + p["shared"] for p in processes)
pss = sum(p["own"] + p["shared"] / len(processes) for p in processes)
print(rss, pss)`, ["440 350.0","350 440.0","440 440.0","260 180.0"], 0, "The shared part exists only once. RSS counts it twice."],
  ["o", `import gc
class Node:
    def __init__(self): self.me = self
def alive(): return sum(type(o) is Node for o in gc.get_objects())

gc.collect(); gc.disable()
for _ in range(5): Node()
before = alive(); gc.enable(); gc.collect()
print(before, alive())`, ["0 0","5 5","5 0","1 0"], 2, "The reference counts never fall to zero, so only the collector clears them away."],
  ["o", `from functools import lru_cache
@lru_cache(maxsize=2)
def preview(n): return bytes(n)

for n in (10, 20, 10, 30, 20): preview(n)
info = preview.cache_info()
print(info.hits, info.misses, info.currsize)`, ["2 3 2","0 5 2","1 4 3","1 4 2"], 3, "20 was pushed out by 30, since 10 had been used later. The limit counts entries, not bytes."],
  ["o", `series = {}
def inc(**labels):
    key = tuple(sorted(labels.items()))
    series[key] = series.get(key, 0) + 1

for n in range(1000): inc(path=f"/albums/{n}")
a = len(series); series.clear()
for n in range(1000): inc(route="/albums/{id}")
print(a, len(series), sum(series.values()))`, ["1000 1000 1000","1000 1 1000","1 1 1000","1000 1 1"], 1, "Counted just as much, but one entry instead of a thousand."],
  ["o", `values = [200, 201, 199, 320, 321, 319, 320, 410, 411]
jumps = [b - a for a, b in zip(values, values[1:]) if b - a > 50]
print(len(jumps), sum(jumps))`, ["2 211","3 211","2 210","8 211"], 0, "Two jumps of 121 and 90, in between level: stairs."],
  ["o", `def slope(ys):
    n = len(ys); mx, my = (n - 1) / 2, sum(ys) / n
    return sum((x - mx) * (y - my) for x, y in enumerate(ys)) / sum((x - mx) ** 2 for x in range(n))

print(slope([10, 12, 14, 16]), slope([5, 5, 5]), slope([3, 0]))`, ["2.0 5.0 3.0","6.0 0.0 -3.0","2.0 0.0 -3.0","2.0 0.0 3.0"], 2, "MB per hour of the best straight line. For a forecast you need no more."],
  ["o", `import gc
gc.collect(); gc.freeze()
n = gc.get_freeze_count() > 0
inside = [[]]
found = any(o is inside for o in gc.get_objects())
gc.unfreeze()
print(n, found, gc.get_freeze_count())`, ["False True 0","True False 0","True True 1","True True 0"], 3, "Only what existed before is frozen. New objects are looked at as usual."],
  ["o", `import gc
seen = []
gc.callbacks.append(lambda phase, info: seen.append(phase))
gc.collect()
gc.callbacks.clear()
print(seen)`, ["['stop']","['start', 'stop']","[]","['start']"], 1, "Called before and after each pass: subtract the times and write them into a metric."],
  ["o", `from itertools import batched
album = [bytes(5)] * 9                       # nine photos of 5 bytes

in_memory = len(b"".join(album))
streamed = max(sum(map(len, part)) for part in batched(album, 2))
print(in_memory, streamed)`, ["45 10","45 45","10 45","9 2"], 0, "The peak depends on the size of a part and not on that of the album."],
  ["o", `import random
rng = random.Random(1)
without = {1000 for _ in range(12)}
withj = {1000 + rng.randrange(200) for _ in range(12)}
print(len(without), len(withj) > 6)`, ["12 True","1 False","1 True","12 False"], 2, "Without a jitter all twelve end at the same request number."],
  ["o", `import tracemalloc
tracemalloc.start()
keep = [bytes(1000) for _ in range(1000)]
size, peak = tracemalloc.get_traced_memory()
del keep
after, peak2 = tracemalloc.get_traced_memory()
tracemalloc.stop()
print(size > 1_000_000, after < 100_000, peak2 >= size)`, ["True False True","False True True","True True False","True True True"], 3, "Python knows that it is free. What the operating system sees is another number."],
  ["t", "A container of your Python service is killed every few days with OOMKilled. How do you proceed?", "First I protect the customers: a restart after a calculated number of requests or at a memory threshold, orderly and with jitter, and an alarm at 80 percent. Then I look at the curve, over time and over requests. If it flattens out, the limit was simply too small; stairs point to large requests, a straight line to a leak. With PSS per process I find out which one grows. For a leak I count the objects by type twice at an interval or compare two snapshots of tracemalloc, and look for who holds them; if Python sees nothing, a native library may be to blame, and memray helps. After the repair I write a test that repeats the request a thousand times and checks that nothing grows."],
  ["t", "What is the difference between RSS, USS, PSS and the working set?", "RSS is all memory of a process that is in RAM, including pages shared with other processes, so the sum over several processes is too high. USS counts only the pages that belong to the process alone, and is what would become free if it ended. PSS adds to that the shared pages divided by the number of users, so the sum over all processes is right. The working set is a number of the container: the usage of the cgroup without the inactive file cache, and it is what Kubernetes looks at when memory is short. For alarms I use the working set in relation to the limit, for attributing memory to processes PSS or USS, and for Python objects tracemalloc."],
  ["t", "How do you choose max-requests, and what are the disadvantages?", "I calculate how much a process may grow, that is its share of the limit minus its size after warming up, and divide it by the measured growth per request. From this I take a fraction, so that there is room for peaks, and a jitter of about 20 percent, so that processes do not restart together. A value that is too small means permanent restarts with imports, empty caches and new connections, which can be seen in the latency. The main disadvantage is that the leak gets hidden. So I record the slope and the interval between restarts as metrics. With only one process per container the restart leaves a gap, and then the orchestrator should replace the container."],
  ["t", "Why does memory often not go down after a large request?", "Python takes small objects from arenas and can return an arena only when no object in it is alive any more; a few survivors distributed over all arenas are enough to keep them. The C library also keeps freed memory for reuse, and with many threads it uses several memory areas. So the process stays at its high-water mark, although the memory is free for new objects. It is not a leak if the next request of the same size does not raise the mark again. Remedies are streaming instead of loading, limiting the number of large jobs at the same time, moving them to a separate worker that ends afterwards, and for native buffers fewer arenas or another allocator such as jemalloc."],
  ["t", "When and how do you tune the garbage collector in a service?", "Only when measurements show that it matters. With gc.callbacks I record how often full passes run and how long they take, and compare that with the slow requests. If a large stock of long-lived objects is the reason, I call gc.collect and gc.freeze at the end of the start, so that these objects are not examined any more. If passes are too frequent during allocation, I raise the thresholds. Switching the collector off altogether is only possible if there are no cycles or processes restart regularly, and I would then monitor memory closely. The best measure is often to have fewer containers: slots, arrays, or keeping the data outside of the process. After each change I measure p99 and memory again."],
  ["t", "Explain copy-on-write and why it works badly with Python objects.", "After a fork parent and child share all memory pages, and the kernel copies a page only when one of them writes to it. For data that are only read this saves a lot. In CPython, however, the reference count is stored in the object itself, so even assigning an object to a variable is a write, and the garbage collector also writes to the header of containers. So the pages are copied little by little. Freezing before the fork prevents the writes of the collector, immortal objects such as None or small integers have had a fixed count since Python 3.12, and large blocks of data such as arrays have only one counter. So I keep large tables in NumPy arrays or memory-mapped files."],
  ["t", "What are typical leaks in long-running web services?", "Dicts used as a cache without a limit, for example with an entry per user, address or token. Labels in metrics that contain ids or complete paths, since each combination creates a series for ever. lru_cache on methods, which keeps every instance. Lists at module level for the last errors or events. Listeners and callbacks that are never signed off, background tasks that never end, and stored exceptions that keep all local variables through their traceback. WebSocket connections whose entry in a register is not removed after a break. They have in common that the lifetime of the entries is that of the process. I prevent them with limited structures, weak references, tests that repeat a request many times, and by watching the growth per request."],
  ["t", "How do you size the memory limit of a container with several workers?", "I measure the size of a process after warming up under realistic load, not directly after the start. From that comes the base: processes times own memory plus the shared part once. I add the largest requests that can occur at the same time, and the room for growth until the planned restart, plus about a quarter of reserve. For memory I set request and limit equal, so that the machine is not overbooked and behaviour can be predicted. An alarm at 80 percent and a forecast from the slope give time to react. If the largest requests dominate the result, I would rather stream them or move them to a worker of their own than give all containers the memory."],
  ["t", "What does preload bring, and which traps does it have?", "With preload the master imports the application once and then forks the workers, so the start is faster and pages that nobody writes to are shared. With gc.freeze directly before the fork more of it stays shared. The saving grows with the number of workers per container. The traps: everything opened during import is inherited, so database connections and sockets would be used by several processes at once; they have to be opened after the fork. Threads do not exist in the child, but their locks may remain locked. Random generators that were seeded before start in the same state. And a reload signal does not load new code, because the master already has the old one in memory."],
  ["t", "A colleague wants to call gc.collect() after every request. What do you say?", "That is mostly expensive and hardly useful. Objects without cycles disappear at once through reference counting, so there is nothing to do for the collector. A full pass examines all living containers, and with a large application that takes tens or hundreds of milliseconds, in which no other request is processed. It does not help against a real leak either, since objects that are still referenced are not collected. If memory is really reduced by it, there are many cycles, and it is better to find and break them, for example with weak references. If the process stays large in spite of collecting, it is the high-water mark or a leak. I would measure first with gc.callbacks and draw the curve over requests."],
  ["c", "A cache with a byte limit", "Write `ByteCache(limit)` with `get(key)` (value or None), `put(key, value)` and the attribute `used` (sum of `len(value)`). If the limit is exceeded, the entry that has not been used for the longest time goes, until it fits. `get` and `put` count as use. A value larger than the whole limit is not stored; if the key existed, the old value goes. Overwriting must not count the size twice.", `class ByteCache:
    def __init__(self, limit):
        self.limit, self.used, self.data = limit, 0, {}
    def get(self, key):
        return self.data.get(key)
    def put(self, key, value):
        self.data[key] = value
        self.used += len(value)`, `c = ByteCache(10)
c.put("a", b"1234"); c.put("b", b"1234")
assert c.used == 8 and c.get("a") == b"1234"
c.put("c", b"123")
assert c.get("b") is None and c.get("a") and c.get("c") and c.used == 7, "b had not been used for the longest time"
c.put("a", b"12"); assert c.used == 5, "do not count twice"
c.put("d", b"12345"); assert c.used == 10 and c.get("c") and c.get("a")
c.put("e", b"x" * 11); assert c.get("e") is None and c.used == 10, "too large for everybody"
c.put("d", b"x" * 11); assert c.get("d") is None and c.used == 5, "the old value goes too"
c.put("f", b"x" * 10); assert c.used == 10 and c.get("a") is None and c.get("f")
z = ByteCache(3); z.put("empty", b""); assert z.get("empty") == b"" and z.used == 0`, `from collections import OrderedDict

class ByteCache:
    def __init__(self, limit):
        self.limit, self.used, self.data = limit, 0, OrderedDict()

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        if key in self.data:
            self.used -= len(self.data.pop(key))
        if len(value) > self.limit:
            return
        self.data[key] = value
        self.used += len(value)
        while self.used > self.limit:
            self.used -= len(self.data.popitem(last=False)[1])`],
  ["c", "What does the curve say?", "Write `diagnose(points)`. `points` is a list of `(requests, MB)`, sorted by requests, with at least 4 points. Look only at the second half (from index `len // 2`). Fit the best straight line (least squares) there. If a single step in the whole curve is larger than 50 MB, return `(\"stairs\", 0)`. If the line grows by less than 1 byte per request, return `(\"ok\", 0)`, otherwise `(\"leak\", growth)` with the growth in bytes per request as a rounded int. 1 MB = 1,000,000 bytes.", `def diagnose(points):
    growth = (points[-1][1] - points[0][1]) * 1_000_000 / (points[-1][0] - points[0][0])
    return ("leak", round(growth))`, `line = [(n * 100_000, 200 + 8 * n) for n in range(12)]
assert diagnose(line) == ("leak", 80), diagnose(line)
warm = [(n * 100_000, 200 + min(n, 4) * 30) for n in range(12)]
assert diagnose(warm) == ("ok", 0), "warming up is no leak"
stairs = [(n * 100_000, 200 + (120 if n > 7 else 0)) for n in range(12)]
assert diagnose(stairs) == ("stairs", 0)
zig = [(n * 100_000, 200 + 8 * n + (3 if n % 2 else -3)) for n in range(40)]
kind, growth = diagnose(zig); assert kind == "leak" and 75 <= growth <= 85, growth
uneven = [(0, 100), (10_000, 101), (500_000, 150), (1_000_000, 200)]
assert diagnose(uneven) == ("leak", 100), "the distance in requests counts, not the number of points"
assert diagnose([(n * 1000, 300 - n) for n in range(10)]) == ("ok", 0), "falling is fine"`, `def diagnose(points):
    if any(b[1] - a[1] > 50 for a, b in zip(points, points[1:])):
        return ("stairs", 0)
    half = points[len(points) // 2:]
    mx = sum(x for x, _ in half) / len(half)
    my = sum(y for _, y in half) / len(half)
    slope = sum((x - mx) * (y - my) for x, y in half) / sum((x - mx) ** 2 for x, _ in half)
    growth = slope * 1_000_000
    return ("leak", round(growth)) if growth >= 1 else ("ok", 0)`],
  ["c", "Who becomes more?", "Write the class `Watch(classes)` for finding leaks. `snapshot()` counts the living instances of exactly these classes with `gc.get_objects()` after a `gc.collect()`, and stores the result. `growing(times)` returns the names of those classes whose number has risen in each of the last `times` steps between snapshots, sorted by total growth over these steps, largest first (ties by name). With too few snapshots the result is `[]`. The watch must not keep the objects alive.", `import gc
class Watch:
    def __init__(self, classes):
        self.classes, self.shots = classes, []
    def snapshot(self):
        self.shots.append([o for o in gc.get_objects() if type(o) in self.classes])
    def growing(self, times):
        return [c.__name__ for c in self.classes]`, `import weakref
class Visit: pass
class Order: pass
class Album: pass
class Special(Visit): pass
w = Watch([Album, Order, Visit])
visits, orders, albums = [], [], []
assert w.growing(1) == []
w.snapshot()
for i in range(3):
    visits += [Visit() for _ in range(5)]; orders += [Order() for _ in range(2)]
    albums = [Album() for _ in range(3 if i != 1 else 1)]
    extra = Special()
    v = Visit(); v.me = v; del v
    w.snapshot()
assert w.growing(3) == ["Visit", "Order"], w.growing(3)
assert w.growing(1) == ["Visit", "Album", "Order"], w.growing(1)
assert w.growing(4) == [], "too few snapshots"
ref = weakref.ref(visits[0]); visits.clear(); w.snapshot()
assert ref() is None, "the watch keeps objects alive"
assert w.growing(1) == []`, `import gc
from collections import Counter

class Watch:
    def __init__(self, classes):
        self.classes, self.shots = list(classes), []

    def snapshot(self):
        gc.collect()
        wanted = set(self.classes)
        self.shots.append(Counter(type(o) for o in gc.get_objects() if type(o) in wanted))

    def growing(self, times):
        if len(self.shots) < times + 1:
            return []
        last = self.shots[-times - 1:]
        found = [(last[-1][c] - last[0][c], c.__name__) for c in self.classes
                 if all(b[c] > a[c] for a, b in zip(last, last[1:]))]
        return [name for _, name in sorted(found, key=lambda f: (-f[0], f[1]))]`],
],
/* == end gc-memory-services == */
/* == incident-python == */
'incident-python': [
  ["m", "What does the leader of an incident do?", ["Decide, distribute tasks, keep the overview, and type no commands","Search for the mistake alone","Restart all servers","Write the postmortem during the incident"], 0, "Whoever examines has no overview, and whoever has the overview does not examine."],
  ["m", "What is done before a restart if it takes only half a minute?", ["Informing the press","Saving evidence: a dump of the stacks and the metrics","Finding the cause","Updating the packages"], 1, "After the restart it is gone, and the incident will come again."],
  ["m", "An hour ago there was a deployment, now everything is slow. What do you do first?", ["Look for the proof that it was the deployment","Wait whether it settles","Roll it back and understand afterwards","Add more servers"], 2, "Help first. Most incidents follow a change by less than a day."],
  ["m", "CPU is low, the answers are slow. What does this mean?", ["The service calculates too much","The CPU is broken","Too few users","The service is waiting for something"], 3, "For a connection, a lock, a partner, or because the loop is held up."],
  ["m", "An async service does not even answer `/health`, CPU 3 %. What is the most likely cause?", ["A blocking call in an `async def`","An empty pool","A slow query with `await`","Too many log lines"], 0, "All requests share one thread. If one blocks, all of them stand."],
  ["m", "Why does `requests.get` in an `async def` do so much harm?", ["It is forbidden and raises an exception","It stops the whole event loop until the answer is there","It uses 100 % CPU","It opens too many connections"], 1, "Without a time limit perhaps for minutes."],
  ["m", "What does `py-spy dump --pid 1` show?", ["The memory by type","The requests of the last hour","What each thread of the running process is doing at this moment","The open files"], 2, "From outside, without a restart and without preparation in the program."],
  ["m", "Why do you take three dumps at intervals?", ["Only what is at the top each time is really stuck","One is always wrong","The first starts the program","To calculate an average time"], 0, "A single one may catch a chance moment."],
  ["m", "Which command of Python 3.14 shows who waits for whom among the tasks of a process?", ["`python -m trace PID`","`python -m tasks PID`","`python -m await PID`","`python -m asyncio pstree PID`"], 3, "`ps` prints the flat list, `pstree` the tree."],
  ["m", "What is the lag of the event loop?", ["The time a request needs","How much later than planned a sleeping task is woken up","The distance to the database","The time until the loop ends"], 1, "If it exceeds half a second, something is blocking. A good alarm."],
  ["m", "Only pages with the database hang, each for exactly 30 seconds. What does the round number point to?", ["A slow disk","A leak","A time limit, here for waiting for a free connection","A cron job"], 2, "The pool is empty, and everybody waits until the limit."],
  ["m", "What does `idle in transaction` in `pg_stat_activity` mean?", ["A connection is keeping a transaction open and does nothing","The database is being restarted","A query is calculating","The connection is free in the pool"], 0, "Somebody has not given it back, or is waiting for something else in the middle of it."],
  ["m", "How do you make sure that a connection always returns to the pool?", ["With a larger pool","With `gc.collect()`","With `putconn` as the last line of the function","With `with pool.connection() as conn:`"], 3, "Also after an exception, a `return` or a cancellation."],
  ["m", "Containers die one after the other, and each new one dies faster. What do you do first?", ["Start memray in all of them","Buy time: more memory or containers, and keep one aside as evidence","Wait","Switch off the monitoring"], 1, "Then examine the one that gets no more traffic."],
  ["m", "The process has 900 MB, `tracemalloc` shows 100. Where is the rest?", ["In the garbage collector","On the disk","Probably in a library written in C","In the other container"], 2, "tracemalloc sees only what goes through Python’s allocators."],
  ["m", "The app repeats 3 times, the service 3 times. How many calls to the partner can one order become?", ["9","3","6","27"], 0, "Levels multiply. So repeat at one of them only."],
  ["m", "What is a retry budget?", ["Money for more servers","The number of attempts per user and day","The time limit of a call","A limit for the share of repeated calls, for example 10 % of all"], 3, "So repetitions cannot multiply the load in an outage."],
  ["m", "How should a cause appear in a postmortem?", ["“Tom was careless”","“Review and linter let a call without a time limit through”","“Bad luck”","“It will not happen again”"], 1, "Without blame: how was it possible, and what must change?"],
  ["m", "What does a useful measure in a postmortem need?", ["At least one page of text","The approval of the boss","A name, a date, and something you can check","A new tool"], 2, "“Be more careful” is none."],
  ["m", "For what should an alarm wake somebody?", ["If customers feel it: error rate or p95 of important addresses","If CPU is above 80 %","For each exception","For each deployment"], 0, "A full CPU with quick answers is no emergency."],
  ["o", `import asyncio, time
async def bad(): time.sleep(0.05); return "a"
async def good(): await asyncio.sleep(0.05); return "b"

async def main():
    start = time.perf_counter()
    await asyncio.gather(*(good() for _ in range(10)))
    a = time.perf_counter() - start; start = time.perf_counter()
    await asyncio.gather(*(bad() for _ in range(10)))
    print(a < 0.3, time.perf_counter() - start > 0.45)
asyncio.run(main())`, ["False True","True True","True False","False False"], 1, "Ten that wait properly need as long as one. Ten that block need ten times as long."],
  ["o", `def suspect(cpu, health_ok, seconds):
    if cpu > 0.9: return "calculating"
    if not health_ok: return "loop blocked"
    if seconds in (5, 30, 60): return "time limit"
    return "partner"

print(suspect(0.03, False, 25), "|", suspect(0.04, True, 30), "|", suspect(0.98, False, 9))`, ["loop blocked | time limit | calculating","loop blocked | time limit | loop blocked","partner | time limit | calculating","time limit | loop blocked | calculating"], 0, "With a full CPU `/health` may be silent too, but then something is calculating."],
  ["o", `class Pool:
    def __init__(self, n): self.free = n
    def get(self): self.free -= 1
    def put(self): self.free += 1

def voucher(pool, valid):
    pool.get()
    if not valid: raise ValueError
    pool.put()

pool = Pool(3)
for valid in (True, False, True, False):
    try: voucher(pool, valid)
    except ValueError: pass
print(pool.free)`, ["3","-1","1","0"], 2, "Every exception costs one connection for ever."],
  ["o", `from contextlib import contextmanager
log = []
@contextmanager
def connection():
    log.append("get")
    try: yield
    finally: log.append("put")

def work():
    with connection(): return log.append("work")
work()
print(log)`, ["['get', 'work']","['get', 'put', 'work']","['work', 'get', 'put']","['get', 'work', 'put']"], 3, "Also with a `return` in the middle, `finally` gives back."],
  ["o", `app, service, orders = 3, 3, 60
print(orders * app * service, orders * (1 + 0.1))`, ["360 66.0","540 66.0","540 60.1","180 66.0"], 1, "Without a budget ninefold load in an outage, with one 10 % more."],
  ["o", `def delays(base, attempts, cap): return [min(cap, base * 2 ** n) for n in range(attempts)]

print(delays(0.5, 6, 8))`, ["[0.5, 1.0, 2.0, 4.0, 8, 8]","[0.5, 1.0, 1.5, 2.0, 2.5, 3.0]","[1.0, 2.0, 4.0, 8, 8, 8]","[0.5, 1.0, 2.0, 4.0, 8.0, 16.0]"], 0, "Growing distances with an upper limit. In reality with chance as well."],
  ["o", `from datetime import datetime
t = {k: datetime.strptime(v, "%H:%M") for k, v in dict(begin="17:32", noticed="17:40", over="17:49").items()}
def minutes(a, b): return (t[b] - t[a]).seconds // 60

print(minutes("begin", "noticed"), minutes("noticed", "over"), minutes("begin", "over"))`, ["8 9 9","9 8 17","8 9 17","40 49 32"], 2, "The first number falls with a better alarm, the second with practice and a quick rollback."],
  ["o", `minutes = 30 * 24 * 60
print([round(minutes * (1 - a), 1) for a in (0.99, 0.999, 0.9999)])`, ["[43.2, 4.3, 0.4]","[720.0, 72.0, 7.2]","[14.4, 1.4, 0.1]","[432.0, 43.2, 4.3]"], 3, "Minutes of outage allowed per month. An hour on a Friday already breaks 99.9 %."],
  ["o", `dumps = [["recv_into", "get", "order"], ["recv_into", "get", "order"], ["loads", "order"]]
from collections import Counter
print(Counter(d[0] for d in dumps).most_common(1), set.intersection(*map(set, dumps)))`, ["[('order', 3)] {'get'}","[('recv_into', 2)] {'order'}","[('recv_into', 3)] {'order'}","[('loads', 1)] {'recv_into'}"], 1, "`order` is in all three dumps, and two of three times it is waiting for the network."],
  ["o", `state, failures, log = "closed", 0, []
for ok in (True, False, False, False, True):
    if state == "open": log.append("skip"); continue
    failures = 0 if ok else failures + 1
    log.append("ok" if ok else "fail")
    if failures == 3: state = "open"
print(log)`, ["['ok', 'fail', 'fail', 'fail', 'skip']","['ok', 'fail', 'fail', 'fail', 'ok']","['ok', 'fail', 'fail', 'skip', 'skip']","['ok', 'fail', 'skip', 'skip', 'skip']"], 0, "After three failures in a row the circuit breaker no longer asks at all."],
  ["o", `import asyncio
async def rate():
    try:
        async with asyncio.timeout(0.02): await asyncio.sleep(1); return "new"
    except TimeoutError: return "this morning's"

print(asyncio.run(rate()))`, ["new","TimeoutError","this morning's","None"], 2, "A time limit and an answer for this case: the partner’s trouble does not become yours."],
  ["o", `changes = [("Mon", "config"), ("Thu", "library"), ("Fri", "deploy")]
incident = "Fri"
order = ["Mon", "Tue", "Wed", "Thu", "Fri"]
near = [what for day, what in changes if order.index(incident) - order.index(day) <= 1]
print(near[::-1])`, ["['library', 'deploy']","['deploy', 'library', 'config']","['deploy']","['deploy', 'library']"], 3, "Look at the latest change first, then at the one before."],
  ["t", "Your async service hangs, but CPU is at 3 percent. How do you proceed?", "First I check whether a simple address without a database answers. If it does not, the event loop is blocked. I save the evidence with py-spy dump, three times at short intervals, and look for the line of our own code at the top of each. Then I help the customers: roll back if there was a deployment, otherwise switch off the function or restart. The cause is typically a blocking call such as requests.get, time.sleep or a synchronous database driver in an async function. The repair is an asynchronous client or asyncio.to_thread, always with a time limit and a fallback. As prevention I add a metric for the lag of the loop with an alarm, and linter rules for blocking calls."],
  ["t", "How do you recognise an exhausted connection pool, and what are possible causes?", "Everything that needs the database is slow, and the rest is quick. The requests end after a constant time, exactly the waiting limit of the pool, with an error that says no connection could be obtained. The database itself has little to do. In pg_stat_activity I see the connections of the service: if they are idle in transaction, the code has borrowed them and does not return them, for example after an exception without with, or because it calls a partner in the middle of a transaction. If they are active, slow queries or locks are the reason. The pool can also be too small for the load, which I check with Little’s law. The repair is with blocks, short transactions and short limits, and not simply a larger pool."],
  ["t", "Describe the order in which you act during an incident.", "First somebody takes the lead, and a channel is opened in which everything is noted with the time. Then we estimate who is affected and how badly, and inform the customers. Before changing anything we quickly save evidence: stack dumps, metrics, a container taken out of the traffic. Next comes mitigation: roll back the last change, switch off a function, restart, or let in less load. Only one change at a time, and announced in the channel. When the customers are helped, we look for the cause calmly. Finally there is a postmortem within a few days with the timeline, several causes and a few measures with names and dates. The most frequent mistake is to look for the cause while customers are waiting."],
  ["t", "What is a retry storm, and how do you prevent it?", "If a service becomes slow, clients repeat their requests. When several levels repeat, the attempts multiply, for example three times three, and the load rises exactly when capacity is lowest. Even after the original cause has gone, the repeated requests keep the system overloaded, so it does not recover by itself. To end it I have to take away load, for example by refusing a part of the requests. For prevention, repeat at only one level, only for errors that may pass, and only for operations that are safe to repeat. The distances grow and contain chance, there is a budget for the share of repetitions, and a circuit breaker stops the calls after several failures. Bounded queues and early refusal help as well."],
  ["t", "What belongs in a postmortem, and what does blameless mean?", "It contains the effect on customers in numbers, a timeline from the beginning to the end, the causes and contributing circumstances, what went well or was luck, and measures. Every measure has a responsible person, a date and a check, and there are only a few that really get done. Blameless means that we ask how the system made the mistake possible and not who made it. The person acted sensibly with the knowledge they had. If people have to fear consequences, they hide information, and the organisation learns nothing. Instead of telling someone to be careful, we change the pipeline, the defaults or the alarms so that the same mistake is caught or does less harm."],
  ["t", "How do you prepare a Python service so that you can examine it in an emergency?", "py-spy is available, either in the image or in a debug container, and the permission to attach has been clarified and tried out. faulthandler is registered for a signal, so that a dump of all stacks goes to the log. The metrics contain the lag of the event loop, waiting time and use of the connection pools, memory, requests under way and the duration of calls to partners. Logs are structured and carry a trace id. Each instance shows its version and the time of its deployment. There is a rollback with one command that everybody on call may use, and switches for risky functions. Finally we practise regularly on the test system, since permissions and runbooks go out of date."],
  ["t", "A container is in a crash loop with OOMKilled during the main season. What do you do?", "The first aim is time. I raise the memory limit or the number of containers, or lower the number of requests after which workers restart, since a dying container passes its load to the others and speeds up their end. At the same time I take one container out of the traffic by changing its label, so that it stays alive for examination. I look at what has changed in the last days, including the versions of dependencies, and roll that back on suspicion. In the isolated container I compare the number of objects by type and what tracemalloc sees with the resident memory; if there is a large difference, native memory is the reason, and memray helps. After that come repair, test and postmortem."],
  ["t", "Which alarms do you set up for a web service, and which not?", "I alarm on what customers feel: the share of errors and the p95 of the important addresses, measured against a goal, preferably as the speed at which the error budget is used up. That wakes somebody, and for each such alarm there is a short runbook. In addition there are a few early signs that give time to act: memory with a forecast, the age of the queue, the waiting time for connections, the lag of the event loop, the expiry of certificates. They create a ticket or a message during the day. I do not wake anybody for a high CPU alone, single exceptions or a restarted container, as long as customers notice nothing. Alarms that are ignored regularly are deleted or changed."],
  ["t", "When is a restart the right reaction and when does it do harm?", "A restart is right if it brings customers a quick improvement, for example with lost connections, a blocked process or high memory, and if I have saved evidence beforehand. I do it one after the other, so that the rest carries the load. It does harm when the load is the problem: starting costs CPU, caches are empty, and all connections are opened again at once, so the remaining processes become even more overloaded. It also does harm when it destroys the only trace of a rare mistake, or cuts long-lived connections and running jobs that are not idempotent. And a restart is no repair. If it is needed more than once, the cause belongs on the list with a date."],
  ["t", "How do you prevent the failure of a partner from bringing down your own service?", "Every call has a time limit that fits our own response time, and there is a limited number of calls to this partner at the same time, so that it cannot occupy all places. Repetitions happen only with growing random distances and a budget. After several failures a circuit breaker opens, and calls are answered at once without asking. For this case there is a prepared answer: a stored value, a reduced page, or accepting the order and finishing it later through a queue. No transaction or connection is held during the call. In load tests and drills the stand-in of the partner is made slow deliberately, since slowness does more harm than a clear failure. And a metric per partner shows whose fault it is."],
  ["c", "The budget for repetitions", "Write the class `RetryBudget(share, minimum=1)`. `request()` counts a normal request. `may_retry()` returns True and counts a repetition if the repetitions including this one do not exceed `max(minimum, share × requests)`, otherwise False. `tick()` is called at the end of each period and halves both counters (rounded down), so that the past slowly loses its weight.", `class RetryBudget:
    def __init__(self, share, minimum=1):
        self.share, self.minimum = share, minimum
        self.requests = self.retries = 0
    def request(self):
        self.requests += 1
    def may_retry(self):
        self.retries += 1
        return True
    def tick(self):
        self.requests = self.retries = 0`, `b = RetryBudget(0.1)
assert b.may_retry() is True and b.may_retry() is False, "one is always allowed"
b = RetryBudget(0.1)
for _ in range(100): b.request()
assert sum(b.may_retry() for _ in range(50)) == 10
assert b.retries == 10, "refused ones do not count"
b.tick(); assert (b.requests, b.retries) == (50, 5)
assert sum(b.may_retry() for _ in range(50)) == 0
for _ in range(50): b.request()
assert sum(b.may_retry() for _ in range(50)) == 5
c = RetryBudget(0.5, minimum=0); assert c.may_retry() is False
c.request(); assert c.may_retry() is False, "0.5 is less than 1"
c.request(); assert c.may_retry() is True
for _ in range(20): c.tick()
assert (c.requests, c.retries) == (0, 0)`, `class RetryBudget:
    def __init__(self, share, minimum=1):
        self.share, self.minimum = share, minimum
        self.requests = self.retries = 0

    def request(self):
        self.requests += 1

    def may_retry(self):
        if self.retries + 1 > max(self.minimum, self.share * self.requests):
            return False
        self.retries += 1
        return True

    def tick(self):
        self.requests //= 2
        self.retries //= 2`],
  ["c", "The pool that names the culprit", "Write `Pool(size)` with `connection(who)`, a context manager that lends a number (`0 … size-1`, the smallest free one). If all are lent, it raises `PoolEmpty` with a text that contains the names of all who keep one, sorted, joined by `\", \"`. The connection comes back in any case, also after an exception, which must pass through. `report()` returns a dict `{who: number of connections}` of those currently lent.", `from contextlib import contextmanager
class PoolEmpty(Exception): pass
class Pool:
    def __init__(self, size):
        self.free, self.lent = list(range(size)), {}
    @contextmanager
    def connection(self, who):
        n = self.free.pop()
        self.lent[n] = who
        yield n
        self.free.append(n)
    def report(self):
        return self.lent`, `pool = Pool(2)
with pool.connection("order") as a:
    assert a == 0
    with pool.connection("album") as b:
        assert b == 1 and pool.report() == {"order": 1, "album": 1}
        try:
            with pool.connection("voucher"): assert False, "there is none left"
        except PoolEmpty as error: assert str(error) == "album, order", error
    assert pool.report() == {"order": 1}
for _ in range(5):
    try:
        with pool.connection("voucher"): raise ValueError("invalid")
    except ValueError as error: assert str(error) == "invalid"
assert pool.report() == {}, "lost after an exception"
with pool.connection("a") as x, pool.connection("a") as y: assert (x, y) == (0, 1) and pool.report() == {"a": 2}
def early():
    with pool.connection("early") as n: return n
assert early() == 0 and early() == 0 and pool.report() == {}`, `from collections import Counter
from contextlib import contextmanager

class PoolEmpty(Exception):
    pass

class Pool:
    def __init__(self, size):
        self.free, self.lent = set(range(size)), {}

    @contextmanager
    def connection(self, who):
        if not self.free:
            raise PoolEmpty(", ".join(sorted(self.lent.values())))
        n = min(self.free)
        self.free.remove(n)
        self.lent[n] = who
        try:
            yield n
        finally:
            del self.lent[n]
            self.free.add(n)

    def report(self):
        return dict(Counter(self.lent.values()))`],
  ["c", "Read three dumps", "`py-spy` prints stacks like `    get (requests/api.py:73)`, innermost first, under lines such as `Thread 0x1 (active): \"MainThread\"`. Write `stuck(dumps, prefix=\"shop\")`. `dumps` is a list of such texts. Look at the thread `\"MainThread\"` only. Return `(function, \"file:line\")` of the **innermost** line whose file begins with `prefix` if it is the same in all dumps, otherwise None. Without such a line in one of the dumps the result is None too.", `def stuck(dumps, prefix="shop"):
    for line in dumps[0].splitlines():
        if prefix in line:
            return line.split()[0], line.split()[1]`, `def dump(*main, other=()):
    lines = ['Process 1: python -m shop', 'Python v3.14.2', '', 'Thread 0x9 (idle): "worker"', *("    " + o for o in other),
             'Thread 0x1 (active): "MainThread"', *("    " + m for m in main)]
    return "\\n".join(lines)
bad = ("recv_into (socket.py:719)", "get (requests/api.py:73)", "fetch (shop/rate.py:12)", "order (shop/main.py:88)")
assert stuck([dump(*bad)] * 3) == ("fetch", "shop/rate.py:12"), stuck([dump(*bad)] * 3)
other = ("loads (json/__init__.py:352)", "show (shop/main.py:40)")
assert stuck([dump(*bad), dump(*other), dump(*bad)]) is None, "a chance moment"
assert stuck([dump(*bad), dump("select (selectors.py:452)")]) is None
assert stuck([dump("select (selectors.py:452)", other=("run (shop/jobs.py:5)",))] * 2) is None, "only the main thread"
x = "<lambda> (shop/main.py:7)"
assert stuck([dump(x, other=("wait (shop/a.py:1)",))] * 2) == ("<lambda>", "shop/main.py:7")
y = "call (other/shop.py:7)"; assert stuck([dump(y)]) is None, "begins with the prefix"
late = dump(*bad) + '\\nThread 0x5 (idle): "timer"\\n    tick (shop/timer.py:3)'
assert stuck([late] * 2) == ("fetch", "shop/rate.py:12")`, `import re

def innermost(text, prefix):
    main = False
    for line in text.splitlines():
        if line.startswith("Thread "):
            main = line.endswith('"MainThread"')
        elif main and (m := re.fullmatch(r"\\s+(\\S+) \\((.+:\\d+)\\)", line)) and m[2].startswith(prefix):
            return m[1], m[2]
    return None

def stuck(dumps, prefix="shop"):
    found = {innermost(text, prefix) for text in dumps}
    return found.pop() if len(found) == 1 else None`],
],
/* == end incident-python == */
};
