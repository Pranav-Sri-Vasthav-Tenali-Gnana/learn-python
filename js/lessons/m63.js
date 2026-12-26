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
};
