import { lesson } from '../mk.js';

export default {
/* == load-testing-python == */
'load-testing-python': lesson({
  min: 36,
  learn: ["Say what a load test is meant to answer before you start it","Write a realistic scenario with Locust","Tell the closed model from the open one, and choose","Avoid the mistake that hides the worst waiting times","Read throughput, percentiles and errors together","Put a small load test with limits into the pipeline"],
  met: ["Input", "Operation", "Result"],
  boxes: [["users","The users","user","they come and wait"],["gen","The generator","bolt","Locust: plays the users"],["service","The service","server","the photo lab"],["result","The result","chart","throughput, waiting time, errors"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The first of December", h: "How many orders can we take?", 
      p: ["The photo lab has booked an advertisement on television for the first of December. Last year there was none, and at eleven in the morning everything stood still all the same: 300 orders per minute, answers after 40 seconds, then only errors. Afterwards somebody doubled the number of servers, and it did not help. This year the boss wants to know beforehand: *how many orders per minute can we take, and what breaks first?* Nobody can answer that by reading the code.",
          "A **load test** answers it. A program plays hundreds of customers who look at albums, upload pictures and order, and you watch what the service does. It sounds simple, and the first attempt nearly always gives a wrong and comforting result: the scenario was too friendly, the generator was the bottleneck, or the worst waiting times were not measured at all. This lesson shows how to do it properly, with **Locust**, in which the customers are written in Python."],
      c: ["key","A load test answers a question in numbers. Write the question down first: how many per minute, how fast, with how many errors?"], on: ["service"], o: {"mem":{"l":"The first of December","c":["300 orders per minute","twice as many servers","still 40 seconds: the bottleneck was somewhere else"],"hl":[2]}},
      f: [["service","mem","good","twice as many servers"]], note: "“600 orders per minute, 95 % under 500 ms, fewer than 0.1 % errors”", m: ["300 orders per minute","twice as many servers","still 40 seconds: the bottleneck was somewhere else"] },
    { tag: "THEORY", n: "Three numbers", h: "What do you measure?", 
      p: ["**Throughput** is what gets done: finished requests per second. **Latency** is how long one request takes, from the sending to the last byte of the answer. **Errors** are answers that are none: a status of 500, a broken connection, a time limit, and also a 200 whose content is wrong. You always need all three. A service that refuses everything at once has a wonderful latency. A service that answers one customer perfectly has no throughput.",
          "There is a fourth number inside the service: **how full** is it? CPU, connections to the database, threads, the length of the queue. While the load rises, throughput rises with it at first, and latency remains nearly the same. Then something is full. From there on throughput stays flat, and every additional request only makes the queue longer, so latency climbs steeply. This bend is what you are looking for. Its height is your capacity, and the thing that is full there is your bottleneck."],
      c: ["key","Throughput, latency, errors: only together do they mean something. Look for the bend, and for what is full there."], on: ["result"], o: {"mem":{"l":"Three numbers","c":["100 → 200 → 400 users","80, 160, 170 requests per second","the bend lies at about 170"],"hl":[2]}},
      f: [["result","mem","good","80, 160, 170 requests per second"]], note: "throughput flat + latency climbing = something is full", m: ["100 → 200 → 400 users","80, 160, 170 requests per second","the bend lies at about 170"] },
    { tag: "CONCEPT", n: "A customer in Python", h: "What does a Locust file look like?", 
      p: ["In Locust you describe *one* customer as a class. `class Customer(HttpUser)` has methods with the decorator `@task`, and `@task(10)` is chosen ten times as often as `@task(1)`. `wait_time = between(2, 8)` is the pause between two tasks, because people read. `on_start` runs once for each customer, for example to log in. `self.client` works like `requests` and in addition measures each call. Start it with `locust -f locustfile.py`, and a web page shows curves, or with `--headless -u 500 -r 20 -t 10m` without a page.",
          "Hundreds of such customers run in *one* process, as greenlets of the library **gevent**: while one waits for an answer, others go on. Two details matter. Give addresses with a number a common name, `name=\"/albums/[id]\"`, otherwise you get ten thousand lines of statistics with one entry each. And with `catch_response=True` you decide yourself what counts as a failure, since an error page with the status 200 would otherwise be a success."],
      c: ["key","One class = one customer: `@task` with weights, `wait_time` as pause, `name=` for groups of addresses."], on: ["gen"], o: {"mem":{"l":"A customer in Python","c":["@task(10) look at albums, @task(1) order","1,100 tasks","about 1,000 times looking, 100 orders"],"hl":[2]}},
      f: [["gen","mem","good","1,100 tasks"]], note: "locust -f locustfile.py --headless -u 500 -r 20 -t 10m --host https://staging.lab.example", m: ["@task(10) look at albums, @task(1) order","1,100 tasks","about 1,000 times looking, 100 orders"] },
    { tag: "THEORY", n: "The closed model", h: "What does a customer do while the answer is missing?", 
      p: ["A customer in Locust sends, **waits for the answer**, pauses and sends again. So there are never more than 500 requests on their way with 500 customers. That is called the **closed** model, and it has a remarkable property: if the service gets slower, the customers automatically send less. A simple formula tells you how much: *throughput = customers ÷ (answering time + pause)*. With 500 customers, a pause of 5 seconds and answers in 0.2 seconds that is 96 per second.",
          "If an answer now takes 5 seconds, only 50 per second are sent. The load has halved just when things became difficult! The closed model therefore brakes itself, and a service looks more stable than it is. For some systems that is right: 200 employees with one program each, or 30 workers that take from a queue. There really is a fixed number, and each one waits. For a website that everybody can call, it is wrong."],
      c: ["key","Closed: a fixed number of customers, each waits. If the service gets slow, the load falls by itself."], on: ["users"], o: {"mem":{"l":"The closed model","c":["500 customers, pause 5 s, answer 0.2 s","the answer now takes 5 s","96 → 50 requests per second"],"hl":[2]}},
      f: [["users","mem","good","the answer now takes 5 s"]], note: "throughput = customers / (response time + think time)", m: ["500 customers, pause 5 s, answer 0.2 s","the answer now takes 5 s","96 → 50 requests per second"] },
    { tag: "PROBLEM", n: "The open model", h: "Who tells the television audience to wait?", 
      p: ["On the first of December new people arrive every second, and **they know nothing about each other**. Whether the shop is slow at the moment is of no interest to the one who is just now clicking for the first time. The number of arrivals is fixed from outside, say 60 per second. That is the **open** model. If the service manages only 50, there are 10 more waiting after one second, 600 after a minute, and the waiting time has grown to 12 seconds. It does not settle anywhere. It grows until something breaks.",
          "That is why real services do not get “a bit slow” but fall over. A test in the closed model does not show it. In Locust you come close to the open model with `constant_throughput(0.1)`, at most one task in ten seconds per customer, and **many more customers than needed**, so that enough are free to keep the rate even when answers are slow. Other tools, such as k6 with *arrival rate* or Vegeta, send at a fixed rate from the start."],
      c: ["warn","Public websites are open: arrivals do not depend on your speed. Above capacity the queue grows without end."], bad: ["users"], o: {"mem":{"l":"The open model","c":["60 arrive per second, 50 are done","after one minute","600 are waiting, about 12 seconds each"],"hl":[2]}},
      f: [["users","mem","bad","after one minute"]], note: "wait_time = constant_throughput(0.1)   # 1,000 users → up to 100 tasks per second", m: ["60 arrive per second, 50 are done","after one minute","600 are waiting, about 12 seconds each"] },
    { tag: "PROBLEM", n: "What was not measured", h: "Why was the test so good and the day so bad?", 
      p: ["Ten customers send one request per second each. The database stands still for ten seconds. In the closed test each of the ten has **one** request on its way at this time and waits: ten slow measurements. The other 90 requests that should have been sent in these ten seconds were never sent, so they are missing in the statistics. In reality 100 people would have waited. The report says “99 % faster than 200 ms” or something similarly pleasant, although the shop was dead for ten seconds.",
          "This is called **coordinated omission**: the generator and the service agree, without intending to, not to measure at the bad moments. There are two remedies. Send at a fixed rate, whatever happens. And measure from the moment at which the request **should** have been sent, not from the one at which it finally was. The program `models.py` plays the same standstill for both models. The code of the service is the same, and only the way of asking differs."],
      c: ["warn","A generator that waits does not measure the bad moments. Fixed rate, and measure from the planned time of sending."], bad: ["result"], o: {"mem":{"l":"What was not measured","c":["standstill of 10 s, 10 requests per second planned","closed: 10 slow ones, open: 100","same service, two reports"],"hl":[2]}},
      f: [["result","mem","bad","closed: 10 slow ones, open: 100"]], note: "latency = finished − planned      # not: finished − sent", m: ["standstill of 10 s, 10 requests per second planned","closed: 10 slow ones, open: 100","same service, two reports"] },
    { tag: "CONCEPT", n: "Realistic customers", h: "What makes a scenario worthless?", 
      p: ["The favourite mistake: a thousand customers call the *same* album. It lies in the cache after the first call, and the test measures Redis. So use **many different data**, distributed as in reality: a few albums are very popular, most hardly ever visited. Look into the log of last week and copy the proportions: how many look, how many upload, how many order? Leave out nothing expensive just because it is laborious to rebuild. The search and the order are usually exactly what breaks.",
          "Then the amount of data. A database with 500 test rows answers everything from memory, one with 20 million does not. Test with as many rows as you will have, invented ones or anonymised ones. Begin measuring after a warm-up, but do test the cold start separately as well. And **never send real mails or payments**: replace partners by stand-ins that answer as slowly as the original, about 300 ms, not at once. A partner who answers immediately hides half of your problems."],
      c: ["key","Different data, real proportions, real amounts, and partners replaced by equally slow stand-ins."], on: ["gen"], o: {"mem":{"l":"Realistic customers","c":["1,000 customers, always album 7","99 % from the cache","5,000 requests per second, and no statement about the shop"],"hl":[2]}},
      f: [["gen","mem","good","99 % from the cache"]], note: "album = random.choices(albums, weights=popularity)[0]", m: ["1,000 customers, always album 7","99 % from the cache","5,000 requests per second, and no statement about the shop"] },
    { tag: "CONCEPT", n: "Five kinds", h: "How do you raise the load?", 
      p: ["**Smoke test**: five customers for one minute; does the scenario work at all? **Load test**: the expected load for half an hour; are the goals reached? **Stress test**: raise it step by step until it breaks; where is the bend, and *how* does it break? **Spike test**: from 50 to 1,000 within ten seconds, the television spot; does it recover afterwards? **Soak test**: moderate load for eight hours; does memory grow, do connections get lost, does the disk fill up?",
          "In Locust a class derived from `LoadTestShape` decides on the course. Its method `tick()` is called about once per second and returns the pair *(customers, new ones per second)*, or `None` for the end. Hold each step long enough, at least two or three minutes, for queues, automatic scaling and caches need time. The most interesting part of a stress test comes **after** the peak: when the load falls again, does the service return to normal, or does it stay broken because everybody repeats their requests?"],
      c: ["key","Smoke, load, stress, spike, soak. Hold every step for minutes, and always watch the recovery."], on: ["gen"], o: {"mem":{"l":"Five kinds","c":["50 customers → 1,000 → 50","the peak is over","latency is still 20 s: repeated requests keep it down"],"hl":[2]}},
      f: [["gen","mem","good","the peak is over"]], note: "class Tv(LoadTestShape):  def tick(self): return (1000, 100) if 60 < self.get_run_time() < 180 else (50, 10)", m: ["50 customers → 1,000 → 50","the peak is over","latency is still 20 s: repeated requests keep it down"] },
    { tag: "THEORY", n: "Percentiles", h: "Why does the average say so little?", 
      p: ["95 requests take 100 ms, five take 4 seconds. The average is 295 ms, and *not a single customer* experienced it. Therefore sort the times and read off: the **median** (p50) is 100 ms, half are faster. The **p95** and the **p99** show the slow end: “one in a hundred waits 4 seconds”. One in a hundred sounds like little. But a page of the shop makes 20 requests, and then 18 % of all page views contain at least one of these slow ones.",
          "Percentiles have a trap: **you cannot average them**. Two servers with a p95 of 100 ms and 900 ms do not together have one of 500 ms, for that depends on how many requests each had. You have to put the measurements themselves together, or counts in fixed ranges, as Prometheus does with its histograms. Locust does that correctly for several workers. And look at the course over time as well: a p99 over the whole test hides that the first five minutes were good and the last five terrible."],
      c: ["key","Median for the normal case, p95 and p99 for the bad ones. Never average percentiles, put the counts together."], on: ["result"], o: {"mem":{"l":"Percentiles","c":["95 × 100 ms, 5 × 4,000 ms","average 295 ms","p50 = 100 ms, p99 = 4,000 ms"],"hl":[2]}},
      f: [["result","mem","good","average 295 ms"]], note: "1 − 0.99²⁰ = 18 %      # pages with 20 requests that meet the slowest 1 %", m: ["95 × 100 ms, 5 × 4,000 ms","average 295 ms","p50 = 100 ms, p99 = 4,000 ms"] },
    { tag: "PROBLEM", n: "Who is at the limit?", h: "How do you know that you test the service and not yourself?", 
      p: ["A generator is a program too, and a Python process uses *one* core. A few hundred to a thousand requests per second, then it is full, and from there on it measures **its own** slowness: the answer has arrived long ago, but nobody has time to look at the clock. Locust warns of this with “CPU usage above 90 %”. `FastHttpUser` needs considerably less CPU than `HttpUser`, `--processes 4` uses several cores on Linux and macOS, and with `--master` and `--worker` you spread the load over several machines.",
          "The path matters as well. Through the laptop’s Wi-Fi you test the Wi-Fi. A generator on the *same* machine as the service takes its CPU away. A load balancer may direct all requests from one address to one server. And finally a rule that is not technical: fire **only at your own systems**, with the agreement of those who operate them, best in an environment of its own. To a foreign service a load test is an attack, and to cloud providers it may be a reason for blocking you."],
      c: ["warn","Always watch the CPU of the generator. And test only systems that belong to you, by agreement."], bad: ["gen"], o: {"mem":{"l":"Who is at the limit?","c":["throughput stays at 900/s, service at 30 % CPU","look at the generator: 100 %","two more workers: 1,800/s"],"hl":[2]}},
      f: [["gen","mem","bad","look at the generator: 100 %"]], note: "locust -f locustfile.py --processes 4 --headless -u 2000 -r 100 -t 15m", m: ["throughput stays at 900/s, service at 30 % CPU","look at the generator: 100 %","two more workers: 1,800/s"] },
    { tag: "CASE", n: "The search", h: "What broke first in the lab?", 
      p: ["The goal was 600 orders per minute, that is 10 per second, with 200 other requests per second. First stage, a third of it: p95 of 180 ms, everything good. Second stage: throughput stays at 110 instead of 140, and p95 jumps to 3 seconds. But CPU is at 35 %, so more servers will not help. That is what happened last year. The four numbers from inside show it: the pool of the database has 5 connections, all lent out, and 40 requests are waiting for one.",
          "Why are they lent for so long? The order calls the payment partner **while the transaction is open**, 300 ms with an answer like the real one. With a stand-in that answers at once nobody would have noticed. The call is moved in front of the transaction, and a connection is now needed for 12 ms instead of 320. Next run: 210 per second, p95 of 210 ms, CPU at 70 %. *Now* the CPU is the bottleneck, and *now* more servers help. One change per run, and write down each run."],
      c: ["key","Low CPU and high latency: somebody is waiting. Find out for what, change one thing, measure again."], on: ["service"], o: {"mem":{"l":"The search","c":["5 connections, 320 ms each","at most 15.6 orders per second, less because of others","12 ms each: 416 per second"],"hl":[2]}},
      f: [["service","mem","good","at most 15.6 orders per second, less because of others"]], note: "run 7 · commit 3f2a · 210 req/s · p95 210 ms · 0.02 % errors · bottleneck: CPU", m: ["5 connections, 320 ms each","at most 15.6 orders per second, less because of others","12 ms each: 416 per second"] },
    { tag: "CONCEPT", n: "In the pipeline", h: "How do you notice a step backwards?", 
      p: ["A large test before the first of December is good, but in January somebody writes a query in a loop. So run a **small** test regularly: 50 customers, three minutes, after every deployment to the test environment. It does not tell you the capacity. It tells you whether something became worse. Locust ends with an exit code of 1 if there were failures, and in the event `quitting` you set your own limits: a p95 above 500 ms makes the pipeline red.",
          "Such tests are easily moody, since the machines of a cloud are not always equally fast. So compare with **wide margins**: 30 % slower is a finding, 5 % is weather. Compare with the last ten runs and not only with the previous one. Even steadier is a different kind of number: *how many queries* does an order make? It is the same every time, and a test that allows at most six of them finds the query in the loop without any load at all."],
      c: ["key","A small test after each deployment, with wide limits. And count queries: this number never fluctuates."], on: ["result"], o: {"mem":{"l":"In the pipeline","c":["query in a loop: 6 → 46 queries per order","small load test, limit p95 500 ms","red on the same day"],"hl":[2]}},
      f: [["result","mem","good","small load test, limit p95 500 ms"]], note: "if stats.total.get_response_time_percentile(0.95) > 500: environment.process_exit_code = 1", m: ["query in a loop: 6 → 46 queries per order","small load test, limit p95 500 ms","red on the same day"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["First the question with numbers, then the scenario: different data, real proportions, slow stand-ins for partners. Choose the model on purpose: closed for a fixed group that waits, open for the public. Send at a fixed rate and measure from the planned moment, or the bad seconds will be missing. Read throughput, percentiles and errors together, look for the bend and for what is full there. Watch the generator as well, change one thing per run, and fire only at your own systems.",
          "On the first of December 640 orders per minute arrive. The p95 is 240 ms, and the queue remains short, because the lab had tried 900 beforehand. In the evening the boss asks: “And how many servers do we need next year, when it is twice as many?” The honest answer until now would be: twice as many, perhaps. But this can be calculated, with one formula that fits on a beer mat. It is called Little’s law, and it is the topic of the next lesson."],
      c: ["key","Question, realistic scenario, right model, percentiles, bottleneck, one change. Then again."], on: ["result"], o: {"mem":{"l":"The rules","c":["tested beforehand up to 900 per minute","640 arrive","p95 240 ms, nobody notices anything"],"hl":[2]}},
      f: [["result","mem","good","640 arrive"]], note: "question → scenario → run → bend → bottleneck → one change → run", m: ["tested beforehand up to 900 per minute","640 arrive","p95 240 ms, nobody notices anything"],
      table: [["Model","Number is fixed for","Fits"],["Closed","customers at the same time","employees, workers of a queue"],["Open","arrivals per second","websites, public APIs"],["Average","nobody","almost never"],["p95, p99","the slow end","goals and alarms"],["CPU low, latency high","a wait","pool, lock, partner"]], hub: [["java","perf-method"]] },
  ],
  code: { title: 'PYTHON', name: "models.py", src: `"""The same service, asked in two ways. It has a clock of its own, so the result is always the same."""
import heapq, random

WORKERS, WORK = 4, 100                                         # 4 at a time, 100 ms each: at most 40 per second

class Service:
    def __init__(self, standstill=None):
        self.free, self.standstill = [0] * WORKERS, standstill
    def finish(self, now):
        start = max(now, heapq.heappop(self.free))
        if self.standstill and self.standstill[0] <= start < self.standstill[1]: start = self.standstill[1]
        heapq.heappush(self.free, start + WORK)
        return start + WORK

def closed(service, customers, pause, until):
    """Everybody waits for the answer, then pauses, then asks again."""
    asks, times = [i * pause // customers for i in range(customers)], []
    heapq.heapify(asks)
    while asks[0] < until:
        now = heapq.heappop(asks)
        end = service.finish(now)
        times.append(end - now)
        heapq.heappush(asks, end + pause)
    return times

def arrivals(service, per_second, until, seed=1):
    """Somebody new arrives all the time, whatever the service is doing."""
    rng, now, times = random.Random(seed), 0.0, []
    while (now := now + rng.expovariate(per_second) * 1000) < until:
        times.append(service.finish(now) - now)
    return times

def show(name, times, seconds):
    times = sorted(times)
    p = lambda q: times[min(len(times) - 1, int(len(times) * q))]
    print(f"{name:24} {len(times) / seconds:5.1f}/s   p50 {p(.5):6.0f} ms   p99 {p(.99):6.0f} ms")

print("closed: more customers, pause 1 s")
for n in (10, 40, 80, 160): show(f"  {n} customers", closed(Service(), n, 1000, 60_000), 60)
print("open: more arrivals")
for rate in (20, 36, 50): show(f"  {rate} per second", arrivals(Service(), rate, 60_000), 60)

print("a standstill of 10 seconds within 10 minutes")
hole = (100_000, 110_000)
for name, times in (("closed, 10 customers", closed(Service(hole), 10, 900, 600_000)),
                    ("open, 10 per second", arrivals(Service(hole), 10, 600_000))):
    slow = sum(t > 1000 for t in times)
    print(f"  {name:21} asked: {len(times)}, longer than 1 s: {slow}")`, out: `closed: more customers, pause 1 s
  10 customers             9.1/s   p50    100 ms   p99    100 ms
  40 customers            36.4/s   p50    100 ms   p99    100 ms
  80 customers            40.6/s   p50   1000 ms   p99   1000 ms
  160 customers           41.9/s   p50   3000 ms   p99   3000 ms
open: more arrivals
  20 per second           19.6/s   p50    100 ms   p99    169 ms
  36 per second           36.0/s   p50    160 ms   p99    503 ms
  50 per second           49.5/s   p50   6807 ms   p99  14303 ms
a standstill of 10 seconds within 10 minutes
  closed, 10 customers  asked: 5900, longer than 1 s: 10
  open, 10 per second   asked: 5975, longer than 1 s: 143
` },
  codes: [{ title: 'PYTHON', name: "percentiles.py", src: `"""Why percentiles of two servers cannot be averaged, and how counts in ranges solve it."""
from bisect import bisect_left
from itertools import accumulate
from statistics import mean

def percentile(times, q):
    times = sorted(times)
    return times[min(len(times) - 1, int(len(times) * q))]

one = [100] * 95 + [4000] * 5
print("average", mean(one), "· p50", percentile(one, .5), "· p95", percentile(one, .95))

fast = [80] * 9000 + [120] * 1000                              # server A has almost all requests
slow = [300] * 100 + [900] * 100                               # server B has 200
a, b = percentile(fast, .95), percentile(slow, .95)
print("p95 of A", a, "· of B", b, "· averaged", (a + b) / 2, "· true", percentile(fast + slow, .95))

LIMITS = [50, 100, 200, 500, 1000, 5000]                       # ranges, like the histograms of Prometheus

def histogram(times):
    counts = [0] * len(LIMITS)
    for t in times: counts[bisect_left(LIMITS, t)] += 1
    return counts

def upper_bound(counts, q):
    rank = sum(counts) * q
    return next(limit for limit, total in zip(LIMITS, accumulate(counts)) if total > rank)

both = [x + y for x, y in zip(histogram(fast), histogram(slow))]   # counts may be added
print("counts", both, "· p95 at most", upper_bound(both, .95), "· p99 at most", upper_bound(both, .99))

for requests in (1, 20, 100):
    print(f"page with {requests:3} requests meets the slowest 1 %: {1 - 0.99 ** requests:.0%}")`, out: `average 295 · p50 100 · p95 4000
p95 of A 120 · of B 900 · averaged 510.0 · true 120
counts [0, 9000, 1000, 100, 100, 0] · p95 at most 200 · p99 at most 500
page with   1 requests meets the slowest 1 %: 1%
page with  20 requests meets the slowest 1 %: 18%
page with 100 requests meets the slowest 1 %: 63%
` }, { title: 'PYTHON', name: "real_load.py", local: "it starts a small server and 32 threads on your own computer", src: `"""A small load generator against a server on this very computer: 4 places, 40 ms each."""
import http.client, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

places = threading.Semaphore(4)                                # as if there were 4 database connections

class Shop(BaseHTTPRequestHandler):
    protocol_version, wbufsize, disable_nagle_algorithm = "HTTP/1.1", -1, True
    def do_GET(self):
        with places: time.sleep(0.04)
        self.send_response(200); self.send_header("Content-Length", "2"); self.end_headers()
        self.wfile.write(b"ok")
    def log_message(self, *args): pass

class Server(ThreadingHTTPServer): request_queue_size, daemon_threads = 128, True

def customer(port, end, times, errors):
    connection = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
    while time.perf_counter() < end:
        start = time.perf_counter()
        try:
            answer = connection.getresponse() if connection.request("GET", "/") is None else None
            if answer.read() != b"ok": errors.append(answer.status)
            times.append(time.perf_counter() - start)
        except OSError as error: errors.append(type(error).__name__); connection.close()
    connection.close()

def run(port, customers, seconds=2):
    times, errors, end = [], [], time.perf_counter() + seconds
    crew = [threading.Thread(target=customer, args=(port, end, times, errors)) for _ in range(customers)]
    for t in crew: t.start()
    for t in crew: t.join()
    return len(times) / seconds, sorted(times)[len(times) // 2], len(errors)

if __name__ == "__main__":
    with Server(("127.0.0.1", 0), Shop) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        port = server.server_address[1]
        rate1, wait1, errors1 = run(port, 1)
        rate4, wait4, errors4 = run(port, 4)
        rate32, wait32, errors32 = run(port, 32)
        server.shutdown()
    print("errors:", errors1 + errors4 + errors32)
    print("1 → 4 customers: clearly more done:", rate4 > 2 * rate1)
    print("4 → 32 customers: hardly more done:", rate32 < 1.6 * rate4)
    print("4 → 32 customers: at least four times the wait:", wait32 > 4 * wait4)`, out: `errors: 0
1 → 4 customers: clearly more done: True
4 → 32 customers: hardly more done: True
4 → 32 customers: at least four times the wait: True
` }, { title: 'PYTHON', name: "locustfile.py", norun: true, src: `# locust -f locustfile.py --headless -u 1000 -r 50 -t 15m --host https://staging.lab.example --html report.html
import logging, random
from locust import FastHttpUser, LoadTestShape, between, constant_throughput, events, task

ALBUMS = list(range(1, 20_001))
POPULAR = [1 / n for n in ALBUMS]                              # few are visited often, most hardly ever

class Visitor(FastHttpUser):
    weight = 9
    wait_time = between(2, 8)                                  # people read: closed model

    @task(10)
    def look(self):
        album = random.choices(ALBUMS, weights=POPULAR)[0]
        self.client.get(f"/albums/{album}", name="/albums/[id]")

    @task(2)
    def search(self):
        with self.client.get("/search?q=wedding", name="/search", catch_response=True) as answer:
            if answer.status_code == 200 and "results" not in answer.text:
                answer.failure("200, but no results")          # an error page is not a success

class Buyer(FastHttpUser):
    weight = 1
    wait_time = constant_throughput(0.1)                       # at most one order in 10 s: close to the open model

    def on_start(self):
        self.client.post("/login", json={"user": f"test-{random.randrange(5000)}", "password": "only-for-staging"})

    @task
    def order(self):
        self.client.post("/orders", json={"album": random.choice(ALBUMS), "size": "20x30"})

class Television(LoadTestShape):
    stages = [(120, 100, 10), (240, 1000, 100), (480, 1000, 100), (720, 100, 100)]     # until second, users, per second
    def tick(self):
        for until, users, rate in self.stages:
            if self.get_run_time() < until: return users, rate
        return None                                            # the end

@events.quitting.add_listener
def limits(environment, **kwargs):
    total = environment.stats.total
    if total.fail_ratio > 0.001 or total.get_response_time_percentile(0.95) > 500:
        logging.error("limits exceeded")
        environment.process_exit_code = 1                      # the pipeline turns red` }],
  quiz: [["500 customers wait 5 s between requests, an answer takes 5 s. How many requests per second does a closed test send?",["500","100","50"],2,"500 ÷ (5 + 5) = 50. With fast answers it would be nearly 100: the closed model brakes itself."],["Throughput stays at 900/s, the service has 30 % CPU, and so has the database. What do you check first?",["The CPU of the load generator","The colour of the report","The number of servers"],0,"A Python process uses one core. If the generator is full, you measure the generator."],["Server A has a p95 of 100 ms, server B one of 900 ms. What is the p95 of both together?",["500 ms","It cannot be said without the counts","900 ms"],1,"It depends on how many requests each had. Put the counts together, never average percentiles."]],
  cheat: ["Question first: `600/min, p95 < 500 ms, < 0.1 % errors`.","`class C(HttpUser)`: `@task(10)`, `wait_time = between(2, 8)`, `on_start`, `name=\"/albums/[id]\"`, `catch_response=True`.","Closed: throughput = customers / (response time + pause). Open: arrivals are fixed, `constant_throughput(x)` with many users.","Coordinated omission: send at a fixed rate, measure from the planned time.","p50, p95, p99. Never average percentiles, add histogram counts.","Smoke, load, stress, spike, soak: `LoadTestShape.tick()` → `(users, rate)` or `None`.","Generator: `FastHttpUser`, `--processes 4`, watch its CPU. Only your own systems.","Pipeline: `--headless -u 50 -r 10 -t 3m`, limits in `events.quitting`, `environment.process_exit_code = 1`."],
}),
/* == end load-testing-python == */
/* == capacity-workers == */
'capacity-workers': lesson({
  min: 36,
  learn: ["Use Little’s law in all three directions","Calculate how many cores a load needs","Choose processes, threads and tasks from CPU time and waiting time","Size connection pools, and count them for all processes together","Explain why the last 20 % of capacity should stay free","Refuse early when too much arrives"],
  met: ["Input", "Operation", "Result"],
  boxes: [["load","The load","user","requests per second"],["proc","Processes","cpu","one per core"],["threads","Threads, tasks","layers","for those who wait"],["pool","The database","db","few connections, shared by all"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Twice as many servers?", h: "How large must it be next year?", 
      p: ["The photo lab has survived the first of December: 640 orders per minute, all good. For next year the boss expects 1,200 and asks how many servers that needs. The first answer in the meeting is “twice as many”. The second: “We just set workers to 64, that is only a number in the configuration.” The third: “The database is allowed 500 connections, so let us give each process 50.” All three sound reasonable, and each of them would cause an outage or cost a lot of money for nothing.",
          "The good news is that you can calculate it, with numbers you already have: how many requests arrive, how many milliseconds each one **calculates**, how many it **waits**, and for how long it holds a connection. From these four follow cores, processes, threads and pools. The result is not exact. But it is right within a factor of perhaps 1.3, and a load test then does the rest. Without a calculation people are often wrong by a factor of ten, in both directions."],
      c: ["key","Four numbers are enough for a plan: arrivals, CPU time, waiting time, time with a connection."], on: ["load"], o: {"mem":{"l":"Twice as many servers?","c":["“twice as many”, “64 workers”, “50 connections each”","three guesses","too dear, too slow, database at its limit"],"hl":[2]}},
      f: [["load","mem","good","three guesses"]], note: "rate · CPU ms · wait ms · connection ms → cores, threads, pool", m: ["“twice as many”, “64 workers”, “50 connections each”","three guesses","too dear, too slow, database at its limit"] },
    { tag: "THEORY", n: "Little’s law", h: "How many are in the café?", 
      p: ["In a café two guests arrive per minute, and each stays for 30 minutes. How many are sitting there on average? Sixty. You need nothing else, neither the opening hours nor whether they come alone or in groups. This is **Little’s law**, proved by John Little in 1961: *number inside = arrivals per time × time that each one stays*, or L = λ × W. It holds for everything into which something enters and which it leaves again, as long as it does not fill up for ever.",
          "For a service that means: 400 requests per second that take 0.05 seconds each are **20 at the same time**. So 20 places are needed on average, no matter whether these are threads, tasks or connections. The law works in every direction. If you know that 200 requests are under way and 50 are finished per second, each takes 4 seconds, even if a dashboard claims something else. And it holds for any *part* as well: for the pool, the queue, or the one lock in the middle."],
      c: ["key","Number inside = arrivals × duration. It holds for the service, a pool, a queue, a lock."], on: ["load"], o: {"mem":{"l":"Little’s law","c":["400 per second × 0.05 s","L = λ × W","20 requests are inside at the same time"],"hl":[2]}},
      f: [["load","mem","good","L = λ × W"]], note: "L = λ · W      λ = L / W      W = L / λ", m: ["400 per second × 0.05 s","L = λ × W","20 requests are inside at the same time"] },
    { tag: "CONCEPT", n: "Places and speed", h: "What is the largest load for a given number of places?", 
      p: ["Turn the law round and you get the upper limit: *places ÷ duration = highest throughput*. A service with 4 processes of 8 threads has 32 places. If a request takes 0.2 seconds, 160 per second are possible, and not one more, however bored the CPU is. If the partner behind it slows down from 0.2 to 2 seconds, the limit falls to 16 per second, without a line of code having changed. That is the most frequent story behind a sudden outage.",
          "So you have two levers, and people forget one of them. **More places**: more threads, more processes. Or a **shorter stay**: a faster query, a call moved out of the transaction, a time limit for the slow partner. If the stay is halved, you gain as much as with twice the places, and in most cases it is cheaper. A time limit is therefore also a statement about capacity: a limit of 30 seconds for a partner means that in the worst case each place serves two customers per minute."],
      c: ["key","Highest throughput = places ÷ duration. A partner ten times slower costs you 90 % of your capacity."], on: ["threads"], o: {"mem":{"l":"Places and speed","c":["32 places, 0.2 s","the partner needs 2 s","160 → 16 requests per second"],"hl":[2]}},
      f: [["threads","mem","good","the partner needs 2 s"]], note: "max_rate = processes * threads / seconds_per_request", m: ["32 places, 0.2 s","the partner needs 2 s","160 → 16 requests per second"] },
    { tag: "THEORY", n: "The last 20 %", h: "Why is 100 % not a goal?", 
      p: ["If requests came in step like a clock, a worker could be busy all the time. But they arrive by chance: nothing for a moment, then five at once. The fuller the service is, the longer the queue such a cluster leaves behind. As a rule of thumb for *one* worker, *time = work ÷ (1 − utilisation)*: at 50 % twice the pure work, at 80 % five times, at 90 % ten times, at 95 % twenty times. Between 90 and 95 % you gain five percent of throughput and double the waiting time.",
          "Two things help. **Many workers at one common queue** are far better than many queues with one worker each, because no one stands idle while others are waiting next door. The program `queues.py` shows it: with the same load the average wait falls to about a fifth. That is why large servers can be filled higher than small ones. And equally long requests are better than mixed ones, so put slow reports into a service of their own. As a goal for services with people waiting, 60 to 70 % has proved itself."],
      c: ["key","Waiting time grows as 1 ÷ (1 − utilisation). Plan with 60 to 70 %, and use one common queue."], on: ["proc"], o: {"mem":{"l":"The last 20 %","c":["80 % → 90 % → 95 % busy","the pure work stays 100 ms","500 ms → 1 s → 2 s"],"hl":[2]}},
      f: [["proc","mem","good","the pure work stays 100 ms"]], note: "response = work / (1 - utilisation)", m: ["80 % → 90 % → 95 % busy","the pure work stays 100 ms","500 ms → 1 s → 2 s"] },
    { tag: "CONCEPT", n: "Cores and processes", h: "How many processes do you start?", 
      p: ["Add up the CPU: *cores = arrivals × CPU time per request*. 400 pages per second at 12 ms make 4.8 cores, 20 orders at 40 ms another 0.8, altogether 5.6. Divided by the goal of 60 % that is 9.3, so **10 cores**. You find the CPU time in measurements, not in your head: `time.process_time()` around a request, or in total, the CPU time of the process divided by the number of requests. The normal duration is useless here, for most of it is waiting.",
          "In normal Python only one thread at a time runs Python code because of the GIL, so you start about **one process per core**. More do not make anything faster, they only fight for the cores and need memory. In a container watch out: `os.cpu_count()` returns the cores of the *machine*, 64 for example, although your container may use only two. `os.process_cpu_count()` knows the assigned cores, but not the time quota of a container. So write the number of processes into the configuration explicitly."],
      c: ["key","Cores = arrivals × CPU time ÷ 0.6. One process per core, written down explicitly."], on: ["proc"], o: {"mem":{"l":"Cores and processes","c":["400 × 12 ms + 20 × 40 ms = 5.6 cores","÷ 0.6","10 cores, 10 processes"],"hl":[2]}},
      f: [["proc","mem","good","÷ 0.6"]], note: "web: gunicorn --workers 2 --threads 8      # container with 2 CPUs", m: ["400 × 12 ms + 20 × 40 ms = 5.6 cores","÷ 0.6","10 cores, 10 processes"] },
    { tag: "CONCEPT", n: "Threads and tasks", h: "How many wait at the same time?", 
      p: ["While a request waits for the database or a partner, it needs no CPU, but it does need a place. How many places per core make sense? *Threads = 1 + waiting time ÷ CPU time*. An order calculates for 40 ms and waits for 360: with 10 threads one core is busy. A page with 12 ms of CPU and 30 of waiting needs only 3 or 4. Take the average of the mix, add some for fluctuations, and usually you end up between 4 and 16. A hundred threads are a sign that something else is wrong.",
          "With **asyncio** a place costs only a few kilobytes, so one process can hold thousands of waiting requests. This makes the first limit disappear, but not the next: the CPU is the same, and now 3,000 tasks can fall upon the database at once. So here you have to set the limit **yourself**, with a `Semaphore` in front of everything scarce. In the free-threaded builds, since Python 3.14 officially supported, threads can also use several cores, and then you count cores and places together in one process."],
      c: ["key","Threads per core = 1 + waiting ÷ calculating. In asyncio places are cheap, so limit what lies behind them."], on: ["threads"], o: {"mem":{"l":"Threads and tasks","c":["40 ms of CPU, 360 ms of waiting","1 + 360 / 40","10 threads for one core"],"hl":[2]}},
      f: [["threads","mem","good","1 + 360 / 40"]], note: "partner = asyncio.Semaphore(20)      # async with partner: await client.post(…)", m: ["40 ms of CPU, 360 ms of waiting","1 + 360 / 40","10 threads for one core"] },
    { tag: "CONCEPT", n: "Connections", h: "How large does the pool have to be?", 
      p: ["Little again, this time with the duration for which a **connection is held**: 400 pages × 6 ms + 20 orders × 12 ms are 2.6 connections on average. That is not a misprint. For a load that seems large, three are enough on average, and perhaps ten for peaks. The database can do no more anyway: it has 8 or 16 cores, and 200 queries at the same time do not run in parallel, but get in each other’s way. A large pool only moves the queue from your service into the database, where it does more harm.",
          "But each process has a pool **of its own**, and they add up. Ten processes with 20 connections each are 200, and during a deployment old and new ones run side by side, so 400. PostgreSQL allows 100 by default. So count: *processes × (pool + overflow) × 2 for the deployment + jobs + people*. If the sum is too large although each pool is small, put PgBouncer in between. The lesson “Connection Pools” explains how the pools themselves work."],
      c: ["key","Connections = arrivals × holding time, usually amazingly few. Count all processes, and twice during a deployment."], on: ["pool"], o: {"mem":{"l":"Connections","c":["10 processes × 20 connections","deployment: old and new together","400, and PostgreSQL allows 100"],"hl":[2]}},
      f: [["pool","mem","good","deployment: old and new together"]], note: "create_engine(url, pool_size=2, max_overflow=1, pool_timeout=2)", m: ["10 processes × 20 connections","deployment: old and new together","400, and PostgreSQL allows 100"] },
    { tag: "PROBLEM", n: "The narrowest place", h: "Why do more workers make it slower?", 
      p: ["Every service is a chain: load balancer, processes, pool, database, partner. The throughput of the chain is that of its **narrowest** link. If you widen another one, nothing gets faster, and often it even gets slower: with 64 workers in place of 8 there are now 64 queries at the same time in a database with 8 cores. Each takes eight times as long, locks are held longer, memory runs short. The queue has moved from a place where it was harmless to one where it hurts.",
          "So arrange the places like a **funnel**: many outside, few inside. 200 may wait at the entrance, 80 threads work, 24 connections are lent, 8 cores in the database calculate. Each stage has a limit and a *time limit* for waiting in front of it, and the outer time limit is longer than the inner one. Then a problem shows up where you can see it, “no connection within 2 seconds”, and not as a general standstill. If you do not know the narrowest link, the four numbers of the last lesson will show it."],
      c: ["warn","Only the narrowest place counts. More workers in front of a full database make everything slower."], bad: ["pool"], o: {"mem":{"l":"The narrowest place","c":["8 → 64 workers","database with 8 cores","the same throughput, each query takes 8 times as long"],"hl":[2]}},
      f: [["pool","mem","bad","database with 8 cores"]], note: "200 waiting → 80 threads → 24 connections → 8 cores", m: ["8 → 64 workers","database with 8 cores","the same throughput, each query takes 8 times as long"] },
    { tag: "THEORY", n: "Twice is not twice", h: "How well does it scale?", 
      p: ["Two effects eat up part of what you add. The first is what cannot be divided: one lock, one table with a counter, one primary database. If 5 % of the work can happen only one after the other, then no matter how many servers you buy, it will never be more than 20 times as fast. That is **Amdahl’s law**. The second is agreement: caches that have to inform each other, transactions that wait for each other. This effort grows with the number of *pairs*, so at some point more servers make the whole **slower**.",
          "Neil Gunther put both into one formula, the *Universal Scalability Law*, and you need only three or four measurements to fit it to your own system. The program `plan.py` contains an example: 8 servers do the work of 6.5, 32 that of 13, and 64 no more than 32. So measure with one, two, four and eight processes before you plan with a hundred. If two do not manage at least 1.8 times as much as one, first look for what they share."],
      c: ["key","What cannot be divided sets a limit, and agreement makes it fall again. Measure 1, 2, 4, 8 before extrapolating."], on: ["proc"], o: {"mem":{"l":"Twice is not twice","c":["32 servers → 64 servers","locks and agreement","throughput 13.2 → 13.0: money for nothing"],"hl":[2]}},
      f: [["proc","mem","good","locks and agreement"]], note: "X(n) = n / (1 + α·(n−1) + β·n·(n−1))", m: ["32 servers → 64 servers","locks and agreement","throughput 13.2 → 13.0: money for nothing"] },
    { tag: "PROBLEM", n: "Too much arrives", h: "What do you do with the 61st?", 
      p: ["50 per second are possible, 60 arrive. Without a limit the queue grows, and after ten seconds everybody waits two seconds. At that point the browsers give up. But your service does not know that: it goes on working through the queue, **for people who have long since left**, while the new ones wait behind them until they give up too. The CPU is at 100 %, and useful work is at zero. The program `overload.py` shows it: of 7,200 requests only a tenth is answered in time.",
          "The remedy is to **refuse early**: a bounded queue, and whoever finds it full immediately gets a 503 or 429 with `Retry-After`. Then five of six are served quickly, and one gets a clear answer within a millisecond. That feels hard, but the alternative is that all six get nothing. In addition: throw away requests that have been waiting for longer than the client’s time limit, let important things such as payments pass first, and switch off extras, recommendations for example, when things get tight."],
      c: ["warn","An unlimited queue turns overload into an outage. Limit it and refuse early, in a millisecond."], bad: ["load"], o: {"mem":{"l":"Too much arrives","c":["60 per second arrive, 50 are possible","queue limited to 25","50 are served quickly, 10 get a 503 at once"],"hl":[2]}},
      f: [["load","mem","bad","queue limited to 25"]], note: "if queue.full(): return Response(status_code=503, headers={\"Retry-After\": \"2\"})", m: ["60 per second arrive, 50 are possible","queue limited to 25","50 are served quickly, 10 get a 503 at once"] },
    { tag: "CASE", n: "The plan for December", h: "What does the lab need for 1,200 orders per minute?", 
      p: ["Load: 20 orders and 400 pages per second. CPU: 5.6 cores, at a goal of 60 % that is 9.3, so 10. One container has 2 CPUs, that makes five. If one fails, the other four would be at 70 %, still bearable, but during a deployment one is missing too, so **six**, with 12 processes. Places: on average 24.8 requests are under way, hardly more than two per process. Eight threads each give 96 places, enough for peaks and for a partner that is three times slower.",
          "Connections: 2.6 on average. With `pool_size=2, max_overflow=1` that is at most 36 for 12 processes, 72 during a deployment, and below the 100 of PostgreSQL. This year the lab has eight containers with 4 workers each and pools of 20. So next year it needs **fewer**, not twice as many, and only because somebody calculated. Two load tests confirm it: 1,250 orders per minute at 62 % CPU, and with one container switched off, 74 %. Compare: in the meeting 64 workers were proposed."],
      c: ["key","Calculate, round up, add one for a failure, test it. The plan fits on half a page."], on: ["proc"], o: {"mem":{"l":"The plan for December","c":["5.6 cores of pure work","÷ 0.6, + 1 container for a failure","6 containers, 12 processes, 96 threads, 36 connections"],"hl":[2]}},
      f: [["proc","mem","good","÷ 0.6, + 1 container for a failure"]], note: "6 × (2 CPU: --workers 2 --threads 8 · pool 2 + 1)", m: ["5.6 cores of pure work","÷ 0.6, + 1 container for a failure","6 containers, 12 processes, 96 threads, 36 connections"] },
    { tag: "TRADE-OFF", n: "Reserve or autoscaling", h: "Who adds servers when it gets tight?", 
      p: ["Autoscaling watches a number, CPU for example, and starts more containers. That fits the course of a day very well. For a television spot it is **too slow**: measuring takes 30 seconds, deciding 30, the start of a machine two minutes, importing Python packages ten seconds more. By then the wave has passed. So scale up *before* expected events by schedule, keep a reserve for unexpected ones, and let the early refusal handle the minutes in between.",
          "Choose the number with care. CPU suits work that calculates. For a service that mostly waits, the CPU stays low even when all places are taken, so scale by *requests under way per container* or, for workers, by the length and age of the queue. Set an upper limit that your **database** survives, otherwise scaling only passes the overload on. And scale down slowly. Is a reserve too expensive? A container for a month costs less than an hour of outage on the first of December."],
      c: ["key","Autoscaling for the course of the day, a plan for known peaks, refusal for the minutes in between. With an upper limit."], on: ["load"], o: {"mem":{"l":"Reserve or autoscaling","c":["spot at 20:15:00","new containers ready at 20:18:20","the wave is over at 20:18, so start them at 20:00"],"hl":[2]}},
      f: [["load","mem","good","new containers ready at 20:18:20"]], note: "min 6 · max 14 · target: 5 requests under way per process", m: ["spot at 20:15:00","new containers ready at 20:18:20","the wave is over at 20:18, so start them at 20:00"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Four numbers: arrivals, CPU time, waiting time, time with a connection. Little’s law turns them into places. Cores are arrivals times CPU time, divided by 0.6, with one process per core. Threads per core are one plus waiting through calculating. Connections are arrivals times holding time, counted over all processes and twice for a deployment. Build a funnel with limits, refuse early, and look for the narrowest place before you add anything. In the end a load test decides.",
          "At the meeting you now show half a page: six containers instead of eight, 36 connections in place of 640, and the reasons. The boss is pleased, and in January the plan goes live. For two weeks everything is calm. Then somebody notices that the containers restart every three days, always at night, with the message `OOMKilled`. The load is the same as before, but the memory has been growing for three days. Where it goes, and what may be done about it, is shown in the next lesson."],
      c: ["key","Measure four numbers, calculate, add a reserve, test. And limits everywhere."], on: ["proc"], o: {"mem":{"l":"The rules","c":["1,200 orders per minute","four numbers and Little’s law","6 containers, not 16"],"hl":[2]}},
      f: [["proc","mem","good","four numbers and Little’s law"]], note: "L = λ·W · cores = λ·cpu / 0.6 · threads = 1 + wait/cpu", m: ["1,200 orders per minute","four numbers and Little’s law","6 containers, not 16"],
      table: [["What","Formula","In the lab"],["Under way","rate × duration","24.8"],["Cores","rate × CPU ÷ 0.6","10"],["Threads per core","1 + waiting ÷ CPU","4 to 10, chosen: 8"],["Connections","rate × holding time","2.6, at most 36"],["Highest rate","places ÷ duration","96 ÷ 0.059 s"]] },
  ],
  code: { title: 'PYTHON', name: "plan.py", src: `"""From four measured numbers to a plan."""
from math import ceil

LOAD = {"page": dict(rate=400, cpu=0.012, wait=0.030, db=0.006),
        "order": dict(rate=20, cpu=0.040, wait=0.360, db=0.012)}

def total(what): return sum(x["rate"] * what(x) for x in LOAD.values())

busy_cores = total(lambda x: x["cpu"])                         # Little's law, three times
under_way = total(lambda x: x["cpu"] + x["wait"])
connections = total(lambda x: x["db"])
print(f"on average: {busy_cores:.1f} cores, {under_way:.1f} requests under way, {connections:.1f} connections")
for name, x in LOAD.items():
    print(f"  {name}: threads per core = 1 + wait/cpu = {1 + x['wait'] / x['cpu']:.1f}")

def plan(goal=0.6, cpus=2, threads=8, pool=3, spare=1):
    containers = ceil(busy_cores / goal / cpus) + spare
    processes = containers * cpus
    return dict(containers=containers, processes=processes, places=processes * threads,
                connections=processes * pool, during_deployment=2 * processes * pool,
                cpu_if_one_fails=round(busy_cores / ((containers - 1) * cpus), 2))

for key, value in plan().items(): print(f"  {key}: {value}")

duration = under_way / total(lambda x: 1)
for factor in (1, 3, 10):                                      # what if everything we wait for gets slower?
    slow = duration + (factor - 1) * total(lambda x: x["wait"]) / total(lambda x: 1)
    limit = plan()["places"] / slow
    print(f"waiting × {factor}: at most {limit:.0f} per second:", "enough" if limit > 420 else "TOO FEW PLACES")

def scaled(n, alpha=0.03, beta=0.0005): return n / (1 + alpha * (n - 1) + beta * n * (n - 1))
print("servers → work done:", {n: round(scaled(n), 1) for n in (1, 2, 8, 16, 32, 64, 128)})`, out: `on average: 5.6 cores, 24.8 requests under way, 2.6 connections
  page: threads per core = 1 + wait/cpu = 3.5
  order: threads per core = 1 + wait/cpu = 10.0
  containers: 6
  processes: 12
  places: 96
  connections: 36
  during_deployment: 72
  cpu_if_one_fails: 0.56
waiting × 1: at most 1626 per second: enough
waiting × 3: at most 638 per second: enough
waiting × 10: at most 204 per second: TOO FEW PLACES
servers → work done: {1: 1.0, 2: 1.9, 8: 6.5, 16: 10.2, 32: 13.2, 64: 13.0, 128: 9.9}
` },
  codes: [{ title: 'PYTHON', name: "queues.py", src: `"""Waiting at a counter: how full it is, and one queue against four. With a clock of its own."""
import heapq, random
from statistics import mean

def simulate(rate, workers, common, n=40_000, seed=7):
    """rate per second; work takes 100 ms on average, by chance; returns the average wait in ms and Little's check."""
    rng, now = random.Random(seed), 0.0
    free = [[0.0] * workers] if common else [[0.0] for _ in range(workers)]
    waits, stays = [], []
    for _ in range(n):
        now += rng.expovariate(rate)
        queue = free[0] if common else free[rng.randrange(workers)]      # a random cash desk, and you stay there
        start = max(now, heapq.heappop(queue))
        end = start + rng.expovariate(10)
        heapq.heappush(queue, end)
        waits.append(start - now); stays.append(end - now)
    return mean(waits) * 1000, n / now, mean(stays), sum(stays) / now

print("one worker, 100 ms of work: how long is the wait on average?")
last = 0
for percent in (50, 80, 90):
    wait, *_ = simulate(percent / 10, 1, True)
    print(f"  {percent} % busy: wait is", "longer than the work itself" if wait > 130 else "about as long as the work")
    assert wait > last * 1.5; last = wait

four, *_ = simulate(32, 4, common=False)
one, rate, stay, inside = simulate(32, 4, common=True)
print("four queues / one common queue: the wait is", "more than 3 times" if four > 3 * one else "hardly", "as long")
print("Little: rate × stay = number inside:", abs(rate * stay - inside) < 0.01)`, out: `one worker, 100 ms of work: how long is the wait on average?
  50 % busy: wait is about as long as the work
  80 % busy: wait is longer than the work itself
  90 % busy: wait is longer than the work itself
four queues / one common queue: the wait is more than 3 times as long
Little: rate × stay = number inside: True
` }, { title: 'PYTHON', name: "overload.py", src: `"""60 requests per second arrive, 50 are possible, and nobody waits longer than 2 seconds."""
from collections import deque

WORK, PATIENCE = 20, 2000                                      # ms

def run(limit=None, drop_old=False, seconds=120, every=1000 / 60):
    queue, clock, useful, useless, refused = deque(), 0.0, 0, 0, 0
    def serve(until):
        nonlocal clock, useful, useless
        while queue and max(clock, queue[0]) < until:
            arrived = queue.popleft(); clock = max(clock, arrived)
            if drop_old and clock - arrived > PATIENCE - WORK: continue      # nobody is waiting for it any more
            clock += WORK
            if clock - arrived <= PATIENCE: useful += 1
            else: useless += 1
    for i in range(int(seconds * 60)):
        now = i * every
        serve(now)
        if limit is not None and len(queue) >= limit: refused += 1
        else: queue.append(now)
    serve(float("inf"))
    return useful, useless, refused

for name, options in (("without a limit", {}), ("queue of at most 25", dict(limit=25)), ("throw old ones away", dict(drop_old=True))):
    useful, useless, refused = run(**options)
    print(f"{name:20} in time: {useful:5}   worked for nobody: {useless:5}   refused at once: {refused:5}")`, out: `without a limit      in time:   595   worked for nobody:  6605   refused at once:     0
queue of at most 25  in time:  6025   worked for nobody:     0   refused at once:  1175
throw old ones away  in time:  6099   worked for nobody:     0   refused at once:     0
` }, { title: 'PYTHON', name: "limits.py", src: `"""asyncio: a thousand places are cheap, so the scarce thing behind them gets its own limit."""
import asyncio

class Partner:
    """Allows 20 calls at the same time and breaks down beyond that."""
    def __init__(self): self.now = self.most = self.broken = 0
    async def call(self):
        self.now += 1; self.most = max(self.most, self.now)
        try:
            if self.now > 20: self.broken += 1; raise ConnectionError("too many")
            await asyncio.sleep(0.001)
        finally: self.now -= 1

async def orders(n, limit=None):
    partner, gate = Partner(), asyncio.Semaphore(limit or n)
    async def order():
        async with gate: await partner.call()
    results = await asyncio.gather(*(order() for _ in range(n)), return_exceptions=True)
    print(f"limit {limit}: most at once {partner.most}, done {sum(r is None for r in results)} of {n}")

class Door:
    """Admission: so many inside, so many waiting, everybody else is refused at once."""
    def __init__(self, inside, waiting): self.gate, self.free = asyncio.Semaphore(inside), inside + waiting
    async def serve(self, work):
        if self.free == 0: return 503
        self.free -= 1
        try:
            async with self.gate: await work(); return 200
        finally: self.free += 1

async def main():
    await orders(300)
    await orders(300, limit=20)
    door = Door(inside=10, waiting=30)
    answers = await asyncio.gather(*(door.serve(lambda: asyncio.sleep(0.001)) for _ in range(100)))
    print({code: answers.count(code) for code in sorted(set(answers))})

asyncio.run(main())`, out: `limit None: most at once 21, done 20 of 300
limit 20: most at once 20, done 300 of 300
{200: 40, 503: 60}
` }],
  quiz: [["200 requests per second, each takes 0.3 s. How many are under way at the same time?",["600","60","67"],1,"Little: 200 × 0.3 = 60."],["The database is full and answers slowly. Somebody raises the workers from 8 to 64. What happens?",["Eight times the throughput","Nothing at all","Even more queries at the same time, everything gets slower"],2,"Only the narrowest link counts. More pressure in front of it does harm."],["A request calculates for 20 ms and waits for 100 ms. How many threads keep one core busy?",["6","2","100"],0,"1 + 100 ÷ 20 = 6."]],
  cheat: ["Little: under way = rate × duration. Highest rate = places ÷ duration.","Cores = rate × CPU time ÷ 0.6. One process per core, set explicitly (containers!).","Threads per core = 1 + waiting ÷ calculating. asyncio: `Semaphore` in front of everything scarce.","Connections = rate × holding time. Sum: processes × (pool + overflow) × 2 for the deployment.","Response ≈ work ÷ (1 − utilisation): 80 % → 5 ×, 90 % → 10 ×. One common queue.","Funnel: many outside, few inside, a time limit at each stage.","Overload: bounded queue, 503 or 429 with `Retry-After`, throw old requests away.","Reserve for one failure, scale up before known peaks, upper limit for the database’s sake."],
}),
/* == end capacity-workers == */
};
