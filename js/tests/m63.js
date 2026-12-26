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
/* == hld-data-platform == */
'hld-data-platform': [
  ["m", "Why should analysts not work on the live database?", ["They would see too few rows","Their long queries slow down or block the operation","SQL is not allowed there","The numbers would be too precise"], 1, "A separate copy built for questions solves both."],
  ["m", "Which question suits a column store?", ["Unlock bike 17","Change the address of a customer","The average duration of all rides of a year","Delete one ride"], 2, "One field of very many rows: only this column is read."],
  ["m", "Why can columns be compressed so well?", ["Similar values lie next to each other","They contain only numbers","They are encrypted","Their names are short"], 0, "“Berlin” 400,000 times is stored nearly for nothing."],
  ["m", "Which question decides most about the effort of a data platform?", ["Which colour the dashboard has","How many analysts there are","Whether Python 3.14 is used","How fresh the numbers have to be"], 3, "The step from hours to seconds costs about ten times as much."],
  ["m", "Why do the events go into a log such as Kafka first?", ["Because it calculates averages","It is a buffer: if everything behind it stands still, nothing is lost","Because it needs no disk","Because it corrects wrong events"], 1, "And several readers can read it independently."],
  ["m", "What does change data capture do?", ["It takes pictures of the screens","It tests the schema","It reads the log of the database and delivers each change as an event","It creates a backup every night"], 2, "Without loading the database with queries."],
  ["m", "A producer wants to rename a field. What is the safe way?", ["Add the new field, fill both, remove the old one later","Rename it on a Friday","Tell the analysts afterwards","Leave the old field empty"], 0, "Like expand and contract in a migration."],
  ["m", "Where does an event go that does not match the schema?", ["It is deleted","It is accepted anyway","The whole packet is refused","Into a quarantine, with a counter and an alarm"], 3, "So nothing is lost, and somebody notices."],
  ["m", "What is true of the raw layer?", ["It is corrected every night","It is only appended and never changed","It contains only sums","It is deleted after the first calculation"], 1, "From it everything can be calculated anew."],
  ["m", "Why is the clean layer partitioned by day?", ["So that every bike gets a file","Because Parquet requires it","A query for one day then opens only one folder","So that days can be compared"], 2, "And the job can replace exactly one day."],
  ["m", "What is wrong with a partition per bike?", ["Bikes have no numbers","Millions of tiny files are slower than few large ones","It would be forbidden by law","Files need a date in the name"], 1, "100 MB to 1 GB per file is good."],
  ["m", "By which time are rides counted?", ["By the time they arrived","By the time of the nightly job","By the time zone of the office","By the time they happened"], 3, "Otherwise late events land on the wrong day."],
  ["m", "How do you tell a repeated event from a second ride?", ["By an `event_id` that the producer created","By the duration","By the order of arrival","Not at all"], 0, "All repetitions carry the same id."],
  ["m", "Why does the nightly job calculate the last three days again?", ["To use the machine","Because the first run is always wrong","Because events of these days may still have arrived late","To save storage"], 2, "And because each partition is replaced, this does no harm."],
  ["m", "Which job is repeatable?", ["`INSERT` of yesterday's sums","Calculate the day given as a parameter and replace its partition","Add yesterday's number to a counter","Send the numbers by e-mail"], 1, "`date.today()` inside a job would prevent catching up."],
  ["m", "What does a rollup store so that an average can be calculated for a month?", ["The average per day","The largest value per day","Nothing, it is impossible","Sum and count per day"], 3, "The average of averages is wrong if the days differ in size."],
  ["m", "What may never be added up over the days?", ["The number of different customers","The number of rides","The total duration","The income"], 0, "Whoever rides on both days would count twice. A sketch can be merged."],
  ["m", "What is a semantic layer?", ["A layer with translated texts","A faster disk","One place where each measure is defined, used by all","The user interface of the dashboard"], 2, "It ends the quarrel about three different numbers."],
  ["m", "A job has not run at all since yesterday. What reports it?", ["The log of the job","A check of freshness","The unit tests","The schema"], 1, "A job that never runs has no error."],
  ["m", "How can data in files that never change be deleted for one customer?", ["By deleting the whole lake","By renaming the customer","Not at all","Encrypt with a key per customer and delete the key"], 3, "All copies, even in the backup, then become unreadable."],
  ["o", `events = [("a", 1), ("b", 1), ("b", 1), ("c", 2)]
seen = {}
for id, day in events:
    seen.setdefault(id, day)
print(len(events), len(seen), sum(d == 1 for d in seen.values()))`, ["4 3 2","4 3 3","3 3 2","4 4 3"], 0, "The repeated `b` counts once."],
  ["o", `days = [(600, 2), (100, 1), (300, 3)]
print(sum(s for s, n in days) / sum(n for s, n in days), round(sum(s / n for s, n in days) / 3, 1))`, ["166.7 166.7","166.66666666666666 166.7","333.3 166.7","1000.0 500.0"], 1, "Here the two only look alike by chance: 1000/6 and 500/3 are the same value."],
  ["o", `mon, tue = {"ann", "ben", "cat"}, {"ann", "cat", "dan"}
print(len(mon) + len(tue), len(mon | tue))`, ["6 6","4 6","6 4","6 2"], 2, "Different customers cannot be added up."],
  ["o", `table = {}
def replace(day, n): table[day] = n
def append(day, n): log.append((day, n))
log = []
for _ in range(2):
    replace("24", 100)
    append("24", 100)
print(sum(table.values()), sum(n for _, n in log))`, ["200 200","100 100","200 100","100 200"], 3, "Replacing may be repeated as often as you like."],
  ["o", `from datetime import date, timedelta
def to_build(today, back=3):
    return [(today - timedelta(days=i)).day for i in range(back, 0, -1)]
print(to_build(date(2026, 3, 2)))`, ["[27, 28, 1]","[28, 1, 2]","[30, 31, 1]","[1, 28, 27]"], 0, "The three days before, also over the end of the month."],
  ["o", `import zlib
same = bytes([1]) * 10_000
mixed = bytes((i * 7919) % 251 for i in range(100))
print(len(zlib.compress(same)) < 100, len(zlib.compress(mixed)) < 50)`, ["True True","False False","True False","False True"], 2, "Equal values next to each other shrink to nearly nothing, varied ones do not."],
  ["o", `blocks = [(1, 40), (35, 80), (81, 90), (95, 200)]
def read(lo, hi):
    return [i for i, (a, b) in enumerate(blocks) if a <= hi and b >= lo]
print(read(38, 50), read(91, 94), read(85, 100))`, ["[0] [] [2]","[0, 1] [] [2, 3]","[1] [2] [2, 3]","[0, 1, 2, 3] [] [3]"], 1, "With the smallest and largest value per block most blocks can be skipped."],
  ["o", `rows = [{"d": 500}, {"d_s": 400}, {"d": 700}, {"d_s": 300}]
values = [r.get("d", 0) for r in rows]
print(sum(values) / len(values), sum("d" not in r for r in rows))`, ["600.0 2","475.0 0","475.0 2","300.0 2"], 3, "`get` with 0 hides the renamed field. The average is wrong, and no error appears."],
  ["o", `from datetime import datetime, timezone, timedelta
t = datetime(2026, 12, 24, 23, 30, tzinfo=timezone.utc)
berlin = t.astimezone(timezone(timedelta(hours=1)))
print(t.date(), berlin.date())`, ["2026-12-24 2026-12-25","2026-12-24 2026-12-24","2026-12-25 2026-12-25","2026-12-25 2026-12-24"], 0, "On which day a ride counts depends on the time zone. So it belongs in the definition."],
  ["o", `def ok(new, old, low=0.7, high=1.3):
    return low < new / old < high
print([ok(n, 1000) for n in (950, 650, 1400, 1290)])`, ["[True, True, False, True]","[True, False, True, False]","[True, False, False, True]","[False, False, False, False]"], 2, "Too few and too many are both suspicious."],
  ["o", `partitions = {f"day={d}": 100 for d in range(1, 31)}
wanted = [k for k in partitions if 10 <= int(k.split("=")[1]) < 13]
print(len(wanted), sum(partitions[k] for k in wanted), len(partitions))`, ["30 3000 30","3 300 30","4 400 30","3 300 3"], 1, "Three of thirty folders are opened."],
  ["o", `from collections import Counter
rides = ["Mitte", "Mitte", "Kreuzberg", "Mitte", "Pankow"]
print({k: n if n >= 3 else "< 3" for k, n in Counter(rides).items()})`, ["{'Mitte': 3, 'Kreuzberg': 1, 'Pankow': 1}","{'Mitte': '< 3', 'Kreuzberg': '< 3', 'Pankow': '< 3'}","{'Mitte': 3}","{'Mitte': 3, 'Kreuzberg': '< 3', 'Pankow': '< 3'}"], 3, "Small groups could show single persons."],
  ["t", "Design an analytics platform for a company with 60 million events a day.", "Bikes and app send packets to a small endpoint that checks them roughly and puts them into a log. Changes of the live database come in by change data capture. One consumer writes everything raw into object storage. Every night a job calculates the last three days: remove doubles by event id, bring times in order, join, and write Parquet partitions by day. From them small ready tables are made, tested and only then swapped in. An API with permitted measures and a cache serves dashboards. For this amount one machine with DuckDB or Polars is enough."],
  ["t", "What is the difference between OLTP and OLAP, and why two systems?", "OLTP serves the operation: many small accesses to single rows, with transactions and high demands on speed. Rows are stored together, so everything about one object is read at once. OLAP answers questions about very many rows but few columns, such as averages or sums. There columns are stored together, which reduces what has to be read and compresses well, but makes single changes expensive. In one system the long queries hinder the short ones. So the data are copied regularly or as a stream into a column store."],
  ["t", "How do you treat events that arrive late or twice?", "Each event carries an id created by the producer and the time at which it happened; the time of arrival is added. Repetitions are removed by the id. Rides count by the time they happened, so the past changes when something comes late. For this reason the nightly job calculates the last days anew and replaces their partitions, and a rarer job covers a longer period. Numbers of open days are marked as provisional. I measure how late events come and choose the period by this."],
  ["t", "What makes a data job repeatable, and why does it matter?", "The job gets its period as a parameter, reads only from the layer before it, and replaces the whole partition in one step instead of appending. It does not use the current date inside. Then the result is the same whether it runs once or five times. That matters because jobs break off, are started twice, late events arrive, and calculations are corrected later. In these cases one simply starts it again for the days in question, even for a whole year, without cleaning up first."],
  ["t", "Why do you keep raw data, although there are clean tables?", "Because every calculation may contain an error or a definition may change. If the events are kept unchanged, everything after them can be calculated anew, also for the past. In addition questions come up later that nobody thought of at the beginning. Storage as compressed files costs little compared with that. The conditions are that the layer is really only appended, that access is restricted because it contains personal data, and that there are rules on when exact positions are deleted or made unreadable."],
  ["t", "How do you make sure that the numbers are right?", "There is one definition per measure in one place, used by all reports. The producers check their schema in their own tests, and at the entrance what does not match goes into a quarantine. After each run the data themselves are tested: amount compared with the same weekday, required fields, references, sums against accounting. If a test fails, the new partition is not published. In addition there are alarms for freshness, an owner for each table, and a record of which tables a number comes from."],
  ["t", "Why can averages and different customers not be added up, and what do you do instead?", "An average of daily averages gives a quiet day the same weight as a busy one. So I store sum and count, from which the average of any period can be calculated. Different customers overlap between days: whoever rides on both would count twice. Either I count anew for each period from the detailed data, or I store a HyperLogLog sketch per day, which can be merged and has an error of about one per cent. For percentiles there are similar structures, such as t-digest."],
  ["t", "Nightly job or stream: how do you decide?", "I ask what somebody does with a fresher number. For reports, planning and accounting, once a night or every hour is enough, and this is easy to understand, to test and to repeat. A stream is worth it if somebody or something reacts within seconds, such as the map of free bikes or fraud detection. It needs decisions about late events, state in the process, and operation around the clock. Often a small job every 15 minutes is a good middle way. Both can read from the same log."],
  ["t", "How do you design the API that delivers the numbers?", "It offers named measures and dimensions instead of free SQL, with a period and filters. Behind it are small, prepared tables in a database that answers quickly. The definition of the measures comes from the common layer. Each answer says how old the data are and whether they are final. Results are cached until the next run. There are limits on the period, rows and duration, and rights per measure or region. Large exports run in the background and end as a file with a link that expires."],
  ["t", "How do you treat personal data in a data lake?", "I separate them early: in the clean layer there is only a key, and the assignment to names is accessible to few. Places are rounded, exact positions are deleted after a short period, and small groups are not shown in reports. For deletion on request there must be a way from the start, either a table format that can rewrite rows, or encryption with a key per person which is then deleted, so that raw data and backups are covered too. Access is recorded, and each table has an owner who answers for its purpose."],
  ["c", "Clean a day", "Write `clean(raw, day)`. `raw` is a list of dicts with `id`, `at` (ISO text **with** a time zone), `arrived` (ISO text in UTC) and `seconds`. Return `(rows, quarantine)`. Only events with a proper `at` with a time zone and an `int` greater than or equal to 0 as `seconds` (no `bool`) are valid; the others go into `quarantine`, in the order of `raw`, whatever their day. `rows` contains the valid events that happened on `day` (text such as `\"2026-12-24\"`, **UTC**), one per `id`: of several, the one with the **latest** `arrived` counts (a correction), even if it belongs to another day. Sorted by the time they happened, then by `id`.", `def clean(raw, day):
    rows = [e for e in raw if e["at"].startswith(day)]
    return rows, []`, `def e(id, at, arrived="2026-12-25T00:00:00+00:00", seconds=100, **more):
    return {"id": id, "at": at, "arrived": arrived, "seconds": seconds, **more}
raw = [
    e("b", "2026-12-24T10:00:00+00:00"),
    e("a", "2026-12-24T10:00:00+00:00"),
    e("night", "2026-12-25T00:30:00+01:00"),
    e("early", "2026-12-24T00:30:00+01:00"),
    e("naive", "2026-12-24T12:00:00"),
    e("broken", "yesterday"),
    e("text", "2026-12-24T12:00:00+00:00", seconds="100"),
    e("bool", "2026-12-24T12:00:00+00:00", seconds=True),
    e("minus", "2026-12-24T12:00:00+00:00", seconds=-1),
    {"id": "none", "at": None, "arrived": "2026-12-24T12:00:00+00:00", "seconds": 5},
    {"id": "missing", "at": "2026-12-24T12:00:00+00:00", "arrived": "2026-12-24T12:00:00+00:00"},
    e("twice", "2026-12-24T09:00:00+00:00", "2026-12-24T09:05:00+00:00", 10),
    e("twice", "2026-12-24T09:00:00+00:00", "2026-12-24T11:05:00+00:00", 20),
    e("twice", "2026-12-24T09:00:00+00:00", "2026-12-24T10:05:00+00:00", 30),
    e("moved", "2026-12-24T09:00:00+00:00", "2026-12-24T09:05:00+00:00"),
    e("moved", "2026-12-23T09:00:00+00:00", "2026-12-24T10:05:00+00:00"),
]
copy = [dict(x) for x in raw]
rows, bad = clean(raw, "2026-12-24")
assert [r["id"] for r in rows] == ["twice", "a", "b", "night"], [r["id"] for r in rows]
assert rows[0]["seconds"] == 20, "the latest arrival counts"
assert [r["id"] for r in bad] == ["naive", "broken", "text", "bool", "minus", "none", "missing"], [r["id"] for r in bad]
assert raw == copy, "raw is never changed"
assert [r["id"] for r in clean(raw, "2026-12-23")[0]] == ["moved", "early"][::-1] or [r["id"] for r in clean(raw, "2026-12-23")[0]] == ["moved", "early"]
assert [r["id"] for r in clean(raw, "2026-12-23")[0]] == ["moved", "early"], "09:00 comes before 23:30"
assert clean([], "2026-12-24") == ([], [])`, `from datetime import datetime, timezone

def moment(event):
    try:
        at = datetime.fromisoformat(event["at"])
    except (KeyError, TypeError, ValueError):
        return None
    seconds = event.get("seconds")
    if at.tzinfo is None or type(seconds) is not int or seconds < 0:
        return None
    return at.astimezone(timezone.utc)

def clean(raw, day):
    newest, quarantine = {}, []
    for event in raw:
        at = moment(event)
        if at is None:
            quarantine.append(event)
            continue
        arrived = datetime.fromisoformat(event["arrived"])
        if event["id"] not in newest or arrived > newest[event["id"]][0]:
            newest[event["id"]] = arrived, at, event
    rows = [(at, event["id"], event) for _, at, event in newest.values() if at.date().isoformat() == day]
    return [event for *_, event in sorted(rows, key=lambda r: r[:2])], quarantine`],
  ["c", "A sketch for different customers", "Write the class `Sketch(k=256)`, a “K minimum values” sketch. `add(text)` calculates `h(text)` = the first 8 bytes of `sha256(text.encode())` as a big-endian whole number divided by `2 ** 64`, so a number from 0 to 1. Only the `k` **smallest different** values are kept. `count()` returns the exact number (`int`) as long as fewer than `k` values are stored, otherwise `round((k - 1) / largest stored value)`. `a | b` returns a **new** sketch for both together with the smaller `k` of the two; `a` and `b` remain unchanged. `len(sketch)` is the number of stored values.", `from hashlib import sha256
class Sketch:
    def __init__(self, k=256):
        self.k, self.values = k, []
    def add(self, text):
        self.values.append(text)
    def count(self):
        return len(self.values)
    def __or__(self, other):
        self.values += other.values
        return self
    def __len__(self):
        return len(self.values)`, `from hashlib import sha256
s = Sketch()
for _ in range(3):
    for i in range(200): s.add(f"c{i}")
assert s.count() == 200 and len(s) == 200, "below k it is exact"
mon, tue, both = Sketch(), Sketch(), Sketch()
for i in range(6000):
    mon.add(f"c{i}"); both.add(f"c{i}")
for i in range(3000, 9000):
    tue.add(f"c{i}"); both.add(f"c{i}")
assert len(mon) == 256
assert abs(mon.count() - 6000) < 900 and abs(tue.count() - 6000) < 900, (mon.count(), tue.count())
m, t = mon.count(), tue.count()
u = mon | tue
assert (mon.count(), tue.count()) == (m, t) and u is not mon, "a and b remain unchanged"
assert u.count() == both.count(), "merging gives the same as counting together"
assert abs(u.count() - 9000) < 1400, u.count()
want = sorted({int.from_bytes(sha256(f"c{i}".encode()).digest()[:8], "big") / 2 ** 64 for i in range(6000)})[255]
assert m == round(255 / want)
small = Sketch(16)
for i in range(1000): small.add(f"c{i}")
assert len(small | mon) == 16 and len(mon | small) == 16
assert Sketch().count() == 0`, `from hashlib import sha256
import heapq

class Sketch:
    def __init__(self, k=256):
        self.k, self.values, self.heap = k, set(), []     # heap with negative values: the largest is on top

    def _put(self, v):
        if v in self.values:
            return
        if len(self.values) < self.k:
            self.values.add(v)
            heapq.heappush(self.heap, -v)
        elif v < -self.heap[0]:
            self.values.discard(-heapq.heapreplace(self.heap, -v))
            self.values.add(v)

    def add(self, text):
        self._put(int.from_bytes(sha256(text.encode()).digest()[:8], "big") / 2 ** 64)

    def count(self):
        if len(self.values) < self.k:
            return len(self.values)
        return round((self.k - 1) / -self.heap[0])

    def __or__(self, other):
        new = Sketch(min(self.k, other.k))
        for v in self.values | other.values:
            new._put(v)
        return new

    def __len__(self):
        return len(self.values)`],
  ["c", "Rollup with permitted measures", "Write `query(rollup, measure, by, start, end)`. `rollup` is a list of dicts with `day` (`\"2026-12-24\"`), `city`, `kind`, `rides`, `seconds`. Permitted measures: `\"rides\"`, `\"seconds\"` (sums) and `\"avg_seconds\"` (total seconds divided by total rides, rounded to 1 decimal place, `None` without rides). `by` is a tuple of the permitted dimensions `\"day\"`, `\"month\"` (`\"2026-12\"`), `\"city\"`, `\"kind\"`, maybe empty. The days from `start` to `end` inclusive count. Return a dict from a tuple of the values of `by` to the number, sorted by the key. Everything that is not permitted, and `start > end`, raises `ValueError`; nothing from the caller may be used as an expression or field name without a check.", `def query(rollup, measure, by, start, end):
    out = {}
    for row in rollup:
        key = tuple(row[b] for b in by)
        out[key] = out.get(key, 0) + row[measure]
    return out`, `R = [
    {"day": "2026-11-30", "city": "Berlin", "kind": "e", "rides": 1, "seconds": 1000},
    {"day": "2026-12-01", "city": "Berlin", "kind": "e", "rides": 10, "seconds": 1000},
    {"day": "2026-12-01", "city": "Munich", "kind": "e", "rides": 0, "seconds": 0},
    {"day": "2026-12-02", "city": "Berlin", "kind": "bike", "rides": 1, "seconds": 700},
    {"day": "2026-12-03", "city": "Aachen", "kind": "bike", "rides": 3, "seconds": 1000},
]
q = lambda m, by, a="2026-11-01", b="2026-12-31": query(R, m, by, a, b)
assert q("rides", ()) == {(): 15}
assert q("avg_seconds", ("month",)) == {("2026-11",): 1000.0, ("2026-12",): 192.9}
got = q("avg_seconds", ("city",))
assert got == {("Aachen",): 333.3, ("Berlin",): 225.0, ("Munich",): None} and list(got) == [("Aachen",), ("Berlin",), ("Munich",)]
assert q("seconds", ("kind", "month"), "2026-12-01", "2026-12-02") == {("bike", "2026-12"): 700, ("e", "2026-12"): 1000}
assert q("rides", ("day",), "2026-12-05", "2026-12-06") == {}
for bad in (("riders", ()), ("day", ()), ("rides", ("name",)), ("rides", ("seconds",)), ("rides", "city")):
    try:
        q(*bad)
    except ValueError:
        pass
    else:
        raise AssertionError(f"{bad} must be refused")
try:
    q("rides", (), "2026-12-02", "2026-12-01")
except ValueError:
    pass
else:
    raise AssertionError("start > end")`, `DIMENSIONS = {"day": lambda r: r["day"], "month": lambda r: r["day"][:7], "city": lambda r: r["city"], "kind": lambda r: r["kind"]}
MEASURES = {
    "rides": lambda rides, seconds: rides,
    "seconds": lambda rides, seconds: seconds,
    "avg_seconds": lambda rides, seconds: round(seconds / rides, 1) if rides else None,
}

def query(rollup, measure, by, start, end):
    if measure not in MEASURES or not isinstance(by, tuple) or any(b not in DIMENSIONS for b in by):
        raise ValueError("measure or dimension is not permitted")
    if start > end:
        raise ValueError("start is after end")
    totals = {}
    for row in rollup:
        if start <= row["day"] <= end:
            t = totals.setdefault(tuple(DIMENSIONS[b](row) for b in by), [0, 0])
            t[0] += row["rides"]
            t[1] += row["seconds"]
    return {key: MEASURES[measure](*totals[key]) for key in sorted(totals)}`],
],
/* == end hld-data-platform == */
/* == hld-ai-platform == */
'hld-ai-platform': [
  ["m", "Why should all teams call the models through one gateway?", ["So that keys, limits, fallback and logging are in one place","Because models only accept one customer","So that prompts become shorter","Because it makes the answers right"], 0, "And no way around it, otherwise the limits do not count."],
  ["m", "What does not belong in the gateway?", ["Counting tokens","Limits per team","Prompts and business logic of the products","Switching to a second provider"], 2, "It should be as thin as possible, because everything depends on it."],
  ["m", "Why do teams name a purpose such as “standard” instead of a model?", ["Model names are secret","The model behind it can be exchanged in one place after the tests","It saves tokens","Providers demand it"], 1, "Otherwise a switched-off model means changes in twelve projects."],
  ["m", "What mostly decides the time a user waits for the whole answer?", ["The number of input tokens","The size of the index","The number of teams","The number of output tokens"], 3, "Reading is quick, writing is slow. So stream the answer."],
  ["m", "Why is “100 requests a minute” a weak limit?", ["One request may cost several hundred times as much as another","Requests cannot be counted","A minute is too short","Providers forbid it"], 0, "Limit tokens per minute and dollars per month."],
  ["m", "What does “reserve” mean with token limits?", ["Buying tokens in advance","Storing the answer","Deduct the estimated input and the maximum output before the call, settle afterwards","Blocking the model for other teams"], 2, "Otherwise many parallel requests slip through before the first is counted."],
  ["m", "Which timeouts suit a streamed answer?", ["One of 5 seconds for the whole answer","One until the first token and one between tokens","None at all","Only the one of the load balancer"], 1, "In addition a generous limit for everything."],
  ["m", "The user closes the window while the answer is running. What should happen?", ["The answer is written to the end","The question is asked again","The user is blocked","The request to the provider is cancelled"], 3, "Otherwise you pay for text nobody reads."],
  ["m", "What is retrieval (RAG)?", ["Search passages first, then let the model answer from them","Training a model on the documents","A cache for answers","Repeating a question until it is right"], 0, "New documents take effect at once, without training."],
  ["m", "Why is search by words used besides search by meaning?", ["Because vectors are forbidden for texts","Because it understands synonyms better","It finds clauses, numbers and names for which vectors are weak","Because it needs no index"], 2, "“§ 7.3” hardly has a meaning, but it is an exact word."],
  ["m", "What does a reranker do?", ["It sorts the teams by cost","It looks at the best 30 passages more closely and picks the best 5","It repeats failed requests","It translates the documents"], 1, "Less input costs less and distracts less."],
  ["m", "Where are the rights for documents checked?", ["In the prompt","In the answer","By the model","Inside the search, with the groups of the user"], 3, "What is in the prompt can come out."],
  ["m", "Why should you not filter by rights only after the search?", ["Too few passages may be left, although there would have been more permitted ones","It would be too precise","The model would notice","Lists cannot be filtered"], 0, "Of five found four might be removed."],
  ["m", "What is prompt injection?", ["A prompt that is too long","A mistake in SQL","Text from outside contains orders that the model follows","An empty answer"], 2, "There is no sure defence in the prompt, so limit what the model can do."],
  ["m", "Which combination is dangerous for an assistant with tools?", ["Small model and short prompt","Secret data, foreign text and a way out at the same time","Two providers","A cache and a log"], 1, "Take away at least one of the three."],
  ["m", "Which measure usually saves the most?", ["Shorter variable names","More gateways","A log in colour","A smaller model for simple purposes"], 3, "The test set shows where it is good enough."],
  ["m", "Why does what is fixed belong at the beginning of the prompt?", ["The provider can then store this beginning and charge less for it","The model forgets the end","It looks tidier","Otherwise the rights do not apply"], 0, "Instructions and examples first, passages and question last."],
  ["m", "Why is a cache by similar meaning dangerous?", ["Vectors are too large","It is slower than the model","“Insured” and “not insured” are very similar and have opposite answers","It would be too expensive"], 2, "So compare the exact or normalised text, and respect the rights."],
  ["m", "What belongs in the test set besides normal questions?", ["Only questions the model can answer","Questions to which the right answer is “that is not in there”","Only short questions","Questions about the weather"], 1, "Otherwise nobody notices that it invents answers."],
  ["m", "How does a program notice an invented source without a second model?", ["By the length of the answer","By the time of day","Not at all","It checks whether the cited number was among the passages found"], 3, "That does not prove that the statement is right, but it catches the crudest inventions."],
  ["o", `def cost(i, o, pi=3, po=15):
    return (i * pi + o * po) / 1e6
print(cost(6500, 500), round(cost(6500, 500) * 30_000))`, ["0.0105 315","0.27 8100","0.027 81","0.027 810"], 3, "2.7 cents per question, 810 dollars a day."],
  ["o", `first, per_second, tokens = 0.8, 60, 480
print(first + tokens / per_second)`, ["8.8","8.0","480.8","0.8"], 0, "After 0.8 seconds something can be seen, after 8.8 it is complete."],
  ["o", `left = 100
def late(n):
    global left
    started = [40 for _ in range(n) if left >= 40]
    left -= sum(started)
    return len(started), left
print(late(5))`, ["(2, 20)","(5, 100)","(5, -100)","(3, -20)"], 2, "All were checked before the first was deducted."],
  ["o", `left, ok = 100, 0
for _ in range(5):
    if left >= 40:
        left -= 40
        ok += 1
print(ok, left)`, ["5 -100","2 20","3 -20","2 100"], 1, "Reserved at once, only two get through."],
  ["o", `import re
def checked(answer, found):
    cited = {int(n) for n in re.findall(r"\\[(\\d+)\\]", answer)}
    return bool(cited) and cited <= found
print(checked("Yes [1][3].", {1, 2, 3}), checked("Yes [4].", {1, 2, 3}), checked("Yes.", {1, 2}))`, ["True True False","True False True","False False False","True False False"], 3, "An answer without a source counts as unchecked."],
  ["o", `docs = [(0.9, {"hr"}), (0.8, {"hr"}), (0.7, {"all"}), (0.6, {"all"})]
mine = {"all"}
after = [s for s, g in docs[:2] if g & mine]
inside = [s for s, g in docs if g & mine][:2]
print(after, inside)`, ["[] [0.7, 0.6]","[0.9, 0.8] [0.7, 0.6]","[0.7, 0.6] []","[0.7] [0.7, 0.6]"], 0, "Filtered afterwards, nothing is left."],
  ["o", `by_meaning, by_words = ["a", "b", "c"], ["c", "a", "d"]
score = {}
for found in (by_meaning, by_words):
    for place, id in enumerate(found, 1):
        score[id] = score.get(id, 0) + 1 / (60 + place)
print(sorted(score, key=score.get, reverse=True))`, ["['a', 'b', 'c', 'd']","['c', 'a', 'b', 'd']","['a', 'c', 'b', 'd']","['d', 'c', 'b', 'a']"], 2, "Reciprocal rank fusion: whoever is far up in both lists wins."],
  ["o", `tests = {"q1": 7, "q2": 3, "q3": 9, "q4": 1}
found = {"q1": [7, 2], "q2": [5, 3], "q3": [1, 2], "q4": [1]}
print(sum(tests[q] in found[q] for q in tests) / len(tests))`, ["1.0","0.75","0.5","0.25"], 1, "Recall: in three of four questions the right passage is among those found."],
  ["o", `import json
def parse(text):
    try:
        d = json.loads(text)
    except ValueError:
        return "again"
    return d["amount"] if isinstance(d.get("amount"), int) else "again"
print(parse('{"amount": 80}'), parse('Sure! {"amount": 80}'), parse('{"amount": "80"}'))`, ["80 again again","80 80 80","80 80 again","again again again"], 0, "What the model delivers is checked like any input from outside."],
  ["o", `text = "one two three four five six seven eight"
w = text.split()
size, overlap = 4, 1
print([" ".join(w[i:i + size]) for i in range(0, len(w) - overlap, size - overlap)])`, ["['one two three four', 'five six seven eight']","['one two three four', 'four five six seven', 'seven eight', 'eight']","['one two three', 'four five six', 'seven eight']","['one two three four', 'four five six seven', 'seven eight']"], 3, "Overlap keeps sentences at the border understandable."],
  ["o", `before = {"q1": 1, "q2": 1, "q3": 0, "q4": 0, "q5": 1}
after = {"q1": 1, "q2": 0, "q3": 1, "q4": 1, "q5": 1}
print(sum(before.values()), sum(after.values()), [q for q in before if after[q] < before[q]])`, ["3 4 []","3 4 ['q3', 'q4']","3 4 ['q2']","4 3 ['q2']"], 2, "Better on the whole, but q2 got worse and has to be looked at."],
  ["o", `cache = {}
def ask(q, groups):
    key = " ".join(q.lower().split()), frozenset(groups)
    if key in cache:
        return "cache"
    cache[key] = 1
    return "model"
print(ask("Opening hours?", ["all"]), ask("opening  hours?", ["all"]), ask("Opening hours?", ["all", "hr"]))`, ["model model model","model cache model","model cache cache","model model cache"], 1, "The rights belong in the key, otherwise foreign knowledge comes out of the cache."],
  ["t", "Design a common platform on which twelve teams build assistants with language models.", "In the middle is a thin gateway: a key per team, purposes instead of model names, limits in tokens and money, timeouts, fallback to a second provider, streaming, log. Beside it a retrieval service: documents are cut, indexed by meaning and by words, filtered by the rights of the user and reranked. A test set with real questions runs with every change of prompt or model. Costs are visible per team and purpose. The products of the teams build on it; for anything expensive or binding, the model only suggests and a person or a program decides."],
  ["t", "How do you limit the cost of language models in a company?", "Every call goes through the gateway, which counts tokens and money per team. Before the call it reserves the estimated input plus the maximum output in one atomic step and settles afterwards, so that parallel requests do not slip through. There are limits per minute and per month, with a message at 80 per cent and a smaller model or a stop at 100. Repetitions are limited. Then I lower the cost itself: smaller models for simple purposes, fewer passages, a fixed prompt beginning that the provider caches, a cache of my own, and batches at night."],
  ["t", "Explain retrieval-augmented generation and its weak points.", "Documents are cut into chunks and indexed. For a question the best passages are searched, by meaning and by words, reranked, and put into the prompt with the instruction to answer only from them and to name the source. New documents take effect without training. Weak points: if the right passage is not found, the answer is wrong or invented; bad cutting separates what belongs together; old versions contradict new ones; and rights must be checked in the search. So I measure retrieval on its own, with questions for which the right passage is known."],
  ["t", "How do you prevent the assistant from giving out confidential information?", "What the model does not get, it cannot tell. So the rights are checked in the search, with the groups of the user, and not in the prompt. The rights come from the source systems and are updated soon after a change. Caches carry the rights in their key. Tools act with the rights of the user. Personal data are removed before the call if they are not needed. Links and pictures in answers may only lead to our own addresses, since they could carry data out. And the logs with texts are encrypted and deleted after a short time."],
  ["t", "What is prompt injection, and how do you protect a system against it?", "Text from outside, such as an e-mail or a PDF, contains instructions, and the model cannot reliably tell them apart from ours. Marking foreign text helps a little but is not sure. So I limit the possible damage: narrow tools with checked parameters, no free SQL, a person confirms effects such as payments, and a run that has read foreign text does not have both secrets and a way out. Output is treated as untrusted input. I test known attacks regularly and log all calls of tools."],
  ["t", "How do you test a system whose answers vary and may be wrong?", "With a set of about 200 real questions, with the right answer and passage, including some that cannot be answered. Retrieval is measured by calculation: is the right passage among those found? Answers are judged for correctness and support by the passages, by a second model with a clear scale, of which people check a sample. This runs with each change in the CI. I compare not only the total but the questions that changed, since small differences can be chance. Wrong answers from operation become new questions."],
  ["t", "What do you do if the model provider fails or becomes slow?", "I have a timeout for the first token and one between tokens. For 429 and 503 I try again at most twice with growing random pauses and respect Retry-After. After that the gateway switches to a second provider or a smaller model, which has been tested with the same questions beforehand. A circuit breaker spares further requests the waiting. If a stream breaks in the middle, I do not secretly start again but offer to repeat. For features that can wait, the job goes into a queue. The product tells the user honestly."],
  ["t", "Which numbers do you need before you size such a platform?", "Questions per day and their peak, tokens for instructions, passages, history and answer, the prices per million tokens, the time to the first token and the tokens per second. From them follow the cost per question and month, the duration of an answer, and the number of answers running at the same time, which decides connections and provider limits. For retrieval I need the number of documents and chunks and how often they change. And above all the question of what a wrong answer costs, because it decides how much the system may do alone."],
  ["t", "How do you deal with invented statements?", "I cannot switch them off, but I can narrow and recognise them. The model gets the passages and the permission to say that nothing is in there; if the search finds nothing good enough, it is not even asked. Each statement names its source, and the program checks that this passage was among those found. Structured data are checked against a schema. In addition the use is chosen by the damage: internally as a help with visible sources, to customers only as a draft that a person releases. The test set measures how often it still happens."],
  ["t", "When would you run a model of your own instead of using a provider?", "If data must not leave the house by law or contract, if the load is high and steady so that rented graphics cards are well used, or if a small specialised model solves a simple task much more cheaply. Against it speak operation around the clock, idle cards at night, updates and mostly weaker quality for difficult questions. I calculate cost per million tokens at the real utilisation, not at full load. Thanks to the gateway the choice is made per purpose, and both can stand side by side."],
  ["c", "Reserve and settle", "Write the class `Budget(per_minute, clock)` for tokens. `reserve(team, tokens)` returns a number for the reservation, or raises `Limit` if the used and reserved tokens of this team in the **last 60 seconds** plus `tokens` would exceed `per_minute`. `settle(number, used)` replaces the reserved amount by the used one (it may also be larger); the time of the reservation still counts. `settle` a second time or with an unknown number raises `KeyError`. `used(team)` gives the current sum. An entry counts as long as `now - time < 60`; for open reservations too. Old entries must be removed from memory: `size()` returns the number of stored entries after the last call for the team. Define `Limit` yourself.", `class Limit(Exception):
    pass
class Budget:
    def __init__(self, per_minute, clock):
        self.per_minute, self.clock, self.sum = per_minute, clock, {}
    def reserve(self, team, tokens):
        self.sum[team] = self.sum.get(team, 0) + tokens
        return 1
    def settle(self, number, used):
        pass
    def used(self, team):
        return self.sum.get(team, 0)
    def size(self):
        return len(self.sum)`, `now = [0]
b = Budget(1000, lambda: now[0])
def refused(team, n):
    try:
        b.reserve(team, n)
    except Limit:
        return True
    return False
a = b.reserve("claims", 600)
assert refused("claims", 401) and b.used("claims") == 600, "a refused one costs nothing"
assert b.reserve("letters", 1000) != a, "each team has its own limit"
b.settle(a, 150)
assert b.used("claims") == 150
now[0] = 30
c = b.reserve("claims", 850)
assert refused("claims", 1)
for n in (a, 12345):
    try:
        b.settle(n, 1)
    except KeyError:
        pass
    else:
        raise AssertionError("KeyError expected")
now[0] = 59.9
assert refused("claims", 1)
now[0] = 60
assert b.used("claims") == 850 and not refused("claims", 150)
b.settle(c, 2000)
assert b.used("claims") == 2150 and refused("claims", 1), "may also be larger"
now[0] = 90
assert b.used("claims") == 150
now[0] = 500
assert b.used("claims") == 0 and b.used("letters") == 0 and b.size() == 0, b.size()
late = b.reserve("claims", 10)
now[0] = 600
assert b.used("claims") == 0
b.settle(late, 10)
assert b.used("claims") == 0, "settled long afterwards: no longer counts"`, `class Limit(Exception):
    pass

class Budget:
    def __init__(self, per_minute, clock):
        self.per_minute, self.clock = per_minute, clock
        self.entries, self.open, self.number = {}, {}, 0      # entries: number -> [team, time, tokens]

    def used(self, team):
        now = self.clock()
        for n in [n for n, (t, at, _) in self.entries.items() if t == team and now - at >= 60]:
            del self.entries[n]
        return sum(tokens for t, _, tokens in self.entries.values() if t == team)

    def reserve(self, team, tokens):
        if self.used(team) + tokens > self.per_minute:
            raise Limit(team)
        self.number += 1
        self.entries[self.number] = self.open[self.number] = [team, self.clock(), tokens]
        return self.number

    def settle(self, number, used):
        self.open.pop(number)[2] = used                       # KeyError if unknown or already settled

    def size(self):
        return len(self.entries)`],
  ["c", "Search with rights and two lists", "Write `retrieve(by_meaning, by_words, chunks, groups, k)`. `by_meaning` and `by_words` are lists of ids, the best first. `chunks` is a dict `id → {\"groups\": set, \"doc\": str, \"text\": str}`. First remove what the user may not see (no common group with `groups`) or what no longer exists in `chunks`; **only then** the places are counted, from 1. Score: the sum of `1 / (60 + place)` over both lists. Return the ids of the best `k`, the best first, if equal the smaller id; but at most **2** from the same `doc`. An id that occurs twice within a list counts only with its best place, and the repetition takes up no place.", `def retrieve(by_meaning, by_words, chunks, groups, k):
    found = list(dict.fromkeys(by_meaning + by_words))
    return found[:k]`, `def ch(doc, *groups): return {"groups": set(groups), "doc": doc, "text": ""}
C = {1: ch("A", "all"), 2: ch("A", "all"), 3: ch("A", "all"), 4: ch("B", "hr"), 5: ch("B", "all", "hr"), 6: ch("C", "all"), 7: ch("D", "all")}
all_ = {"all"}
assert retrieve([1, 6], [6, 7], C, all_, 5) == [6, 1, 7]
assert retrieve([4, 5], [7], C, all_, 5) == [5, 7], "4 may not be seen and takes up no place: 5 and 7 are equal"
assert retrieve([4, 5], [7], C, {"hr"}, 5) == [4, 5]
assert retrieve([1, 2, 3, 6], [], C, all_, 4) == [1, 2, 6], "at most two from A"
assert retrieve([1, 2, 3, 6], [], C, all_, 3) == [1, 2, 6], "the third from A makes room"
assert retrieve([99, 7], [6], C, all_, 5) == [6, 7], "deleted chunks do not count"
assert retrieve([7, 7, 7, 1], [6, 1], C, all_, 5) == [1, 6, 7]
assert retrieve([], [], C, all_, 3) == [] and retrieve([1], [1], C, set(), 3) == []
m, w = [1, 6], [7]
retrieve(m, w, C, all_, 1)
assert (m, w) == ([1, 6], [7]), "do not change the lists"`, `def retrieve(by_meaning, by_words, chunks, groups, k):
    score = {}
    for found in (by_meaning, by_words):
        allowed = [id for id in dict.fromkeys(found) if id in chunks and chunks[id]["groups"] & groups]
        for place, id in enumerate(allowed, 1):
            score[id] = score.get(id, 0) + 1 / (60 + place)
    result, per_doc = [], {}
    for id in sorted(score, key=lambda i: (-score[i], i)):
        doc = chunks[id]["doc"]
        if len(result) < k and per_doc.get(doc, 0) < 2:
            per_doc[doc] = per_doc.get(doc, 0) + 1
            result.append(id)
    return result`],
  ["c", "A stream with two timeouts", "Write the async generator `guarded(stream, first, gap)`. `stream` is an async iterator of texts. Pass on each text at once. If the **first** text does not come within `first` seconds, raise `NoAnswer`. If later more than `gap` seconds pass between two texts, raise `Broken`, whose attribute `text` contains everything passed on so far, joined. In both cases, and also when the caller stops early (`aclose`), the `stream` must be closed (`await stream.aclose()`), so that the provider stops writing. An ordinary end is no error. Define both exceptions yourself.", `class NoAnswer(Exception):
    pass
class Broken(Exception):
    pass
async def guarded(stream, first, gap):
    async for text in stream:
        yield text`, `import asyncio
async def main():
    closed = []
    async def provider(*parts):
        try:
            for wait, text in parts:
                await asyncio.sleep(wait)
                yield text
        finally:
            closed.append(True)
    async def read(stream, first=0.4, gap=0.4):
        out = []
        try:
            async for t in guarded(stream, first, gap):
                out.append(t)
        except (NoAnswer, Broken) as e:
            return out, e
        return out, None
    assert await read(provider((0, "It "), (0, "is "), (0, "insured."))) == (["It ", "is ", "insured."], None)
    assert closed == [True]
    out, e = await read(provider((3, "late")), first=0.05)
    assert out == [] and type(e) is NoAnswer and len(closed) == 2, "the stream must be closed"
    out, e = await read(provider((0, "It "), (0, "is "), (3, "x")), gap=0.05)
    assert out == ["It ", "is "] and type(e) is Broken and e.text == "It is " and len(closed) == 3
    out, e = await read(provider((0.15, "a"), (0, "b")), first=2, gap=0.05)
    assert out == ["a", "b"] and e is None, "for the first text only first counts"
    assert await read(provider()) == ([], None)
    n = len(closed)
    g = guarded(provider((0, "a"), (0, "b"), (0, "c")), 1, 1)
    assert await anext(g) == "a"
    await g.aclose()
    assert len(closed) == n + 1, "the user has left: close the stream"
await main()`, `import asyncio

class NoAnswer(Exception):
    pass

class Broken(Exception):
    def __init__(self, text):
        super().__init__(f"broken after {len(text)} characters")
        self.text = text

async def guarded(stream, first, gap):
    text, limit = "", first
    started = False
    try:
        while True:
            try:
                async with asyncio.timeout(limit):
                    part = await anext(stream)
            except StopAsyncIteration:
                return
            except TimeoutError:
                raise (Broken(text) if started else NoAnswer()) from None
            text, limit, started = text + part, gap, True
            yield part
    finally:
        await stream.aclose()`],
],
/* == end hld-ai-platform == */
/* == scaling-python-services == */
'scaling-python-services': [
  ["m", "A service is slow. What do you do before adding pods?", ["Find out which part is full","Double the pool of connections","Rewrite it in another language","Switch on the autoscaler"], 0, "More pods relieve only what lies in the pods."],
  ["m", "What does “stateless” mean for a web process?", ["It has no database","It never stores logs","No request depends on reaching the same process as the one before","It is restarted after each request"], 2, "State lies in the database, in Redis or in a signed cookie."],
  ["m", "A module contains `scores = {}`, and there are four worker processes. What happens?", ["All share the dictionary","Each process has its own dictionary with other scores","Python raises an error","The dictionary is locked by the GIL"], 1, "From the second process on, a Python service is distributed."],
  ["m", "What does `os.cpu_count()` return in a container with a limit of 1 CPU on a machine with 64 cores?", ["1","0","The number of threads","64"], 3, "So never derive the number of workers from it without checking."],
  ["m", "A pod has 1 CPU, and its requests mainly wait for the database. What suits it?", ["One process with several threads, or asyncio","129 processes","Four processes for calculation","One process with one thread"], 0, "Threads can wait together, and the one core is enough for the calculation."],
  ["m", "Why does an autoscaler not help against a jump within 20 seconds?", ["It can only remove pods","It needs a human to confirm","New pods need a minute or more until they answer","It works only at night"], 2, "For known events you scale by the clock beforehand."],
  ["m", "Which measure suits scaling a service that mainly waits?", ["The CPU load","Requests in progress, or the length of the queue","The size of the image","The number of tables"], 1, "The CPU stays low there, even if the service is overloaded."],
  ["m", "40 pods, each with `pool_size=20` and `max_overflow=20`. How many connections may there be?", ["40","800","20","1,600"], 3, "Pods × (pool_size + max_overflow). The database must be able to bear it."],
  ["m", "What does PgBouncer do?", ["It leads many cheap client connections to a few real ones","It caches results of queries","It makes slow queries quick","It splits tables over several servers"], 0, "If the queries themselves are too slow, they now wait in front of it."],
  ["m", "Where should a question that is the same for 200,000 players be answered?", ["In the database","In each worker process","In a CDN with a short time limit","In the queue"], 2, "Then only a handful of requests reach Python."],
  ["m", "What does not belong in a common cache?", ["The text of the question","The personal score of a player","The logo","The list of all shows"], 1, "Otherwise somebody sees the data of another person."],
  ["m", "What is a cache stampede?", ["A cache that is too large","Two caches with different contents","A cache without a time limit","Many requests calculate the same entry at once because it has just expired"], 3, "Single flight lets only one of them calculate."],
  ["m", "What do you gain by renewing an entry before it expires?", ["Nobody has to wait, since the old value is still valid","The cache needs less memory","The value is never old","The time limit is no longer needed"], 0, "One request renews it, the others get the old value meanwhile."],
  ["m", "How do you make 20,000 single inserts per second bearable for a database?", ["With more indexes","With a commit per row","With a queue and inserts in portions","With a read replica"], 2, "Collecting makes writing cheap, the queue evens out the peak."],
  ["m", "A function takes 30 % of the time and is made infinitely fast. How much faster is the whole?", ["30 times","About 1.4 times","3 times","Infinitely"], 1, "Amdahl: 1 / (1 − 0.3)."],
  ["m", "What comes first when Python code is too slow according to the profile?", ["A new service in Go","Cython","More threads","A better algorithm"], 3, "No language makes up for `n²`."],
  ["m", "Why should a calculation of 2 seconds not run in a web worker?", ["It blocks the worker, and a few of them stop the pod, including its health check","The browser forbids it","Python cannot calculate for so long","The result gets lost"], 0, "Give it to worker pods through a queue."],
  ["m", "Which number warns first of an overload?", ["The average duration","The size of the logs","What is waiting: for workers, connections, in the queue","The number of pods"], 2, "Utilisation can be at 90 % without harm; growing queues cannot."],
  ["m", "99 requests take 10 ms, one takes 5 seconds. Which number shows the problem?", ["The median","The maximum or a high percentile","The number of requests","The average of the fastest ten"], 1, "The median is 10 ms and looks perfect."],
  ["m", "Clients repeat a failed request at once and without a limit. What happens under overload?", ["The load is spread evenly","The server recovers quicker","Nothing, repetitions are free","The load grows just when it is already too high"], 3, "So increasing pauses with random parts, and few attempts."],
  ["o", `from math import ceil
rate, per_pod = 25_000, 500
print(ceil(rate / per_pod), ceil(rate / (per_pod * 0.65)))`, ["50 50","50 77","50 33","12 77"], 1, "At 65 % load each pod takes 325 per second."],
  ["o", `def speedup(p, s):
    return round(1 / ((1 - p) + p / s), 2)
print(speedup(0.5, 2), speedup(0.5, 1000), speedup(0.9, 10))`, ["2.0 1000.0 10.0","1.0 2.0 9.0","1.33 2.0 5.26","1.5 500.5 9.1"], 2, "With half of the time the whole can at most become twice as fast."],
  ["o", `import statistics
times = [10] * 99 + [5000]
print(statistics.mean(times), statistics.median(times), sorted(times)[98], max(times))`, ["59.9 10.0 10 5000","10 10.0 10 5000","59.9 59.9 5000 5000","5010 10.0 5000 5000"], 0, "The average belongs to nobody: no request took 60 ms."],
  ["o", `workers = [{}, {}, {}, {}]
def add(i, player):
    s = workers[i % 4]
    s[player] = s.get(player, 0) + 10
    return s[player]
print([add(i, "Ann") for i in range(6)])`, ["[10, 20, 30, 40, 50, 60]","[10, 10, 10, 10, 10, 10]","[10, 20, 10, 20, 10, 20]","[10, 10, 10, 10, 20, 20]"], 3, "Each process counts for itself."],
  ["o", `import asyncio
calls = 0
async def load():
    global calls
    calls += 1
    await asyncio.sleep(0.001)
    return 7
async def main():
    task = None
    async def get():
        nonlocal task
        if task is None:
            task = asyncio.create_task(load())
        return await task
    print(sum(await asyncio.gather(*(get() for _ in range(5)))), calls)
await main()`, ["35 5","35 1","7 1","7 5"], 1, "All five wait for the same task."],
  ["o", `attempts = [min(30, 0.5 * 2 ** n) for n in range(8)]
print(attempts)`, ["[0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0]","[0.5, 1.0, 2.0, 4.0, 8.0, 16.0, 32.0, 64.0]","[0.5, 1.0, 2.0, 4.0, 8.0, 16.0, 30, 30]","[1, 2, 4, 8, 16, 30, 30, 30]"], 2, "The pause doubles, up to 30 seconds."],
  ["o", `from collections import Counter
def shard(player, n):
    return player % n
moved = sum(shard(p, 4) != shard(p, 5) for p in range(1000))
print(moved)`, ["800","200","1000","250"], 0, "With simple modulo, one more server moves 80 % of all keys. That is what consistent hashing is for."],
  ["o", `pods, reserve = 40, 10
max_connections = 100
print((max_connections - reserve) // pods, 40 * (20 + 20))`, ["2 800","90 1600","4 1600","2 1600"], 3, "Two connections per pod are possible, 40 were configured."],
  ["o", `load, capacity, waiting, line = [5, 5, 20, 5, 5, 5], 8, 0, []
for x in load:
    waiting = max(0, waiting + x - capacity)
    line.append(waiting)
print(line)`, ["[0, 0, 12, 0, 0, 0]","[0, 0, 12, 9, 6, 3]","[0, 0, 20, 17, 14, 11]","[0, 0, 12, 12, 12, 12]"], 1, "A short peak still has an effect long afterwards."],
  ["o", `import asyncio
async def main():
    gate = asyncio.Semaphore(2)
    async def request():
        if gate.locked():
            return 503
        async with gate:
            await asyncio.sleep(0.001)
            return 200
    print(await asyncio.gather(*(request() for _ in range(4))))
await main()`, ["[200, 200, 200, 200]","[503, 503, 503, 503]","[200, 200, 503, 503]","[200, 503, 200, 503]"], 2, "Refuse at once instead of letting everybody wait."],
  ["o", `rows = 20_000
for size in (1, 100, 1000):
    print(rows // size, end=" ")`, ["20000 200 20","20000 2000 200","1 100 1000","20 200 20000"], 0, "Portions of 1,000 make 20 statements out of 20,000."],
  ["o", `now = 100
cache = {"a": ("old", 105), "b": ("old", 95)}
def state(key, early=10):
    value, until = cache[key]
    return "fresh" if until - early > now else "renew" if until > now else "wait"
print(state("a"), state("b"), state("a", 0))`, ["fresh wait fresh","renew renew fresh","wait wait renew","renew wait fresh"], 3, "Shortly before the expiry one renews, and the others still use the old value."],
  ["t", "A Python service has to bear ten times the load. How do you proceed?", "First a load test and measurements, to find out what is full: CPU of the pods, connections, the database, a partner. Then I relieve it from outside to inside: CDN and cache for equal reads, more pods if the service is stateless, a queue with portions for writing, PgBouncer and smaller pools in front of the database. Long calculations go to workers of their own. After each step I measure again, because the bottleneck moves. At the end there is a sentence with the number up to which it holds, and what the next limit is."],
  ["t", "How do you choose the number of workers and threads in a container?", "I set them explicitly, because cpu_count returns the cores of the machine and not the limit of the pod. For code that calculates, one process per CPU of the limit. If requests mainly wait, threads or asyncio are added, as many as the waiting time allows and the connections of the database permit. I prefer small pods with one process for light services, and few pods with several processes and preloading if each process needs a lot of memory. Then I check the choice with a load test."],
  ["t", "Why can more pods make a service slower?", "Because all of them share something behind. Each pod opens its pool, and in total there are thousands of connections, for which the database needs memory and which hinder each other in locks and on the cores. A common cache or a partner with a limit may also be overwhelmed, and empty local caches cause additional requests at the start. So the sum over all pods has to fit the shared part. Remedies are PgBouncer, smaller pools, a cache in front of the database and a queue that evens out the load."],
  ["t", "What are the limits of automatic scaling, and what do you do about it?", "It reacts to a measurement and needs time: the interval, the decision, a machine, the image, the start of Python. That is a minute or more. For slow changes this is enough, not for jumps. For known peaks I scale by the clock, keep a reserve and shorten the start. The clients can spread their requests, and a CDN catches most of the reads. I choose a measure that rises early, such as requests in progress or the length of the queue, and set an upper limit so that the database is not overrun."],
  ["t", "Explain the cache stampede and three remedies.", "A popular entry expires, and all requests of this moment calculate it anew, so the database gets the full load that the cache had kept away, and may collapse. First, single flight: only one calculates, the others wait, in the process with a common task, across processes with a short lock in Redis. Second, renew before the expiry while the old value is still delivered. Third, scatter the time limits with a random part, so that many entries do not expire together. A job that refreshes regularly also works."],
  ["t", "When do you move code out of Python, and how?", "When a profile shows that calculation in our own functions takes a large part of the time, and Amdahl's law says that it is worth it. First I look for a better algorithm or for unnecessary work. Then for a library in C, such as NumPy, Polars or orjson, or I let the database calculate. If this is not enough, Numba, Cython or a small Rust extension with PyO3 for exactly this function. I take a separate service in another language only if load or team differ as well, because it brings a network and operation."],
  ["t", "How does the GIL affect scaling, and what does the free-threaded build change?", "With the GIL one process executes Python code on one core at a time, so for calculation I scale with processes: more workers, a process pool or worker pods. For waiting, threads and asyncio are enough. The free-threaded build, officially supported since 3.14, lets threads calculate at the same time and share memory, which is interesting for large models. But single threads are a little slower, and extensions must be compatible. For normal web services separate processes remain a simple and robust way."],
  ["t", "What do you measure in order to recognise bottlenecks?", "For each resource the utilisation, the saturation and the errors. Saturation, that is what is waiting, warns first: requests before a free worker, waiting for a connection, length and age of the queue, delay of the event loop. For users the rate, the errors and the duration as percentiles, since an average hides the slow ones. In addition tracing, to see in which part a slow request spends its time, and a profiler such as py-spy on the running process. All of this I look at during a load test, not only in an emergency."],
  ["t", "How should a service behave under overload?", "It should stay useful for part of the users instead of being slow for all. So the queue in front of the workers is limited, and surplus requests get a 503 or 429 at once with a hint when to come back. Every call to others has a timeout, repetitions are few, with growing random pauses, and a circuit breaker gives a failing partner a rest. Functions that can be left out are switched off by a flag. Which ones these are has been decided with the product people beforehand, and it has been tested."],
  ["t", "How do you scale the database behind a Python service?", "First by asking it less: indexes and better queries, a cache, no N+1. Then a pool that is limited across all pods, with PgBouncer. Then a larger machine, which goes further than many believe. For reads replicas, where I have to accept a small delay and read one's own changes from the primary. Writes are collected in portions through a queue, and large tables are partitioned. Sharding over several servers comes last, since joins, transactions and moving data become difficult."],
  ["c", "Single flight", "Write the class `SingleFlight` with `async def do(key, function)`: `function` is an async function without arguments. If a call for `key` is already running, all others wait for its result and do **not** call `function`. After it has finished, the next call starts anew (this is not a cache). An exception goes to **all** who wait for it. If one of the waiting tasks is cancelled, even the first one, the others still get the result. Different keys run at the same time.", `class SingleFlight:
    async def do(self, key, function):
        return await function()`, `import asyncio
async def main():
    f, calls = SingleFlight(), []
    def job(name, result, t=0.01):
        async def run():
            calls.append(name)
            await asyncio.sleep(t)
            if isinstance(result, Exception): raise result
            return result
        return run
    assert await asyncio.gather(*(f.do("a", job("a", 1)) for _ in range(50))) == [1] * 50
    assert calls == ["a"], f"{len(calls)} calls"
    assert await f.do("a", job("a2", 2)) == 2, "afterwards it starts anew"
    calls.clear()
    assert await asyncio.gather(f.do("x", job("x", 1)), f.do("y", job("y", 2))) == [1, 2] and sorted(calls) == ["x", "y"]
    calls.clear()
    got = await asyncio.gather(*(f.do("e", job("e", ValueError("no"))) for _ in range(3)), return_exceptions=True)
    assert [type(g) for g in got] == [ValueError] * 3 and calls == ["e"]
    assert await f.do("e", job("e", 5)) == 5, "after an error it goes on"
    calls.clear()
    first = asyncio.create_task(f.do("c", job("c", 7, 0.3)))
    await asyncio.sleep(0.002)
    second = asyncio.create_task(f.do("c", job("c", 8)))
    await asyncio.sleep(0.002)
    first.cancel()
    assert await second == 7 and calls == ["c"], "the others still get the result"
    assert first.cancelled()
await main()`, `import asyncio

class SingleFlight:
    def __init__(self):
        self.running = {}

    async def do(self, key, function):
        task = self.running.get(key)
        if task is None:
            task = self.running[key] = asyncio.create_task(function())
            task.add_done_callback(lambda t: self.running.pop(key, None))
        return await asyncio.shield(task)            # who is cancelled does not stop the common work`],
  ["c", "Consistent hashing", "With `hash(key) % n`, one more server moves nearly all keys. Write the class `Ring(servers, points=100)`: each server gets `points` places on a ring, calculated with `md5(f\"{server}#{i}\")` as a number (`int(hexdigest, 16)`). `find(key)` returns the server whose place comes next at or after `md5(key)`; after the end it starts from the beginning. `add(server)` and `remove(server)` change the ring. `find` must work with binary search, not by going through all places. Without a server `find` raises `LookupError`.", `from hashlib import md5
class Ring:
    def __init__(self, servers, points=100):
        self.servers = list(servers)
    def add(self, server):
        self.servers.append(server)
    def remove(self, server):
        self.servers.remove(server)
    def find(self, key):
        return self.servers[int(md5(key.encode()).hexdigest(), 16) % len(self.servers)]`, `from collections import Counter
from hashlib import md5
import bisect
keys = [f"player {i}" for i in range(4000)]
r = Ring(["a", "b", "c", "d"])
before = {k: r.find(k) for k in keys}
share = Counter(before.values())
assert set(share) == set("abcd") and min(share.values()) > 500, share
h = lambda t: int(md5(t.encode()).hexdigest(), 16)
places = sorted((h(f"{s}#{i}"), s) for s in "abcd" for i in range(100))
for k in keys[:300]:
    want = next((s for p, s in places if p >= h(k)), places[0][1])
    assert before[k] == want, k
r.add("e")
after = {k: r.find(k) for k in keys}
moved = [k for k in keys if before[k] != after[k]]
assert all(after[k] == "e" for k in moved), "keys may only move to the new server"
assert len(moved) < 1300, f"{len(moved)} of 4000 moved"
r.remove("e")
assert {k: r.find(k) for k in keys} == before
r.remove("a")
assert all(r.find(k) == before[k] for k in keys if before[k] != "a")
for s in "bcd": r.remove(s)
try:
    r.find("x")
except LookupError:
    pass
else:
    raise AssertionError("LookupError expected")`, `from bisect import bisect_left, insort
from hashlib import md5

def place(text):
    return int(md5(text.encode()).hexdigest(), 16)

class Ring:
    def __init__(self, servers, points=100):
        self.points, self.places = points, []
        for s in servers:
            self.add(s)

    def add(self, server):
        for i in range(self.points):
            insort(self.places, (place(f"{server}#{i}"), server))

    def remove(self, server):
        self.places = [p for p in self.places if p[1] != server]

    def find(self, key):
        if not self.places:
            raise LookupError("no server")
        i = bisect_left(self.places, (place(key), ""))
        return self.places[i % len(self.places)][1]`],
  ["c", "The circuit breaker", "Write the class `Breaker(limit, pause, clock)` with `call(function)`. It calls `function()` and returns its result. After `limit` errors **in a row** it is open: for `pause` seconds each call raises `Open` at once without calling the function. After that exactly **one** attempt is allowed through: if it succeeds, everything is normal again; if it fails, the pause begins anew. Exceptions of the function go on to the caller. `state` gives `\"closed\"`, `\"open\"` or `\"half-open\"` (pause over, attempt still due). Define the exception `Open` yourself.", `class Open(Exception):
    pass
class Breaker:
    state = "closed"
    def __init__(self, limit, pause, clock):
        self.limit = limit
    def call(self, function):
        return function()`, `now, calls = [0], []
b = Breaker(3, 10, lambda: now[0])
def ok(): calls.append("ok"); return 5
def bad(): calls.append("bad"); raise OSError
def tries(f):
    try:
        return b.call(f)
    except OSError:
        return "error"
    except Open:
        return "open"
assert [tries(f) for f in (bad, bad, ok, bad, bad)] == ["error", "error", 5, "error", "error"] and b.state == "closed", "only errors in a row count"
assert tries(bad) == "error" and b.state == "open"
n = len(calls)
now[0] = 9.9
assert tries(ok) == "open" and len(calls) == n, "an open breaker does not call"
now[0] = 10
assert b.state == "half-open"
assert tries(bad) == "error" and b.state == "open", "one failure is enough now"
now[0] = 19
assert tries(ok) == "open"
now[0] = 20
def nested():
    assert tries(ok) == "open", "only one attempt at a time"
    return "fine"
assert b.call(nested) == "fine" and b.state == "closed"
assert [tries(bad), tries(bad)] == ["error", "error"] and b.state == "closed", "the count begins anew"`, `class Open(Exception):
    pass

class Breaker:
    def __init__(self, limit, pause, clock):
        self.limit, self.pause, self.clock = limit, pause, clock
        self.errors, self.since, self.trying = 0, None, False

    @property
    def state(self):
        if self.since is None:
            return "closed"
        return "half-open" if self.clock() - self.since >= self.pause else "open"

    def call(self, function):
        state = self.state
        if state == "open" or self.trying:
            raise Open
        self.trying = state == "half-open"
        try:
            result = function()
        except Exception:
            self.errors += 1
            if self.errors >= self.limit:
                self.since = self.clock()
            raise
        else:
            self.errors, self.since = 0, None
            return result
        finally:
            self.trying = False`],
],
/* == end scaling-python-services == */
/* == hld-async-pipelines == */
'hld-async-pipelines': [
  ["m", "What should the API answer when somebody starts a job of ten minutes?", ["200 after ten minutes","202 at once, with a number for the status","504, so that the user tries again","204 without anything"], 1, "Load balancers cut long requests, and users press the button again."],
  ["m", "How does a 2 GB file get into the system without occupying a web worker?", ["With a signed address the browser uploads directly into the object storage","As JSON in the body","Through a larger timeout","By e-mail"], 0, "Python only sees two small requests."],
  ["m", "What must you not trust when checking an uploaded file?", ["The result of `ffprobe`","The size reported by the storage","The file name and the `Content-Type`","The checksum calculated by the storage"], 2, "Both come from the client."],
  ["m", "Where does the truth about a job stand?", ["In the queue","In a table","In the browser","In the log"], 1, "The queue only carries the number and can be filled again from the table."],
  ["m", "`UPDATE job SET status='speech' WHERE id=17 AND status='audio'` changes 0 rows. What does this mean?", ["The table is locked","The job is finished without an error","The statement is wrong","Somebody else was quicker, so this worker stops"], 3, "The condition replaces a lock."],
  ["m", "Why are the steps audio, speech and translation separated?", ["They need different hardware, and a failure repeats only one step","Queues allow only short names","So that the user pays three times","Python can only do one thing per file"], 0, "In a single task the expensive graphics card would wait for the translation service."],
  ["m", "What does “at least once” mean for a worker?", ["Each message arrives exactly once","Messages may get lost","A message may arrive several times, so the work must be idempotent","The worker must be started at least once"], 2, "“Exactly once” does not exist between queue and worker."],
  ["m", "What makes a step idempotent?", ["A shorter timeout","A result under a fixed name and a check whether it already exists","A random file name","More memory"], 1, "The second run then overwrites the same or stops at once."],
  ["m", "Which error is worth trying again?", ["An unknown language code","A video without sound","A missing right","A 503 from the translation service"], 3, "It is temporary. The others would fail in the same way ten times."],
  ["m", "When is the number of attempts increased?", ["Before the work, and saved at once","After the work","Only in case of success","Once a day"], 0, "After a crash nobody counts any more."],
  ["m", "What is a dead letter queue for?", ["For deleted users","For messages with low priority","For messages that have failed for good, so that somebody looks at them","For e-mails that were not delivered"], 2, "With an alarm if it is not empty."],
  ["m", "What does a heartbeat achieve in long jobs?", ["The job runs faster","A dead worker is noticed after seconds, although jobs may take an hour","The queue becomes shorter","The user sees the sound"], 1, "The claim is extended as long as the worker is alive."],
  ["m", "What does the sweeper do?", ["It deletes old videos","It starts new workers","It checks the spelling","It looks for jobs that have been silent for too long and puts them back"], 3, "It also finds jobs whose message was lost."],
  ["m", "What should a worker do on `SIGTERM`?", ["Take nothing new, finish or give the job back","Ignore it","Delete the job","Restart the queue"], 0, "After a grace period it is stopped hard."],
  ["m", "5,000 jobs of one user stand in front of one job of another. What helps?", ["A longer queue","A faster network","A limit of running jobs per user, or taking turns","More steps per job"], 2, "One queue is fair to messages, not to people."],
  ["m", "What is the danger of strict priorities?", ["They are not possible with tables","Unimportant jobs may never be done","Urgent ones run twice","The status can no longer be shown"], 1, "So count the waiting time as well."],
  ["m", "Which Celery settings suit long tasks?", ["`acks_late=False`, a high prefetch","`ignore_result=True` alone","No timeouts at all","`acks_late=True` and `worker_prefetch_multiplier=1`"], 3, "Confirm after the work, and do not hoard messages."],
  ["m", "The API saves a job and dies before sending the message. What helps in a simple way?", ["A sweeper that sends forgotten jobs again","A second API","A longer transaction","A larger queue"], 0, "Or an outbox in the same transaction."],
  ["m", "“Ready by the next morning” instead of “within an hour”. What changes?", ["The programming language","The number of steps","Far fewer workers are needed","The size of the videos"], 2, "The deadline decides on the hardware and thus the costs."],
  ["m", "When is a workflow engine such as Temporal worth it?", ["For every background job","For many steps, waiting for days, or people in between","When there is only one worker","If the queue is empty"], 1, "For three steps, a table and Celery are enough."],
  ["o", `jobs = {17: "audio"}
def move(id, old, new):
    if jobs[id] != old:
        return 0
    jobs[id] = new
    return 1
print(move(17, "audio", "speech"), move(17, "audio", "speech"), jobs[17])`, ["1 1 speech","1 0 speech","0 0 audio","1 0 audio"], 1, "The second worker sees that the state has already moved on."],
  ["o", `files, runs = {}, 0
def step(job):
    global runs
    key = f"{job}/speech.json"
    if key in files:
        return "there"
    runs += 1
    files[key] = "text"
    return "made"
print([step(j) for j in (1, 1, 2, 1)], runs, len(files))`, ["['made', 'made', 'made', 'made'] 4 2","['made', 'there', 'made', 'made'] 3 3","['made', 'there', 'made', 'there'] 2 2","['made', 'there', 'there', 'there'] 1 1"], 2, "The fixed name makes repeated messages harmless."],
  ["o", `print([10 * 6 ** n for n in range(3)])`, ["[10, 60, 360]","[10, 60, 120]","[60, 360, 2160]","[10, 16, 22]"], 0, "10 seconds, 1 minute, 6 minutes: growing pauses."],
  ["o", `before, minutes, workers = 12, 3, 2
print(before * minutes / workers)`, ["72.0","8.0","36.0","18.0"], 3, "12 videos before yours, 3 minutes each, two workers: 18 minutes."],
  ["o", `attempts = saved = 0
def work():
    raise SystemExit
for _ in range(5):
    try:
        attempts += 1
        work()
        saved += 1
    except SystemExit:
        pass
print(attempts, saved)`, ["5 5","5 0","1 0","0 5"], 1, "Whoever counts after the work never counts a crash."],
  ["o", `from collections import Counter
jobs = [("prof", i) for i in range(5)] + [("ann", 9)]
running, order = Counter(), []
while jobs:
    job = min(jobs, key=lambda j: (running[j[0]], j[1]))
    jobs.remove(job)
    running[job[0]] += 1
    order.append(job[0])
print(order)`, ["['prof', 'prof', 'prof', 'prof', 'prof', 'ann']","['ann', 'prof', 'prof', 'prof', 'prof', 'prof']","['prof', 'ann', 'prof', 'prof', 'prof', 'prof']","['prof', 'prof', 'ann', 'prof', 'prof', 'prof']"], 2, "After the first job of prof, ann has fewer running and is next."],
  ["o", `now = 500
jobs = {1: ("speech", 495), 2: ("speech", 300), 3: ("done", 100), 4: ("audio", 405)}
print([id for id, (status, beat) in jobs.items() if status != "done" and now - beat > 90])`, ["[2, 4]","[2]","[2, 3, 4]","[1, 2, 4]"], 0, "Job 1 is alive, job 3 is finished."],
  ["o", `parts, left = {}, 3
def finished(n):
    global left
    if n in parts:
        return "again"
    parts[n] = f"text {n}"
    left -= 1
    return "join" if left == 0 else "wait"
print([finished(n) for n in (2, 0, 0, 1)])`, ["['wait', 'wait', 'join', 'wait']","['wait', 'wait', 'wait', 'join']","['wait', 'wait', 'again', 'wait']","['wait', 'wait', 'again', 'join']"], 3, "Only different parts count, and the last one starts the joining exactly once."],
  ["o", `class Retry(Exception): pass
class Reject(Exception): pass
def handle(errors, limit=3):
    for n, e in enumerate(errors, 1):
        if e is None: return f"done after {n}"
        if isinstance(e, Reject): return f"rejected after {n}"
        if n == limit: return "dead letter"
print(handle([Retry(), None]), "|", handle([Reject()]), "|", handle([Retry()] * 9))`, ["done after 1 | rejected after 1 | dead letter","done after 2 | rejected after 1 | dead letter","done after 2 | dead letter | dead letter","done after 2 | rejected after 1 | done after 9"], 1, "Temporary errors get three attempts, permanent ones only one."],
  ["o", `import heapq
q = []
for due, job in [(70, "B"), (0, "A"), (10, "C"), (0, "D")]:
    heapq.heappush(q, (due, job))
print([heapq.heappop(q)[1] for _ in range(4)])`, ["['B', 'A', 'C', 'D']","['B', 'C', 'A', 'D']","['A', 'D', 'C', 'B']","['D', 'A', 'C', 'B']"], 2, "Ordered by the due time. This is how delayed repetitions work."],
  ["o", `ALLOWED = {"uploaded": {"audio", "failed"}, "audio": {"speech", "failed"}, "speech": {"done", "failed"}, "done": set(), "failed": {"uploaded"}}
path = ["uploaded", "audio", "speech", "done", "audio"]
print([b in ALLOWED[a] for a, b in zip(path, path[1:])])`, ["[True, True, True, False]","[True, True, True, True]","[True, True, False, False]","[False, True, True, False]"], 0, "A finished job must not be set back by a late worker."],
  ["o", `videos, minutes, hours = 1400, 3, 4
print(videos * minutes / 60 / hours, videos * minutes / 60 / 14)`, ["70.0 5.0","4.375 20.0","17.5 70.0","17.5 5.0"], 3, "In four hours 17.5 cards, spread over 14 hours only five."],
  ["t", "Design a service that processes uploaded videos for several minutes.", "The browser gets a signed address and uploads directly to object storage. The API writes a job into a table and puts its number into a queue, then answers 202. Workers carry out steps, each with its own queue and hardware, and put each result under a fixed name. Transitions are checked in the UPDATE. Temporary errors are repeated with pauses, permanent ones rejected, the rest lands in a dead letter queue. Heartbeats and a sweeper find stuck jobs. The user sees step and expected time, and gets a message at the end."],
  ["t", "Why must workers be idempotent, and how do you achieve it?", "Queues deliver at least once: if a worker dies after the work but before the confirmation, or takes longer than the visibility timeout, somebody else gets the same message. So each step has to bear a repetition. I store results under a name derived from the job, check at the beginning whether they exist, and change the status only with a condition on the old state. For effects outside, such as invoices or mails, I send an id that the recipient uses to recognise doubles."],
  ["t", "How do you treat errors in a job queue?", "I distinguish temporary and permanent ones. Network errors and 503 are repeated, about three times, with growing pauses and a random part so that not all come back together. A broken file or a missing right is rejected at once with a sentence the user understands. The attempts are counted and saved before the work, so that a job that crashes the worker is caught too. What fails for good goes into a dead letter queue with an alarm, from which it can be put in again after a repair."],
  ["t", "How do you notice that a worker has died in the middle of a job?", "The worker sends a heartbeat, for example every 30 seconds, into the table or by extending the visibility of the message. If it is missing for longer than 90 seconds, the job is given to another worker. In addition a sweeper runs every minute and looks for jobs in progress without a heartbeat. So a long limit is not needed for long jobs. On planned stops the worker reacts to SIGTERM, takes nothing new, and finishes or gives back its job. Thanks to steps only little has to be repeated."],
  ["t", "Why do you keep the state in a table and not only in the queue?", "A queue cannot be searched, so neither the user nor support could ask for a job. Messages can be lost, be doubled or expire, and then the information would be gone. In the table I see each step, attempts, errors and times, can sort by user and priority, and can put unfinished jobs in again at any time. The queue then only has the task of waking a worker. If a table and SKIP LOCKED are enough for the rate, I can even do without the separate queue."],
  ["t", "How do you make sure that one customer does not block all others?", "I limit the number of running jobs per customer and leave the others waiting in the table. A distributor always chooses the next job from the customer who has the fewest running, and puts only a small supply into the queue, since the order there can no longer be changed. Mass imports get a queue of their own with lower priority. So that they do not starve, waiting time counts as well, or a part of the workers is reserved for them. The user is told how long it will probably take."],
  ["t", "How do you work out the number of workers?", "I need the arrivals per hour with their peak, the duration per job, and above all the deadline. Arrivals times duration gives the hours of work. If results are needed at once, the workers must cover the peak, with a reserve of about ten to thirty per cent. If they may take until the morning, the average over the whole period is enough. I simulate it with a typical day, look at the slowest five per cent, and compare the costs. Then I scale by the age of the oldest message."],
  ["t", "What is the dual write problem, and how do you solve it here?", "The job is saved in the database and a message is sent to the queue. These are two systems without a common transaction. If the process dies in between, there is a job without a message, or, the other way round, a message for a job that is not visible yet. I commit first and then send. Either an outbox table in the same transaction makes sure that the message is sent later, or a sweeper finds jobs that have not been started after a minute. Both can cause doubles, so the steps are idempotent."],
  ["t", "How do you tell the user about the progress of a long job?", "The API answers with 202 and the address of the status. The simplest way is that the client asks every few seconds, with growing distance. For a live display I use server-sent events, for other systems a signed webhook that is repeated until it is accepted. I show the step, the progress within it and an estimate from the jobs waiting before it, the duration and the number of workers. Errors get an understandable sentence and, if useful, a button to try again. At the end there is an e-mail."],
  ["t", "Celery, a workflow engine or a table of your own: how do you decide?", "A table with SKIP LOCKED is enough for some hundred jobs per second and brings no further system. Celery or Dramatiq I take if there are several kinds of workers, higher rates or planned repetitions; for long tasks I set acks_late and a prefetch of one. A workflow engine such as Temporal is worth it for processes with many steps, compensation, waiting for days or for people. For nightly data jobs Airflow or Dagster is common. Each step up costs operation and knowledge, so I name the reason."],
  ["c", "The state machine of a job", "Write the class `Jobs(conn)` for a `sqlite3` connection opened with `isolation_level=None`, with the table `job(id, status, attempts, beat)`. `STEPS = [\"audio\", \"speech\", \"translate\"]` are the working states; before them comes `\"queued\"`, after them `\"done\"`; `\"failed\"` is possible from everywhere except `\"done\"`. `claim(id, now)`: from `\"queued\"` to the first step, `attempts + 1`, `beat = now`; returns `True` only if **this** call made the change. `advance(id, old, now)`: from the step `old` to the next state, returns the new state, or `None` if the job was not in `old`. `fail(id)` returns `True` or `False`. `stuck(now, limit)`: sorted numbers of the jobs in a working state whose `beat` is older than `limit` seconds. Each transition is **one** `UPDATE` with a condition.", `STEPS = ["audio", "speech", "translate"]
class Jobs:
    def __init__(self, conn):
        self.conn = conn
    def claim(self, id, now):
        status = self.conn.execute("SELECT status FROM job WHERE id = ?", (id,)).fetchone()[0]
        self.conn.execute("UPDATE job SET status = 'audio', attempts = attempts + 1, beat = ? WHERE id = ?", (now, id))
        return True
    def advance(self, id, old, now):
        return None
    def fail(self, id):
        return True
    def stuck(self, now, limit):
        return []`, `import sqlite3
c = sqlite3.connect(":memory:", isolation_level=None)
c.execute("CREATE TABLE job (id INTEGER PRIMARY KEY, status TEXT DEFAULT 'queued', attempts INTEGER DEFAULT 0, beat INTEGER)")
c.executemany("INSERT INTO job (id) VALUES (?)", [(i,) for i in range(1, 5)])
j = Jobs(c)
row = lambda i: c.execute("SELECT status, attempts, beat FROM job WHERE id = ?", (i,)).fetchone()
sent = []
c.set_trace_callback(sent.append)
assert j.claim(1, 10) is True
assert len(sent) == 1 and sent[0].startswith("UPDATE"), "one UPDATE with a condition, no SELECT before it"
c.set_trace_callback(None)
assert j.claim(1, 11) is False and row(1) == ("audio", 1, 10), "a second worker must not change anything"
assert j.advance(1, "audio", 20) == "speech" and j.advance(1, "audio", 21) is None and row(1) == ("speech", 1, 20)
assert j.advance(1, "speech", 30) == "translate" and j.advance(1, "translate", 40) == "done"
assert j.advance(1, "done", 41) is None and row(1)[0] == "done"
assert j.fail(1) is False and row(1)[0] == "done", "a finished job stays finished"
j.claim(2, 100); j.claim(3, 150)
assert j.stuck(200, 60) == [2] and j.stuck(300, 60) == [2, 3] and j.stuck(160, 60) == []
assert j.fail(3) is True and row(3)[0] == "failed" and j.stuck(300, 60) == [2]
assert j.fail(99) is False and j.claim(99, 1) is False`, `STEPS = ["audio", "speech", "translate"]

class Jobs:
    def __init__(self, conn):
        self.conn = conn

    def _update(self, sql, *values):
        return self.conn.execute(sql, values).rowcount == 1

    def claim(self, id, now):
        return self._update("UPDATE job SET status = ?, attempts = attempts + 1, beat = ? WHERE id = ? AND status = 'queued'", STEPS[0], now, id)

    def advance(self, id, old, now):
        if old not in STEPS:
            return None
        new = (STEPS + ["done"])[STEPS.index(old) + 1]
        return new if self._update("UPDATE job SET status = ?, beat = ? WHERE id = ? AND status = ?", new, now, id, old) else None

    def fail(self, id):
        return self._update("UPDATE job SET status = 'failed' WHERE id = ? AND status NOT IN ('done', 'failed')", id)

    def stuck(self, now, limit):
        marks = ", ".join("?" * len(STEPS))
        sql = f"SELECT id FROM job WHERE status IN ({marks}) AND beat < ? ORDER BY id"
        return [id for (id,) in self.conn.execute(sql, (*STEPS, now - limit))]`],
  ["c", "A fair distributor", "Write the class `Fair(limit)`. `add(owner, job, urgent=False)` puts a job in. `next()` returns the next `(owner, job)` or `None`, and counts it as running; `finish(owner)` ends one of this owner's. Rules: nobody has more than `limit` running. Among the owners who may start, **urgent** jobs come first; then the owner with the **fewest running** ones; if equal, the job that was added earlier. For one owner, urgent ones come before normal ones, otherwise in the order of adding. So that nothing starves: every **fifth** successful `next()` (5th, 10th, …) takes, regardless of urgency and number, the oldest waiting job whose owner may start.", `class Fair:
    def __init__(self, limit):
        self.jobs = []
    def add(self, owner, job, urgent=False):
        self.jobs.append((owner, job))
    def next(self):
        return self.jobs.pop(0) if self.jobs else None
    def finish(self, owner):
        pass`, `f = Fair(2)
for i in range(5): f.add("prof", i)
f.add("ann", "a")
f.add("bob", "b")
assert [f.next() for _ in range(4)] == [("prof", 0), ("ann", "a"), ("bob", "b"), ("prof", 1)]
assert f.next() is None, "prof may only have 2 running"
f.finish("prof")
assert f.next() == ("prof", 2)
g = Fair(9)
g.add("x", 1); g.add("x", 2); g.add("y", 3); g.add("x", 4, urgent=True); g.add("z", 5, urgent=True)
assert [g.next() for _ in range(5)] == [("x", 4), ("z", 5), ("y", 3), ("x", 1), ("x", 2)]
h = Fair(99)
h.add("old", "waits")
for i in range(8): h.add("vip", i, urgent=True)
got = [h.next() for _ in range(9)]
assert got[4] == ("old", "waits"), got
assert [j for o, j in got if o == "vip"] == list(range(8))
assert h.next() is None and Fair(1).next() is None`, `from collections import Counter

class Fair:
    def __init__(self, limit):
        self.limit, self.jobs, self.running, self.given, self.number = limit, [], Counter(), 0, 0

    def add(self, owner, job, urgent=False):
        self.number += 1
        self.jobs.append((self.number, owner, job, urgent))

    def next(self):
        allowed = [j for j in self.jobs if self.running[j[1]] < self.limit]
        if not allowed:
            return None
        self.given += 1
        if self.given % 5 == 0:
            best = min(allowed)                      # the oldest, so that nothing starves
        else:
            best = min(allowed, key=lambda j: (not j[3], self.running[j[1]], j[0]))
        self.jobs.remove(best)
        self.running[best[1]] += 1
        return best[1], best[2]

    def finish(self, owner):
        self.running[owner] -= 1`],
  ["c", "Split and join", "A long video is recognised in pieces. Write `async def recognise(pieces, work, limit)`: `await work(i, piece)` gives the text of a piece. At most `limit` calls run at the same time. A call that raises `ConnectionError` is repeated, in total at most 3 attempts per piece. Any **other** exception, or the third `ConnectionError`, ends everything: calls still running are cancelled, and the exception goes to the caller itself (not as an `ExceptionGroup`). The result is the text of all pieces in the right order, joined with a blank.", `import asyncio
async def recognise(pieces, work, limit):
    return " ".join(await asyncio.gather(*(work(i, p) for i, p in enumerate(pieces))))`, `import asyncio
async def main():
    state = {"now": 0, "top": 0, "calls": [], "cancelled": 0}
    trouble = {}
    async def work(i, piece):
        state["calls"].append(i)
        state["now"] += 1
        state["top"] = max(state["top"], state["now"])
        try:
            await asyncio.sleep(0.3 if i == 0 else 0.001)
            if trouble.get(i):
                raise trouble[i].pop(0)
            return piece.upper()
        except asyncio.CancelledError:
            state["cancelled"] += 1
            raise
        finally:
            state["now"] -= 1
    assert await recognise(["a", "b", "c", "d", "e"], work, 2) == "A B C D E"
    assert state["top"] == 2, state["top"]
    trouble[2] = [ConnectionError(), ConnectionError()]
    state["calls"].clear()
    assert await recognise(["a", "b", "c"], work, 5) == "A B C" and state["calls"].count(2) == 3 and state["calls"].count(1) == 1
    for bad, calls in (([ConnectionError()] * 3, 3), ([ValueError("no sound")], 1)):
        trouble[1] = list(bad)
        state["calls"].clear(); state["cancelled"] = 0
        try:
            await recognise(["a", "b"], work, 5)
        except (ConnectionError, ValueError) as e:
            assert type(e) is type(bad[0])
        else:
            raise AssertionError("an exception was expected")
        assert state["calls"].count(1) == calls, state["calls"]
        assert state["cancelled"] == 1 and state["now"] == 0, "running calls have to be cancelled"
    assert await recognise([], work, 3) == ""
await main()`, `import asyncio

async def recognise(pieces, work, limit):
    places = asyncio.Semaphore(limit)

    async def one(i, piece):
        for attempt in range(1, 4):
            async with places:
                try:
                    return await work(i, piece)
                except ConnectionError:
                    if attempt == 3:
                        raise

    try:
        async with asyncio.TaskGroup() as group:     # cancels the others after an error
            tasks = [group.create_task(one(i, p)) for i, p in enumerate(pieces)]
    except* Exception as errors:
        first = errors
        while isinstance(first, BaseExceptionGroup):
            first = first.exceptions[0]
    else:
        return " ".join(t.result() for t in tasks)
    raise first`],
],
/* == end hld-async-pipelines == */
/* == hld-realtime-python == */
'hld-realtime-python': [
  ["m", "40,000 browsers ask every second whether there is something new. What is the main problem?", ["Nearly all answers say “no”, and yet they cost the full load","Browsers may not send requests so often","HTTP cannot transport news","The answers arrive in the wrong order"], 0, "With an open connection the server speaks only when it has something to say."],
  ["m", "Many watch and hardly anybody sends. Which technique is the simplest that is live?", ["Websocket","A cron job","Server-sent events, plus a normal `POST` for sending","E-mail"], 2, "SSE goes in one direction and reconnects by itself."],
  ["m", "What does a browser do by itself with server-sent events after a break?", ["It loads the page again","It connects again and sends `Last-Event-ID`","It changes to a websocket","Nothing"], 1, "With a websocket you have to build exactly this yourself."],
  ["m", "When is a websocket the right choice?", ["For a page that changes once a day","For file uploads","Whenever something should look modern","When both sides send often, such as in a game or a common document"], 3, "For one direction SSE is enough."],
  ["m", "What decides how many gateway processes are needed for an auction?", ["Messages per second × receivers","The number of auctions in the database","The number of ports, at most 65,535","The size of the pictures"], 0, "Holding a line is cheap, sending to 40,000 is not."],
  ["m", "What is wasteful in `for c in room: await c.send(json.dumps(event))`?", ["The loop itself","The variable name","The same text is built again for each receiver","That JSON is used"], 2, "Build it once before the loop. The `await` in the loop is the second problem."],
  ["m", "How does a bid from web server 2 reach the readers on eight gateways?", ["Web server 2 opens 40,000 connections","Through a broker to which each gateway has subscribed","The gateways read the log","Through the browser of the bidder"], 1, "Fan-out in two stages."],
  ["m", "What happens to a Redis Pub/Sub message when a subscriber is offline at that moment?", ["It is delivered later","It is stored for a day","The sender gets an error","It is lost for that subscriber"], 3, "So a way to catch up by number is needed."],
  ["m", "In which order does a client start without a gap?", ["Subscribe, load the state, discard events with old numbers","Load the state, then subscribe","Subscribe and never load the state","Load the state twice"], 0, "Otherwise an event between loading and subscribing is lost."],
  ["m", "A browser has 117 and receives 119. What does it do?", ["It ignores 119","It waits for 118 without a limit","It asks the server for everything after 117","It closes the page"], 2, "The gap in the numbers shows that something is missing."],
  ["m", "Why should the loop over all connections never wait for a single one?", ["Because `await` is slow","One slow phone would hold up all the others","Because the order would change","Because Python has a GIL"], 1, "Put into small queues, and send with a task per connection."],
  ["m", "What is conflation?", ["Compressing the messages","Joining two rooms","Encrypting the connection","Of several waiting states, only the newest is sent"], 3, "Right for prices, positions, progress. Not for a chat."],
  ["m", "The queue of a connection in a chat is full, and nothing may be missing. What do you do?", ["Close the connection; the client comes back and catches up","Make the queue unlimited","Drop the oldest messages silently","Stop the whole room"], 0, "An unlimited queue costs the memory of the whole process."],
  ["m", "When is a bid published to the broker?", ["Before it is checked","At the same time as the `INSERT`","After the commit","Once an hour"], 2, "Otherwise all could see a bid that does not exist."],
  ["m", "Who decides which of two equal bids at the same moment counts?", ["The broker","The database, with a condition in the `UPDATE`","The faster browser","The gateway with more lines"], 1, "One changes a row, the other changes none."],
  ["m", "Why does a counter with +1 and −1 show people who are not there?", ["Integers overflow","Redis rounds","Tabs are counted twice, nothing else","After a crash of a gateway nobody counts down"], 3, "Presence must expire on its own."],
  ["m", "Why does the server send a ping every 25 seconds?", ["To find dead lines, and so that nobody in between closes a silent one","To measure the time of day","Because websockets would otherwise be slower","To wake the user"], 0, "Many load balancers close after 60 seconds without data."],
  ["m", "A gateway is restarted, and 5,000 browsers come back at once. What helps?", ["A shorter ping","More rights in the database","A random waiting time in the browser","A larger JSON"], 2, "Spread over 30 seconds that is about 170 per second."],
  ["m", "Why does a websocket need a check of the `Origin` header?", ["For the statistics","It is not protected by CORS, so foreign pages could use the user's cookie","Because the browser demands an answer","To choose the language"], 1, "The check at the handshake is the server's job."],
  ["m", "50 bids per second arrive at the end. What do the screens get?", ["All 50, each at once","None until the end","A picture of the page","The newest state, about four times a second"], 3, "The eye notices nothing, and the sends drop to less than a tenth."],
  ["o", `bids, receivers = 5, 40_000
print(bids * receivers, bids * receivers // 40_000)`, ["40005 1","200000 5","200000 40000","8000 5"], 1, "If a process manages 40,000 sends per second, five are needed."],
  ["o", `from collections import deque
q = deque(maxlen=3)
for price in [100, 110, 120, 130, 140]:
    q.append(price)
print(list(q), q[-1])`, ["[100, 110, 120] 120","[140] 140","[120, 130, 140] 140","[100, 110, 120, 130, 140] 140"], 2, "With `maxlen` the oldest goes when a new one comes."],
  ["o", `last, missing = 115, []
for seq in [116, 117, 120, 119, 121]:
    if seq <= last:
        continue
    missing += range(last + 1, seq)
    last = seq
print(last, missing)`, ["121 [118, 119]","121 [118]","120 [118, 119, 121]","121 []"], 0, "After the jump to 120 both are asked for. The late 119 is then ignored."],
  ["o", `state = {"bid": 0, "seq": 0}
def place(amount):
    if amount <= state["bid"]:
        return None
    state.update(bid=amount, seq=state["seq"] + 1)
    return state["seq"]
print([place(b) for b in (100, 150, 150, 120, 200)])`, ["[1, 2, 3, 4, 5]","[1, 2, 2, 2, 3]","[1, 2, None, 3, 4]","[1, 2, None, None, 3]"], 3, "Only accepted bids get a number, so there are no gaps."],
  ["o", `import asyncio
async def main():
    q = asyncio.Queue(maxsize=2)
    out = []
    for i in range(4):
        try:
            q.put_nowait(i)
            out.append("in")
        except asyncio.QueueFull:
            out.append("full")
    print(out, q.qsize())
await main()`, ["['in', 'in', 'in', 'in'] 4","['in', 'in', 'full', 'full'] 2","['in', 'in', 'full', 'in'] 3","['full', 'full', 'full', 'full'] 0"], 1, "`put_nowait` never waits, so you have to decide what “full” means."],
  ["o", `seen = {"ann": 100, "ben": 30, "cat": 75}
now = 120
print(sorted(p for p, t in seen.items() if now - t <= 60))`, ["['ann']","['ann', 'ben', 'cat']","['ann', 'cat']","['ben']"], 2, "Ben has not reported for 90 seconds."],
  ["o", `lines = [("ann", "tab1"), ("ann", "tab2"), ("ben", "phone")]
count = 0
for who, where in lines:
    count += 1
print(count, len({who for who, _ in lines}))`, ["3 2","3 3","2 2","2 3"], 0, "Presence counts people, not connections."],
  ["o", `print([min(30, 2 ** n) for n in range(7)])`, ["[0, 2, 4, 6, 8, 10, 12]","[1, 2, 4, 8, 16, 32, 64]","[30, 30, 30, 30, 30, 30, 30]","[1, 2, 4, 8, 16, 30, 30]"], 3, "The upper limit of the random waiting time doubles up to 30 seconds."],
  ["o", `rooms = {"17": {"g1", "g2"}, "18": {"g2"}}
def publish(room):
    return sorted(rooms.get(room, ()))
print(publish("17"), publish("18"), publish("99"))`, ["['g1', 'g2'] ['g2'] ['g1', 'g2']","['g1', 'g2'] ['g2'] []","['g1'] ['g2'] []","['g1', 'g2', 'g2'] [] []"], 1, "A message only goes to gateways with readers of this room."],
  ["o", `events = [(0.00, 100), (0.05, 110), (0.20, 130), (0.30, 140), (0.60, 150)]
latest = {}
for t, bid in events:
    latest[int(t / 0.25)] = bid
print(list(latest.values()))`, ["[100, 110, 130, 140, 150]","[100, 140, 150]","[130, 140, 150]","[150]"], 2, "Per quarter of a second only the newest bid is left."],
  ["o", `def sse(seq, text):
    return f"id: {seq}\\ndata: {text}\\n\\n"
print(repr(sse(118, "4200")))`, ["'id: 118\\ndata: 4200\\n\\n'","'id: 118 data: 4200'","'data: 118\\nid: 4200\\n'","'{\"id\": 118, \"data\": 4200}'"], 0, "The empty line ends an event. The number comes back as `Last-Event-ID`."],
  ["o", `import asyncio
async def main():
    async def send(ms):
        await asyncio.sleep(ms / 1000)
        return ms
    done, waiting = await asyncio.wait([asyncio.create_task(send(ms)) for ms in (1, 2, 900)], timeout=0.3)
    print(len(done), len(waiting))
    for t in waiting:
        t.cancel()
await main()`, ["3 0","0 3","1 2","2 1"], 3, "The slow receiver does not hold up the two others."],
  ["t", "Design live updates for an auction with 40,000 watchers.", "Watching goes through server-sent events, bidding through a normal POST. The database decides with a conditional UPDATE and gives each accepted bid a number per auction. After the commit the message goes to a broker, to which each gateway with watchers has subscribed. The gateways are asyncio processes; they build the text once and put it into small queues, one per connection. A client names its last number when connecting and gets what is missing. Under heavy load only the newest state is sent every 250 milliseconds. Presence expires, pings find dead lines."],
  ["t", "Polling, server-sent events or websocket: how do you decide?", "I ask how late a message may be and in which direction it flows. If ten seconds are fine, polling is the simplest: it can be cached and needs no state. If only the server speaks and it should be live, I take server-sent events, because the browser reconnects by itself and sends the last number, and it is ordinary HTTP. If both sides send often, as in games, chats or common editing, I take a websocket and then have to build heartbeat, reconnecting and catching up myself. In all cases I check what the proxies in between allow."],
  ["t", "How do you guarantee that a client misses nothing although the channel may lose messages?", "Every event gets an increasing number per room, assigned by the database together with the change. The client remembers the last one. When connecting it first subscribes, then loads the state or everything after its number, and discards what is not newer. If it later sees a jump in the numbers, it asks for the missing part. A regular small message with the current number uncovers a gap even in quiet times. Thus the live channel is only a quick hint, and the truth can be fetched at any time."],
  ["t", "What do you do about slow receivers?", "The loop that distributes must never wait for one receiver. So each connection has its own queue with a limit and its own task that sends. If the queue is full, it depends on the content: for prices or positions I drop older entries because only the newest counts; for a chat I close the connection, and the client catches up by number when it comes back. An unlimited queue is not allowed, since a few hanging phones would then fill the memory. I measure how often queues are full and how many lines are closed."],
  ["t", "How do you find out who is online, and why is that harder than it looks?", "People disappear without a goodbye: a gateway crashes, a phone loses its network. A counter with plus and minus therefore drifts away from the truth and never heals. So I store for each person the time of the last sign of life, for example in a sorted set in Redis, renew it every 20 seconds and count only those of the last 60 seconds. Several tabs are one person. For large rooms each gateway reports only its total with an expiry, and the number is sent rounded every few seconds instead of an event per person."],
  ["t", "What happens when you release a new version of the gateways, and how do you soften it?", "All connections of the restarted process break, and the browsers come back at the same time with handshake, login and loading, which can overwhelm the remaining ones. So the client waits a random time with a growing upper limit. The gateway takes no new lines on SIGTERM and closes the old ones spread over some minutes. Reconnecting is cheap, with a ticket and only the missing events. And I keep the gateways free of business logic, so that they rarely need a release, while the web service behind them can change daily."],
  ["t", "Why is a broker needed, and which one do you choose?", "The process that receives a change does not know on which gateway the readers are. A broker separates the two: publish into a channel per room, and each gateway with readers there has subscribed once. Redis Pub/Sub is simple and quick but forgets immediately; this is enough if clients catch up by number from the database. Redis Streams, NATS JetStream or Kafka keep messages for a while, which helps with catching up and other consumers, but costs more operation. The last stretch to the browser can always break, so numbers are needed in any case."],
  ["t", "How do you secure a websocket endpoint?", "With a short-lived ticket that a logged-in request fetches and that is valid once, since the browser cannot set an Authorization header and long-lived tokens in an address end up in logs. I check the Origin header at the handshake, because CORS does not apply. For each room to which somebody subscribes, the right is checked, as on the page itself. Rights can be withdrawn while the line is open, so there is a message that closes the lines of a user, and a regular new check. In addition limits for lines, size and rate of messages."],
  ["t", "How many servers do you plan for 40,000 connections, and what is the limit?", "With asyncio a connection needs 20 to 50 KB, so 10,000 fit easily into one process with about 500 MB. The real limit is sending: messages per second times receivers. Five bids per second to 40,000 are 200,000 sends, and a Python process manages some ten thousand small ones per second, so I plan about eight processes with a reserve for failures. I raise the limit for open files, build the JSON once, combine messages at the peak, and check the assumption with a load test. The 65,535 ports do not limit the server."],
  ["t", "When would you buy a realtime service instead of building one?", "When the live function is an addition and not the core, when there are up to some tens of thousands of connections, and when nobody in the team wants to operate a tier with state around the clock. Such a service takes over connections, fan-out, presence and distribution over regions. I would build myself if the costs per message become too high, if data must not leave the house, or if special protocols are needed. In both cases the truth, the numbers and the endpoint for catching up stay in my own service, so that a change remains possible."],
  ["c", "A room with slow readers", "Write the class `Room(size)` for asyncio. `join(send)` takes an async function `send(text)` and starts a task that delivers to it; it returns a number for the member. `publish(text)` is a **normal** function: it never waits and gives the text to each member. Each member has an own queue of at most `size` waiting texts; if it is full, the **oldest waiting** one is dropped. If `send` raises an exception, the member is removed. `async def leave(member)` ends the task and removes the member; an unknown number does nothing. `len(room)` is the number of members.", `import asyncio
class Room:
    def __init__(self, size):
        self.members = []
    def join(self, send):
        self.members.append(send)
        return len(self.members) - 1
    async def publish(self, text):
        for send in self.members:
            await send(text)
    async def leave(self, member):
        pass
    def __len__(self):
        return len(self.members)`, `import asyncio, inspect
async def main():
    assert not inspect.iscoroutinefunction(Room.publish), "publish must not wait"
    room, quick, slow, gate = Room(3), [], [], asyncio.Event()
    async def q(t): quick.append(t)
    async def s(t):
        await gate.wait()
        slow.append(t)
    async def broken(t): raise ConnectionError
    a, b, c = room.join(q), room.join(s), room.join(broken)
    assert len({a, b, c}) == 3 and len(room) == 3
    for i in range(8):
        room.publish(i)
        for _ in range(5): await asyncio.sleep(0)
    assert quick == list(range(8)), f"the quick one must get everything: {quick}"
    assert len(room) == 2, "a member with an error is removed"
    gate.set()
    for _ in range(20): await asyncio.sleep(0)
    assert slow == [0, 5, 6, 7], f"0 was being sent, then the 3 newest: {slow}"
    await room.leave(a)
    room.publish("x")
    for _ in range(10): await asyncio.sleep(0)
    assert "x" not in quick and slow[-1] == "x" and len(room) == 1
    await room.leave(999); await room.leave(a); await room.leave(b)
    assert len(room) == 0
    mine = asyncio.current_task()
    assert [t for t in asyncio.all_tasks() if t is not mine and not t.done() and "Room" in repr(t.get_coro())] == [], "tasks are left over"
await main()`, `import asyncio
from collections import deque

class Room:
    def __init__(self, size):
        self.size, self.members, self.number = size, {}, 0

    def join(self, send):
        self.number += 1
        waiting, ready = deque(maxlen=self.size), asyncio.Event()
        task = asyncio.create_task(self._deliver(self.number, send, waiting, ready))
        self.members[self.number] = waiting, ready, task
        return self.number

    async def _deliver(self, member, send, waiting, ready):
        try:
            while True:
                await ready.wait()
                while waiting:
                    await send(waiting.popleft())
                ready.clear()
        except Exception:
            self.members.pop(member, None)

    def publish(self, text):
        for waiting, ready, _ in self.members.values():
            waiting.append(text)                     # maxlen drops the oldest
            ready.set()

    async def leave(self, member):
        if member in self.members:
            _, _, task = self.members.pop(member)
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)

    def __len__(self):
        return len(self.members)`],
  ["c", "The client without gaps", "Write the class `Client(fetch)`. `fetch(after)` returns a list of all events `(seq, text)` with a number greater than `after`. Before `start()`, `live(event)` may already be called (we subscribe first): these events are kept. `start()` loads everything with `fetch(0)` and then takes over the kept ones. Afterwards `live(event)` processes each event: known numbers are ignored, a jump calls `fetch(last number)` **once** and takes over what is missing. `events` contains all of them in order, without doubles or gaps. If `fetch` does not yet return an event that arrived live, the live event must still not be lost, as long as it leaves no gap; otherwise it waits until the gap is closed.", `class Client:
    def __init__(self, fetch):
        self.fetch, self.events = fetch, []
    def start(self):
        self.events = self.fetch(0)
    def live(self, event):
        self.events.append(event)`, `log, calls = [(i, f"bid {i}") for i in range(1, 6)], []
def fetch(after):
    calls.append(after)
    return [e for e in log if e[0] > after]
c = Client(fetch)
c.live((5, "bid 5")); c.live((6, "bid 6"))
assert calls == [], "before start nothing is loaded"
c.start()
assert [e[0] for e in c.events] == [1, 2, 3, 4, 5, 6] and calls == [0], (c.events, calls)
log += [(i, f"bid {i}") for i in range(6, 10)]
c.live((6, "bid 6")); c.live((3, "bid 3")); c.live((7, "bid 7"))
assert [e[0] for e in c.events] == list(range(1, 8)) and calls == [0], "no jump, no fetch"
c.live((9, "bid 9"))
assert [e[0] for e in c.events] == list(range(1, 10)) and calls == [0, 7]
c.live((8, "bid 8"))
assert len(c.events) == 9
c.live((12, "bid 12"))
assert [e[0] for e in c.events][-1] == 9 and calls == [0, 7, 9], "10 and 11 are still missing"
log += [(10, "bid 10"), (11, "bid 11")]
c.live((11, "bid 11"))
assert c.events == [(i, f"bid {i}") for i in range(1, 13)], c.events`, `class Client:
    def __init__(self, fetch):
        self.fetch, self.events = fetch, []
        self.waiting, self.started = {}, False

    @property
    def last(self):
        return self.events[-1][0] if self.events else 0

    def _take(self, events):
        self.waiting.update((e[0], e) for e in events if e[0] > self.last)
        while self.last + 1 in self.waiting:
            self.events.append(self.waiting.pop(self.last + 1))

    def start(self):
        self.started = True
        self._take(self.fetch(0))

    def live(self, event):
        if not self.started:
            self.waiting[event[0]] = event
            return
        if event[0] > self.last + 1:
            self._take([event, *self.fetch(self.last)])
        else:
            self._take([event])`],
  ["c", "Presence that heals itself", "Write the class `Presence(limit)`. Connections belong to a gateway: `beat(gateway, line, person, now)` reports a sign of life of a connection, `close(gateway, line)` is a proper goodbye. `online(now)` returns the sorted names of all persons with at least one connection whose last sign of life is at most `limit` seconds old. `changes(now)` returns `(came, went)`: sorted lists of the persons who have come or gone **since the last call** of `changes`. A person who changes from one tab or gateway to another appears in neither list. Expired connections must be removed from memory: `size()` gives the number of stored connections after the last `online` or `changes`.", `class Presence:
    def __init__(self, limit):
        self.count = {}
    def beat(self, gateway, line, person, now):
        self.count[person] = self.count.get(person, 0) + 1
    def close(self, gateway, line):
        pass
    def online(self, now):
        return sorted(self.count)
    def changes(self, now):
        return [], []
    def size(self):
        return len(self.count)`, `p = Presence(60)
p.beat("g1", 1, "ann", 0); p.beat("g1", 2, "ben", 0); p.beat("g2", 1, "ann", 0)
assert p.online(10) == ["ann", "ben"] and p.changes(10) == (["ann", "ben"], []) and p.changes(11) == ([], [])
p.close("g1", 1)
assert p.online(12) == ["ann", "ben"], "ann still has a tab on g2"
p.close("g2", 1); p.close("g2", 77)
assert p.changes(13) == ([], ["ann"])
p.beat("g3", 5, "ann", 14); p.close("g1", 2); p.beat("g3", 6, "ben", 14)
assert p.changes(15) == (["ann"], []), "ben only changed the gateway"
assert p.online(74) == ["ann", "ben"] and p.online(75) == [] and p.size() == 0
p.beat("g3", 5, "ann", 80)
assert p.changes(81) == ([], ["ben"]), "ann was back before anybody asked"
for i in range(100): p.beat("g4", i, "cat", 100 + i)
p.beat("g3", 5, "ann", 199)
assert p.online(199) == ["ann", "cat"] and p.size() == 62, p.size()`, `class Presence:
    def __init__(self, limit):
        self.limit, self.lines, self.told = limit, {}, set()

    def beat(self, gateway, line, person, now):
        self.lines[gateway, line] = person, now

    def close(self, gateway, line):
        self.lines.pop((gateway, line), None)

    def _people(self, now):
        self.lines = {k: (p, t) for k, (p, t) in self.lines.items() if now - t <= self.limit}
        return {p for p, _ in self.lines.values()}

    def online(self, now):
        return sorted(self._people(now))

    def changes(self, now):
        people = self._people(now)
        came, went = sorted(people - self.told), sorted(self.told - people)
        self.told = people
        return came, went

    def size(self):
        return len(self.lines)`],
],
/* == end hld-realtime-python == */
};
