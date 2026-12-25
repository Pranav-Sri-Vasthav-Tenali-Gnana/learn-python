import { lesson } from '../mk.js';

export default {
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
          "The same happens with `countdown` or `eta` of more than an hour: the worker holds the message in its memory, does not confirm it, and the clock runs. So the timeout must be longer than the longest task and the longest delay. Better: no long delays through the broker, but a row in the database and a regular job that looks for what is due. And split long tasks. RabbitMQ has a limit too, 30 minutes for a confirmation by default; after that it closes the channel."],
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
};
