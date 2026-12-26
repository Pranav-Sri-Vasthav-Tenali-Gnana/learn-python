import { lesson } from '../mk.js';

export default {
/* == celery-basics == */
'celery-basics': lesson({
  min: 30,
  learn: ["Decide which work belongs outside the request","Name the parts of Celery and follow a task from call to result","Know what is inside a message and what must not be","Send tasks to different queues and workers","Choose the pool and the concurrency for a kind of work","Avoid the usual first mistakes: objects as arguments, commit after sending, waiting in a task"],
  met: ["Input", "Operation", "Result"],
  boxes: [["web","Web app","server","checkout()"],["broker","Broker","queue","Redis or RabbitMQ"],["worker","Worker","gear","runs the tasks"],["backend","Result backend","db","state and result"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Four seconds for “thank you”", h: "Why is the order page so slow?", 
      p: ["A customer clicks “Buy”. The shop stores the order, makes an invoice as a PDF, sends a mail and informs the warehouse. The customer waits four seconds for the answer, and of these only 50 milliseconds are for the order itself. If the mail server hangs, the customer sees an error, although the order has been stored. So they click again. Now there are two orders, and all of this because of a mail.",
          "The way out: the web app stores the order, writes a note “send mail for order 17”, and answers at once. Another process reads the notes and does the work. For this you need a place for the notes, a program that works through them, and rules for the case that something goes wrong. **Celery** is the best-known tool for it in Python. This lesson shows how it is built. The next ones show how it becomes reliable, and which others there are."],
      c: ["key","Whatever the customer need not wait for leaves the request and becomes a note for another process."], on: ["web"], o: {"mem":{"l":"Four seconds for “thank you”","c":["checkout: store, PDF, mail, warehouse","4 seconds, one of them can fail","store, write a note, answer after 60 ms"],"hl":[2]}},
      f: [["web","mem","good","4 seconds, one of them can fail"]], note: "send_invoice.delay(order.id)   # returns at once", m: ["checkout: store, PDF, mail, warehouse","4 seconds, one of them can fail","store, write a note, answer after 60 ms"] },
    { tag: "CONCEPT", n: "The four parts", h: "Who does what?", 
      p: ["**The producer** is your web app: it calls `task.delay(…)` and thereby writes a message. **The broker** keeps messages in queues until somebody fetches them; usually Redis or RabbitMQ. Celery is not a broker, it uses one. **The worker** is a process of its own, started with `celery -A shop worker`. It fetches messages, finds the matching function by its name, and runs it. You can start as many as you like, also on other machines.",
          "**The result backend** is optional. It stores the state and the return value, for example in Redis or in the database, so that somebody can ask later. Producer and worker share the same source code but not the same memory. They only know each other through the broker. Therefore each can be restarted or slow, and the other does not notice. And therefore a worker with old code can receive a message from a new web app, which will become important at each release."],
      c: ["key","Producer writes, broker keeps, worker runs, backend remembers. They share code, not memory."], on: ["broker"], o: {"mem":{"l":"The four parts","c":["send_invoice.delay(17)","message in the queue “celery”","a worker process calls send_invoice(17)"],"hl":[2]}},
      f: [["broker","mem","good","message in the queue “celery”"]], note: "celery -A shop worker --loglevel=INFO", m: ["send_invoice.delay(17)","message in the queue “celery”","a worker process calls send_invoice(17)"] },
    { tag: "CONCEPT", n: "A task is a function with a name", h: "What does the decorator do?", 
      p: ["`@app.task` registers the function under a name, `shop.tasks.send_invoice`, and returns a task object. If you call it directly, `send_invoice(17)`, it runs here and now, like any function; that is handy in tests. `send_invoice.delay(17)` writes a message instead. `apply_async` can do more: `countdown=60` runs it in a minute at the earliest, `expires=300` throws it away if it is still waiting after five minutes, `queue=\"mail\"` chooses the queue.",
          "Both return an `AsyncResult` with an id. The worker needs only the name and the arguments. So the module has to be imported there too, or else you read “Received unregistered task”. In libraries and Django apps use `@shared_task`, which does not need the app object at import. Give long-lived tasks a fixed name, `name=\"invoice.send\"`. If you move the file later, the old messages in the queue still find their function."],
      c: ["key","`f(17)` runs here, `f.delay(17)` sends a message. The name connects producer and worker."], on: ["web"], o: {"mem":{"l":"A task is a function with a name","c":["send_invoice.apply_async((17,), countdown=60)","message with name, args and eta","runs in a worker after a minute at the earliest"],"hl":[2]}},
      f: [["web","mem","good","message with name, args and eta"]], note: "@app.task(name=\"invoice.send\")", m: ["send_invoice.apply_async((17,), countdown=60)","message with name, args and eta","runs in a worker after a minute at the earliest"],
      table: [["Call","Meaning"],["`f(17)`","run here, no broker"],["`f.delay(17)`","send, all defaults"],["`f.apply_async((17,), countdown=60)`","send with options"],["`f.s(17)`","only describe the call, for workflows"]] },
    { tag: "THEORY", n: "What is in the message", h: "What travels through the broker?", 
      p: ["A small text: the name of the task, an id, the arguments, perhaps a time and the number of attempts. The body is **JSON** by default. So numbers, texts, lists and dictionaries arrive. A tuple arrives as a list, and the keys of a dictionary become texts. Dates, `UUID` and `Decimal` are encoded specially by Celery. Your `Order` object is refused with an error: “Object of type Order is not JSON serializable”.",
          "With pickle nearly everything would work, and that is why it is off. Whoever can write into the broker could execute any code in your workers. If you want types, use Pydantic: with `@app.task(pydantic=True)` the worker checks the arguments and builds models from them, and since 5.7 you may pass model instances too. The better question is usually whether so much has to travel at all. The next step answers it: send the id and not the object."],
      c: ["key","JSON travels: name, id, arguments. No objects, no pickle."], on: ["broker"], o: {"mem":{"l":"What is in the message","c":["delay(17, (\"a\", \"b\"), {1: \"x\"})","JSON and back","17, [\"a\", \"b\"], {\"1\": \"x\"}"],"hl":[2]}},
      f: [["broker","mem","good","JSON and back"]], note: "{\"id\": \"8f1c…\", \"task\": \"invoice.send\", \"args\": [17]}", m: ["delay(17, (\"a\", \"b\"), {1: \"x\"})","JSON and back","17, [\"a\", \"b\"], {\"1\": \"x\"}"] },
    { tag: "PROBLEM", n: "Objects and commits", h: "Why does the worker not find the order?", 
      p: ["Two mistakes are made by nearly everybody. The first: the whole order goes into the message. Ten minutes later the worker takes it out, but meanwhile the customer has changed the address, and the invoice goes to the old one. Send the **id** and load the fresh state in the worker. The second: `send_invoice.delay(order.id)` stands before the commit. The worker is fast, looks into the database, and the order is not visible yet: `Order.DoesNotExist`.",
          "In tests this never happens, and in production once in a thousand times. So send only **after the commit**. In Django this is `transaction.on_commit(lambda: send_invoice.delay(order.id))`, or directly `send_invoice.delay_on_commit(order.id)`, which Celery offers for Django. A gap remains: if the process dies between commit and sending, the mail is never sent. For most mails this is acceptable. If it is not, you need the outbox, which the architecture module explains."],
      c: ["warn","Send ids and not objects, and only after the commit. Otherwise the worker sees old data or none."], bad: ["broker"], o: {"mem":{"l":"Objects and commits","c":["delay(order.id), then commit","worker is faster than the commit","DoesNotExist, once in a thousand orders"],"hl":[2]}},
      f: [["broker","mem","bad","worker is faster than the commit"]], note: "transaction.on_commit(lambda: send_invoice.delay(order.id))", m: ["delay(order.id), then commit","worker is faster than the commit","DoesNotExist, once in a thousand orders"] },
    { tag: "CONCEPT", n: "Inside the worker", h: "What does “prefork” mean?", 
      p: ["A worker is not one process but a family. The main process talks to the broker and fetches messages. It passes them to **child processes** that it has started beforehand, hence *prefork*. Their number is the concurrency; the default is the number of CPUs, and since 5.7 this respects the limit of a container. Each child runs one task at a time. If a child dies, for example of a lack of memory, the main process starts a new one.",
          "For pure waiting, processes are expensive: 200 processes for 200 open HTTP requests would need gigabytes. For this there are the pools `threads` and `gevent`, `celery -A shop worker --pool=threads --concurrency=100`. For computing stay with prefork, because of the GIL. A leak in a library is limited by `--max-tasks-per-child=500`: afterwards the child is replaced. On Windows prefork is not supported; for developing there use `--pool=solo`, which runs everything in one process."],
      c: ["key","One main process fetches, children run one task each. Computing: prefork. Waiting: threads or gevent."], on: ["worker"], o: {"mem":{"l":"Inside the worker","c":["--concurrency=4, prefork","4 children, each 1 task","at most 4 tasks at the same moment"],"hl":[2]}},
      f: [["worker","mem","good","4 children, each 1 task"]], note: "celery -A shop worker --concurrency=4 --max-tasks-per-child=500", m: ["--concurrency=4, prefork","4 children, each 1 task","at most 4 tasks at the same moment"],
      table: [["Pool","Good for"],["prefork","computing, PDFs, images"],["threads","waiting for network and database"],["gevent","many hundreds of waiting calls"],["solo","debugging, Windows"]] },
    { tag: "CONCEPT", n: "Prefetch", h: "Why does one worker sit idle while another has a full tray?", 
      p: ["A worker does not fetch one message at a time but reserves some in advance, `worker_prefetch_multiplier`, 4 for each child by default. With short tasks that saves many trips to the broker. With long tasks it is unfair: worker A has reserved sixteen reports of ten minutes each. Worker B is started to help, finds an empty queue and does nothing. The reserved messages stay with A until it dies or finishes.",
          "So the rule: short and equal tasks, keep the prefetch; long or very different ones, set it to 1. Then each child has one message in work and one waiting. If even that is too much, combine it with `task_acks_late=True`: then the message counts as reserved until it is done, and really only the running ones are held. What that means for reliability is the subject of the next lesson. In the second program below you can compare the two numbers."],
      c: ["key","Workers reserve messages. For long tasks set the prefetch to 1, otherwise others wait although work exists."], on: ["worker"], o: {"mem":{"l":"Prefetch","c":["16 reports, 2 workers, prefetch 16","A has reserved all of them","B is idle for two and a half hours"],"hl":[2]}},
      f: [["worker","mem","good","A has reserved all of them"]], note: "worker_prefetch_multiplier = 1", m: ["16 reports, 2 workers, prefetch 16","A has reserved all of them","B is idle for two and a half hours"] },
    { tag: "SOLUTION", n: "Queues and routing", h: "How do I keep a report from blocking the mails?", 
      p: ["Ten thousand newsletter mails are in the queue, and behind them a password reset. The customer waits for twenty minutes. A queue knows no importance, it is a line. So use several: `mail_fast`, `bulk`, `reports`. `task_routes` in the configuration says which task goes where, so the calls in the code remain unchanged. Then start workers for certain queues: `celery -A shop worker -Q mail_fast -c 4`, and another with `-Q reports -c 1`.",
          "Separate by **behaviour** and not by subject: urgent and slow must not share a queue, nor computing and waiting. Three or four queues are usually enough; with thirty nobody knows any more which worker serves what. The classic mistake is a queue without a worker. The messages are accepted, nothing reports an error, and nothing happens. So watch the length of each queue, and above all the age of the oldest message."],
      c: ["key","Urgent and slow never share a queue. Every queue needs a worker, and somebody who watches its age."], on: ["broker"], o: {"mem":{"l":"Queues and routing","c":["password reset behind 10,000 newsletters","own queue “mail_fast”, own worker","sent after one second"],"hl":[2]}},
      f: [["broker","mem","good","own queue “mail_fast”, own worker"]], note: "task_routes = {\"mail.reset\": {\"queue\": \"mail_fast\"}, \"report.*\": {\"queue\": \"reports\"}}", m: ["password reset behind 10,000 newsletters","own queue “mail_fast”, own worker","sent after one second"] },
    { tag: "CONCEPT", n: "Results", h: "How do I learn what came out?", 
      p: ["Without a backend: not at all, and often that is fine. Whoever sends a mail wants no return value; set `ignore_result=True` and save the storage. With a backend you ask by the id: `AsyncResult(id).state` is `PENDING`, `STARTED`, `RETRY`, `SUCCESS` or `FAILURE`. Beware of `PENDING`: it also means “never heard of it”. A wrong id is pending for ever. Results are deleted after a day by default, `result_expires`.",
          "For the browser this gives the usual pattern: `POST /reports` answers with 202 and an address, `GET /reports/42` says “in work” or “ready, here is the file”. But keep this state in **your own table**, not in the backend of Celery. Then you know who may see the report, it survives a change of the tool, and “which reports failed yesterday?” is a normal query. Large results belong in a file store such as S3, and only the address goes into the table."],
      c: ["key","`PENDING` also means unknown. What users see belongs in your own table."], on: ["backend"], o: {"mem":{"l":"Results","c":["POST /reports","202 Accepted, /reports/42","later: status “ready” and a link to the file"],"hl":[2]}},
      f: [["backend","mem","good","202 Accepted, /reports/42"]], note: "AsyncResult(\"wrong-id\").state   # PENDING, for ever", m: ["POST /reports","202 Accepted, /reports/42","later: status “ready” and a link to the file"] },
    { tag: "PROBLEM", n: "Waiting inside a task", h: "Why has everything come to a standstill?", 
      p: ["A task starts three others and waits: `[t.get() for t in parts]`. In the test it works. In production there are four children, and at some moment four such tasks arrive at once. Each occupies a child and waits for tasks that can only run when a child is free. Nobody moves any more: a **deadlock**. Celery warns, “Never call result.get() within a task!”, and raises a RuntimeError. The option that switches the warning off does not remove the reason.",
          "The same holds in the web app: with `delay(…).get()` in a request you have the four seconds back, and more besides. If a step needs the results of others, describe it as a workflow: a **chord** starts the parts and calls a function with all results at the end, without anybody waiting. That comes in the third lesson. And if you find that you always wait for the result anyway, then it perhaps was no background job in the first place, but a function call."],
      c: ["warn","`.get()` in a task occupies a place and waits for a place. Describe the order as a workflow."], bad: ["worker"], o: {"mem":{"l":"Waiting inside a task","c":["4 children, 4 parents that wait","the parts find no free child","standstill, until somebody restarts"],"hl":[2]}},
      f: [["worker","mem","bad","the parts find no free child"]], note: "RuntimeError: Never call result.get() within a task!", m: ["4 children, 4 parents that wait","the parts find no free child","standstill, until somebody restarts"] },
    { tag: "TRADE-OFF", n: "Which work belongs outside?", h: "Should everything become a task now?", 
      p: ["Outside belongs whatever takes long, may fail and be repeated, depends on foreign services, or happens at a certain time: mails, PDFs, images, webhooks, reports, imports. Inside stays what the answer needs: the price, the stock, the order itself. Payment is in between; often the request only starts it, and a webhook brings the result. A task has a price too. You operate a broker and workers, errors appear in another place, and the user sees a state that is still changing.",
          "For a little work after the answer there are smaller solutions: `BackgroundTasks` in FastAPI runs in the same process and is lost at a restart, which is fine for a log entry but not for an invoice. For one job at night cron is enough. If you have PostgreSQL and no broker, a table with `SKIP LOCKED` as a queue goes a long way, with the advantage that order and job are stored in one transaction. Celery pays off with many tasks, several queues and workflows."],
      c: ["key","Outside: slow, repeatable, foreign, scheduled. Inside: what the answer needs. For little work choose a smaller tool."], on: ["web"], o: {"mem":{"l":"Which work belongs outside?","c":["resize an uploaded image","slow and repeatable","task; the page shows a placeholder until then"],"hl":[2]}},
      f: [["web","mem","good","slow and repeatable"]], note: "FastAPI BackgroundTasks: gone at a restart", m: ["resize an uploaded image","slow and repeatable","task; the page shows a placeholder until then"],
      table: [["Need","Tool"],["a log entry after the answer","`BackgroundTasks`"],["one job at night","cron"],["jobs with the same transaction","table + `SKIP LOCKED`"],["many tasks, queues, workflows","Celery"]] },
    { tag: "INTERVIEW", n: "“What happens after .delay()?”", h: "How deep can you go?", 
      p: ["“`delay` serialises name and arguments to JSON and sends them to the broker, by default into the queue `celery`. It returns an AsyncResult with an id. A worker’s main process has reserved the message, checks the name in its registry and passes it to a free child. The child runs the function, stores the result in the backend, and the message is confirmed. By default that happens *before* the function runs.” With the last sentence you have opened the subject of reliability by yourself.",
          "Frequent questions: “Why ids and not objects?” Old data, size, serialisation. “Task sent before the commit?” The worker does not find the row; `on_commit`. “How many workers?” For computing the number of cores, for waiting many more threads; then measure the age of the queue. “How do you test tasks?” Call the function directly, check that it was sent, and one test with a real worker. “Celery or cron?” Say what each cannot do."],
      c: ["key","Serialise, broker, reserve, child, backend, confirm. And say that confirming comes first by default."], on: ["worker"], o: {"mem":{"l":"“What happens after .delay()?”","c":["“What happens after .delay()?”","six stations","the last one leads to reliability"],"hl":[2]}},
      f: [["worker","mem","good","six stations"]], note: "“By default the message is confirmed before the task runs.”", m: ["“What happens after .delay()?”","six stations","the last one leads to reliability"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A task is a function with a name that another process runs. Between them stands a broker with queues. The message is JSON and small: ids, not objects, and sent only after the commit. The worker consists of a main process and children; prefork for computing, threads or gevent for waiting, and a prefetch of 1 for long tasks. Urgent and slow work have different queues, and each queue has a worker.",
          "Results are optional, `PENDING` means nothing, and what users see is stored in your own table. Never wait for another task within a task. Up to now we have assumed that everything goes well. But the worker can be killed in the middle, the mail server can refuse, the message can arrive twice. How to write tasks that survive all this is shown in the next lesson, and it is the more important half."],
      c: ["key","Small messages, separate queues, no waiting in tasks. Next: what happens when something breaks."], on: ["broker"], o: {"mem":{"l":"The rules","c":["slow work in the request","id into the queue after the commit","fast answer, and a worker does the rest"],"hl":[2]}},
      f: [["broker","mem","good","id into the queue after the commit"]], note: "on_commit(lambda: task.delay(obj.id))", m: ["slow work in the request","id into the queue after the commit","fast answer, and a worker does the rest"] },
  ],
  code: { title: 'PYTHON', name: "mini_celery.py", src: `import json, uuid
from collections import defaultdict, deque

class MiniCelery:
    def __init__(self, routes=None):
        self.registry, self.queues, self.backend = {}, defaultdict(deque), {}
        self.routes = routes or {}

    def task(self, name):
        def register(func):
            self.registry[name] = func
            func.delay = lambda *args: self.send(name, args)
            return func
        return register

    def send(self, name, args):
        message = json.dumps({"id": uuid.uuid4().hex[:8], "task": name, "args": args})     # objects fail here
        self.queues[self.routes.get(name, "celery")].append(message)
        return json.loads(message)["id"]

    def state(self, task_id):
        return self.backend.get(task_id, ("PENDING", None))

    def worker(self, *queues):
        for name in queues:
            while self.queues[name]:
                message = json.loads(self.queues[name].popleft())
                try:
                    result = self.registry[message["task"]](*message["args"])
                    self.backend[message["id"]] = ("SUCCESS", result)
                except Exception as error:
                    self.backend[message["id"]] = ("FAILURE", repr(error))

ORDERS = {17: "ann@example.com"}
app = MiniCelery(routes={"report.year": "reports"})

@app.task("invoice.send")
def send_invoice(order_id):
    return f"invoice {order_id} to {ORDERS[order_id]}"      # loads the fresh state

@app.task("report.year")
def report(year, columns):
    return f"{year}: {columns!r}"

first, missing = send_invoice.delay(17), send_invoice.delay(99)
rep = report.delay(2026, ("day", "sum"))
print("waiting:", {name: len(queue) for name, queue in app.queues.items()}, app.state(first))
app.worker("celery")                                        # serves only this queue
print("first:  ", app.state(first))
print("missing:", app.state(missing))
print("report: ", app.state(rep), "- no worker for its queue")
app.worker("reports")
print("report: ", app.state(rep), "- the tuple became a list")
print("wrong id:", app.state("nonsense"))
try:
    send_invoice.delay(object())
except TypeError as error:
    print("object: ", error)`, out: `waiting: {'celery': 2, 'reports': 1} ('PENDING', None)
first:   ('SUCCESS', 'invoice 17 to ann@example.com')
missing: ('FAILURE', 'KeyError(99)')
report:  ('PENDING', None) - no worker for its queue
report:  ('SUCCESS', "2026: ['day', 'sum']") - the tuple became a list
wrong id: ('PENDING', None)
object:  Object of type object is not JSON serializable
` },
  codes: [{ title: 'PYTHON', name: "prefetch.py", src: `from collections import deque

def simulate(tasks, prefetch, second_starts=5):
    """Two workers with one child each. Times in minutes. Worker B is started later."""
    queue, reserved = deque(tasks), {"A": deque(), "B": deque()}
    busy_until, minute, log = {"A": 0, "B": 0}, 0, {"A": 0, "B": 0}
    while queue or any(reserved.values()) or max(busy_until.values()) > minute:
        for worker in "AB":
            if worker == "B" and minute < second_starts:
                continue
            while queue and len(reserved[worker]) < prefetch:
                reserved[worker].append(queue.popleft())        # taken from the queue, nobody else sees it
            if busy_until[worker] <= minute and reserved[worker]:
                busy_until[worker] = minute + reserved[worker].popleft()
                log[worker] += 1
        minute += 1
    return minute, log

reports = [10] * 16
for prefetch in 16, 4, 1:
    minutes, done = simulate(reports, prefetch)
    print(f"prefetch {prefetch:2}: ready after {minutes:3} minutes, tasks per worker {done}")`, out: `prefetch 16: ready after 160 minutes, tasks per worker {'A': 16, 'B': 0}
prefetch  4: ready after  85 minutes, tasks per worker {'A': 8, 'B': 8}
prefetch  1: ready after  85 minutes, tasks per worker {'A': 8, 'B': 8}
` }, { title: 'PYTHON', name: "shop/tasks.py", norun: true, src: `from celery import Celery

app = Celery("shop", broker="redis://localhost:6379/0", backend="redis://localhost:6379/1")
app.conf.update(
    task_routes={"mail.reset": {"queue": "mail_fast"}, "report.*": {"queue": "reports"}},
    task_ignore_result=True,                   # only those who need a result switch it on
    worker_prefetch_multiplier=1,
    task_time_limit=300,                       # seconds, then the child is killed
    task_soft_time_limit=270,                  # SoftTimeLimitExceeded first, to clean up
)

@app.task(name="invoice.send")
def send_invoice(order_id: int) -> None:
    order = load_order(order_id)               # fresh from the database
    mail(order.email, make_pdf(order))

# in the web app
def checkout(cart):
    with transaction.atomic():
        order = Order.objects.create(cart=cart)
        transaction.on_commit(lambda: send_invoice.delay(order.id))
    return order

# celery -A shop.tasks worker -Q celery,mail_fast --concurrency=4
# celery -A shop.tasks worker -Q reports --concurrency=1` }],
  quiz: [["What does `send_invoice.delay(17)` do?",["It runs the function in a thread","It writes a message into the broker and returns at once","It waits for the worker"],1,"The function itself runs later in a worker process."],["Why do you send the order id and not the order?",["JSON is slow","The broker allows only numbers","The worker should load the fresh state, and objects cannot be put into JSON"],2,"Between sending and running something may have changed."],["`AsyncResult(id).state` is PENDING. What do you know?",["Little: waiting, or the id does not exist","The task is running","The task will come soon"],0,"Unknown ids are pending for ever."]],
  cheat: ["Producer writes a message, broker keeps it, worker runs the function, backend stores the result (optional).","`f(17)` here and now; `f.delay(17)` sends; `f.apply_async((17,), countdown=60, expires=300, queue=\"mail\")`.","Messages are JSON: tuples become lists, keys become texts. Send ids, no objects, no pickle.","Send after the commit: `transaction.on_commit(lambda: f.delay(obj.id))`.","Pools: prefork for computing, threads or gevent for waiting, solo for debugging and Windows.","Long tasks: `worker_prefetch_multiplier = 1`. Limits: `task_time_limit`, `task_soft_time_limit`.","Urgent and slow in different queues (`task_routes`, `-Q`). Watch the age of the oldest message.","Never `.get()` within a task. State for users belongs in your own table."],
}),
/* == end celery-basics == */
/* == celery-workflows == */
'celery-workflows': lesson({
  min: 30,
  learn: ["Join tasks with chain, group and chord","Know what is passed on, and stop it with immutable signatures","Say what happens if one part fails","Plan regular jobs with Beat, without starting them twice","Watch workers and queues, and know which numbers matter","See when Celery workflows are no longer the right tool"],
  met: ["Input", "Operation", "Result"],
  boxes: [["parts","Tasks","code","resize, upload, notify"],["flow","Workflow","branch","chain, group, chord"],["beat","Beat","clock","every day at six"],["watch","Monitoring","chart","age, errors, duration"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One product photo", h: "How do four steps become one job?", 
      p: ["A seller uploads a product photo. It must be checked, then cut into three sizes, then the sizes must be written into the database, and at the end the seller gets a message. The first step decides about all others. The three sizes are independent and may run at the same time. The database entry needs all three. The message comes last. As one large task this works, but if the last step fails, everything runs again.",
          "As four small tasks, each can be repeated and measured by itself. But who starts the next one? If each calls the following with `.delay()`, the order is hidden in four functions, and “when all three are ready” cannot be expressed at all. Celery calls the solution **Canvas**: you describe the order from outside, with chain, group and chord. The tasks know nothing of each other. In this lesson you build this photo, and then the clock that starts things by itself."],
      c: ["key","Small tasks, and the order is described from outside: chain, group, chord."], on: ["flow"], o: {"mem":{"l":"One product photo","c":["check → 3 sizes at once → save → notify","as one task or as four","four can be repeated one by one"],"hl":[2]}},
      f: [["flow","mem","good","as one task or as four"]], note: "check.s(7) | group(resize.s(w) for w in (200, 800, 1600)) | save.s(7) | notify.si(7)", m: ["check → 3 sizes at once → save → notify","as one task or as four","four can be repeated one by one"] },
    { tag: "CONCEPT", n: "Signatures", h: "How do I describe a call without making it?", 
      p: ["`resize.s(7, 800)` is a **signature**: the task, its arguments and options, ready to be sent later. It is like `functools.partial`, but as data. It can be put into JSON, passed to another task, and joined. `resize.s(800)` with too few arguments is also allowed: the missing ones are filled in later **from the front**. If the previous task returns the path, `resize` is called as `resize(path, 800)`.",
          "Often you do not want this. The notification at the end needs no result, only the id. For that there is the immutable form: `notify.si(7)`, with *i* for immutable. It ignores what comes from the front. The most frequent error message with workflows is “notify() takes 1 positional argument but 2 were given”, and it means: `s` written instead of `si`. Options can be set as well: `resize.s(800).set(queue=\"images\", countdown=5)`."],
      c: ["key","`.s()` takes the previous result as its first argument. `.si()` does not take anything."], on: ["parts"], o: {"mem":{"l":"Signatures","c":["previous result \"a.jpg\"","resize.s(800)","resize(\"a.jpg\", 800)"],"hl":[2]}},
      f: [["parts","mem","good","resize.s(800)"]], note: "notify.si(7)   # “takes 1 positional argument but 2 were given” → si is missing", m: ["previous result \"a.jpg\"","resize.s(800)","resize(\"a.jpg\", 800)"],
      table: [["Written","Called after a task that returns R"],["`f.s()`","`f(R)`"],["`f.s(1)`","`f(R, 1)`"],["`f.si(1)`","`f(1)`"]] },
    { tag: "CONCEPT", n: "Chain", h: "One after the other: who starts the next one?", 
      p: ["`chain(check.s(7), resize.s(800), save.s())` or shorter with the pipe `check.s(7) | resize.s(800) | save.s()`. Only the first task is sent. In its message lies the **rest of the chain**. When the worker has finished it, it sends the next one with the result as first argument. No process waits, no central place knows the state. That is why a chain survives the restart of a worker, as long as its messages are not lost.",
          "Two things follow. The results travel through the broker, so pass on ids and paths, not pictures. And the message of a long chain is large, because the rest is always inside. `result = flow.delay()` gives you the result of the **last** task; the previous ones are reached through `result.parent`. If a task fails, the chain stops there. The following ones are never sent, and their state remains PENDING, which looks as if they were still to come."],
      c: ["key","The rest of the chain lies in the message. Each worker sends the next task by itself."], on: ["flow"], o: {"mem":{"l":"Chain","c":["check.s(7)","resize.s(800)","save.s()"],"hl":[2]}},
      f: [["flow","mem","good","resize.s(800)"]], note: "chain(check.s(7), resize.s(800), save.s()).delay()", m: ["check.s(7)","resize.s(800)","save.s()"] },
    { tag: "CONCEPT", n: "Group", h: "How do I run a hundred at the same time?", 
      p: ["`group(resize.s(7, w) for w in (200, 800, 1600))` sends all at once. How many really run together is decided by the number of free children, not by you. The result is a `GroupResult`: `ready()`, `completed_count()`, and `get()` with the list **in the order of the group**, not in the order of finishing. For a progress bar, “37 of 100”, `completed_count()` is enough.",
          "With large quantities, think of the size. A hundred thousand customers as a hundred thousand tasks in one group: the web process builds and sends them for minutes, the backend is flooded, and with a crash in between nobody knows how far it got. `task.chunks(items, 500)` puts 500 calls into one message. Or better: a starting task reads the ids in pages and sends one task per page. Then each page can be repeated by itself, and the sending no longer sits in the request."],
      c: ["key","All at once, results in the order of the group. Large quantities in pages, not singly."], on: ["flow"], o: {"mem":{"l":"Group","c":["100,000 newsletters","200 tasks of 500 addresses each","quickly sent, each page can be repeated"],"hl":[2]}},
      f: [["flow","mem","good","200 tasks of 500 addresses each"]], note: "group(send_page.s(ids) for ids in batched(all_ids, 500)).delay()", m: ["100,000 newsletters","200 tasks of 500 addresses each","quickly sent, each page can be repeated"] },
    { tag: "SOLUTION", n: "Chord", h: "Who continues when all are finished?", 
      p: ["A **chord** is a group with an end: `chord([resize.s(7, 200), resize.s(7, 800)], save.s(7))`. When the last part is finished, `save` gets the list of all results as its first argument. In a chain it arises by itself: `group(…) | save.s(7)` becomes a chord. This is the answer to “do not wait in a task”: there is no waiting. The parts count.",
          "How? Each finished part increases a counter in the result backend, and whoever raises it to the full number sends the end. So a chord needs a **backend**, and none of its parts may have `ignore_result=True`, as otherwise nothing can be counted and passed on. With Redis the counter is atomic and fast. With the database or RPC as backend a helper task looks again every second. The second program below builds the counter. It also shows why it has to be atomic."],
      c: ["key","The parts count in the backend; the last one starts the end. No backend, no chord."], on: ["flow"], o: {"mem":{"l":"Chord","c":["3 sizes, counter 1, 2, 3","the third reaches the full number","save([a, b, c], 7) is sent"],"hl":[2]}},
      f: [["flow","mem","good","the third reaches the full number"]], note: "chord((resize.s(7, w) for w in SIZES), save.s(7)).delay()", m: ["3 sizes, counter 1, 2, 3","the third reaches the full number","save([a, b, c], 7) is sent"] },
    { tag: "PROBLEM", n: "A part fails", h: "What happens to the rest?", 
      p: ["In a chain it stops at the fault. In a group the others go on, only `get()` raises the exception. In a chord the end is **not** started if one part fails for good: the body gets the state FAILURE with a `ChordError`. The other two sizes exist, nobody writes them into the database, and the seller waits. In all cases you must say yourself what shall happen.",
          "For this there is `link_error`: `flow.on_error(photo_failed.si(7))` calls a task in case of a fault, which sets the status to “failed”. For a chord there is a second way that is often better: let the parts **not fail**. They catch what is expected and return a value such as `{\"width\": 800, \"error\": \"too small\"}`. The end always runs, looks at the list and decides: good enough, or not? Retries within a part are unproblematic, since only the final result counts."],
      c: ["warn","One failed part and the end of the chord never comes. Set an error task, or let the parts return their errors."], bad: ["flow"], o: {"mem":{"l":"A part fails","c":["1 of 3 sizes fails","ChordError, save does not run","photo stays “in work” for ever"],"hl":[2]}},
      f: [["flow","mem","bad","ChordError, save does not run"]], note: "flow.on_error(photo_failed.si(7)).delay()", m: ["1 of 3 sizes fails","ChordError, save does not run","photo stays “in work” for ever"],
      table: [["Form","One part fails"],["chain","the following ones are never sent"],["group","the others run on, `get()` raises"],["chord","the end does not run, `ChordError`"]] },
    { tag: "CONCEPT", n: "Beat", h: "Who starts something every day at six?", 
      p: ["`celery -A shop beat` is a clock and nothing else. It runs no tasks, it only **sends** them when they are due. The plan stands in the configuration: `beat_schedule = {\"daily-report\": {\"task\": \"report.daily\", \"schedule\": crontab(hour=6, minute=0)}}`. Instead of `crontab` a number of seconds is possible too. Set `timezone = \"Europe/Berlin\"`, since the default is UTC, and “at six” would otherwise be at seven or eight.",
          "It remembers the last run in a small file, `celerybeat-schedule`. In a container this file is gone after each restart, so an interval begins anew; and a job of 6:00 is left out if beat was just not running at 6:00. If users are to change the plan, `django-celery-beat` keeps it in the database. For important jobs, do not rely on the time: at each run ask “what has not been done yet?” Then a missed run does not matter, since the next one catches up."],
      c: ["key","Beat only sends. Set the time zone, and let the job ask what is still open."], on: ["beat"], o: {"mem":{"l":"Beat","c":["crontab(hour=6, minute=0)","beat sends report.daily","some worker runs it"],"hl":[2]}},
      f: [["beat","mem","good","beat sends report.daily"]], note: "timezone = \"Europe/Berlin\"", m: ["crontab(hour=6, minute=0)","beat sends report.daily","some worker runs it"] },
    { tag: "PROBLEM", n: "Twice at six", h: "Why did all customers get two newsletters?", 
      p: ["Somebody scaled the deployment to two copies, and beat was in it. Two clocks, two messages, two newsletters. **Beat must run exactly once.** So it needs a deployment of its own with one copy, and with the strategy “first stop the old one, then start the new one”, since otherwise two run during a release. Never start workers with `--beat` in production, as every copy then has a clock of its own.",
          "The second kind of double: a job runs every five minutes and sometimes needs seven. Then two overlap and process the same rows. A lock helps, such as `SET lock:sync NX EX 600` in Redis: whoever does not get it stops. The time limit of the lock must be longer than the job, but not infinite, or else a crash blocks it for ever. The best protection is again the key from the last lesson: `newsletter:2026-12-26:customer-17` in a unique column. Then two clocks do no harm."],
      c: ["warn","Two beats send everything twice. One copy only, a lock against overlapping, and a key per day and customer."], bad: ["beat"], o: {"mem":{"l":"Twice at six","c":["replicas: 2, beat inside","6:00 and 6:00","each customer has two newsletters"],"hl":[2]}},
      f: [["beat","mem","bad","6:00 and 6:00"]], note: "redis.set(\"lock:sync\", token, nx=True, ex=600)", m: ["replicas: 2, beat inside","6:00 and 6:00","each customer has two newsletters"] },
    { tag: "CONCEPT", n: "What must I watch?", h: "How do I notice that something is wrong?", 
      p: ["Four numbers are enough for the beginning. **Age of the oldest message** per queue, since it says how long customers wait; the length says less, because 10,000 short tasks can be a matter of seconds. **Error rate** and number of retries per task name. **Duration** per task name, the slowest percent and not the mean value. And **does anything run at all**: number of workers, and the time of the last success of each regular job.",
          "The last one is the most important alarm for scheduled jobs. A job that does not run creates no error. So turn it round: each success reports itself to an external service, and if the report is missing, it raises the alarm. This is called a dead man’s switch. For looking there is Flower, a web page with workers and tasks. For numbers over time use Prometheus or OpenTelemetry, whose instrumentation also connects the request with the task it sent, in one trace."],
      c: ["key","Age of the oldest message, errors, duration, last success. A job that does not run reports no error."], on: ["watch"], o: {"mem":{"l":"What must I watch?","c":["report.daily did not run","no error in any log","the missing “success” raises the alarm"],"hl":[2]}},
      f: [["watch","mem","good","no error in any log"]], note: "celery -A shop inspect active;  celery -A shop flower", m: ["report.daily did not run","no error in any log","the missing “success” raises the alarm"] },
    { tag: "CONCEPT", n: "Finding one task", h: "How do I follow order 17 through everything?", 
      p: ["Give the task a trace. Log at the beginning and end with name, id, attempt and business key: `order=17`. In the web request there is a request id; send it along as a header, `apply_async(headers={\"request_id\": …})`, and put it into each log line of the worker. Then one search shows the whole way from the click to the mail. With OpenTelemetry this happens automatically through signals.",
          "Celery’s **signals** are the place for such things: `task_prerun`, `task_postrun`, `task_failure`, `task_retry`, `worker_process_init`. The last one is also important for connections: whatever was opened before the fork must not be shared by the children, so open connection pools there. For errors use a collector such as Sentry; it groups the same ones and shows the arguments. Take care that there is no personal data in the arguments. Another reason to send ids only."],
      c: ["key","One id from the click to the mail, in each log line. Signals are the place for it."], on: ["watch"], o: {"mem":{"l":"Finding one task","c":["request_id=ab12","as header into the task, from there into each log line","one search shows the whole way"],"hl":[2]}},
      f: [["watch","mem","good","as header into the task, from there into each log line"]], note: "@worker_process_init.connect   # open connections here, after the fork", m: ["request_id=ab12","as header into the task, from there into each log line","one search shows the whole way"] },
    { tag: "TRADE-OFF", n: "Where Canvas ends", h: "When is a workflow too large for Celery?", 
      p: ["Three steps in a chain are pleasant. With twelve steps, conditions, waiting for a person and undoing when something fails, it becomes hard. The state of the whole exists nowhere, only messages. “Where is order 17?” cannot be answered. You cannot change a running workflow, and a chain that waits for three days for a signature is not possible. Then you begin to write status columns, and rebuild a workflow engine without noticing.",
          "Before this point: keep the **state in your own table** and let each task decide the next step, `if order.state == \"checked\": resize.delay(…)`. That is a simple state machine, easy to query and to repair. It suits most shops. If it becomes more, with waiting for days and undoing, look at Temporal, which comes at the end of this module. For data pipelines with dependencies between daily jobs there are Airflow, Dagster and Prefect."],
      c: ["key","Up to a handful of steps: Canvas. With state and conditions: own table. Days and undoing: Temporal."], on: ["flow"], o: {"mem":{"l":"Where Canvas ends","c":["“Where is order 17 right now?”","Canvas has no answer","a table with a state has one"],"hl":[2]}},
      f: [["flow","mem","good","Canvas has no answer"]], note: "if photo.state == \"checked\": resize_all.delay(photo.id)", m: ["“Where is order 17 right now?”","Canvas has no answer","a table with a state has one"],
      table: [["Need","Tool"],["2 to 5 steps, no waiting","chain, chord"],["state that people ask for","own table, one step per task"],["days, persons, undoing","Temporal"],["daily data pipelines","Airflow, Dagster, Prefect"]] },
    { tag: "INTERVIEW", n: "“Process 1 million rows”", h: "How do you divide it?", 
      p: ["“I would not make a million tasks and not one. A starting task reads the ids in pages of a thousand by the key, not by OFFSET, and sends one task per page. Each page is idempotent and can be repeated. The progress stands in a table: page, state, attempts. When the last page is finished, an atomic counter starts the end, that is a chord or my own query.” In addition: a queue of its own, so that the mails do not wait, and a limit for the load on the database.",
          "Further questions: “What happens in a chord if a part fails?” The end does not run; `on_error`, or errors as values. “How does the chord know that all are ready?” An atomic counter in the backend. “Beat twice?” One copy, a lock, a key per day. “How do you notice that a nightly job has not run?” Dead man’s switch. “Where does Canvas end?” State, waiting, undoing. With this you have shown the operation and not just the syntax."],
      c: ["key","Pages rather than single rows, progress in a table, one atomic counter for the end."], on: ["flow"], o: {"mem":{"l":"“Process 1 million rows”","c":["1,000,000 rows","1,000 pages of 1,000","one page fails: repeat one page"],"hl":[2]}},
      f: [["flow","mem","good","1,000 pages of 1,000"]], note: "WHERE id > :last ORDER BY id LIMIT 1000", m: ["1,000,000 rows","1,000 pages of 1,000","one page fails: repeat one page"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Describe the order from outside. A chain passes the result to the front of the next one, `si` prevents that. A group runs at once, a chord continues when all are ready, and needs a backend. Think about the failure for each form: who sets the status to “failed”? Pass on ids and paths, and divide large quantities into pages.",
          "Beat is a clock that may exist only once, with a time zone and with jobs that catch up on what is open. Watch the age of the oldest message, errors, duration and the last success. And notice when a workflow grows out of its shoes: as soon as somebody asks “where is it right now?”, the state belongs in a table. Celery is large, and often a smaller tool would be enough. The next lesson compares them: RQ, Dramatiq, ARQ and Taskiq."],
      c: ["key","chain, group, chord for a few steps. Beat once. State in the table as soon as somebody asks for it."], on: ["flow"], o: {"mem":{"l":"The rules","c":["photo: check → sizes → save → notify","chain with a chord in it, on_error","each step can be repeated by itself"],"hl":[2]}},
      f: [["flow","mem","good","chain with a chord in it, on_error"]], note: "check.si(7) | group(…) | save.s(7) | notify.si(7)", m: ["photo: check → sizes → save → notify","chain with a chord in it, on_error","each step can be repeated by itself"] },
  ],
  code: { title: 'PYTHON', name: "mini_canvas.py", src: `from dataclasses import dataclass

TASKS, LOG = {}, []

@dataclass(frozen=True)
class Sig:
    """A call as data: which task, which arguments, and whether it takes the previous result."""
    name: str
    args: tuple = ()
    fixed: bool = False

def task(func):
    TASKS[func.__name__] = func
    func.s = lambda *args: Sig(func.__name__, args)
    func.si = lambda *args: Sig(func.__name__, args, fixed=True)
    return func

def call(sig, previous=None, first=False):
    args = sig.args if sig.fixed or first else (previous, *sig.args)
    LOG.append(f"{sig.name}{args if len(args) != 1 else f'({args[0]!r})'}")
    return TASKS[sig.name](*args)

def run(flow, on_error=None):
    """A list is a chain. A tuple inside it is a group, and what follows a group gets all results: a chord."""
    result = None
    for i, step in enumerate(flow):
        try:
            result = ([call(s, result, i == 0) for s in step] if isinstance(step, tuple)
                      else call(step, result, i == 0))
        except Exception as error:
            LOG.append(f"stopped: {type(error).__name__}: {error}")
            return call(on_error, first=True) if on_error else None
    return result

@task
def check(photo): return f"{photo}.jpg"
@task
def resize(path, width):
    if width > 2000: raise ValueError(f"{width} is too large")
    return f"{path}@{width}"
@task
def save(files, photo): return f"{len(files)} files for {photo}"
@task
def notify(photo): return f"seller of {photo} informed"
@task
def failed(photo): return f"{photo}: failed"

def flow(sizes):
    return [check.s(7), tuple(resize.s(w) for w in sizes), save.s(7), notify.si(7)]

for title, steps in ("good", flow((200, 800))), ("one part fails", flow((200, 9999))), ("s instead of si", [check.s(7), notify.s(7)]):
    LOG.clear()
    result = run(steps, on_error=failed.si(7))
    print(f"--- {title}", *LOG, f"= {result}", sep="\\n  ")`, out: `--- good
  check(7)
  resize('7.jpg', 200)
  resize('7.jpg', 800)
  save(['7.jpg@200', '7.jpg@800'], 7)
  notify(7)
  = seller of 7 informed
--- one part fails
  check(7)
  resize('7.jpg', 200)
  resize('7.jpg', 9999)
  stopped: ValueError: 9999 is too large
  failed(7)
  = 7: failed
--- s instead of si
  check(7)
  notify('7.jpg', 7)
  stopped: TypeError: notify() takes 1 positional argument but 2 were given
  failed(7)
  = 7: failed
` },
  codes: [{ title: 'PYTHON', name: "chord_counter.py", src: `import random

class Backend:
    """Counts finished parts. incr is one step, as in Redis; get and set are two."""
    def __init__(self): self.count, self.results = 0, {}
    def incr(self):
        self.count += 1
        return self.count

def part_atomic(backend, total, i, started):
    yield                                                # the work; other workers go on here
    backend.results[i] = f"part {i}"
    if backend.incr() == total:
        started.append([backend.results[k] for k in range(total)])

def part_naive(backend, total, i, started):
    yield
    backend.results[i] = f"part {i}"
    seen = backend.count                                 # read …
    yield                                                # … somebody else gets in between …
    backend.count = seen + 1                             # … and write
    if backend.count == total:
        started.append(True)

def race(part, total=3, seed=0):
    rng, backend, started = random.Random(seed), Backend(), []
    running = [part(backend, total, i, started) for i in range(total)]
    while running:
        worker = rng.choice(running)
        if next(worker, "end") == "end":
            running.remove(worker)
    return len(started)

for name, part in ("atomic counter", part_atomic), ("read and write", part_naive):
    ends = [race(part, seed=s) for s in range(1000)]
    print(f"{name}: end started once in {ends.count(1)}, never in {ends.count(0)} of 1000 runs")`, out: `atomic counter: end started once in 1000, never in 0 of 1000 runs
read and write: end started once in 256, never in 744 of 1000 runs
` }, { title: 'PYTHON', name: "photos.py", norun: true, src: `from celery import Celery, chord, group
from celery.schedules import crontab

app = Celery("shop", broker="redis://localhost:6379/0", backend="redis://localhost:6379/1")
app.conf.timezone = "Europe/Berlin"
app.conf.beat_schedule = {
    "daily-report": {"task": "report.daily", "schedule": crontab(hour=6, minute=0)},
    "open-photos": {"task": "photo.catch_up", "schedule": 300.0, "options": {"expires": 240}},
}

SIZES = (200, 800, 1600)

def process(photo_id: int):
    flow = (
        check.si(photo_id)                                   # returns the path
        | group(resize.s(width) for width in SIZES)          # resize(path, width)
        | save.s(photo_id)                                   # save([files], photo_id): this makes it a chord
        | notify.si(photo_id)
    )
    return flow.on_error(photo_failed.si(photo_id)).delay()

@app.task(name="photo.catch_up")
def catch_up():
    """Does not rely on the clock: asks what is still open."""
    for photo_id in photos_without_sizes(older_than="10 minutes", limit=500):
        process(photo_id)

# celery -A photos worker --concurrency=4
# celery -A photos beat                                      # exactly one copy` }],
  quiz: [["What does the task after `resize.s(800)` in a chain get?",["Nothing","The result of resize as its first argument","The arguments of resize"],1,"With `.si()` it would get only its own arguments."],["One of three parts of a chord fails for good. What about the end?",["It runs with two results","It waits for a repetition","It does not run, and the chord has the state FAILURE"],2,"Use on_error, or let the parts return their errors as values."],["Why must beat run only once?",["Every copy sends all jobs, so they run twice","It needs much memory","The broker allows only one"],0,"Beat has no knowledge of other copies."]],
  cheat: ["`f.s(1)`: called as `f(result, 1)`. `f.si(1)`: called as `f(1)`. Options: `.set(queue=…, countdown=…)`.","Chain `a.s() | b.s()`: one after the other. Group: all at once, results in the order of the group.","Chord: group plus end; counts in the result backend, so no `ignore_result` for its parts.","Failure: chain stops, chord end does not run. `flow.on_error(f.si(id))`, or errors as return values.","Pass on ids and paths. Large quantities in pages (`chunks`, `itertools.batched`).","Beat: one copy, `timezone`, lock against overlapping, job asks “what is still open?”.","Watch: age of the oldest message, error rate, duration, last success (dead man’s switch).","“Where is it right now?” → state in your own table. Days, persons, undoing → Temporal."],
}),
/* == end celery-workflows == */
/* == rq-dramatiq-arq == */
'rq-dramatiq-arq': lesson({
  min: 30,
  learn: ["Name what RQ, Dramatiq, ARQ and Taskiq do differently from Celery","Compare queues by their defaults, not by their feature lists","Choose between processes, threads and async for tasks","Know when a table in the database is enough","Decide for a project, and give reasons","Move from one queue to another without losing work"],
  met: ["Input", "Operation", "Result"],
  boxes: [["simple","RQ","box","Redis, one process per job"],["solid","Dramatiq","shield","safe defaults"],["async","ARQ, Taskiq","bolt","for async code"],["table","Your database","db","SKIP LOCKED"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A lorry for three letters", h: "Do I always need Celery?", 
      p: ["A small shop sends mails and makes thumbnails: two kinds of tasks, a few thousand a day. The team has introduced Celery, and with it 200 pages of documentation, forty settings, and a surprise with the visibility timeout. Celery can do all of it and more. But who needs a van does not buy a lorry. At the other end another team has written everything in FastAPI with `async`, and their tasks do nothing but wait for other services. Celery starts eight processes for that.",
          "For both there is something more suitable. **RQ** is the simple one, **Dramatiq** the one with safe defaults, **ARQ** and **Taskiq** are built for `async`. And sometimes the database you have anyway is enough. The ideas of the previous lessons remain the same everywhere: at least once, idempotent, retries, limits. Different is what happens if you set nothing. That is exactly what this lesson compares."],
      c: ["key","The ideas are the same everywhere. What differs is what happens if you set nothing."], on: ["simple"], o: {"mem":{"l":"A lorry for three letters","c":["2 kinds of tasks, 5,000 a day","Celery with 40 settings","RQ or Dramatiq would be running after an hour"],"hl":[2]}},
      f: [["simple","mem","good","Celery with 40 settings"]], note: "Celery 5.7 · RQ 3.1 · Dramatiq 2.2 · ARQ 0.28 · Taskiq 0.13", m: ["2 kinds of tasks, 5,000 a day","Celery with 40 settings","RQ or Dramatiq would be running after an hour"] },
    { tag: "CONCEPT", n: "RQ", h: "How simple can a queue be?", 
      p: ["`queue = Queue(connection=Redis())`, then `queue.enqueue(send_invoice, 17)`. That is all: no app object, no decorator, any importable function is a task. Start the worker with `rq worker`. For each job it creates a **new process** by fork, runs it, and the process ends. This is slow to start, some milliseconds each time, but very clean: no leak, no left-over state, and a crash hits only this one job. The main process stays alive and puts the job among the failed ones.",
          "Errors go into the `FailedJobRegistry`, where you can look at them and start them again; the default is no retry, `retry=Retry(max=3, interval=[10, 60, 300])` switches it on. The rest fits on a page: `enqueue_in` for later, `depends_on` for an order, `rq cron` for regular jobs, and since 3.0 a rate limit. Only Redis or Valkey is possible as a broker. And the arguments are pickled by default, so nobody else may get into this Redis; `JSONSerializer` is available."],
      c: ["key","RQ: any function, only Redis, a new process per job. Simple and clean, not fast."], on: ["simple"], o: {"mem":{"l":"RQ","c":["queue.enqueue(send_invoice, 17)","rq worker makes a process for it","finished, process gone, memory free"],"hl":[2]}},
      f: [["simple","mem","good","rq worker makes a process for it"]], note: "queue.enqueue(send_invoice, 17, retry=Retry(max=3, interval=[10, 60, 300]))", m: ["queue.enqueue(send_invoice, 17)","rq worker makes a process for it","finished, process gone, memory free"] },
    { tag: "CONCEPT", n: "Dramatiq", h: "What does “safe by default” mean?", 
      p: ["Dramatiq came about out of annoyance with Celery’s defaults. `@dramatiq.actor` makes a function an *actor*, `send_invoice.send(17)` sends. Without a single setting: the message is confirmed **after** the work, a failed one is repeated up to twenty times with growing pauses, a task may run for ten minutes, and what fails for good ends up in a dead-letter queue, where it stays for a week. With Celery you have to switch each of these on.",
          "The worker is `dramatiq shop.tasks`, with several processes and eight threads in each, so it suits waiting work directly. Broker: RabbitMQ or Redis. Everything around the task is **middleware**: time limits, retries, metrics for Prometheus, your own things. Results, rate limits and `group` or `pipeline` exist too, but as an addition. Regular jobs it does not do itself; for these take cron, APScheduler or `dramatiq-crontab`. As retries are on, the rule applies from the first day: write idempotent tasks."],
      c: ["key","Dramatiq: late confirmation, 20 retries with backoff, time limit and dead letters without any setting."], on: ["solid"], o: {"mem":{"l":"Dramatiq","c":["@dramatiq.actor, nothing else","mail server is down for an hour","tried again and again until it works"],"hl":[2]}},
      f: [["solid","mem","good","mail server is down for an hour"]], note: "@dramatiq.actor(max_retries=5, time_limit=60_000)   # milliseconds", m: ["@dramatiq.actor, nothing else","mail server is down for an hour","tried again and again until it works"] },
    { tag: "CONCEPT", n: "Async queues", h: "What if my tasks are async def?", 
      p: ["Your code calls ten services with `await`. In Celery you would write `asyncio.run(…)` in each task: a new event loop each time, no shared connection pool, and one process per task. An async worker instead has **one loop** and runs hundreds of tasks in it at the same time. The HTTP client and the database pool are opened once at the start and passed to each task. For waiting work one process can replace fifty.",
          "The price is that of asyncio: a single blocking call, such as `requests.get` or a large PDF, stops all tasks in this process. Time limits work only at an `await`. So computing goes into a process pool or a queue of its own. **ARQ** was the first popular one of this kind, small and with Redis, but it is in maintenance mode: errors are corrected, new things do not come. **Taskiq** is its lively successor, with several brokers and a style like FastAPI, but still with a zero in front of its version number."],
      c: ["key","One loop, hundreds of waiting tasks, shared connections. One blocking call stops all."], on: ["async"], o: {"mem":{"l":"Async queues","c":["300 calls of 2 seconds","prefork with 8 processes: 75 s","async with 100 at once: 6 s"],"hl":[2]}},
      f: [["async","mem","good","prefork with 8 processes: 75 s"]], note: "ARQ: maintenance mode. Taskiq: active, version 0.x.", m: ["300 calls of 2 seconds","prefork with 8 processes: 75 s","async with 100 at once: 6 s"] },
    { tag: "CONCEPT", n: "Taskiq from close up", h: "What does it look like with FastAPI?", 
      p: ["`broker = RedisStreamBroker(url)`, `@broker.task async def send_invoice(order_id: int, http: Annotated[Client, TaskiqDepends(client)])`, and to send it `await send_invoice.kiq(17)`. The dependencies are known from FastAPI, and with `taskiq-fastapi` you can even use the same ones. The arguments are checked by Pydantic, and since `kiq` is typed, mypy notices a wrong argument already at the place where it is sent.",
          "The broker is a package of its own: Redis Streams, RabbitMQ, NATS, Kafka. Look at each of them: does it confirm? What happens to a message whose worker has died? A Redis list, for example, does not confirm, Redis Streams do. Retries are a middleware that you have to add, regular jobs are done by `taskiq scheduler`, of which, as with beat, exactly one may run. It is young: the interface can still change. So pin the version, and keep the logic in normal functions."],
      c: ["key","Taskiq feels like FastAPI: types, dependencies, async. Choose a broker that confirms, and add retries."], on: ["async"], o: {"mem":{"l":"Taskiq from close up","c":["await send_invoice.kiq(17)","Redis Streams, taskiq worker","the task gets the shared HTTP client"],"hl":[2]}},
      f: [["async","mem","good","Redis Streams, taskiq worker"]], note: "broker = RedisStreamBroker(url).with_middlewares(SmartRetryMiddleware(…))", m: ["await send_invoice.kiq(17)","Redis Streams, taskiq worker","the task gets the shared HTTP client"] },
    { tag: "THEORY", n: "Compare the defaults", h: "What happens if you set nothing?", 
      p: ["Feature lists look nearly the same. More honest are the questions from the lesson about reliability, asked of each tool without a single setting. Worker dies in the middle: with Celery the task is lost, with Dramatiq it comes again, with RQ it is noticed and counts as failed. The function raises an exception: Celery and RQ note a failure and stop, Dramatiq repeats it twenty times. The function hangs: Celery waits for ever, RQ ends it after three minutes, Dramatiq after ten.",
          "None of these is wrong, but you should know it. Three minutes in RQ surprise anybody whose report takes five. Twenty repetitions surprise anybody whose task is not idempotent. And “for ever” surprises nearly everybody. So write a small table for your project, with your settings in it: confirmation, retries, limit, what becomes of the failed ones. If you can fill it in, you have understood your queue. If not, you will fill it in at night."],
      c: ["key","Ask each queue: worker dies? exception? hangs? Where do the failed ones go?"], on: ["solid"], o: {"mem":{"l":"Compare the defaults","c":["the function hangs, no setting","Celery: for ever","RQ: 3 minutes, Dramatiq: 10 minutes"],"hl":[2]}},
      f: [["solid","mem","good","Celery: for ever"]], note: "Queue(default_timeout=600)   # RQ, seconds", m: ["the function hangs, no setting","Celery: for ever","RQ: 3 minutes, Dramatiq: 10 minutes"],
      table: [["Without settings","Celery","RQ","Dramatiq"],["worker dies","lost","failed","runs again"],["exception","failed","failed","20 retries"],["hangs","for ever","180 s","10 min"],["arguments","JSON","pickle","JSON"]] },
    { tag: "SOLUTION", n: "The table as a queue", h: "Is my PostgreSQL enough?", 
      p: ["A table `jobs` with id, name, arguments, `run_at`, attempts and state. The web app inserts a row, **in the same transaction** as the order. So the whole problem “sent before the commit” is gone, as is the outbox. A worker takes the next one with `SELECT … WHERE run_at <= now() ORDER BY run_at LIMIT 1 FOR UPDATE SKIP LOCKED`. `FOR UPDATE` locks the row, `SKIP LOCKED` lets other workers take the next one instead of waiting. If the worker dies, its transaction ends, and the row is free again.",
          "There are finished libraries for this: **Procrastinate** and PGQueuer, also with `LISTEN/NOTIFY`, so that nobody has to ask every second. Some hundred to a few thousand jobs per second are possible, which is more than most shops need. The limit is something else: a long job holds a transaction open, which hinders the cleaning of tables. So for long jobs set the state to “running” with a time and commit, and take back what is too old."],
      c: ["key","The job is in the same transaction as the data. `FOR UPDATE SKIP LOCKED` gives each worker a different row."], on: ["table"], o: {"mem":{"l":"The table as a queue","c":["INSERT order, INSERT job, COMMIT","both or neither","no broker, no gap, one thing less to operate"],"hl":[2]}},
      f: [["table","mem","good","both or neither"]], note: "SELECT id FROM jobs WHERE run_at <= now() ORDER BY run_at LIMIT 1 FOR UPDATE SKIP LOCKED", m: ["INSERT order, INSERT job, COMMIT","both or neither","no broker, no gap, one thing less to operate"] },
    { tag: "CONCEPT", n: "What has changed lately", h: "Which news matter to you?", 
      p: ["**Django 6.0** has brought `django.tasks`: `@task` and `.enqueue()` as a common interface. Django defines only this interface; the delivery is done by a backend, and the built-in ones are for development and tests. For real operation you add one that keeps jobs in the database or in Redis. So a library can offer tasks without deciding on a queue for you. **RQ 3.0** added rate limits, made `rq cron` use the local time zone in place of UTC, and officially supports Python 3.15.",
          "**Celery 5.7** can count and repeat tasks whose child process was killed, and recognises the CPU limit of a container. **Dramatiq 2** has cleaned up old interfaces and is tested with free-threaded Python, in which its threads can really compute at the same time. **ARQ** only gets corrections. Before every change of a major version read the list of breaking changes, and let the queues run empty first, since old messages meet new code there too."],
      c: ["key","Django 6.0 brings the interface, not the worker. Before a major update read the breaking changes and empty the queues."], on: ["simple"], o: {"mem":{"l":"What has changed lately","c":["send_mail.enqueue(17) with django.tasks","a backend decides: table, Redis","the code remains the same when you change"],"hl":[2]}},
      f: [["simple","mem","good","a backend decides: table, Redis"]], note: "RQ 3.0: rq cron counts in local time and no longer in UTC", m: ["send_mail.enqueue(17) with django.tasks","a backend decides: table, Redis","the code remains the same when you change"] },
    { tag: "PROBLEM", n: "Traps when choosing", h: "Which reasons are bad?", 
      p: ["“It is faster.” In comparisons, empty tasks run through the queue, thousands per second. Your task makes a PDF and takes a second. Whether the queue needs 0.2 or 2 milliseconds for it does not matter. “It has more features.” Each one that you do not use is still in the documentation your colleague has to read. “It is new and modern.” Look at the date of the last release, the number of people who maintain it, and the open errors about lost tasks.",
          "And “we will write it ourselves”. A list in Redis with `LPUSH` and `BRPOP` is finished in twenty lines. Then a worker dies, and the message is gone. So you add a second list, then a clock, then retries, then a page to look at it, and after a year you have a bad Celery that only one person understands. The table with SKIP LOCKED is an exception, since the database already does the hard part: locking and releasing when somebody dies."],
      c: ["warn","Empty benchmarks, long feature lists and self-made Redis lists are bad advisers. Look at failures and maintenance."], bad: ["simple"], o: {"mem":{"l":"Traps when choosing","c":["BRPOP takes the message out","worker dies","nobody knows that it existed"],"hl":[2]}},
      f: [["simple","mem","bad","worker dies"]], note: "2 ms or 0.2 ms per message, with a task of 1,000 ms?", m: ["BRPOP takes the message out","worker dies","nobody knows that it existed"] },
    { tag: "TRADE-OFF", n: "Which one for whom?", h: "What do I recommend?", 
      p: ["**A database and few jobs**: a table or Procrastinate. **Simple, synchronous, Redis is there**: RQ, or Dramatiq if nothing may get lost. **Everything is async**: Taskiq, and test the behaviour at a crash yourself. **Many teams, workflows, several queues, RabbitMQ**: Celery, because everybody knows it, because there is an answer to each question, and because Flower, Sentry and OpenTelemetry support it. **Processes over days**: none of them, but Temporal. **Django**: since 6.0 it has an interface of its own, `django.tasks`, behind which different queues can stand.",
          "For most new projects with ordinary synchronous code I would begin with Dramatiq, or with the table, if the number is small. With Celery I would first set the values from the last lesson but one. What counts more than the choice: tasks are thin shells around normal functions. Then changing the queue later is a matter of a day and not of a quarter."],
      c: ["key","Few jobs: table. Simple: RQ. Safe: Dramatiq. Async: Taskiq. Large and with workflows: Celery."], on: ["simple"], o: {"mem":{"l":"Which one for whom?","c":["Django shop, PostgreSQL, 5,000 mails a day","no broker so far","a table or Procrastinate, done"],"hl":[2]}},
      f: [["simple","mem","good","no broker so far"]], note: "from django.tasks import task   # Django 6.0", m: ["Django shop, PostgreSQL, 5,000 mails a day","no broker so far","a table or Procrastinate, done"],
      table: [["Situation","Tool"],["PostgreSQL, few jobs","table, Procrastinate"],["Redis, simple","RQ"],["nothing may get lost","Dramatiq"],["async code","Taskiq"],["workflows, many teams","Celery"],["days, persons","Temporal"]] },
    { tag: "CASE", n: "Changing without a loss", h: "How do I get from Celery to Dramatiq?", 
      p: ["The logic is in `invoices.send(order_id)`, a normal function. Around it there is a shell of three lines for Celery, and now a second one for Dramatiq. Step one: start workers for both. Both shells call the same function, and the key in the database prevents doubles, also between the two systems. Step two: a switch per kind of task decides where the web app sends. First the thumbnails, a week later the mails, last the payments.",
          "Step three: when nothing has been sent to Celery for a week, look into its queues. Not only the normal ones, also the messages with `countdown` that are waiting in the memory of the workers, and the regular jobs of beat, which are easily forgotten. Only then switch it off. So there was never a night with a big change, and at any time you could go back with a switch. It works like this for every exchange of a part: both at the same time, a switch, small portions, and the old one goes last."],
      c: ["key","Logic in normal functions, both systems at once, a switch per task, the old one goes last."], on: ["solid"], o: {"mem":{"l":"Changing without a loss","c":["shell for Celery and shell for Dramatiq","both call invoices.send(17)","switch: thumbnails today, payments last"],"hl":[2]}},
      f: [["solid","mem","good","both call invoices.send(17)"]], note: "SENDER = {\"thumbnail\": \"dramatiq\", \"invoice\": \"celery\"}", m: ["shell for Celery and shell for Dramatiq","both call invoices.send(17)","switch: thumbnails today, payments last"] },
    { tag: "INTERVIEW", n: "“Why did you choose this queue?”", h: "What do they want to hear?", 
      p: ["Not a list of features but a decision. “We had PostgreSQL, about 5,000 jobs a day and two developers. The jobs had to be stored together with the order. So we took a table with SKIP LOCKED, and saved ourselves a broker and an outbox. If we ever had thousands per second or workflows, we would change, and as the tasks are normal functions, this would be easy.” Numbers, reason, limit and a way out: that is an answer from practice.",
          "Further questions: “RQ or Celery?” RQ for simple things with Redis; a process per job, few settings. “What does Dramatiq do better?” The defaults: late confirmation, retries, limits, dead letters. “Celery with async?” It has no async pool of its own for `async def`; so `asyncio.run` in the task, or a queue made for it. “What does SKIP LOCKED do?” Give each worker a different row without anybody waiting. “Why not a Redis list?” BRPOP takes the message out before the work."],
      c: ["key","Numbers, reason, limit and way out. And know the defaults of your own queue."], on: ["table"], o: {"mem":{"l":"“Why did you choose this queue?”","c":["“RQ or Celery?”","first ask: how many, what kind, what may get lost?","then recommend"],"hl":[2]}},
      f: [["table","mem","good","first ask: how many, what kind, what may get lost?"]], note: "“The tasks are normal functions, so we could change.”", m: ["“RQ or Celery?”","first ask: how many, what kind, what may get lost?","then recommend"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["All queues solve the same problem. Ask each one: when does it confirm, what does it repeat, when does it give up, and where do the failed ones go? RQ is the simplest, with a process per job. Dramatiq has the safest defaults. Taskiq fits async code, ARQ only gets corrections. Celery can do the most and wants the most knowledge. A table in PostgreSQL is enough surprisingly often, and stores job and data together.",
          "Keep the logic in normal functions and make them idempotent. Then the choice is not a marriage. Up to now the broker was a black box into which the library writes. But RabbitMQ and Kafka can do much more than hold tasks. They connect programs that know nothing of each other, also in other languages. In the next two lessons you talk to them directly."],
      c: ["key","Confirmation, retries, limit, failed ones: four questions for each queue. Logic in normal functions."], on: ["simple"], o: {"mem":{"l":"The rules","c":["a new project","how many, sync or async, what may get lost?","the smallest tool that answers all three"],"hl":[2]}},
      f: [["simple","mem","good","how many, sync or async, what may get lost?"]], note: "table → RQ / Dramatiq / Taskiq → Celery → Temporal", m: ["a new project","how many, sync or async, what may get lost?","the smallest tool that answers all three"] },
  ],
  code: { title: 'PYTHON', name: "table_queue.py", src: `import json, sqlite3

class Jobs:
    """A queue as a table. In PostgreSQL: SELECT ... FOR UPDATE SKIP LOCKED instead of the lease."""
    def __init__(self, lease=60):
        self.db, self.lease = sqlite3.connect(":memory:", isolation_level=None), lease
        self.db.execute("""CREATE TABLE jobs (id INTEGER PRIMARY KEY, name TEXT, args TEXT, run_at REAL,
                           attempts INTEGER DEFAULT 0, state TEXT DEFAULT 'ready', error TEXT)""")
        self.db.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT)")

    def add(self, name, *args, run_at=0):
        self.db.execute("INSERT INTO jobs (name, args, run_at) VALUES (?, ?, ?)", (name, json.dumps(args), run_at))

    def take(self, now):
        """One step for the database: choose a row and mark it. A dead worker's job is free after the lease."""
        return self.db.execute("""
            UPDATE jobs SET state = 'running', attempts = attempts + 1, run_at = :now + :lease
            WHERE id = (SELECT id FROM jobs WHERE state IN ('ready', 'running') AND run_at <= :now ORDER BY run_at, id LIMIT 1)
            RETURNING id, name, args, attempts""", {"now": now, "lease": self.lease}).fetchone()

    def finish(self, id):
        self.db.execute("UPDATE jobs SET state = 'done' WHERE id = ?", (id,))

    def fail(self, id, now, attempts, error, max_attempts=3):
        state = "failed" if attempts >= max_attempts else "ready"
        self.db.execute("UPDATE jobs SET state = ?, run_at = ?, error = ? WHERE id = ?", (state, now + 10 * 2 ** attempts, error, id))

jobs = Jobs()
jobs.db.execute("BEGIN")
jobs.db.execute("INSERT INTO orders VALUES (17, 'Ann')")
jobs.add("invoice", 17)
jobs.db.execute("COMMIT")                                   # order and job: both or neither
jobs.db.execute("BEGIN")
jobs.db.execute("INSERT INTO orders VALUES (18, 'Bob')")
jobs.add("invoice", 18)
jobs.db.execute("ROLLBACK")
print("jobs after one commit and one rollback:", jobs.db.execute("SELECT count(*) FROM jobs").fetchone()[0])

jobs.add("thumbnail", 5)
jobs.add("broken", 1)
one, two = jobs.take(now=0), jobs.take(now=0)
print("two workers, different rows:", one[1], two[1])
jobs.finish(one[0])
print("the second worker dies. At 30:", jobs.take(now=30)[1], "- at 61:", (again := jobs.take(now=61))[1:3], "attempt", again[3])
jobs.finish(again[0])

now = 100
while job := jobs.take(now):                                # the broken one until it gives up
    id, name, args, attempts = job
    jobs.fail(id, now, attempts, "no such file")
    print(f"  {name}: attempt {attempts} at {now}")
    now += 200
print(jobs.db.execute("SELECT name, state, attempts, error FROM jobs").fetchall())`, out: `jobs after one commit and one rollback: 1
two workers, different rows: invoice thumbnail
the second worker dies. At 30: broken - at 61: ('thumbnail', '[5]') attempt 2
  broken: attempt 2 at 100
  broken: attempt 3 at 300
[('invoice', 'done', 1, None), ('thumbnail', 'done', 2, None), ('broken', 'failed', 3, 'no such file')]
` },
  codes: [{ title: 'PYTHON', name: "async_worker.py", src: `import asyncio, heapq

class Clock:
    """Simulated time, so that the comparison takes no real seconds."""
    def __init__(self): self.now, self.sleeping, self.n = 0.0, [], 0
    async def sleep(self, seconds):
        self.n += 1
        event = asyncio.Event()
        heapq.heappush(self.sleeping, (self.now + seconds, self.n, event))
        await event.wait()
    async def run(self, main):
        task = asyncio.ensure_future(main)
        while not task.done():
            for _ in range(5): await asyncio.sleep(0)
            if self.sleeping and not task.done():
                self.now, _, event = heapq.heappop(self.sleeping)
                event.set()
        return task.result()

async def worker(jobs, clock, at_once):
    """One loop, a semaphore, a shared context: the core of ARQ and Taskiq."""
    context, limit, done = {"http": "one shared client"}, asyncio.Semaphore(at_once), []
    async def one(name, func):
        async with limit:
            try:
                done.append((name, await func(context)))
            except Exception as error:
                done.append((name, repr(error)))
    async with asyncio.TaskGroup() as group:
        for name, func in jobs:
            group.create_task(one(name, func))
    return done

async def main():
    for at_once in 1, 8, 100:
        clock = Clock()
        async def call(context): await clock.sleep(2); return "ok"
        await clock.run(worker([(i, call) for i in range(300)], clock, at_once))
        print(f"300 calls of 2 s, {at_once:3} at once: {clock.now:5.0f} s")

    clock = Clock()
    async def good(context): return context["http"]
    async def bad(context): raise ValueError("wrong address")
    print(await clock.run(worker([("good", good), ("bad", bad), ("good again", good)], clock, 2)))

asyncio.run(main())`, out: `300 calls of 2 s,   1 at once:   600 s
300 calls of 2 s,   8 at once:    76 s
300 calls of 2 s, 100 at once:     6 s
[('good', 'one shared client'), ('bad', "ValueError('wrong address')"), ('good again', 'one shared client')]
` }, { title: 'PYTHON', name: "three_shells.py", norun: true, src: `def send_invoice(order_id: int) -> None:            # the logic: a normal, idempotent function
    ...

# --- RQ 3.1:  rq worker default
from redis import Redis
from rq import Queue, Retry
Queue(connection=Redis()).enqueue(send_invoice, 17, retry=Retry(max=3, interval=[10, 60, 300]), job_timeout=60)

# --- Dramatiq 2.2:  dramatiq shop.tasks
import dramatiq
@dramatiq.actor(max_retries=6, time_limit=60_000, queue_name="mail")
def invoice_actor(order_id: int) -> None:
    send_invoice(order_id)
invoice_actor.send(17)

# --- Taskiq 0.13:  taskiq worker shop.tasks:broker
from taskiq_redis import RedisStreamBroker
broker = RedisStreamBroker("redis://localhost:6379")
@broker.task(task_name="invoice.send")
async def invoice_task(order_id: int) -> None:
    await asyncio.to_thread(send_invoice, order_id)
# await invoice_task.kiq(17)` }],
  quiz: [["What does Dramatiq do without any setting if a task fails?",["It reports the failure and stops","It repeats it up to twenty times with growing pauses","It deletes it"],1,"Therefore the tasks have to be idempotent from the beginning."],["What does `FOR UPDATE SKIP LOCKED` do in a jobs table?",["It deletes locked rows","It waits for the other worker","Each worker gets a different row, and nobody waits"],2,"When a worker dies, its lock ends with its transaction."],["What stops all tasks of an async worker at once?",["A blocking call such as `requests.get`","An `await` of a slow service","An exception in one task"],0,"All run in one loop. Blocking things belong in threads or processes."]],
  cheat: ["RQ: `queue.enqueue(func, 17)`, only Redis/Valkey, new process per job, timeout 180 s, no retries unless `Retry(…)`, pickle.","Dramatiq: `@dramatiq.actor`, `f.send(17)`. Late confirmation, 20 retries with backoff, 10 minutes, dead letters by default.","ARQ: async with Redis, maintenance mode. Taskiq: async, types and dependencies like FastAPI, version 0.x.","Table: job in the same transaction, `FOR UPDATE SKIP LOCKED`; ready-made: Procrastinate.","Four questions: when does it confirm, what does it repeat, when does it give up, where do the failed ones go?","Computing → processes. Waiting → threads or async. One blocking call stops an async worker.","Never a bare Redis list: `BRPOP` removes the message before the work.","Tasks are thin shells around normal functions. Changing: both systems, a switch per task, the old one last."],
}),
/* == end rq-dramatiq-arq == */
/* == rabbitmq-python == */
'rabbitmq-python': lesson({
  min: 35,
  learn: ["Say what exchange, queue and binding do, and choose an exchange type","Publish so that no message is lost: durable, persistent, confirmed","Consume with acknowledgement and a sensible prefetch","Send bad messages to a dead-letter queue and retry with a pause","Use pika and aio-pika without the usual connection mistakes","Decide between RabbitMQ and Kafka"],
  met: ["Input", "Operation", "Result"],
  boxes: [["pub","Publisher","server","the shop"],["ex","Exchange","branch","sorts, keeps nothing"],["q","Queues","queue","keep until confirmed"],["con","Consumers","gear","mail, stock, statistics"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One order, four listeners", h: "Who has to know about an order?", 
      p: ["When somebody orders, the mail service, the warehouse, the statistics and, since yesterday, the bonus programme want to know. In the shop there are four calls, one after the other. Each new listener means a change in the shop, and if the statistics are down, the order hangs. With Celery it is a little better, but the shop still has to name each task. It knows everybody who is interested.",
          "Turn it round: the shop only announces, “order 17 has been placed”, and does not know who listens. For that you need somebody in the middle who distributes the message: **RabbitMQ**. Each service has its own queue and says itself what it wants to hear. The mail service can be written in Java and the statistics in Python, since all speak the same protocol, AMQP. In this lesson you use the broker directly, without Celery, and learn what a library has done for you until now."],
      c: ["key","The sender announces what has happened. Who listens is the business of the listeners."], on: ["ex"], o: {"mem":{"l":"One order, four listeners","c":["order 17 placed","announced once","mail, warehouse, statistics and bonus each get their own copy"],"hl":[2]}},
      f: [["ex","mem","good","announced once"]], note: "RabbitMQ 4.4 · pika 1.5 · aio-pika 10", m: ["order 17 placed","announced once","mail, warehouse, statistics and bonus each get their own copy"], hub: [["java","rabbitmq-amqp"]] },
    { tag: "CONCEPT", n: "Exchange, binding, queue", h: "Where does a message go?", 
      p: ["You never publish into a queue but to an **exchange**. It is a distributor and keeps nothing. **Queues** keep messages until a consumer has confirmed them. A **binding** connects the two and says which messages are to be let through. When a message arrives, the exchange looks at its bindings and puts one copy into each matching queue. Three queues match: three copies, each with its own fate.",
          "And if no queue matches? Then the message is **thrown away**, without an error. That is the first surprise for nearly everybody. The shop sends happily, a binding is missing, and nothing arrives anywhere. With `mandatory=True` you get such messages back, and with an *alternate exchange* they land in a queue for things without an owner. The second surprise: if you publish to the empty exchange `\"\"`, you do reach a queue directly by its name. That is a shortcut which hides the exchange, and most first examples use it."],
      c: ["key","Exchange distributes, binding decides, queue keeps. No matching binding means: gone, without an error."], on: ["ex"], o: {"mem":{"l":"Exchange, binding, queue","c":["message “order.placed”","3 of 4 bindings match","one copy in each of three queues"],"hl":[2]}},
      f: [["ex","mem","good","3 of 4 bindings match"]], note: "channel.basic_publish(exchange=\"shop\", routing_key=\"order.placed\", body=b\"…\")", m: ["message “order.placed”","3 of 4 bindings match","one copy in each of three queues"] },
    { tag: "CONCEPT", n: "The types", h: "Which exchange do I take?", 
      p: ["**direct** compares the routing key exactly: `mail` goes to the queues that are bound with `mail`. **fanout** ignores the key and copies to all bound queues, right for “everybody must know this”. **topic** compares patterns: the key consists of words with dots, `order.placed.eu`, and in the binding `*` stands for exactly one word and `#` for any number, also none. `order.*.eu` hears all events of European orders, `order.#` everything about orders, `#` everything.",
          "For events between services take **topic**. You begin with simple keys, and later somebody can listen more precisely without anything being changed at the sender. The key describes what has happened: subject, event, perhaps region, and not who shall receive it. `mail.send` would again be a command to a certain service. A fourth type, *headers*, compares headers instead of the key and is rarely needed."],
      c: ["key","direct: exactly equal. fanout: all. topic: patterns, `*` one word, `#` any number. For events: topic."], on: ["ex"], o: {"mem":{"l":"The types","c":["key order.placed.eu","bindings order.*.eu, order.#, invoice.*","the first two match"],"hl":[2]}},
      f: [["ex","mem","good","bindings order.*.eu, order.#, invoice.*"]], note: "channel.queue_bind(\"mail\", \"shop\", routing_key=\"order.placed.*\")", m: ["key order.placed.eu","bindings order.*.eu, order.#, invoice.*","the first two match"],
      table: [["Binding","order.placed.eu","order.placed","order"],["`order.*.eu`","yes","no","no"],["`order.*`","no","yes","no"],["`order.#`","yes","yes","yes"]] },
    { tag: "PROBLEM", n: "Three places to lose something", h: "Why is the message gone after a restart?", 
      p: ["First: the queue was not **durable**, so it does not exist any more after a restart of the broker. Second: the queue was durable, but the message was not **persistent**; for that you set `delivery_mode=2`. Both are needed, one alone is not enough. Third, and hardest to see: `basic_publish` returns at once. It has only written into a network buffer. If the connection breaks at that moment, or the broker has no space, you do not learn of it.",
          "Against the third there are **publisher confirms**. With `channel.confirm_delivery()` the broker answers each message, “I have it safe”, and in pika `basic_publish` then waits for this and otherwise raises an exception. For a quorum queue that means: the majority of the servers has it on disk. It costs a round trip, so for large amounts confirm in groups; aio-pika does it asynchronously. Without a confirmation you have only hoped, not sent."],
      c: ["warn","Durable queue, persistent message, confirmed publishing. If one of the three is missing, messages can vanish without an error."], bad: ["q"], o: {"mem":{"l":"Three places to lose something","c":["basic_publish without confirms","connection breaks","no exception, and the order is known to nobody"],"hl":[2]}},
      f: [["q","mem","bad","connection breaks"]], note: "channel.confirm_delivery();  properties=BasicProperties(delivery_mode=2)", m: ["basic_publish without confirms","connection breaks","no exception, and the order is known to nobody"] },
    { tag: "CONCEPT", n: "Acknowledge", h: "When may the broker forget the message?", 
      p: ["`basic_consume(queue, callback)` delivers messages to your function. After the work you call `basic_ack(delivery_tag)`. Only then does the broker delete the message. If your connection breaks before, it goes to another consumer, with the mark `redelivered`. With `auto_ack=True` it counts as done as soon as it is sent, so a crash loses everything on its way. This is the default for nobody who earns money with it.",
          "If something goes wrong, there are two answers. `basic_reject(tag, requeue=False)` means “I do not want it, and nobody else should try”; it goes to the dead letters, if there are any. `basic_reject(tag, requeue=True)` puts it back, usually near the front, and it returns at once. If the reason still exists, you have built a loop that turns thousands of times per second. So never simply put it back at an error. How to do it with a pause is shown in the step after the next."],
      c: ["key","`ack` after the work. `reject(requeue=False)`: to the dead letters. Requeue without a pause: a hot loop."], on: ["con"], o: {"mem":{"l":"Acknowledge","c":["consumer dies before ack","connection gone","the message goes to the next one, redelivered=True"],"hl":[2]}},
      f: [["con","mem","good","connection gone"]], note: "ch.basic_ack(method.delivery_tag)", m: ["consumer dies before ack","connection gone","the message goes to the next one, redelivered=True"] },
    { tag: "CONCEPT", n: "Prefetch", h: "How many messages does a consumer get in advance?", 
      p: ["Without a limit RabbitMQ pushes everything it has to the first consumer: 50,000 messages into the memory of one process, and the second, freshly started one gets nothing. With `basic_qos(prefetch_count=20)` at most twenty unconfirmed ones are on their way to this consumer. After each confirmation the next one follows. So the slow get less than the fast, all by themselves. It is the same thing as the multiplier in Celery.",
          "Which number? If a task takes long, 1. If it is short and the network slow, more, so that nobody waits for the next one: roughly the travel time there and back divided by the working time, plus a reserve. In practice something between 10 and 100 is right. Too high a value damages in three ways: memory, unfair division, and after a crash all of these messages come again. And for an async consumer the number is at the same time the limit of how many run at once."],
      c: ["key","`prefetch_count` limits the unconfirmed messages per consumer. Long tasks: 1. Short ones: 10 to 100."], on: ["con"], o: {"mem":{"l":"Prefetch","c":["50,000 waiting, no limit","the first consumer gets all","memory full, the second one is idle"],"hl":[2]}},
      f: [["con","mem","good","the first consumer gets all"]], note: "channel.basic_qos(prefetch_count=20)", m: ["50,000 waiting, no limit","the first consumer gets all","memory full, the second one is idle"] },
    { tag: "SOLUTION", n: "Dead letters and pauses", h: "Where do messages go that nobody can process?", 
      p: ["A queue gets the argument `x-dead-letter-exchange`. What is refused with `requeue=False`, has become too old, or was delivered too often goes to this exchange and from there into a queue such as `mail.dead`. In the headers it says where it came from and why, `x-death`. There somebody can look, repair, and send it back. **Quorum queues** also count: after 20 failed deliveries, since version 4.0 by default, it is over. That stops poison messages.",
          "For “again, but in a minute” RabbitMQ had no answer for a long time. People built a waiting queue without a consumer: messages expire there after 60 seconds, and their dead-letter exchange is the original one. That still works everywhere. Since 4.3 quorum queues can do it themselves: `x-delayed-retry-type`, `x-delayed-retry-min` and `-max`, with a pause that grows with each failed delivery. Note that `reject` counts as a failure there, `nack` does not."],
      c: ["key","Dead-letter exchange for what cannot be processed. Pause by a waiting queue, or since 4.3 in the quorum queue."], on: ["q"], o: {"mem":{"l":"Dead letters and pauses","c":["mail.send fails, reject(requeue=True)","delayed retry 5 s, 10 s, 15 s …","after 20 failures into mail.dead"],"hl":[2]}},
      f: [["q","mem","good","delayed retry 5 s, 10 s, 15 s …"]], note: "arguments={\"x-queue-type\": \"quorum\", \"x-dead-letter-exchange\": \"dead\", \"x-delayed-retry-type\": \"failed\", \"x-delayed-retry-min\": 5000}", m: ["mail.send fails, reject(requeue=True)","delayed retry 5 s, 10 s, 15 s …","after 20 failures into mail.dead"] },
    { tag: "CONCEPT", n: "Which queue type?", h: "Classic, quorum or stream?", 
      p: ["**Classic** queues live on one server. They are fast, and if that server is gone, so is the queue until it returns. Copies of them, “mirrored queues”, no longer exist since 4.0. **Quorum** queues are copied to several servers, usually three, and the majority decides, with the Raft procedure. One server may fail without anything being lost. They count deliveries, know dead letters and delayed retries. For everything that must not get lost: quorum.",
          "**Streams** are something else: a log that is not emptied when reading. Each reader has its own position, new ones can begin from the start, and old entries disappear by age or size. That is Kafka’s idea within RabbitMQ. Classic queues remain for short-lived things: answers to one caller, or live values that are worthless after a second. The type is fixed when the queue is created. If you want to change it, you need a new queue and have to move over."],
      c: ["key","Quorum for what matters, classic for the fleeting, streams for reading again. The type cannot be changed later."], on: ["q"], o: {"mem":{"l":"Which queue type?","c":["order events, 3 servers, one fails","quorum: 2 of 3 still have everything","nothing is lost, and it goes on"],"hl":[2]}},
      f: [["q","mem","good","quorum: 2 of 3 still have everything"]], note: "arguments={\"x-queue-type\": \"quorum\"}", m: ["order events, 3 servers, one fails","quorum: 2 of 3 still have everything","nothing is lost, and it goes on"],
      table: [["Type","Copies","After reading","For"],["classic","1","gone","fleeting things"],["quorum","3 or 5","gone","orders, mails"],["stream","3 or 5","stays","reading again, many readers"]] },
    { tag: "PROBLEM", n: "Connections in Python", h: "Why does my consumer lose its connection?", 
      p: ["Both sides send a **heartbeat** every few seconds. pika’s `BlockingConnection` can do this only while it has control. If your callback calculates for three minutes, no heartbeat is sent. The broker considers you dead, closes the connection, and gives the message to somebody else. When you want to confirm at last, there is an exception, and the work has been done twice. So do long work in a thread, and send the confirmation back with `connection.add_callback_threadsafe(…)`.",
          "Second mistake: a connection is **not thread-safe**, a channel neither. In a web app with threads each thread needs its own. Third: a new connection for each message. Setting one up takes several round trips, and with a hundred requests per second the broker does nothing else. Keep one open per process, and channels on it. **aio-pika** makes much of this easier: `connect_robust` connects again by itself and restores queues and consumers, and heartbeats run in the loop beside your tasks."],
      c: ["warn","Long work in a pika callback stops the heartbeat. Connection and channel belong to one thread."], bad: ["con"], o: {"mem":{"l":"Connections in Python","c":["callback calculates for 3 minutes","no heartbeat, broker closes","ack fails, the message runs again"],"hl":[2]}},
      f: [["con","mem","bad","no heartbeat, broker closes"]], note: "connection.add_callback_threadsafe(lambda: ch.basic_ack(tag))", m: ["callback calculates for 3 minutes","no heartbeat, broker closes","ack fails, the message runs again"] },
    { tag: "CONCEPT", n: "What stands in the message", h: "How do sender and receiver stay in agreement?", 
      p: ["The broker carries bytes and does not care what they are. So agree on it: JSON, with `content_type`, a unique `message_id`, a `type` such as `order.placed`, a version, and the time. The `message_id` is what the receiver uses to notice doubles, because at least once applies here too. Put in what most listeners need: order number, customer number, total. If only the id is in it, all four services ask the shop at the same moment.",
          "Then the format changes. New fields are harmless if receivers ignore what they do not know. Removing or renaming a field breaks somebody you do not know, since that is the point of the exercise. So: only add, and for a real break a new type `order.placed.v2` that is sent beside the old one for a time. Write the events down in one place, as a JSON schema or as Pydantic models in a small shared package. Otherwise the only documentation is the code of the sender."],
      c: ["key","JSON with id, type, version, time. Only add fields. For a break send a second type beside the first."], on: ["pub"], o: {"mem":{"l":"What stands in the message","c":["field total renamed to amount","statistics service of another team","breaks, and nobody knew that it was listening"],"hl":[2]}},
      f: [["pub","mem","good","statistics service of another team"]], note: "{\"id\": \"8f1c…\", \"type\": \"order.placed\", \"version\": 1, \"order_id\": 17, \"total\": \"59.90\"}", m: ["field total renamed to amount","statistics service of another team","breaks, and nobody knew that it was listening"] },
    { tag: "TRADE-OFF", n: "RabbitMQ or Kafka?", h: "Which one suits me?", 
      p: ["RabbitMQ distributes **work**. Each message is processed once per queue, confirmed individually, and then it is gone. It can route cleverly, repeat single messages, give priorities, and a slow message does not stop the others. Kafka keeps a **history**. Events stay for days or for ever, each group reads at its own pace, can go back, and the order within a key is kept. In return you cannot confirm or put aside a single message, but millions of events per second are possible.",
          "Ask three questions. Does somebody want to read old events again? Kafka. Does the order per customer have to be strictly right, with many readers in parallel? Kafka. Are they tasks that take differently long, fail and get repeated? RabbitMQ. For most applications with some hundred messages per second both are far too fast. Then what counts is what your team can operate. And if all you need is background tasks in one Python program, neither: take Dramatiq or Celery, with RabbitMQ behind it if need be."],
      c: ["key","RabbitMQ: work, confirmed one by one, then gone. Kafka: history, read in order, by many, repeatedly."], on: ["q"], o: {"mem":{"l":"RabbitMQ or Kafka?","c":["send mails, scale pictures","different length, single retries","RabbitMQ"],"hl":[2]}},
      f: [["q","mem","good","different length, single retries"]], note: "“Do we ever want to read last week again?”", m: ["send mails, scale pictures","different length, single retries","RabbitMQ"],
      table: [["Question","RabbitMQ","Kafka"],["after processing","gone","stays"],["confirm","each message","a position"],["order","per queue, lost with retries","per key"],["one bad message","dead letters","blocks its partition"]], hub: [["kafka","consumer-groups"]] },
    { tag: "INTERVIEW", n: "“How do you lose no message?”", h: "Can you name each station?", 
      p: ["Go along the way. “Before the broker: the outbox, or else the process can die between commit and publishing. At publishing: confirms, and `mandatory`, so that a missing binding is noticed. In the broker: quorum queue, persistent messages. At the consumer: ack only after the work. And since all this means at least once, the consumer remembers the `message_id`. What cannot be processed goes to the dead letters, with an alarm.” Five stations, each with its tool, and that is complete.",
          "Further questions: “What does an exchange do with a message without a binding?” Throws it away. “Prefetch?” Fair division and memory. “Why does the connection break off during long work?” Heartbeat. “`nack` with requeue at an error?” Hot loop; delayed retry. “Order?” In one queue with one consumer yes, with several or with retries no; if you need it, *single active consumer* or Kafka. “Quorum or classic?” Whether it may be lost."],
      c: ["key","Outbox, confirms, quorum, ack after the work, message_id against doubles, dead letters."], on: ["pub"], o: {"mem":{"l":"“How do you lose no message?”","c":["“How do you lose no message?”","five stations","name the tool for each one"],"hl":[2]}},
      f: [["pub","mem","good","five stations"]], note: "publish → exchange → queue → consumer: what if exactly here the power fails?", m: ["“How do you lose no message?”","five stations","name the tool for each one"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The sender announces an event to an exchange, bindings decide, queues keep. Topic exchanges with keys that name what has happened. Without a matching binding a message is gone, so take `mandatory`. For everything that matters: quorum queue, persistent, confirms, ack after the work, dead letters. Set a prefetch, do long work outside the callback, and keep connections open.",
          "Receivers must tolerate doubles and unknown fields. Senders only add fields. RabbitMQ is the right one for work that is distributed and then forgotten. If you want to keep events and read them again, in the right order and with many readers, there is something else. It turns a few things round: there the consumer does not get messages, it reads a log and remembers its position. Kafka is next."],
      c: ["key","Announce, distribute, keep, confirm. And for each station the question: what if the power fails now?"], on: ["ex"], o: {"mem":{"l":"The rules","c":["order.placed","topic exchange, quorum queues","four services, none knows the others"],"hl":[2]}},
      f: [["ex","mem","good","topic exchange, quorum queues"]], note: "durable + persistent + confirm + ack = at least once", m: ["order.placed","topic exchange, quorum queues","four services, none knows the others"] },
  ],
  code: { title: 'PYTHON', name: "mini_rabbit.py", src: `from collections import defaultdict, deque

def matches(pattern, key):
    """Topic patterns: * is exactly one word, # any number of words, also none."""
    def step(p, k):
        if not p: return not k
        if p[0] == "#": return step(p[1:], k) or (bool(k) and step(p, k[1:]))
        return bool(k) and p[0] in ("*", k[0]) and step(p[1:], k[1:])
    return step(pattern.split("."), key.split(".") if key else [])

class Rabbit:
    def __init__(self, delivery_limit=3):
        self.bindings, self.queues, self.dead_to = [], defaultdict(deque), {}
        self.limit, self.unacked, self.tag = delivery_limit, {}, 0

    def bind(self, queue, pattern, dead_letter=None):
        self.queues[queue]
        self.bindings.append((pattern, queue))
        self.dead_to[queue] = dead_letter

    def publish(self, key, body):
        hits = dict.fromkeys(q for pattern, q in self.bindings if matches(pattern, key))     # one copy per queue
        for queue in hits:
            self.queues[queue].append({"key": key, "body": body, "failures": 0})
        return list(hits) or "returned: no queue wants this"

    def get(self, queue):
        if not self.queues[queue]: return None
        self.tag += 1
        message = self.queues[queue].popleft()
        self.unacked[self.tag] = (queue, message)
        return self.tag, message

    def ack(self, tag): self.unacked.pop(tag)

    def reject(self, tag, requeue):
        queue, message = self.unacked.pop(tag)
        message["failures"] += 1
        if requeue and message["failures"] < self.limit:
            self.queues[queue].appendleft(message)
        elif self.dead_to[queue]:
            self.queues[self.dead_to[queue]].append(message | {"x-death": queue})

    def connection_lost(self):
        for tag in sorted(self.unacked, reverse=True):
            self.reject(tag, requeue=True)

rabbit = Rabbit()
rabbit.bind("mail", "order.placed.*", dead_letter="mail.dead")
rabbit.bind("stock", "order.#")
rabbit.bind("eu-statistics", "order.*.eu")
for key in "order.placed.eu", "order.cancelled.us", "invoice.paid.eu":
    print(f"{key:20} -> {rabbit.publish(key, 17)}")

tag, message = rabbit.get("stock")
rabbit.connection_lost()                                     # no ack: the message is there again
print("stock after a crash:", len(rabbit.queues["stock"]), "messages, first one failed", rabbit.queues["stock"][0]["failures"], "time")

attempts = 0
while got := rabbit.get("mail"):                             # the mail server is down
    attempts += 1
    rabbit.reject(got[0], requeue=True)
print("mail:", attempts, "attempts, then dead letter:", dict(rabbit.queues["mail.dead"][0]))`, out: `order.placed.eu      -> ['mail', 'stock', 'eu-statistics']
order.cancelled.us   -> ['stock']
invoice.paid.eu      -> returned: no queue wants this
stock after a crash: 2 messages, first one failed 1 time
mail: 3 attempts, then dead letter: {'key': 'order.placed.eu', 'body': 17, 'failures': 3, 'x-death': 'mail'}
` },
  codes: [{ title: 'PYTHON', name: "prefetch_rtt.py", src: `def throughput(prefetch, work_ms, travel_ms, seconds=60):
    """One consumer: after the ack it takes travel_ms until the next message is there."""
    now, done, arrivals = 0.0, 0, [0.0] * prefetch            # these are already on their way
    while True:
        arrivals.sort()
        now = max(now, arrivals.pop(0)) + work_ms
        if now > seconds * 1000:
            return done
        done += 1
        arrivals.append(now + travel_ms)                      # ack there, next message back

print("messages per minute, 20 ms travel time")
print(f"{'prefetch':>8} {'work 1 ms':>10} {'work 50 ms':>11}")
for prefetch in 1, 5, 20, 50:
    print(f"{prefetch:8} {throughput(prefetch, 1, 20):10} {throughput(prefetch, 50, 20):11}")`, out: `messages per minute, 20 ms travel time
prefetch  work 1 ms  work 50 ms
       1       2858         857
       5      14288        1200
      20      57143        1200
      50      60000        1200
` }, { title: 'PYTHON', name: "publisher.py", norun: true, src: `import json, uuid
import pika
from pika.exceptions import NackError, UnroutableError

connection = pika.BlockingConnection(pika.ConnectionParameters("localhost", heartbeat=30))
channel = connection.channel()
channel.confirm_delivery()                                                  # basic_publish waits for the broker
channel.exchange_declare("shop", exchange_type="topic", durable=True)

def announce(type_: str, **data) -> None:
    try:
        channel.basic_publish(
            exchange="shop", routing_key=type_, body=json.dumps(data).encode(),
            properties=pika.BasicProperties(
                delivery_mode=2, content_type="application/json", type=type_, message_id=str(uuid.uuid4())),
            mandatory=True,
        )
    except UnroutableError:
        log.error("nobody listens to %s", type_)
    except NackError:
        raise                                                               # not stored: the outbox tries again

announce("order.placed.eu", order_id=17, total="59.90", version=1)` }, { title: 'PYTHON', name: "consumer.py", norun: true, src: `import asyncio, json
import aio_pika

QUEUE = {
    "x-queue-type": "quorum",
    "x-delivery-limit": 6,
    "x-dead-letter-exchange": "dead",
    "x-delayed-retry-type": "failed",                                       # RabbitMQ 4.3+
    "x-delayed-retry-min": 5_000, "x-delayed-retry-max": 300_000,
}

async def main():
    connection = await aio_pika.connect_robust("amqp://localhost/")         # connects again by itself
    async with connection:
        channel = await connection.channel()
        await channel.set_qos(prefetch_count=20)
        shop = await channel.declare_exchange("shop", aio_pika.ExchangeType.TOPIC, durable=True)
        queue = await channel.declare_queue("mail", durable=True, arguments=QUEUE)
        await queue.bind(shop, "order.placed.*")

        async def handle(message: aio_pika.abc.AbstractIncomingMessage):
            event = json.loads(message.body)
            if not await claim(message.message_id):                         # seen before
                return await message.ack()
            try:
                await send_mail(event["order_id"])
            except TemporaryError:
                await message.reject(requeue=True)                          # again, after a pause
            except Exception:
                log.exception("mail for %s", event)
                await message.reject(requeue=False)                         # dead letters
            else:
                await message.ack()

        await queue.consume(handle)
        await asyncio.Future()

asyncio.run(main())` }],
  quiz: [["What happens to a message for which no binding matches?",["It waits in the exchange","It is thrown away without an error, unless `mandatory` is set","The publisher gets an exception in any case"],1,"An exchange keeps nothing."],["Which bindings match the key `order.placed.eu`?",["`order.*`","`order.placed`","`order.#` and `*.placed.*`"],2,"`*` is exactly one word, `#` any number."],["The consumer computes for three minutes in a pika callback and then loses its connection. Why?",["No heartbeat was sent in the meantime","The message was too large","The prefetch was 1"],0,"Do the work in a thread and confirm with add_callback_threadsafe."]],
  cheat: ["Exchange distributes, binding decides, queue keeps. direct: equal, fanout: all, topic: `*` one word, `#` any number.","Nothing lost: outbox, `confirm_delivery()`, `mandatory=True`, quorum queue, `delivery_mode=2`, ack after the work.","Error: `reject(requeue=False)` → dead letters. Again with a pause: `x-delayed-retry-*` (4.3+) or a waiting queue with TTL.","`basic_qos(prefetch_count=…)`: long tasks 1, short ones 10 to 100.","Quorum: copied and counted (20 deliveries). Classic: one server. Stream: a log for reading again.","pika: one connection per thread, no long work in the callback. aio-pika: `connect_robust`.","Message: JSON with id, type, version. Only add fields. Remember `message_id` against doubles.","RabbitMQ for work, Kafka for history."],
}),
/* == end rabbitmq-python == */
/* == kafka-python == */
'kafka-python': lesson({
  min: 35,
  learn: ["Explain topic, partition, key and offset with one example","Send events so that none is lost and the order per key is kept","Read in a group, and commit the offset at the right moment","Say what happens in a rebalance and how to live with it","Say what “exactly once” in Kafka covers and what it does not","Handle bad messages and choose between the Python clients"],
  met: ["Input", "Operation", "Result"],
  boxes: [["prod","Producer","server","the shop"],["log","Topic","layers","3 partitions, a log each"],["group","Consumer group","gear","share the partitions"],["pos","Offsets","tag","how far have we read?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Read last week again", h: "What if the history itself is valuable?", 
      p: ["The statistics had a bug for a week: returns were counted as sales. The code is quickly repaired, but the events of last week are gone, since RabbitMQ deletes what has been confirmed. The new fraud detection has a similar wish. It would like to learn from all orders of the last year. And the warehouse complains that “cancelled” sometimes arrives before “placed”, since three consumers share one queue.",
          "**Kafka** turns the idea round. It is not a queue but a **log**: events are appended at the end and stay, for days, months or for ever. Nobody takes anything out. Each reader remembers for itself how far it has read, and can go back. For the bug in the statistics this means: repair, set the position to last Monday, read again. In this lesson you learn how it is built, and the four or five places where Python programs regularly go wrong with it."],
      c: ["key","Kafka is a log. Reading deletes nothing, each group of readers has its own position."], on: ["log"], o: {"mem":{"l":"Read last week again","c":["bug in the statistics since Monday","position back to Monday","the same events once more, with the right code"],"hl":[2]}},
      f: [["log","mem","good","position back to Monday"]], note: "Kafka 4.4 · confluent-kafka 2.16 · aiokafka 0.15", m: ["bug in the statistics since Monday","position back to Monday","the same events once more, with the right code"], hub: [["kafka","consumer-groups"]] },
    { tag: "CONCEPT", n: "Topic, partition, offset", h: "How is the log divided?", 
      p: ["A **topic** is a named log, such as `orders`. It consists of **partitions**, for example three, and each of them is a log of its own that can live on another server. Within a partition each event has a number, the **offset**: 0, 1, 2 and so on. An event is therefore uniquely named by topic, partition and offset. The order holds only *within* a partition. Between two partitions there is no before and after.",
          "Into which partition does an event go? The producer calculates it from the **key**: hash of the key, divided by the number of partitions, the remainder counts. The same key always lands in the same partition. If you take the order number as key, “placed”, “paid” and “cancelled” of order 17 stand one after the other for ever. Without a key they are spread. Note the consequence: if you later raise the number of partitions, the same key lands elsewhere from then on. So start with enough of them."],
      c: ["key","Order holds only within a partition. The same key goes to the same partition."], on: ["log"], o: {"mem":{"l":"Topic, partition, offset","c":["key order-17, 3 partitions","hash(\"order-17\") % 3 = 1","all events of order 17 stand in partition 1, in order"],"hl":[2]}},
      f: [["log","mem","good","hash(\"order-17\") % 3 = 1"]], note: "producer.produce(\"orders\", key=\"order-17\", value=b\"…\")", m: ["key order-17, 3 partitions","hash(\"order-17\") % 3 = 1","all events of order 17 stand in partition 1, in order"] },
    { tag: "CONCEPT", n: "Sending", h: "When has an event really arrived?", 
      p: ["`produce()` returns at once. It only puts the event into a buffer; a thread of the library sends in batches. If the program ends now, the buffer is lost. So `flush()` at the end, and in between `poll(0)`, so that the **delivery reports** arrive: a callback for each event that says where it landed or which error occurred. Without the callback you do not learn of a failure. This is the most frequent mistake with confluent-kafka.",
          "How safe is “arrived”? With `acks=all` the leader waits until its copies on other servers have the event as well; `min.insync.replicas=2` in the topic demands that there are at least two. `enable.idempotence=True` numbers the events, so that a repetition in the network neither doubles nor swaps anything. Set both explicitly with confluent-kafka, since not all clients have the same defaults. With them the producer side is safe, apart from the old gap between database and sending."],
      c: ["key","`produce` only fills a buffer. Callback, `poll`, `flush`, `acks=all`, idempotence."], on: ["prod"], o: {"mem":{"l":"Sending","c":["produce(…), program ends","the buffer was never sent","event lost, no exception"],"hl":[2]}},
      f: [["prod","mem","good","the buffer was never sent"]], note: "{\"acks\": \"all\", \"enable.idempotence\": True, \"linger.ms\": 5, \"compression.type\": \"zstd\"}", m: ["produce(…), program ends","the buffer was never sent","event lost, no exception"] },
    { tag: "CONCEPT", n: "Consumer groups", h: "How do several share the work?", 
      p: ["Consumers with the same `group.id` form a **group** and divide the partitions among themselves. Each partition belongs to exactly **one** of them. With three partitions and two consumers one gets two, the other one. With three each gets one. The fourth gets nothing and waits. So the number of partitions is the upper limit for working in parallel, and therefore you need to think of it at the beginning.",
          "Another group, such as the fraud detection, gets **all** events too, independent of the first, with its own positions. So both patterns are in it: within a group the work is divided, between groups everybody gets everything. In Python you call `poll()` in a loop, or `async for message in consumer` with aiokafka. A single consumer often manages tens of thousands of events per second; it is nearly always your processing that is slow, not the reading."],
      c: ["key","Within a group each partition has one reader. Other groups read everything again for themselves."], on: ["group"], o: {"mem":{"l":"Consumer groups","c":["3 partitions, group “mail” with 4 consumers","three have work","the fourth is idle"],"hl":[2]}},
      f: [["group","mem","good","three have work"]], note: "Consumer({\"group.id\": \"mail\", \"auto.offset.reset\": \"earliest\"})", m: ["3 partitions, group “mail” with 4 consumers","three have work","the fourth is idle"] },
    { tag: "PROBLEM", n: "Commit", h: "When do I say that I have finished?", 
      p: ["The position of a group is stored in Kafka: “partition 1, everything before 42 is done”. By default the library does this by itself, every five seconds, for all that `poll` has given out. If your program had got 41 but not processed it and dies, it is **lost** for this group. So `enable.auto.commit=False`, and commit yourself **after** processing. Then a crash means that some events come again: at least once, as everywhere.",
          "Two details. The number that you commit is the **next** one to be read, so offset + 1. And there is no confirming of single messages: whoever commits 42 has said “finished” for all before it, also for 40, which perhaps failed. Do not commit after each event either, but after each batch or every second, as it is a round trip. With confluent-kafka there is also a good middle way: leave auto commit on, but switch off `enable.auto.offset.store` and call `store_offsets` after processing."],
      c: ["warn","Auto commit confirms what has been given out, not what has been processed. Commit after the work, offset + 1."], bad: ["pos"], o: {"mem":{"l":"Commit","c":["poll gives 41, auto commit says 42, crash","after the restart it begins at 42","event 41 was never processed"],"hl":[2]}},
      f: [["pos","mem","bad","after the restart it begins at 42"]], note: "\"enable.auto.commit\": False  →  consumer.commit(message=msg, asynchronous=False)", m: ["poll gives 41, auto commit says 42, crash","after the restart it begins at 42","event 41 was never processed"] },
    { tag: "CONCEPT", n: "Rebalance", h: "What happens when somebody joins or leaves?", 
      p: ["A consumer starts, stops, or does not report any more: then the partitions are divided anew, a **rebalance**. In the old procedure all had to let go of everything, and for seconds nobody read. The new protocol from KIP-848, ready since Kafka 4.0, moves only what has to move, and the server decides. With confluent-kafka you switch it on with `group.protocol=consumer`. If you do not, use at least `cooperative-sticky` as the strategy.",
          "When a partition is taken from you, commit beforehand what is finished: that is what the callback `on_revoke` is for. Otherwise your successor does it once more. And take care not to be thrown out: between two calls of `poll` no more than `max.poll.interval.ms` may pass, five minutes by default. If you process a batch for six, you count as dead, your partitions go to somebody else, and your commit fails. Smaller batches, or work in threads with `pause()`."],
      c: ["key","Commit in `on_revoke`. Call `poll` in time, or else you lose your partitions in the middle of the work."], on: ["group"], o: {"mem":{"l":"Rebalance","c":["batch takes 6 minutes","max.poll.interval.ms is 5","thrown out, somebody else does the same batch again"],"hl":[2]}},
      f: [["group","mem","good","max.poll.interval.ms is 5"]], note: "\"group.protocol\": \"consumer\"   # KIP-848, Kafka 4.0+", m: ["batch takes 6 minutes","max.poll.interval.ms is 5","thrown out, somebody else does the same batch again"] },
    { tag: "PROBLEM", n: "One bad event", h: "Why has a partition stood still since this morning?", 
      p: ["Event 4711 contains broken JSON. Your loop raises an exception, the process restarts, reads from the last committed position, and gets 4711 again. For ever. All events behind it wait, and with them a third of all customers. In RabbitMQ you would have put this one aside. Here there is no “aside”, because the position is a single number. So the consumer has to do it **itself**.",
          "Catch the error, write the event into another topic, `orders.dead`, together with the error text and its origin (topic, partition, offset), and go on. For errors that pass, such as a database that is down, putting it aside is wrong: all events would land there within minutes. In that case stop and try again, with pauses, as nothing would work with the next event either. Whoever wants to repeat single events later uses topics such as `orders.retry.5m`, but then the order for this key is gone."],
      c: ["warn","A bad event blocks its partition. Data error: into the dead-letter topic and on. Outage: wait and repeat."], bad: ["log"], o: {"mem":{"l":"One bad event","c":["4711 broken, exception, restart","the same position, the same event","a third of the customers wait"],"hl":[2]}},
      f: [["log","mem","bad","the same position, the same event"]], note: "producer.produce(\"orders.dead\", value=msg.value(), headers={\"error\": …, \"from\": \"orders/1/4711\"})", m: ["4711 broken, exception, restart","the same position, the same event","a third of the customers wait"] },
    { tag: "CONCEPT", n: "Exactly once", h: "What does Kafka promise, and for what?", 
      p: ["Kafka can write several events and the position of the consumer in **one transaction**. A program that reads from `orders` and writes to `invoices` can thus guarantee: each input event has its effect in the output topic exactly once, also after a crash. For this set `transactional.id`, and use `send_offsets_to_transaction`; readers need `isolation.level=read_committed`, since otherwise they see events of aborted transactions.",
          "It holds only **within Kafka**. As soon as your consumer writes into PostgreSQL or sends a mail, you are back to at least once and idempotence. For a database there is an elegant solution: store the position there as well, in the same transaction as the result. After a restart you ask the database where to go on, not Kafka. Or simply an `ON CONFLICT DO NOTHING` on the event id. Most teams never need Kafka transactions, but do need this one line of SQL."],
      c: ["key","Exactly once holds from Kafka to Kafka. To the outside: idempotent, or store the offset with the result."], on: ["pos"], o: {"mem":{"l":"Exactly once","c":["result and offset in one PostgreSQL transaction","crash","restart at the stored place, nothing doubled, nothing missing"],"hl":[2]}},
      f: [["pos","mem","good","crash"]], note: "INSERT INTO sales (event_id, …) VALUES (…) ON CONFLICT DO NOTHING", m: ["result and offset in one PostgreSQL transaction","crash","restart at the stored place, nothing doubled, nothing missing"], hub: [["kafka","eos-external"]] },
    { tag: "CONCEPT", n: "Which client?", h: "confluent-kafka, aiokafka or something else?", 
      p: ["**confluent-kafka** wraps the C library librdkafka. It is fast, gets new Kafka features first, and has a schema registry client. Its configuration consists of the names from the Kafka documentation. Errors come partly as an exception and partly as a value: `msg.error()` has to be checked after each `poll`. For asyncio there are `AIOProducer` and `AIOConsumer` by now. **aiokafka** was made for asyncio, is written in Python with fast parts in C, and feels natural: `async for msg in consumer`.",
          "For a FastAPI service with moderate traffic aiokafka is pleasant; for high throughput, new protocols or a schema registry take confluent-kafka. The old `kafka-python` stood still for years and is maintained again, but there is little reason to choose it for something new. Whoever wants handlers like in a web framework can look at **FastStream**, which works on top of these clients. Whichever you choose: keep the processing in a normal function that knows nothing of Kafka."],
      c: ["key","confluent-kafka: fast, complete. aiokafka: pleasant in async code. Processing in a normal function."], on: ["prod"], o: {"mem":{"l":"Which client?","c":["FastAPI, 200 events per second","aiokafka in the lifespan","one loop, one consumer, no extra thread"],"hl":[2]}},
      f: [["prod","mem","good","aiokafka in the lifespan"]], note: "if msg.error(): …   # confluent-kafka reports errors as a value, too", m: ["FastAPI, 200 events per second","aiokafka in the lifespan","one loop, one consumer, no extra thread"],
      table: [["Client","Strength"],["confluent-kafka","speed, new features, schema registry"],["aiokafka","asyncio, simple loops"],["FastStream","handlers, tests without a broker"]] },
    { tag: "CONCEPT", n: "How long, how large, which format?", h: "What must I decide for a topic?", 
      p: ["**Retention**: `retention.ms`, a week by default; the oldest is deleted, whether it has been read or not. If a group stands still for longer, it has lost events. Or `cleanup.policy=compact`: then at least the **last** event per key stays for ever, right for “current state of each customer”. An event with an empty value, a tombstone, deletes the key. **Partitions**: from the wanted throughput and the largest number of consumers, often 6 or 12 for a start.",
          "**Format**: JSON is readable and large, and nobody checks it. With Avro or Protobuf and a **schema registry** each event carries the number of its schema, and the registry refuses a new one that would break old readers. With three teams that is a relief, for one alone it is often too much. **Size**: a megabyte is the usual limit per event. Large files belong in S3, and only the address in the event."],
      c: ["key","Retention deletes also what is unread. Compaction keeps the last state per key. A schema registry protects readers."], on: ["log"], o: {"mem":{"l":"How long, how large, which format?","c":["group stood still for 8 days, retention 7","the oldest events are deleted","a gap, without an error in the reader"],"hl":[2]}},
      f: [["log","mem","good","the oldest events are deleted"]], note: "kafka-topics --create --topic orders --partitions 12 --replication-factor 3", m: ["group stood still for 8 days, retention 7","the oldest events are deleted","a gap, without an error in the reader"] },
    { tag: "TRADE-OFF", n: "Is it a queue as well?", h: "What are share groups?", 
      p: ["Tasks of different length were never Kafka’s strength: one slow event stops all behind it, and more consumers than partitions are useless. **Share groups** change that. They are ready for production since Kafka 4.2. In such a group several consumers can read the same partition, each event is confirmed singly, with accept, release or reject, and deliveries are counted. That is a queue on top of a log. The order is given up in return.",
          "The server is ready, but look at the client: in confluent-kafka the `ShareConsumer` is still a preview and not recommended for production. So the answer for today: if you have Kafka and only a few tasks, a normal group with a dead-letter topic is enough. If tasks are your main business, use a real task queue. And if you do not have Kafka yet, do not introduce it for a few thousand events a day. A table with events and a reader that remembers the last id does the same."],
      c: ["key","Share groups: single confirmation, more consumers than partitions, no order. In Python still a preview."], on: ["group"], o: {"mem":{"l":"Is it a queue as well?","c":["3 partitions, 10 consumers","normal group: 7 idle","share group: all 10 work, order given up"],"hl":[2]}},
      f: [["group","mem","good","normal group: 7 idle"]], note: "SELECT * FROM events WHERE id > :last ORDER BY id   # the smallest “Kafka”", m: ["3 partitions, 10 consumers","normal group: 7 idle","share group: all 10 work, order given up"] },
    { tag: "CONCEPT", n: "Lag", h: "How do I see that it is running?", 
      p: ["One number says nearly everything: the **lag**, the difference between the end of the log and the position of the group, per partition. If it is constant or returns to zero, all is well. If it grows, you process more slowly than events arrive. If it grows in only one partition, a bad event sits there, or one key gets far too much, such as one large customer: a *hot key*. More consumers do not help against that, only another key.",
          "Better still is the lag in **seconds**: how old is the event that is just being processed? It has a time stamp in it. “We are 40 seconds behind” everybody understands, “we have 12,000 lag” nobody. Set the alarm on this. When a group is new and starts with `auto.offset.reset=earliest`, a large lag is normal; with `latest`, the default, it would skip everything old, and you would wonder where the events are. Both only apply if no position is stored yet."],
      c: ["key","Lag per partition, best in seconds. Growing in one partition only: bad event or hot key."], on: ["pos"], o: {"mem":{"l":"Lag","c":["lag 5, 12,000, 7","only partition 1","not too few consumers, but something is stuck there"],"hl":[2]}},
      f: [["pos","mem","good","only partition 1"]], note: "kafka-consumer-groups --describe --group mail", m: ["lag 5, 12,000, 7","only partition 1","not too few consumers, but something is stuck there"] },
    { tag: "INTERVIEW", n: "“How do you guarantee the order?”", h: "Which traps are in it?", 
      p: ["“Kafka keeps it within a partition. So I choose a key for which it matters, the order number, and all its events land in the same one. The producer has idempotence switched on, since otherwise a repetition can swap two. The consumer processes a partition one after the other; if I use threads, then divided by key. And I do not put single failed events aside without thinking, because the following ones of the same key would overtake them.” Then add that raising the number of partitions breaks it once.",
          "Further questions: “More consumers than partitions?” Idle, except in share groups. “When do you commit?” After processing, offset + 1; and what is lost with auto commit. “Exactly once?” Kafka to Kafka yes, outside idempotent. “One broken event?” Dead-letter topic. “What is a rebalance, and why do they happen?” Joining, leaving, too slow between two polls. “Why Kafka and not RabbitMQ?” History, several readers, order per key."],
      c: ["key","Key → partition → order. And name the four places where it can break."], on: ["log"], o: {"mem":{"l":"“How do you guarantee the order?”","c":["“How do you guarantee the order?”","key, idempotence, one after the other, partitions fixed","per key, never for the whole topic"],"hl":[2]}},
      f: [["log","mem","good","key, idempotence, one after the other, partitions fixed"]], note: "more partitions → hash(\"order-17\") % 6 is another one than % 3", m: ["“How do you guarantee the order?”","key, idempotence, one after the other, partitions fixed","per key, never for the whole topic"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A log that is only appended to, divided into partitions, and order within each of them. The key decides where. Producers need a callback, `flush` and `acks=all`. Consumers of a group share the partitions, and commit after the work. A rebalance can happen at any time, so commit when partitions are taken away and call `poll` in time. A bad event has to be put aside by yourself.",
          "Exactly once holds within Kafka, outside you need an idempotent receiver. Watch the lag in seconds. And ask before you introduce it whether you want to read history again, or whether you only want to get work done. What has been missing up to now: a process that lasts for days, waits, reminds, and undoes. Tasks and events alone make this confusing. Durable workflows are the last lesson of this module."],
      c: ["key","Log, key, offset, group. Commit after the work, put bad events aside, watch the lag."], on: ["log"], o: {"mem":{"l":"The rules","c":["placed, paid, cancelled of order 17","key order-17","one partition, always in this order"],"hl":[2]}},
      f: [["log","mem","good","key order-17"]], note: "history and many readers → Kafka; work → a queue", m: ["placed, paid, cancelled of order 17","key order-17","one partition, always in this order"] },
  ],
  code: { title: 'PYTHON', name: "mini_kafka.py", src: `import zlib
from collections import defaultdict

class Topic:
    def __init__(self, partitions=3):
        self.logs, self.offsets = [[] for _ in range(partitions)], defaultdict(int)

    def produce(self, key, value):
        p = zlib.crc32(key.encode()) % len(self.logs)
        self.logs[p].append((key, value))
        return p, len(self.logs[p]) - 1

    def poll(self, group, p, position):
        return self.logs[p][position] if position < len(self.logs[p]) else None

    def commit(self, group, p, next_offset): self.offsets[group, p] = next_offset

    def lag(self, group): return [len(log) - self.offsets[group, p] for p, log in enumerate(self.logs)]

def run(topic, group, handle, commit_first=False, crash_at=None):
    """Reads all partitions. crash_at: the process dies while handling this event for the first time."""
    for p in range(len(topic.logs)):
        position = topic.offsets[group, p]
        while event := topic.poll(group, p, position):
            if commit_first: topic.commit(group, p, position + 1)
            if event == crash_at: return "crashed"
            handle(*event)
            if not commit_first: topic.commit(group, p, position + 1)
            position += 1

orders = Topic()
for key in "order-1", "order-2", "order-3", "order-4":
    for step in "placed", "paid":
        orders.produce(key, step)
print("partitions:", [[f"{k[-1]}:{v}" for k, v in log] for log in orders.logs])

for name, first in ("commit first", True), ("commit after the work", False):
    seen = []
    run(orders, name, lambda k, v: seen.append((k, v)), first, crash_at=("order-2", "placed"))
    run(orders, name, lambda k, v: seen.append((k, v)), first)
    missing = {e for log in orders.logs for e in log} - set(seen)
    print(f"{name:22} processed {len(seen)}, missing {sorted(missing)}, lag {orders.lag(name)}")

sales = []
run(orders, "statistics", lambda k, v: sales.append(v))      # another group: everything again
for p in range(3): orders.commit("statistics", p, 0)         # bug repaired, back to the beginning
run(orders, "statistics", lambda k, v: sales.append(v))
print("statistics read", len(sales), "events, the log still has", sum(map(len, orders.logs)))

moved = [k for k in ("order-1", "order-2", "order-3", "order-4") if zlib.crc32(k.encode()) % 3 != zlib.crc32(k.encode()) % 4]
print("with 4 partitions these keys go elsewhere:", moved)`, out: `partitions: [['2:placed', '2:paid'], ['1:placed', '1:paid'], ['3:placed', '3:paid', '4:placed', '4:paid']]
commit first           processed 7, missing [('order-2', 'placed')], lag [0, 0, 0]
commit after the work  processed 8, missing [], lag [0, 0, 0]
statistics read 16 events, the log still has 8
with 4 partitions these keys go elsewhere: ['order-1', 'order-2', 'order-3', 'order-4']
` },
  codes: [{ title: 'PYTHON', name: "rebalance.py", src: `def round_robin(partitions, members):
    """Everybody lets go, then everything is dealt out anew."""
    return {m: [p for i, p in enumerate(partitions) if i % len(members) == n] for n, m in enumerate(members)}

def sticky(partitions, members, before):
    """Everybody keeps what is fair. Only the rest moves."""
    low, extra = divmod(len(partitions), len(members))
    result = {m: [p for p in before.get(m, []) if p in partitions] for m in members}
    spare = [p for p in partitions if not any(p in ps for ps in result.values())]
    for m in sorted(members, key=lambda m: -len(result[m])):
        fair = low + (extra > 0)
        if len(result[m]) >= fair:
            extra -= fair > low
            spare += result[m][fair:]
            result[m] = result[m][:fair]
    for p in sorted(spare):
        poorest = min(members, key=lambda m: len(result[m]))
        result[poorest] = sorted(result[poorest] + [p])
    return result

def moved(before, after):
    return sum(p not in before.get(m, []) for m, ps in after.items() for p in ps)

partitions = list(range(6))
a = b = round_robin(partitions, ["ann"])
for event, members in ("bob joins", ["ann", "bob"]), ("cid joins", ["ann", "bob", "cid"]), ("ann leaves", ["bob", "cid"]):
    a2, b2 = round_robin(partitions, members), sticky(partitions, members, b)
    print(f"{event:11} dealt anew: {moved(a, a2)} move   sticky: {moved(b, b2)} move  {b2}")
    a, b = a2, b2`, out: `bob joins   dealt anew: 3 move   sticky: 3 move  {'ann': [0, 1, 2], 'bob': [3, 4, 5]}
cid joins   dealt anew: 4 move   sticky: 2 move  {'ann': [0, 1], 'bob': [3, 4], 'cid': [2, 5]}
ann leaves  dealt anew: 4 move   sticky: 2 move  {'bob': [0, 3, 4], 'cid': [1, 2, 5]}
` }, { title: 'PYTHON', name: "shop_events.py", norun: true, src: `import json
from confluent_kafka import Consumer, Producer

producer = Producer({"bootstrap.servers": "localhost:9092", "acks": "all", "enable.idempotence": True})

def delivered(error, message):
    if error:
        log.error("not sent: %s", error)                              # the outbox tries again

def announce(order_id, type_, **data):
    producer.produce("orders", key=f"order-{order_id}", value=json.dumps({"type": type_, **data}), on_delivery=delivered)
    producer.poll(0)                                                  # lets the callbacks run

consumer = Consumer({
    "bootstrap.servers": "localhost:9092", "group.id": "mail", "group.protocol": "consumer",
    "auto.offset.reset": "earliest", "enable.auto.commit": False,
})

def on_revoke(consumer, partitions):
    commit_finished()                                                 # before somebody else goes on

consumer.subscribe(["orders"], on_revoke=on_revoke)
try:
    while running:
        message = consumer.poll(1.0)
        if message is None: continue
        if message.error():
            log.error("%s", message.error()); continue
        try:
            handle(json.loads(message.value()))                       # a normal function, idempotent
        except (ValueError, KeyError) as error:                       # broken data: put aside and go on
            origin = f"{message.topic()}/{message.partition()}/{message.offset()}"
            producer.produce("orders.dead", key=message.key(), value=message.value(), headers={"error": repr(error), "from": origin})
            producer.flush()
        consumer.commit(message=message, asynchronous=False)          # stores offset + 1; better per batch
finally:
    consumer.close()                                                  # leaves the group at once
    producer.flush()` }],
  quiz: [["For what does Kafka keep the order?",["For the whole topic","Within a partition, so per key","For each consumer group"],1,"The same key always goes to the same partition, as long as their number does not change."],["A group has 3 partitions and 5 consumers. What do the last two do?",["They share a partition with others","They read everything a second time","Nothing, they wait"],2,"In a normal group each partition belongs to exactly one consumer."],["When do you commit the offset?",["After processing","As soon as poll returns","Before processing"],0,"Otherwise a crash loses events. In return some can come twice."]],
  cheat: ["Topic = partitions = logs. Event = (topic, partition, offset). Order only within a partition, key decides.","Producer: `acks=all`, `enable.idempotence`, callback `on_delivery`, `poll(0)`, `flush()` at the end.","Group: each partition has one consumer. More consumers than partitions are idle. Other groups read everything.","`enable.auto.commit=False`, commit after the work (offset + 1), per batch, and in `on_revoke`.","Rebalance: `group.protocol=consumer` (Kafka 4.0+). Between two polls at most `max.poll.interval.ms`.","Broken event: into a dead-letter topic with its origin, then go on. Outage: wait, do not put aside.","Exactly once: Kafka to Kafka with transactions. Outside: idempotent, or offset stored with the result.","Watch the lag, in seconds, per partition. Retention deletes unread events too."],
}),
/* == end kafka-python == */
/* == temporal-workflows == */
'temporal-workflows': lesson({
  min: 35,
  learn: ["Say when a chain of tasks becomes too little","Explain how a workflow survives a crash: history and replay","Separate workflow code from activities and keep the first deterministic","Set timeouts, retries and heartbeats for activities","Let a workflow wait for days, for people and for signals","Undo steps with a saga, and change running workflows safely"],
  met: ["Input", "Operation", "Result"],
  boxes: [["wf","Workflow","branch","the plan, as Python code"],["hist","History","layers","each step that has happened"],["act","Activities","gear","mail, money, network"],["srv","Server","server","timers, queues, state"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "An order takes three weeks", h: "Where is the state of something that takes long?", 
      p: ["An order in the shop is not finished after one task. Reserve the goods, collect the money, order the parcel. Wait until the parcel service reports it as delivered. Remind the customer after seven days to write a review, unless it was sent back. If the payment fails, release the goods again. All that runs over three weeks, through a dozen deployments and at least one failure of a server.",
          "With queues it becomes a puzzle: a column `status` with eleven values, a cron job that looks for orders which are stuck, five tasks that start each other, and nobody can read anywhere what the process as a whole is. What you would like to write is one ordinary function, from top to bottom, with `await sleep(7 days)` in the middle. **Durable execution** makes just that possible. The best-known system for it is **Temporal**, and this lesson shows how it works and what it asks of you."],
      c: ["key","One function describes the whole process, and it survives restarts, deployments and weeks of waiting."], on: ["wf"], o: {"mem":{"l":"An order takes three weeks","c":["reserve, pay, ship, wait 7 days, remind","one readable function","instead of eleven values of status and a cron job"],"hl":[2]}},
      f: [["wf","mem","good","one readable function"]], note: "temporalio 1.38 · pip install temporalio · temporal server start-dev", m: ["reserve, pay, ship, wait 7 days, remind","one readable function","instead of eleven values of status and a cron job"] },
    { tag: "CONCEPT", n: "Workflow and activity", h: "What belongs where?", 
      p: ["You divide your code in two. The **workflow** is the plan: which step comes when, what happens in case of an error, how long to wait. It does nothing itself: no network, no database, no file. The **activities** do the work: collect money, send a mail, write a row. They are ordinary functions, may do anything, may fail, and are repeated. The workflow calls them with `workflow.execute_activity(…)`.",
          "Both run in your own process, the **worker**, which you start and deploy like a Celery worker. The Temporal **server** executes none of your code. It keeps the state, manages timers and task queues, and tells workers what is to be done next. So there are three parts: the server, your workers, and the clients that start a workflow, for example your FastAPI app. Between them go only the names, arguments and results, as JSON."],
      c: ["key","Workflow: decides, touches nothing outside. Activity: works, may fail. Server: remembers."], on: ["act"], o: {"mem":{"l":"Workflow and activity","c":["collect money","network, can fail","activity; “first pay, then ship” is the workflow"],"hl":[2]}},
      f: [["act","mem","good","network, can fail"]], note: "await workflow.execute_activity(charge, order, start_to_close_timeout=timedelta(seconds=30))", m: ["collect money","network, can fail","activity; “first pay, then ship” is the workflow"],
      table: [["Part","Runs where","May do"],["workflow","in your worker","decide, wait"],["activity","in your worker","everything"],["server","on its own","state, timers, queues"]] },
    { tag: "CONCEPT", n: "History and replay", h: "How can a function survive a crash?", 
      p: ["Nobody stores the memory of your function. What the server stores is the **history**: a list of events. Activity `reserve` started, finished, result “ok”. Timer started. If your worker dies, another one gets the workflow and runs the function **again from the beginning**. But when it comes to `reserve`, the activity is not executed. The library looks into the history, finds the result, and returns it at once. So the function runs through the known part in milliseconds, until it reaches the place where nothing is stored yet. There it goes on for real.",
          "This is called **replay**. Your local variables are correct again afterwards, since they were calculated in the same way from the same results. It also happens without a crash: a worker keeps workflows in a cache, and when it needs the space, a workflow is thrown out and replayed later. So waiting costs nothing. Ten thousand workflows that sleep for a week use no memory in your workers."],
      c: ["key","It is the results that are stored, not the memory. After a crash the code runs again, and known steps are answered from the history."], on: ["hist"], o: {"mem":{"l":"History and replay","c":["crash after “pay”","new worker, the function from the top","reserve and pay from the history, ship for real"],"hl":[2]}},
      f: [["hist","mem","good","new worker, the function from the top"]], note: "history: reserve → ok, pay → tx-81, [here it goes on]", m: ["crash after “pay”","new worker, the function from the top","reserve and pay from the history, ship for real"] },
    { tag: "PROBLEM", n: "Determinism", h: "Why may a workflow not ask for the time?", 
      p: ["Replay works only if the function takes **the same way** each time. Suppose it says `if random() < 0.5` or `if datetime.now().hour < 12`. In the first run it went to the left, in the replay to the right. It then asks for an activity that is not in the history at this place, and Temporal stops with a non-determinism error. The workflow then hangs until you repair the code. It is good that it is noticed, but it is noticed late, perhaps after a week.",
          "So forbidden in the workflow are: clock, chance, network, files, environment variables, threads, global variables that change, and going through a `set`, whose order can differ between processes. For the usual cases there are replacements: `workflow.now()`, `workflow.random()`, `workflow.uuid4()`, and `asyncio.sleep` becomes a durable timer. Everything else belongs in an activity, whose result is stored. The Python library runs workflows in a **sandbox** which catches many mistakes, but not all of them."],
      c: ["warn","The same history must lead to the same steps. No clock, no chance, no network in the workflow."], bad: ["wf"], o: {"mem":{"l":"Determinism","c":["if datetime.now().hour < 12","at the replay it is the afternoon","another way, non-determinism error"],"hl":[2]}},
      f: [["wf","mem","bad","at the replay it is the afternoon"]], note: "workflow.now()   workflow.random()   workflow.uuid4()", m: ["if datetime.now().hour < 12","at the replay it is the afternoon","another way, non-determinism error"] },
    { tag: "CONCEPT", n: "Activities and retries", h: "What happens when an activity fails?", 
      p: ["By default an activity is repeated **without end**: after one second, two, four, up to a hundred seconds between two attempts. That surprises many, and is right for outages: if the mail server is down for three hours, the workflow simply goes on afterwards. For errors that will not pass, say so: `ApplicationError(…, non_retryable=True)`, or list the types in the `RetryPolicy`. “Card refused” must not be tried a thousand times.",
          "You must give a time limit. `start_to_close_timeout` is the longest duration of **one** attempt; if a worker dies, the server notices it only by this. `schedule_to_close_timeout` limits everything together, including all repetitions. For long activities there is the **heartbeat**: the activity reports every few seconds, and if the report fails to come, it is started elsewhere, with the last reported progress. And as always: an attempt can have worked although nobody has heard of it. Activities must be idempotent."],
      c: ["key","Repeats without end, unless you say otherwise. A limit per attempt always, heartbeat for long ones, idempotent every one."], on: ["act"], o: {"mem":{"l":"Activities and retries","c":["worker dies during an activity","start_to_close of 30 s is over","the server gives it to another worker"],"hl":[2]}},
      f: [["act","mem","good","start_to_close of 30 s is over"]], note: "RetryPolicy(maximum_attempts=5, non_retryable_error_types=[\"CardRefused\"])", m: ["worker dies during an activity","start_to_close of 30 s is over","the server gives it to another worker"] },
    { tag: "CONCEPT", n: "Waiting", h: "How do you wait for seven days, or for a person?", 
      p: ["`await asyncio.sleep(timedelta(days=7).total_seconds())` in a workflow does not keep a process awake. The server notes a timer, your worker forgets the workflow, and in a week it goes on. For things that come from outside there are **signals**: somebody sends “delivered” to the running workflow, a method marked with `@workflow.signal` notes it, and `workflow.wait_condition(lambda: self.delivered, timeout=…)` waits for this. So a release by a human is one line.",
          "A **query** asks a running workflow for its state without changing anything, for the page “where is my order?”. An **update** is both: it changes something and gives an answer, and can refuse before that, for example a change of address when the parcel has already left. The address of all this is the **workflow id**, which you assign yourself: `order-17`. As only one workflow with an id can run at a time, you get protection against double starts for free."],
      c: ["key","sleep is a timer on the server. Signal: tell it something. Query: ask. Update: change with an answer. The id is yours."], on: ["srv"], o: {"mem":{"l":"Waiting","c":["delivered, or 14 days pass","wait_condition with timeout","either the review mail, or an inquiry at the parcel service"],"hl":[2]}},
      f: [["srv","mem","good","wait_condition with timeout"]], note: "await handle.signal(OrderWorkflow.delivered)   # handle = client.get_workflow_handle(\"order-17\")", m: ["delivered, or 14 days pass","wait_condition with timeout","either the review mail, or an inquiry at the parcel service"] },
    { tag: "SOLUTION", n: "Undo with a saga", h: "What if step three fails after step one and two?", 
      p: ["Goods reserved, money collected, and the parcel service refuses the address for good. A database transaction over three services does not exist. So you **undo**: money back, goods free. Each step gets a counterpart, and you remember which ones are due. In a workflow this is ordinary Python: a list `undo`, before each step you append its compensation, and in `except` you go through it backwards. The pattern is called a *saga*.",
          "Two details decide. Append the compensation **before** the step, not after: if the payment was collected but the answer got lost, you would otherwise forget it. So “refund if there was something” must be harmless when there was nothing. And the compensations are activities as well, so they are repeated until they work, also over a crash. With tasks in a queue exactly this was the hard part: who makes sure that the undoing gets finished? Here it is the history."],
      c: ["key","A list of compensations, noted before the step, executed backwards. The workflow sees to it that the undoing is completed."], on: ["wf"], o: {"mem":{"l":"Undo with a saga","c":["reserve ok, pay ok, ship refused","undo backwards","refund, then release; both repeated until they work"],"hl":[2]}},
      f: [["wf","mem","good","undo backwards"]], note: "undo.append(refund); await pay(); … except ActivityError: for step in reversed(undo): await step()", m: ["reserve ok, pay ok, ship refused","undo backwards","refund, then release; both repeated until they work"], hub: [["sys","sagas-outbox"],["kafka","sagas"]] },
    { tag: "PROBLEM", n: "Change running workflows", h: "What if the code changes while 400 are running?", 
      p: ["On Monday you insert a fraud check between reserving and paying. Four hundred orders are in the middle. At their next replay the new code asks for the fraud check, but the history says “pay”: non-determinism error, four hundred times. So the code of a workflow is not something you can simply change. This is the price of the whole idea, and the thing that hits teams hardest.",
          "There are three ways. **Patching**: `if workflow.patched(\"fraud-check\"):` runs the new way for new ones and the old way for those that have already passed this place. Later you clear it away with `deprecate_patch`. **Worker versioning**: old workflows stay with workers with the old code until they are finished. And simply a **new workflow type**, `OrderWorkflowV2`, for large changes. Changing activities is harmless, as only their name and result are in the history. To be sure, let the `Replayer` run through real histories in your tests."],
      c: ["warn","New order of steps with running workflows: patch, version, or a new type. And replay old histories in CI."], bad: ["hist"], o: {"mem":{"l":"Change running workflows","c":["fraud check inserted, 400 running","replay finds “pay” in its place","patched() leaves the old ones on the old way"],"hl":[2]}},
      f: [["hist","mem","bad","replay finds “pay” in its place"]], note: "if workflow.patched(\"fraud-check\"): await workflow.execute_activity(check_fraud, …)", m: ["fraud check inserted, 400 running","replay finds “pay” in its place","patched() leaves the old ones on the old way"] },
    { tag: "CONCEPT", n: "Several at once, and children", h: "How do you divide large processes?", 
      p: ["Since workflows run on an asyncio loop, `asyncio.gather` works: start three activities, wait for all. The loop is a special one that always proceeds in the same order. For `asyncio.wait` and `as_completed` take the versions from the `workflow` module, since the originals use sets internally. Because of the same thing the documentation warns against `TaskGroup` at the moment: when aborting, the order can differ.",
          "A **child workflow** is a workflow of its own with its own history, started by another. This is worthwhile if a part has its own life, such as one delivery per warehouse, or if a history would get too long. It is limited to about 50,000 events. A workflow that runs for ever, such as a subscription with a payment each month, ends itself now and then with `workflow.continue_as_new(state)` and begins with an empty history and the same id. For mere structure an ordinary function is enough."],
      c: ["key","gather works. Child workflow for a life of its own. For endless ones: continue_as_new."], on: ["wf"], o: {"mem":{"l":"Several at once, and children","c":["subscription, one payment per month","history grows for years","continue_as_new after each year"],"hl":[2]}},
      f: [["wf","mem","good","history grows for years"]], note: "results = await asyncio.gather(*(workflow.execute_activity(reserve, item, …) for item in items))", m: ["subscription, one payment per month","history grows for years","continue_as_new after each year"] },
    { tag: "CONCEPT", n: "Testing", h: "How do you test something that takes three weeks?", 
      p: ["The test environment has its own clock. `WorkflowEnvironment.start_time_skipping()` starts a small server that jumps ahead as soon as everybody is only waiting: three weeks take milliseconds. Replace the activities with simple functions with the same name, and you test the plan: does it refund if shipping fails? Does the reminder come after seven days, and not when the parcel was sent back? You test the activities by themselves, as ordinary functions with their real database.",
          "Third, the replay test. Download some histories of real orders, put them in the repository, and let the `Replayer` run your current code against them. If you have changed the order of steps, it breaks in the pull request, and not on Friday evening for four hundred customers. This test costs ten lines and is the most valuable of the three. What helps in general: keep decisions in pure functions that know nothing of Temporal."],
      c: ["key","Plan with a clock that jumps, activities on their own, and replay old histories against the new code."], on: ["hist"], o: {"mem":{"l":"Testing","c":["“after 7 days a reminder”","time-skipping environment","tested in milliseconds"],"hl":[2]}},
      f: [["hist","mem","good","time-skipping environment"]], note: "await Replayer(workflows=[OrderWorkflow]).replay_workflow(history)", m: ["“after 7 days a reminder”","time-skipping environment","tested in milliseconds"] },
    { tag: "TRADE-OFF", n: "When is it worthwhile?", h: "Celery, Temporal or a table?", 
      p: ["You take on a lot. A server with a database that has to run, or a paid cloud. New rules for code that looks like ordinary Python but is not. Care with each change. And for each step several round trips, so ten to a hundred milliseconds instead of one. For “send a mail” that is nonsense; there a queue is right. For streams of a million events per second too: that is Kafka.",
          "It is worthwhile when a process has **many steps, waits long, and must not remain half finished**: orders, onboarding of customers, deploying servers, approvals, and lately also AI agents, which call tools for minutes and must not start from the beginning after a crash. In between there are smaller ones: **DBOS** keeps the history in your own PostgreSQL and comes as a library, without a server. Restate and Hatchet go in similar directions. Airflow and Prefect are for data pipelines on a schedule, not for one process per customer."],
      c: ["key","Many steps, long waiting, never half finished: durable. One step: a queue. Small and with PostgreSQL: look at DBOS."], on: ["srv"], o: {"mem":{"l":"When is it worthwhile?","c":["send a mail after signing up","one step","a queue, no workflow"],"hl":[2]}},
      f: [["srv","mem","good","one step"]], note: "Does the process have a status column with more than five values and a cron job that repairs?", m: ["send a mail after signing up","one step","a queue, no workflow"],
      table: [["Need","Tool"],["one task, soon","Dramatiq, RQ, Celery"],["process with waiting and undoing","Temporal, DBOS"],["nightly data pipeline","Airflow, Prefect"],["history of events","Kafka"]] },
    { tag: "INTERVIEW", n: "“How does Temporal survive a crash?”", h: "Can you explain replay in one minute?", 
      p: ["“The server stores each finished step with its result in a history. If a worker dies, another one executes the workflow function from the beginning, but receives known results from the history instead of executing the activities again. So the local state is restored, and at the first unknown step it goes on for real. For that the code has to be deterministic, and everything that has an effect outside belongs in activities.” In these four sentences is everything: history, replay, determinism, activities.",
          "Further questions: “Is an activity executed exactly once?” No, at least once; its *result* is recorded once. So idempotent. “How do you change the code?” Patch, version, replay test. “Why not Celery with chains?” Waiting for days, signals, undoing, one place where the state can be seen. “What does it cost?” Server, latency per step, discipline. “How do you wait for a human?” Signal and `wait_condition` with a time limit."],
      c: ["key","History, replay, determinism, activities. And say honestly: at least once also here."], on: ["hist"], o: {"mem":{"l":"“How does Temporal survive a crash?”","c":["“Exactly once?”","worker dies after charging, before the report","the activity runs again: idempotency key"],"hl":[2]}},
      f: [["hist","mem","good","worker dies after charging, before the report"]], note: "result recorded once ≠ effect happened once", m: ["“Exactly once?”","worker dies after charging, before the report","the activity runs again: idempotency key"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The workflow is a plan in ordinary Python that touches nothing outside. Activities work, are repeated, and must be idempotent. The server keeps a history, and through replay a function survives crashes and weeks of waiting. Therefore no clock, no chance and no network in the workflow. Time limits for each activity. Compensations noted before the step. Changes only with patch, version or a new type.",
          "With this the module is complete: tasks in the background with Celery and its smaller relatives, events with RabbitMQ and Kafka, long processes with durable workflows. The same three thoughts were everywhere: it happens at least once, so be idempotent. Something will fail, so plan what then happens. And the commit and the message belong together. How to cut a whole system so that these parts fit into it is a question of architecture, and that is the next module."],
      c: ["key","One task: queue. An event for many: broker. A long process: workflow. And everything idempotent."], on: ["wf"], o: {"mem":{"l":"The rules","c":["order over three weeks","one function with a history","readable, and never half finished"],"hl":[2]}},
      f: [["wf","mem","good","one function with a history"]], note: "plan ≠ work: workflow decides, activity acts", m: ["order over three weeks","one function with a history","readable, and never half finished"] },
  ],
  code: { title: 'PYTHON', name: "mini_temporal.py", src: `class NonDeterminism(Exception): pass
class Crash(Exception): pass

class Step:
    """await Step(...) hands a command to the engine and gets its result back."""
    def __init__(self, *command): self.command = command
    def __await__(self): return (yield self.command)

def execute(workflow, history, activities, crash_before=None):
    """Runs the workflow from the start. Known steps come from the history, new ones really happen."""
    coroutine, value, position = workflow(), None, 0
    while True:
        try:
            command = coroutine.send(value)
        except StopIteration as end:
            return end.value
        if position < len(history):                                   # replay
            expected, value = history[position]
            if expected != command:
                raise NonDeterminism(f"history has {expected}, code wants {command}")
        else:                                                         # for real
            if command[0] == crash_before: raise Crash(command[0])
            name, *arguments = command
            value = activities[name](*arguments)
            history.append((command, value))
        position += 1

calls = []
def activity(name, result):
    def run(*arguments):
        calls.append(name)
        return result
    return run
activities = {"reserve": activity("reserve", "ok"), "charge": activity("charge", "tx-81"),
              "ship": activity("ship", "parcel-5"), "sleep": activity("sleep", None), "remind": activity("remind", "sent")}

async def order():
    await Step("reserve", 17)
    payment = await Step("charge", "59.90")
    parcel = await Step("ship", 17)
    await Step("sleep", "7 days")
    await Step("remind", parcel)
    return payment, parcel

history = []
for crash in "ship", "remind", None:
    calls.clear()
    try:
        print("finished:", execute(order, history, activities, crash), "| really executed:", calls)
    except Crash as error:
        print(f"crash before {error!s:7}| really executed: {calls}")

async def changed_order():
    await Step("reserve", 17)
    await Step("check_fraud", 17)                                     # new, while old ones are running
    await Step("charge", "59.90")

try:
    execute(changed_order, history, activities)
except NonDeterminism as error:
    print("NonDeterminism:", error)`, out: `crash before ship   | really executed: ['reserve', 'charge']
crash before remind | really executed: ['ship', 'sleep']
finished: ('tx-81', 'parcel-5') | really executed: ['remind']
NonDeterminism: history has ('charge', '59.90'), code wants ('check_fraud', 17)
` },
  codes: [{ title: 'PYTHON', name: "saga.py", src: `import asyncio

class Refused(Exception): pass
log = []

async def activity(name, fails=()):
    log.append(name)
    if name in fails: raise Refused(name)

async def order(fails=()):
    undo = []
    try:
        for step, compensation in ("reserve", "release"), ("charge", "refund"), ("ship", "cancel parcel"):
            undo.append(compensation)              # BEFORE the step: its answer could get lost
            await activity(step, fails)
        return "done"
    except Refused as error:
        for compensation in reversed(undo):
            await activity(compensation)
        return f"undone because of {error}"

async def main():
    for fails in (), ("ship",), ("charge",):
        log.clear()
        print(f"{await order(fails):25} {' -> '.join(log)}")

asyncio.run(main())`, out: `done                      reserve -> charge -> ship
undone because of ship    reserve -> charge -> ship -> cancel parcel -> refund -> release
undone because of charge  reserve -> charge -> refund -> release
` }, { title: 'PYTHON', name: "order_workflow.py", norun: true, src: `import asyncio
from datetime import timedelta
from temporalio import activity, workflow
from temporalio.common import RetryPolicy
from temporalio.exceptions import ActivityError, ApplicationError

@activity.defn
async def charge(order: Order) -> str:
    try:
        return await payment.charge(order.total, idempotency_key=f"charge-{order.id}")   # can come twice
    except payment.CardRefused as error:
        raise ApplicationError("card refused", non_retryable=True) from error

STEP = {"start_to_close_timeout": timedelta(seconds=30), "retry_policy": RetryPolicy(maximum_interval=timedelta(minutes=5))}

@workflow.defn
class OrderWorkflow:
    def __init__(self) -> None:
        self.status, self.delivered_ = "new", False

    @workflow.signal
    def delivered(self) -> None: self.delivered_ = True

    @workflow.query
    def current_status(self) -> str: return self.status

    @workflow.run
    async def run(self, order: Order) -> str:
        undo = []
        try:
            for step, compensation in (reserve, release), (charge, refund), (ship, cancel_parcel):
                self.status = step.__name__
                undo.append(compensation)
                await workflow.execute_activity(step, order, **STEP)
        except ActivityError:
            for compensation in reversed(undo):
                await workflow.execute_activity(compensation, order, **STEP)
            return "undone"
        self.status = "on its way"
        try:
            await workflow.wait_condition(lambda: self.delivered_, timeout=timedelta(days=14))
        except asyncio.TimeoutError:
            await workflow.execute_activity(ask_parcel_service, order, **STEP)
            return "lost?"
        await asyncio.sleep(timedelta(days=7).total_seconds())           # a timer on the server
        await workflow.execute_activity(ask_for_review, order, **STEP)
        return "done"` }, { title: 'PYTHON', name: "start_and_test.py", norun: true, src: `from temporalio.client import Client
from temporalio.testing import WorkflowEnvironment
from temporalio.worker import Replayer, Worker

async def place_order(client: Client, order: Order) -> None:
    await client.start_workflow(OrderWorkflow.run, order, id=f"order-{order.id}", task_queue="orders")

async def parcel_service_reports(client: Client, order_id: int) -> None:
    await client.get_workflow_handle(f"order-{order_id}").signal(OrderWorkflow.delivered)

async def test_no_delivery_asks_the_parcel_service():
    async with await WorkflowEnvironment.start_time_skipping() as env:
        async with Worker(env.client, task_queue="t", workflows=[OrderWorkflow], activities=FAKES):
            result = await env.client.execute_workflow(OrderWorkflow.run, ORDER, id="order-1", task_queue="t")
    assert result == "lost?"                                             # 14 days, in milliseconds

async def test_old_histories_still_fit():
    for history in load_histories("tests/histories/"):
        await Replayer(workflows=[OrderWorkflow]).replay_workflow(history)` }],
  quiz: [["What happens to a workflow when its worker dies?",["It is lost and has to be started again","Another worker runs the function from the start and gets known results from the history","The server loads a copy of its memory"],1,"That is replay. Only the first unknown step happens for real."],["Which line may not stand in a workflow?",["`if datetime.now().hour < 12:`","`await asyncio.sleep(3600)`","`await asyncio.gather(a, b)`"],0,"The clock gives something else at the replay. Use workflow.now()."],["When do you note the compensation of a step?",["After the step was successful","At the end of the workflow","Before the step"],2,"The step may have worked although its answer got lost."]],
  cheat: ["Workflow: plans, deterministic. Activity: acts, repeated, idempotent. Server: history, timers, queues.","Replay: the function from the top, known results from the history, then on for real.","Not in the workflow: clock, chance, network, files, sets. Instead `workflow.now()`, `.random()`, `.uuid4()`.","Activities: always `start_to_close_timeout`. Repeated without end by default. `non_retryable=True` for final errors.","Waiting: `asyncio.sleep` is a durable timer. `@workflow.signal`, `@workflow.query`, `wait_condition(…, timeout=…)`.","Saga: note compensation before the step, undo backwards.","Changes: `workflow.patched(\"…\")`, worker versioning or a new type. Test old histories with `Replayer`.","Only for processes with many steps, long waiting and undoing. Otherwise a queue is enough."],
}),
/* == end temporal-workflows == */
/* == celery-reliability == */
'celery-reliability': lesson({
  min: 35,
  learn: ["Say when a message is confirmed and what gets lost or repeated then","Write tasks that may run twice without damage","Retry the right errors, with growing pauses","Set time limits and know the visibility timeout","Catch tasks that kill every worker","Shut workers down without losing work"],
  met: ["Input", "Operation", "Result"],
  boxes: [["broker","Broker","queue","keeps until confirmed"],["worker","Worker","gear","may die at any time"],["world","Outside world","cloud","mail, bank, database"],["guard","Protection","shield","keys, limits, retries"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The invoice that never came", h: "Who has lost it?", 
      p: ["Ann has paid, but no invoice comes. The log says that the task was sent. No error anywhere. What happened: the worker had taken the message and confirmed it. While it made the PDF, the server was restarted for an update. The message was gone from the broker, and the work was not finished. A week later the opposite happens: a customer receives the same invoice twice, since somebody has “made the tasks safe”.",
          "Both are the same question: **when** is the message confirmed? Before the work, then it can get lost. After it, then it can run twice. There is no third possibility, since no broker can know whether your mail has gone out. Exactly once does not exist as a delivery, only as an effect, and you must build that yourself. This lesson shows how: late confirmation, tasks that tolerate being repeated, sensible retries and limits."],
      c: ["key","Confirm first: can get lost. Confirm later: can run twice. “Exactly once” you have to build yourself."], on: ["worker"], o: {"mem":{"l":"The invoice that never came","c":["worker takes the message, server restarts","already confirmed","the invoice is gone, without an error"],"hl":[2]}},
      f: [["worker","mem","good","already confirmed"]], note: "at most once  –  or  –  at least once", m: ["worker takes the message, server restarts","already confirmed","the invoice is gone, without an error"] },
    { tag: "CONCEPT", n: "acks_late", h: "When does the broker forget the message?", 
      p: ["By default Celery confirms **before** the function runs. If the worker dies in between, the task is lost: *at most once*. With `acks_late=True` it confirms **afterwards**. As long as no confirmation comes, the broker regards the message as “in work” and gives it to somebody else if the connection breaks off: *at least once*. For an invoice you want this, for “refresh the live price” the default is fine.",
          "There is a trap. If only the child process dies, for example killed for a lack of memory, the main process is still alive, and it confirms in spite of `acks_late`. The reason is caution: the same task could kill the next child as well. With `task_reject_on_worker_lost=True` it goes back to the queue; then you need a protection against endless loops. Since 5.7 there is the better option `task_retry_on_worker_lost`: it is repeated like a normal retry, counted, and after `max_retries` it is a failure."],
      c: ["key","`acks_late=True`: at least once. A killed child is a special case: `task_retry_on_worker_lost`."], on: ["broker"], o: {"mem":{"l":"acks_late","c":["acks_late=True, server dies in the middle","no confirmation arrives","the broker hands the message to another worker"],"hl":[2]}},
      f: [["broker","mem","good","no confirmation arrives"]], note: "@app.task(acks_late=True, reject_on_worker_lost=False)", m: ["acks_late=True, server dies in the middle","no confirmation arrives","the broker hands the message to another worker"],
      table: [["Setting","If the worker dies"],["default","task lost"],["`acks_late`","runs again (whole worker gone)"],["+ `task_reject_on_worker_lost`","also if only a child dies, without a limit"],["+ `task_retry_on_worker_lost` (5.7)","the same, counted as a retry"]] },
    { tag: "PROBLEM", n: "The visibility timeout", h: "Why does my report run five times?", 
      p: ["RabbitMQ notices when a connection breaks, and then hands the message out again. Redis knows no such thing. So Celery uses a clock: if a message is not confirmed within the **visibility timeout**, one hour by default, it counts as lost and is delivered again. Now take a report that runs for 80 minutes, with `acks_late`. After an hour the second worker starts the same report, after two hours a third. All of them are healthy, and all do the same.",
          "The same happens with `countdown` or `eta` of more than an hour: the worker holds the message in its memory, does not confirm it, and the clock runs. So the timeout must be longer than the longest task and the longest delay. Better: no long delays through the broker, but a row in the database and a regular job that looks for what is due. And split long tasks. RabbitMQ has a limit too: quorum queues wait 30 minutes for a confirmation by default, and then hand the message out again."],
      c: ["warn","With Redis a task that runs longer than the visibility timeout is started a second time, while the first one is running."], bad: ["broker"], o: {"mem":{"l":"The visibility timeout","c":["report of 80 minutes, timeout 60","not confirmed after an hour","a second worker begins the same report"],"hl":[2]}},
      f: [["broker","mem","bad","not confirmed after an hour"]], note: "broker_transport_options = {\"visibility_timeout\": 4 * 3600}", m: ["report of 80 minutes, timeout 60","not confirmed after an hour","a second worker begins the same report"] },
    { tag: "SOLUTION", n: "Idempotent tasks", h: "How may a task run twice?", 
      p: ["A task is **idempotent** if running it twice has the same effect as once. `UPDATE orders SET status = 'paid'` is so by itself. `stock = stock - 1` is not. The usual way: check at the beginning whether the work has already been done. `if order.invoice_sent_at: return`. It helps against a repetition later, but not against two at the same moment: both look, both see nothing, both send. So let the database decide, since only it can do “check and write” in one step.",
          "Take a table with a unique key, `INSERT INTO sent (key) VALUES ('invoice:17') ON CONFLICT DO NOTHING`. Whoever inserts the row does the work, the other one stops. Or a conditional update, `UPDATE … SET state = 'sending' WHERE id = 17 AND state = 'new'`, and look at the number of changed rows. The key comes from the **business**, `invoice:17`, and not from the task id, because the same invoice can also be sent through a second call."],
      c: ["key","Let the database decide who does the work: unique key or conditional update. The key comes from the business."], on: ["guard"], o: {"mem":{"l":"Idempotent tasks","c":["two workers, INSERT 'invoice:17'","one succeeds, the other changes 0 rows","exactly one mail"],"hl":[2]}},
      f: [["guard","mem","good","one succeeds, the other changes 0 rows"]], note: "UPDATE orders SET state = 'sending' WHERE id = 17 AND state = 'new'", m: ["two workers, INSERT 'invoice:17'","one succeeds, the other changes 0 rows","exactly one mail"] },
    { tag: "PROBLEM", n: "The gap that remains", h: "Mail sent, then crashed: what now?", 
      p: ["The worker inserts the key, sends the mail and dies before it can note “sent”. Or it dies before the mail. From outside both look the same: key present, no end mark. No database transaction can include a mail server. So you must decide which mistake is the smaller one. For a mail: rather twice than never. For a payment: rather ask than twice. This decision belongs to the business and not in a configuration file.",
          "Good partners help. Stripe and many others accept an **idempotency key**: you send the same key with each attempt, and they carry out the payment only once and give the first answer again. Then a repetition is harmless, and the gap is closed. If a partner has no such thing, ask before the second attempt: “Is there already a transfer with the reference 17?” So the order is always: note what you intend, do it with a fixed key, note that it is done."],
      c: ["warn","Between “done outside” and “noted here” there is always a gap. Close it with an idempotency key at the partner."], bad: ["world"], o: {"mem":{"l":"The gap that remains","c":["charge(…, idempotency_key=\"order-17\")","crash, second attempt with the same key","the bank answers with the first payment"],"hl":[2]}},
      f: [["world","mem","bad","crash, second attempt with the same key"]], note: "note the intention → act with a fixed key → note the end", m: ["charge(…, idempotency_key=\"order-17\")","crash, second attempt with the same key","the bank answers with the first payment"] },
    { tag: "CONCEPT", n: "Retries", h: "Which errors do you try again?", 
      p: ["Repeat only what can go away by itself: timeouts, connection errors, 429, 502, 503. A wrong address or a KeyError stays wrong at the tenth attempt; let it fail at once, so that somebody sees it. `autoretry_for=(ConnectionError, Timeout)` lists the good candidates. `autoretry_for=(Exception,)` is convenient and makes each programming error run through all attempts, for hours. The default is `max_retries=3` with three minutes in between.",
          "The pause has to grow. If the mail server is overloaded, a thousand workers with a retry each second make it worse. `retry_backoff=True` waits 1, 2, 4, 8 … seconds, up to `retry_backoff_max`, 600. `retry_jitter`, on by default, takes a random value below that, so that not all come back in the same second. If the answer contains `Retry-After`, obey it: `raise self.retry(countdown=30)`. A retry is a new message with the same id. The child is free in the meantime."],
      c: ["key","Only errors that pass, growing pauses, with chance, and an end."], on: ["guard"], o: {"mem":{"l":"Retries","c":["503 from the mail server","backoff 1, 2, 4, 8 … with jitter","the server gets time to recover"],"hl":[2]}},
      f: [["guard","mem","good","backoff 1, 2, 4, 8 … with jitter"]], note: "@app.task(autoretry_for=(Timeout,), retry_backoff=True, max_retries=6)", m: ["503 from the mail server","backoff 1, 2, 4, 8 … with jitter","the server gets time to recover"],
      table: [["Error","Do"],["timeout, 502, 503, connection","retry with backoff"],["429 with `Retry-After`","wait exactly that long"],["400, 404, KeyError","fail at once"],["payment, answer unknown","only with an idempotency key"]] },
    { tag: "CONCEPT", n: "Time limits", h: "What if a task hangs?", 
      p: ["A request without a timeout can wait for ever. The child is occupied, then the second, the fourth, and at some time the worker does nothing any more, although all processes are alive. So first: each network call gets its own timeout. That is the precise tool, as you know there what failed. Second, as a net: `task_soft_time_limit=270` raises `SoftTimeLimitExceeded` in the task, and you can tidy up. `task_time_limit=300` kills the child.",
          "Set both globally, and larger only for those tasks that need it. The limits belong together in a chain: timeout of the call < soft limit < hard limit < visibility timeout. If one of them is out of order, you get the effects of the previous steps, such as a second start while the first is still running. Beware: with the pools `threads` and `gevent` the limits do not work in the same way, since a thread cannot be killed. There the timeouts of the calls are the only net."],
      c: ["key","call timeout < soft limit < hard limit < visibility timeout."], on: ["worker"], o: {"mem":{"l":"Time limits","c":["requests.get(url) without a timeout","4 children wait for ever","the worker looks healthy and does nothing"],"hl":[2]}},
      f: [["worker","mem","good","4 children wait for ever"]], note: "task_soft_time_limit = 270;  task_time_limit = 300", m: ["requests.get(url) without a timeout","4 children wait for ever","the worker looks healthy and does nothing"] },
    { tag: "PROBLEM", n: "The poison task", h: "Why do all workers restart in turn?", 
      p: ["A customer uploads a picture with 40,000 by 40,000 pixels. The task loads it, memory runs out, and the system kills the process. The message comes back, the next worker takes it, and dies as well. One single message keeps the whole fleet busy, and behind it the queue grows. That is a **poison message**. A normal exception does no harm of this kind, it is only a failed task. Dangerous are those that take the process with them.",
          "The protection is a counter that survives the death. Quorum queues in RabbitMQ count deliveries, and since 4.0 they give up after twenty by default, dropping the message or moving it to a dead-letter queue. With `task_retry_on_worker_lost` Celery counts by itself. With Redis you can count in your own table at the beginning: attempt 4, so mark it as failed and stop. Whatever has failed for good goes to a place that somebody looks at, with an alarm. And of course check the size before loading."],
      c: ["warn","A task that kills its process comes back for ever unless something outside the process counts."], bad: ["worker"], o: {"mem":{"l":"The poison task","c":["picture of 40,000 × 40,000","out of memory, message comes back","worker after worker dies"],"hl":[2]}},
      f: [["worker","mem","bad","out of memory, message comes back"]], note: "x-delivery-limit: 20, x-dead-letter-exchange: failed", m: ["picture of 40,000 × 40,000","out of memory, message comes back","worker after worker dies"] },
    { tag: "CONCEPT", n: "Shutting down", h: "What happens at each deployment?", 
      p: ["You deploy ten times a day, so workers are stopped ten times. On SIGTERM a worker does a **warm shutdown**: it takes no new messages, finishes the running tasks, and ends. The platform does not wait for ever: Kubernetes sends SIGKILL after 30 seconds by default. If your tasks run for up to five minutes, set `terminationGracePeriodSeconds` to more than that, or you lose work with every release, if it was not confirmed late.",
          "Since 5.5 there is the **soft shutdown** in addition: `worker_soft_shutdown_timeout=20` gives the running tasks these seconds when a cold shutdown was requested, and then puts back what is not finished. Helpful with Redis, where otherwise the visibility timeout would have to pass. The other half: old and new code run at the same time. A new parameter needs a default value, and a removed task must still exist for one release, since its messages are still in the queue."],
      c: ["key","SIGTERM: finish and go. Give the platform more time than the longest task. Messages outlive releases."], on: ["worker"], o: {"mem":{"l":"Shutting down","c":["deploy, SIGTERM","no new messages, finish the running ones","after 30 s SIGKILL, if you have not set more"],"hl":[2]}},
      f: [["worker","mem","good","no new messages, finish the running ones"]], note: "def send_invoice(order_id, lang=\"en\"):   # new parameter with a default", m: ["deploy, SIGTERM","no new messages, finish the running ones","after 30 s SIGKILL, if you have not set more"] },
    { tag: "TRADE-OFF", n: "How safe does it have to be?", h: "Do I need all of it for each task?", 
      p: ["No. Ask two questions for each task: what does it cost if it never runs? What if it runs twice? A lost thumbnail is made again at the next visit: default settings. A welcome mail twice is embarrassing, never is worse: `acks_late`, retries and a unique key. A payment twice costs money and trust: all of the above, an idempotency key at the bank, and an outbox so that it cannot get lost before the broker either.",
          "Then a third protection that people like to forget: a **reconciliation**. A job each night looks for paid orders without an invoice that are older than an hour, and sends them again. Because the tasks are idempotent, that is harmless. This simple query finds everything that has slipped through somewhere, also through mistakes nobody has thought of. With such a net you can keep the rest simpler. Many teams build five mechanisms and leave out this one."],
      c: ["key","Ask per task: never? twice? And a nightly comparison catches what all else has missed."], on: ["guard"], o: {"mem":{"l":"How safe does it have to be?","c":["paid, older than an hour, no invoice","nightly query","send again, harmless since idempotent"],"hl":[2]}},
      f: [["guard","mem","good","nightly query"]], note: "SELECT id FROM orders WHERE paid AND invoice_sent_at IS NULL", m: ["paid, older than an hour, no invoice","nightly query","send again, harmless since idempotent"],
      table: [["Task","Never","Twice","Needs"],["thumbnail","harmless","harmless","nothing"],["invoice mail","bad","embarrassing","`acks_late`, key"],["payment","very bad","very bad","outbox, key at the bank"]] },
    { tag: "CASE", n: "One line at a time", h: "How does a task become reliable?", 
      p: ["Version 1: `mail(order)`. Lost at a restart. Version 2: `acks_late=True`; now nothing is lost, but there are doubles. Version 3: a row with a unique key per invoice; the double finds it and stops. Version 4: the mail server is down for ten minutes; `autoretry_for` with backoff. But the key has already been inserted, so the retry finds it and stops, and the mail is never sent. That is the classic mistake in combining the two.",
          "Version 5: the row has a state. `sending` with a time, then `sent`. A repetition may take over if the state is `failed`, or if `sending` is older than the time limit, because then the first one is dead. Only `sent` ends everything. This is what the first program below does, with crashes at every possible place. Watch the numbers: with version 1 mails are missing, with version 2 there are too many, and with version 5 everyone gets one, except for the honest gap directly after sending."],
      c: ["key","The key needs a state: sending, sent, failed. Otherwise the retry blocks itself."], on: ["guard"], o: {"mem":{"l":"One line at a time","c":["key inserted, mail server down, retry","key exists: stop","never sent; with a state it goes on"],"hl":[2]}},
      f: [["guard","mem","good","key exists: stop"]], note: "state = 'sending' AND since < now() - interval '5 minutes'  →  take over", m: ["key inserted, mail server down, retry","key exists: stop","never sent; with a state it goes on"] },
    { tag: "INTERVIEW", n: "“Exactly once, please”", h: "How do you answer?", 
      p: ["“Delivery exactly once does not exist, since the worker can die between the effect and the confirmation. I choose at least once with `acks_late` and make the effect happen once: a business key with a unique constraint and a state, and at the bank an idempotency key. What still slips through is found by a nightly comparison.” That is the whole lesson in four sentences, and it is what interviewers want to hear about any message system.",
          "Often there follows: “Why does your task run twice with Redis?” Visibility timeout shorter than the task or the countdown. “What do you retry?” Errors that pass, with backoff, jitter and an end. “One message kills all workers?” Count deliveries outside the process, dead-letter queue, alarm. “What happens at a deployment?” Warm shutdown, enough time, and compatible parameters. If you name for each answer what remains open, you sound experienced."],
      c: ["key","At least once as delivery, exactly once as effect. And name the gap that remains."], on: ["guard"], o: {"mem":{"l":"“Exactly once, please”","c":["“How do you guarantee exactly once?”","delivery: no; effect: yes","key, state, idempotency at the partner"],"hl":[2]}},
      f: [["guard","mem","good","delivery: no; effect: yes"]], note: "at least once + idempotent = once for the customer", m: ["“How do you guarantee exactly once?”","delivery: no; effect: yes","key, state, idempotency at the partner"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Decide consciously between lost and double. For everything that matters: `acks_late`, and a task that tolerates repetition, with a business key and a state in the database. Repeat only errors that pass, with growing and random pauses and an end. Limits in the right order: call, soft, hard, visibility. A counter outside of the process protects from poison messages.",
          "Let workers finish at a deployment, and remember that messages are older than your newest code. In the end a nightly comparison looks for what is missing. All this holds for each queue, also for RabbitMQ, Kafka and SQS; only the names differ. One task alone is now reliable. The next lesson joins several: one after the other, at the same time, and every morning at six."],
      c: ["key","Late confirmation + idempotent + limits + comparison. The names change, the ideas stay."], on: ["guard"], o: {"mem":{"l":"The rules","c":["a task that matters","never? twice? hangs? kills?","one protection for each question"],"hl":[2]}},
      f: [["guard","mem","good","never? twice? hangs? kills?"]], note: "acks_late, key with state, backoff, time limits, nightly query", m: ["a task that matters","never? twice? hangs? kills?","one protection for each question"] },
  ],
  code: { title: 'PYTHON', name: "crash_test.py", src: `import random

class Crash(Exception): ...

def simulate(version, orders=2000, seed=1):
    """Workers die at random places. Returns how many customers got 0, 1 or more mails."""
    rng = random.Random(seed)
    mails, state = dict.fromkeys(range(orders), 0), {}

    def maybe_crash():
        if rng.random() < 0.05:
            raise Crash

    def send_mail(order):
        if rng.random() < 0.10:
            raise ConnectionError
        mails[order] += 1

    def early(order):
        maybe_crash(); send_mail(order); maybe_crash()

    def key_only(order):
        if order in state: return
        state[order] = "seen"
        maybe_crash(); send_mail(order); maybe_crash()

    def key_with_state(order):
        if state.get(order) == "sent": return
        state[order] = "sending"                       # 'sending' of a dead worker may be taken over
        maybe_crash(); send_mail(order); maybe_crash()
        state[order] = "sent"

    task, late = {"early ack": (early, False), "late ack": (early, True),
                  "late + key": (key_only, True), "late + key with state": (key_with_state, True)}[version]
    for order in range(orders):
        deliveries = 2 if late and rng.random() < 0.05 else 1        # the broker sometimes delivers twice
        while deliveries:
            deliveries -= 1
            try:
                task(order)
            except (Crash, ConnectionError):
                deliveries += late                     # not confirmed: it comes again
    counts = list(mails.values())
    return counts.count(0), counts.count(1), sum(c > 1 for c in counts)

print(f"{'':24}{'none':>6}{'one':>6}{'more':>6}")
for version in "early ack", "late ack", "late + key", "late + key with state":
    print(f"{version:24}{''.join(f'{n:6}' for n in simulate(version))}")`, out: `                          none   one  more
early ack                  300  1700     0
late ack                     0  1809   191
late + key                 304  1696     0
late + key with state        0  1904    96
` },
  codes: [{ title: 'PYTHON', name: "backoff.py", src: `import random
from collections import Counter

def delay(attempt, factor=1, maximum=600, jitter=True, rng=random):
    """The pause before the next attempt, as Celery calculates it."""
    pause = min(maximum, factor * 2 ** attempt)
    return rng.randrange(pause + 1) if jitter else pause

print("without jitter:", [delay(n, jitter=False) for n in range(12)])

RETRY = {"timeout", 429, 502, 503}
def decide(error, attempt, max_retries=6):
    if error not in RETRY: return "fail at once"
    return "give up, dead letter" if attempt >= max_retries else f"retry in at most {delay(attempt, jitter=False)} s"
for case in [(503, 0), (503, 5), (503, 6), (404, 0)]:
    print(f"error {case[0]}, attempt {case[1]}: {decide(*case)}")

rng = random.Random(4)                                 # 1,000 tasks failed in the same second
for name, jitter in ("no jitter", False), ("jitter", True):
    seconds = Counter(sum(delay(n, jitter=jitter, rng=rng) for n in range(6)) for _ in range(1000))
    print(f"{name:10} most requests in one second at the 6th retry: {max(seconds.values())}")`, out: `without jitter: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 600, 600]
error 503, attempt 0: retry in at most 1 s
error 503, attempt 5: retry in at most 32 s
error 503, attempt 6: give up, dead letter
error 404, attempt 0: fail at once
no jitter  most requests in one second at the 6th retry: 1000
jitter     most requests in one second at the 6th retry: 38
` }, { title: 'PYTHON', name: "tasks.py", norun: true, src: `import requests
from celery import Celery

app = Celery("shop", broker="redis://localhost:6379/0")
app.conf.update(
    task_acks_late=True,
    task_retry_on_worker_lost=True,                                  # 5.7: a killed child counts as a retry
    task_soft_time_limit=270, task_time_limit=300,
    broker_transport_options={"visibility_timeout": 3600},           # longer than every limit
    worker_soft_shutdown_timeout=20,
)

CLAIM = """
    INSERT INTO deliveries (key, state, since) VALUES (%s, 'sending', now())
    ON CONFLICT (key) DO UPDATE SET state = 'sending', since = now()
    WHERE deliveries.state = 'failed'
       OR (deliveries.state = 'sending' AND deliveries.since < now() - interval '6 minutes')
"""

@app.task(name="invoice.send", bind=True, max_retries=6)
def send_invoice(self, order_id):
    key = f"invoice:{order_id}"
    if db.execute(CLAIM, [key]).rowcount == 0:
        return "already sent, or somebody is just doing it"
    try:
        answer = requests.post(MAIL_API, json=build(order_id), headers={"Idempotency-Key": key}, timeout=(3, 20))
        answer.raise_for_status()
    except (requests.ConnectionError, requests.Timeout, requests.HTTPError) as error:
        db.execute("UPDATE deliveries SET state = 'failed' WHERE key = %s", [key])
        code = getattr(error.response, "status_code", 503)
        if code not in (429, 502, 503):
            raise                                                    # wrong address: no retry
        raise self.retry(exc=error, countdown=min(600, 2 ** self.request.retries * 5))
    db.execute("UPDATE deliveries SET state = 'sent' WHERE key = %s", [key])` }],
  quiz: [["What does `acks_late=True` change?",["The task runs later","A message is confirmed only after the work, so it can run again after a crash","Results are stored"],1,"At least once in place of at most once. The task must tolerate repetition."],["With Redis a task of 80 minutes is started again after an hour. Why?",["The worker is too slow","A retry was set","The visibility timeout has passed without a confirmation"],2,"It must be longer than the longest task and the longest countdown."],["Which error do you not repeat?",["404 for a customer that does not exist","503","Connection timeout"],0,"It will still be wrong at the tenth attempt."]],
  cheat: ["Default: confirmed before the work, can get lost. `acks_late=True`: at least once, can run twice.","Idempotent: business key with unique constraint and a state (sending, sent, failed), decided by the database.","Partner with idempotency key: the same key with each attempt. Otherwise ask before the second attempt.","Retry only what passes: `autoretry_for=(Timeout,)`, `retry_backoff=True`, jitter, `max_retries`.","Order: call timeout < `task_soft_time_limit` < `task_time_limit` < `visibility_timeout`.","Poison task: count outside the process (`task_retry_on_worker_lost`, delivery limit), dead letters, alarm.","Deployment: SIGTERM finishes running tasks; grace period longer than the longest task; new parameters with defaults.","Nightly comparison: what should be done and is not?"],
}),
/* == end celery-reliability == */
};
