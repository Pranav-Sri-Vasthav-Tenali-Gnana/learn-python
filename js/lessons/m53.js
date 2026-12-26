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
};
