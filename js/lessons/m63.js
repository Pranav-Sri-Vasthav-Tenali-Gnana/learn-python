import { lesson } from '../mk.js';

export default {
/* == hld-python-stack == */
'hld-python-stack': lesson({
  min: 32,
  learn: ["Turn vague wishes into numbers","Work out how many processes a service needs","Choose a framework with reasons","Decide what goes into a queue","Choose stores by access pattern","Defend a decision and name its price"],
  met: ["Input", "Operation", "Result"],
  boxes: [["need","Requirements","question","wishes as numbers"],["web","Web tier","route","framework, workers"],["queue","Queue","layers","work for later"],["store","Stores","db","truth, cache, files"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The parcel service", h: "“Build us parcel tracking. In Python.”", 
      p: ["A courier wants its customers to see where their parcel is. Drivers scan parcels, customers ask, and once a day the accounts department wants a list. In the interview the sentence is just as short: “Design parcel tracking.” The beginner starts at once: “FastAPI, Redis, Kafka, Kubernetes.” That is a shopping list, not a design. When asked “why Kafka?”, they have no answer, for nobody has yet said how many parcels there are.",
          "This module is about system design with a view to Python: what the interpreter can do, how many processes are needed, what is better given away. This first lesson provides the tool for all others. First we turn wishes into numbers, then numbers into parts, and for each part we say what it costs. The goal is not the biggest architecture but the smallest one that keeps the promise, with a clear statement of when it has to grow."],
      c: ["key","First numbers, then parts. A name without a reason is not a design."], on: ["need"], o: {"mem":{"l":"The parcel service","c":["“parcel tracking”","users, rates, sizes, limits","the smallest system that holds"],"hl":[2]}},
      f: [["need","mem","good","users, rates, sizes, limits"]], note: "# not yet: FastAPI + Redis + Kafka + Kubernetes", m: ["“parcel tracking”","users, rates, sizes, limits","the smallest system that holds"] },
    { tag: "CONCEPT", n: "Questions", h: "What do you ask in the first five minutes?", 
      p: ["**What must it do?** Scan, show the status, report. And what expressly not: no payment, no route planning. **How much?** 2 million parcels a day, 8 scans each, each parcel is looked up 5 times. **How fast?** The status within 200 milliseconds for 95 of 100 requests. **How fresh?** A scan may take up to 10 seconds until it appears. **What must never happen?** A scan must not get lost; it is evidence in case of damage.",
          "The last two questions decide the most, and they are asked the least. “Up to 10 seconds old” permits a cache and a queue. “Never lost” forbids answering before the scan is safely written. For the list of the accounts department, a delay of an hour is no problem, so it need not run on the same database as the customers. Write the answers down where the interviewer can see them. You will need them as a reason for each later decision."],
      c: ["key","What, how much, how fast, how fresh, what must never happen. The last two decide the architecture."], on: ["need"], o: {"mem":{"l":"Questions","c":["“fresh within 10 s, never lose a scan”","allows","cache and queue, but write before answering"],"hl":[2]}},
      f: [["need","mem","good","allows"]], note: "# 2 M parcels/day, 8 scans, 5 lookups, p95 < 200 ms", m: ["“fresh within 10 s, never lose a scan”","allows","cache and queue, but write before answering"] },
    { tag: "CONCEPT", n: "Estimating", h: "How many requests per second are that?", 
      p: ["A day has 86,400 seconds; for mental arithmetic take 100,000. Scans: 2 million × 8 = 16 million a day, so about 160 per second on average, or 185 exactly. But parcels are not scanned evenly. In the morning, when the vans leave, it is five times as much, so nearly 1,000 per second. Lookups: 10 million a day, 116 on average, at the peak about 600. Always calculate with the **peak**, since the average never causes trouble.",
          "Storage: a scan is about 200 bytes, with index 400. 16 million a day are 6.4 GB, and in a year 2.3 TB. This is the number that matters here: not the requests, but the amount of data. One PostgreSQL can handle 1,000 inserts per second; 2.3 TB a year in one table, however, becomes a burden. So partition by month, and move old months to cheap files. Without the calculation you would have found the wrong problem."],
      c: ["key","Average × peak factor. And look for the number that hurts: here it is the storage."], on: ["need"], o: {"mem":{"l":"Estimating","c":["16 M scans per day","÷ 86,400 × 5","about 930 per second at the peak"],"hl":[2]}},
      f: [["need","mem","good","÷ 86,400 × 5"]], note: "peak = per_day / 86_400 * 5; storage = per_day * 400 * 365", m: ["16 M scans per day","÷ 86,400 × 5","about 930 per second at the peak"] },
    { tag: "THEORY", n: "How many processes", h: "What can one Python process do?", 
      p: ["**Little's law**: in the system there are on average as many requests as arrive per second, times the seconds each one stays. 1,000 per second at 50 milliseconds are 50 at the same time. Now ask what fills the 50 milliseconds. 45 are waiting for the database, 5 are calculating in Python. A process has one core because of the GIL, so at 5 ms of calculation it can do 200 requests per second at most. For 1,000 you need five full processes, and that is with 100 % load.",
          "Nobody runs at 100 %. The closer to full load, the longer the queue: at 50 % the wait is hardly noticeable, at 90 % it is many times as long, at 99 % it explodes. Plan for 60 to 70 %. So five divided by 0.65, that is eight processes, plus a reserve in case one machine fails: twelve. Whether threads or asyncio wait **within** a process does not change these eight. It only decides how many requests can wait at the same time in each process."],
      c: ["warn","Async lifts the limit on waiting, not the one on calculating. CPU time per request decides the number of processes."], bad: ["web"], o: {"mem":{"l":"How many processes","c":["1,000/s × 5 ms CPU = 5 cores","÷ 0.65 load","8 processes, 12 with a reserve"],"hl":[2]}},
      f: [["web","mem","bad","÷ 0.65 load"]], note: "processes = ceil(peak * cpu_seconds / 0.65)", m: ["1,000/s × 5 ms CPU = 5 cores","÷ 0.65 load","8 processes, 12 with a reserve"] },
    { tag: "CONCEPT", n: "Framework", h: "Django, Flask or FastAPI?", 
      p: ["Ask about the work, not about fashion. **Django**: if there are many tables, forms, users with rights and an administration, that is, nearly every business application. The admin interface alone saves weeks. **FastAPI**: if the product is an API, with checked input, documentation from the types, and many requests that wait for other services. **Flask**: small, or an existing project. In the measurement “requests per second with hello world” they differ. In reality the database takes up most of the time.",
          "For parcel tracking: scans come from devices as JSON, the lookup is an API for app and website. That speaks for FastAPI. The customer service, however, needs screens to search and correct things. For that Django with its admin on the same database would be sensible as a second, small application. If the team knows Django and nobody knows FastAPI, take Django for both. Say so in the interview: the knowledge of the team is an honest technical reason."],
      c: ["key","Many screens and rights: Django. An API that waits for others: FastAPI. And what the team knows counts."], on: ["web"], o: {"mem":{"l":"Framework","c":["JSON from devices, public API","types, documentation, waiting","FastAPI, plus Django admin for the service desk"],"hl":[2]}},
      f: [["web","mem","good","types, documentation, waiting"]], note: "# hello-world benchmarks say nothing about your database", m: ["JSON from devices, public API","types, documentation, waiting","FastAPI, plus Django admin for the service desk"] },
    { tag: "CONCEPT", n: "What into the queue?", h: "What must the user not wait for?", 
      p: ["Three questions. Does the user need the result **now**? Does it take longer than half a second, or can the other side fail? Must it be repeated until it succeeds? The text message “your parcel arrives today” goes to a foreign provider, takes two seconds and sometimes fails: into the queue. The scan itself: the driver needs only “received”. The daily list: runs for ten minutes, so it goes there as well, started by a clock.",
          "Which queue? Redis with RQ or Celery is enough for tens of thousands of tasks per minute, and Redis is often there already. RabbitMQ if priorities and routing are needed. A managed one, such as SQS, if nobody wants to look after a server. Kafka is something else: a **log** that several readers read independently of each other, also again from the beginning. If only one worker sends messages, Kafka is too much. And with small amounts a table in PostgreSQL with `SKIP LOCKED` does it too."],
      c: ["warn","A queue makes the answer quick, but the result comes later. The user has to see this."], on: ["queue"], o: {"mem":{"l":"What into the queue?","c":["text message: 2 s, sometimes fails","queue + worker + retries","the scan answers in 20 ms"],"hl":[2]}},
      f: [["queue","mem","good","queue + worker + retries"]], note: "# Kafka: many independent readers, replay. One worker? Redis, SQS or a table.", m: ["text message: 2 s, sometimes fails","queue + worker + retries","the scan answers in 20 ms"] },
    { tag: "CONCEPT", n: "Stores", h: "Which database for which question?", 
      p: ["Begin with **one** PostgreSQL. It can do relations, JSON, full text, queues and time series up to a considerable size. Every further store means: operating it, backing it up, and keeping two truths equal. So for each additional one, name the question that PostgreSQL does not answer well. “The latest status by parcel number, 600 times per second, may be 10 seconds old”: a cache in Redis, optional at this amount, since a primary key lookup takes one millisecond.",
          "“Photo of the front door as proof, 200 KB each”: object storage such as S3; in the database there is only the key. “Sums over a year by region”: a column store, such as ClickHouse, or Parquet files with DuckDB, for a row database reads far too much for that. “Find the parcel by a half-remembered address”: PostgreSQL with trigrams first, Elasticsearch only when that is no longer enough. The truth always lies in **one** place, and all others can be rebuilt from it."],
      c: ["key","PostgreSQL first. For each further store, name the question it answers better."], on: ["store"], o: {"mem":{"l":"Stores","c":["status, photo, yearly sum, address search","access pattern","PostgreSQL, S3, column store, trigram index"],"hl":[2]}},
      f: [["store","mem","good","access pattern"]], note: "# cache, search and reports can be rebuilt; the scans cannot", m: ["status, photo, yearly sum, address search","access pattern","PostgreSQL, S3, column store, trigram index"] },
    { tag: "PROBLEM", n: "Synchronous or not", h: "Do you need async?", 
      p: ["Look at what a request does while it waits. If it goes to the database for one millisecond and calculates for five, async is no gain: 40 threads in a process are enough, and the code remains simple. If it calls three foreign services of 300 milliseconds each, or if 10,000 clients hold a connection open, threads are too expensive, and async is right. Mixed forms are quite possible: scans synchronous, the live map for customers as an asynchronous service of its own.",
          "The danger lies in half of it. A single blocking call in an async service, an old driver, a `requests.get`, a large JSON, stops everybody. In a synchronous one it stops only one thread. So for async you need a team that knows this, drivers that can do it, and a measurement of the delay of the loop. If one of these is missing, the synchronous version with a few more processes is not the worse design but the safer one. Machines are cheaper than nights."],
      c: ["warn","One blocking call in an async service stops all requests. In a threaded one, only its own."], bad: ["web"], o: {"mem":{"l":"Synchronous or not","c":["1 ms database, 5 ms CPU","threads are enough","3 × 300 ms foreign services: async"],"hl":[2]}},
      f: [["web","mem","bad","threads are enough"]], note: "# 10,000 open connections or slow partners → async; otherwise threads", m: ["1 ms database, 5 ms CPU","threads are enough","3 × 300 ms foreign services: async"] },
    { tag: "CONCEPT", n: "One or many services", h: "Monolith or microservices?", 
      p: ["Splitting solves a problem of **teams**: thirty people who get in each other's way when deploying. With five people it creates one: networks between functions, distributed transactions, seven repositories. The answer for parcel tracking is a well-ordered monolith with modules, `scans`, `tracking`, `billing`, which only talk to each other through clear functions. It is started in several **roles** from the same code: web, worker, clock.",
          "What is a good reason to separate something after all? A completely different load: the scan intake must hold even if the website is overloaded, so give it processes of its own, first with the same code. Other needs: a model that needs a graphics card. Another safety level: payment data. Then one part is cut out, at a place where the module boundary has already proved itself. “We begin with a monolith and here is the line along which I would cut” is a strong sentence."],
      c: ["key","One code base, several roles: web, worker, clock. Cut only along a boundary that has proved itself."], on: ["web"], o: {"mem":{"l":"One or many services","c":["one repository","roles: web × 18, worker × 4, clock × 1","separate load, one deployment"],"hl":[2]}},
      f: [["web","mem","good","roles: web × 18, worker × 4, clock × 1"]], note: "python -m parcels web | worker | clock", m: ["one repository","roles: web × 18, worker × 4, clock × 1","separate load, one deployment"] },
    { tag: "CASE", n: "What breaks?", h: "What happens if a part fails?", 
      p: ["Go through each part and ask: what if it is gone? **Cache gone**: the lookups hit the database, 600 per second, it holds that. **Queue gone**: no text messages; the scans must go on, so write the message to a table first and pass it on from there. **Database gone**: no lookup, no scan. This is the weak point. A standby server that takes over in 30 seconds, and devices that keep their scans until they are confirmed. That is what makes “never lost” true.",
          "Then double deliveries: the device sends again, because it received no answer. So each scan gets an id **from the device**, with a unique constraint, and the second one does no harm. And overload: rather refuse with 429 than make everyone slow; first the website, last the scans. In the interview pick two of these cases and go into depth. It shows more than listing twelve buzzwords, since it is exactly what someone who has run a system thinks about."],
      c: ["warn","Ask of each part: what if it is gone, what if it is slow, what if something comes twice?"], on: ["store"], o: {"mem":{"l":"What breaks?","c":["device repeats a scan","id from the device + UNIQUE","stored once"],"hl":[2]}},
      f: [["store","mem","good","id from the device + UNIQUE"]], note: "INSERT INTO scan (id, …) ON CONFLICT (id) DO NOTHING", m: ["device repeats a scan","id from the device + UNIQUE","stored once"] },
    { tag: "CONCEPT", n: "Money", h: "What does it cost, and who looks after it?", 
      p: ["Count it once: scans and lookups together need 12 processes, and 18 if one of three machines may fail. That is three machines of about 80 dollars a month. A database with a standby, 800. Storage: 2.3 TB a year, in the database about 250 dollars a month after the first year, as Parquet in object storage 10 to 20. Text messages: 2 million a day at half a cent are 10,000 dollars **a day**. This number turns the whole design upside down: notifications by app and e-mail, text only if the customer pays for it.",
          "Nobody asked about it, and yet it is the most important discovery. So always look for the largest item. After that comes the most expensive resource, people. A managed database costs twice as much as your own server and saves the person who gets up at night. With each additional system, ask who will look after it. “We take the managed one, as we are five people” is a decision with a reason, a price and a limit, and that is all there is to a good one."],
      c: ["key","Look for the largest item. Often it is not the servers but messages, traffic or people."], on: ["need"], o: {"mem":{"l":"Money","c":["2 M text messages per day × $0.005","$10,000 per day","by app, text only on request"],"hl":[2]}},
      f: [["need","mem","good","$10,000 per day"]], note: "servers ≈ $240, database ≈ $800, messages ≈ $300,000 per month", m: ["2 M text messages per day × $0.005","$10,000 per day","by app, text only on request"] },
    { tag: "PROBLEM", n: "Defending it", h: "“Why not Kafka?”", 
      p: ["The question is not an attack but an invitation. A good answer has four parts. **Decision**: “A table as an outbox and SQS.” **Reason**, from the numbers: “There are 50 messages per second and one reader.” **Price**: “We cannot replay old events.” **Limit**: “If three more teams want to read the scans, or if we need a replay, I would change to Kafka, and the outbox is the place where I connect it.” That takes 20 seconds and needs no buzzword.",
          "If you do not know something, say so, and say how you would find out: “I do not know the write rate of this disk by heart; I would measure it with a day's data.” This costs no points. Defending a wrong number does. In a real project write these four sentences down, one page per decision, in the repository. In a year somebody will ask why there is no Kafka. Then the answer is there, together with the limit at which it no longer holds."],
      c: ["key","Decision, reason, price, limit. Four sentences for each choice."], bad: ["queue"], o: {"mem":{"l":"Defending it","c":["“why not Kafka?”","50/s, one reader, no replay","outbox + SQS, until three teams read"],"hl":[2]}},
      f: [["queue","mem","bad","50/s, one reader, no replay"]], note: "docs/adr/0004-queue.md: decision, reason, price, limit", m: ["“why not Kafka?”","50/s, one reader, no replay","outbox + SQS, until three teams read"] },
    { tag: "RECAP", n: "The design on one page", h: "What do we keep?", 
      p: ["FastAPI, 18 processes on three machines, so that 12 remain if one fails. One PostgreSQL with a standby, scans partitioned by month, old months as Parquet. Photos in object storage. An outbox table, a queue and four workers for messages. The accounts list is made at night from the Parquet files. No Kafka, no microservices, no Kubernetes, and for each of these a sentence that says when that would change. That holds for ten times as many parcels, except for the database, and we know it.",
          "In an interview go in this order: questions, numbers, a drawing with few boxes, the path of one request, then depth in two places, at the end weaknesses and costs. Speak about Python where it matters: CPU time per request, number of processes, blocking calls. The next lessons take up single parts: scaling, processing in the background, real time, analysis and language models. The way there is always the same as here."],
      c: ["key","Questions, numbers, few boxes, one path, depth in two places, costs."], on: ["need"], o: {"mem":{"l":"The design on one page","c":["2 M parcels a day","numbers → parts → price","one page that everybody understands"],"hl":[2]}},
      f: [["need","mem","good","numbers → parts → price"]], note: "web × 18 → PostgreSQL + standby → outbox → queue → worker × 4", m: ["2 M parcels a day","numbers → parts → price","one page that everybody understands"],
      table: [["Question","First answer"],["how many processes?","peak × CPU time ÷ 0.65"],["framework","screens: Django, API: FastAPI"],["queue","Redis or SQS; Kafka for many readers"],["store","PostgreSQL, others with a reason"],["async?","many slow partners or open connections"],["monolith?","yes, with modules and roles"]] },
  ],
  code: { title: 'PYTHON', name: "capacity.py", src: `from math import ceil

DAY = 86_400

def human(n, unit=""):
    for size, sign in ((1e12, "T"), (1e9, "G"), (1e6, "M"), (1e3, "k")):
        if n >= size:
            return f"{n / size:.1f} {sign}{unit}"
    return f"{n:.0f} {unit}".strip()

class Load:
    def __init__(self, name, per_day, peak, cpu_ms, wait_ms, size=0):
        self.name, self.per_day, self.size = name, per_day, size
        self.average = per_day / DAY
        self.peak = self.average * peak
        self.cpu, self.total = cpu_ms / 1000, (cpu_ms + wait_ms) / 1000

    def cores(self):                                     # cores that only calculate
        return self.peak * self.cpu

    def at_once(self):                                   # Little's law
        return self.peak * self.total

parcels = 2_000_000
loads = [Load("scans", parcels * 8, 5, cpu_ms=4, wait_ms=6, size=400),
         Load("lookups", parcels * 5, 5, cpu_ms=5, wait_ms=3)]

print(f"{'':<9}{'average':>9}{'peak':>8}{'at once':>9}{'cores':>7}{'per year':>10}")
for l in loads:
    print(f"{l.name:<9}{l.average:>7.0f}/s{l.peak:>6.0f}/s{l.at_once():>9.1f}{l.cores():>7.1f}{human(l.per_day * l.size * 365, 'B') if l.size else '-':>10}")

cores = sum(l.cores() for l in loads)
for load in (1.0, 0.65):
    print(f"processes at {load:.0%} load: {ceil(cores / load)}")
needed = ceil(cores / 0.65)
machines = 3
per_machine = ceil(needed / (machines - 1))              # one machine may fail
print(f"{machines} machines with {per_machine} processes: {machines * per_machine}, and {(machines - 1) * per_machine} if one fails")

prices = {"web machines": machines * 80, "database + standby": 800, "2.3 TB in the database": 2300 * 0.11,
          "2.3 TB as Parquet": 2300 * 0.3 * 0.023, "text messages": parcels * 30 * 0.005}
print("per month:")
for name, dollars in sorted(prices.items(), key=lambda kv: -kv[1]):
    print(f"   {name:<24}\${dollars:>10,.0f}")`, out: `           average    peak  at once  cores  per year
scans        185/s   926/s      9.3    3.7    2.3 TB
lookups      116/s   579/s      4.6    2.9         -
processes at 100% load: 7
processes at 65% load: 11
3 machines with 6 processes: 18, and 12 if one fails
per month:
   text messages           $   300,000
   database + standby      $       800
   2.3 TB in the database  $       253
   web machines            $       240
   2.3 TB as Parquet       $        16
` },
  codes: [{ title: 'PYTHON', name: "waiting.py", src: `from math import factorial

def waiting_share(servers, load):                        # Erlang C: how many have to wait at all?
    a = servers * load
    top = a ** servers / factorial(servers) / (1 - load)
    return top / (sum(a ** k / factorial(k) for k in range(servers)) + top)

def wait_ms(servers, load, service_ms):
    return waiting_share(servers, load) * service_ms / (servers * (1 - load))

print("average wait in ms, if one request needs 5 ms of a core")
print(f"{'load':>6}" + "".join(f"{n:>9} proc." for n in (1, 4, 12)))
for load in (0.5, 0.65, 0.8, 0.9, 0.95, 0.99):
    waits = [wait_ms(n, load, 5) for n in (1, 4, 12)]
    print(f"{load:>6.0%}" + "".join(f"{w:>15.1f}" for w in waits), " " + "#" * min(40, round(waits[0] / 5)))

# --- which framework for async? A process can hold only so many who wait ---
def processes(rate, cpu_ms, wait_ms, at_once_per_process, load=0.65):
    by_cpu = rate * cpu_ms / 1000 / load
    by_waiting = rate * (cpu_ms + wait_ms) / 1000 / at_once_per_process
    return by_cpu, by_waiting

for title, cpu, wait in (("own database", 5, 3), ("three partners", 5, 900)):
    for kind, places in (("40 threads", 40), ("asyncio", 5000)):
        by_cpu, by_waiting = processes(600, cpu, wait, places)
        need = max(by_cpu, by_waiting)
        print(f"{title:<15}{kind:<11} CPU: {by_cpu:4.1f}  waiting: {by_waiting:4.1f}  → {need:4.1f} processes, limited by {'CPU' if by_cpu >= by_waiting else 'waiting'}")`, out: `average wait in ms, if one request needs 5 ms of a core
  load        1 proc.        4 proc.       12 proc.
   50%            5.0            0.4            0.0  #
   65%            9.3            1.3            0.1  ##
   80%           20.0            3.7            0.8  ####
   90%           45.0            9.8            2.7  #########
   95%           95.0           22.3            6.7  ###################
   99%          495.0          122.2           40.0  ########################################
own database   40 threads  CPU:  4.6  waiting:  0.1  →  4.6 processes, limited by CPU
own database   asyncio     CPU:  4.6  waiting:  0.0  →  4.6 processes, limited by CPU
three partners 40 threads  CPU:  4.6  waiting: 13.6  → 13.6 processes, limited by waiting
three partners asyncio     CPU:  4.6  waiting:  0.1  →  4.6 processes, limited by CPU
` }],
  quiz: [["1,000 requests per second need 5 ms of CPU each. How many processes do you plan?",["5","About 8, since the load should stay near 65 %","1 with asyncio"],1,"5 cores of pure work, divided by 0.65. Asyncio does not reduce CPU time."],["One worker sends 50 text messages per second. Which queue is appropriate?",["Kafka, to be on the safe side","Redis, SQS or a table","None, send within the request"],1,"Kafka is worth it for many independent readers and for replaying."],["Which question decides whether a cache is allowed?",["How old may the data be?","How many tables are there?","Which framework is used?"],0,"“Up to 10 seconds old” permits a cache. “Always exact” does not."]],
  cheat: ["Ask: what, how much, how fast, how fresh, what must never happen.","Per second = per day ÷ 86,400 × peak factor.","Little: at once = rate × time. Cores = rate × CPU time.","Plan 60–70 % load and the loss of one machine.","Django: many screens. FastAPI: API and waiting. What the team knows.","One PostgreSQL first; each further store needs a question.","Monolith with modules, started as web, worker and clock.","For each choice: decision, reason, price, limit."],
}),
/* == end hld-python-stack == */
/* == scaling-python-services == */
'scaling-python-services': lesson({
  min: 33,
  learn: ["Find the real bottleneck before adding machines","Choose processes, threads and pods sensibly","Scale automatically and know its limits","Protect the database from many pods","Move hot paths out of Python","Use caches without a stampede"],
  met: ["Input", "Operation", "Result"],
  boxes: [["load","Load","chart","rate, peak, jump"],["pod","Pods","layers","processes, threads"],["share","Shared parts","db","database, cache"],["hot","Hot path","code","out of Python"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The quiz app", h: "What happens at 20:15?", 
      p: ["A quiz show on television has an app. All day long 50 people play. At 20:15 the presenter says “Join in now!”, and within 20 seconds there are 200,000. The app answers for ten seconds, then only spinning wheels are seen. The team had added pods beforehand, 40 instead of 4. It did not help. On the contrary: the forty pods opened 1,600 connections to the database, and that gave up.",
          "Scaling does not mean “more of everything”. It means finding the part that is full, relieving exactly this one, and knowing which will be full next. In Python there is a second question: whether more processes are needed or less Python. In this lesson we go from the inside to the outside: process, pod, group of pods, then the shared parts behind them, and at the end the hot path that is given to another language. After each step stands the question: what is the limit now?"],
      c: ["key","More pods relieve only what is in the pods. What everybody shares gets fuller."], on: ["load"], o: {"mem":{"l":"The quiz app","c":["4 → 40 pods","40 connections each","1,600 connections: the database gives up"],"hl":[2]}},
      f: [["load","mem","good","40 connections each"]], note: "# the bottleneck moves; ask after each step where it is now", m: ["4 → 40 pods","40 connections each","1,600 connections: the database gives up"] },
    { tag: "CONCEPT", n: "Up or out", h: "Larger machine or more machines?", 
      p: ["**Up**: a larger machine. No change in the code, no new kind of failure, but a limit and a single point that can fail. For databases this is the first and often the best way, for a server with 64 cores can do a great deal. **Out**: more machines of the same kind. For this the service must be **stateless**: no request may depend on ending up at the same process as the one before. What is remembered lies in the database, in Redis or in a signed cookie.",
          "In Python the trap already lies within one machine. A dictionary at module level as a cache, a counter in a variable, a file under `/tmp`: with one process everything works. With four worker processes each has its own, and the player sees 10 points, then 0, then 10. So a Python service is distributed from the second process on. Whoever takes this seriously from the beginning can go from 4 to 400 later without changing the code."],
      c: ["warn","From the second worker process on, a global variable is no longer shared state."], on: ["pod"], o: {"mem":{"l":"Up or out","c":["scores = {} in the module","4 workers","4 different scores"],"hl":[2]}},
      f: [["pod","mem","good","4 workers"]], note: "redis.zincrby(\"scores\", 10, player)   # not: scores[player] += 10", m: ["scores = {} in the module","4 workers","4 different scores"] },
    { tag: "CONCEPT", n: "Inside a pod", h: "How many processes and threads?", 
      p: ["A pod with 1 CPU gets one worker process for code that calculates. A second one would only make both take turns. With 4 CPUs, four. If requests mainly wait, threads are added, for example 1 process with 20 threads, or asyncio. The old formula `2 × cores + 1` comes from times when the machine belonged to the application alone. In a container `os.cpu_count()` also returns the cores of the **machine**, not the limit of the pod. With 64 cores and a limit of 1 you then start 129 processes. Since 3.13 `os.process_cpu_count()` is a little better, but it does not see the limit of the container either.",
          "So set the number explicitly. Many small pods or few large ones? Memory decides. Each process loads all modules, 150 to 400 MB with pandas or models. With `preload_app` in Gunicorn, processes share what was loaded before the `fork`. For large models few pods with several processes are better, for light services one process per pod, since Kubernetes then restarts and distributes more finely."],
      c: ["warn","`cpu_count()` in a container reports the cores of the machine. Set the number of workers yourself."], on: ["pod"], o: {"mem":{"l":"Inside a pod","c":["64 cores, limit 1 CPU","2 × 64 + 1 workers","129 processes take turns on one core"],"hl":[2]}},
      f: [["pod","mem","good","2 × 64 + 1 workers"]], note: "gunicorn app:app --workers 1 --threads 20   # pod with 1 CPU, mostly waiting", m: ["64 cores, limit 1 CPU","2 × 64 + 1 workers","129 processes take turns on one core"] },
    { tag: "THEORY", n: "Automatic scaling", h: "Does the autoscaler save us at 20:15?", 
      p: ["The autoscaler looks every 15 seconds at the average load and orders pods until it fits. Then a pod needs a machine, the image, the start of Python, the import of all modules, a warm-up: 40 to 90 seconds, minutes if a machine has to be started. It is good for the slow rise over the morning. A jump by a factor of 4,000 within 20 seconds is over before the first new pod answers. The program calculates it: during these 90 seconds most requests are lost.",
          "What helps: **scale by the clock**, because the show is in the calendar. At 20:00 there are 60 pods. **Shorten the start**: a small image, late imports, no migration at startup. **Take the load off the peak**: spread the requests by letting the app wait a random time between 0 and 10 seconds. And **queue up honestly**: a waiting page from the CDN is better than an error. For scaling, take a measure that rises early, requests in progress or the length of the queue, not the CPU, which stays low in a service that waits."],
      c: ["warn","An autoscaler needs a minute or more. A jump is over by then."], bad: ["load"], o: {"mem":{"l":"Automatic scaling","c":["50 → 200,000 players in 20 s","new pods after 90 s","scale before, by the clock"],"hl":[2]}},
      f: [["load","mem","bad","new pods after 90 s"]], note: "# cron: 20:00 → 60 pods; 23:00 → 4 pods", m: ["50 → 200,000 players in 20 s","new pods after 90 s","scale before, by the clock"] },
    { tag: "PROBLEM", n: "The shared database", h: "Why did 40 pods make it worse?", 
      p: ["Each pod has a connection pool: `pool_size=20, max_overflow=20`. With 40 pods that is up to 1,600 connections. PostgreSQL allows 100 by default, and each one is a process with several MB. Even if it allowed more: with 16 cores, about 40 active queries are the best. Beyond this they only get in each other's way. So the pools of **all** pods together must fit the database, not each pool its pod: 40 connections divided by 40 pods is one per pod.",
          "That is too few for one pod and too inflexible. So a **PgBouncer** is put between them: the pods open 1,600 cheap connections to it, and it leads them to 40 real ones, one per transaction. It cannot do magic, though. If the queries take too long, they now queue in front of the bouncer. After that the next steps are: fewer queries through a cache, shorter transactions, read replicas for reads. And only at the very end splitting the data over several servers."],
      c: ["warn","Pods × pool size must fit the database. Otherwise scaling is an attack on it."], bad: ["share"], o: {"mem":{"l":"The shared database","c":["40 pods × 40 connections","PgBouncer","40 real connections"],"hl":[2]}},
      f: [["share","mem","bad","PgBouncer"]], note: "pods * (pool_size + max_overflow) <= max_connections - reserve", m: ["40 pods × 40 connections","PgBouncer","40 real connections"] },
    { tag: "CONCEPT", n: "Cache", h: "How do 200,000 people read the same question?", 
      p: ["All of them ask for the same thing: question 7. That is the best case there is. **On the way**: a CDN answers `GET /question/7` with `Cache-Control: max-age=5`, and Python sees one request per region instead of 200,000. **In Redis**: results that are expensive but the same for many. **In the process**: `lru_cache` or a dictionary with a time limit for a few seconds, the quickest of all, but one per process. From outside to inside: what is answered earlier costs nothing further back.",
          "Each cache needs an answer to three questions. How old may it be? Who deletes it if something changes? What happens if it is empty? The third is often forgotten. And what is personal, for example the player's score, does not belong in a common cache, or somebody sees the points of another person. So separate the two: the question from the CDN, the score with a request of its own, small and quick."],
      c: ["key","Answer as far out as possible: CDN, then Redis, then the process. Personal data separately."], on: ["share"], o: {"mem":{"l":"Cache","c":["200,000 × question 7","CDN, 5 seconds","a handful of requests reach Python"],"hl":[2]}},
      f: [["share","mem","good","CDN, 5 seconds"]], note: "response.headers[\"Cache-Control\"] = \"public, max-age=5, stale-while-revalidate=10\"", m: ["200,000 × question 7","CDN, 5 seconds","a handful of requests reach Python"] },
    { tag: "PROBLEM", n: "The stampede", h: "What happens when the cache expires?", 
      p: ["The ranking takes 2 seconds to calculate and stands in the cache for 60. Then it expires. At this moment 3,000 requests per second arrive, all find nothing, and **all** begin to calculate. After two seconds 6,000 calculations are running, the database collapses, none finishes, so the cache stays empty. This is a stampede. The cache has not solved the problem but postponed it to the worst moment, always exactly at the full minute.",
          "**Single flight**: the first one calculates, all the others wait for its result. Within a process this is a dictionary of running tasks, across processes a short lock in Redis with `SET key NX EX 10`. **Renew earlier**: before the expiry one request renews it, the others still get the old value. **Scatter**: not 60 seconds for all, but 60 plus a random part, so that not everything expires at once. The second program shows the difference: 100 calculations or one."],
      c: ["warn","When a popular entry expires, all of them calculate at once. Let only one do it."], bad: ["share"], o: {"mem":{"l":"The stampede","c":["cache empty, 100 requests","single flight","1 calculation, 99 wait for it"],"hl":[2]}},
      f: [["share","mem","bad","single flight"]], note: "if redis.set(f\"lock:{key}\", 1, nx=True, ex=10): recalculate()", m: ["cache empty, 100 requests","single flight","1 calculation, 99 wait for it"] },
    { tag: "CONCEPT", n: "Writing much", h: "Where do 200,000 answers go?", 
      p: ["Reading can be cached, writing cannot. Within ten seconds 200,000 answers arrive, and each one is an `INSERT` with a commit, 20,000 per second. The database can do perhaps 5,000. Two things help. **Collect**: 1,000 answers in one statement cost hardly more than ten single ones, as shown in the lesson on bulk operations. **Even out**: the web tier only puts the answer into a queue and replies “received”. Workers take portions from it at the speed the database can bear. The peak of ten seconds becomes a calm minute.",
          "The queue must be safe itself, otherwise answers get lost: Redis Streams, Kafka or SQS, not a list in the process. And it needs a limit and an alarm: how old is the oldest entry? If the ranking may be a minute behind, all is well. Only later do you think about **replicas** for reading, which lag behind a little, so that a player may not see their own answer at once. And quite at the end about **sharding**, for example by player id. It costs joins and transactions across the parts."],
      c: ["key","Collect and even out: a queue turns a peak into a calm flow, portions make each write cheap."], on: ["share"], o: {"mem":{"l":"Writing much","c":["20,000 answers per second","queue, portions of 1,000","20 statements per second"],"hl":[2]}},
      f: [["share","mem","good","queue, portions of 1,000"]], note: "# alarm on the age of the oldest message, not only on the length", m: ["20,000 answers per second","queue, portions of 1,000","20 statements per second"] },
    { tag: "CONCEPT", n: "Hot paths", h: "When is Python itself the limit?", 
      p: ["Only if the profiler shows CPU time in your own functions. **Amdahl's law** then tells what is possible at most: if 30 % of the time lies in one function, and it becomes infinitely fast, the whole is only 1.4 times as fast. With 90 % it is ten times. So first measure (`py-spy` works on the running process), then look at the largest part. Often it is not calculation at all but JSON, building ORM objects, or the logging of large texts.",
          "Then in this order: **a better algorithm**, a set instead of a list; no language makes up for `n²`. **Work done by C**: NumPy, Polars, `orjson`, or the database itself. **Compile it yourself**: Numba for loops with numbers, Cython, or Rust with PyO3 for a small, clearly defined function. **A separate service** in another language only if it also has another load or another team. Each stage costs more in upkeep than the one before. Most services never get past the second."],
      c: ["key","Profile, better algorithm, library in C, own extension, own service. In this order."], on: ["hot"], o: {"mem":{"l":"Hot paths","c":["30 % of the time in one function","infinitely fast","the whole only 1.4 × faster"],"hl":[2]}},
      f: [["hot","mem","good","infinitely fast"]], note: "py-spy top --pid 1234;  speedup = 1 / ((1 - p) + p / s)", m: ["30 % of the time in one function","infinitely fast","the whole only 1.4 × faster"] },
    { tag: "CONCEPT", n: "Processes for calculating", h: "How do you use all cores?", 
      p: ["The GIL lets only one thread at a time execute Python code. For calculation you need several processes: more workers, a `ProcessPoolExecutor`, or, much better in a web service, a **queue** with worker pods of its own. For a request that calculates for two seconds blocks a web worker for as long. If four such come, the whole pod stands still, also the health check, and Kubernetes restarts it. Then it gets worse. Separate the slow from the quick, so that one does not take the other along.",
          "Since 3.13 there is the **free-threaded** build without a GIL, since 3.14 officially supported. Threads then really calculate at the same time and share memory, which is attractive for large models. The price: single-threaded code is a little slower, and all C extensions have to be ready for it. Sub-interpreters, `InterpreterPoolExecutor` in 3.14, are a middle way. For most web services nothing changes: several processes are simple, proven and also protect against memory leaks."],
      c: ["warn","Long calculations do not belong in web workers. Four of them stop a pod, including its health check."], on: ["hot"], o: {"mem":{"l":"Processes for calculating","c":["2 s calculation in the request","queue + worker pods","web answers in 10 ms"],"hl":[2]}},
      f: [["hot","mem","good","queue + worker pods"]], note: "with ProcessPoolExecutor() as pool: result = await loop.run_in_executor(pool, score, data)", m: ["2 s calculation in the request","queue + worker pods","web answers in 10 ms"] },
    { tag: "CONCEPT", n: "Measuring", h: "Which numbers do you watch?", 
      p: ["For each part ask three: **utilisation** (how busy?), **saturation** (how much is waiting?), **errors**. Saturation warns first: requests waiting for a worker, for a connection from the pool, tasks in the queue, delay of the event loop. For users count the rate, the errors and the duration, as **percentiles**, not as an average. If 99 requests take 10 ms and one takes 5 seconds, the average is 60 ms and says nothing. The 99th percentile shows it.",
          "And test before the show. A load test with `locust` or `k6` against a copy that is as large as production, with increasing load, until something gives way. It **will** be something else than you thought. Pay attention to the traps: the load generator itself is at its limit, all virtual players take the same path, the caches are warm. The result is a sentence: “With 60 pods we can take 25,000 requests per second, then the pool of the database is full.” With it you can plan."],
      c: ["key","Watch what is waiting, not only what is busy. And look at percentiles, not at averages."], on: ["load"], o: {"mem":{"l":"Measuring","c":["load test with rising load","first limit found","“25,000/s, then the pool is full”"],"hl":[2]}},
      f: [["load","mem","good","first limit found"]], note: "locust --users 20000 --spawn-rate 1000 --host https://staging…", m: ["load test with rising load","first limit found","“25,000/s, then the pool is full”"] },
    { tag: "CONCEPT", n: "Overload", h: "What if it is not enough after all?", 
      p: ["A service without a limit takes everything in, gets slower, clients run into their timeout and send **again**. The load doubles just when it is too much. So set limits. For the queue in front of the workers: rather an immediate 503 than an answer after 30 seconds that nobody is waiting for any more. For each call to others: a timeout. For repetitions: increasing pauses with random parts, and at most three. For a failing partner: a circuit breaker that does not even ask for a while.",
          "And plan which functions can be left out. The ranking may be a minute old. Avatars can be missing. What must work is: receive the answer to question 7. This **graceful degradation** is a list that is written with the editors, not at 20:16. With a feature flag you then switch off, one after the other, what is dispensable. Users forgive a missing picture. They do not forgive a wheel that spins for ten minutes."],
      c: ["warn","Repetitions without a pause make a small overload into a large one."], on: ["share"], o: {"mem":{"l":"Overload","c":["overload","refuse early, switch off extras","the core goes on working"],"hl":[2]}},
      f: [["share","mem","good","refuse early, switch off extras"]], note: "sleep = min(30, 0.5 * 2 ** attempt) * random.random()", m: ["overload","refuse early, switch off extras","the core goes on working"] },
    { tag: "RECAP", n: "The second show", h: "What was different?", 
      p: ["At 20:00 the clock brings 60 pods with one process and 20 threads each. The question comes from the CDN. The app spreads its requests over ten seconds. Answers go into a queue and are written in portions, 1,000 per `INSERT`. PgBouncer holds 40 connections. The ranking is calculated by one worker every 30 seconds, and nobody else. At the peak there are 25,000 requests per second, the 99th percentile is 180 milliseconds, and the database is at 40 %. The pods would not even have been the problem.",
          "In an interview begin with the question “what is full?”. Then go from outside to inside: CDN, cache, web, queue, database, and for each name the next limit. For Python add: stateless from the second process, workers by CPU limit, connections across all pods, long calculations out of the web. And if somebody says “then we rewrite it in Go”: ask for the profile. In this case Python used 8 % of the time."],
      c: ["key","Relieve what is full, from outside to inside. Then ask for the next limit."], on: ["load"], o: {"mem":{"l":"The second show","c":["CDN → cache → web × 60 → queue → 40 connections","25,000/s","p99 180 ms"],"hl":[2]}},
      f: [["load","mem","good","25,000/s"]], note: "what is full? → relieve it → what is full now?", m: ["CDN → cache → web × 60 → queue → 40 connections","25,000/s","p99 180 ms"],
      table: [["Full","Relief"],["reading the same thing","CDN, cache, single flight"],["CPU of the pods","more pods, less Python"],["connections","PgBouncer, smaller pools"],["writing","queue, portions"],["a jump","scale by the clock, spread requests"],["one function","algorithm, C library, extension"]] },
  ],
  code: { title: 'PYTHON', name: "showtime.py", src: `from math import ceil

PER_POD = 500                                            # requests per second that one pod can do
START = 90                                               # seconds until a new pod answers

def demand(t):                                           # the show begins at second 60
    return 200 if t < 60 else min(25_000, 200 + (t - 60) * 1240) if t < 180 else 12_000

def run(pods, autoscale=True, share=1.0, limit=100):
    ready, starting, waiting, lost, served = pods, [], 0.0, 0, 0
    worst = 0
    for t in range(400):
        ready += sum(n for at, n in starting if at == t)
        starting = [(at, n) for at, n in starting if at > t]
        rate = demand(t) * share
        waiting += rate
        done = min(waiting, ready * PER_POD)
        waiting -= done
        served += done
        gone = max(0, waiting - ready * PER_POD * 2)     # nobody waits longer than 2 seconds
        waiting -= gone
        lost += gone
        worst = max(worst, gone / rate if rate else 0)
        if autoscale and t % 15 == 0:                    # the autoscaler looks every 15 seconds
            want = min(limit, ceil(rate / (PER_POD * 0.65)))
            missing = want - ready - sum(n for _, n in starting)
            if missing > 0:
                starting.append((t + START, missing))
    return served, lost, worst, ready

print(f"{'plan':<34}{'served':>11}{'lost':>11}{'worst second':>14}")
for title, kw in [("4 pods, no autoscaler", dict(pods=4, autoscale=False)), ("4 pods, autoscaler", dict(pods=4)),
                  ("60 pods from 20:00 on", dict(pods=60)), ("4 pods, CDN takes 90 %", dict(pods=4, share=0.1)),
                  ("10 pods, CDN takes 90 %", dict(pods=10, share=0.1))]:
    served, lost, worst, ready = run(**kw)
    print(f"{title:<34}{served:>11,.0f}{lost:>11,.0f}{worst:>13.0%}")

print("connections:", *(f"{pods} pods × {size} = {pods * size}" for pods, size in ((4, 40), (40, 40), (60, 1))), sep="\\n   ")
print("Amdahl:", {f"{p:.0%} of the time": round(1 / (1 - p), 1) for p in (0.08, 0.3, 0.9)}, "at most")`, out: `plan                                   served       lost  worst second
4 pods, no autoscaler                 689,640  4,697,960          92%
4 pods, autoscaler                  3,238,640  2,152,960          92%
60 pods from 20:00 on               5,391,600          0           0%
4 pods, CDN takes 90 %                499,900     39,260          20%
10 pods, CDN takes 90 %               539,160          0           0%
connections:
   4 pods × 40 = 160
   40 pods × 40 = 1600
   60 pods × 1 = 60
Amdahl: {'8% of the time': 1.1, '30% of the time': 1.4, '90% of the time': 10.0} at most
` },
  codes: [{ title: 'PYTHON', name: "stampede.py", src: `import asyncio

class Cache:
    def __init__(self, seconds, single_flight, early=0.0):
        self.seconds, self.single, self.early = seconds, single_flight, early
        self.data, self.running, self.calculations = {}, {}, 0

    async def calculate(self, key):
        self.calculations += 1
        await asyncio.sleep(0.02)                        # an expensive query
        value = f"ranking no. {self.calculations}"
        self.data[key] = value, now() + self.seconds
        self.running.pop(key, None)
        return value

    async def get(self, key):
        value, until = self.data.get(key, (None, 0))
        if until - self.early > now():
            return value
        if not self.single:
            return await self.calculate(key)
        if key not in self.running:                      # the first one calculates
            self.running[key] = asyncio.create_task(self.calculate(key))
        if until > now():                                # still valid: do not wait for the new one
            return value
        return await self.running[key]                   # the others wait for the first one

now = lambda: asyncio.get_running_loop().time()

async def crowd(cache, n=100):
    start = now()
    answers = await asyncio.gather(*(cache.get("top") for _ in range(n)))
    return len(set(answers)), now() - start > 0.015

async def main():
    for title, cache in (("without protection", Cache(0.05, False)), ("single flight", Cache(0.05, True)), ("and renewed early", Cache(0.2, True, early=0.15))):
        await crowd(cache)                               # the cache is empty: the first rush
        first = cache.calculations
        await asyncio.sleep(0.06)                        # expired, or, with “early”, about to expire
        different, had_to_wait = await crowd(cache)
        await asyncio.sleep(0.03)
        print(f"{title:<20} first rush: {first:>3} calculations, second: {cache.calculations - first:>3}, waited: {had_to_wait}")

await main()`, out: `without protection   first rush: 100 calculations, second: 100, waited: True
single flight        first rush:   1 calculations, second:   1, waited: True
and renewed early    first rush:   1 calculations, second:   1, waited: False
` }],
  quiz: [["40 pods with a pool of 40 connections each. What is the danger?",["The pods get too little CPU","1,600 connections overwhelm the database","The cache gets too large"],1,"The pools of all pods together must fit the database. PgBouncer helps."],["The load jumps from 50 to 200,000 players within 20 seconds. What helps?",["An autoscaler by CPU","Pods in advance by the clock, and a CDN","A larger thread pool"],1,"New pods need a minute or more. The jump is over by then."],["A popular cache entry expires, and 3,000 requests calculate it anew. What is the remedy?",["Single flight: one calculates, the others wait","A shorter time limit","More pods"],0,"And renew before the expiry, with a random part in the time."]],
  cheat: ["First ask: what is full? Then relieve this and ask again.","From the second process on: no state in global variables.","Workers by the CPU limit of the pod, not by `cpu_count()`.","Pods × pool size ≤ connections of the database. PgBouncer.","Autoscaler for slow rises, the clock for known peaks.","Cache as far out as possible; single flight against the stampede.","Hot path: profile → algorithm → C library → extension → service.","Overload: refuse early, timeouts, pauses with random parts."],
}),
/* == end scaling-python-services == */
/* == hld-async-pipelines == */
'hld-async-pipelines': lesson({
  min: 33,
  learn: ["Accept large uploads without blocking the web tier","Model a job as a state machine","Make every step repeatable","Choose retries, timeouts and a dead letter queue","Show users an honest status","Size the workers for a deadline"],
  met: ["Input", "Operation", "Result"],
  boxes: [["api","API","route","accepts, answers"],["store","Storage","file","files, results"],["queue","Queue","layers","jobs, retries"],["work","Workers","chart","step by step"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Subtitles for lectures", h: "“Design a service that turns videos into subtitles.”", 
      p: ["A university wants subtitles for its lectures. Somebody uploads a video, 90 minutes, 2 GB. The service extracts the sound, recognises the speech, translates it into three languages and gives back files. The first version does all this within the request: upload, calculate, answer. After 60 seconds the load balancer cuts the connection. The user presses the button again. Now two workers are calculating the same thing, and nobody will ever see either result.",
          "This is the most frequent form of design question for Python people, only the subject changes: pictures, invoices, reports, imports. The pattern is always the same: **accept, put aside, work, report**. The difficulty does not lie in the good case, which fits on half a page. It lies in the question of what happens if a worker is switched off in minute 50, if the same message arrives twice, or if a video is broken and no attempt will ever succeed. That is what this lesson is about."],
      c: ["key","Accept, put aside, work, report. The design is decided by the cases in which something breaks."], on: ["api"], o: {"mem":{"l":"Subtitles for lectures","c":["2 GB video in one request","60 s limit, second click","two calculations, no result"],"hl":[2]}},
      f: [["api","mem","good","60 s limit, second click"]], note: "POST /videos → 202 Accepted, {\"id\": \"…\", \"status\": \"queued\"}", m: ["2 GB video in one request","60 s limit, second click","two calculations, no result"] },
    { tag: "CONCEPT", n: "Numbers", h: "How much work is it?", 
      p: ["2,000 videos a day, 90 minutes each, 2 GB. Speech recognition runs on a graphics card at 30 times real time: 3 minutes per video. The sound takes 1 minute of CPU, the translation 2 minutes, mainly waiting for a foreign service. In total that is 6,000 minutes of graphics card per day, 100 hours, so a little more than four cards, if the work were spread evenly. But 70 % arrives between 16 and 20 o'clock, after the lectures.",
          "The question for the client is: **when must it be ready?** “Within an hour” means: 1,400 videos in four hours, 350 per hour, 17.5 card hours per hour, so 18 cards at the peak, or 15, if you use the hour as a buffer. “By the next morning” means: five cards that work through the night. The difference is about 11,000 dollars a month, and only a question brings it to light. The storage: 4 TB a day. Keep the originals for 30 days, that is 120 TB, so about 2,800 dollars. Then delete."],
      c: ["key","The deadline decides the number of workers. Ask for it before you calculate."], on: ["work"], o: {"mem":{"l":"Numbers","c":["1,400 videos in 4 h","ready in 1 h: 15 cards","ready by morning: 5 cards"],"hl":[2]}},
      f: [["work","mem","good","ready in 1 h: 15 cards"]], note: "workers = arrivals_per_hour * hours_per_job / 0.9", m: ["1,400 videos in 4 h","ready in 1 h: 15 cards","ready by morning: 5 cards"] },
    { tag: "CONCEPT", n: "Upload", h: "How do 2 GB get into the system?", 
      p: ["Not through Python. A web worker that passes on 2 GB is occupied for ten minutes and does nothing but copy bytes. Instead the API gives out a **signed address** of the object storage: “You may put exactly this file here for the next 15 minutes.” The browser uploads directly, in parts of 10 MB. If the connection breaks off, only the last part is sent again. Python sees only two small requests: “I would like to upload” and “I have finished”.",
          "Then check before anything expensive starts. Does the file exist, is the size right, is it really a video? `ffprobe` tells it in a second. Do not trust the ending of the name or the `Content-Type`, since both come from the client. And the message “finished” can be missing, if somebody closes the browser. So the storage reports the arrival as an event too, or a cleaner looks for uploads older than an hour. Whoever only relies on the browser will have files that nobody knows about."],
      c: ["warn","Do not pipe large files through a web worker. Signed address, upload directly to the storage."], on: ["store"], o: {"mem":{"l":"Upload","c":["browser","1. ask for an address, 2. upload in parts, 3. report","Python sees two small requests"],"hl":[2]}},
      f: [["store","mem","good","1. ask for an address, 2. upload in parts, 3. report"]], note: "s3.generate_presigned_url(\"put_object\", Params={…}, ExpiresIn=900)", m: ["browser","1. ask for an address, 2. upload in parts, 3. report","Python sees two small requests"] },
    { tag: "CONCEPT", n: "The job", h: "Where does the truth stand?", 
      p: ["In a table, not in the queue. `job(id, owner, key, status, step, attempts, error, created, updated)`. The queue carries only the number: “look after job 17”. If the queue is lost, the unfinished jobs can be put in again from the table. If the truth were in the message, it would be gone. And the user asks for the status in the table, since a queue cannot be searched.",
          "The status is a **state machine**: `uploaded → audio → speech → translate → done`, and from everywhere `failed` or `cancelled`. Write down which transitions are allowed, and check them in the `UPDATE` itself: `UPDATE job SET status = 'speech' WHERE id = 17 AND status = 'audio'`. If the number of changed rows is 0, somebody else was quicker, and this worker stops. This small `WHERE` replaces a lock and prevents a late worker from setting a finished job back to “in progress”."],
      c: ["key","The table holds the truth, the queue only the number. Transitions are checked in the `UPDATE`."], on: ["api"], o: {"mem":{"l":"The job","c":["job 17: audio","UPDATE … WHERE status = 'audio'","1 row: go on, 0 rows: stop"],"hl":[2]}},
      f: [["api","mem","good","UPDATE … WHERE status = 'audio'"]], note: "UPDATE job SET status = 'speech' WHERE id = :id AND status = 'audio'", m: ["job 17: audio","UPDATE … WHERE status = 'audio'","1 row: go on, 0 rows: stop"] },
    { tag: "CONCEPT", n: "Steps", h: "One large task or many small ones?", 
      p: ["Three reasons speak for steps. **Repetition**: if the translation fails, you do not want to calculate the speech again. So each step puts its result into the storage, and the next one reads it from there. **Hardware**: the sound needs a CPU, speech a graphics card, translation only patience. In one task the expensive card would wait for the translation service. With a queue for each kind, each kind of worker is fully used. **Overview**: one sees where it gets stuck.",
          "Too fine is bad as well. Each step costs a message, a start and the transfer of data. A step should take between ten seconds and ten minutes. Speech for 90 minutes of video can be **divided**: cut the sound at pauses into pieces of ten minutes, nine tasks at the same time, then join them. This makes a single video quicker, not the whole throughput. And the joining needs care: the last one who finishes has to start it, exactly once. That is a counter in the database, not a feeling."],
      c: ["key","One step per kind of hardware, 10 seconds to 10 minutes long, with the result in the storage."], on: ["work"], o: {"mem":{"l":"Steps","c":["audio (CPU) → speech (GPU) → translate (waiting)","a queue each","the card never waits"],"hl":[2]}},
      f: [["work","mem","good","a queue each"]], note: "key = f\"{job_id}/audio.flac\"   # result of a step = input of the next", m: ["audio (CPU) → speech (GPU) → translate (waiting)","a queue each","the card never waits"] },
    { tag: "PROBLEM", n: "Twice", h: "Why does every message arrive twice at some point?", 
      p: ["A worker takes a message, works, and confirms. If it dies before confirming, the queue gives the message to another one, and that is right. But it may have finished the work and died **just** before the confirmation. Or it only takes longer than the queue is patient: with SQS after 30 seconds, unless you say otherwise, the message becomes visible again, and two are working. “Exactly once” does not exist here, only “at least once” or “at most once”. So choose the first, and make the work **idempotent**.",
          "Idempotent means: twice has the same effect as once. The result gets a fixed name, `17/speech.json`. The second one overwrites it with the same content. The status changes only with the `WHERE` of just now. Before beginning, the worker looks whether the result is already there. What cannot be repeated, such as an e-mail or an invoice, gets an id that the recipient recognises. The first program shows it with job D: the result is there, so the second worker skips the step."],
      c: ["warn","Queues deliver at least once. Every step has to bear being run twice."], bad: ["queue"], o: {"mem":{"l":"Twice","c":["finished, but died before the confirmation","the message comes again","same name, same result"],"hl":[2]}},
      f: [["queue","mem","bad","the message comes again"]], note: "if storage.exists(f\"{job}/speech.json\"): return   # already done", m: ["finished, but died before the confirmation","the message comes again","same name, same result"] },
    { tag: "CONCEPT", n: "Errors", h: "When do you try again, and when not?", 
      p: ["There are two kinds. **Temporary**: the network, a 503, a full card. Trying again helps, with growing pauses and a random part: 10 seconds, 1 minute, 5 minutes. **Permanent**: a broken file, an unknown language, a missing right. Here ten attempts are ten times the same. So distinguish by exception: `Retry` or `Reject`. If you do not know, try three times, then give up. The user then gets a sentence they can use: “The file contains no sound.”",
          "What fails for good goes into a **dead letter queue**, with the error, and somebody gets a message if it is not empty. Without it one **poisoned** message goes round for ever: a video that makes the worker crash is given out again and again, and it takes one worker after the other with it. So the attempts must be counted **before** the work, not after. For after a crash nobody counts any more. When the bug has been repaired, everything from the dead letter queue is put in again with one command."],
      c: ["warn","Count attempts before the work. A video that crashes the worker never gets to “after”."], on: ["queue"], o: {"mem":{"l":"Errors","c":["503: again in 10 s, 1 min, 5 min","broken file: at once","dead letter queue + alarm"],"hl":[2]}},
      f: [["queue","mem","good","broken file: at once"]], note: "attempts += 1; commit; then work   # not the other way round", m: ["503: again in 10 s, 1 min, 5 min","broken file: at once","dead letter queue + alarm"] },
    { tag: "PROBLEM", n: "The worker dies", h: "What happens in minute 50?", 
      p: ["Every worker dies some time: a new version, a machine that is taken away, no memory. A cheap cloud machine gives two minutes of warning. So first **end politely**: on `SIGTERM` the worker takes nothing new, finishes, or gives the job back. Then **heartbeats**: with a long task the worker says every 30 seconds “I am still alive” and extends its claim on the message. If it falls silent, the task goes to another one after 90 seconds, not after an hour.",
          "With a limit that is as long as the longest job you would notice a dead worker only after that time. With heartbeats it is short, whatever the length of the job. In addition a **sweeper**, a small job every minute: “Which jobs have been in progress, but without a heartbeat, for five minutes?” It puts them back. It also finds those whose message has got lost. This inconspicuous job is what makes the difference in practice between “usually runs” and “nothing gets stuck”."],
      c: ["key","End on `SIGTERM`, heartbeat during the work, and a sweeper for everything that got stuck."], bad: ["work"], o: {"mem":{"l":"The worker dies","c":["no heartbeat for 90 s","the job goes to another worker","1 step is repeated, not all"],"hl":[2]}},
      f: [["work","mem","bad","the job goes to another worker"]], note: "SELECT id FROM job WHERE status IN (…) AND heartbeat < now() - interval '5 minutes'", m: ["no heartbeat for 90 s","the job goes to another worker","1 step is repeated, not all"] },
    { tag: "CONCEPT", n: "The status", h: "What does the user see in the meantime?", 
      p: ["The API answered at once with `202 Accepted` and a number. After that there are three ways. **Asking**: `GET /jobs/17` every few seconds, with growing distance. Simple, robust, and with an index on the key cheap: 2,000 jobs at 5 seconds are 400 requests per second at most. **Reporting to the browser**: server-sent events, for a progress bar without delay. **Reporting to other systems**: a webhook, a `POST` to an address of the customer, signed and repeated until a 200 comes back.",
          "Show honest progress. “Step 2 of 4, speech recognition, minute 34 of 90” is better than a bar that stops at 99 %. If there is a queue, say so: “about 20 minutes, 12 videos before yours”. That can be calculated: videos before it times duration, divided by the number of workers. And an e-mail at the end, because nobody waits for an hour in front of a page. Most calls to support do not come from errors, but from silence."],
      c: ["key","202 and a number at once. Then asking, events or a webhook. And always say how long it takes."], on: ["api"], o: {"mem":{"l":"The status","c":["12 before you × 3 min ÷ 2 cards","expected wait","18 minutes"],"hl":[2]}},
      f: [["api","mem","good","expected wait"]], note: "GET /jobs/17 → {\"status\": \"speech\", \"progress\": 0.38, \"eta_minutes\": 11}", m: ["12 before you × 3 min ÷ 2 cards","expected wait","18 minutes"] },
    { tag: "CONCEPT", n: "Fairness", h: "What if one uploads 5,000 videos?", 
      p: ["A professor uploads the archive of ten years. 5,000 videos stand in the queue, and a student with one waits for five days. A single queue is fair to messages, not to people. Three ways out. **Two queues**: normal and mass, with the workers looking at the normal one first. **A limit per user**: at most five of one's own at the same time, the rest waits in the table. **Taking turns**: choose the next job from the user who has the fewest running.",
          "For this the table helps again. If a small distributor takes the jobs from the table and only ever puts a few minutes' supply into the queue, it can sort at any time by fairness and urgency. What is already in the queue cannot be rearranged. But a rule of priority needs protection against **starving**: if there is always something urgent, the rest is never done. So the waiting time counts too, or one worker always takes the oldest."],
      c: ["warn","One long queue is fair to messages, not to people. Limit per user, or take turns."], on: ["queue"], o: {"mem":{"l":"Fairness","c":["5,000 videos of one user","at most 5 at the same time","the student waits 10 minutes"],"hl":[2]}},
      f: [["queue","mem","good","at most 5 at the same time"]], note: "ORDER BY running_of_owner, created   # who has the fewest running is next", m: ["5,000 videos of one user","at most 5 at the same time","the student waits 10 minutes"] },
    { tag: "CONCEPT", n: "Which tool?", h: "Celery, a workflow engine or your own?", 
      p: ["**Celery** (or Dramatiq, RQ, ARQ): tasks, repetitions, chains; well known, enough for this design. The status table you write yourself. **A workflow engine** such as Temporal or Airflow: it remembers each step, repeats, waits for days, and shows everything in an interface. Temporal suits processes per customer with many steps and waiting for people, Airflow and Dagster nightly data jobs. The price is another system that must be operated and learned. **A table with `SKIP LOCKED`**: up to some hundred jobs per second, no further system.",
          "For 2,000 videos a day: a table as the truth, Celery with three queues, `task_acks_late=True`, so that confirmation comes only after the work, and `worker_prefetch_multiplier=1`, so that a worker does not hoard long tasks. Both are not the default, and both are typical mistakes with long tasks. Graphics card workers scale with the length of their queue. And at night, when nothing comes, down to zero. That saves more than any optimisation in the code."],
      c: ["key","Table + Celery is enough. A workflow engine pays off with many steps, waiting for days, or people in between."], on: ["queue"], o: {"mem":{"l":"Which tool?","c":["long tasks in Celery","acks_late=True, prefetch_multiplier=1","nothing lost, nothing hoarded"],"hl":[2]}},
      f: [["queue","mem","good","acks_late=True, prefetch_multiplier=1"]], note: "task_acks_late = True; worker_prefetch_multiplier = 1; task_reject_on_worker_lost = True", m: ["long tasks in Celery","acks_late=True, prefetch_multiplier=1","nothing lost, nothing hoarded"] },
    { tag: "PROBLEM", n: "Two places at once", h: "Why is a job sometimes not started?", 
      p: ["The API writes the job into the table and then puts the number into the queue. If the program dies between the two, there is a job for which nobody is responsible. The other way round, first the queue, then the commit: a quick worker reads the number before the job is visible, finds nothing, and gives up. Two systems cannot be changed in one transaction. This is the **dual write** problem, and it occurs wherever a database and a queue meet.",
          "Solution one: the **outbox** from the lesson on repositories, message and job in one transaction, and somebody carries it over. Solution two: the sweeper that puts forgotten jobs back in. For this service the second is enough, since it exists anyway: a job without a message starts at most one minute later. Say it in the interview precisely like this, for it shows that you recognise the problem **and** that you do not build more against it than necessary."],
      c: ["warn","Table and queue cannot be changed in one transaction. Plan for the gap: outbox or sweeper."], bad: ["api"], o: {"mem":{"l":"Two places at once","c":["commit ok, crash, no message","sweeper after 1 minute","the job starts after all"],"hl":[2]}},
      f: [["api","mem","bad","sweeper after 1 minute"]], note: "first commit, then send; the sweeper finds what got lost", m: ["commit ok, crash, no message","sweeper after 1 minute","the job starts after all"] },
    { tag: "RECAP", n: "The whole picture", h: "What do we keep?", 
      p: ["The browser gets a signed address and uploads directly. The API writes a job and sends its number. Three kinds of workers do three steps, each puts its result under a fixed name, each transition is checked in the `UPDATE`. Temporary errors are repeated with pauses, permanent ones at once reported, poisoned ones land in the dead letter queue. Heartbeats and a sweeper find what got stuck. The user sees the step and the expected time, and gets an e-mail.",
          "In an interview, draw the good case in two minutes. Then ask yourself: “What if a worker dies here?”, at three places, and answer with idempotence, heartbeat and sweeper. Mention the deadline with its effect on costs, and fairness. This pattern fits invoices, reports, imports, image processing and training runs. If you have really understood it once, you have the answer to about a third of all design questions for Python positions."],
      c: ["key","Signed upload, a table with states, repeatable steps, a sweeper. The rest is detail."], on: ["work"], o: {"mem":{"l":"The whole picture","c":["upload → job → audio → speech → translate → done","each step repeatable","nothing gets stuck"],"hl":[2]}},
      f: [["work","mem","good","each step repeatable"]], note: "accept, put aside, work, report", m: ["upload → job → audio → speech → translate → done","each step repeatable","nothing gets stuck"],
      table: [["What breaks","What helps"],["message comes twice","fixed names, `WHERE status = …`"],["worker dies","heartbeat, sweeper"],["partner answers 503","pauses, at most three attempts"],["broken file","reject at once, clear sentence"],["worker crashes each time","count before, dead letter queue"],["one user floods everything","limit per user"]] },
  ],
  code: { title: 'PYTHON', name: "pipeline.py", src: `import heapq

STEPS = ["audio", "speech", "translate"]
class Retry(Exception): pass
class Reject(Exception): pass
class Crash(BaseException): pass                         # the worker is gone, nobody tidies up

class Platform:
    def __init__(self, trouble):
        self.now, self.queue, self.trouble = 0, [], trouble
        self.jobs, self.files, self.dead, self.log, self.ran = {}, {}, [], [], 0

    def send(self, job, delay=0):
        heapq.heappush(self.queue, (self.now + delay, job))

    def submit(self, job, video):
        self.jobs[job] = {"status": "uploaded", "step": 0, "attempts": 0, "beat": None, "error": None}
        self.files[f"{job}/video"] = video
        self.send(job)

    def work(self, job, step):                           # one step; result under a fixed name
        self.ran += 1
        problem = self.trouble.get((job, step), [])
        kind = problem.pop(0) if problem else "ok"
        if kind == "busy":
            raise Retry("503 from the service")
        if kind == "broken":
            raise Reject("the file contains no sound")
        if kind == "crash":
            raise Crash
        self.files[f"{job}/{step}"] = f"{step} of {self.files[f'{job}/video']}"
        if kind == "crash after":                        # finished, but died before the confirmation
            raise Crash

    def worker(self, job):
        j = self.jobs[job]
        if j["status"] in ("done", "failed"):
            return self.note(job, "message came again, nothing to do")
        step = STEPS[j["step"]]
        j["attempts"] += 1                               # count BEFORE the work
        if j["attempts"] > 3:
            j.update(status="failed", error="given up after 3 attempts", beat=None)
            self.dead.append(job)
            return self.note(job, f"{step}: to the dead letter queue")
        j.update(status=step, beat=self.now)
        try:
            if f"{job}/{step}" in self.files:
                self.note(job, f"{step}: result is already there")
            else:
                self.work(job, step)
        except Retry as e:
            pause = 10 * 6 ** (j["attempts"] - 1)
            j["beat"] = None
            self.send(job, pause)
            return self.note(job, f"{step}: {e}, again in {pause} s")
        except Reject as e:
            j.update(status="failed", error=str(e), beat=None)
            return self.note(job, f"{step}: {e}")
        j.update(step=j["step"] + 1, attempts=0, beat=None)
        if j["step"] == len(STEPS):
            j["status"] = "done"
            return self.note(job, "done")
        self.send(job)

    def sweeper(self):                                   # who has been silent for more than 90 seconds?
        for job, j in self.jobs.items():
            if j["beat"] is not None and self.now - j["beat"] > 90:
                j["beat"] = None
                self.note(job, "no heartbeat: put back")
                self.send(job)

    def note(self, job, text):
        self.log.append(f"{self.now:>4} s  {job}: {text}")

    def run(self, seconds=1200):
        while self.now < seconds:
            while self.queue and self.queue[0][0] <= self.now:
                _, job = heapq.heappop(self.queue)
                try:
                    self.worker(job)
                except Crash:
                    self.note(job, "worker died")
            if self.now % 60 == 0:
                self.sweeper()
            self.now += 10

p = Platform({("B", "translate"): ["busy", "busy"], ("C", "audio"): ["broken"], ("D", "speech"): ["crash after"], ("E", "speech"): ["crash"] * 9})
for job in "ABCDE":
    p.submit(job, f"video {job}")
p.send("A")                                              # the queue delivers one message twice
p.run()
print(*p.log, sep="\\n")
print({job: j["status"] for job, j in p.jobs.items()}, "| dead letters:", p.dead)
print("steps run:", p.ran, "| results of D:", sorted(f for f in p.files if f.startswith("D/")))`, out: `   0 s  A: done
   0 s  A: message came again, nothing to do
   0 s  B: translate: 503 from the service, again in 10 s
   0 s  C: audio: the file contains no sound
   0 s  D: worker died
   0 s  E: worker died
  10 s  B: translate: 503 from the service, again in 60 s
  70 s  B: done
 120 s  D: no heartbeat: put back
 120 s  E: no heartbeat: put back
 130 s  D: speech: result is already there
 130 s  E: worker died
 130 s  D: done
 240 s  E: no heartbeat: put back
 250 s  E: worker died
 360 s  E: no heartbeat: put back
 370 s  E: speech: to the dead letter queue
{'A': 'done', 'B': 'done', 'C': 'failed', 'D': 'done', 'E': 'failed'} | dead letters: ['E']
steps run: 16 | results of D: ['D/audio', 'D/speech', 'D/translate', 'D/video']
` },
  codes: [{ title: 'PYTHON', name: "deadline.py", src: `from math import ceil

def finish_times(arrivals, minutes, workers):            # arrivals: videos per hour of the day
    free = [0.0] * workers
    waits = []
    for hour, n in enumerate(arrivals):
        for i in range(n):
            came = hour * 60 + i * 60 / n
            k = min(range(workers), key=free.__getitem__)
            free[k] = max(free[k], came) + minutes
            waits.append(free[k] - came)
    return sorted(waits)

day = [30] * 16 + [350] * 4 + [30] * 4 + [0] * 24        # the rush from 16 to 20 o'clock
print("videos:", sum(day), "| card hours:", sum(day) * 3 / 60)
print(f"{'cards':>6}{'median':>10}{'95 %':>10}{'slowest':>10}   $ per month")
for cards in (5, 8, 12, 18, 20):
    w = finish_times(day, 3, cards)
    print(f"{cards:>6}{w[len(w) // 2]:>7.0f} min{w[int(len(w) * .95)]:>6.0f} min{w[-1]:>6.0f} min{cards * 24 * 30 * 1.6:>12,.0f}")

def cards_for(deadline):
    return next(c for c in range(1, 100) if finish_times(day, 3, c)[-1] <= deadline)
print("ready within:", {f"{m} min": cards_for(m) for m in (15, 60, 240, 720)}, "cards")`, out: `videos: 2000 | card hours: 100.0
 cards    median      95 %   slowest   $ per month
     5    226 min   569 min   603 min       5,760
     8    106 min   270 min   288 min       9,216
    12     38 min   105 min   112 min      13,824
    18      3 min     3 min     3 min      20,736
    20      3 min     3 min     3 min      23,040
ready within: {'15 min': 17, '60 min': 15, '240 min': 9, '720 min': 5} cards
` }],
  quiz: [["A worker has finished its work and dies just before confirming. What happens?",["The result is lost","The message is delivered again, so the step must be idempotent","The queue notices that everything is done"],1,"Queues deliver at least once. A fixed result name makes the repetition harmless."],["Where does the truth about a job stand?",["In the message in the queue","In a table; the queue only carries the number","In the memory of the worker"],1,"A table can be searched, and lost messages can be sent again from it."],["Why are attempts counted before the work?",["It is quicker","A job that crashes the worker would otherwise never be counted","The queue demands it"],1,"Otherwise the poisoned message goes round for ever."]],
  cheat: ["`POST` → 202 with a number. Then status, events, webhook.","Large files: signed address, directly into the storage.","Table = truth, queue = only the number.","`UPDATE … WHERE status = 'before'`: 0 rows means stop.","At least once + idempotent steps with fixed result names.","Temporary: pauses and three attempts. Permanent: reject at once.","Heartbeat, sweeper, dead letter queue with an alarm.","Celery with long tasks: `acks_late`, `prefetch_multiplier = 1`."],
}),
/* == end hld-async-pipelines == */
/* == hld-realtime-python == */
'hld-realtime-python': lesson({
  min: 33,
  learn: ["Choose between polling, server-sent events and websockets","Size a tier of long connections","Fan one message out to many servers and browsers","Close the gap after a lost connection","Know who is present without counting wrongly","Release a new version without a storm"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Browser","globe","reconnects, asks again"],["gate","Gateway","route","holds the connections"],["bus","Broker","layers","fan-out"],["store","Truth","db","bids, numbers"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The live auction", h: "“Everybody sees each bid at once.”", 
      p: ["An auction house sells an old violin on the internet. 40,000 people are watching, and 200 of them are bidding. Each bid must appear on all screens within half a second, together with “39,812 watching”. The first version asks the server every second: “Anything new?” That is 40,000 requests per second, and 39,990 of the answers say “no”. The database is busy with nothing. And a bid still appears up to a second late, just when it matters.",
          "The direction has to be turned round: the server speaks when it has something to say. For that a connection must stay open, and with it a kind of server appears that is different from all others in this module. It has **state**: 40,000 open lines. It cannot be restarted unnoticed, and a message must find out which of the servers its readers are on. We build it in four parts: browser, gateway, broker, and the truth in the database."],
      c: ["key","Whoever asks every second gets mostly “no”. An open connection lets the server speak."], on: ["client"], o: {"mem":{"l":"The live auction","c":["40,000 × “anything new?” per second","39,990 × “no”","the server speaks instead"],"hl":[2]}},
      f: [["client","mem","good","39,990 × “no”"]], note: "# one bid → 40,000 screens in under 500 ms", m: ["40,000 × “anything new?” per second","39,990 × “no”","the server speaks instead"] },
    { tag: "CONCEPT", n: "Three ways", h: "Polling, server-sent events or websocket?", 
      p: ["**Polling** is an ordinary request again and again. Every 10 seconds it is a very good solution: it can be cached, any server will do, and nothing stays open. Take it if “a little late” is fine. **Server-sent events** (SSE) are one long HTTP answer that never ends: the server writes lines, the browser reads them. Only in one direction, but the browser **reconnects by itself** and tells the number of the last event it saw, in the header `Last-Event-ID`. It passes through most proxies.",
          "A **websocket** goes in both directions, with little overhead, even for binary data. You need it when the browser also sends often: a chat, a game, a common document. In return you do everything yourself: reconnecting, heartbeat, catching up. For the auction many read and few speak. So SSE for watching is enough, and a bid is a normal `POST` with a login, a check and an answer. Many teams reach for the websocket at once and then rebuild what SSE already had."],
      c: ["key","Late is fine: polling. Server speaks: SSE. Both speak often: websocket."], on: ["client"], o: {"mem":{"l":"Three ways","c":["40,000 watch → SSE","200 bid → POST","no websocket needed"],"hl":[2]}},
      f: [["client","mem","good","200 bid → POST"]], note: "id: 118\\ndata: {\"bid\": 4200}\\n\\n   # one SSE event", m: ["40,000 watch → SSE","200 bid → POST","no websocket needed"] },
    { tag: "CONCEPT", n: "Numbers", h: "How many servers do 40,000 lines need?", 
      p: ["An open connection costs almost no CPU, but memory: with asyncio, 20 to 50 KB each, with TLS and buffers. 10,000 connections are thus about 500 MB in one process. Threads would not work: 10,000 threads need gigabytes of stacks and drown in switching. So **asyncio** is used here, one process per CPU core, and four processes hold the hall. The often mentioned limit of 65,535 ports applies per client address, not to the server. What limits it is the number of open files, `ulimit -n`, often 1,024 by default.",
          "The expensive thing is **sending**. One bid to 40,000 lines is 40,000 writes. At five bids a second that is 200,000 per second, and one Python process manages perhaps 30,000 to 50,000 small ones. So it is not the connections that decide, but **messages × receivers**. Three things help: more processes, fewer messages by combining them, and serialising the JSON only once per message instead of once per receiver. This last mistake is found in nearly every first version."],
      c: ["warn","Do not count connections, count messages × receivers. And build the JSON once, not 40,000 times."], on: ["gate"], o: {"mem":{"l":"Numbers","c":["5 bids/s × 40,000 receivers","200,000 sends per second","5 or more processes"],"hl":[2]}},
      f: [["gate","mem","good","200,000 sends per second"]], note: "text = json.dumps(event); for c in room: c.offer(text)", m: ["5 bids/s × 40,000 receivers","200,000 sends per second","5 or more processes"] },
    { tag: "CONCEPT", n: "Fan-out", h: "How does a bid reach all the servers?", 
      p: ["Ann's `POST` ends up at web server 2, but the watchers hang on eight gateways. Server 2 does not know them, and it should not. So it writes the bid to the database and then publishes it to a **broker** in the channel `auction:17`. Each gateway that has at least one watcher of this auction has subscribed to the channel, once, not once per watcher. It gets the message once and passes it on to its own 5,000 lines. Fan-out happens in two stages: broker to gateways, gateway to browsers.",
          "Redis Pub/Sub is the usual choice: simple, quick, and it forgets at once. Whoever is not listening at the moment never gets the message. This is acceptable **only** if there is another way to close gaps, and there will be one in a moment. Redis Streams, NATS JetStream or Kafka keep the messages for a while. But they do not relieve you of catching up, because the last piece, from the gateway to the browser, can always break."],
      c: ["key","Two stages: broker to gateways, gateway to its own lines. A gateway subscribes once per room."], on: ["bus"], o: {"mem":{"l":"Fan-out","c":["1 bid","8 gateways","8 × 5,000 browsers"],"hl":[2]}},
      f: [["bus","mem","good","8 gateways"]], note: "await redis.publish(\"auction:17\", text)", m: ["1 bid","8 gateways","8 × 5,000 browsers"] },
    { tag: "PROBLEM", n: "The gap", h: "What did Ben miss in the tunnel?", 
      p: ["Ben is on the train, the tunnel lasts 20 seconds, and three bids are made. Then his phone connects again and shows the next bid as if nothing had happened. Worse is the variant without a tunnel: the page loads the state, 4,000, and **then** opens the connection. A bid that falls between the two is seen by nobody. Such errors are rare, cannot be repeated, and in an auction they cost money. A live connection alone is never complete.",
          "The remedy is a **number** on every event, counted per auction by the database: 115, 116, 117. The browser remembers the last one. When connecting it says “I have 115”, and the server first delivers what is missing and then goes on live. If the browser sees 119 after 117, it knows itself that something is missing and asks. So the order is: first subscribe, then load the state, then throw away everything with a number that is not greater. This is the core of every realtime design. Without it, the live channel is only a hint."],
      c: ["warn","First subscribe, then load the state, then discard old numbers. The other way round leaves a gap."], bad: ["client"], o: {"mem":{"l":"The gap","c":["had 115, now comes 119","“give me from 116 on”","116, 117, 118, 119"],"hl":[2]}},
      f: [["client","mem","bad","“give me from 116 on”"]], note: "GET /auctions/17/events?after=115", m: ["had 115, now comes 119","“give me from 116 on”","116, 117, 118, 119"] },
    { tag: "PROBLEM", n: "The slow reader", h: "What does one bad phone do to 5,000?", 
      p: ["The gateway goes through its 5,000 lines: `for c in room: await c.send(text)`. One of them hangs on a bad network, and its buffer is full. `await` now waits for this one, and 4,999 others wait too. In a chat of ten nobody notices it. In the hall, the slowest phone determines the speed for all. And if you start a task for each message instead, messages pile up in memory for the slow one until the process dies.",
          "So each connection gets its **own small queue** and its own task that sends from it. The loop only puts things in and never waits. If a queue is full, there is a decision to take: **throw away the old ones**, if only the newest counts, like the highest bid. This is called **conflation**, and for prices, positions and progress it is the best answer. Or **cut the connection**, if nothing may be missing, as in a chat. The client comes back and catches up by number. Both are fine. An unlimited queue is not."],
      c: ["warn","Never `await send` in the loop over all. One small queue per connection, and a rule for “full”."], bad: ["gate"], o: {"mem":{"l":"The slow reader","c":["phone hangs, queue of 50 is full","keep only the newest, or cut","4,999 others notice nothing"],"hl":[2]}},
      f: [["gate","mem","bad","keep only the newest, or cut"]], note: "q = asyncio.Queue(maxsize=50)   # full? drop the oldest, or close", m: ["phone hangs, queue of 50 is full","keep only the newest, or cut","4,999 others notice nothing"] },
    { tag: "CONCEPT", n: "Truth", h: "Who decides on the highest bid?", 
      p: ["Not the live channel. Two people bid 4,200 at the same moment. The database decides, in one statement: `UPDATE auction SET bid = 4200, seq = seq + 1 WHERE id = 17 AND bid < 4200`. One gets a changed row, the other gets “too late, the bid is already 4,200”. In the same transaction the bid is stored with its number. Only **after** the commit is it published. If it were published before and the commit failed, 40,000 people would have seen a bid that does not exist.",
          "If the process dies between commit and publishing, the live message is missing. Is that bad? The next bid has a number that is two higher, all browsers notice the gap, and ask. And if no other bid comes? Then a small message every five seconds helps, “the state is 118”, which costs nothing and uncovers every gap. So the division is clear: the database is **right**, the live channel is **quick**. The end of the auction is also decided by the server's clock, never by the browser's."],
      c: ["key","The database is right, the live channel is quick. Publish only after the commit."], on: ["store"], o: {"mem":{"l":"Truth","c":["two × 4,200 at once","UPDATE … WHERE bid < 4200","1 row and 0 rows"],"hl":[2]}},
      f: [["store","mem","good","UPDATE … WHERE bid < 4200"]], note: "UPDATE auction SET bid = :b, seq = seq + 1 WHERE id = 17 AND bid < :b RETURNING seq", m: ["two × 4,200 at once","UPDATE … WHERE bid < 4200","1 row and 0 rows"] },
    { tag: "CONCEPT", n: "Presence", h: "How do you count who is watching?", 
      p: ["The obvious solution: plus one when connecting, minus one when leaving. After a week, 312 people are watching an auction that ended long ago. For if a gateway crashes, nobody counts down for its 5,000. Phones also disappear without a goodbye: TCP may notice only after minutes that nobody is there any more. A counter that goes only up and down has no way of healing itself.",
          "Presence must **expire**. Every browser, or its gateway, reports every 20 seconds “still here”, and whoever has not reported for 60 seconds is gone. In Redis this is a sorted set: `ZADD watching:17 <time> ann`, count with `ZCOUNT`, clear away with `ZREMRANGEBYSCORE`. It counts people, not lines, so Ann with two tabs is one. For large halls each gateway only reports its number, “I have 4,980”, also with an expiry. And do not send “Ann has come” to 40,000 others. Once every five seconds a rounded number is enough."],
      c: ["warn","A counter with +1 and −1 drifts away with every crash. Presence has to expire by itself."], on: ["gate"], o: {"mem":{"l":"Presence","c":["+1 / −1","crash: 5,000 ghosts","“still here” every 20 s, gone after 60 s"],"hl":[2]}},
      f: [["gate","mem","good","crash: 5,000 ghosts"]], note: "ZADD watching:17 1735200000 ann;  ZCOUNT watching:17 <now-60> +inf", m: ["+1 / −1","crash: 5,000 ghosts","“still here” every 20 s, gone after 60 s"] },
    { tag: "CONCEPT", n: "Heartbeat", h: "How do you notice a dead line?", 
      p: ["An open line that carries nothing looks exactly like one that is dead. In addition there are machines in between that tidy up: load balancers often close a connection after 60 seconds without data, and mobile networks forget it even earlier. So the server sends a `ping` every 25 seconds. If no `pong` comes back twice, it closes. This frees memory, corrects presence, and keeps the way open. With SSE a comment line, `: ping`, does the same.",
          "The browser needs its own clock too, because it sees no websocket pings. If it has heard nothing for 40 seconds, it assumes that the line is dead and connects again. On a phone there is another case: the app goes into the background, the system freezes it, and when it comes back the line has long been dead although nobody has reported it. So on return always check, and catch up by number. The heartbeat finds the dead line, the number repairs the damage."],
      c: ["key","A ping every 25 seconds, shorter than every timeout in between. No answer twice: close."], on: ["gate"], o: {"mem":{"l":"Heartbeat","c":["balancer closes after 60 s of silence","ping every 25 s","the line stays open, dead ones are found"],"hl":[2]}},
      f: [["gate","mem","good","ping every 25 s"]], note: "websockets: ping_interval=25, ping_timeout=20", m: ["balancer closes after 60 s of silence","ping every 25 s","the line stays open, dead ones are found"] },
    { tag: "PROBLEM", n: "The storm", h: "What happens at a deployment?", 
      p: ["A new version goes out, and a gateway is restarted. 5,000 lines break at the same moment, and 5,000 browsers connect again **at once**: TLS handshake, login, load the state. That is a hundred times the usual load, the remaining gateways stagger, close lines, and even more browsers come. This is the same pattern as with the stampede in the cache. Only it happens with every release, so perhaps five times a day.",
          "Four measures. The browser waits a **random** time, between 0 and 1 second for the first attempt, then up to 2, 4, 8, at most 30. The gateway **leaves politely**: it takes no new lines, and closes the old ones spread over some minutes. The reconnect is made **cheap**: a short-lived ticket instead of a full login, and only the missing events instead of the whole state. And you **release rarely**: gateways contain hardly any logic, only holding and passing on. What changes daily lives in the web service behind them, which can be restarted at any time."],
      c: ["warn","Everybody comes back at once. Random waiting, polite leaving, and as little logic as possible in the gateway."], bad: ["gate"], o: {"mem":{"l":"The storm","c":["5,000 lines break","all at once: 5,000/s","random over 30 s: 170/s"],"hl":[2]}},
      f: [["gate","mem","bad","all at once: 5,000/s"]], note: "await sleep(random() * Math.min(30, 2 ** attempt))   // full jitter", m: ["5,000 lines break","all at once: 5,000/s","random over 30 s: 170/s"] },
    { tag: "CONCEPT", n: "Rights", h: "Who may listen, and to what?", 
      p: ["A connection lives for hours, while a normal request lives for milliseconds. So three questions arise. **Who is it?** Browsers cannot set an `Authorization` header with a websocket. The usual way is a ticket: the page fetches one with a normal, logged-in request, valid for 30 seconds and only once, and presents it when connecting. Do not put a long-lived token into the address, as it ends up in the logs. **From where?** Check the `Origin` header, because websockets are not protected by CORS. Otherwise a foreign page can open a line with the user's cookie.",
          "**For how long?** If somebody is banned, their line is still open. So the gateway listens to a channel “close user 7”, and checks the rights again every few minutes. And for each room there must be a check: “may Ann listen to auction 17?” A forgotten check at subscribing is the most frequent hole in such systems, because the web pages are protected and the live channel is not. Finally, limits: lines per user, messages per second, size of a message."],
      c: ["warn","The page is protected, the live channel is often forgotten. Check the right for every room."], on: ["gate"], o: {"mem":{"l":"Rights","c":["ticket, 30 s, valid once","check Origin and room","ban: close the line"],"hl":[2]}},
      f: [["gate","mem","good","check Origin and room"]], note: "POST /live-ticket → {\"ticket\": \"…\"};  wss://live…/?ticket=…", m: ["ticket, 30 s, valid once","check Origin and room","ban: close the line"] },
    { tag: "CONCEPT", n: "Scaling", h: "And with ten large auctions?", 
      p: ["**Distribute.** With 4 million lines on 400 gateways, each has watchers of nearly every large auction, so every message goes to all 400. That is no longer the broker's strength. A better way is to send the watchers of one auction to **a few** gateways, for example by consistent hashing of the auction number. Then a message goes to eight, not to 400. For a hall that is too large for one group, a second stage is inserted: gateways that supply gateways.",
          "**Send less.** At the end of the auction there are 50 bids per second, and nobody can read them. Every 250 milliseconds the gateway sends only the newest state: four messages instead of 50, and the eye notices nothing. **Buy it.** Services such as Ably, Pusher or the websocket function of the cloud take over connections, fan-out and presence. Up to some tens of thousands of lines that is often cheaper than a team that does it itself. The truth and the numbers remain with you in any case."],
      c: ["key","Send the readers of one room to a few gateways, and combine messages. Four per second are enough for the eye."], on: ["bus"], o: {"mem":{"l":"Scaling","c":["50 bids per second","newest state every 250 ms","4 messages per second"],"hl":[2]}},
      f: [["bus","mem","good","newest state every 250 ms"]], note: "every 250 ms: send(latest[room])   # conflation for all", m: ["50 bids per second","newest state every 250 ms","4 messages per second"] },
    { tag: "RECAP", n: "The violin is sold", h: "What stands in the end?", 
      p: ["A bid is a `POST`. The database decides and gives the number 118. After the commit the message goes to the broker, and from there to eight gateways. Each builds the text once, puts it into 5,000 small queues, and its tasks send. A phone comes out of the tunnel, says “I have 115”, and gets the rest. Presence expires, pings find dead lines, and at a release the browsers come back spread out. On average a bid takes 90 milliseconds to reach the screens.",
          "In an interview, begin with the question whether it needs to be live at all, and in which direction. Then say the number that counts, messages × receivers. Draw the two stages. And then, without being asked, the sentence that distinguishes good answers: “The live channel may lose messages, so every event has a number, and the client catches up.” Slow readers, presence and the storm after a release follow from there. The violin went for 18,400."],
      c: ["key","Database right, channel quick, numbers close the gap. Everything else is size."], on: ["store"], o: {"mem":{"l":"The violin is sold","c":["POST → database (118) → broker → 8 gateways → 40,000","gap? after=115","90 ms"],"hl":[2]}},
      f: [["store","mem","good","gap? after=115"]], note: "subscribe → load state → drop old numbers → live", m: ["POST → database (118) → broker → 8 gateways → 40,000","gap? after=115","90 ms"],
      table: [["Problem","Answer"],["missed events","number per room, catch up"],["slow phone","own queue, conflation or cut"],["ghosts among the watchers","presence that expires"],["silent dead line","ping every 25 s"],["all come back at once","random waiting"],["too many messages","combine, few gateways per room"]] },
  ],
  code: { title: 'PYTHON', name: "auction.py", src: `from collections import deque

class Database:                                          # the truth: decides and numbers
    def __init__(self):
        self.bid, self.events = 0, []

    def place(self, who, amount):
        if amount <= self.bid:                           # UPDATE … WHERE bid < :amount
            return None
        self.bid = amount
        self.events.append((len(self.events) + 1, who, amount))
        return self.events[-1]

    def after(self, seq):
        return self.events[seq:]

class Phone:
    def __init__(self, name, speed=99, size=3):
        self.name, self.speed = name, speed              # speed: events it can receive per round
        self.queue, self.size, self.dropped = deque(), size, 0
        self.seen, self.asked, self.online = [], 0, True

    def offer(self, event):                              # never waits
        if len(self.queue) == self.size:
            self.queue.popleft()                         # conflation: the oldest goes
            self.dropped += 1
        self.queue.append(event)

    def receive(self, db):
        for _ in range(min(self.speed, len(self.queue))):
            event = self.queue.popleft()
            last = self.seen[-1][0] if self.seen else 0
            if event[0] <= last:
                continue                                 # known already
            if event[0] > last + 1:                      # a number is missing
                self.asked += 1
                self.seen += db.after(last)
            else:
                self.seen.append(event)

class Gateway:
    def __init__(self, *phones):
        self.phones, self.sent = phones, 0

    def publish(self, event):
        for p in self.phones:
            if p.online:
                p.offer(event)
                self.sent += 1

db = Database()
ann, ben, cat = Phone("Ann"), Phone("Ben"), Phone("Cat", speed=1)
gateways = [Gateway(ann, ben), Gateway(cat)]
to_broker = 0
for round_, bids in enumerate([[("x", 100)], [("y", 150), ("z", 150)], [("x", 200)], [("y", 250), ("x", 300), ("y", 350), ("x", 400)], [("z", 500)], [], []]):
    ben.online = round_ not in (1, 2)                    # the tunnel
    for who, amount in bids:
        event = db.place(who, amount)
        if event is None:
            print(f"round {round_}: {who} bids {amount}: too late")
            continue
        for g in gateways:                               # the broker: once per gateway
            to_broker += 1
            g.publish(event)
    for p in (ann, ben, cat):
        p.receive(db)

print("numbers in the database:", [e[0] for e in db.events], "highest bid:", db.bid)
for p in (ann, ben, cat):
    print(f"{p.name}: saw {[e[0] for e in p.seen]}, asked {p.asked} ×, dropped {p.dropped}")
print("broker messages:", to_broker, "| sends:", sum(g.sent for g in gateways))`, out: `round 1: z bids 150: too late
numbers in the database: [1, 2, 3, 4, 5, 6, 7, 8] highest bid: 500
Ann: saw [1, 2, 3, 4, 5, 6, 7, 8], asked 1 ×, dropped 1
Ben: saw [1, 2, 3, 4, 5, 6, 7, 8], asked 1 ×, dropped 1
Cat: saw [1, 2, 3, 4, 5, 6, 7, 8], asked 1 ×, dropped 1
broker messages: 16 | sends: 22
` },
  codes: [{ title: 'PYTHON', name: "presence.py", src: `import random

class Presence:
    def __init__(self, limit=60):
        self.limit, self.rooms = limit, {}

    def beat(self, room, person, now):                   # ZADD watching:17 <now> ann
        self.rooms.setdefault(room, {})[person] = now

    def count(self, room, now):                          # ZREMRANGEBYSCORE, then ZCARD
        people = self.rooms.get(room, {})
        for person in [p for p, t in people.items() if now - t > self.limit]:
            del people[person]
        return len(people)

counter, presence = 0, Presence()
lines = [f"person {i}" for i in range(100)] + ["person 0"]   # person 0 has two tabs
counter += len(lines)
for now in range(0, 201, 20):
    alive = lines if now < 100 else lines[:40]           # at 100 s a gateway crashes: 61 lines gone, no goodbye
    for person in alive:
        presence.beat("17", person, now)
    if now in (0, 80, 120, 180):
        print(f"{now:>3} s: counter {counter}, presence {presence.count('17', now)}")

def busiest_second(n, wait, seed=1):
    rng = random.Random(seed)
    seconds = {}
    for _ in range(n):
        s = int(wait(rng))
        seconds[s] = seconds.get(s, 0) + 1
    return max(seconds.values())

print("5,000 browsers come back, most in one second:")
for title, wait in (("at once", lambda r: 0), ("all after 5 s", lambda r: 5), ("5 s ± 1 s", lambda r: r.uniform(4, 6)), ("random up to 30 s", lambda r: r.uniform(0, 30))):
    print(f"   {title:<20}{busiest_second(5000, wait):>6,}")

bids, receivers = 50, 40_000
print("sends per second:", f"{bids * receivers:,} for each bid,", f"{4 * receivers:,} with the newest state every 250 ms")`, out: `  0 s: counter 101, presence 100
 80 s: counter 101, presence 100
120 s: counter 101, presence 100
180 s: counter 101, presence 40
5,000 browsers come back, most in one second:
   at once              5,000
   all after 5 s        5,000
   5 s ± 1 s            2,510
   random up to 30 s      188
sends per second: 2,000,000 for each bid, 160,000 with the newest state every 250 ms
` }],
  quiz: [["A phone was offline for 20 seconds. How does it get the missed bids?",["The broker repeats them automatically","It names the last number it has and gets everything after it","It waits for the next bid"],1,"Every event has a number per room. This closes the gap."],["One of 5,000 connections is very slow. What protects the others?",["A queue of limited size for each connection","A longer timeout","A thread per message"],0,"The loop never waits. If the queue is full, drop old events or close the line."],["Why is +1 / −1 wrong for “who is watching”?",["It is too slow","After a crash nobody counts down","Redis cannot count"],1,"Presence has to expire, for example after 60 seconds without a sign of life."]],
  cheat: ["Polling if late is fine, SSE for one direction, websocket for both.","What counts is messages × receivers, not connections.","Broker → gateways → browsers. Build the JSON once.","Number per room. Subscribe, load the state, discard old numbers.","One small queue per connection: drop the oldest, or cut.","Database first, publish after the commit.","Presence expires; ping every 25 seconds.","Reconnect with a random pause; close lines slowly at a release."],
}),
/* == end hld-realtime-python == */
};
