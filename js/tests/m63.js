export default {
/* == hld-python-stack == */
'hld-python-stack': [
  ["m", "“Design parcel tracking.” What do you do first?", ["Draw the boxes for Kafka and Redis","Ask about functions, amounts, speed, freshness and what must never happen","Choose the framework","Write the table definitions"], 1, "Without numbers no part can be justified."],
  ["m", "Which load do you plan the number of processes for?", ["The average of the day","The average of the year","The peak","The load at night"], 2, "The average never causes trouble."],
  ["m", "What does Little's law say?", ["Requests in the system = arrival rate × time each one stays","The load doubles every two years","Each queue is empty at 50 % load","CPU time equals waiting time"], 0, "1,000 per second at 50 ms are 50 at the same time."],
  ["m", "A request needs 5 ms of Python calculation. How many can one process handle per second at most?", ["20","1,000","As many as you like with asyncio","200"], 3, "1,000 ms ÷ 5 ms. The process has one core for Python code because of the GIL."],
  ["m", "Why do you not plan for 95 % load?", ["The machine gets too hot","The waiting time grows steeply close to full load","The operating system forbids it","Python uses more memory then"], 1, "At 60 to 70 % there is also a reserve for fluctuations."],
  ["m", "What does asyncio change about the number of processes needed?", ["It halves the number","It makes the GIL disappear","Only how many requests can wait at the same time, not the CPU time","Nothing at all in any case"], 2, "If CPU time is the limit, the number stays the same."],
  ["m", "An internal application has 60 tables, forms and rights. Which framework suits it best?", ["Django","FastAPI","Flask without extensions","None, only SQL"], 0, "The admin, forms and rights are already there."],
  ["m", "What does a “hello world” benchmark say about your application?", ["How many users it can handle","Which database is quicker","Whether you need async","Hardly anything, since the database and your own code take up the time"], 3, "Measure with a request that does real work."],
  ["m", "Which work belongs in a queue?", ["Checking the password at login","A text message through a slow provider that sometimes fails","Reading the status of a parcel","Validating the input"], 1, "The user does not need the result at once, and it has to be repeated on failure."],
  ["m", "When is Kafka the right choice?", ["Whenever there is a queue","With fewer than 100 messages per second","If several independent readers need the events, also again from the beginning","If only one worker sends e-mails"], 2, "It is a log, not only a task queue."],
  ["m", "Which store do you start with if nothing speaks against it?", ["PostgreSQL","A graph database","Elasticsearch","Five different ones"], 0, "It covers relations, JSON, text search and small queues."],
  ["m", "Where do 200 KB photos belong?", ["In a text column","In Redis","In the Git repository","In object storage, with the key in the database"], 3, "It is cheap, and the database stays small."],
  ["m", "What must be true of caches, search indexes and report stores?", ["They must never be empty","They can be rebuilt from the one place that holds the truth","They must be in the same process","They need transactions with each other"], 1, "Otherwise two truths arise."],
  ["m", "Three slow partners of 300 ms each are asked per request. What suits this?", ["More CPU cores","A larger database","Async, or many threads, because the requests mainly wait","A cache for the password"], 2, "With 40 threads per process, waiting would be the limit."],
  ["m", "Five people build a new product. What do you recommend?", ["A monolith with clear modules, started in several roles","One service per table","A service per person","Only serverless functions"], 0, "Splitting mainly solves problems of large teams."],
  ["m", "What is a good reason to cut a service out?", ["The repository has more than 1,000 lines","It is modern","Python is slow","It has a completely different load or safety level, and the boundary has proved itself"], 3, "The scan intake must go on even if the website is overloaded."],
  ["m", "A device sends the same scan twice. How do you prevent doubles?", ["By a longer timeout","By an id from the device and a unique constraint","By a second database","By asking the driver"], 1, "The second attempt then does no harm."],
  ["m", "What should be refused first under overload?", ["The scans, because there are many","All requests equally","The less important requests, with a clear answer such as 429","None; everybody waits longer"], 2, "Otherwise everything becomes slow, the important things too."],
  ["m", "2 million text messages a day at half a cent. What follows from this?", ["$10,000 a day: the largest item, so change the design","$100 a day, not worth mentioning","Another framework is needed","The database is too small"], 0, "Always look for the largest item in the costs."],
  ["m", "What are the four parts of a well-defended decision?", ["Name, version, licence, logo","Problem, person in charge, date, signature","Framework, queue, store, cloud","Decision, reason, price, limit"], 3, "The limit says when you would decide differently."],
  ["o", `from math import ceil
peak, cpu = 1000, 0.005
print(ceil(peak * cpu), ceil(peak * cpu / 0.65))`, ["5 5","5 8","50 77","1 2"], 1, "5 cores of work, at 65 % load 7.7, so 8 processes."],
  ["o", `per_day = 8_640_000
average = per_day / 86_400
print(average, average * 5)`, ["1000.0 5000.0","100.0 105.0","100.0 500.0","10.0 50.0"], 2, "8.64 million a day are 100 per second."],
  ["o", `rate, seconds = 200, 0.25
print(rate * seconds)`, ["50.0","800.0","200.25","5.0"], 0, "Little's law: 50 requests are in the system at the same time."],
  ["o", `rows, size = 16_000_000, 400
per_year = rows * size * 365
print(round(per_year / 1e12, 1))`, ["0.6","23.4","6.4","2.3"], 3, "2.3 terabytes a year. That is the number that hurts here."],
  ["o", `def wait(load, service=5):
    return round(service * load / (1 - load), 1)
print([wait(x) for x in (0.5, 0.8, 0.9)])`, ["[2.5, 4.0, 4.5]","[5.0, 20.0, 45.0]","[5.0, 8.0, 9.0]","[10.0, 25.0, 50.0]"], 1, "From 80 to 90 % load the wait more than doubles."],
  ["o", `stored = {}
def scan(id, status):
    if id in stored:
        return "known"
    stored[id] = status
    return "stored"
print([scan(*s) for s in [("a", 1), ("b", 1), ("a", 1)]], len(stored))`, ["['stored', 'stored', 'stored'] 3","['stored', 'stored', 'stored'] 2","['stored', 'stored', 'known'] 2","['stored', 'known', 'known'] 1"], 2, "The id from the device makes the repetition harmless."],
  ["o", `availability = [0.999, 0.999, 0.99]
total = 1
for a in availability:
    total *= a
print(round(total, 3))`, ["0.988","0.99","0.999","0.996"], 0, "Parts one after the other multiply. The weakest determines the result."],
  ["o", `machines, processes = 3, 18
left = processes - processes // machines
print(left, left >= 12)`, ["6 False","15 True","18 True","12 True"], 3, "Even without one machine there are enough processes."],
  ["o", `def limit(rate, cpu, wait, places):
    by_cpu = rate * cpu / 0.65
    by_wait = rate * (cpu + wait) / places
    return "CPU" if by_cpu >= by_wait else "waiting"
print(limit(600, 0.005, 0.003, 40), limit(600, 0.005, 0.9, 40), limit(600, 0.005, 0.9, 5000))`, ["waiting waiting CPU","CPU waiting CPU","CPU CPU CPU","CPU waiting waiting"], 1, "Threads run out only if each request waits for a long time."],
  ["o", `costs = {"web": 240, "database": 800, "messages": 300_000}
name = max(costs, key=costs.get)
print(name, round(costs[name] / sum(costs.values()) * 100))`, ["web 80","messages 75","messages 100","database 3"], 2, "99.7 %, rounded 100. There is no point in saving on the servers."],
  ["o", `from collections import deque
queue, answers = deque(), []
def scan(parcel):
    queue.append(f"text to {parcel}")
    return "received"
answers = [scan(1), scan(2)]
print(answers, len(queue), queue.popleft())`, ["['received', 'received'] 2 text to 1","['received', 'received'] 0 text to 1","['text to 1', 'text to 2'] 2 text to 1","['received', 'received'] 2 text to 2"], 0, "The answer does not wait for the message. A worker takes them in order."],
  ["o", `hits, db = 0.9, 600
print(round(db * (1 - hits)), db)`, ["540 600","60 600","600 60","90 600"], 1, "With a cache 60 per second, without it 600. The database must be able to bear the case without a cache."],
  ["t", "How do you begin a system design interview?", "With questions, about five minutes: what must the system do, what expressly not, how many users and requests, how fast, how fresh, and what must never happen. I write the answers down. Then I calculate roughly: average and peak per second, amount of data per year, number of processes. Only then do I draw a few boxes and follow one request through them. In the end I go into depth in two places and name weaknesses, costs and the point from which the design no longer holds."],
  ["t", "How do you work out how many Python processes a service needs?", "I need the peak rate and the CPU time per request, which I measure. Rate times CPU time is the number of cores that are fully busy. I divide by about 0.65, because waiting times explode close to full load, and add enough that one machine may fail. Then I check with Little's law how many requests wait at the same time; if the threads are not enough for that, I take more threads or asyncio. Asyncio reduces only the second number, not the first."],
  ["t", "Django, Flask or FastAPI: how do you decide?", "By the kind of work and by the team. Django if there are many tables, forms, rights and an administration, because all of this is included. FastAPI if the product is an API with typed input and documentation, or if requests mainly wait for other services. Flask for small things or existing projects. Speed in empty benchmarks is not an argument, since the database dominates. If the team knows one of them very well, this often weighs more than a small technical advantage."],
  ["t", "When do you put a queue between two parts, and which one?", "If the user does not need the result at once, if the work takes long or the other side may fail, and if it has to be repeated. For normal tasks I take Redis with Celery or RQ, or a managed queue such as SQS. RabbitMQ if I need routing and priorities. A table with SKIP LOCKED is enough for small amounts and is in the same transaction. Kafka if several independent readers need the events or have to read them again. The price is always that the result comes later and may come twice."],
  ["t", "Why do you begin with one relational database?", "It answers most questions well enough: relations, transactions, JSON, full text, even queues. One system means one backup, one kind of failure and one truth. Each further store has to be operated and kept in step. So I add one only for a question that PostgreSQL answers badly: files into object storage, large sums into a column store, very frequent reads into a cache. These are derived and can be rebuilt at any time, so that the truth remains in one place."],
  ["t", "Monolith or microservices for a new Python product?", "A monolith with clear modules, at first. Microservices solve the problem that many teams get in each other's way; with a small team they bring network errors, distributed transactions and more operation. I start the same code in several roles, web, worker and clock, and can scale these separately. If a part has a very different load, needs special hardware or another safety level, I cut it out along a module boundary that has proved itself. I name this line already in the first design."],
  ["t", "How do you treat failures in a design?", "For each part I ask three questions: what if it is gone, what if it is slow, what if something comes twice. Without a cache the database has to bear the load. Without the queue the main function has to go on, so messages are first written to an outbox. For the database there is a standby and tested backups. Each call has a timeout, repeated requests carry an id with a unique constraint. Under overload I refuse less important requests early instead of making all of them slow."],
  ["t", "When is async in Python worth it for a service, and when not?", "It is worth it if requests mainly wait, above all for several slow partners, or if there are thousands of open connections, such as websockets. It is not worth it if requests calculate, or wait only a millisecond for the database; then threads are enough, and the code is simpler. The risk is that a single blocking call stops all requests in the process. So all drivers have to be asynchronous, and I measure the delay of the loop. The number of processes for CPU work stays the same."],
  ["t", "An interviewer asks: “Why not Kafka?” What do you answer?", "I name the decision, the reason, the price and the limit. For instance: I take an outbox table and SQS, because there are 50 messages per second and only one reader. The price is that we cannot replay old events. If more teams want to read the same events or if we need to calculate them again, I would change to Kafka, and the outbox is the place where it is connected. So it is clear that I know the alternative, and that my choice depends on numbers and not on taste."],
  ["t", "Which role do costs play in a design?", "They are a requirement like speed. I estimate each item roughly, per month, and look for the largest one. Often it is not the servers but messages, data traffic, a managed service or a model that is paid per call. Then I change the design there and do not save on small things. The working time of people belongs to it: a managed database costs more money but no nights. In the interview a rough number with its calculation shows more than the sentence that it scales in the cloud."],
  ["c", "The capacity plan", "Write `plan(loads, load=0.65, machines=3)`. `loads` is a list of dictionaries with `per_day`, `peak` (factor), `cpu_ms` and `wait_ms`. It returns a dictionary: `cores` (sum of the fully busy cores at the peak, rounded to 1 digit), `at_once` (requests in the system at the same time, rounded up), `processes` (needed at the given load, rounded up, at least 1), `per_machine` (so many on each machine that the needed number remains even if **one** machine fails). With `machines=1` there is no reserve.", `def plan(loads, load=0.65, machines=3):
    rate = sum(l["per_day"] for l in loads) / 100_000
    return {"cores": rate, "at_once": rate, "processes": round(rate / load), "per_machine": round(rate / load / machines)}`, `a = {"per_day": 86_400_00, "peak": 10, "cpu_ms": 5, "wait_ms": 45}
assert plan([a]) == {"cores": 5.0, "at_once": 50, "processes": 8, "per_machine": 4}, plan([a])
b = {"per_day": 86_400_0, "peak": 2, "cpu_ms": 100, "wait_ms": 0}
assert plan([a, b]) == {"cores": 7.0, "at_once": 52, "processes": 11, "per_machine": 6}, plan([a, b])
assert plan([a], load=0.5, machines=2) == {"cores": 5.0, "at_once": 50, "processes": 10, "per_machine": 10}
assert plan([a], machines=1)["per_machine"] == 8
assert plan([{"per_day": 100, "peak": 1, "cpu_ms": 1, "wait_ms": 1}]) == {"cores": 0.0, "at_once": 1, "processes": 1, "per_machine": 1}`, `from math import ceil

def plan(loads, load=0.65, machines=3):
    cores = at_once = 0.0
    for l in loads:
        rate = l["per_day"] / 86_400 * l["peak"]
        cores += rate * l["cpu_ms"] / 1000
        at_once += rate * (l["cpu_ms"] + l["wait_ms"]) / 1000
    up = lambda x: ceil(round(x, 9))                 # 5.000000001 is not 6
    processes = max(1, up(cores / load))
    return {"cores": round(cores, 1), "at_once": up(at_once), "processes": processes,
            "per_machine": up(processes / max(1, machines - 1))}`],
  ["c", "A small stack adviser", "Write `advise(needs)`. `needs` is a dictionary; missing keys count as `0` or `False`. Return a list of tuples `(part, choice, reason)` in the order `framework`, `mode`, `queue`, `store`. Rules, the first that applies counts. **framework**: `team_knows` (a name) → this, reason `\"team\"`; `screens >= 10` → `\"Django\"`, `\"screens\"`; otherwise `\"FastAPI\"`, `\"api\"`. **mode**: `open_connections > 1000` or `partner_ms >= 200` → `\"async\"`, `\"waiting\"`; otherwise `\"threads\"`, `\"simple\"`. **queue** (only if `background` is true): `readers > 1` or `replay` → `\"Kafka\"`, `\"log\"`; `per_second > 50` → `\"Redis\"`, `\"rate\"`; otherwise `\"table\"`, `\"small\"`. **store**: always `(\"store\", \"PostgreSQL\", \"truth\")`, then for `file_kb >= 100` also `(\"store\", \"S3\", \"files\")`, and for `analytics` also `(\"store\", \"column store\", \"sums\")`.", `def advise(needs):
    return [("framework", "FastAPI", "modern"), ("queue", "Kafka", "modern"), ("store", "MongoDB", "modern")]`, `assert advise({}) == [("framework", "FastAPI", "api"), ("mode", "threads", "simple"), ("store", "PostgreSQL", "truth")]
assert advise({"screens": 40, "background": True, "per_second": 5}) == [
    ("framework", "Django", "screens"), ("mode", "threads", "simple"), ("queue", "table", "small"), ("store", "PostgreSQL", "truth")]
full = advise({"team_knows": "Flask", "screens": 99, "open_connections": 20_000, "background": True, "readers": 3, "per_second": 9, "file_kb": 200, "analytics": True})
assert full == [("framework", "Flask", "team"), ("mode", "async", "waiting"), ("queue", "Kafka", "log"), ("store", "PostgreSQL", "truth"),
                ("store", "S3", "files"), ("store", "column store", "sums")], full
assert ("queue", "Redis", "rate") in advise({"background": True, "per_second": 51, "readers": 1})
assert ("queue", "Kafka", "log") in advise({"background": True, "replay": True})
assert not any(p == "queue" for p, *_ in advise({"readers": 5}))
assert ("mode", "async", "waiting") in advise({"partner_ms": 200}) and ("mode", "threads", "simple") in advise({"partner_ms": 199, "open_connections": 1000})`, `def advise(needs):
    get = lambda key: needs.get(key, 0)
    if get("team_knows"):
        result = [("framework", needs["team_knows"], "team")]
    elif get("screens") >= 10:
        result = [("framework", "Django", "screens")]
    else:
        result = [("framework", "FastAPI", "api")]
    waits = get("open_connections") > 1000 or get("partner_ms") >= 200
    result.append(("mode", "async", "waiting") if waits else ("mode", "threads", "simple"))
    if get("background"):
        if get("readers") > 1 or get("replay"):
            result.append(("queue", "Kafka", "log"))
        elif get("per_second") > 50:
            result.append(("queue", "Redis", "rate"))
        else:
            result.append(("queue", "table", "small"))
    result.append(("store", "PostgreSQL", "truth"))
    if get("file_kb") >= 100:
        result.append(("store", "S3", "files"))
    if get("analytics"):
        result.append(("store", "column store", "sums"))
    return result`],
  ["c", "Refuse early", "Write the class `Gate(limits, clock)`, which protects a service from overload. `limits` is a dictionary `{kind: how many at once}` in order of importance, the **most important first**, plus `total` as a third argument: `Gate(limits, total, clock)`. `enter(kind)` returns `True` if the request may start, otherwise `False` (then the answer is 429). It may start if fewer than `limits[kind]` of its kind are running and the total stays within `total`; but the last `reserve = total // 5` places are kept free for the most important kind. `leave(kind)` ends one. `stats()` returns `{kind: (running, refused in the last 60 seconds)}`; `clock()` gives seconds. An unknown kind raises `KeyError`.", `class Gate:
    def __init__(self, limits, total, clock):
        self.running = 0
    def enter(self, kind):
        self.running += 1
        return True
    def leave(self, kind):
        self.running -= 1
    def stats(self):
        return {}`, `now = [0.0]
g = Gate({"scan": 8, "lookup": 9, "report": 1}, 10, lambda: now[0])
assert [g.enter("report"), g.enter("report")] == [True, False]
assert [g.enter("lookup") for _ in range(9)] == [True] * 7 + [False] * 2, "two places stay free for scans"
assert [g.enter("scan") for _ in range(3)] == [True, True, False], "the total is 10"
assert g.stats() == {"scan": (2, 1), "lookup": (7, 2), "report": (1, 1)}, g.stats()
g.leave("lookup"); g.leave("lookup"); g.leave("lookup")
assert g.enter("lookup") is True and g.enter("lookup") is False
now[0] = 59.9
assert g.stats()["lookup"] == (5, 3)
now[0] = 60.5
assert g.stats() == {"scan": (2, 0), "lookup": (5, 0), "report": (1, 0)}
h = Gate({"scan": 3, "lookup": 9}, 10, lambda: 0)
assert [h.enter("scan") for _ in range(4)] == [True, True, True, False], "its own limit counts too"
try:
    g.enter("other")
except KeyError:
    pass
else:
    raise AssertionError("KeyError expected")`, `from collections import deque

class Gate:
    def __init__(self, limits, total, clock):
        self.limits, self.total, self.clock = dict(limits), total, clock
        self.first = next(iter(self.limits))
        self.running = dict.fromkeys(self.limits, 0)
        self.refused = {k: deque() for k in self.limits}

    def enter(self, kind):
        places = self.total if kind == self.first else self.total - self.total // 5
        if self.running[kind] < self.limits[kind] and sum(self.running.values()) < places:
            self.running[kind] += 1
            return True
        self.refused[kind].append(self.clock())
        return False

    def leave(self, kind):
        self.running[kind] -= 1

    def stats(self):
        limit = self.clock() - 60
        for times in self.refused.values():
            while times and times[0] <= limit:
                times.popleft()
        return {k: (self.running[k], len(self.refused[k])) for k in self.limits}`],
],
/* == end hld-python-stack == */
};
