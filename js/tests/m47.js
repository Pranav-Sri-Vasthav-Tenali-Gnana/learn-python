export default {
/* == celery-reliability == */
'celery-reliability': [
  ["m", "When does Celery confirm a message by default?", ["Before the function runs","After the function has finished","After the result was read","Never"], 0, "So a task is lost if the worker dies during it."],
  ["m", "What does `acks_late=True` give you?", ["Exactly once","At least once","At most once","A faster start"], 1, "And therefore the task must tolerate being repeated."],
  ["m", "Why is there no delivery exactly once?", ["Brokers are badly programmed","JSON has no numbers for it","The worker can die between the effect and the confirmation","Networks are too slow"], 2, "The broker cannot know whether the mail went out."],
  ["m", "What does idempotent mean?", ["The task runs very fast","The task has no arguments","The task never fails","Twice has the same effect as once"], 3, "“Set status to paid” is, “stock minus one” is not."],
  ["m", "Two workers check at the same moment `if order.sent: return` and both send. What is the right repair?", ["A unique key or conditional update, decided by the database","Check twice","`time.sleep(1)` before the check","A lock in the memory of the worker"], 0, "Checking and writing must be one step."],
  ["m", "What is a good idempotency key for the invoice of order 17?", ["The id of the Celery task","`invoice:17`","The current time","A random UUID for each attempt"], 1, "The key names the matter, not the attempt."],
  ["m", "With Redis as broker, what happens when a task runs longer than the visibility timeout?", ["It is killed","The result is thrown away","The message is delivered again while the first one is still running","Nothing"], 2, "Default: one hour. This also holds for long countdowns."],
  ["m", "How does RabbitMQ notice that a worker has died?", ["By a clock of one hour","By asking Celery Beat","Not at all","The connection breaks, and unconfirmed messages are handed out again"], 3, "Redis has no such mechanism, hence the visibility timeout."],
  ["m", "Which list belongs into `autoretry_for`?", ["`(ConnectionError, Timeout)`","`(Exception,)`","`(KeyError, ValueError)`","`(SystemExit,)`"], 0, "Only what can go away by itself."],
  ["m", "What is the jitter in retries good for?", ["It makes the first attempt faster","Many failed tasks do not all come back at the same second","It counts the attempts","It encrypts the message"], 1, "Without it the overloaded server gets the next wave."],
  ["m", "A 400 “invalid address” comes from the mail API. What does the task do?", ["Retry with backoff","Retry at once","Fail at once and visibly","Confirm and report success"], 2, "No repetition makes the address right."],
  ["m", "Which order of the limits is right?", ["visibility < hard < soft < call","soft < call < hard < visibility","hard < soft < visibility < call","call < soft < hard < visibility"], 3, "The most precise net first, the coarsest last."],
  ["m", "What does `task_soft_time_limit` do?", ["It raises SoftTimeLimitExceeded in the task, so it can tidy up","It kills the child","It delays the next task","It limits the time in the queue"], 0, "The hard limit kills shortly afterwards."],
  ["m", "What is a poison message?", ["A message with a virus","One that kills each worker that processes it and keeps coming back","One that is too old","One without arguments"], 1, "An ordinary exception is harmless in comparison."],
  ["m", "What protects from poison messages?", ["More workers","A longer visibility timeout","A delivery counter outside the worker process and a dead-letter queue","`ignore_result=True`"], 2, "A counter in memory dies together with the process."],
  ["m", "What does a worker do on SIGTERM?", ["It ends at once","It gives all tasks back","It ignores it","It takes no new messages and finishes the running ones"], 3, "Warm shutdown. The platform must allow enough time."],
  ["m", "You add a required parameter `lang` to a task and deploy. What goes wrong?", ["Messages already in the queue do not have it, and those tasks fail","The broker refuses the task","The worker does not start","Nothing"], 0, "Give it a default value for at least one release."],
  ["m", "What is `task_retry_on_worker_lost` (Celery 5.7) for?", ["It restarts the server","A task whose child was killed is repeated as a counted retry","It repeats every failed task","It delivers messages twice"], 1, "In contrast to `task_reject_on_worker_lost` there is an end."],
  ["m", "What does a nightly reconciliation do?", ["It deletes old messages","It restarts the workers","It looks for work that should be done and is not, and starts it again","It compares two brokers"], 2, "For example paid orders without an invoice. Harmless because of idempotency."],
  ["m", "A payment request ran into a timeout. What do you know?", ["It was not carried out","It was carried out","The bank is down","Nothing certain: it may have been carried out"], 3, "Repeat only with the same idempotency key, or ask first."],
  ["o", `def run(ack_early, crash):
    queue, done = ["invoice"], []
    for attempt in range(2):
        if not queue: break
        message = queue[0]
        if ack_early: queue.pop(0)
        if crash and attempt == 0: continue
        done.append(message)
        if not ack_early: queue.pop(0)
    return done

print(run(True, True), run(False, True))`, ["['invoice'] ['invoice']","[] ['invoice']","['invoice'] []","[] []"], 1, "Confirmed early the invoice is lost. Confirmed late it comes again."],
  ["o", `sent = []
def task(order):
    sent.append(order)
    if len(sent) == 1:
        raise RuntimeError("crash after sending")

for attempt in range(2):
    try:
        task(17); break
    except RuntimeError:
        pass
print(sent)`, ["[17]","[]","[17, 17]","RuntimeError: crash after sending"], 2, "At least once: the effect was there, the confirmation was missing."],
  ["o", `done = set()
def once(key, func):
    if key in done: return "skipped"
    done.add(key)
    return func()

print(once("invoice:17", lambda: "sent"), once("invoice:17", lambda: "sent"), once("invoice:18", lambda: "sent"))`, ["sent sent sent","sent skipped skipped","skipped skipped sent","sent skipped sent"], 3, "The key names the matter. In reality this set is a table with a unique constraint."],
  ["o", `done = set()
def task(key, fail):
    if key in done: return "skipped"
    done.add(key)
    if fail: raise ConnectionError
    return "sent"

results = []
for fail in (True, False):
    try: results.append(task("invoice:17", fail))
    except ConnectionError: results.append("retry")
print(results)`, ["['retry', 'skipped']","['retry', 'sent']","['retry', 'retry']","['sent', 'skipped']"], 0, "The classic mistake: the retry finds its own key and stops. The key needs a state."],
  ["o", `print([min(600, 2 ** n) for n in range(4)], min(600, 2 ** 12))`, ["[2, 4, 8, 16] 4096","[1, 2, 4, 8] 600","[0, 1, 4, 9] 600","[1, 2, 4, 8] 4096"], 1, "retry_backoff=True, limited by retry_backoff_max=600."],
  ["o", `def deliveries(runtime, visibility):
    return 1 + (runtime - 1) // visibility

print(deliveries(50, 60), deliveries(80, 60), deliveries(200, 60))`, ["1 1 1","1 2 3","1 2 4","0 1 3"], 2, "After each hour without a confirmation the message is delivered once more."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE sent (key TEXT PRIMARY KEY)")
claim = lambda key: db.execute("INSERT INTO sent VALUES (?) ON CONFLICT DO NOTHING", [key]).rowcount
print(claim("invoice:17"), claim("invoice:17"), claim("invoice:18"))`, ["1 1 1","True False True","1 -1 1","1 0 1"], 3, "Whoever sees 1 does the work. The database decides, also with a hundred workers."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (id INTEGER, state TEXT)")
db.execute("INSERT INTO orders VALUES (17, 'new')")
take = lambda: db.execute("UPDATE orders SET state = 'sending' WHERE id = 17 AND state = 'new'").rowcount
print(take(), take(), db.execute("SELECT state FROM orders").fetchone()[0])`, ["1 0 sending","1 1 sending","1 0 new","0 0 new"], 0, "The conditional update is check and write in one step."],
  ["o", `RETRY = {429, 502, 503}
def decide(code, attempt, limit=3):
    if code < 400: return "ok"
    if code not in RETRY: return "fail"
    return "retry" if attempt < limit else "dead letter"

print(decide(503, 0), decide(503, 3), decide(404, 0))`, ["retry retry fail","retry dead letter fail","retry dead letter retry","fail dead letter fail"], 1, "What passes is repeated, but with an end. What does not pass fails at once."],
  ["o", `class Bank:
    def __init__(self): self.payments = {}
    def charge(self, amount, key):
        return self.payments.setdefault(key, (len(self.payments) + 1, amount))

bank = Bank()
print(bank.charge(50, "order-17"), bank.charge(50, "order-17"), len(bank.payments))`, ["(1, 50) (2, 50) 2","(1, 50) None 1","(1, 50) (1, 50) 1","(1, 50) (1, 50) 2"], 2, "The same key: the bank gives back the first answer and charges once."],
  ["o", `def handle(message, counter, limit=3):
    counter[message] = counter.get(message, 0) + 1
    if counter[message] > limit:
        return "dead letter"
    return "worker killed"

counter = {}
print([handle("huge.png", counter) for _ in range(4)])`, ["['worker killed', 'worker killed', 'worker killed', 'worker killed']","['worker killed', 'dead letter', 'dead letter', 'dead letter']","['dead letter', 'dead letter', 'dead letter', 'dead letter']","['worker killed', 'worker killed', 'worker killed', 'dead letter']"], 3, "The counter survives, since it is not in the worker."],
  ["o", `def send(order_id, lang="en"):
    return f"{order_id} {lang}"

old, new = [17], [18, "de"]
print(send(*old), "|", send(*new))`, ["17 en | 18 de","17 None | 18 de","17 de | 18 de","TypeError: missing argument"], 0, "A default value makes the new code compatible with old messages."],
  ["t", "Is there “exactly once”? Explain with a mail task.", "Not as a delivery. The worker sends the mail and must then tell the broker that it has finished. If it dies in between, the broker sees no confirmation and hands the message out again; if we confirm earlier, a crash before the mail loses it. So there is only at most once or at least once. What I can reach is an effect that happens once: at least once as delivery, plus a business key with a state in the database that stops repetitions, and an idempotency key at the partner. A tiny gap directly after sending remains if the partner offers nothing like it."],
  ["t", "What does `acks_late` do, and what must you consider when you switch it on?", "The message is confirmed after the function and not before it. If the worker dies, the broker delivers it again, so nothing is lost. In return the task can run twice, therefore it must be idempotent. With Redis the visibility timeout must be longer than the longest task, since otherwise it is started again while running. If only the child process is killed, Celery confirms all the same, unless `task_reject_on_worker_lost` or, since 5.7, `task_retry_on_worker_lost` is set. And a task that kills its process needs a counter, or else it comes back for ever."],
  ["t", "How do you make a task idempotent?", "First I look whether it is so by nature, such as setting a status to a fixed value. If not, I take a key from the business, for example invoice:17, and let the database decide with a unique constraint or a conditional update who may do the work. The row has a state: sending with a time, sent, failed. So a retry after an error can go on, and a claim of a dead worker is taken over after a time limit. If the effect lies outside, I pass the same key to the partner. A check with `if` alone is not enough, as two workers can check at the same moment."],
  ["t", "A task with Redis as broker runs several times although nothing fails. What do you check?", "First the visibility timeout. Redis does not notice when a worker dies, therefore Celery delivers each message again that is not confirmed within an hour. If the task runs longer with `acks_late`, or has a countdown or eta of more than an hour, it is delivered again. I set the timeout higher than the longest case, or better split the task and keep long delays in the database. Then I check whether it is really sent once: perhaps two beat processes are running, or a user clicked twice. And independent of that the task should tolerate it."],
  ["t", "How do you design retries?", "I repeat only errors that can pass: timeouts, connection errors, 429 and 5xx of the kind 502 and 503. Everything else fails at once and is reported. The pause doubles with each attempt up to a maximum, and is random, so that not all tasks return at the same time. A `Retry-After` has priority. There is an end after which the task is marked as failed and lands where somebody looks. The task must be idempotent, since after a timeout I do not know whether the effect took place. And I retry on one level only, or else 3 × 3 × 3 attempts come together."],
  ["t", "What is a poison message, and how do you protect yourself?", "A message whose processing kills the worker process, for example through memory. Since no confirmation comes, the broker delivers it again, and the next worker dies. So one message can stop all of them. The protection is a counter that survives: the delivery limit of quorum queues in RabbitMQ, `task_retry_on_worker_lost` in Celery 5.7, or a row in the database that is increased at the beginning. After some attempts the message goes to a dead-letter queue with an alarm. Apart from that I check inputs before processing, such as the size of a picture, and limit the memory of a child."],
  ["t", "What do you pay attention to when you deploy workers?", "A worker gets SIGTERM, takes nothing new and finishes its tasks. The platform must give it more time than the longest task needs, in Kubernetes through terminationGracePeriodSeconds, since otherwise SIGKILL comes after 30 seconds. With `acks_late` and the soft shutdown unfinished work returns to the queue. The second subject is compatibility: messages of the old version are still in the queue, and for a time old and new workers run together. New parameters get default values, names stay, and a task is removed only one release after its last call."],
  ["t", "A payment call ended in a timeout. What does your task do?", "I do not know whether the payment was carried out, so I may neither report a failure nor simply repeat it. I had stored the intention beforehand, with a key such as order-17, and passed the key to the bank. So I repeat with the same key, and the bank carries it out at most once and returns the first answer. If the partner has no such keys, I ask first whether there is a payment with my reference. If that remains unclear, the order gets the state “unclear” and a person or a later comparison settles it. The customer sees “in progress”."],
  ["t", "Which time limits does a task need, and in which order?", "Each network call has its own timeout for connecting and reading; there I know what failed and can react. Above that is the soft limit, which raises an exception in the task and gives time to tidy up, then the hard limit, which kills the child. The visibility timeout of the broker must be longer than all of them, as otherwise the message is delivered again while the task is running. The grace period of the platform fits to the hard limit. With threads or gevent the limits of Celery do not kill reliably, so there the timeouts of the calls have to be complete."],
  ["t", "Do all tasks need the full protection? How do you decide?", "No. I ask two questions: what does it cost if the task never runs, and what if it runs twice? A thumbnail is harmless in both cases, so the defaults are enough. An invoice mail must not be missing, twice is embarrassing: late confirmation, retries, a key with a state. With a payment both are expensive: in addition an outbox, an idempotency key at the bank and an alarm. For everything that matters there is a nightly comparison that looks for missing results. It is simple and finds mistakes that nobody has foreseen."],
  ["c", "Once per key", "Write the class `Once(lease=300)` for tasks with a business key. `claim(key, now)` returns True if the caller may do the work: the key is new, has failed, or has been in work since at least `lease` seconds (the worker is dead). Then it is in work from `now`. `done(key)` marks it as finished for ever, `failed(key)` gives it free. `state(key)` is \"new\", \"working\", \"done\" or \"failed\".", `class Once:
    def __init__(self, lease=300):
        self.seen = set()
    def claim(self, key, now):
        if key in self.seen:
            return False
        self.seen.add(key)
        return True
    def done(self, key): pass
    def failed(self, key): pass
    def state(self, key): return "new"`, `o = Once(lease=300)
assert o.state("a") == "new" and o.claim("a", 1000) and o.state("a") == "working"
assert not o.claim("a", 1001), "somebody is working on it"
o.failed("a")
assert o.state("a") == "failed" and o.claim("a", 1002), "a retry must be possible"
assert not o.claim("a", 1301) and o.claim("a", 1302), "a dead worker is replaced after the lease"
assert not o.claim("a", 1303)
o.done("a")
assert o.state("a") == "done" and not o.claim("a", 10**9)
assert o.claim("b", 0) and Once().claim("a", 0)`, `class Once:
    def __init__(self, lease=300):
        self.lease, self.rows = lease, {}

    def claim(self, key, now):
        state, since = self.rows.get(key, ("new", 0))
        if state == "done" or (state == "working" and now - since < self.lease):
            return False
        self.rows[key] = ("working", now)
        return True

    def done(self, key):
        self.rows[key] = ("done", None)

    def failed(self, key):
        self.rows[key] = ("failed", None)

    def state(self, key):
        return self.rows.get(key, ("new", 0))[0]`],
  ["c", "A worker with retries", "Write `work(tasks, run, max_retries=3)`. `tasks` is a list of names. `run(name)` does the work and may raise. A `ConnectionError` is repeated: the task goes to the back of the queue, at most `max_retries` more times. Any other exception is final at once. Return a dictionary name → (result, attempts) with the result \"ok\", \"failed\" or \"gave up\". The names are unique.", `def work(tasks, run, max_retries=3):
    result = {}
    for name in tasks:
        run(name)
        result[name] = ("ok", 1)
    return result`, `log = []
def run(name):
    log.append(name)
    if name == "bad": raise ValueError
    if name == "down": raise ConnectionError
    if name == "shaky" and log.count("shaky") < 3: raise ConnectionError
got = work(["shaky", "bad", "down", "fine"], run)
assert got == {"shaky": ("ok", 3), "bad": ("failed", 1), "down": ("gave up", 4), "fine": ("ok", 1)}, got
assert log[:4] == ["shaky", "bad", "down", "fine"], "a retry must go to the back of the queue"
log.clear()
assert work(["down"], run, max_retries=0) == {"down": ("gave up", 1)} and work([], run) == {}`, `from collections import deque

def work(tasks, run, max_retries=3):
    queue, result = deque((name, 1) for name in tasks), {}
    while queue:
        name, attempt = queue.popleft()
        try:
            run(name)
        except ConnectionError:
            if attempt > max_retries:
                result[name] = ("gave up", attempt)
            else:
                queue.append((name, attempt + 1))
        except Exception:
            result[name] = ("failed", attempt)
        else:
            result[name] = ("ok", attempt)
    return result`],
  ["c", "Check the limits", "Write `check(config)`. `config` can have the keys \"call\", \"soft\", \"hard\", \"visibility\", \"grace\" (seconds) and \"countdown\" (longest delay), all optional. Return a list of these texts in this order, as far as they apply: \"call >= soft\", \"soft >= hard\", \"hard >= visibility\", \"hard > grace\" and \"countdown >= visibility\". A comparison is made only if both values are given. If \"call\" is missing, the first text is \"call has no timeout\".", `def check(config):
    return []`, `good = {"call": 20, "soft": 270, "hard": 300, "visibility": 3600, "grace": 330, "countdown": 60}
assert check(good) == []
assert check({}) == ["call has no timeout"]
assert check({**good, "hard": 3600}) == ["hard >= visibility", "hard > grace"]
assert check({**good, "countdown": 7200, "soft": 20}) == ["call >= soft", "countdown >= visibility"], check({**good, "countdown": 7200, "soft": 20})
assert check({"hard": 300, "grace": 300, "call": 5}) == [] and check({"hard": 300, "grace": 30, "soft": 300}) == ["call has no timeout", "soft >= hard", "hard > grace"]`, `import operator

RULES = [("call", ">=", "soft"), ("soft", ">=", "hard"), ("hard", ">=", "visibility"),
         ("hard", ">", "grace"), ("countdown", ">=", "visibility")]
OPS = {">=": operator.ge, ">": operator.gt}

def check(config):
    found = [] if "call" in config else ["call has no timeout"]
    for left, sign, right in RULES:
        if left in config and right in config and OPS[sign](config[left], config[right]):
            found.append(f"{left} {sign} {right}")
    return found`],
],
/* == end celery-reliability == */
/* == celery-basics == */
'celery-basics': [
  ["m", "What is the job of the broker?", ["It keeps messages until a worker fetches them","It runs the tasks","It stores results for a day","It decides how many workers there are"], 0, "Usually Redis or RabbitMQ. Celery itself is not a broker."],
  ["m", "How does a worker know which function to run?", ["The code of the function is in the message","By the name of the task in the message","By the order of the queue","By the type of the arguments"], 1, "So the module with the task must be imported in the worker."],
  ["m", "What does `send_invoice(17)` do if send_invoice is a Celery task?", ["It sends a message","It raises an error","It runs the function here, like a normal call","It waits for a worker"], 2, "Only delay and apply_async send. That is useful in tests."],
  ["m", "Which arguments are the best choice for a task?", ["The complete ORM object","A pickle of the order","An open database connection","The id of the order"], 3, "The worker loads the fresh state."],
  ["m", "A task finds “Order 17 does not exist”, but a second later the order is there. What is the likely reason?", ["The task was sent before the commit","The worker has old code","The broker lost the message","JSON changed the number"], 0, "`transaction.on_commit` sends only when the row is visible."],
  ["m", "Why does Celery not use pickle by default?", ["Pickle is too slow","Whoever writes into the broker could execute code in the worker","Pickle cannot store numbers","Redis does not allow it"], 1, "JSON contains only data."],
  ["m", "What arrives in the worker after `f.delay((1, 2), {3: \"x\"})`?", ["Exactly the same","A TypeError","`[1, 2]` and `{\"3\": \"x\"}`","`(1, 2)` and `{\"3\": \"x\"}`"], 2, "JSON has no tuples and only text keys."],
  ["m", "Which pool suits the creation of PDFs, which needs CPU?", ["threads","gevent","solo with concurrency 100","prefork"], 3, "Processes use several cores, in spite of the GIL."],
  ["m", "Which start option fits 300 tasks that wait for a foreign API?", ["`--pool=threads --concurrency=100`","`--pool=prefork --concurrency=300`","`--pool=solo`","`--max-tasks-per-child=300`"], 0, "Waiting threads are cheap, processes need memory."],
  ["m", "What does `worker_prefetch_multiplier = 1` achieve with long tasks?", ["Each task runs only once","Workers do not reserve many messages that others could process","The worker has only one child","The broker keeps messages longer"], 1, "The default is 4 per child."],
  ["m", "A new queue `reports` exists in `task_routes`, but reports never run and no error appears. Why?", ["The name must begin with celery","The broker refuses the queue","No worker was started for it with `-Q reports`","The task has no result"], 2, "The messages lie there quietly. So watch the age of each queue."],
  ["m", "What does the state PENDING mean?", ["The task is running","The task will start within a second","The task has failed","Waiting or unknown: there is no entry for this id"], 3, "A typing mistake in the id is pending for ever."],
  ["m", "Why is `other.delay().get()` in a task dangerous?", ["The task occupies a child and waits for one that perhaps needs the same child","It is not JSON","get deletes the result","It makes the broker slower"], 0, "With all children waiting nothing moves any more."],
  ["m", "What is `ignore_result=True` good for?", ["Errors are swallowed","Nothing is stored that nobody reads","The task runs faster","The task is not repeated"], 1, "For mails and similar things nobody needs a return value."],
  ["m", "What does `expires=300` in `apply_async` mean?", ["The task may run for 300 seconds","The result is deleted after 300 seconds","If it has not started after 300 seconds, it is thrown away","It starts after 300 seconds"], 2, "Useful for work that is pointless later, such as a live price."],
  ["m", "What is the difference between `countdown=60` and `expires=60`?", ["None","countdown is for Redis only","expires is in minutes","countdown: not before 60 seconds; expires: not after 60 seconds"], 3, "The first is a delay, the second a last date."],
  ["m", "What does `--max-tasks-per-child=500` do?", ["A child process is replaced by a new one after 500 tasks","At most 500 tasks run at the same time","A task may be repeated 500 times","The queue takes at most 500 messages"], 0, "It limits the damage by memory leaks."],
  ["m", "Where do you keep the state of a report that a customer sees on a page?", ["In the result backend","In your own table","In the broker","In the memory of the web app"], 1, "There you have permissions, queries, and independence from the tool."],
  ["m", "You deploy new code in which a task has moved to another module. What may happen?", ["Nothing","The broker is emptied","Old messages carry the old name, and the worker does not know the task any more","The result backend is deleted"], 2, "A fixed `name=` prevents that."],
  ["m", "Which work should stay in the request?", ["Making an invoice as a PDF","Sending a mail","Informing the warehouse","Storing the order"], 3, "The answer depends on it. All others may come later."],
  ["o", `import json
args = [17, (1, 2), {3: "x"}]
print(json.loads(json.dumps(args)))`, ["[17, [1, 2], {'3': 'x'}]","[17, (1, 2), {3: 'x'}]","[17, [1, 2], {3: 'x'}]","['17', [1, 2], {'3': 'x'}]"], 0, "That is what happens to the arguments on their way."],
  ["o", `import json
class Order:
    id = 17
try:
    json.dumps({"args": [Order()]})
except TypeError as e:
    print("Order" in str(e), "serializable" in str(e))`, ["False False","True True","True False","no output"], 1, "“Object of type Order is not JSON serializable”. Send order.id."],
  ["o", `queue, database = [], {}

def checkout(order_id, commit_first):
    if commit_first:
        database[order_id] = "Ann"
    queue.append(order_id)
    found = queue.pop() in database       # a fast worker
    database[order_id] = "Ann"
    return found

print(checkout(1, False), checkout(2, True))`, ["True True","False False","False True","True False"], 2, "The worker is faster than the commit. So send after it."],
  ["o", `from collections import deque
queue = deque(["newsletter"] * 3 + ["password reset"])
done = []
while queue:
    done.append(queue.popleft())
print(done.index("password reset"))`, ["0","1","2","3"], 3, "One queue is one line. The urgent mail waits behind all others."],
  ["o", `orders = {17: "Old Street 1"}
messages = [{"task": "send", "args": [dict(orders)]}, {"task": "send", "args": [17]}]
orders[17] = "New Street 5"
print(messages[0]["args"][0][17], "/", orders[messages[1]["args"][0]])`, ["Old Street 1 / New Street 5","New Street 5 / New Street 5","Old Street 1 / Old Street 1","New Street 5 / Old Street 1"], 0, "A copy in the message grows old. With the id the worker reads the current state."],
  ["o", `backend = {"a1": "SUCCESS"}
state = lambda task_id: backend.get(task_id, "PENDING")
print(state("a1"), state("a2"), state("nonsense"))`, ["SUCCESS PENDING FAILURE","SUCCESS PENDING PENDING","SUCCESS None None","SUCCESS KeyError KeyError"], 1, "Nobody can tell “not yet” from “never existed”."],
  ["o", `import math
def minutes(tasks, seconds, children):
    return math.ceil(tasks / children) * seconds / 60

print(minutes(1200, 2, 4), minutes(1200, 2, 40))`, ["40.0 4.0","2.5 0.25","10.0 1.0","10.0 10.0"], 2, "300 rounds of 2 seconds with four, 30 rounds with forty children. For waiting tasks threads are cheap."],
  ["o", `from fnmatch import fnmatch
routes = [("mail.reset", "fast"), ("mail.*", "bulk"), ("report.*", "reports")]
def queue_for(name):
    return next((q for pattern, q in routes if fnmatch(name, pattern)), "celery")
print(queue_for("mail.reset"), queue_for("mail.news"), queue_for("image.resize"))`, ["fast fast celery","bulk bulk celery","fast bulk reports","fast bulk celery"], 3, "The first match counts, and what has no route goes to the default queue."],
  ["o", `children = 2
waiting_parents = 2
free = children - waiting_parents
parts = ["a", "b"]
finished = parts[:free]
print(free, finished, "deadlock" if parts and not finished else "ok")`, ["0 [] deadlock","2 ['a', 'b'] ok","0 ['a', 'b'] ok","1 ['a'] ok"], 0, "All children wait for parts that no child can run."],
  ["o", `registry = {"shop.tasks.send": lambda x: f"sent {x}"}
def work(message):
    func = registry.get(message["task"])
    return func(*message["args"]) if func else "unregistered: " + message["task"]

print(work({"task": "shop.tasks.send", "args": [17]}), "/", work({"task": "shop.mail.send", "args": [17]}))`, ["sent 17 / sent 17","sent 17 / unregistered: shop.mail.send","sent [17] / unregistered: shop.mail.send","sent 17 / None"], 1, "The name connects both sides, not the function."],
  ["o", `now = 1000
messages = [("price", now - 400, 300), ("mail", now - 400, None), ("price", now - 100, 300)]
run = [name for name, sent, expires in messages if expires is None or now - sent <= expires]
print(run)`, ["['price', 'mail', 'price']","['price']","['mail', 'price']","['mail']"], 2, "The first price is older than its 300 seconds and is thrown away."],
  ["o", `reserved = {"A": 0, "B": 0}
queue = 10
for worker, prefetch in [("A", 4 * 2), ("B", 4 * 2)]:
    take = min(queue, prefetch)
    reserved[worker] += take
    queue -= take
print(reserved, queue)`, ["{'A': 5, 'B': 5} 0","{'A': 10, 'B': 0} 0","{'A': 4, 'B': 4} 2","{'A': 8, 'B': 2} 0"], 3, "Two children with a multiplier of 4 reserve eight messages. The second one gets what is left."],
  ["t", "Describe the way of a task from `.delay()` to the result.", "delay serialises the name of the task, an id and the arguments to JSON and sends this message to the broker, into the queue that the routing determines. The web app gets an AsyncResult back at once. The main process of a worker has reserved the message, looks up the name in its registry and passes the arguments to a free child process. That runs the function. State and return value go to the result backend if there is one. The broker is told that the message is done, by default already before the function starts, which is important for reliability."],
  ["t", "Why should you pass ids and not objects to a task?", "First, the message is JSON, and objects cannot be put into it. Second, time passes between sending and running; a copy in the message would be old, for example with the former address, while with the id the worker loads the current state. Third, messages stay small, which keeps the broker fast. Fourth, personal data does not lie around in queues and logs. The price is an additional query, and the worker must cope with the row having been deleted in the meantime. An exception is a value that must be frozen on purpose, such as the price at the time of ordering."],
  ["t", "What goes wrong if you send a task within a database transaction, and what do you do about it?", "The worker may be faster than the commit and does not find the row. Or the transaction is rolled back afterwards, and a mail about an order goes out that does not exist. So I send after the commit, in Django with `transaction.on_commit` or `delay_on_commit`. A small gap remains: if the process dies between commit and sending, the task is lost. For a welcome mail I accept that. If it must not happen, I write the task into an outbox table in the same transaction, and a separate process passes it on."],
  ["t", "How do you choose pool and concurrency?", "By the kind of work. For computing, such as PDFs and images, prefork with about as many children as cores, since each needs a whole core. For waiting, such as HTTP calls and mails, threads or gevent with many more, because a waiting thread costs hardly anything. Mixed work I separate into queues with their own workers. Then I measure: CPU, memory, connections to the database, and the age of the oldest message. The database is often the real limit, because fifty children also mean fifty connections. With leaks max-tasks-per-child helps."],
  ["t", "What is the prefetch, and when do you change it?", "A worker reserves more messages than it can process at once, by default four for each child, so that it need not ask the broker after each short task. With many short tasks this is good. With long or very different ones it is unfair: one worker holds messages while another one is idle, and an urgent task sits behind a long one. Then I set `worker_prefetch_multiplier` to 1, and with late acknowledgement only the running tasks are really held. In addition I put long tasks into a queue of their own."],
  ["t", "How do you design queues for a web shop?", "By behaviour and not by subject. Urgent and short things, such as password resets and order confirmations, get a queue whose workers always have free capacity. Mass mails get a second one that may take hours. Reports and exports that need CPU and minutes get a third with few prefork children and a prefetch of one. More than four or five I avoid. The assignment stands in `task_routes`, not at the calls. For each queue I watch length and age of the oldest message, with an alarm that fits: for resets a minute, for the newsletter some hours."],
  ["t", "Why must a task not wait for another task with `.get()`?", "The waiting task occupies a child process. The task it waits for needs a free child as well. If as many parents arrive as there are children, all wait and none works: a deadlock that shows only under load. Even without it capacity is wasted. Celery therefore raises a RuntimeError. Instead I describe the dependency: a chain passes the result on to the next, a chord calls a function when all parts are finished. Then the broker and the backend do the waiting, and no process is occupied by it."],
  ["t", "When do you not use Celery although something should happen in the background?", "If it is only a small thing after the answer whose loss does not matter, `BackgroundTasks` in FastAPI is enough. For one job each night cron or the scheduler of the platform suffices. If there is no broker yet and the jobs must be stored in the same transaction as the data, a PostgreSQL table with `FOR UPDATE SKIP LOCKED` is a good solution up to a considerable load. For long processes over days with many steps I would look at Temporal. Celery needs a broker, workers, monitoring and care at each deployment, and that should be worth it."],
  ["t", "How do you show the user the progress of a long export?", "The POST creates a row in my own table with the status “waiting”, sends the task with its id after the commit, and answers with 202 and the address of the export. The worker sets “running”, updates a progress number now and then, stores the file in S3 and sets “ready” or “failed” with a reason. The page asks every few seconds or gets the change through server-sent events. I do not use the state in the Celery backend, since there PENDING also means unknown, the entries expire, and I could not check who may see them."],
  ["t", "How do you test code that uses Celery?", "On three levels. I test the logic by calling the task function directly, without a broker; the best task is only a thin shell around a normal function. In the web code I check that the right task is sent with the right id, with a double for delay, and only after the commit. And I have a few integration tests with a real worker and a real broker in a container, since only they show serialisation, routing and names. The setting `task_always_eager` I use with care: it runs everything at once in the same process and hides these very errors."],
  ["c", "Mini queue", "Write the class `Tasks`. `@tasks.task(\"name\")` registers a function and returns it unchanged. `tasks.send(name, *args)` puts a JSON message into the queue and returns an id (1, 2, 3 …); an unknown name is a KeyError, arguments that are not JSON a TypeError, and in both cases nothing is queued. `tasks.run_one()` executes the oldest message and returns False if there is none. `tasks.state(id)` is `(\"PENDING\", None)`, `(\"SUCCESS\", result)` or `(\"FAILURE\", \"ValueError: text\")`.", `class Tasks:
    def __init__(self):
        self.functions, self.queue = {}, []
    def task(self, name):
        return lambda func: func
    def send(self, name, *args):
        self.queue.append((name, args))
        return len(self.queue)
    def run_one(self):
        return False
    def state(self, id):
        return ("PENDING", None)`, `t = Tasks()
@t.task("add")
def add(a, b): return a + b
@t.task("kind")
def kind(x): return type(x).__name__
@t.task("bad")
def bad(): raise ValueError("no")
assert add(1, 2) == 3
one, two, three = t.send("add", 1, 2), t.send("kind", (1, 2)), t.send("bad")
assert (one, two, three) == (1, 2, 3) and t.state(one) == ("PENDING", None) == t.state(99)
assert t.run_one() and t.state(1) == ("SUCCESS", 3) and t.state(2) == ("PENDING", None)
assert t.run_one() and t.state(2) == ("SUCCESS", "list"), "arguments must travel as JSON"
assert t.run_one() and t.state(3) == ("FAILURE", "ValueError: no")
assert t.run_one() is False
for call, error in [(("nope",), KeyError), (("add", object(), 1), TypeError)]:
    try:
        t.send(*call); raise SystemExit("must fail")
    except error:
        pass
assert t.run_one() is False and t.send("add", 2, 2) == 4`, `import json
from collections import deque

class Tasks:
    def __init__(self):
        self.functions, self.queue, self.states, self.last = {}, deque(), {}, 0

    def task(self, name):
        def register(func):
            self.functions[name] = func
            return func
        return register

    def send(self, name, *args):
        if name not in self.functions:
            raise KeyError(name)
        body = json.dumps(args)
        self.last += 1
        self.queue.append((self.last, name, body))
        return self.last

    def run_one(self):
        if not self.queue:
            return False
        id, name, body = self.queue.popleft()
        try:
            self.states[id] = ("SUCCESS", self.functions[name](*json.loads(body)))
        except Exception as e:
            self.states[id] = ("FAILURE", f"{type(e).__name__}: {e}")
        return True

    def state(self, id):
        return self.states.get(id, ("PENDING", None))`],
  ["c", "Send only after the commit", "Write the context manager class `Transaction(db, send)`. In the block `tx.save(key, value)` collects changes and `tx.on_commit(name, *args)` collects tasks. At the end of the block first all changes go into the dictionary `db`, then `send(name, *args)` is called for each task in order. If the block raises, neither happens and the exception passes through. If one `send` fails with an exception, the others are still sent, and the failed ones are in the list `tx.lost` as `(name, args)`.", `class Transaction:
    def __init__(self, db, send):
        self.db, self.send, self.lost = db, send, []
    def __enter__(self):
        return self
    def save(self, key, value):
        self.db[key] = value
    def on_commit(self, name, *args):
        self.send(name, *args)
    def __exit__(self, *exc):
        return False`, `db, seen = {}, []
def send(name, *args):
    if name == "broken": raise ConnectionError
    seen.append((name, args, args[0] in db))
with Transaction(db, send) as tx:
    tx.on_commit("mail", 17)
    tx.on_commit("broken", 17)
    tx.save(17, "Ann")
    tx.on_commit("pdf", 17, "a4")
    assert db == {} and seen == [], "nothing before the end of the block"
assert db == {17: "Ann"} and seen == [("mail", (17,), True), ("pdf", (17, "a4"), True)], seen
assert tx.lost == [("broken", (17,))]
try:
    with Transaction(db, send) as tx:
        tx.save(18, "Bob"); tx.on_commit("mail", 18); raise ValueError
except ValueError: pass
else: raise SystemExit("the exception must pass through")
assert 18 not in db and len(seen) == 2`, `class Transaction:
    def __init__(self, db, send):
        self.db, self.send, self.lost = db, send, []
        self._changes, self._tasks = {}, []

    def __enter__(self):
        return self

    def save(self, key, value):
        self._changes[key] = value

    def on_commit(self, name, *args):
        self._tasks.append((name, args))

    def __exit__(self, kind, error, trace):
        if kind is not None:
            return False
        self.db.update(self._changes)
        for name, args in self._tasks:
            try:
                self.send(name, *args)
            except Exception:
                self.lost.append((name, args))
        return False`],
  ["c", "Watch the queues", "Write `alarms(messages, now, limits, served)`. `messages` are tuples (queue, time of sending). `limits` maps queues to the permitted age in seconds, others have 3600. `served` is the set of queues with a worker. Return a sorted list of texts: `\"mail: oldest 90s > 60s\"` if the oldest message is older than permitted, and for queues with messages but without a worker only `\"reports: 3 waiting, no worker\"`.", `def alarms(messages, now, limits, served):
    return sorted({queue for queue, sent in messages})`, `M = [("mail", 910), ("mail", 990), ("bulk", 100), ("reports", 995), ("reports", 996), ("reports", 997)]
assert alarms(M, 1000, {"mail": 60}, {"mail", "bulk"}) == ["mail: oldest 90s > 60s", "reports: 3 waiting, no worker"], alarms(M, 1000, {"mail": 60}, {"mail", "bulk"})
assert alarms(M, 1000, {"mail": 90}, {"mail", "bulk", "reports"}) == []
assert alarms(M, 1000, {"bulk": 899}, {"mail", "bulk", "reports"}) == ["bulk: oldest 900s > 899s"]
assert alarms([], 1000, {"mail": 1}, set()) == []
assert alarms([("x", 0)], 4000, {}, {"x"}) == ["x: oldest 4000s > 3600s"]`, `def alarms(messages, now, limits, served):
    queues = {}
    for queue, sent in messages:
        queues.setdefault(queue, []).append(sent)
    found = []
    for queue, times in queues.items():
        limit, age = limits.get(queue, 3600), now - min(times)
        if queue not in served:
            found.append(f"{queue}: {len(times)} waiting, no worker")
        elif age > limit:
            found.append(f"{queue}: oldest {age}s > {limit}s")
    return sorted(found)`],
],
/* == end celery-basics == */
/* == celery-workflows == */
'celery-workflows': [
  ["m", "What is a signature such as `resize.s(7, 800)`?", ["A description of a call that can be sent later","A digital signature of the message","The result of the task","A call that runs at once"], 0, "Task, arguments and options as data, similar to functools.partial."],
  ["m", "The previous task returned \"a.jpg\". How is `resize.s(800)` called next in a chain?", ["`resize(800, \"a.jpg\")`","`resize(\"a.jpg\", 800)`","`resize(800)`","`resize([\"a.jpg\"], 800)`"], 1, "The previous result comes to the front."],
  ["m", "“notify() takes 1 positional argument but 2 were given” in a chain. What is the usual cause?", ["Two workers are running","The backend is missing","`.s()` was used instead of `.si()`","The chain is too long"], 2, "The immutable form ignores the previous result."],
  ["m", "Where is the rest of a chain while its first task is running?", ["In the memory of the web app","In a table of Celery","In Beat","In the message of the running task"], 3, "When it is finished, the worker sends the next one."],
  ["m", "What is a chord?", ["A group whose results are passed to a final task","Two chains one after the other","A task that waits","A group with a time limit"], 0, "`group(…) | save.s()` becomes a chord by itself."],
  ["m", "What does a chord need in any case?", ["RabbitMQ","A result backend, and parts that do not ignore their results","Beat","Two workers"], 1, "The finished parts are counted there."],
  ["m", "In which order does `group(…).get()` give the results?", ["In the order of finishing","Sorted by value","In the order of the group","At random"], 2, "Like `asyncio.gather`."],
  ["m", "One part of a chain fails for good. What is the state of the following tasks?", ["FAILURE","REVOKED","SUCCESS","PENDING, since they were never sent"], 3, "It looks as if they would still come. So use on_error."],
  ["m", "100,000 mails are to be sent. What is the best division?", ["Tasks for pages of about 500 addresses","One task for all","100,000 tasks in one group from the web request","One chain of 100,000 tasks"], 0, "Quickly sent, and a failed page is repeated by itself."],
  ["m", "What does Celery Beat do?", ["It runs the regular tasks","It sends tasks into the broker when they are due","It restarts workers","It measures the load"], 1, "A clock and nothing else. Workers do the work."],
  ["m", "Beat runs in a deployment with two copies. What happens?", ["They share the work","The second one waits","Every regular job is sent twice","Only odd jobs run"], 2, "One copy, and a business key as a safety net."],
  ["m", "`crontab(hour=6)` is set. What else does this mean than intended?", ["It runs every six hours","It runs only on day 6","Nothing, it is right","Every minute from 6:00 to 6:59, since minute is `*` by default"], 3, "Always write `crontab(hour=6, minute=0)`."],
  ["m", "Which number says best how long customers wait?", ["Age of the oldest message in the queue","Number of messages","CPU of the workers","Number of workers"], 0, "10,000 short tasks can be done in seconds."],
  ["m", "A nightly job has not run for three days, and nobody noticed. What helps?", ["More logging in the job","An alarm when the report of success is missing","A shorter time limit","A second beat"], 1, "A job that does not run writes no log. Dead man’s switch."],
  ["m", "A job runs every five minutes and sometimes needs seven. What prevents overlapping?", ["`acks_late`","A second queue","A lock with an expiry time that is longer than the job","`ignore_result=True`"], 2, "Without an expiry time a crash would block it for ever."],
  ["m", "Where do you open connection pools in a prefork worker?", ["When the module is imported","In Beat","In the web app","In the signal `worker_process_init`, after the fork"], 3, "Children must not share a socket."],
  ["m", "“Where is order 17 right now?” Your workflow is a chain of ten tasks. What do you change?", ["Keep the state in your own table and let tasks set it","Use a longer chain","Ask the broker","Print more"], 0, "A chain exists only as messages."],
  ["m", "Which workflow suits Temporal better than Celery?", ["Resize three pictures","Approval by a person after days, with undoing of earlier steps","Send a mail","A report every morning"], 1, "State, waiting and compensation are its subject."],
  ["m", "What is passed on best from task to task?", ["The picture as bytes","A database connection","An id or a path","The whole HTML page"], 2, "Everything travels through the broker as a message."],
  ["m", "Which pagination is good for one million rows?", ["`OFFSET 900000 LIMIT 1000`","All ids into one message","`ORDER BY random()`","`WHERE id > :last ORDER BY id LIMIT 1000`"], 3, "The database jumps to the place directly, and changes in between do no harm."],
  ["o", `def s(f, *args): return lambda prev: f(prev, *args)
def si(f, *args): return lambda prev: f(*args)

def chain(*steps):
    result = None
    for step in steps: result = step(result)
    return result

print(chain(si(lambda x: x + 1, 1), s(lambda r, y: r * y, 10), si(lambda x: x, "end")))`, ["end","20","21","TypeError: <lambda>() takes 1 positional argument"], 0, "The last one is immutable and ignores the 20."],
  ["o", `def notify(photo): return f"seen {photo}"
previous = "3 files"
try:
    print(notify(previous, 7))
except TypeError as e:
    print("2 were given" in str(e))`, ["seen 7","True","False","seen 3 files"], 1, "That is `.s(7)` where `.si(7)` was meant."],
  ["o", `def run_chain(steps):
    states = ["PENDING"] * len(steps)
    for i, ok in enumerate(steps):
        states[i] = "SUCCESS" if ok else "FAILURE"
        if not ok: break
    return states

print(run_chain([True, False, True]))`, ["['SUCCESS', 'FAILURE', 'SUCCESS']","['SUCCESS', 'FAILURE', 'FAILURE']","['SUCCESS', 'FAILURE', 'PENDING']","['FAILURE', 'FAILURE', 'PENDING']"], 2, "The third one was never sent. Nobody finds out from its state."],
  ["o", `parts, total, started = [1, 2, 3], 3, []
count = 0
for p in parts:
    count += 1
    if count == total:
        started.append(sum(parts))
print(started)`, ["[1, 3, 6]","[]","[3]","[6]"], 3, "Whoever raises the counter to the full number starts the end, exactly once."],
  ["o", `def chord(parts, body):
    results = [p() for p in parts]
    errors = [r for r in results if isinstance(r, Exception)]
    return "ChordError" if errors else body(results)

ok = lambda: 1
bad = lambda: ValueError("x")
print(chord([ok, ok], sum), chord([ok, bad], sum))`, ["2 ChordError","2 1","2 2","[1, 1] ChordError"], 0, "One failure and the end is not started."],
  ["o", `results = [{"w": 200}, {"w": 800, "error": "too small"}, {"w": 1600}]
good = [r["w"] for r in results if "error" not in r]
print("ready" if len(good) == 3 else "partly" if good else "failed", good)`, ["ready [200, 800, 1600]","partly [200, 1600]","failed []","partly [200, 800, 1600]"], 1, "Errors as values: the end always runs and can decide."],
  ["o", `from itertools import islice
def batched(items, n):
    it = iter(items)
    while batch := list(islice(it, n)):
        yield batch

pages = list(batched(range(1050), 500))
print(len(pages), [len(p) for p in pages])`, ["2 [500, 500]","3 [500, 500, 500]","3 [500, 500, 50]","3 [350, 350, 350]"], 2, "Three messages in place of 1,050. `itertools.batched` exists since Python 3.12."],
  ["o", `def due(minute, hour, spec_minute, spec_hour):
    return (spec_minute == "*" or minute == spec_minute) and hour == spec_hour

day = [(h, m) for h in range(24) for m in range(60)]
print(sum(due(m, h, "*", 6) for h, m in day), sum(due(m, h, 0, 6) for h, m in day))`, ["1 1","24 1","1440 24","60 1"], 3, "`crontab(hour=6)` runs sixty times. The minute is part of it."],
  ["o", `import json
state = {"lock": None}
def acquire(now, ttl=600):
    if state["lock"] is None or state["lock"] <= now:
        state["lock"] = now + ttl
        return True
    return False

print(acquire(0), acquire(300), acquire(600))`, ["True False True","True True True","True False False","False False True"], 0, "The second start at 300 stops. After the expiry time it is free again, even after a crash."],
  ["o", `last_success = {"report": 100, "sync": 995}
every = {"report": 600, "sync": 300}
now = 1000
print([job for job, t in last_success.items() if now - t > every[job] * 1.2])`, ["[]","['report']","['sync']","['report', 'sync']"], 1, "900 seconds without a success, although it should come every 600. A job that is missing reports nothing by itself."],
  ["o", `queue_a = {"messages": 10000, "seconds_each": 0.01, "children": 10}
queue_b = {"messages": 20, "seconds_each": 600, "children": 2}
wait = lambda q: q["messages"] * q["seconds_each"] / q["children"]
print(wait(queue_a), wait(queue_b))`, ["100.0 6000.0","1000.0 6000.0","10.0 6000.0","10.0 12000.0"], 2, "Ten seconds with 10,000 messages, 100 minutes with 20. The length deceives."],
  ["o", `sent = set()
def newsletter(day, customer):
    key = f"newsletter:{day}:{customer}"
    if key in sent: return 0
    sent.add(key)
    return 1

print(sum(newsletter(d, c) for d in ("26", "26", "27") for c in (1, 2)))`, ["6","2","3","4"], 3, "Two clocks on the 26th, and still only one letter per day and customer."],
  ["t", "Explain chain, group and chord with an example.", "For a product photo: checking must be finished before anything else, so a chain joins it with the rest, and its result, the path, becomes the first argument of the following task. The three sizes are independent, so they are a group that is sent at once and runs in parallel as far as children are free. Saving needs all three results: a group followed by a task is a chord, whose end starts when the last part has finished. The notification needs no result and is attached as an immutable signature. Nobody waits in a process for any of this."],
  ["t", "How does a chord know that all parts are finished, and what follows from it?", "Each part that has finished raises a counter in the result backend, and whoever reaches the full number sends the final task with the list of results. The counter must be atomic, or else two parts could overwrite each other and the end would never start, or start twice. It follows that a chord needs a backend, that the parts must not ignore their results, and that the results must not expire before the end. Redis does this well. With backends that cannot count, a helper task asks regularly, which costs load and time."],
  ["t", "What happens if a part of a workflow fails, and how do you plan for it?", "In a chain the following tasks are not sent; their state remains PENDING, so nobody notices. In a group the others go on. In a chord the final task is not run. So I attach an error task with `on_error` that sets the status in my table to failed and informs somebody. If a part may fail without the whole being worthless, it catches its errors and returns them as a value; then the end always runs and decides. Retries belong inside the single tasks. In addition a regular job looks for things that have been “in work” for too long."],
  ["t", "How do you process a million records with a task queue?", "I divide them into pages of about a thousand. A starting task goes through the ids by key, `WHERE id > last ORDER BY id LIMIT 1000`, and sends a task per page. Each is idempotent and can be repeated by itself. The progress is in a table with page, state and attempts, so I see where it stands and can go on after a crash. The tasks go into their own queue with a limited number of workers, so that neither the database nor the urgent tasks suffer. When all pages are finished, an atomic counter or a query starts the final step."],
  ["t", "How do you run regular jobs safely?", "Beat runs exactly once, in its own deployment that is stopped before the new one starts. The time zone is set explicitly. The job does not rely on the clock but asks which work is still open, so a missed or a double start does no harm. Against overlapping I take a lock with an expiry time. The results have a business key per day, for example for the newsletter. And I watch the last success: if it is missing for longer than expected, an alarm comes, since a job that does not run cannot report its own absence."],
  ["t", "Which metrics do you collect for workers and queues?", "Per queue the age of the oldest message, because it is the waiting time for users, and in addition the length. Per task name the number of successes, errors and retries, and the duration, looking at the high percentiles. The number of living workers and how many children are busy. For regular jobs the time of the last success. For the database the open connections, since many children need many. The alarms follow the promise per queue: a password reset may wait for one minute, a report for an hour. For looking at single tasks I use Flower and traces."],
  ["t", "How do you follow a request through web app and tasks?", "The request gets an id, which goes into every log line. When a task is sent, I pass it on in the headers, and the worker puts it into its logging context at the beginning, in the signal `task_prerun`. In addition I log the task name, id, attempt and the business key such as the order. So one search shows the way from the click to the mail. With OpenTelemetry the instrumentation does this and shows a common trace with times, also the time in the queue. I take care that no personal data is in the arguments, which is easy if I only send ids."],
  ["t", "When is Celery Canvas no longer the right tool?", "As soon as the state of the whole matters. A chain exists only as messages: I cannot ask where an order is, cannot change it while running, and cannot wait for days for a person. With many steps, conditions and undoing it becomes confusing. The next stage is a state column in my own table, and each task sets it and starts the next one; that can be queried and repaired. If long waiting times, deadlines and compensation are added, a workflow engine such as Temporal is worth it. For daily data pipelines I would take Airflow, Dagster or Prefect."],
  ["t", "Why are `.s()` and `.si()` different, and which mistake is typical?", "Both describe a call without making it. With `.s()` the result of the previous task is put in front of the own arguments, which is what you want when passing something on: `resize.s(800)` becomes `resize(path, 800)`. With `.si()` the signature is immutable and gets nothing. The typical mistake is a notification at the end of a chain with `.s(17)`; it then receives two arguments and fails with a TypeError, and this only in the worker. I use `.si()` as the default for everything that does not need the previous result."],
  ["t", "A regular job was started twice at the same time. Which causes and which protections do you know?", "Causes: two copies of beat, for example by scaling or during a release; workers with `--beat` in several copies; a job that takes longer than its interval; or the broker has delivered a message twice, since the visibility timeout was too short. Protections: exactly one beat with the strategy of stopping first; `expires` for the message, so that old ones do not pile up; a lock with an expiry time; and as the last net a unique key in the database per matter and day. Only the last one protects against all causes, therefore I never leave it out."],
  ["c", "Chain, group and chord", "Write `run(flow, value=None)`. `flow` is a list of steps. A step is a function (it gets the previous result as its only argument) or a tuple of functions: a group; each gets the previous result, and the result is the list in this order. An empty tuple gives []. If a function raises, stop and return `(\"failed\", index of the step, exception)`; the other functions of the same group are still called. Otherwise return `(\"ok\", result)`.", `def run(flow, value=None):
    for step in flow:
        value = step(value)
    return ("ok", value)`, `calls = []
def note(name, result):
    def f(x):
        calls.append(name)
        if isinstance(result, Exception): raise result
        return result(x) if callable(result) else result
    return f
assert run([lambda x: x + 1, (lambda x: x * 2, lambda x: x * 3), sum], 1) == ("ok", 10)
assert run([]) == ("ok", None) and run([()], 5) == ("ok", []) and run([lambda x: x], 5) == ("ok", 5)
err = ValueError("no")
got = run([note("a", 1), (note("b", err), note("c", 2)), note("d", 3)])
assert got == ("failed", 1, err), got
assert calls == ["a", "b", "c"], calls
assert run([note("x", err)])[1] == 0`, `def run(flow, value=None):
    for index, step in enumerate(flow):
        group = isinstance(step, tuple)
        results, error = [], None
        for func in step if group else (step,):
            try:
                results.append(func(value))
            except Exception as e:
                error = error or e
        if error:
            return ("failed", index, error)
        value = results if group else results[0]
    return ("ok", value)`],
  ["c", "Which jobs are due?", "Write `due(schedule, last_run, now)`. `schedule` maps names to an interval in seconds. `last_run` maps names to the time of the last start (missing: never). Return the sorted list of due jobs (never started, or at least the interval ago), and enter `now` in `last_run` for them. A job that has missed several intervals is started only once. If `now` lies before the last run (the clock was set back), the job is due.", `def due(schedule, last_run, now):
    return sorted(schedule)`, `S, last = {"sync": 300, "report": 3600}, {}
assert due(S, last, 1000) == ["report", "sync"] and last == {"sync": 1000, "report": 1000}
assert due(S, last, 1299) == [] and due(S, last, 1300) == ["sync"]
assert last == {"sync": 1300, "report": 1000}
assert due(S, last, 9999) == ["report", "sync"] and due(S, last, 10000) == []
assert due(S, last, 500) == ["report", "sync"] and last["sync"] == 500
assert due({}, last, 1) == []`, `def due(schedule, last_run, now):
    jobs = []
    for name, interval in schedule.items():
        last = last_run.get(name)
        if last is None or now < last or now - last >= interval:
            last_run[name] = now
            jobs.append(name)
    return sorted(jobs)`],
  ["c", "Work in pages", "Write `pages(fetch, size)`, a generator. `fetch(after, limit)` returns at most `limit` rows (dictionaries with \"id\") with an id greater than `after`, sorted by id. Yield lists of ids, page by page, until everything has been read. Begin with `after=0`. If a page is not full, no further query may follow. Do not read ahead: a page is queried only when it is asked for.", `def pages(fetch, size):
    yield [row["id"] for row in fetch(0, size)]`, `def table(ids):
    asked = []
    def fetch(after, limit):
        asked.append(after)
        return [{"id": i} for i in ids if i > after][:limit]
    return fetch, asked
fetch, asked = table([2, 3, 5, 8, 13])
assert list(pages(fetch, 2)) == [[2, 3], [5, 8], [13]] and asked == [0, 3, 8], asked
fetch, asked = table([1, 2])
assert list(pages(fetch, 2)) == [[1, 2]] and asked == [0, 2]
fetch, asked = table([])
assert list(pages(fetch, 2)) == [] and asked == [0]
fetch, asked = table(range(1, 100))
g = pages(fetch, 10); next(g)
assert asked == [0], "do not read ahead"`, `def pages(fetch, size):
    after = 0
    while True:
        ids = [row["id"] for row in fetch(after, size)]
        if ids:
            yield ids
            after = ids[-1]
        if len(ids) < size:
            return`],
],
/* == end celery-workflows == */
/* == rq-dramatiq-arq == */
'rq-dramatiq-arq': [
  ["m", "How does an RQ worker run a job?", ["In a new process that ends afterwards","In a thread of the web app","In an event loop","In one of eight threads"], 0, "Slow to start but clean: no leaks and no left-over state."],
  ["m", "Which brokers can RQ use?", ["RabbitMQ and Redis","Redis or Valkey","Kafka","Any database"], 1, "That is part of its simplicity."],
  ["m", "A job in RQ takes five minutes and is aborted with a timeout. Why?", ["Redis allows only three minutes","The worker has too little memory","The default `job_timeout` is 180 seconds","RQ jobs must be async"], 2, "Set `job_timeout` or `default_timeout`."],
  ["m", "What does Dramatiq do by default if a worker dies during a task?", ["The task is lost","It counts as failed","An administrator gets a mail","The message is delivered again, as it is confirmed only after the work"], 3, "In Celery that is `acks_late`, and it is off by default."],
  ["m", "What does a Dramatiq user have to consider from the first day?", ["Tasks are repeated automatically, so they must be idempotent","Tasks must be async","Only one worker is allowed","Results are always stored"], 0, "Up to twenty retries are on by default."],
  ["m", "Which statement about ARQ is right?", ["It is the newest of the queues","It is in maintenance mode: corrections only","It works with RabbitMQ","It uses one process per job"], 1, "For new async projects look at Taskiq."],
  ["m", "What is the advantage of an async worker with many waiting tasks?", ["It uses all cores","It needs no broker","One process runs hundreds of them at the same time","Tasks cannot fail"], 2, "It has no advantage for computing."],
  ["m", "An async worker suddenly does nothing for ten seconds. What is the most probable cause?", ["Too many `await`","The semaphore is too large","The broker is too fast","A task makes a blocking call, such as `time.sleep(10)`"], 3, "All tasks share one loop."],
  ["m", "What does `SKIP LOCKED` do?", ["Rows locked by others are passed over instead of waited for","It removes all locks","It skips the transaction","It locks the whole table"], 0, "So ten workers get ten different rows."],
  ["m", "What is the great advantage of a jobs table in the same database?", ["It is faster than Redis","Order and job are stored in one transaction","It needs no index","It works without a worker"], 1, "Neither “sent before the commit” nor an outbox is a subject any more."],
  ["m", "What happens to a row locked by `FOR UPDATE` if the worker’s connection breaks?", ["It stays locked for ever","It is deleted","The transaction is rolled back and the row is free again","It counts as finished"], 2, "The database does the hard part."],
  ["m", "Why is a queue made from `LPUSH` and `BRPOP` risky?", ["Redis lists are limited to 100 entries","BRPOP is slow","The order is random","BRPOP removes the message before the work. If the worker dies, it is gone"], 3, "Use streams with confirmation or a finished library."],
  ["m", "A comparison shows that queue A manages 20,000 empty tasks per second and B 3,000. Your tasks take one second. What follows?", ["Hardly anything","A is seven times better for you","B loses tasks","You need seven times as many workers with B"], 0, "The cost of the queue disappears beside the task."],
  ["m", "Which serialisation does RQ use by default, and what follows?", ["JSON, so only simple types are allowed","pickle, so nobody else may write into this Redis","XML","None, the function runs at once"], 1, "There is a JSONSerializer as an alternative."],
  ["m", "Which question is the most useful when comparing queues?", ["How many stars does it have?","How many brokers does it support?","What happens without any setting if a worker dies?","Is it written in Rust?"], 2, "Then: exceptions, hanging tasks, failed ones."],
  ["m", "Which choice fits a FastAPI service whose tasks only call other services with `await`?", ["RQ","Celery with prefork","A cron job","Taskiq"], 3, "One loop, shared clients. Pin the version, since it is still 0.x."],
  ["m", "Which choice fits a Django shop with PostgreSQL, no broker, and a few thousand jobs a day?", ["A table with SKIP LOCKED or Procrastinate","Kafka","Temporal","Celery with RabbitMQ and ten queues"], 0, "The smallest tool that suffices."],
  ["m", "How do you keep the change to another queue easy?", ["By using all its features","Tasks are thin shells around normal functions","With one large task","By never testing it"], 1, "Then only the shell is exchanged."],
  ["m", "You move from Celery to Dramatiq. What is forgotten most easily?", ["The names of the functions","The Python version","Regular jobs of beat and messages with a countdown","The colour of Flower"], 2, "So look before switching off what is still waiting."],
  ["m", "What does Dramatiq use for time limits, retries and metrics?", ["Beat","Decorators from Celery","A second broker","Middleware"], 3, "You can write your own ones too."],
  ["o", `import math
def seconds(jobs, each, at_once): return math.ceil(jobs / at_once) * each
print(seconds(300, 2, 8), seconds(300, 2, 100))`, ["76 6","75 6","600 600","38 3"], 0, "38 rounds with eight processes, three rounds in an async worker with a hundred at once."],
  ["o", `queue = ["a", "b"]
def brpop(): return queue.pop(0)

message = brpop()
crashed = True
if not crashed:
    print("done", message)
print(queue)`, ["['a', 'b']","['b']","['b', 'a']","[]"], 1, "“a” is gone and nobody knows of it. That is the self-made Redis list."],
  ["o", `rows = [{"id": 1, "locked": True}, {"id": 2, "locked": False}, {"id": 3, "locked": False}]
def take():
    for row in rows:
        if not row["locked"]:
            row["locked"] = True
            return row["id"]

print(take(), take(), take())`, ["1 2 3","2 2 2","2 3 None","1 2 None"], 2, "SKIP LOCKED: the locked row is passed over, and everybody gets a different one."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE orders (id)"); db.execute("CREATE TABLE jobs (id)")
db.execute("BEGIN")
db.execute("INSERT INTO orders VALUES (17)"); db.execute("INSERT INTO jobs VALUES (17)")
db.execute("ROLLBACK")
print(*(db.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for t in ("orders", "jobs")))`, ["1 1","0 1","1 0","0 0"], 3, "Both or neither. A mail about an order that does not exist is impossible."],
  ["o", `defaults = {"celery": None, "rq": 180, "dramatiq": 600}
report = 300
print([name for name, limit in defaults.items() if limit and report > limit])`, ["['rq']","['rq', 'dramatiq']","['celery', 'rq']","[]"], 0, "A report of five minutes is ended in RQ unless you raise the limit."],
  ["o", `def queue_cost(per_message_ms, task_ms, n=1000):
    return round((per_message_ms + task_ms) * n / 1000, 1)

print(queue_cost(0.2, 1000), queue_cost(2, 1000))`, ["0.2 2.0","1000.2 1002.0","1200.0 3000.0","1000.0 10000.0"], 1, "A queue ten times faster saves 0.2 percent here."],
  ["o", `def shell(func, log):
    def task(*args):
        log.append(args)
        return func(*args)
    return task

def send(order_id): return f"sent {order_id}"
a, b = [], []
celery_task, dramatiq_task = shell(send, a), shell(send, b)
print(celery_task(17) == dramatiq_task(17), a == b == [(17,)])`, ["True False","False True","True True","False False"], 2, "Two shells, one logic. That makes changing easy."],
  ["o", `switch = {"thumbnail": "new"}
def target(name): return switch.get(name, "old")
print(target("thumbnail"), target("payment"))`, ["new new","old old","old new","new old"], 3, "Kind by kind: what is not in the switch stays with the old system."],
  ["o", `attempts = []
def run(func, max_retries):
    for attempt in range(max_retries + 1):
        try:
            return func()
        except ConnectionError:
            attempts.append(attempt)
    return "dead letter"

def down(): raise ConnectionError
print(run(down, 0), run(down, 3), len(attempts))`, ["dead letter dead letter 5","dead letter dead letter 3","None dead letter 4","dead letter dead letter 4"], 0, "One attempt without retries, and four with three retries."],
  ["o", `import pickle
class Evil:
    def __reduce__(self):
        return (str.upper, ("code has run",))

print(pickle.loads(pickle.dumps(Evil())))`, ["<__main__.Evil object>","CODE HAS RUN","code has run","PicklingError"], 1, "When loading, pickle calls whatever stands in the data. So nobody else may write into the Redis of RQ."],
  ["o", `jobs = [("report", 0, 5), ("mail", 0, 1), ("mail", 1, 1)]   # name, priority, seconds
def finish(order):
    now, ends = 0, {}
    for name, _, seconds in order:
        now += seconds
        ends.setdefault(name, []).append(now)
    return ends["mail"]

print(finish(jobs), finish(sorted(jobs, key=lambda j: j[2])))`, ["[1, 2] [1, 2]","[5, 6] [1, 2]","[6, 7] [1, 2]","[6, 7] [6, 7]"], 2, "One long job in front makes all short ones wait. Two queues with their own workers are better than sorting."],
  ["o", `lease, now = 60, 100
jobs = {1: ("running", 30), 2: ("running", 80), 3: ("done", 0)}
free = [i for i, (state, since) in jobs.items() if state == "running" and now - since > lease]
print(free)`, ["[1, 2]","[]","[1, 3]","[1]"], 3, "Job 1 has been “running” for 70 seconds: its worker is probably dead, so it may be taken again."],
  ["t", "Compare RQ, Dramatiq and Celery in a few sentences.", "All three run functions in other processes through a broker. RQ is the simplest: any function, only Redis or Valkey, a new process per job, hardly any settings, no retries unless ordered. Dramatiq works with RabbitMQ or Redis and has the safest defaults: confirmation after the work, retries with backoff, time limits and dead letters, all without a setting. Celery can do the most, workflows, routing, beat, many brokers, and is the most widespread, but you have to know its defaults, for example that it confirms before the work. For small things I take RQ or Dramatiq, for large landscapes Celery."],
  ["t", "When is a table in the database the better queue?", "If a relational database is there anyway, the number of jobs lies in the area of thousands or some hundred thousand a day, and the jobs belong to data in this database. Then I store the job in the same transaction as the order, and the problems of sending before the commit and of the outbox disappear. A worker takes a row with `FOR UPDATE SKIP LOCKED`, so nobody waits and dead workers release their row. I can query and repair everything with SQL. The limits are very high rates, many consumers of one event, and long jobs that hold a transaction open; those I mark as running with a time."],
  ["t", "What do you look at when you compare task queues?", "At failures and defaults. When is a message confirmed? What happens if a worker dies, a function raises, or hangs? What is repeated, how often and with which pauses, and where do the failed ones end up? Then at operation: which broker, which tools for looking and measuring, what happens at a deployment. Then at the project: last release, number of maintainers, open errors about lost tasks. The number of empty tasks per second interests me hardly at all, as my tasks take much longer than the queue. In the end I kill a worker in the test and see what happens."],
  ["t", "Your code is async. How do you run background tasks?", "If the tasks mostly wait, I use an async worker such as Taskiq: one loop runs many at the same time, and HTTP client and database pool are opened once and shared. I pay attention to a broker that confirms, for example Redis Streams, and add retries, which are not on by default. Blocking calls and computing go into threads or processes, since they would stop all others. With Celery I would have to call `asyncio.run` in each task and would lose the shared connections. ARQ I would not choose for new things, as it is only being maintained."],
  ["t", "Why should you not build a queue yourself from a Redis list?", "It works at once and has a hole: BRPOP takes the message out before the work begins. If the worker dies, it is gone without a trace. To close it, I need a second list for things in work, a clock that finds abandoned ones, a counter for attempts, delays, a place for the failed ones, limits, and something to look at all this. That is a library, only untested and known to one person. Redis Streams have confirmations, but there too much remains to be done. If it has to be home-made, then a table with SKIP LOCKED, since the database does the hardest part."],
  ["t", "How do you move from one task queue to another in operation?", "First I make sure that the logic is in normal, idempotent functions and that the old tasks are only shells. Then I add shells for the new system and start its workers, while the old ones go on. A switch per kind of task decides where it is sent; I begin with something harmless and move the critical things last. The key in the database prevents doubles even between both systems. When nothing is sent to the old one any more, I check its queues, delayed messages and regular jobs, and only then switch it off. At any time I can go back with the switch."],
  ["t", "What are safe defaults for a task queue in your opinion?", "Confirmation after the work, since a doubled execution can be caught by an idempotent task, but a lost one cannot. A time limit, so that a hanging call does not block a worker for ever. A limited number of retries with growing and random pauses for errors that can pass. A place for what has failed for good, with a long enough storage time. Data as JSON and not as pickle. And a loud message if a task is unknown. Dramatiq comes close to this without a setting; in Celery I set these values in each project first of all."],
  ["t", "Processes, threads or async for workers: how do you decide?", "By what the task does. If it computes, such as making PDFs or scaling pictures, I need processes because of the GIL, about as many as there are cores. If it waits in synchronous libraries, threads are good: eight or more per process, as in Dramatiq. If it waits in async code, a loop can carry hundreds. Isolation also counts: a library that leaks memory or crashes is best run in a process that is replaced, as RQ does for each job. Mixed work I divide into queues, each with a suitable worker, so that they do not hinder each other."],
  ["t", "How would you explain in an interview why you chose your queue?", "With the situation, the reason, the limit and the way out. For example: we had PostgreSQL, about 5,000 jobs a day and two developers. The jobs had to be stored together with the order, so a table with SKIP LOCKED was the smallest solution; we saved a broker and an outbox. We know the limit: with thousands of jobs per second or complicated workflows we would change. As the tasks are normal functions with thin shells, that would be a matter of days. And I would say what we measured: the age of the oldest job and the number of failed ones."],
  ["t", "What happens in Dramatiq to a message that keeps failing, compared with Celery and RQ?", "Dramatiq repeats it by default up to twenty times with growing pauses, which can last for days, and then moves it into the dead-letter queue, where it lies for a week. So a temporary failure heals itself, but a programming error also runs twenty times, and therefore I limit the retries or name with `throws` and `retry_when` what is not to be repeated. In Celery the task is marked as failed at the first exception if I have not set anything, and only a log line remains. RQ puts it into the FailedJobRegistry, from where I can start it again by hand."],
  ["c", "A queue as a table", "Write the class `JobTable(lease=60, max_attempts=3)`. `add(name, run_at=0)` returns an id (1, 2 …). `take(now)` returns the id of the due job with the smallest `run_at` (then the smallest id) and marks it as running, or None. A running job is due again `lease` seconds after it was taken. `done(id)` finishes it. `fail(id, now)` makes it due again at `now + 10 * attempts`, or finally failed after `max_attempts` attempts. A job that was taken `max_attempts` times and whose lease has run out counts as failed too. `state(id)`: \"ready\", \"running\", \"done\", \"failed\".", `class JobTable:
    def __init__(self, lease=60, max_attempts=3):
        self.jobs = []
    def add(self, name, run_at=0):
        self.jobs.append(name)
        return len(self.jobs)
    def take(self, now):
        return 1 if self.jobs else None
    def done(self, id): pass
    def fail(self, id, now): pass
    def state(self, id): return "ready"`, `t = JobTable()
a, b, c = t.add("a", 5), t.add("b"), t.add("c")
assert (a, b, c) == (1, 2, 3)
assert t.take(0) == 2 and t.take(0) == 3 and t.take(0) is None
assert t.state(2) == "running" and t.state(1) == "ready" and t.take(5) == 1
t.done(2); t.done(1)
assert t.state(2) == "done" and t.take(59) is None
assert t.take(60) == 3, "the lease has run out, the worker is dead"
t.fail(3, 70)
assert t.state(3) == "ready" and t.take(89) is None and t.take(90) == 3
t.fail(3, 100)
assert t.state(3) == "failed" and t.take(10**6) is None
p = JobTable(lease=10, max_attempts=2); x = p.add("poison")
assert p.take(0) == x and p.take(10) == x and p.take(20) is None and p.state(x) == "failed", "poison job"`, `class JobTable:
    def __init__(self, lease=60, max_attempts=3):
        self.lease, self.max, self.jobs = lease, max_attempts, {}

    def add(self, name, run_at=0):
        id = len(self.jobs) + 1
        self.jobs[id] = {"name": name, "due": run_at, "state": "ready", "attempts": 0}
        return id

    def take(self, now):
        due = sorted((job["due"], id) for id, job in self.jobs.items()
                     if job["state"] in ("ready", "running") and job["due"] <= now)
        for _, id in due:
            job = self.jobs[id]
            if job["attempts"] >= self.max:
                job["state"] = "failed"
                continue
            job.update(state="running", attempts=job["attempts"] + 1, due=now + self.lease)
            return id
        return None

    def done(self, id):
        self.jobs[id]["state"] = "done"

    def fail(self, id, now):
        job = self.jobs[id]
        job["state"] = "failed" if job["attempts"] >= self.max else "ready"
        job["due"] = now + 10 * job["attempts"]

    def state(self, id):
        return self.jobs[id]["state"]`],
  ["c", "Middleware", "Write the class `Broker(middleware=())`. `actor(func)` registers a function under its name and returns it. `process(name, *args)` runs it: first `before(name, args)` of each middleware in order, then the function, then `after(name, result, error)` in **reverse** order; `result` is None if there was an error, and `error` is None if not. If a `before` raises `Skip`, the function does not run, no further `before` is called, and only the middlewares whose `before` succeeded get `after(name, None, None)`. Middlewares can lack either method. Return the result; an error of the function is raised again after all `after` calls.", `class Skip(Exception): ...

class Broker:
    def __init__(self, middleware=()):
        self.middleware, self.actors = list(middleware), {}
    def actor(self, func):
        self.actors[func.__name__] = func
        return func
    def process(self, name, *args):
        return self.actors[name](*args)`, `log = []
class M:
    def __init__(self, tag, skip=False): self.tag, self.skip = tag, skip
    def before(self, name, args):
        if self.skip: raise Skip
        log.append(f"{self.tag}+{name}{args}")
    def after(self, name, result, error): log.append(f"{self.tag}-{result}{type(error).__name__ if error else ''}")
class OnlyAfter:
    def after(self, name, result, error): log.append("o")
b = Broker([M("a"), OnlyAfter(), M("b")])
@b.actor
def double(x): return x * 2
@b.actor
def bad(): raise ValueError
assert double(2) == 4 and b.process("double", 4) == 8
assert log == ["a+double(4,)", "b+double(4,)", "b-8", "o", "a-8"], log
log.clear()
try: b.process("bad"); raise SystemExit("must raise")
except ValueError: pass
assert log == ["a+bad()", "b+bad()", "b-NoneValueError", "o", "a-NoneValueError"], log
log.clear()
s = Broker([M("a"), M("s", skip=True), M("c")]); s.actor(double)
assert s.process("double", 1) is None and log == ["a+double(1,)", "a-None"], log`, `class Skip(Exception): ...

class Broker:
    def __init__(self, middleware=()):
        self.middleware, self.actors = list(middleware), {}

    def actor(self, func):
        self.actors[func.__name__] = func
        return func

    def process(self, name, *args):
        entered, result, error = [], None, None
        try:
            for m in self.middleware:
                if hasattr(m, "before"):
                    m.before(name, args)
                entered.append(m)
        except Skip:
            pass
        else:
            try:
                result = self.actors[name](*args)
            except Exception as e:
                error = e
        for m in reversed(entered):
            if hasattr(m, "after"):
                m.after(name, result, error)
        if error:
            raise error
        return result`],
  ["c", "Which queue fits?", "Write `recommend(needs)`. `needs` is a set of words. Check in this order: \"days\" or \"undo\" → \"temporal\"; \"workflows\" or \"rabbitmq\" together with \"many teams\" → \"celery\" (\"workflows\" alone is also celery); \"async\" → \"taskiq\"; \"postgres\" without \"redis\" → \"table\"; \"no loss\" → \"dramatiq\"; \"redis\" → \"rq\"; otherwise \"ask more\". Return a tuple (tool, list of the needs that led to it, sorted).", `def recommend(needs):
    return ("celery", sorted(needs))`, `assert recommend({"days", "async"}) == ("temporal", ["days"])
assert recommend({"undo", "days", "redis"}) == ("temporal", ["days", "undo"])
assert recommend({"workflows", "redis"}) == ("celery", ["workflows"])
assert recommend({"rabbitmq", "many teams"}) == ("celery", ["many teams", "rabbitmq"])
assert recommend({"rabbitmq", "no loss"}) == ("dramatiq", ["no loss"])
assert recommend({"async", "postgres"}) == ("taskiq", ["async"])
assert recommend({"postgres"}) == ("table", ["postgres"])
assert recommend({"postgres", "redis"}) == ("rq", ["redis"])
assert recommend({"redis", "no loss"}) == ("dramatiq", ["no loss"]) and recommend({"fast"}) == ("ask more", []) == recommend(set())`, `def recommend(needs):
    if found := needs & {"days", "undo"}:
        return "temporal", sorted(found)
    if "workflows" in needs:
        return "celery", ["workflows"]
    if {"rabbitmq", "many teams"} <= needs:
        return "celery", ["many teams", "rabbitmq"]
    if "async" in needs:
        return "taskiq", ["async"]
    if "postgres" in needs and "redis" not in needs:
        return "table", ["postgres"]
    if "no loss" in needs:
        return "dramatiq", ["no loss"]
    if "redis" in needs:
        return "rq", ["redis"]
    return "ask more", []`],
],
/* == end rq-dramatiq-arq == */
/* == kafka-python == */
'kafka-python': [
  ["m", "What happens to an event after a consumer has read it?", ["Nothing, it stays until the retention deletes it","It is deleted","It moves to another partition","It is locked for one hour"], 0, "Reading only moves the position of the group."],
  ["m", "Within which limits does Kafka keep the order?", ["Within a topic","Within a partition","Within a consumer group","Within a minute"], 1, "So choose a key for which the order matters."],
  ["m", "How does the producer choose the partition of an event with a key?", ["At random","The one with the fewest events","Hash of the key modulo number of partitions","The consumer decides"], 2, "The same key, the same partition, as long as the number stays the same."],
  ["m", "What is dangerous about raising the number of partitions later?", ["All events are deleted","Consumers must be rewritten","It is not possible","The same key can land in another partition from then on, which breaks the order at that moment"], 3, "So begin with a sufficient number."],
  ["m", "A topic has 4 partitions. How many consumers of a normal group can work at the same time at most?", ["4","1","8","Any number"], 0, "Further ones are idle. Share groups lift this limit."],
  ["m", "Two services with different `group.id` read the same topic. What does each get?", ["Half of the events","All events","Only those with its key","Only the first gets something"], 1, "Each group has its own positions."],
  ["m", "`producer.produce(…)` returned without an exception, and the program ended. Where is the event?", ["Safely in Kafka","In the dead-letter topic","Probably lost: it was still in the buffer","With the consumer"], 2, "`flush()` before the end, and a delivery callback."],
  ["m", "What does `acks=all` mean?", ["All consumers have read it","All topics have got it","The producer waits for all partitions","The leader answers only when the copies that are in sync have the event"], 3, "Together with `min.insync.replicas=2` at least two servers have it."],
  ["m", "What is wrong with the default auto commit?", ["It confirms events that were given out but perhaps not processed yet","It never commits","It is too slow","It works only with one partition"], 0, "After a crash these events are skipped."],
  ["m", "You have processed the event with offset 41. Which number do you commit?", ["41","42","40","0"], 1, "The committed number is the next one to be read."],
  ["m", "Between two calls of `poll` pass seven minutes. What happens with the defaults?", ["Nothing","The events are deleted","The consumer counts as dead, and its partitions go to others","The broker stops"], 2, "`max.poll.interval.ms` is five minutes. Use smaller batches."],
  ["m", "What do you do in `on_revoke`?", ["Close the producer","Start a new consumer","Delete the topic","Commit what has been finished, before somebody else gets the partition"], 3, "Otherwise the successor repeats it."],
  ["m", "An event contains broken JSON, and the consumer restarts for ever at the same place. What is the solution?", ["Write it into a dead-letter topic, commit, and go on","More partitions","`acks=0`","Another group.id at each start"], 0, "Kafka itself cannot put aside a single event in a normal group."],
  ["m", "The database is down. Why is it wrong to put failing events into the dead-letter topic?", ["The topic is too small","All events would land there, although nothing is wrong with them","Kafka does not allow it","The key gets lost"], 1, "Wait and repeat, since the next event would fail as well."],
  ["m", "What does “exactly once” in Kafka cover?", ["Mails and payments too","Every consumer automatically","Reading from Kafka and writing to Kafka in one transaction","Only producers without a key"], 2, "For everything outside you need idempotence."],
  ["m", "What does `cleanup.policy=compact` keep?", ["The last seven days","The first event of each key","Only events with a schema","At least the last event of each key"], 3, "Right for “current state of each customer”. An empty value deletes the key."],
  ["m", "What is the lag of a group?", ["The distance between the end of the log and its position","The time a rebalance takes","The number of failed events","The size of the buffer in the producer"], 0, "Per partition. In seconds it is easiest to understand."],
  ["m", "The lag grows in only one of twelve partitions. What do you suspect?", ["Too few consumers","A stuck event or a key with far too many events","Too short a retention","Too many partitions"], 1, "More consumers do not help here."],
  ["m", "What do share groups (Kafka 4.2) offer?", ["Strict order over the whole topic","Reading without a server","Several consumers per partition with confirmation of single events","Free storage"], 2, "A queue on top of the log. In return the order is given up."],
  ["m", "A new group with `auto.offset.reset=latest` reads nothing old. Why?", ["The old events were deleted","latest is only for tests","The key is missing","Without a stored position it starts at the end"], 3, "`earliest` starts at the beginning. Both apply only when no position is stored."],
  ["o", `import zlib
part = lambda key, n: zlib.crc32(key.encode()) % n
print(part("order-17", 3) == part("order-17", 3), len({part(f"order-{i}", 3) for i in range(100)}))`, ["True 3","False 3","True 100","True 1"], 0, "The same key always lands in the same one, and many keys are spread over all."],
  ["o", `def assign(partitions, consumers):
    return {c: [p for p in range(partitions) if p % consumers == c] for c in range(consumers)}

print([len(ps) for ps in assign(3, 2).values()], [len(ps) for ps in assign(3, 5).values()])`, ["[2, 1] [1, 1, 1, 1, 1]","[2, 1] [1, 1, 1, 0, 0]","[3, 3] [3, 3, 3, 3, 3]","[1, 2] [0, 0, 1, 1, 1]"], 1, "Five consumers, three partitions: two are idle."],
  ["o", `log, committed, done = ["a", "b", "c"], 0, []
def run(crash_at=None, commit_first=True):
    global committed
    for offset in range(committed, len(log)):
        if commit_first: committed = offset + 1
        if log[offset] == crash_at: return
        done.append(log[offset])
        if not commit_first: committed = offset + 1

run(crash_at="b"); run()
print(done)`, ["['a', 'b', 'c']","['a', 'b', 'b', 'c']","['a', 'c']","['a']"], 2, "Committed before the work: b is skipped for ever."],
  ["o", `log, committed, done = ["a", "b", "c"], 0, []
for attempt in range(2):
    for offset in range(committed, len(log)):
        done.append(log[offset])
        if attempt == 0 and log[offset] == "b":
            break                       # crash after the work, before the commit
        committed = offset + 1
print(done)`, ["['a', 'b', 'c']","['a', 'c']","['a', 'b', 'a', 'b', 'c']","['a', 'b', 'b', 'c']"], 3, "At least once: b comes twice. So the processing must be idempotent."],
  ["o", `events = [("k1", 1), ("k2", 5), ("k1", 2), ("k2", None), ("k1", 3)]
state = {}
for key, value in events:
    if value is None: state.pop(key, None)
    else: state[key] = value
print(state)`, ["{'k1': 3}","{'k1': 3, 'k2': None}","{'k1': 1, 'k2': 5}","{'k1': 3, 'k2': 5}"], 0, "Compaction: the last value per key counts, and an empty one deletes."],
  ["o", `end = {0: 120, 1: 95, 2: 300}
position = {0: 118, 1: 95, 2: 100}
lag = {p: end[p] - position[p] for p in end}
print(sum(lag.values()), max(lag, key=lag.get))`, ["202 0","202 2","515 2","200 1"], 1, "Nearly everything is in partition 2. Look there for a stuck event or a hot key."],
  ["o", `import json
dead, done = [], []
for offset, raw in enumerate(['{"id": 1}', '{broken', '{"id": 3}']):
    try:
        done.append(json.loads(raw)["id"])
    except ValueError:
        dead.append(offset)
print(done, dead)`, ["[1] [1, 2]","[1, 3] ['{broken']","[1, 3] [1]","[1] [1]"], 2, "Put aside with its origin and go on. Otherwise event 3 would wait for ever."],
  ["o", `buffer, broker = [], []
def produce(event): buffer.append(event)
def flush():
    broker.extend(buffer); buffer.clear()

produce("a"); produce("b"); flush(); produce("c")
print(broker, len(buffer))`, ["['a', 'b', 'c'] 0","[] 3","['a', 'b', 'c'] 1","['a', 'b'] 1"], 3, "If the program ends now, c is lost, without an exception."],
  ["o", `db = {"sales": 0, "offset": 0}
log = [10, 20, 30]
def process(crash_before_commit):
    for offset in range(db["offset"], len(log)):
        change = {"sales": db["sales"] + log[offset], "offset": offset + 1}
        if crash_before_commit and offset == 1: return
        db.update(change)               # one transaction

process(True); process(False)
print(db)`, ["{'sales': 60, 'offset': 3}","{'sales': 80, 'offset': 3}","{'sales': 40, 'offset': 3}","{'sales': 60, 'offset': 2}"], 0, "Result and position in one transaction: nothing doubled and nothing missing."],
  ["o", `events = [("17", "placed"), ("18", "placed"), ("17", "paid"), ("17", "cancelled")]
logs = {0: [], 1: []}
for key, what in events:
    logs[int(key) % 2].append(f"{key} {what}")
print(logs[1])`, ["['17 placed', '18 placed', '17 paid', '17 cancelled']","['17 placed', '17 paid', '17 cancelled']","['18 placed']","['17 cancelled']"], 1, "All events of order 17 in one partition, in their order."],
  ["o", `retention, now = 7, 100
log = [(offset, 90 + offset) for offset in range(10)]      # (offset, day)
kept = [offset for offset, day in log if now - day <= retention]
position = 1
print(kept[0], kept[0] - position)`, ["0 0","1 0","3 2","7 6"], 2, "The group stood at 1, but the log now begins at 3: two events were deleted unread."],
  ["o", `processing_ms, batch, limit_ms = 700, 500, 300_000
print(processing_ms * batch > limit_ms, limit_ms // processing_ms)`, ["False 428","True 500","False 600","True 428"], 3, "350 seconds for a batch is more than max.poll.interval.ms. At most 428 events fit, better far fewer."],
  ["t", "Explain topic, partition, offset and key with an example.", "The topic orders is a log of events, divided into, say, twelve partitions that lie on several servers. Each partition is a sequence to which only something is appended, and each event has a number in it, the offset. The producer gives the order number as key; its hash decides the partition, so all events of one order are in the same one and in the right order. Between partitions there is no order. A consumer group remembers for each partition the next offset it has to read. Because of this it can go on after a restart, and also go back and read again."],
  ["t", "When do you commit offsets, and what are the consequences of the possible choices?", "The default commits every few seconds what poll has given out. If the process dies before the processing, these events are skipped: at most once. If I commit after the processing, events since the last commit come again after a crash: at least once, so the processing must be idempotent. I switch auto commit off, commit per batch, and when partitions are revoked. A committed number stands for everything before it, so a failed event must have been put aside before I go beyond it. If the result goes into a database, I can store the offset in the same transaction and get an effect that happens exactly once."],
  ["t", "What is a rebalance, what triggers it, and how do you reduce the damage?", "The partitions of a group are divided anew when a consumer joins, leaves, sends no heartbeats, or takes too long between two polls; also when partitions are added. During it reading can stand still, and uncommitted work is done twice. I use the new protocol with `group.protocol=consumer`, or cooperative-sticky, so that only the necessary partitions move. In on_revoke I commit what is finished. I keep batches small enough for max.poll.interval.ms, close consumers properly at a deployment, and use a fixed `group.instance.id` if short restarts should cause no rebalance."],
  ["t", "How do you deal with an event that cannot be processed?", "First I distinguish between broken data and an outage. If the data are broken, repeating is useless, and since a normal group has only one position, the event would block its partition. So I write it into a dead-letter topic with error text and origin, commit and go on. With an alarm and a tool to feed it in again after the repair. If the database is down, every event would fail, so I wait with growing pauses and do not commit. For single temporary errors there are retry topics with delay, but then later events of the same key can overtake, which has to be acceptable."],
  ["t", "What does “exactly once” mean in Kafka, and where does it end?", "With an idempotent producer and transactions a program can read events, write new ones, and commit its offsets, all together or not at all. Readers with read_committed then see each result once. That covers the way from Kafka to Kafka. It ends as soon as something outside happens: a mail, a payment, a row in PostgreSQL. There I need an idempotent receiver, for example a unique event id with ON CONFLICT DO NOTHING, or I store the offset in the same database transaction as the result. In most Python services the second way is simpler than Kafka transactions."],
  ["t", "How do you choose the number of partitions and the key?", "The key follows from the question for what the order matters: order number, customer or device. It should have many values that occur evenly, since one large customer would otherwise make a hot partition. The number of partitions follows from the throughput and from the largest number of consumers I will ever need, since more consumers than partitions are idle. As raising it later moves keys to other partitions, I start with a reserve, often 6 or 12. Too many cost memory and time at a rebalance, so hundreds without a reason are no solution either."],
  ["t", "An event was “sent”, but it is not in the topic. What do you check with confluent-kafka?", "produce only puts it into a buffer. Was flush called before the end of the program, or did the process die before? Was a delivery callback registered, and what did it report; without one, errors remain invisible, and without poll callbacks never run. Then the contents of the callback: message too large, topic unknown, no permission, time limit reached. Then the settings: acks, min.insync.replicas. If it was sent, I look into the right partition with a console consumer, and check whether the reader is perhaps at the wrong position, for example through latest with a new group."],
  ["t", "Which Python client for Kafka do you choose, and why?", "confluent-kafka if throughput, new functions of the broker or the schema registry count. It is based on librdkafka, is fast and well maintained, and has classes for asyncio now. In return it wants some care: callbacks, poll, and errors as values. aiokafka if my service is async anyway and the load is moderate: `async for` over the messages, no extra thread, start and stop in the lifespan of FastAPI. In both cases the processing is a normal function without Kafka, so that I can test it without a broker and could change the client later."],
  ["t", "How do you monitor a consumer group?", "The most important number is the lag per partition, best expressed in time: how old is the event that is being processed. An alarm goes off if it exceeds the promise of the service, for example two minutes. If all partitions grow, the processing is too slow or stands still. If only one does, an event is stuck or one key is too hot. In addition I count processed and failed events, the size of the dead-letter topic, rebalances and the duration of processing. And I compare the lag in time with the retention, because beyond that events are deleted unread."],
  ["t", "A colleague wants to introduce Kafka for sending 2,000 mails a day. What do you say?", "I ask what is wanted from it. Mails are work: they take different lengths of time, fail singly and are to be repeated singly, and afterwards nobody needs them. For that Kafka is awkward, since one position per partition knows no single confirmation, and running a cluster costs time. A task queue or a table with SKIP LOCKED is enough. Kafka would be right if several teams read the same events, want to read them again, or need the order per customer. For the beginning of that a table of events, with readers that remember the last id, does it too, and later we can change."],
  ["c", "A log with groups", "Write the class `Topic(partitions)`. `produce(key, value)` appends to the partition `zlib.crc32(key.encode()) % partitions` and returns `(partition, offset)`. `poll(group, max_events)` returns up to `max_events` events `(partition, offset, value)` from the committed positions on, first from partition 0, then 1 and so on; without a commit the same ones come again. `commit(group, partition, offset)` says that the event with this `offset` has been processed (and all before it); going back is not possible this way. `seek(group, offset)` sets all partitions to this position. `lag(group)` is the number of unprocessed events.", `import zlib

class Topic:
    def __init__(self, partitions):
        self.logs = [[] for _ in range(partitions)]
    def produce(self, key, value):
        self.logs[0].append(value)
        return 0, len(self.logs[0]) - 1
    def poll(self, group, max_events): return []
    def commit(self, group, partition, offset): pass
    def seek(self, group, offset): pass
    def lag(self, group): return 0`, `import zlib
t = Topic(3)
where = lambda k: zlib.crc32(k.encode()) % 3
assert t.produce("a", 1) == (where("a"), 0) and t.produce("a", 2) == (where("a"), 1)
p = where("a")
assert t.poll("g", 10) == [(p, 0, 1), (p, 1, 2)] == t.poll("g", 10), "without a commit the same comes again"
assert t.poll("g", 1) == [(p, 0, 1)] and t.lag("g") == 2
t.commit("g", p, 0)
assert t.poll("g", 10) == [(p, 1, 2)] and t.lag("g") == 1 and t.lag("other") == 2
t.commit("g", p, 1); t.commit("g", p, 0)
assert t.poll("g", 10) == [] and t.lag("g") == 0
t.seek("g", 0)
assert t.lag("g") == 2 and t.poll("g", 5)[0] == (p, 0, 1)
for i in range(30): t.produce(f"k{i}", i)
got = t.poll("new", 100)
assert len(got) == 32 and [x[0] for x in got] == sorted(x[0] for x in got)
t.seek("new", 1000)
assert t.poll("new", 10) == [] and t.lag("new") == 0`, `import zlib
from collections import defaultdict

class Topic:
    def __init__(self, partitions):
        self.logs = [[] for _ in range(partitions)]
        self.positions = defaultdict(lambda: [0] * partitions)

    def produce(self, key, value):
        p = zlib.crc32(key.encode()) % len(self.logs)
        self.logs[p].append(value)
        return p, len(self.logs[p]) - 1

    def poll(self, group, max_events):
        events = [(p, offset, self.logs[p][offset])
                  for p, start in enumerate(self.positions[group])
                  for offset in range(start, len(self.logs[p]))]
        return events[:max_events]

    def commit(self, group, partition, offset):
        positions = self.positions[group]
        positions[partition] = max(positions[partition], offset + 1)

    def seek(self, group, offset):
        self.positions[group] = [min(offset, len(log)) for log in self.logs]

    def lag(self, group):
        return sum(len(log) - at for log, at in zip(self.logs, self.positions[group]))`],
  ["c", "Commit with threads", "Events of a partition are processed in several threads and finish in any order. Write the class `Tracker(start=0)`: `started(offset)` is called in ascending order, `finished(offset)` in any order. `committable()` returns the position that may be committed: the smallest offset that is not finished yet, or, if all are finished, the one after the last started. Offsets can have gaps (after compaction).", `class Tracker:
    def __init__(self, start=0):
        self.position = start
    def started(self, offset): pass
    def finished(self, offset):
        self.position = offset + 1
    def committable(self):
        return self.position`, `t = Tracker(5)
assert t.committable() == 5
for o in (5, 6, 9): t.started(o)
assert t.committable() == 5
t.finished(9); assert t.committable() == 5, "5 and 6 are still running"
t.finished(5); assert t.committable() == 6
t.finished(6); assert t.committable() == 10
t.started(10); assert t.committable() == 10
t.finished(10); assert t.committable() == 11
import random
for seed in range(20):
    t, order = Tracker(), list(range(50))
    for o in order: t.started(o)
    random.Random(seed).shuffle(order)
    left = set(order)
    for o in order:
        t.finished(o); left.discard(o)
        assert t.committable() == (min(left) if left else 50)`, `class Tracker:
    def __init__(self, start=0):
        self.next, self.running = start, {}

    def started(self, offset):
        self.running[offset] = True          # a dict keeps the ascending order
        self.next = offset + 1

    def finished(self, offset):
        del self.running[offset]

    def committable(self):
        return next(iter(self.running), self.next)`],
  ["c", "Data error or outage?", "Write `consume(events, handle, dead, sleep, max_wait=60)`. For each event call `handle(event)`. A `ValueError` means broken data: append `(index, event, text of the error)` to the list `dead` and go on. A `ConnectionError` means an outage: call `sleep(1)`, `sleep(2)`, `sleep(4)` … (at most `max_wait` each) and try the **same** event again until it works; for the next event the pauses begin at 1 again. Return the number of successfully processed events. Other exceptions pass through.", `def consume(events, handle, dead, sleep, max_wait=60):
    for event in events:
        handle(event)
    return len(events)`, `pauses, dead, seen = [], [], []
down = {"b": 3, "d": 1}
def handle(e):
    if down.get(e, 0):
        down[e] -= 1
        raise ConnectionError
    if e == "c": raise ValueError("no json")
    seen.append(e)
assert consume(list("abcde"), handle, dead, pauses.append) == 4
assert seen == list("abde") and pauses == [1, 2, 4, 1], (seen, pauses)
assert dead == [(2, "c", "no json")]
down = {"x": 9}; pauses.clear()
assert consume(["x"], handle, dead, pauses.append) == 1 and pauses == [1, 2, 4, 8, 16, 32, 60, 60, 60]
def bug(e): raise KeyError(e)
try: consume(["x"], bug, dead, pauses.append)
except KeyError: pass
else: raise SystemExit("a KeyError must pass through")
assert consume([], handle, dead, pauses.append) == 0`, `def consume(events, handle, dead, sleep, max_wait=60):
    done = 0
    for index, event in enumerate(events):
        pause = 1
        while True:
            try:
                handle(event)
                done += 1
            except ConnectionError:
                sleep(min(pause, max_wait))
                pause *= 2
                continue
            except ValueError as error:
                dead.append((index, event, str(error)))
            break
    return done`],
],
/* == end kafka-python == */
/* == temporal-workflows == */
'temporal-workflows': [
  ["m", "What does a durable workflow system store in order to survive a crash?", ["The history of steps with their results","A copy of the process memory","The source code of the workflow","Nothing, it starts from the beginning"], 0, "From the history the function is brought to the same state again."],
  ["m", "What happens during a replay when the function reaches a finished activity?", ["The activity is executed again","Its stored result is returned at once","The activity is skipped and returns None","The workflow waits for the server"], 1, "So the known part passes in milliseconds."],
  ["m", "What belongs in a workflow and not in an activity?", ["Sending a mail","A query to the database","The decision which step comes next","A call to the payment provider"], 2, "The workflow plans, and activities act."],
  ["m", "Which of these is allowed in Temporal workflow code?", ["`random.random()`","`requests.get(…)`","`datetime.now()`","`workflow.now()`"], 3, "It returns the time from the history, which is the same at each replay."],
  ["m", "Why is going through a `set` in a workflow a problem?", ["Its order can differ between two processes","Sets are too slow","Sets cannot be stored as JSON","Sets are not allowed in async functions"], 0, "Then the replay would call the activities in another order."],
  ["m", "How often is an activity repeated by default?", ["Never","Without end, with growing pauses","Three times","Ten times"], 1, "Set a RetryPolicy, or raise non-retryable errors for what will never work."],
  ["m", "What does `start_to_close_timeout` limit?", ["The whole workflow","The waiting time in the queue","The duration of a single attempt","The time between two attempts"], 2, "The server also notices by it that a worker has died."],
  ["m", "What is the heartbeat of an activity for?", ["It keeps the database connection open","It measures the load of the worker","It ends the workflow","It reports that a long activity is alive, with its progress"], 3, "If it fails to come, the activity is started elsewhere without waiting for the long time limit."],
  ["m", "What does `await asyncio.sleep(7 * 86400)` in a workflow cost your worker?", ["Practically nothing: the server keeps the timer","A blocked thread for seven days","A process that must not be restarted","It is not allowed"], 0, "The workflow is thrown out of the cache and replayed later."],
  ["m", "How does the message “delivered” reach a running workflow?", ["By a global variable","As a signal to its workflow id","By a restart","By a query"], 1, "A query may only read. A signal changes the state."],
  ["m", "What is a query?", ["An activity with SQL","A second workflow","A question to a running workflow that changes nothing","A search in the history of all customers"], 2, "For example for the page “where is my order?”."],
  ["m", "Somebody starts a workflow with the id `order-17` while one with this id is running. What happens by default?", ["Both run","The first is ended","The server crashes","The second start is refused"], 3, "So a speaking id protects against double starts."],
  ["m", "When do you note the compensation of a step in a saga?", ["Before the step is executed","After the step has been successful","Only when an error occurs","At the end of the workflow"], 0, "If the answer gets lost, the step may have worked nevertheless."],
  ["m", "In which order do you undo?", ["In the same order as the steps","Backwards","By chance","Only the last step"], 1, "The last step was built on the earlier ones."],
  ["m", "You insert an activity into the middle of a workflow while 400 are running. What threatens?", ["Nothing","The activities run twice","A non-determinism error at their next replay","The histories are deleted"], 2, "The history does not fit the new code. Use patched(), versions or a new type."],
  ["m", "What does `workflow.patched(\"fraud-check\")` do?", ["It repairs the history","It restarts the worker","It deletes old workflows","New workflows take the new way, those already past it the old one"], 3, "Once no old ones run any more, you clear it away with deprecate_patch."],
  ["m", "How do you test a workflow that waits for 14 days?", ["With the time-skipping test environment","With `time.sleep` in a nightly test","Not at all","By setting the clock of the computer"], 0, "It jumps ahead as soon as everybody is only waiting."],
  ["m", "What does a replay test find?", ["Slow activities","Changes to the workflow code that no longer fit old histories","Missing indexes","Wrong passwords"], 1, "Run it in CI with some real histories."],
  ["m", "What is `continue_as_new` for?", ["For repeating a failed activity","For starting a child workflow","For workflows that run for ever, whose history would become too long","For stopping a workflow"], 2, "It starts again with an empty history, the same id and the given state."],
  ["m", "For which task is a durable workflow too much?", ["An order with payment, delivery and return","An approval that takes days","Setting up a server in twelve steps","Sending a single welcome mail"], 3, "One step belongs in a queue."],
  ["o", `history = {"reserve": "ok", "charge": "tx-81"}
executed = []
def step(name):
    if name not in history:
        executed.append(name)
        history[name] = "new"
    return history[name]

result = [step(n) for n in ("reserve", "charge", "ship")]
print(result, executed)`, ["['ok', 'tx-81', 'new'] ['ship']","['new', 'new', 'new'] ['reserve', 'charge', 'ship']","['ok', 'tx-81', 'new'] ['reserve', 'charge', 'ship']","['ok', 'tx-81'] []"], 0, "Known results come from the history, and only the unknown step is executed."],
  ["o", `undo, log = [], []
try:
    for step, back in (("reserve", "release"), ("charge", "refund"), ("ship", "cancel")):
        undo.append(back)
        if step == "ship": raise RuntimeError
        log.append(step)
except RuntimeError:
    log += reversed(undo)
print(log)`, ["['reserve', 'charge', 'refund', 'release']","['reserve', 'charge', 'cancel', 'refund', 'release']","['reserve', 'charge', 'release', 'refund', 'cancel']","['reserve', 'charge']"], 1, "The compensation is noted before the step, so cancel is called too. It must be harmless if there was nothing."],
  ["o", `def delays(n, first=1, factor=2, maximum=100):
    return [min(first * factor ** i, maximum) for i in range(n)]
print(delays(9))`, ["[1, 2, 4, 8, 16, 32, 64, 128, 256]","[1, 2, 3, 4, 5, 6, 7, 8, 9]","[1, 2, 4, 8, 16, 32, 64, 100, 100]","[100, 100, 100, 100, 100, 100, 100, 100, 100]"], 2, "Doubling pauses with an upper limit of a hundred times the first one: that is the default."],
  ["o", `def flow():
    a = yield "price"
    b = yield "tax"
    return a + b

g = flow()
print(next(g), g.send(100), end=" ")
try:
    g.send(19)
except StopIteration as end:
    print(end.value)`, ["price tax 100","price tax 19","tax price 119","price tax 119"], 3, "That is how an engine drives a workflow: it gets a command and sends the result in."],
  ["o", `history = [("reserve", "ok"), ("charge", "tx-1")]
code = ["reserve", "check_fraud", "charge"]
problem = next((i for i, (h, c) in enumerate(zip(history, code)) if h[0] != c), None)
print(problem, history[problem][0], code[problem])`, ["1 charge check_fraud","2 charge charge","None charge check_fraud","1 check_fraud charge"], 0, "At position 1 the history has charge, but the changed code wants check_fraud: non-determinism."],
  ["o", `class Order:
    def __init__(self): self.delivered = False
    def signal(self): self.delivered = True

def wait(order, days, signal_on):
    for day in range(days + 1):
        if day == signal_on: order.signal()
        if order.delivered: return f"day {day}"
    return "timeout"

print(wait(Order(), 14, 3), wait(Order(), 14, 20))`, ["day 3 day 20","day 3 timeout","day 0 timeout","timeout timeout"], 1, "Waiting for a signal always needs a time limit, or else a workflow hangs for ever."],
  ["o", `charged = {}
def charge(key, amount):
    return charged.setdefault(key, amount)

for attempt in range(3):          # the answer got lost twice
    charge("charge-17", 59.90)
print(len(charged), sum(charged.values()))`, ["3 179.7","0 0","1 59.9","1 179.7"], 2, "With an idempotency key three attempts are one payment."],
  ["o", `running = {}
def start(workflow_id):
    if workflow_id in running: return "already running"
    running[workflow_id] = True
    return "started"

print([start(i) for i in ("order-17", "order-18", "order-17")])`, ["['started', 'started', 'started']","['started', 'already running', 'already running']","['started', 'started', None]","['started', 'started', 'already running']"], 3, "A speaking id prevents the double start."],
  ["o", `clock, timers = 0, [(7, "remind"), (2, "pack"), (14, "ask")]
log = []
while timers:
    timers.sort()
    clock, what = timers.pop(0)
    log.append(f"{clock}:{what}")
print(log)`, ["['2:pack', '7:remind', '14:ask']","['7:remind', '2:pack', '14:ask']","['0:pack', '0:remind', '0:ask']","['14:ask', '7:remind', '2:pack']"], 0, "A test clock that jumps to the next timer. No real waiting is necessary."],
  ["o", `class Final(Exception): pass
def run(errors, limit=5):
    for attempt in range(1, limit + 1):
        error = errors.pop(0) if errors else None
        if error is None: return attempt
        if error is Final: return f"gave up after {attempt}"
    return "limit"

print(run([OSError, OSError]), run([OSError, Final, OSError]))`, ["1 gave up after 1","3 gave up after 2","2 gave up after 2","3 limit"], 1, "Temporary errors are repeated, a final one ends it at once."],
  ["o", `events_per_month, limit, warning = 12, 50_000, 10_000
years = limit // (events_per_month * 12)
print(years, warning // events_per_month)`, ["4166 833","347 69","347 833","34 833"], 2, "A monthly subscription is harmless. A workflow with an activity each second is full within hours."],
  ["o", `patches_seen = {"old": set(), "new": {"fraud"}}
def path(workflow):
    steps = ["reserve"]
    if "fraud" in patches_seen[workflow]: steps.append("check_fraud")
    return steps + ["charge"]
print(path("old"), len(path("new")))`, ["['reserve', 'check_fraud', 'charge'] 3","['reserve', 'charge'] 2","['charge'] 3","['reserve', 'charge'] 3"], 3, "patched() leaves running workflows on the old way."],
  ["t", "Explain replay: how does a workflow go on after its worker has died?", "The server has stored a history of events: which activity was started, with which result it ended, which timers ran out, which signals came. Another worker takes over and executes the workflow function from the first line. When it calls an activity whose result is in the history, it receives this result without executing anything. By this all local variables get their old values. At the first step without an entry the activity is really started, and from there it goes on normally. This only works if the function makes the same decisions with the same history, thus is deterministic."],
  ["t", "What may not be done in workflow code, and what do you do instead?", "Everything whose result can differ between two runs: asking for the time, random numbers, network and files, environment variables, threads, changeable global variables, and iterating over sets. For time, chance and UUIDs there are workflow.now, workflow.random and workflow.uuid4. For everything outside I write an activity, whose result ends up in the history. Waiting is done with asyncio.sleep, which becomes a timer on the server. The sandbox of the Python SDK recognises many mistakes, but not all, so I additionally test with the replay of old histories."],
  ["t", "Is an activity executed exactly once? What follows from this?", "No, at least once. A worker can charge the card and die before it reports the result. The server sees only that the time limit has passed, and starts the activity again. What happens exactly once is the recording of the result in the history. So activities must be idempotent: I send the payment provider a key made of the workflow id and the step, write to the database with ON CONFLICT, or check first whether the effect is already there. That is the same rule as with Celery and Kafka, and Temporal does not change it."],
  ["t", "How do you build a saga for an order with stock, payment and shipping?", "Each step gets a compensation: release, refund, cancel the parcel. In the workflow I keep a list. Before each step I append its compensation, then I execute the step. If a step fails for good, I go through the list backwards and execute the compensations as activities, which are repeated until they work. I note them before the step because it may have worked although the answer was lost; therefore a compensation must be harmless if there was nothing to undo. The customer sees the intermediate states, so the status must be honest, such as “is being cancelled”."],
  ["t", "You must change a workflow of which hundreds are running. What do you do?", "First I check whether the change touches the order or number of steps. Changes inside activities, or additional log lines, are harmless. If the steps change, I use workflow.patched with a name: new runs take the new way, those that have already passed the place take the old one. Once no old ones are running, I remove the branch in two steps. For larger changes I use worker versioning, so that old workflows are finished by old workers, or a new workflow type. Before the deployment the Replayer runs in CI against real histories."],
  ["t", "Which time limits and repetitions do you set for an activity that calls a payment provider?", "start_to_close_timeout a little above the time limit of the HTTP call, for example 30 seconds, so that a dead worker is noticed quickly. A retry policy with growing pauses, because outages pass, and a maximum pause of some minutes. “Card refused” is raised as a non-retryable error, as repeating it is useless and annoying. schedule_to_close_timeout limits everything together, for example to a day; after that the workflow decides, so it undoes and informs the customer. A heartbeat is not needed for such a short call, but an idempotency key is."],
  ["t", "How do you wait in a workflow for the approval of a human, for up to three days?", "The workflow sends a mail through an activity, with a link that contains the workflow id. A signal or an update method `approve(name)` sets a field. In the run method stands `await workflow.wait_condition(lambda: self.approved is not None, timeout=timedelta(days=3))`. If the time runs out, a TimeoutError comes, and the workflow reminds, or gives the matter to somebody else, or refuses. During this the worker needs no memory. With an update instead of a signal I can check whether this person may approve at all, and give them an answer at once."],
  ["t", "Celery or Temporal? How do you decide?", "If it is about single tasks that should run soon, such as mails, thumbnails or an export, Celery or something smaller is enough: less to operate and less latency. If a process has many steps, waits for days, needs signals from outside or must undo something, I would have to build a state machine in the database with Celery, plus a job that finds stuck processes. That is what Temporal does already. The price is a server, stricter rules for the code and care with changes. A good sign is a status column with many values and a cron job that repairs."],
  ["t", "How do you test durable workflows?", "In three layers. The plan is tested with the time-skipping environment and fake activities: I check the order, the undoing after an error, the behaviour at a timeout and with signals; weeks pass in milliseconds. The activities are tested as ordinary functions against a real database or a fake HTTP server, also with being called twice. And a replay test runs the current code against histories that come from production, so that an incompatible change is noticed in the pull request. I keep complicated decisions in pure functions that need no Temporal at all."],
  ["t", "What problems does a very long history cause, and what do you do about it?", "At each replay the whole history has to be loaded and gone through, so it takes longer with each step, and there is a hard limit of around 50,000 events and 50 megabytes. Workflows without an end, such as a subscription, therefore finish themselves from time to time with continue_as_new and start with an empty history and only the necessary state. Large amounts of work I divide into child workflows, for example one per thousand customers. And I do not send large data through arguments and results, but store them in S3 and pass on only the address."],
  ["c", "An engine with replay", "Write `run(workflow, history, activities)`. `workflow` is a **generator function** without arguments: it yields `(name, argument)` and gets the result sent back. `history` is a list of `[name, argument, result]`. While there are entries, compare name and argument (different: raise `NonDeterminism`) and send the stored result without executing. Afterwards execute `activities[name](argument)`, append to the history, and go on. If an activity raises an exception, it is not recorded and passes through. Return the return value of the workflow.", `class NonDeterminism(Exception): pass

def run(workflow, history, activities):
    generator = workflow()
    command = next(generator)
    return None`, `log = []
acts = {"add": lambda x: (log.append(x), x + 1)[1], "boom": lambda x: 1 / x}
def flow():
    a = yield "add", 1
    b = yield "add", a
    return a, b
h = []
assert run(flow, h, acts) == (2, 3) and h == [["add", 1, 2], ["add", 2, 3]] and log == [1, 2]
assert run(flow, h, acts) == (2, 3) and log == [1, 2], "nothing may be executed again"
assert run(flow, h[:1], acts) == (2, 3) and log == [1, 2, 2]
assert run(flow, [["add", 1, 10]], acts) == (10, 11), "the stored result counts"
def bad():
    a = yield "add", 5
    yield "boom", 0
h = []
try: run(bad, h, acts)
except ZeroDivisionError: assert h == [["add", 5, 6]]
else: raise SystemExit("the exception must pass through")
for wrong in ([["sub", 1, 2]], [["add", 9, 2]]):
    try: run(flow, wrong, acts)
    except NonDeterminism: pass
    else: raise SystemExit("must raise NonDeterminism")
def empty():
    return "x"
    yield
assert run(empty, [], {}) == "x"`, `class NonDeterminism(Exception): pass

def run(workflow, history, activities):
    generator, result, position = workflow(), None, 0
    while True:
        try:
            name, argument = generator.send(result)
        except StopIteration as end:
            return end.value
        if position < len(history):
            old_name, old_argument, result = history[position]
            if (old_name, old_argument) != (name, argument):
                raise NonDeterminism(f"{old_name} expected, {name} wanted")
        else:
            result = activities[name](argument)
            history.append([name, argument, result])
        position += 1`],
  ["c", "A saga", "Write the async function `saga(steps)`. Each step is `(action, compensation)`, both async functions without arguments; `compensation` can be None. Execute the actions one after the other and return the list of their results. If one raises an exception, execute the compensations of all steps **begun** so far (also that of the failed one), backwards, and then raise the original exception. If a compensation fails, try it again, up to 3 attempts; if it still fails, go on with the next one all the same.", `async def saga(steps):
    results = []
    for action, compensation in steps:
        results.append(await action())
    return results`, `import asyncio
log = []
def step(name, fail=0, result=None):
    left = [fail]
    async def f():
        log.append(name)
        if left[0]:
            left[0] -= 1
            raise ValueError(name)
        return result or name
    return f
assert asyncio.run(saga([(step("a"), step("-a")), (step("b"), None)])) == ["a", "b"] and log == ["a", "b"]
def failing(steps):
    log.clear()
    try: asyncio.run(saga(steps))
    except ValueError as e: return str(e)
    raise SystemExit("the exception must pass through")
assert failing([(step("a"), step("-a")), (step("b"), None), (step("c", 1), step("-c")), (step("d"), step("-d"))]) == "c"
assert log == ["a", "b", "c", "-c", "-a"], log
assert failing([(step("a"), step("-a", 2)), (step("b", 1), step("-b", 9))]) == "b"
assert log == ["a", "b", "-b", "-b", "-b", "-a", "-a", "-a"], log
assert asyncio.run(saga([])) == []`, `async def saga(steps):
    results, undo = [], []
    try:
        for action, compensation in steps:
            if compensation:
                undo.append(compensation)
            results.append(await action())
        return results
    except Exception:
        for compensation in reversed(undo):
            for _ in range(3):
                try:
                    await compensation()
                    break
                except Exception:
                    pass
        raise`],
  ["c", "A clock that jumps", "Write the class `Clock` for tests. `now` begins at 0. The coroutine `sleep(seconds)` waits in simulated time. `await clock.run(*coroutines)` starts them all, lets them run, and always jumps to the next wake-up time as soon as all are waiting; it returns the list of results. With equal times whoever began to sleep first wakes first. No real waiting. To let the others run, `await asyncio.sleep(0)` several times (say 10) is enough here.", `import asyncio

class Clock:
    def __init__(self):
        self.now = 0
    async def sleep(self, seconds):
        await asyncio.sleep(seconds)
    async def run(self, *coroutines):
        return await asyncio.gather(*coroutines)`, `import asyncio, time
log = []
async def main():
    clock = Clock()
    async def flow(name, *days):
        for d in days:
            await clock.sleep(d)
            log.append((clock.now, name))
        return name.upper()
    result = await clock.run(flow("a", 7, 7), flow("b", 3), flow("c", 14), flow("d"))
    assert result == ["A", "B", "C", "D"] and clock.now == 14
    assert log == [(3, "b"), (7, "a"), (14, "c"), (14, "a")], log
    log.clear()
    async def nested():
        await asyncio.gather(clock.sleep(100000), clock.sleep(5))
        return clock.now
    assert await clock.run(nested()) == [100014]
    assert await clock.run() == []
start = time.perf_counter()
asyncio.run(asyncio.wait_for(main(), 5))
assert time.perf_counter() - start < 2`, `import asyncio, heapq

class Clock:
    def __init__(self):
        self.now, self.timers, self.count = 0, [], 0

    async def sleep(self, seconds):
        future = asyncio.get_running_loop().create_future()
        self.count += 1
        heapq.heappush(self.timers, (self.now + seconds, self.count, future))
        await future

    async def run(self, *coroutines):
        tasks = [asyncio.ensure_future(c) for c in coroutines]
        while True:
            for _ in range(10):
                await asyncio.sleep(0)
            if all(t.done() for t in tasks):
                return [t.result() for t in tasks]
            self.now, _, future = heapq.heappop(self.timers)
            future.set_result(None)`],
],
/* == end temporal-workflows == */
/* == rabbitmq-python == */
'rabbitmq-python': [
  ["m", "Where does a publisher send a message?", ["To an exchange, which distributes it to queues","Directly to a consumer","Into all queues of the server","To the client library of the consumer"], 0, "The empty exchange \"\" is a shortcut that leads to the queue with the name of the key."],
  ["m", "What happens to a message if no binding matches?", ["It waits in the exchange until somebody binds a queue","It is thrown away without an error","It goes to the dead letters by itself","The broker stops"], 1, "`mandatory=True` or an alternate exchange makes it visible."],
  ["m", "Which binding matches both `order.placed` and `order.placed.eu.de`?", ["`order.*`","`*.placed`","`order.#`","`order.placed.*`"], 2, "`#` stands for any number of words, also none."],
  ["m", "Every service must learn of a new price list. Which exchange is the simplest?", ["direct","headers","none","fanout"], 3, "It ignores the key and copies to all bound queues."],
  ["m", "Queue durable, message not persistent. What remains after a restart of the broker?", ["The queue, but not the message","Both","Neither","The message, but not the queue"], 0, "You need both: durable queue and `delivery_mode=2`. Quorum queues always store on disk."],
  ["m", "What do publisher confirms tell you?", ["That a consumer has processed the message","That the broker has taken the message over safely","That the queue is empty","That the message is valid JSON"], 1, "Without them `basic_publish` only writes into a network buffer."],
  ["m", "When do you call `basic_ack`?", ["At the beginning of the callback","Before publishing","After the work has been finished","Never, RabbitMQ does it"], 2, "If the consumer dies before, somebody else gets the message."],
  ["m", "What is wrong with `reject(requeue=True)` at every error?", ["It deletes the message","It is slow","The queue becomes classic","The message returns at once, a loop with thousands of rounds per second"], 3, "Use a delayed retry or a waiting queue."],
  ["m", "What does `prefetch_count=20` limit?", ["The number of unconfirmed messages on their way to a consumer","The length of the queue","The number of consumers","The messages per second"], 0, "It divides fairly and protects the memory."],
  ["m", "Which prefetch fits tasks of ten minutes each?", ["0, unlimited","1","100","1000"], 1, "Otherwise messages lie with one consumer while others are idle."],
  ["m", "What is a dead-letter exchange for?", ["For messages without a key","For consumers that have died","It gets messages that were refused, too old or delivered too often","For the backup of a queue"], 2, "From there they go into a queue that somebody looks at."],
  ["m", "Which queue type do you take for orders on three servers?", ["Classic","Mirrored classic","A temporary queue","Quorum"], 3, "Copied by majority. Mirrored queues have been removed since 4.0."],
  ["m", "What is a stream in RabbitMQ?", ["A log that is not emptied by reading, with a position per reader","A particularly fast classic queue","A connection without TLS","A queue for videos"], 0, "It is similar to the idea of Kafka."],
  ["m", "A pika callback computes for five minutes, and `basic_ack` fails afterwards. Why?", ["The tag is too old","No heartbeats were sent, so the broker closed the connection","pika allows only 60 seconds","The queue was deleted"], 1, "Move the work into a thread."],
  ["m", "Two threads of a web app use the same pika channel. What do you say?", ["Good, that saves connections","It is allowed with a prefetch of 2","That is not allowed: connections and channels are not thread-safe","It works only with quorum queues"], 2, "One per thread, or a single publishing thread with a queue in front of it."],
  ["m", "What does the receiver use to notice a double delivery?", ["The delivery tag","The routing key","The length of the message","A unique `message_id` that the publisher has set"], 3, "The delivery tag is only a number within the channel."],
  ["m", "How do you change an event that other teams receive?", ["Only add fields; for a break send a new type beside the old one","Rename the fields and inform everybody by mail","Change the exchange","Delete the old queue"], 0, "You do not know everybody who listens. That is the purpose."],
  ["m", "Which routing key describes an event well?", ["`send.mail.to.customer`","`order.placed.eu`","`queue1`","`mail-service`"], 1, "What has happened, and not who shall do what."],
  ["m", "When is Kafka the better choice?", ["For tasks that are repeated one by one","For priorities","When events are to be read again later by several readers","For answers to one caller"], 2, "RabbitMQ deletes after confirmation, apart from streams."],
  ["m", "Since RabbitMQ 4.3 quorum queues can do something for which one had to build a waiting queue before. What?", ["Topic patterns","Dead letters","Persistent messages","Repeating with a growing pause (delayed retry)"], 3, "`x-delayed-retry-type`, `-min` and `-max`."],
  ["o", `def matches(pattern, key):
    p, k = pattern.split("."), key.split(".")
    return len(p) == len(k) and all(a in ("*", b) for a, b in zip(p, k))

print([key for key in ("order.placed", "order.placed.eu", "invoice.placed") if matches("*.placed", key)])`, ["['order.placed', 'invoice.placed']","['order.placed', 'order.placed.eu', 'invoice.placed']","['order.placed']","[]"], 0, "`*` is exactly one word, so three words do not match."],
  ["o", `bindings = [("mail", "order.placed"), ("stock", "order.placed"), ("mail", "order.cancelled")]
queues = {"mail": [], "stock": []}
def publish(key):
    hits = {q for q, k in bindings if k == key}
    for q in hits: queues[q].append(key)
    return len(hits)

print(publish("order.placed"), publish("order.paid"), {q: len(m) for q, m in queues.items()})`, ["1 0 {'mail': 1, 'stock': 0}","2 0 {'mail': 1, 'stock': 1}","2 1 {'mail': 2, 'stock': 1}","2 0 {'mail': 2, 'stock': 1}"], 1, "One copy per matching queue. order.paid interests nobody and is gone."],
  ["o", `from collections import deque
queue, unacked = deque(["a", "b"]), {}
tag = 1
unacked[tag] = queue.popleft()
# the connection breaks before the ack
queue.extendleft(reversed(unacked.values())); unacked.clear()
print(list(queue))`, ["['b']","['b', 'a']","['a', 'b']","[]"], 2, "Unconfirmed messages return to their old place."],
  ["o", `rounds = 0
queue = ["broken"]
while queue and rounds < 1000:
    message = queue.pop(0)
    rounds += 1
    queue.insert(0, message)      # reject(requeue=True)
print(rounds, len(queue))`, ["1 0","1000 0","1 1","1000 1"], 3, "A hot loop: a thousand attempts, and the message is still there."],
  ["o", `def delay(failures, minimum=5, maximum=30):
    return min(minimum * failures, maximum)
print([delay(n) for n in range(1, 9)])`, ["[5, 10, 15, 20, 25, 30, 30, 30]","[5, 10, 20, 40, 80, 160, 320, 640]","[5, 10, 20, 30, 30, 30, 30, 30]","[5, 5, 5, 5, 5, 5, 5, 5]"], 0, "The delayed retry of quorum queues grows linearly up to the maximum."],
  ["o", `seen, mails = set(), []
def handle(message_id, order):
    if message_id in seen: return "ack"
    seen.add(message_id)
    mails.append(order)
    return "ack"

print(handle("m1", 17), handle("m1", 17), handle("m2", 17), mails)`, ["ack ack ack [17]","ack ack ack [17, 17]","ack None ack [17, 17]","ack ack ack [17, 17, 17]"], 1, "The double delivery is noticed. A second message with a new id is a second message."],
  ["o", `limit = 3
message = {"failures": 0}
where = "mail"
history = []
while where == "mail":
    message["failures"] += 1
    where = "mail" if message["failures"] < limit else "mail.dead"
    history.append(where)
print(history)`, ["['mail', 'mail', 'mail', 'mail.dead']","['mail.dead']","['mail', 'mail', 'mail.dead']","['mail', 'mail', 'mail']"], 2, "The delivery limit stops poison messages."],
  ["o", `import json
event = {"order_id": 17, "total": "59.90", "coupon": "NEW"}
def old_receiver(body):
    data = json.loads(body)
    return data["order_id"], data["total"]
print(old_receiver(json.dumps(event)))`, ["KeyError: 'coupon'","(17, 59.9)","(17, '59.90', 'NEW')","(17, '59.90')"], 3, "New fields do no harm if the receiver takes only what it needs."],
  ["o", `def fair(messages, prefetch):
    a = b = 0
    first = messages if prefetch == 0 else min(prefetch, messages)
    a += first; messages -= first
    b += messages if prefetch == 0 else min(prefetch, messages)
    return a, b

print(fair(50, 0), fair(50, 10))`, ["(50, 0) (10, 10)","(25, 25) (25, 25)","(50, 0) (50, 0)","(50, 50) (10, 10)"], 0, "Without a limit the first consumer gets everything that is there."],
  ["o", `servers = {"r1": True, "r2": True, "r3": False}
def quorum(state):
    return sum(state.values()) > len(state) // 2
one_down = quorum(servers)
servers["r2"] = False
print(one_down, quorum(servers))`, ["True True","True False","False False","False True"], 1, "Two of three are a majority, one of three is not. For two failures you need five servers."],
  ["o", `published, stored = ["a", "b", "c"], []
def broker(message, broken):
    if broken: return "lost"
    stored.append(message)
    return "ack"
unconfirmed = [m for m, broken in zip(published, (False, True, False)) if broker(m, broken) != "ack"]
print(stored, unconfirmed)`, ["['a', 'b', 'c'] []","['a', 'c'] []","['a', 'c'] ['b']","['a'] ['b', 'c']"], 2, "With confirms the publisher knows what it has to send again."],
  ["o", `key = "order.placed.eu"
patterns = {"#": True, "order.#": True, "order.*": False, "*.*.eu": True}
import re
def rx(p):
    return re.fullmatch(p.replace(".", r"\\.").replace("*", r"[^.]+").replace("#", ".*"), key) is not None
print([p for p, want in patterns.items() if rx(p) != want], rx("order.*"))`, ["['order.*'] True","[] True","['#'] False","[] False"], 3, "`order.*` allows only one more word, and here there are two."],
  ["t", "Explain exchange, queue and binding, and why the publisher does not write into a queue directly.", "The publisher sends to an exchange and gives a routing key. The exchange keeps nothing; it compares the key with its bindings and puts one copy into each matching queue. The queue keeps the messages until a consumer has confirmed them. By this the publisher does not know who is listening: a new service creates its queue, binds it, and nothing has to be changed at the publisher. If I wrote directly into queues, the publisher would have to know every receiver and send as many times. One consequence to remember: without a matching binding the message is lost silently."],
  ["t", "How do you make sure that no message is lost between your database and the consumer?", "I go through the stations. Between commit and publishing the process can die, therefore I write the event into an outbox table in the same transaction. When publishing I use confirms and `mandatory`, and mark the row as sent only after the confirmation. In the broker the queue is a quorum queue on three servers, and the messages are persistent. The consumer confirms only after its work. Since all this gives at least once, it remembers the message_id in its own transaction. What cannot be processed goes to a dead-letter queue with an alarm."],
  ["t", "What do you do with a message whose processing fails?", "I distinguish. If the reason can pass, such as a timeout, I want a repetition with a pause: since 4.3 with the delayed retry of quorum queues, before that with a waiting queue whose messages expire and return. Simply putting it back leads to a hot loop. If the reason will not pass, such as invalid data, I refuse it without requeue, and it lands in the dead-letter queue with a note on where it came from. A delivery limit stops messages that kill the consumer. The dead letters need an alarm, an owner and a way of sending them back after a repair."],
  ["t", "What is the prefetch, and how do you find a good value?", "It is the number of unconfirmed messages that a consumer may have at the same time. Without a limit the broker pushes everything to the first one, whose memory fills up, while others are idle. With very long tasks I take 1. With short ones there must be enough on the way so that the consumer does not wait for the network, so approximately the travel time divided by the working time plus a reserve, usually 10 to 100. With an async consumer the value is also the number of messages processed at the same time. I measure throughput and see at what point more brings nothing."],
  ["t", "Which mistakes with pika do you know, and how do you avoid them?", "Long work in the callback: the blocking connection cannot send heartbeats, the broker closes it, and the message runs a second time. I do the work in a thread and confirm through add_callback_threadsafe. Sharing connection or channel between threads: not allowed, so one per thread. A new connection for each message: expensive, I keep one open. No confirms: lost messages are not noticed. Missing reconnection: after an interruption the process hangs or ends. In async code aio-pika with connect_robust takes care of several of these."],
  ["t", "Compare quorum queues, classic queues and streams.", "Classic queues are on one server, fast, and unavailable if that server fails; I use them for fleeting things such as answers. Quorum queues are copied to three or five servers through Raft; the majority must confirm, so one or two failures cost nothing. They count deliveries, support dead letters and delayed retries, and are my default for everything that matters. Streams are a log: reading deletes nothing, each reader has a position and can begin again from the start. They suit many readers and repetition. The type is fixed at creation, and mirrored classic queues no longer exist."],
  ["t", "RabbitMQ or Kafka for sending order confirmations by mail? And for an analysis of all orders?", "For the mails RabbitMQ: each is a piece of work that takes its own time, can fail and has to be repeated alone, and after sending nobody needs it any more. Single confirmation, delayed retries and dead letters are made for it. For the analysis Kafka or a stream: the events are kept, a new evaluation can read the last year from the beginning, several teams read independently, and the order per customer is preserved. If both are needed, the shop can write events into Kafka, and the mail service reads them as well. With small amounts I would take what the team already operates."],
  ["t", "How do you develop the format of events without breaking receivers?", "Each event has a type, a version, an id and a time. I only add fields, with receivers that ignore unknown ones. I never rename or remove anything as long as I do not know who reads it. If a break is unavoidable, I publish a new type or version beside the old one, ask the teams to change, watch who still uses the old queue binding, and stop it later. The formats stand as a schema or as Pydantic models in a common place and are checked in the tests of the sender. So a change is noticed in the pull request and not in another team at night."],
  ["t", "Does RabbitMQ guarantee the order of messages?", "In a queue the messages lie in the order in which they arrived, and one consumer with one message at a time gets them like this. As soon as several consumers work, the second message can be finished before the first. Repetitions also change it: a refused message returns, while later ones have already been processed. If I need the order per customer, I can use a single active consumer, spread customers over several queues with a consistent hash exchange, or take Kafka, where the order per key is a basic property. Often it is better to make the processing independent of the order through a version number."],
  ["t", "An event was published, but the statistics service has not received it. How do you search?", "First at the publisher: was it sent, with confirms, and did it come back as unroutable? Then the binding: does the pattern match the key, for example `order.*` against `order.placed.eu`? Does the exchange have the right name? Then the queue in the management interface: does a message arrive, is it ready or unconfirmed, how many consumers are connected? If it was there and is gone, it was confirmed, or it expired, or it is with the dead letters. In the end the consumer: does it use auto_ack and has crashed? A trace id in the headers shortens this search considerably."],
  ["c", "Topic patterns", "Write `matches(pattern, key)` for topic exchanges. Words are separated by dots. `*` stands for exactly one word, `#` for any number of words, also none, and may occur anywhere and several times. The empty key has no words.", `def matches(pattern, key):
    return pattern == key`, `yes = [("order.placed", "order.placed"), ("order.*", "order.placed"), ("#", "a.b.c"), ("#", ""), ("order.#", "order"), ("order.#", "order.a.b"), ("#.eu", "order.placed.eu"), ("#.eu", "eu"), ("a.#.z", "a.z"), ("a.#.z", "a.b.c.z"), ("#.b.#", "a.b.b.c"), ("*.*", "a.b")]
no = [("order.*", "order"), ("order.*", "order.placed.eu"), ("*", ""), ("order", "orders"), ("#.eu", "order.eu.placed"), ("a.#.z", "a.b"), ("*.#", ""), ("a.b", "a")]
for p, k in yes: assert matches(p, k), f"{p} must match {k!r}"
for p, k in no: assert not matches(p, k), f"{p} must not match {k!r}"
import time
start = time.perf_counter()
assert not matches("#.x." * 12 + "#.y", ".".join("x" * 60))
assert time.perf_counter() - start < 2, "too slow with many #"`, `def matches(pattern, key):
    words = key.split(".") if key else []
    reached = {0}                                   # how many words of the key can be used up so far
    for part in pattern.split("."):
        if part == "#":
            reached = set(range(min(reached), len(words) + 1)) if reached else set()
        else:
            reached = {i + 1 for i in reached if i < len(words) and part in ("*", words[i])}
    return len(words) in reached`],
  ["c", "A queue with confirmation", "Write the class `Queue(limit=3)`. `put(body)` appends. `get()` returns `(tag, body)` of the first message or None; tags count 1, 2, 3 … `ack(tag)` deletes it. `reject(tag, requeue)` counts as a failed delivery: with `requeue=True` it returns to the **front**, unless it has now failed `limit` times; otherwise it goes to the list `dead`. `lost()` is a broken connection: all unconfirmed messages are rejected with requeue, and afterwards stand in their old order at the front. `len(q)` counts the waiting ones.", `class Queue:
    def __init__(self, limit=3):
        self.waiting, self.dead = [], []
    def put(self, body): self.waiting.append(body)
    def get(self): return (1, self.waiting.pop(0)) if self.waiting else None
    def ack(self, tag): pass
    def reject(self, tag, requeue): pass
    def lost(self): pass
    def __len__(self): return len(self.waiting)`, `q = Queue()
assert q.get() is None
for x in "abcd": q.put(x)
assert q.get() == (1, "a") and q.get() == (2, "b") and q.get() == (3, "c") and len(q) == 1
q.ack(2)
q.lost()
assert len(q) == 3 and [q.get()[1] for _ in range(3)] == ["a", "c", "d"], "old order"
q.reject(4, True)
assert q.get() == (7, "a")
q.reject(7, True)
assert q.dead == ["a"] and len(q) == 0, "a has failed three times"
q.reject(5, False)
assert q.dead == ["a", "c"]
q.ack(6); q.lost()
assert len(q) == 0 and q.get() is None`, `from collections import deque

class Queue:
    def __init__(self, limit=3):
        self.limit, self.waiting, self.unacked, self.dead, self.last = limit, deque(), {}, [], 0

    def put(self, body):
        self.waiting.append([body, 0])

    def get(self):
        if not self.waiting:
            return None
        self.last += 1
        self.unacked[self.last] = message = self.waiting.popleft()
        return self.last, message[0]

    def ack(self, tag):
        del self.unacked[tag]

    def reject(self, tag, requeue):
        message = self.unacked.pop(tag)
        message[1] += 1
        if requeue and message[1] < self.limit:
            self.waiting.appendleft(message)
        else:
            self.dead.append(message[0])

    def lost(self):
        for tag in sorted(self.unacked, reverse=True):
            self.reject(tag, True)

    def __len__(self):
        return len(self.waiting)`],
  ["c", "Publish with confirmation", "Write `publish_all(messages, send, attempts=3)`. `send(batch)` transmits a list and returns the set of **positions** in this batch that the broker has confirmed; it can also raise `ConnectionError` (then nothing is known, so nothing counts as confirmed). Send the unconfirmed ones again, in their original order, at most `attempts` rounds altogether. Return the list of messages that were not confirmed in the end. With no messages `send` is not called.", `def publish_all(messages, send, attempts=3):
    send(messages)
    return []`, `log = []
def make(*answers):
    answers = iter(answers)
    def send(batch):
        log.append(list(batch))
        a = next(answers)
        if a is None: raise ConnectionError
        return a
    return send
assert publish_all(list("abc"), make({0, 1, 2})) == [] and log == [["a", "b", "c"]]
log.clear()
assert publish_all(list("abcd"), make({1}, None, {0, 2})) == ["c"]
assert log == [["a", "b", "c", "d"], ["a", "c", "d"], ["a", "c", "d"]], log
log.clear()
assert publish_all(["x", "x"], make({0}, {0})) == [] and log == [["x", "x"], ["x"]]
assert publish_all([], make()) == [] and publish_all(["a"], make(set()), attempts=1) == ["a"]`, `def publish_all(messages, send, attempts=3):
    open_ = list(messages)
    for _ in range(attempts):
        if not open_:
            break
        try:
            confirmed = send(open_)
        except ConnectionError:
            continue
        open_ = [m for i, m in enumerate(open_) if i not in confirmed]
    return open_`],
],
/* == end rabbitmq-python == */
};
