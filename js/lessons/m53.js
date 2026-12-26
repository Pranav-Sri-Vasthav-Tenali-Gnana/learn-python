import { lesson } from '../mk.js';

export default {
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
/* == gc-memory-services == */
'gc-memory-services': lesson({
  min: 36,
  learn: ["Know which memory number leads to the kill","Tell warming up, high-water mark and leak apart by the curve","Limit caches by bytes and count them per process","Calculate max-requests instead of copying it","Keep the pauses of the garbage collector short in a service","Share memory between workers with preload and freeze"],
  met: ["Input", "Operation", "Result"],
  boxes: [["proc","The process","cpu","runs for days"],["heap","Its memory","chip","objects, arenas, libraries"],["gc","The collector","recycle","looks for cycles"],["limit","The limit","shield","container and kernel"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Every three days", h: "Why does the container die at night?", 
      p: ["Since January six containers of the photo lab have been running. In the morning they need 400 MB each, in the evening 510, the next evening 720. In the third night the counter reaches 1,024, and the kernel ends the process with signal 9. In the list you read `OOMKilled`, exit code 137, and in the log of the application you read **nothing**, since nobody can catch this signal. Kubernetes starts the container again, and the game begins anew. Customers notice: each time about 40 requests are lost.",
          "In a script that runs for ten seconds memory hardly plays a role. A service runs for weeks and handles millions of requests, so 80 bytes per request are enough for an outage. The module “Profiling & Troubleshooting” shows how to find a leak on your own computer. This lesson is about **operation**: which number counts, what the curve tells you, which limits you set, and what can be gained with restarts, the garbage collector and shared memory."],
      c: ["key","A service handles millions of requests. 80 forgotten bytes in each are enough for an outage."], on: ["limit"], o: {"mem":{"l":"Every three days","c":["400 MB → 720 MB → 1,024 MB","signal 9, exit code 137","no line in the log"],"hl":[2]}},
      f: [["limit","mem","good","signal 9, exit code 137"]], note: "Last State: Terminated   Reason: OOMKilled   Exit Code: 137", m: ["400 MB → 720 MB → 1,024 MB","signal 9, exit code 137","no line in the log"] },
    { tag: "THEORY", n: "Which number?", h: "What does “the memory” of a process mean?", 
      p: ["There are at least four. **RSS**, all the memory of the process that is in RAM at present, including libraries that it shares with others. If you add the RSS of eight workers, you count shared pages eight times. **USS** is what belongs to it alone, and what you would get back if it ended. **PSS** divides shared pages fairly by the number of those who use them. And then what Python itself knows about: the objects, visible with `tracemalloc`. That is always *less* than the RSS, often half.",
          "The limit of a container applies to none of these, but to the sum in its **cgroup**: the memory of all its processes, and in addition files in the cache of the kernel, which it can throw away, and everything in `/dev/shm` and in-memory folders, which it cannot. Kubernetes therefore shows the *working set*, the sum without files that are easy to throw away. So look at this number for alarms, and at USS or PSS for the question of which process is responsible."],
      c: ["key","RSS counts shared pages in full, USS only its own, PSS in shares. The kill depends on the sum of the container."], on: ["heap"], o: {"mem":{"l":"Which number?","c":["2 processes with an RSS of 250 MB, 100 of it shared","sum of RSS 500","really 400 MB"],"hl":[2]}},
      f: [["heap","mem","good","sum of RSS 500"]], note: "cat /sys/fs/cgroup/memory.current /sys/fs/cgroup/memory.max", m: ["2 processes with an RSS of 250 MB, 100 of it shared","sum of RSS 500","really 400 MB"] },
    { tag: "CONCEPT", n: "Reading the curve", h: "Is that a leak at all?", 
      p: ["Four patterns, and each has another cause. **Rises and flattens out**: warming up. Imports, pools and caches fill up, after some hours it is over. Harmless, if you have reserved for it. **Stairs**: from time to time a jump, then level again. Somebody has sent a large request, and the process keeps the high-water mark. **Saw teeth**: up and down, garbage from cycles that the collector clears away now and then. **A straight line upwards**, day and night: that is the leak.",
          "Do not draw the curve over time but over **the number of requests**. If it then becomes a straight line for all containers, the growth belongs to requests, and its slope is a number that helps: 80 bytes per request. If it rises at night without traffic as well, it is something that runs on a clock: a timer, a thread for metrics, a connection that is being renewed. And compare containers with each other. If only one grows, ask what is special about its requests."],
      c: ["key","Flattening = warming up, stairs = high-water mark, teeth = cycles, straight line = leak. Draw it over requests."], on: ["proc"], o: {"mem":{"l":"Reading the curve","c":["4.3 MB per hour, 54,000 requests per hour","divide","80 bytes per request"],"hl":[2]}},
      f: [["proc","mem","good","divide"]], note: "process_resident_memory_bytes   over   http_requests_total", m: ["4.3 MB per hour, 54,000 requests per hour","divide","80 bytes per request"] },
    { tag: "PROBLEM", n: "The staircase", h: "Why does it not go down again?", 
      p: ["A customer exports an album with 900 photos, and the service builds a ZIP file in memory: 400 MB. Afterwards everything is freed, but the process may remain large. Python gives an arena back only if it is completely empty, and the C library below it keeps freed pieces as well, for reuse. If eight threads do this at the same time, the mark is not 400 MB but eight times as much. That is why such services die *by chance*: when two large requests meet.",
          "The best remedy is not to need it: **stream**. Read a photo, write it into the answer, forget it. Then the peak is one photo and not an album. If that does not work, let only one large job run at a time with a `Semaphore(1)`, or give it to a worker of its own that ends afterwards. On Linux with glibc you can also reduce the number of its memory areas per process with `MALLOC_ARENA_MAX=2`, or use the allocator jemalloc. Both help with threads and large buffers, not with a leak."],
      c: ["warn","The high-water mark is set by the largest requests that come together. Streaming beats every tuning."], bad: ["heap"], o: {"mem":{"l":"The staircase","c":["ZIP with 900 photos in memory","peak 400 MB, two at once 800","streamed: 0.5 MB each"],"hl":[2]}},
      f: [["heap","mem","bad","peak 400 MB, two at once 800"]], note: "return StreamingResponse(zip_parts(album), media_type=\"application/zip\")", m: ["ZIP with 900 photos in memory","peak 400 MB, two at once 800","streamed: 0.5 MB each"] },
    { tag: "CONCEPT", n: "Caches with a limit", h: "How large may a cache be?", 
      p: ["`lru_cache(maxsize=10_000)` looks limited. But 10,000 *what*? Previews of 60 KB each make 600 MB, and each process has a cache **of its own**: with 12 processes that is 7 GB for the same pictures, twelve times over. So first calculate: entries × size × processes. Then limit by **bytes** and not by number, if the entries differ in size. The program `byte_cache.py` does it in 20 lines, and the library `cachetools` offers the same with `getsizeof`.",
          "Second, ask whether the cache pays at all. A hit rate of 20 % in the process saves little and costs memory for ever. Large or shared things belong in Redis, where they exist once and where a limit with `maxmemory` holds. Small ones that are needed all the time, the configuration or exchange rates, belong in the process, with an expiry time. And a dict in which something is stored for each customer, address or order is a cache, too, even if nobody calls it that."],
      c: ["key","Entries × size × processes, before you write `maxsize`. Limit by bytes, large things in Redis."], on: ["heap"], o: {"mem":{"l":"Caches with a limit","c":["10,000 previews × 60 KB × 12 processes","multiply","7.2 GB for the same pictures"],"hl":[2]}},
      f: [["heap","mem","good","multiply"]], note: "LRUCache(maxsize=50_000_000, getsizeof=len)      # cachetools: 50 MB, not 50 million entries", m: ["10,000 previews × 60 KB × 12 processes","multiply","7.2 GB for the same pictures"] },
    { tag: "CONCEPT", n: "max-requests", h: "After how many requests do you restart?", 
      p: ["Gunicorn has `--max-requests` and `--max-requests-jitter`, and Uvicorn `--limit-max-requests`, since version 0.41 with a jitter as well. After so many requests a process ends in an orderly way, and a fresh one takes its place. In many guides you find 1,000. In our lab a process handles 15 requests per second, so it would restart **every 67 seconds**, with a second or more of importing each time, empty caches and cold connections. So calculate: *room ÷ growth per request*.",
          "A process starts with 200 MB, may have 400 and grows by 80 bytes per request: room for 2.5 million requests. 100,000 is plenty, that is a restart about every two hours. The jitter should be large, 20 % for example, since all start at the same time and count equally fast. And check that a restart is really gentle: running requests are finished, the port remains open, and other processes take over in the meantime. With *one* process per container there is nobody else, so there the orchestrator has to do it."],
      c: ["key","max-requests = room ÷ growth per request, with a jitter of 20 %. Not 1,000 because it says so somewhere."], on: ["proc"], o: {"mem":{"l":"max-requests","c":["1,000 requests at 15 per second","a restart every 67 seconds","100,000: about every two hours"],"hl":[2]}},
      f: [["proc","mem","good","a restart every 67 seconds"]], note: "gunicorn --max-requests 100000 --max-requests-jitter 20000", m: ["1,000 requests at 15 per second","a restart every 67 seconds","100,000: about every two hours"] },
    { tag: "CONCEPT", n: "By memory", h: "Can the process leave of its own accord?", 
      p: ["Counting requests is an indirect way. More direct: the process looks at **its own size** once a minute and signs off when it exceeds a threshold of, say, 75 % of its share. Then it stops accepting, finishes the work and ends with code 0. Granian has a switch for it, `--workers-max-rss`, Celery `--max-memory-per-child`, and for others a small task is enough. The difference to the kernel: an orderly farewell loses no request, signal 9 loses all of them.",
          "The limit of the container is only the last fence. Set it so that normal peaks fit: *base × processes + largest request × number at the same time + 25 %*. If you set the requested amount (`requests`) equal to the limit for memory, the machine will not be overbooked, and the neighbours are safe from each other. A swap file does not help a service, it only becomes slow before it dies. And alarm at 80 %, with a forecast: “at this slope it is full in nine hours”."],
      c: ["key","Leave in an orderly way at 75 %, alarm at 80 %, let the kernel kill at 100 %. In this order."], on: ["limit"], o: {"mem":{"l":"By memory","c":["330 MB of 400 allowed for this process","finish, then exit(0)","no request lost, a fresh one takes over"],"hl":[2]}},
      f: [["limit","mem","good","finish, then exit(0)"]], note: "predict_linear(container_memory_working_set_bytes[6h], 9*3600) > limit", m: ["330 MB of 400 allowed for this process","finish, then exit(0)","no request lost, a fresh one takes over"] },
    { tag: "THEORY", n: "The pauses", h: "What does the collector cost a service?", 
      p: ["Most garbage disappears at once by reference counting. Only cycles need the collector, and it goes through *containers*: the young ones often, all of them now and then. A service with two million living objects, a price list or a model of the shop, pays for each full pass with perhaps 100 to 200 ms in which nothing else runs, for nothing, as the price list never becomes garbage. In your p99 this shows as rare, unexplainable slow requests that do not depend on the address.",
          "Measure first: `gc.callbacks` calls a function before and after each pass, and since Python 3.15 `gc.get_stats()` contains the duration. If full passes really hurt, there is one simple step: at the end of the start `gc.collect()` and then **`gc.freeze()`**. Everything loaded until then moves into a generation that is never looked at. The passes afterwards concern only what came later. Raising the threshold with `gc.set_threshold` makes the passes rarer, but it collects more garbage in between."],
      c: ["key","Pauses depend on living containers. Load, `gc.collect()`, `gc.freeze()`, and measure with `gc.callbacks`."], on: ["gc"], o: {"mem":{"l":"The pauses","c":["2 million living objects","freeze after loading","full pass: 150 ms → a few ms"],"hl":[2]}},
      f: [["gc","mem","good","freeze after loading"]], note: "@asynccontextmanager\\nasync def lifespan(app): load(); gc.collect(); gc.freeze(); yield", m: ["2 million living objects","freeze after loading","full pass: 150 ms → a few ms"] },
    { tag: "THEORY", n: "Shared pages", h: "How do 12 processes share one price list?", 
      p: ["On Linux `fork` creates a child without copying the memory. Both see the same pages, and only when one of them **writes** does the kernel copy this one page of 4 KB. That is *copy-on-write*. If the parent loads 300 MB beforehand, twelve children could share them. In Python there is a catch: even *reading* writes. Whoever takes an object into a variable raises its reference count, and that lies directly in the object. The collector writes into the head of each container as well. After a while most is copied.",
          "Three things have improved this. `gc.freeze()` before the fork keeps the collector away. Since Python 3.12 there are **immortal** objects such as `None`, `True` and small numbers, whose count is never changed. And large data *without* Python objects stay shared by themselves: a NumPy array or a `bytes` has one single counter for hundreds of megabytes. So the rule is: put large tables into arrays or into a file opened with `mmap`, and not into a million dicts."],
      c: ["key","Reading writes too: the counter lies in the object. So share arrays and files, not millions of dicts."], on: ["heap"], o: {"mem":{"l":"Shared pages","c":["12 processes, 300 MB price list","as dicts: gradually copied","as an array: 300 MB once"],"hl":[2]}},
      f: [["heap","mem","good","as dicts: gradually copied"]], note: "prices = np.load(\"prices.npy\", mmap_mode=\"r\")      # one copy in the cache of the kernel, for all", m: ["12 processes, 300 MB price list","as dicts: gradually copied","as an array: 300 MB once"] },
    { tag: "CASE", n: "What preload brings", h: "How much did the lab save?", 
      p: ["Before: a container with two processes, each imports everything by itself: 200 MB each, 400 altogether. With `--preload` the master loads the application once and then forks. Measured with PSS after an hour: 90 MB of shared pages and 130 MB of its own per process, altogether 350. With `gc.freeze()` directly before the fork: 305. A quarter saved, for three lines. With eight processes per container the saving would be far larger, as the shared part counts only once.",
          "The price: `SIGHUP` no longer loads new code, and everything opened before the fork is inherited, including connections, which then belong to two processes at once. So open them in `post_fork` or in the lifespan. And do not start any **threads** before the fork: they do not exist in the child, but locks they were holding stay locked. That is why Python’s own `multiprocessing` has not used `fork` as the default on Linux since 3.14. Servers that fork before they do anything else are not affected."],
      c: ["key","preload + freeze saves the shared part once per further process. No connections and no threads before the fork."], on: ["proc"], o: {"mem":{"l":"What preload brings","c":["2 × 200 MB","preload, then freeze","400 → 350 → 305 MB"],"hl":[2]}},
      f: [["proc","mem","good","preload, then freeze"]], note: "def when_ready(server): gc.collect(); gc.freeze()", m: ["2 × 200 MB","preload, then freeze","400 → 350 → 305 MB"] },
    { tag: "CASE", n: "The search in operation", h: "Who has kept the 80 bytes?", 
      p: ["Restarting is not a repair, so the search goes on, in the running service. A protected internal address returns the number of objects by type, twice at an interval of ten minutes, and the difference counts. The first line: `+4,800 Series`. There is no such thing in the shop. But it does fit the *metrics*: in the middleware somebody writes `REQUESTS.labels(path=request.url.path).inc()`. Each album has a path of its own, `/albums/81234`, so each creates a new series that lives for ever.",
          "The repair is one word: instead of the path take the **route**, `/albums/{id}`. Then there are 30 series and not 300,000, and the monitoring server is relieved as well, which had also been growing. Now a test guards it: 2,000 requests to different addresses, then the number of series must be under 100. The growth per request falls from 80 bytes to 0. `max-requests` stays set to 100,000 all the same, as a safety net for the next leak, which is sure to come."],
      c: ["key","Count types twice, look at the difference. Labels with ids, users or addresses are a leak."], on: ["heap"], o: {"mem":{"l":"The search in operation","c":["labels(path=\"/albums/81234\")","a new series for each album","labels(route=\"/albums/{id}\"): 30 series"],"hl":[2]}},
      f: [["heap","mem","good","a new series for each album"]], note: "Counter(type(o).__name__ for o in gc.get_objects())      # twice, then subtract", m: ["labels(path=\"/albums/81234\")","a new series for each album","labels(route=\"/albums/{id}\"): 30 series"] },
    { tag: "TRADE-OFF", n: "Restart or repair?", h: "When is a restart enough?", 
      p: ["Nobody likes to admit it, but many large services restart their processes regularly on purpose. This is reasonable if the growth is **small and known**, comes from a library that you cannot change, or if the search would take longer than it is worth. The restart costs nothing if it is orderly and staggered. But write down the slope and give it an alarm: a net that hides a leak also hides it when it becomes ten times as large, until the restarts are so frequent that everybody notices.",
          "Repair is a must if memory grows with something that **others control**: a cache per address or an entry for each unknown user name is an invitation, since anyone can fill your memory with invented addresses. Likewise if the growth is steep, or if single processes keep state for a long time, for example WebSocket connections that must not be cut. The order in operation is always: first protect customers with a restart, then find the cause without hurry, then remove the plaster or keep it knowingly."],
      c: ["key","Restart: for small, known growth. Repair: always, if strangers can influence the growth."], on: ["limit"], o: {"mem":{"l":"Restart or repair?","c":["cache per requested address","an attacker invents a million addresses","out of memory in minutes"],"hl":[2]}},
      f: [["limit","mem","good","an attacker invents a million addresses"]], note: "first an orderly restart → then the cause → then a test", m: ["cache per requested address","an attacker invents a million addresses","out of memory in minutes"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Look at the working set of the container and at PSS per process. Draw memory over requests, and the pattern tells you what it is. Stream large things, limit caches by bytes and multiply by the number of processes. Calculate `max-requests` from room and growth, with a large jitter, and let processes leave in an orderly way before the kernel does it. After loading, `gc.collect()` and `gc.freeze()`. Share large data as arrays or files. And labels never contain ids.",
          "Since the repair the containers have been running for five weeks, with a flat line at 310 MB. The lab is calm, until one Friday at 17:40 the telephone rings: “The website is hanging!” CPU at 3 %, memory flat, no error in the log, and yet nobody gets an answer. All the measuring of the last lessons has been preparation for this moment. What do you do in the first five minutes, and what afterwards? That is the last lesson of this module."],
      c: ["key","Read the curve, set limits, leave in an orderly way, share, then repair."], on: ["proc"], o: {"mem":{"l":"The rules","c":["OOMKilled every three days","route instead of path in the metrics","five weeks flat at 310 MB"],"hl":[2]}},
      f: [["proc","mem","good","route instead of path in the metrics"]], note: "working set · PSS · bytes per request · max-requests · freeze", m: ["OOMKilled every three days","route instead of path in the metrics","five weeks flat at 310 MB"],
      table: [["Curve","Meaning","Answer"],["Flattens out","warming up","reserve for it"],["Stairs","large requests","stream, one at a time"],["Saw teeth","cycles","harmless, or break them"],["Straight line","leak","restart, search, repair"],["Only one container","special requests","look at its log"]] },
  ],
  code: { title: 'PYTHON', name: "curves.py", src: `"""What does the curve say? Four services, 48 measured values each, and one rule."""
import random

rng = random.Random(4)
noise = lambda: rng.uniform(-2, 2)
CURVES = {"warming up": [200 + 150 * (1 - 0.8 ** h) + noise() for h in range(48)],
          "large export": [200 + (120 if h >= 9 else 0) + (90 if h >= 30 else 0) + noise() for h in range(48)],
          "cycles": [200 + 6 * (h % 8) + noise() for h in range(48)],
          "leak": [200 + 4.3 * h + noise() for h in range(48)]}

def slope(values):
    """MB per hour, the straight line that fits best."""
    n = len(values); mx, my = (n - 1) / 2, sum(values) / n
    return sum((x - mx) * (y - my) for x, y in enumerate(values)) / sum((x - mx) ** 2 for x in range(n))

def diagnose(values):
    steps = [b - a for a, b in zip(values, values[1:])]
    if max(steps) > 50 and sum(s > 10 for s in steps) <= 3: return "stairs: a high-water mark"
    if min(steps) < -20: return "saw teeth: cycles, collected now and then"
    if slope(values[24:]) < 0.5: return "flattens out: warming up"
    return f"straight line: leak, about {slope(values):.0f} MB per hour"

for name, values in CURVES.items(): print(f"{name:13} → {diagnose(values)}")

limit, growth, per_hour = 400, 80, 54_000                      # MB, bytes per request, requests per hour
room = (limit - 200) * 1_000_000
print("room for", room // growth, "requests; 100,000 last", round(100_000 / per_hour, 1), "hours; 1,000 last", round(1000 / per_hour * 3600), "seconds")`, out: `warming up    → flattens out: warming up
large export  → stairs: a high-water mark
cycles        → saw teeth: cycles, collected now and then
leak          → straight line: leak, about 4 MB per hour
room for 2500000 requests; 100,000 last 1.9 hours; 1,000 last 67 seconds
` },
  codes: [{ title: 'PYTHON', name: "byte_cache.py", src: `"""A cache with a limit in bytes, and the calculation that belongs in front of it."""
from collections import OrderedDict

class ByteCache:
    def __init__(self, limit): self.limit, self.used, self.data, self.hits, self.asked = limit, 0, OrderedDict(), 0, 0

    def get(self, key, load):
        self.asked += 1
        if key in self.data:
            self.hits += 1; self.data.move_to_end(key)
            return self.data[key]
        value = load(key)
        if len(value) <= self.limit // 4:                      # one giant must not push out everything else
            self.data[key] = value; self.used += len(value)
            while self.used > self.limit: self.used -= len(self.data.popitem(last=False)[1])
        return value

def preview(n): return bytes(4_000_000 if n % 50 == 0 else 40_000 + n % 7 * 5_000)

cache = ByteCache(limit=2_000_000)
for round_ in range(3):
    for n in range(1, 201): cache.get(n, preview)              # everybody once: the cache helps nobody
print(f"200 different ones in turn: {cache.used / 1e6:.1f} MB used, hit rate {cache.hits / cache.asked:.0%}")
cache = ByteCache(limit=2_000_000)
for i in range(600): cache.get(1 + i * i % 37, preview)        # a few favourites
print(f"a few favourites: {cache.used / 1e6:.1f} MB used, hit rate {cache.hits / cache.asked:.0%}")

for entries, kb, processes in ((10_000, 60, 12), (500, 60, 12), (10_000, 1, 12)):
    print(f"{entries:6} entries × {kb:2} KB × {processes} processes = {entries * kb * processes / 1e6:.2f} GB")`, out: `200 different ones in turn: 2.0 MB used, hit rate 0%
a few favourites: 1.1 MB used, hit rate 97%
 10000 entries × 60 KB × 12 processes = 7.20 GB
   500 entries × 60 KB × 12 processes = 0.36 GB
 10000 entries ×  1 KB × 12 processes = 0.12 GB
` }, { title: 'PYTHON', name: "who_grows.py", src: `"""Which types become more? Twice counted, then subtracted. And the label that was a leak."""
import gc
from collections import Counter

class Series:
    def __init__(self, labels): self.labels, self.value = labels, 0

class Metric:
    def __init__(self): self.children = {}
    def labels(self, **labels):
        key = tuple(sorted(labels.items()))
        if key not in self.children: self.children[key] = Series(labels)
        return self.children[key]
    def inc(self, **labels): self.labels(**labels).value += 1

def count(): return Counter(type(o).__name__ for o in gc.get_objects())

def grown(work, *types):
    gc.collect(); before = count()
    work()
    gc.collect(); diff = count() - before
    return {t: diff[t] for t in types}

bad, good = Metric(), Metric()
def with_path():
    for n in range(2000): bad.inc(path=f"/albums/{n}", status=200)
def with_route():
    for n in range(2000): good.inc(route="/albums/{id}", status=200)

print("path as label :", grown(with_path, "Series"))
print("route as label:", grown(with_route, "Series"))
print("counted all the same:", good.labels(route="/albums/{id}", status=200).value)

class Node:                                                    # and what the collector is there for
    def __init__(self): self.me = self
def cycles():
    for _ in range(1000): Node()
gc.disable(); cycles(); left = count()["Node"]; gc.enable(); gc.collect()
print("cycles waiting for the collector:", left, "→ after it:", count()["Node"])`, out: `path as label : {'Series': 2000}
route as label: {'Series': 1}
counted all the same: 2000
cycles waiting for the collector: 1000 → after it: 0
` }, { title: 'PYTHON', name: "frozen.py", src: `"""What gc.freeze() brings after loading: the full pass no longer looks at the price list."""
import gc, time

def full_pass():
    best = 1e9
    for _ in range(3):
        start = time.perf_counter(); gc.collect(); best = min(best, time.perf_counter() - start)
    return best

passes = []
gc.callbacks.append(lambda phase, info: passes.append(info["generation"]) if phase == "stop" else None)
small = full_pass()
prices = [{"id": n, "sizes": [n, n + 1]} for n in range(200_000)]      # lives as long as the process
loaded = full_pass()
gc.collect(); gc.freeze()
frozen = full_pass()
print("full passes seen by the callback:", passes.count(2) >= 7)
print("after loading: at least 5 times as long:", loaded > 5 * small)
print("after freeze: at least 5 times faster again:", frozen * 5 < loaded)
print("frozen objects: more than 400,000:", gc.get_freeze_count() > 400_000)
gc.unfreeze(); gc.callbacks.clear()`, out: `full passes seen by the callback: True
after loading: at least 5 times as long: True
after freeze: at least 5 times faster again: True
frozen objects: more than 400,000: True
` }, { title: 'PYTHON', name: "process_memory.py", lib: "psutil 5.9", src: `"""What the operating system sees: freed is not the same as given back. (Memory in MB, only compared.)"""
import gc, psutil, tracemalloc

me = psutil.Process()
def mb():
    gc.collect(); m = me.memory_full_info()
    return m.uss / 1e6

base = mb()
one = bytearray(200_000_000); one[::4096] = b"x" * len(one[::4096])      # one large block
large = mb(); del one; after_large = mb()
print("one large block goes back to the system:", after_large - base < 0.2 * (large - base))

many = [bytes(100) for _ in range(1_000_000)]                  # a million small ones
full = mb()
rest = many[::1000]                                            # 0.1 % survive, spread over everything
del many
print("0.1 % survivors, and most of it stays:", mb() - after_large > 0.5 * (full - after_large))
del rest
print("without them it goes back:", mb() - after_large < 0.4 * (full - after_large))

tracemalloc.start(); text = [str(n) for n in range(100_000)]
print("Python sees less than the system:", tracemalloc.get_traced_memory()[0] / 1e6 < mb())`, out: `one large block goes back to the system: True
0.1 % survivors, and most of it stays: True
without them it goes back: True
Python sees less than the system: True
` }],
  quiz: [["The memory jumps by 300 MB when somebody exports an album, and then stays level for days. What is it?",["A leak","A high-water mark","Garbage from cycles"],1,"Stairs, not a straight line. Stream the export, and the peak disappears."],["A process grows by 100 bytes per request, starts at 200 MB and may have 300. After how many requests at the latest must it restart?",["1,000","1,000,000","100,000"],1,"100 MB of room ÷ 100 bytes = one million. With a reserve you take 200,000 for example."],["Why does memory shared after a fork become less and less shared in Python?",["Reading changes the reference count in the object, so the page is copied","Linux copies everything after an hour","Because of the GIL"],0,"The count lies in the object itself. Arrays have only one count for a lot of data."]],
  cheat: ["Exit code 137 = signal 9, `OOMKilled`: nothing in the log of the application.","RSS: all, USS: only its own, PSS: shared in shares. Container: `memory.current`, working set.","Curve over requests: flattens = warming up, stairs = high-water mark, teeth = cycles, line = leak.","Stream large answers. Cache: entries × size × processes, limit in bytes.","`--max-requests` = room ÷ growth per request, jitter 20 %. Uvicorn: `--limit-max-requests`.","After loading: `gc.collect(); gc.freeze()`. Measure: `gc.callbacks`, 3.15: `duration` in `gc.get_stats()`.","Preload + freeze: shared pages. No connections, no threads before the fork.","Labels in metrics: route instead of path, never ids or users."],
}),
/* == end gc-memory-services == */
/* == incident-python == */
'incident-python': lesson({
  min: 36,
  learn: ["Act in the right order: help first, then understand","Narrow down the cause from CPU, latency and errors","Recognise a blocked event loop and find the line","Recognise an exhausted pool and find who keeps the connections","Avoid that repeated requests turn a hiccup into an outage","Write a postmortem from which something really follows"],
  met: ["Input", "Operation", "Result"],
  boxes: [["alarm","The alarm","bolt","customers notice something"],["service","The service","server","Python in six containers"],["look","Looking inside","search","py-spy, asyncio, metrics"],["paper","The postmortem","scroll","what follows from it"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Friday, 17:40", h: "“The website is hanging!” What do you do first?", 
      p: ["The telephone rings, and at the same time an alarm appears on the screen: p95 above 30 seconds. You open the dashboard. CPU at 3 %. Memory level at 310 MB. Number of errors: hardly any. The log is quiet, suspiciously quiet. Everything looks healthy, and yet no customer gets an answer. Two colleagues have already logged in. One wants to restart everything, the other is reading the code of yesterday’s deployment, and the boss is asking in the chat every two minutes how long it will take.",
          "Under pressure people do strange things: three of them change something at the same time, nobody writes anything down, and afterwards no one knows what helped. So **incidents** are practised, like a fire drill. This lesson plays through three of them from the everyday life of Python services: a blocked event loop, an exhausted pool, and a leak that comes at the worst moment. Each has a pattern by which you can recognise it in five minutes, if you have seen it once."],
      c: ["key","Under pressure an order helps that you decided on beforehand. Three patterns cover a large part of all Python incidents."], on: ["alarm"], o: {"mem":{"l":"Friday, 17:40","c":["CPU 3 %, no errors, no answers","three people, three ideas","without an order nobody knows what helped"],"hl":[2]}},
      f: [["alarm","mem","good","three people, three ideas"]], note: "help → narrow down → repair → learn", m: ["CPU 3 %, no errors, no answers","three people, three ideas","without an order nobody knows what helped"] },
    { tag: "CONCEPT", n: "The first five minutes", h: "Who does what?", 
      p: ["**One** person leads. They type no commands, but decide, distribute tasks and keep the overview. One or two others examine. One writes to customers and the boss, at fixed times: “We know about it, the next message comes at 18:00”, even if there is nothing new. And everything goes into *one* channel with the time: what you see, what you suspect, what you change. This is not bureaucracy. In an hour nobody will remember whether the restart came before or after the first recovery.",
          "Then the most important rule: **first help, then understand**. The question is not “what is the cause?” but “what makes it better *now*?” Was there a deployment an hour ago? Roll it back, without proof. Is a feature suspicious? Switch it off. Only one thing comes before that and takes 30 seconds: **save evidence**, a dump of the stacks and of the metrics. After a restart it is gone, and the incident will come again, next Friday."],
      c: ["key","One leads, everything into one channel with the time. Save evidence for 30 seconds, then help, then understand."], on: ["alarm"], o: {"mem":{"l":"The first five minutes","c":["17:41 leader named, 17:43 stacks saved, 17:44 rollback begun","everything written down","17:49 it works again"],"hl":[2]}},
      f: [["alarm","mem","good","everything written down"]], note: "17:43 py-spy dump --pid 1 > before-restart.txt", m: ["17:41 leader named, 17:43 stacks saved, 17:44 rollback begun","everything written down","17:49 it works again"] },
    { tag: "THEORY", n: "The map", h: "What do CPU and latency tell you?", 
      p: ["Four combinations suffice for the beginning. **CPU high, slow**: it is calculating. A bad regular expression, a huge JSON, an endless loop, or simply too much load. **CPU low, slow**: it is *waiting*, for a connection, a lock, a partner, or the event loop is held up by a call that blocks. **CPU low, fast, many errors**: something is refusing at once, for example a partner is gone or a password has expired. **Everything normal, and customers complain all the same**: the fault lies in front of you, in the DNS, the certificate or the load balancer.",
          "The second question: **everybody or some?** If one container of six is concerned, take it out of the traffic, and you have time and a living example for examination. If one address is concerned, look at its code. If all are concerned at the same moment, it is something they share: the database, a partner, a deployment, an expired certificate. The third question: **what has changed?** Most incidents follow a change by less than a day."],
      c: ["key","CPU high = calculating. CPU low and slow = waiting. Then: all or some? And what has changed?"], on: ["look"], o: {"mem":{"l":"The map","c":["CPU 3 %, 30 s, all six containers","waiting for something they share","partner, database, or the same blocking code"],"hl":[2]}},
      f: [["look","mem","good","waiting for something they share"]], note: "CPU × latency → all or some? → last change?", m: ["CPU 3 %, 30 s, all six containers","waiting for something they share","partner, database, or the same blocking code"] },
    { tag: "CASE", n: "One: nothing moves", h: "Why does not even /health answer?", 
      p: ["Back to 17:40. A detail stands out: `/health` does not answer either, although it only returns `{\"ok\": true}` and asks no database. With an async service that is **the** sign: the event loop itself is standing still. All requests of a process run in *one* thread. If one of them executes a normal blocking call, all others stand, including the simplest. With CPU at 100 % it would be a calculation. At 3 % it is waiting inside a function that does not say `await`.",
          "Yesterday’s deployment brought a new line: when ordering, the exchange rate is fetched, with `requests.get(url)` in an `async def`. On the test system the partner answered in 40 ms, and nobody noticed anything. On Friday evening it needs 25 seconds. Each order now stops *everybody* for 25 seconds, and two orders 50. The number of errors is low because nothing gets finished, neither well nor badly. And Kubernetes makes it worse: it regards the containers as dead and restarts them, in the middle of orders."],
      c: ["warn","Even `/health` is silent and the CPU is low: somebody is blocking the event loop."], bad: ["service"], o: {"mem":{"l":"One: nothing moves","c":["requests.get(rate) in async def, partner takes 25 s","the loop is standing still","200 other requests wait, and /health too"],"hl":[2]}},
      f: [["service","mem","bad","the loop is standing still"]], note: "async def order(): rate = requests.get(URL).json()      # without await, without a time limit", m: ["requests.get(rate) in async def, partner takes 25 s","the loop is standing still","200 other requests wait, and /health too"] },
    { tag: "CONCEPT", n: "Look inside", h: "How do you find the line, now and without a restart?", 
      p: ["**py-spy** reads the memory of a running process from outside: `py-spy dump --pid 1` prints what each thread is doing at this moment. Your program notices nothing and needs no preparation. In a container it needs the permission `SYS_PTRACE`, so clarify that *before* the incident. Take three dumps at intervals of a few seconds. If the same line is at the top all three times, you have it: `recv_into (socket.py)`, below it `get (requests/api.py)`, below it `order (shop.py:88)`.",
          "For the many tasks of an event loop there have been tools of Python itself since version 3.14: `python -m asyncio ps PID` lists all tasks with what they are waiting for, and `pstree` shows who waits for whom. This is useful when the loop is running but some tasks are stuck. And without anything installed: `faulthandler.register(signal.SIGUSR1)` in the program, and `kill -USR1 1` writes all stacks into the log. One line at the start of each service, and one day you will be glad of it."],
      c: ["key","`py-spy dump` three times. For tasks `python -m asyncio ps`. And `faulthandler` built into every service."], on: ["look"], o: {"mem":{"l":"Look inside","c":["three dumps, five seconds apart","the same line at the top each time","shop.py:88 in order(): requests.get"],"hl":[2]}},
      f: [["look","mem","good","the same line at the top each time"]], note: "py-spy dump --pid 1      python3.14 -m asyncio pstree 1", m: ["three dumps, five seconds apart","the same line at the top each time","shop.py:88 in order(): requests.get"] },
    { tag: "SOLUTION", n: "The loop runs again", h: "What helps at once, and what for ever?", 
      p: ["At once: **roll back**, that takes four minutes. Then calmly. The right repair is an asynchronous client, `await client.get(url, timeout=2)`, with `httpx` or `aiohttp`. If there is only a blocking library, `await asyncio.to_thread(fetch)` puts it into a thread. Or you write the endpoint as a normal `def`, and FastAPI does this for you. In any case with a **time limit**, and with an answer for the case that nothing comes: yesterday’s exchange rate is better than no order.",
          "So that you notice it next time *before* the customers do: a small task sleeps for 100 ms again and again and measures how much later it wakes up. This **lag of the loop** belongs in the metrics, with an alarm from half a second. In tests, `asyncio.run(…, debug=True)` reports every step that takes longer than 100 ms. And the linter Ruff knows rules (`ASYNC210` and its relatives) that find `requests.get` in an `async def` before anything is deployed. The program `blocked.py` contains a watchman that even names the line."],
      c: ["key","Async client or `to_thread`, always with a time limit. Measure the lag of the loop, and let Ruff search."], on: ["service"], o: {"mem":{"l":"The loop runs again","c":["the watchman wakes 25 s late","alarm: lag of the loop > 0.5 s","noticed at 17:32 and not at 17:40"],"hl":[2]}},
      f: [["service","mem","good","alarm: lag of the loop > 0.5 s"]], note: "r = await client.get(URL, timeout=2.0)      # or: await asyncio.to_thread(fetch, URL)", m: ["the watchman wakes 25 s late","alarm: lag of the loop > 0.5 s","noticed at 17:32 and not at 17:40"] },
    { tag: "CASE", n: "Two: the empty pool", h: "Why does everything take exactly 30 seconds?", 
      p: ["Three weeks later, a Tuesday. Again low CPU and slow answers, but a different picture: `/health` answers at once, and so do pages from the cache. Everything that needs the database takes *exactly* 30 seconds and then ends with `PoolTimeout: couldn't get a connection after 30.00 sec`. Round numbers such as 5, 30 or 60 seconds are nearly always a **time limit** that somebody has set. The database itself is bored: three connections per process, all in the state `idle in transaction`.",
          "So the connections have been lent, but nobody is working with them. Someone has not given them back. `pg_stat_activity` shows since when, and with which query as the last one: `SELECT … FROM vouchers`. In the code for vouchers there is `conn = pool.getconn()`, then the check, then `putconn`. If the voucher is invalid, an exception is raised in between, and the connection is lost for ever. Three invalid vouchers, and a process is dead. A larger pool would only have made it last longer."],
      c: ["warn","Everything with the database takes exactly 30 s: the pool is empty. `idle in transaction` shows who is keeping connections."], bad: ["service"], o: {"mem":{"l":"Two: the empty pool","c":["voucher invalid → exception before putconn","after 3 times","all database pages of this process stand still"],"hl":[2]}},
      f: [["service","mem","bad","after 3 times"]], note: "SELECT pid, state, now() - xact_start, query FROM pg_stat_activity WHERE state = 'idle in transaction';", m: ["voucher invalid → exception before putconn","after 3 times","all database pages of this process stand still"] },
    { tag: "SOLUTION", n: "Giving back for certain", h: "How does the pool never become empty again?", 
      p: ["At once: restart the affected processes one after the other, the connections are then free. As a repair a **`with`**: `with pool.connection() as conn:` gives back in any case, also after an exception, `return` or the cancellation of a task. In FastAPI the same is done by a dependency with `yield`. Then set limits so that a mistake stays small: `timeout=2` in place of 30, so that you see an error after two seconds and not a standstill, and in PostgreSQL `idle_in_transaction_session_timeout = '30s'`, which cleans up by itself.",
          "And a number for the dashboard: how many are lent, and *how long does one wait* for a connection? A pool in which people wait for longer than 100 ms is an early sign, hours before the standstill. The program `pool.py` goes further and notes for each connection which function has borrowed it, and since when. With that the search takes a minute. If on the other hand the connections really are working, slow queries for example, the pool is only the messenger, and the search goes on in the database."],
      c: ["key","Only ever borrow with `with`. Short waiting limit, a limit in the database, and measure the waiting for a connection."], on: ["service"], o: {"mem":{"l":"Giving back for certain","c":["check_voucher raises","with pool.connection()","given back, the next one gets it"],"hl":[2]}},
      f: [["service","mem","good","with pool.connection()"]], note: "with pool.connection(timeout=2) as conn: check(conn, code)", m: ["check_voucher raises","with pool.connection()","given back, the next one gets it"] },
    { tag: "CASE", n: "Three: the leak on the wrong day", h: "What if the restart is part of the problem?", 
      p: ["A Saturday before Christmas. A process grows quickly, is killed, starts again. While it is starting, the others get its load, grow faster and die too. Soon all six are always about to start: a **crash loop**. The first idea, “more memory”, buys an hour, and that is quite right as a first help! Doubling the limit, more containers, a lower `max-requests`: all of it gives time. But take **one** container out of the traffic beforehand and let it live, as evidence.",
          "In this container you look calmly: which types become more? This time `tracemalloc` shows nothing, although the process has 900 MB. Then the memory does not belong to Python objects but to a library written in C, here the one that shrinks pictures. `memray attach` would show it, but the look at the changes is quicker: since Thursday there has been a new version of it. Back to the old one, pinned, and reported to the project. The lesson “Memory of Long-running Services” describes the calmer version of this search."],
      c: ["warn","In a crash loop buy time first: more memory, more containers. And save one process as evidence."], bad: ["service"], o: {"mem":{"l":"Three: the leak on the wrong day","c":["one dies → the others get its load → they die sooner","crash loop","limit doubled: one hour gained"],"hl":[2]}},
      f: [["service","mem","bad","crash loop"]], note: "kubectl label pod lab-7f9 app=evidence --overwrite      # gets no more traffic, lives on", m: ["one dies → the others get its load → they die sooner","crash loop","limit doubled: one hour gained"] },
    { tag: "PROBLEM", n: "The storm", h: "Why does it not get better although the cause is gone?", 
      p: ["The partner was slow for only two minutes, yet the shop stands still for an hour. Why? A customer who gets no answer presses reload. The app repeats three times. The service itself repeats its call to the partner three times. In the worst case one order becomes **3 × 3 = 9** calls. The load rises just when everything is at its limit, and even when the partner is healthy again, the ninefold load keeps it down. Such a state holds itself up. Nothing is broken any more, and still nothing works.",
          "The way out: **take load away** until the queue is empty, for example by letting in only one of ten requests for five minutes. So that it does not come to that: repeat at *one* level only, with growing and random distances, and with a **budget**: repeated calls may make up at most 10 % of all. And a circuit breaker: after many failures do not ask at all for 30 seconds, but answer at once. The program `storm.py` shows the same two minutes with and without a budget."],
      c: ["warn","Repeating at several levels multiplies. A state that holds itself up is only ended by less load."], bad: ["alarm"], o: {"mem":{"l":"The storm","c":["3 attempts in the app × 3 in the service","9 calls per order","2 minutes of trouble, 1 hour of outage"],"hl":[2]}},
      f: [["alarm","mem","bad","9 calls per order"]], note: "if retries / requests < 0.1: retry_after(random() * 2 ** attempt)", m: ["3 attempts in the app × 3 in the service","9 calls per order","2 minutes of trouble, 1 hour of outage"] },
    { tag: "THEORY", n: "The postmortem", h: "How do you write down what happened?", 
      p: ["Within a few days, not more than two pages. **What did customers notice**, how many, for how long? A **timeline** with times from the channel. The **causes**, in the plural, for there is never just one: a blocking call, *and* no time limit, *and* no alarm for the loop, *and* a test system with a partner that is always quick. What went well, what was luck? And then **measures**, each with a name and a date. Three that get done are better than fifteen that nobody looks at again.",
          "It is written **without blame**. Not “Tom forgot the timeout”, but “the review and the linter let a call without a time limit through”. That is not politeness. If people have to fear punishment, they will conceal the next near-accident, and you learn nothing. Moreover, it is usually true: Tom did what made sense with what they knew. The question is always: *how was it possible*, and what must change so that the next person cannot do the same thing?"],
      c: ["key","Effect, timeline, several causes, few measures with name and date. Without blame, or nobody will tell you anything."], on: ["paper"], o: {"mem":{"l":"The postmortem","c":["“Tom forgot the timeout”","asked again: how was that possible?","rule ASYNC210 in the pipeline, default time limit in the client"],"hl":[2]}},
      f: [["paper","mem","good","asked again: how was that possible?"]], note: "17:32 begins · 17:40 noticed · 17:44 rollback · 17:49 over", m: ["“Tom forgot the timeout”","asked again: how was that possible?","rule ASYNC210 in the pipeline, default time limit in the client"] },
    { tag: "CONCEPT", n: "Before the next time", h: "What do you prepare on quiet days?", 
      p: ["**Alarms on what customers feel**: error rate and p95 of important addresses, and not “CPU above 80 %”, which wakes people at night for nothing. For each alarm a **runbook**, half a page: what does it mean, where do I look, what can I switch off? **Tools in place**: py-spy in the image or as a debug container, `faulthandler` registered, the loop lag and the pool in the metrics, a rollback that anybody can start with one command. All of this costs an afternoon.",
          "And practise. On a Tuesday at eleven somebody makes the partner slow on the test system, and a colleague who does not know it has to find the cause. You will learn more in this hour than from ten documents: the password for the dashboard has expired, nobody has the permission for py-spy, the runbook names a server that no longer exists. Measure two numbers over the year: the time until you **notice** it, and the time until it is **over**. The first can nearly always be halved with one alarm."],
      c: ["key","Alarms on symptoms, half a page of runbook each, tools ready beforehand, and a drill every few months."], on: ["paper"], o: {"mem":{"l":"Before the next time","c":["drill on Tuesday, 11:00","py-spy: “Permission denied”","corrected today and not on a Friday evening"],"hl":[2]}},
      f: [["paper","mem","good","py-spy: “Permission denied”"]], note: "time to detect: 8 min · time to mitigate: 9 min", m: ["drill on Tuesday, 11:00","py-spy: “Permission denied”","corrected today and not on a Friday evening"] },
    { tag: "RECAP", n: "The way", h: "What do you take along?", 
      p: ["First save evidence for 30 seconds, then help, by rolling back, switching off, restarting, then understand. CPU and latency show the direction. If even `/health` is silent, the event loop is blocked, and `py-spy dump` names the line. If only the database pages hang, and for a round number of seconds, the pool is empty. If containers die in turn, buy time and keep one. Repeat calls at one level only and with a budget. And write down afterwards what must change, without looking for someone to blame.",
          "It is Friday again, 17:40, half a year later. The partner for exchange rates is slow. After two seconds the call is given up, the shop takes the rate of this morning, and a yellow light goes on. Nobody rings. The module is finished: you can test load, calculate capacity, keep an eye on memory and help in an emergency. Until now all disturbances came from chance. The next module deals with people who cause them **on purpose**."],
      c: ["key","Evidence, help, understand, learn. In this order, every time."], on: ["paper"], o: {"mem":{"l":"The way","c":["partner slow again","time limit 2 s, old rate, yellow light","nobody notices anything"],"hl":[2]}},
      f: [["paper","mem","good","time limit 2 s, old rate, yellow light"]], note: "symptom → pattern → first help → repair → measure", m: ["partner slow again","time limit 2 s, old rate, yellow light","nobody notices anything"],
      table: [["What you see","Suspicion","First look"],["CPU low, `/health` silent","loop blocked","`py-spy dump`"],["Exactly 30 s, only the database","pool empty","`pg_stat_activity`"],["CPU 100 %","calculation, regex","`py-spy top`"],["Exit code 137 in turn","leak, crash loop","types, native memory"],["All well, still slow","storm of retries","requests per order"]] },
  ],
  code: { title: 'PYTHON', name: "blocked.py", local: "it needs a second thread that keeps watch", src: `"""A watchman in a thread of its own: it notices that the event loop is standing still, and names the line."""
import asyncio, sys, threading, time

HERE = (lambda: 0).__code__.co_filename                        # we look for lines of our own file

class Watchman:
    def __init__(self, limit=0.5): self.limit, self.beat, self.found, self.stop = limit, time.perf_counter(), [], False
    async def pulse(self):                                     # runs in the loop and proves that it is alive
        while not self.stop:
            self.beat = time.perf_counter()
            await asyncio.sleep(0.01)
    def watch(self, thread_id):                                # runs outside and looks at the pulse
        while not self.stop:
            time.sleep(0.02)
            if time.perf_counter() - self.beat > self.limit:
                frame = sys._current_frames()[thread_id]
                while frame and frame.f_code.co_filename != HERE: frame = frame.f_back
                name = frame.f_code.co_name if frame else "?"
                if name not in ("<module>", *self.found): self.found.append(name)

def fetch_rate():                                              # a library that knows nothing of asyncio
    time.sleep(0.7)
    return 1.08

async def order_bad(): return fetch_rate()
async def order_good(): return await asyncio.to_thread(fetch_rate)

async def health(times):
    for _ in range(20):
        start = time.perf_counter(); await asyncio.sleep(0.01)
        times.append(time.perf_counter() - start)

async def run(order):
    await asyncio.to_thread(int)                               # the first call loads the thread pool: do it beforehand
    man, times = Watchman(), []
    pulse = asyncio.create_task(man.pulse())
    threading.Thread(target=man.watch, args=(threading.get_ident(),), daemon=True).start()
    await asyncio.gather(health(times), order(), order())
    man.stop = True; await pulse
    print(f"{order.__name__:11} /health waited more than 1 s: {max(times) > 1}   blocked by: {man.found or 'nobody'}")

if __name__ == "__main__":
    asyncio.run(run(order_bad))
    asyncio.run(run(order_good))`, out: `order_bad   /health waited more than 1 s: True   blocked by: ['fetch_rate']
order_good  /health waited more than 1 s: False   blocked by: nobody
` },
  codes: [{ title: 'PYTHON', name: "pool.py", src: `"""Who is keeping the connections? A pool that notes the borrower, and the mistake with the voucher."""
import asyncio, sys
from contextlib import asynccontextmanager

class Pool:
    def __init__(self, size): self.free, self.lent, self.next = asyncio.Semaphore(size), {}, 0
    async def get(self, timeout=0.05):
        borrower = sys._getframe(1).f_code.co_name
        try:
            async with asyncio.timeout(timeout): await self.free.acquire()
        except TimeoutError:
            holders = sorted(self.lent.values())
            raise TimeoutError(f"pool empty, kept by {holders}") from None
        self.next += 1; self.lent[self.next] = borrower
        return self.next
    def put(self, conn): del self.lent[conn]; self.free.release()
    @asynccontextmanager
    async def connection(self):
        conn = await self.get()
        try: yield conn
        finally: self.put(conn)

def check(code):
    if not code.startswith("XMAS"): raise ValueError("invalid voucher")

async def voucher_bad(pool, code):
    conn = await pool.get()
    check(code)                                                # raises, and put is never reached
    pool.put(conn)

async def voucher_good(pool, code):
    async with pool.connection(): check(code)

async def show_album(pool):
    async with pool.connection(): return "album"

async def main():
    for voucher in (voucher_bad, voucher_good):
        pool = Pool(3)
        for code in ("XMAS1", "HACK", "", "FREE"):
            try: await voucher(pool, code)
            except ValueError: pass
        try: result = await show_album(pool)
        except TimeoutError as error: result = f"TimeoutError, {error}"
        print(f"{voucher.__name__}: still lent {len(pool.lent)} → {result}")

asyncio.run(main())`, out: `voucher_bad: still lent 3 → TimeoutError, pool empty, kept by ['voucher_bad', 'voucher_bad', 'voucher_bad']
voucher_good: still lent 0 → album
` }, { title: 'PYTHON', name: "storm.py", src: `"""A partner is down for two minutes. How long does the trouble last? One step = one second."""

def play(attempts, budget=None, capacity=100, orders=60, seconds=900):
    due, bad_seconds, most = {}, 0, 0                          # due: {second: [number of calls, by attempt]}
    for now in range(seconds):
        calls = due.pop(now, {}); calls[1] = orders
        total = sum(calls.values()); most = max(most, total)
        broken = 60 <= now < 180
        # overloaded, it gets even less done than normally: everybody disturbs everybody
        done = 0 if broken else min(total, capacity if total <= capacity * 1.2 else capacity * capacity // total)
        failed = total - done
        if failed > orders * 0.1: bad_seconds += 1
        for attempt, n in calls.items():
            again = failed * n // total if attempt < attempts else 0
            if budget is not None: again = min(again, int(orders * budget))
            if again:
                slot = due.setdefault(now + 1, {}); slot[attempt + 1] = slot.get(attempt + 1, 0) + again
    return bad_seconds, most

for name, options in (("no repetition", dict(attempts=1)), ("9 attempts (3 × 3)", dict(attempts=9)),
                      ("9 attempts, budget 10 %", dict(attempts=9, budget=0.1))):
    bad, most = play(**options)
    print(f"{name:24} disturbed for {bad:3} seconds, at most {most:3} calls per second")`, out: `no repetition            disturbed for 120 seconds, at most  60 calls per second
9 attempts (3 × 3)       disturbed for 840 seconds, at most 540 calls per second
9 attempts, budget 10 %  disturbed for 121 seconds, at most 108 calls per second
` }, { title: 'PYTHON', name: "postmortem.py", src: `"""From the channel to the numbers of the postmortem."""
import re
from datetime import datetime

CHANNEL = """
17:32 [begin] partner for exchange rates becomes slow
17:40 [noticed] customer rings, alarm p95 > 30 s
17:41 Lea leads, Tom examines, Ben writes to customers
17:43 [evidence] py-spy dump saved: shop.py:88 order() requests.get
17:44 [action] rollback of yesterday's deployment
17:46 [action] /health answers again in container 1
17:49 [over] p95 at 210 ms
"""
events = [(datetime.strptime(t, "%H:%M"), kind, text) for t, kind, text
          in re.findall(r"^(\\d\\d:\\d\\d) (?:\\[(\\w+)\\] )?(.+)$", CHANNEL, re.M)]
at = {kind: when for when, kind, _ in reversed(events) if kind}

def minutes(a, b): return int((at[b] - at[a]).total_seconds() // 60)

print("until noticed :", minutes("begin", "noticed"), "min")
print("until first action:", minutes("noticed", "action"), "min")
print("until over    :", minutes("noticed", "over"), "min, altogether", minutes("begin", "over"))
print("evidence before the first action:", at["evidence"] < at["action"])

measures = [("rule ASYNC210 in the pipeline", "Tom", "2027-01-15"), ("alarm on loop lag > 0.5 s", "Lea", "2027-01-20"),
            ("be more careful", None, None)]
for what, who, until in measures:
    print("  ok     " if who and until else "  NO GOOD", what, f"({who}, {until})" if who else "(nobody, never)")
availability = 1 - minutes("begin", "over") / (30 * 24 * 60)
print(f"availability this month: {availability:.3%}, allowed at 99.9 %: {30 * 24 * 60 * 0.001:.0f} minutes")`, out: `until noticed : 8 min
until first action: 4 min
until over    : 9 min, altogether 17
evidence before the first action: True
  ok      rule ASYNC210 in the pipeline (Tom, 2027-01-15)
  ok      alarm on loop lag > 0.5 s (Lea, 2027-01-20)
  NO GOOD be more careful (nobody, never)
availability this month: 99.961%, allowed at 99.9 %: 43 minutes
` }],
  quiz: [["An async service: CPU 3 %, nobody gets an answer, not even /health. What do you suspect?",["The database is full","A blocking call is holding up the event loop","The disk is full"],1,"`/health` needs neither database nor disk. If it is silent, the loop is standing still."],["Only pages with the database hang, each for exactly 30 seconds. What is it?",["A blocked event loop","A leak","An empty connection pool with a waiting limit"],2,"Round numbers are time limits. Look into `pg_stat_activity` for who keeps connections."],["What comes first in an incident?",["Save evidence briefly, then make it better for customers","Find the cause completely","Write the postmortem"],0,"First help, then understand. But a stack dump of 30 seconds beforehand is worth gold."]],
  cheat: ["Order: one leads · save evidence (30 s) · help (rollback, switch off, restart) · understand · learn.","CPU high = calculating. CPU low and slow = waiting. All or some? What has changed?","`/health` silent: loop blocked → `py-spy dump --pid 1` three times, `python -m asyncio ps PID` (3.14).","Repair: async client or `asyncio.to_thread`, time limit, metric for the lag of the loop, Ruff `ASYNC210`.","Exactly 30 s: pool empty → `idle in transaction` in `pg_stat_activity`; `with pool.connection(timeout=2)`.","Crash loop: buy time, take one container out of the traffic as evidence.","Retries at one level only, random growing distance, budget 10 %, circuit breaker.","Postmortem: effect, timeline, causes (plural), measures with name and date, no blame."],
}),
/* == end incident-python == */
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
` }, { title: 'PYTHON', name: "real_load.py", local: "it starts a small server and 32 threads on your own computer", src: `"""A small load generator against a server on this very computer: 4 places, 100 ms each."""
import http.client, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

places = threading.Semaphore(4)                                # as if there were 4 database connections

class Shop(BaseHTTPRequestHandler):
    protocol_version, wbufsize, disable_nagle_algorithm = "HTTP/1.1", -1, True
    now, most, lock = 0, 0, threading.Lock()                   # how many are at the door?
    def do_GET(self):
        with Shop.lock: Shop.now += 1; Shop.most = max(Shop.most, Shop.now)
        with places: time.sleep(0.1)
        with Shop.lock: Shop.now -= 1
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

def run(port, customers, seconds=1.5):
    Shop.most = 0; times, errors, start = [], [], time.perf_counter()
    end = start + seconds
    crew = [threading.Thread(target=customer, args=(port, end, times, errors)) for _ in range(customers)]
    for t in crew: t.start()
    for t in crew: t.join()
    return len(times) / (time.perf_counter() - start), Shop.most, len(errors)

if __name__ == "__main__":
    with Server(("127.0.0.1", 0), Shop) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        port = server.server_address[1]
        rate1, most1, errors1 = run(port, 1)
        rate4, most4, errors4 = run(port, 4)
        rate32, most32, errors32 = run(port, 32)
        server.shutdown()
    print("errors:", errors1 + errors4 + errors32)
    print("1 → 4 customers: clearly more done:", rate4 > 1.6 * rate1)
    print("4 → 32 customers: hardly more done:", rate32 < 1.6 * rate4)
    print("at the door at the same time:", most1, "and", most4, "- with 32 customers more than twice the 4 places:", most32 > 8)`, out: `errors: 0
1 → 4 customers: clearly more done: True
4 → 32 customers: hardly more done: True
at the door at the same time: 1 and 4 - with 32 customers more than twice the 4 places: True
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
