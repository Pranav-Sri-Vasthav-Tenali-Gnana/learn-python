import { lesson } from '../mk.js';

export default {
/* == structured-logging == */
'structured-logging': lesson({
  min: 36,
  learn: ["Say why a log line should be data and not a sentence","Build a JSON formatter on the standard library","Give every line the id of its request with contextvars","Read a structlog configuration as a chain of processors","Keep passwords and personal data out of the logs","Choose levels, volume and destination so that logging does not slow the service"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","The service","server","ferry bookings"],["rec","The record","doc","one event as fields"],["ctx","The context","key","who and which request"],["store","The log store","search","asked by field"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The night call", h: "Which booking was lost?", 
      p: ["A ferry company sells tickets by a Python service. At 22:14 a customer calls: “I paid, but I have no ticket.” You open the log of that minute and find 9,000 lines such as `Payment ok for Mara` and `Error while saving, retrying`. Which error belongs to which customer? Twelve processes write into the same place, and each handles forty bookings at the same time. The lines of one booking are scattered between the lines of all the others.",
          "The information was there when the program ran. It knew the number of the booking, the customer, the ship and the duration. Then somebody pressed it into an English sentence, and now you try to get it out again with `grep` and regular expressions. **Structured logging** leaves out this detour: each line is a small record with named fields. Then the question to the log store is `booking_id = 4711`, and the answer is six lines in the right order."],
      c: ["key","The program knows the facts. Do not turn them into prose that you have to take apart again."], on: ["app"], o: {"mem":{"l":"The night call","c":["9,000 lines in one minute","booking_id = 4711","6 lines, in order"],"hl":[2]}},
      f: [["app","mem","good","booking_id = 4711"]], note: "{\"event\": \"ticket_save_failed\", \"booking_id\": 4711, \"attempt\": 1}", m: ["9,000 lines in one minute","booking_id = 4711","6 lines, in order"] },
    { tag: "CONCEPT", n: "One line, one event", h: "What does a good line look like?", 
      p: ["A line is one JSON object, without line breaks inside. Some fields are always there: the **time** in UTC with a time zone, the **level**, the name of the **logger**, and the **event**, a short fixed name such as `payment_accepted`. Then come the facts of this one event: `booking_id`, `amount_cents`, `duration_ms`. Numbers stay numbers, so that the store can compare and add: `duration_ms > 2000` works only if nobody wrote `\"2.1 s\"`.",
          "Agree on names once for all services. If one team writes `user`, another `userId` and a third `customer_id`, no search finds everything. Put the unit into the name: `duration_ms`, `size_bytes`. Many teams take over the names of the OpenTelemetry conventions, such as `http.response.status_code`, for things that everybody has. A type must not change either: Elasticsearch refuses a document in which `amount` is suddenly a text, and then exactly the interesting line is missing."],
      c: ["key","Always the same basic fields, the unit in the name, numbers as numbers."], on: ["rec"], o: {"mem":{"l":"One line, one event","c":["\"Payment of 38 euros took 2.1 s\"","fields instead of a sentence","amount_cents=3800, duration_ms=2100"],"hl":[2]}},
      f: [["rec","mem","good","fields instead of a sentence"]], note: "{\"time\": \"2026-12-26T21:14:07.120Z\", \"level\": \"info\", \"event\": \"payment_accepted\", …}", m: ["\"Payment of 38 euros took 2.1 s\"","fields instead of a sentence","amount_cents=3800, duration_ms=2100"] },
    { tag: "THEORY", n: "The LogRecord", h: "How do facts travel through `logging`?", 
      p: ["`log.info(\"saved\", extra={\"booking_id\": 4711})` creates a **LogRecord**. It is an ordinary object with some twenty attributes: `name`, `levelno`, `msg`, `args`, `created`, `exc_info` and so on. Everything in `extra` becomes a further attribute of the same object, so `record.booking_id` is 4711. The record then goes to the handlers of this logger and of all its parents. Each handler has a formatter, and only the formatter turns the record into text. Without a change it ignores your extra fields silently.",
          "This shared room has a trap. A key in `extra` must not be the name of an attribute that already exists: `extra={\"name\": \"Mara\"}` raises `KeyError: \"Attempt to overwrite 'name' in LogRecord\"`, and `message`, `module`, `args` and `filename` fail the same way. That is nasty, because the error often sits in a rarely used branch. Many teams therefore put all facts into one key, `extra={\"data\": {…}}`, or use a small wrapper function that does it for them."],
      c: ["key","`extra` puts attributes on the LogRecord. Only the formatter decides what is written."], on: ["rec"], o: {"mem":{"l":"The LogRecord","c":["extra={\"booking_id\": 4711}","record.booking_id","invisible until a formatter writes it"],"hl":[2]}},
      f: [["rec","mem","good","record.booking_id"]], note: "log.info(\"saved\", extra={\"name\": \"Mara\"})   # KeyError", m: ["extra={\"booking_id\": 4711}","record.booking_id","invisible until a formatter writes it"] },
    { tag: "SOLUTION", n: "The formatter", h: "How does the record become JSON?", 
      p: ["You need one class. `format(record)` builds a dict from the basic attributes, adds everything that is not a standard attribute, and returns `json.dumps(line)`. You find the standard names by asking an empty record: `vars(logging.makeLogRecord({}))`. Pass `default=str`, so that a `datetime` or a `UUID` does not make the log call fail. If a formatter raises, `logging` prints a traceback to stderr and goes on; the program survives, but the line is lost.",
          "You configure it once, at the start of the program and never in a library: one handler to stdout, on the root logger, with this formatter. Then the lines of SQLAlchemy, Uvicorn and your own modules all look alike. The package **python-json-logger** contains such a formatter ready made, with renaming of fields and fixed additions like the name of the service. Its import path is `pythonjsonlogger.json` since version 3.1. For development keep a second, coloured format for people, chosen by a setting."],
      c: ["key","One formatter on the root logger, and all libraries write JSON too. `default=str` saves the line."], on: ["rec"], o: {"mem":{"l":"The formatter","c":["record with a UUID in extra","json.dumps(line, default=str)","the UUID as text, no lost line"],"hl":[2]}},
      f: [["rec","mem","good","json.dumps(line, default=str)"]], note: "extra = {k: v for k, v in vars(record).items() if k not in STANDARD}", m: ["record with a UUID in extra","json.dumps(line, default=str)","the UUID as text, no lost line"] },
    { tag: "PROBLEM", n: "The f-string habit", h: "What is wrong with `log.info(f\"…\")`?", 
      p: ["`log.info(f\"booking {id} saved in {ms} ms\")` looks modern, but every line becomes a different text. You can no longer count how often this event happened, because no two messages are equal. Error trackers that group by message make 5,000 groups out of one problem. The text is also built when the level is switched off: with `log.debug(f\"{huge_object}\")` you pay for the formatting on each call, and nobody ever sees it.",
          "The classical form `log.info(\"booking %s saved\", id)` is better: the template stays the same in `record.msg`, the values wait in `record.args`, and the text is made only if a handler wants it. The structured form goes one step further, with a constant name and all values as fields: `log.info(\"booking_saved\", extra={\"booking_id\": id, \"duration_ms\": ms})`. Ruff finds the f-strings with the rule `G004`. Keep the event name like a function name: never rename it lightly, since alerts depend on it."],
      c: ["warn","An event name is constant. What changes belongs into fields."], bad: ["rec"], o: {"mem":{"l":"The f-string habit","c":["f\"booking {id} saved\"","5,000 bookings","5,000 different messages, no count possible"],"hl":[2]}},
      f: [["rec","mem","bad","5,000 bookings"]], note: "log.info(\"booking_saved\", extra={\"booking_id\": id, \"duration_ms\": ms})", m: ["f\"booking {id} saved\"","5,000 bookings","5,000 different messages, no count possible"] },
    { tag: "CONCEPT", n: "The correlation id", h: "How do you find all lines of one request?", 
      p: ["The first thing a request gets is an **id**. The middleware reads it from a header, for example `X-Request-ID` or the trace id in `traceparent`, or generates one with `uuid4`. From then on each line written during this request should carry it, also those from libraries that have never heard of your request. Passing `request_id` through forty function signatures is not the answer. A global variable is not one either, since many requests run at the same time.",
          "`contextvars.ContextVar` is made for this. The middleware calls `request_id.set(\"r-91\")`, and every line of code that runs in this request, however deep, reads the same value with `request_id.get()`. Another request that runs alternately in the same event loop sees its own. A **logging.Filter** on the handler, or the record factory, puts the value on each record. Send the id on in outgoing calls and give it back in the response header, so that the customer can tell you the number."],
      c: ["key","Set the id once in the middleware, read it in the filter. No function in between knows about it."], on: ["ctx"], o: {"mem":{"l":"The correlation id","c":["two requests alternate in one event loop","request_id.get()","each one sees its own id"],"hl":[2]}},
      f: [["ctx","mem","good","request_id.get()"]], note: "request_id = ContextVar(\"request_id\", default=None)", m: ["two requests alternate in one event loop","request_id.get()","each one sees its own id"] },
    { tag: "THEORY", n: "Where context flows", h: "When does the id get lost?", 
      p: ["Each `asyncio` task gets a **copy** of the context at the moment when it is created. So a task inherits the id of the request that started it, and what it sets itself does not flow back. `asyncio.to_thread` copies the context as well. A plain `ThreadPoolExecutor.submit` does not: the worker thread has a context of its own, and the id is `None`, until you write `pool.submit(copy_context().run, job)`. On the free-threaded build of 3.14 a new `Thread` inherits the context by default, on the usual build it starts empty.",
          "Two more borders have to be crossed by hand. A message queue: put the id into the headers of the message, and let the worker set it before it begins the job. And a second service: put it into the HTTP headers. At the end of a request reset the variable with the token that `set` returned. Under WSGI a thread serves many requests one after another, and without the reset, lines between two requests carry the id of the previous customer. That is worse than no id."],
      c: ["key","Tasks and `to_thread` copy the context. Executors, queues and foreign services do not: carry it over yourself."], on: ["ctx"], o: {"mem":{"l":"Where context flows","c":["pool.submit(job)","a worker thread with its own context","request_id is None"],"hl":[2]}},
      f: [["ctx","mem","good","a worker thread with its own context"]], note: "token = request_id.set(\"r-91\"); try: … finally: request_id.reset(token)", m: ["pool.submit(job)","a worker thread with its own context","request_id is None"] },
    { tag: "CONCEPT", n: "structlog", h: "What does the popular library do differently?", 
      p: ["With `logging` the facts are a guest in `extra`. In **structlog** they are the main thing: `log.info(\"booking_saved\", booking_id=4711, duration_ms=38)`. A logger can be bound: `log = log.bind(booking_id=4711)` returns a *new* logger that adds this field to every line. The original does not change, so nothing leaks into other requests. `structlog.contextvars.bind_contextvars(request_id=…)` does the same for the whole context, and `clear_contextvars()` empties it at the start of a request.",
          "Behind it stands a **chain of processors**, plain functions `(logger, method, event_dict) -> event_dict`. One adds the time, one the level, one merges the context, one removes secrets, and the last one renders: `JSONRenderer` in production, `ConsoleRenderer` with colours on your laptop. A processor that raises `DropEvent` discards the line. This is the whole secret, and you will build it in thirty lines. With `ProcessorFormatter` the lines of ordinary `logging` go through the same chain."],
      c: ["key","An event is a dict that passes through a list of functions. The last one makes text of it."], on: ["rec"], o: {"mem":{"l":"structlog","c":["log.bind(booking_id=4711).info(\"saved\")","processors one after another","one line of JSON"],"hl":[2]}},
      f: [["rec","mem","good","processors one after another"]], note: "processors=[merge_contextvars, add_log_level, TimeStamper(fmt=\"iso\"), redact, JSONRenderer()]", m: ["log.bind(booking_id=4711).info(\"saved\")","processors one after another","one line of JSON"] },
    { tag: "PROBLEM", n: "Secrets", h: "What must never stand in a log?", 
      p: ["Logs are copied more often than any database: to the collector, the store, the backup, the laptop of a colleague, the ticket for the support of a supplier. Whatever stands there can be regarded as published. So no passwords, tokens, cookies, card numbers or `Authorization` headers, and no whole request body, because one day somebody types a password into the wrong field. Personal data falls under the GDPR: an e-mail address in the log has to be found and deleted as well.",
          "The best protection is to log selected fields and never whole objects. As a second line a processor replaces the values of suspicious keys, `password`, `token`, `authorization`, `iban`, also in nested dicts. The third is the type: Pydantic’s `SecretStr` prints `**********`, and a dataclass field with `repr=False` does not appear. Beware of addresses with `?token=…` and of tracebacks that show local variables. And if a token has got into the log, deleting the line is not enough: replace the token."],
      c: ["warn","Regard each log line as published. Log chosen fields, filter keys, and replace a secret that has slipped through."], bad: ["store"], o: {"mem":{"l":"Secrets","c":["log.info(\"login\", body=request.json())","the body contains the password","readable for all with access to the logs"],"hl":[2]}},
      f: [["store","mem","bad","the body contains the password"]], note: "SECRET = {\"password\", \"token\", \"authorization\", \"cookie\", \"card\", \"iban\"}", m: ["log.info(\"login\", body=request.json())","the body contains the password","readable for all with access to the logs"] },
    { tag: "CONCEPT", n: "Levels and volume", h: "What do you log at all?", 
      p: ["Levels are for the reader. **ERROR**: something failed for a customer, and a person should look at it. **WARNING**: strange, but handled, for example a second attempt. **INFO**: business events and one line per request. **DEBUG**: details for the developer, off in production, but switchable while running. If a customer enters a wrong date, this is not an error of your program. A service with a hundred errors per hour that nobody reads has in truth no error log at all.",
          "A strong pattern is the **canonical log line**: exactly one line at the end of each request that contains everything: route, status, duration, customer, number of database queries, cache hits, version of the program. During the request you only collect the fields. With this one line you answer most questions, because everything stands together and you need not join. Stripe has described it. Write health checks not at all, and write either at the place where an error is handled or not, but not at each floor."],
      c: ["key","One rich line at the end of each request beats ten poor ones on the way."], on: ["app"], o: {"mem":{"l":"Levels and volume","c":["10 lines per request, 300 requests/s","1 canonical line instead","26 million lines a day instead of 260"],"hl":[2]}},
      f: [["app","mem","good","1 canonical line instead"]], note: "{\"event\": \"request\", \"route\": \"/bookings\", \"status\": 201, \"ms\": 84, \"db_queries\": 3, …}", m: ["10 lines per request, 300 requests/s","1 canonical line instead","26 million lines a day instead of 260"] },
    { tag: "CONCEPT", n: "Exceptions", h: "How does a traceback fit into one line?", 
      p: ["`log.exception(\"ticket_save_failed\")` within an `except` block writes at level ERROR and adds the traceback of the current exception. In plain text these are thirty lines, and a collector that works line by line makes thirty events of them, of which only the first has a level and a time. In JSON the traceback is **one** field, a text with `\\n` inside. `Formatter.formatException(record.exc_info)` returns it. In addition write `error_type` as a field of its own, because you will want to count by it.",
          "Log an exception **once**, where it is handled. Whoever catches, logs and raises again in each layer produces the same traceback four times, and it looks like four errors. In between, better add facts to the exception itself: `raise SaveFailed(booking_id) from error`, or `error.add_note(\"booking 4711\")` since Python 3.11, and the note appears in the traceback. For tasks that nobody awaits and for threads there are the hooks `loop.set_exception_handler` and `threading.excepthook`, so that these lines are JSON too."],
      c: ["key","The traceback is a field, the type another. Log once, where the error is handled."], on: ["rec"], o: {"mem":{"l":"Exceptions","c":["a traceback of 30 lines","exception = one JSON text","one event with level, time and id"],"hl":[2]}},
      f: [["rec","mem","good","exception = one JSON text"]], note: "line[\"error_type\"] = record.exc_info[0].__name__", m: ["a traceback of 30 lines","exception = one JSON text","one event with level, time and id"] },
    { tag: "TRADE-OFF", n: "The price", h: "What does logging cost?", 
      p: ["A log call that is switched off costs well under a microsecond, a JSON line some ten microseconds. That is little, but it adds up at a hundred lines per request. More dangerous is the **output**: `StreamHandler.emit` holds a lock and waits until the text is written. If the pipe behind stdout is full, because the collector hangs, then your event loop hangs too. A `QueueHandler` puts the record into a queue, and a `QueueListener` writes in a thread of its own; since 3.12 `dictConfig` can build both.",
          "In containers write to **stdout** and to nothing else. The platform collects, and files, rotation and sending over the network are not the task of your program. The larger price is the store: most providers charge per gigabyte. So keep all errors and slow requests, and of the successful ones perhaps every tenth, decided by the request id, so that a request is there completely or not at all. What you only want to *count*, such as requests per second, is a metric and not a log line."],
      c: ["key","stdout, a queue in front of slow outputs, and sampling per request. For counting there are metrics."], on: ["store"], o: {"mem":{"l":"The price","c":["the collector hangs, the pipe is full","StreamHandler waits in write()","the whole event loop stands still"],"hl":[2]}},
      f: [["store","mem","good","StreamHandler waits in write()"]], note: "QueueHandler → queue → QueueListener (thread) → stdout", m: ["the collector hangs, the pipe is full","StreamHandler waits in write()","the whole event loop stands still"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["One JSON object per line on stdout. A constant event name, facts as fields with the unit in the name, times in UTC. The request id is set once in the middleware in a context variable, a filter puts it on every record, and at the borders, executor, queue and foreign service, you carry it over yourself. Secrets are filtered, better still never handed over. An exception is one field and is logged once. One rich line per request says more than ten small ones.",
          "At 22:14 the customer calls again, about another ticket. This time you ask for `booking_id = 4711`. Six lines with the same request id appear: the payment was accepted, saving the ticket failed twice with `OperationalError`, the third attempt worked, and the mail service answered 503. The ticket exists, only the mail is missing, and you send it again. How many others were affected in this hour? You could count log lines, but there is a cheaper tool for that: the metrics of the next lesson."],
      c: ["key","Constant event, typed fields, one id per request, no secrets, one line per event."], on: ["store"], o: {"mem":{"l":"The rules","c":["“I paid, but I have no ticket”","booking_id = 4711","mail service 503, ticket sent again"],"hl":[2]}},
      f: [["store","mem","good","booking_id = 4711"]], note: "event · time · level · request_id · facts", m: ["“I paid, but I have no ticket”","booking_id = 4711","mail service 503, ticket sent again"] },
  ],
  code: { title: 'PYTHON', name: "json_logging.py", src: `import asyncio, contextvars, json, logging, sys

request_id = contextvars.ContextVar("request_id", default=None)
STANDARD = set(vars(logging.makeLogRecord({}))) | {"message", "asctime", "request_id"}
SECRET = {"password", "token", "authorization", "card"}

def clean(value):
    """Replaces the values of suspicious keys, also in nested dicts."""
    if isinstance(value, dict): return {k: "***" if k.lower() in SECRET else clean(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)): return [clean(v) for v in value]
    return value

class AddRequestId(logging.Filter):
    def filter(self, record):
        record.request_id = request_id.get()
        return True                                               # keep the record

class JsonFormatter(logging.Formatter):
    def format(self, record):
        line = {"level": record.levelname.lower(), "logger": record.name, "event": record.getMessage()}
        if record.request_id: line["request_id"] = record.request_id
        line |= clean({k: v for k, v in vars(record).items() if k not in STANDARD})
        if record.exc_info:
            line["error_type"] = record.exc_info[0].__name__
            line["exception"] = self.formatException(record.exc_info).splitlines()[-1]        # shortened for the lesson
        return json.dumps(line, default=str, ensure_ascii=False)   # a real one adds the time first

handler = logging.StreamHandler(sys.stdout)
handler.addFilter(AddRequestId()); handler.setFormatter(JsonFormatter())
log = logging.getLogger("ferry"); log.handlers, log.propagate = [handler], False
log.setLevel(logging.INFO)

async def book(rid, booking_id, broken=False):
    token = request_id.set(rid)                                   # what the middleware does
    try:
        log.info("payment_accepted", extra={"booking_id": booking_id, "amount_cents": 3800, "card": "4111 1111"})
        await asyncio.sleep(0)                                    # the other request gets its turn
        await save(booking_id, broken)
    finally: request_id.reset(token)

async def save(booking_id, broken):                               # knows nothing of a request id
    try:
        if broken: raise ConnectionError("database went away")
        log.info("ticket_saved", extra={"booking_id": booking_id})
    except ConnectionError: log.exception("ticket_save_failed", extra={"booking_id": booking_id})

async def main():
    await asyncio.gather(book("r-91", 4711, broken=True), book("r-92", 4712))
    log.debug("never_written"); log.info("shutdown")

await main()`, out: `{"level": "info", "logger": "ferry", "event": "payment_accepted", "request_id": "r-91", "booking_id": 4711, "amount_cents": 3800, "card": "***"}
{"level": "info", "logger": "ferry", "event": "payment_accepted", "request_id": "r-92", "booking_id": 4712, "amount_cents": 3800, "card": "***"}
{"level": "error", "logger": "ferry", "event": "ticket_save_failed", "request_id": "r-91", "booking_id": 4711, "error_type": "ConnectionError", "exception": "ConnectionError: database went away"}
{"level": "info", "logger": "ferry", "event": "ticket_saved", "request_id": "r-92", "booking_id": 4712}
{"level": "info", "logger": "ferry", "event": "shutdown"}
` },
  codes: [{ title: 'PYTHON', name: "mini_structlog.py", src: `import json

class DropEvent(Exception): pass

class Logger:
    """What structlog does at heart: a dict goes through a list of functions."""
    def __init__(self, processors, context=None): self.processors, self.context = processors, context or {}
    def bind(self, **new): return Logger(self.processors, self.context | new)          # a NEW logger
    def _log(self, level, event, **fields):
        line = {"event": event, **self.context, **fields}
        try:
            for step in self.processors: line = step(level, line)
        except DropEvent: return
        print(line)
    def debug(self, event, **f): self._log("debug", event, **f)
    def info(self, event, **f): self._log("info", event, **f)
    def error(self, event, **f): self._log("error", event, **f)

def add_level(level, line): return {"level": level, **line}
def no_debug(level, line):
    if level == "debug": raise DropEvent
    return line
def redact(level, line): return {k: "***" if k in {"password", "token"} else v for k, v in line.items()}
def no_health_checks(level, line):
    if line.get("route") == "/health": raise DropEvent
    return line
def as_json(level, line): return json.dumps(line)
def for_people(level, line):
    line = dict(line); head = f"[{line.pop('level'):5}] {line.pop('event'):16}"
    return head + " ".join(f"{k}={v}" for k, v in line.items())

common = [no_debug, no_health_checks, add_level, redact]
for name, last in ("production", as_json), ("laptop", for_people):
    print("---", name)
    root = Logger(common + [last])
    log = root.bind(request_id="r-91").bind(booking_id=4711)
    log.info("ticket_saved", duration_ms=38)
    log.debug("details", rows=12)
    log.error("mail_failed", status=503, token="abc")
    root.info("request", route="/health")
    root.info("shutdown")                                          # knows nothing of booking 4711`, out: `--- production
{"level": "info", "event": "ticket_saved", "request_id": "r-91", "booking_id": 4711, "duration_ms": 38}
{"level": "error", "event": "mail_failed", "request_id": "r-91", "booking_id": 4711, "status": 503, "token": "***"}
{"level": "info", "event": "shutdown"}
--- laptop
[info ] ticket_saved    request_id=r-91 booking_id=4711 duration_ms=38
[error] mail_failed     request_id=r-91 booking_id=4711 status=503 token=***
[info ] shutdown        
` }, { title: 'PYTHON', name: "one_line_per_request.py", src: `import json, time

class Request:
    """Collects facts on the way and writes exactly one line at the end."""
    def __init__(self, route, clock=time.perf_counter, write=print, keep_every=1):
        self.facts, self.clock, self.write, self.keep_every = {"event": "request", "route": route}, clock, write, keep_every
    def add(self, **facts): self.facts |= facts
    def count(self, name, n=1): self.facts[name] = self.facts.get(name, 0) + n
    def __enter__(self): self.start = self.clock(); return self
    def __exit__(self, kind, error, tb):
        ms = round((self.clock() - self.start) * 1000)
        self.add(status=500 if error else self.facts.get("status", 200), ms=ms)
        if error: self.add(error_type=kind.__name__)
        important = self.facts["status"] >= 500 or ms > 1000
        if important or self.facts.get("number", 0) % self.keep_every == 0: self.write(json.dumps(self.facts))
        return True                                                # the framework would answer 500

now = 0.0
def clock(): return now

for number in range(1, 9):
    with Request("/bookings", clock, keep_every=4) as request:
        request.add(number=number, version="2026.12.3")
        for _ in range(3): request.count("db_queries")
        now += 2.5 if number == 3 else 0.08                        # the third one is slow
        if number == 6: raise ConnectionError("mail service")
        request.add(status=201)
print("8 requests, 4 lines: slow, broken, and every fourth")`, out: `{"event": "request", "route": "/bookings", "number": 3, "version": "2026.12.3", "db_queries": 3, "status": 201, "ms": 2500}
{"event": "request", "route": "/bookings", "number": 4, "version": "2026.12.3", "db_queries": 3, "status": 201, "ms": 80}
{"event": "request", "route": "/bookings", "number": 6, "version": "2026.12.3", "db_queries": 3, "status": 500, "ms": 80, "error_type": "ConnectionError"}
{"event": "request", "route": "/bookings", "number": 8, "version": "2026.12.3", "db_queries": 3, "status": 201, "ms": 80}
8 requests, 4 lines: slow, broken, and every fourth
` }, { title: 'PYTHON', name: "with_a_package.py", lib: "python-json-logger 3.2", src: `import logging, sys
from pythonjsonlogger.json import JsonFormatter                   # before 3.1: pythonjsonlogger.jsonlogger

handler = logging.StreamHandler(sys.stdout)
handler.setFormatter(JsonFormatter("{levelname}{name}{message}", style="{",
    rename_fields={"levelname": "level", "message": "event", "name": "logger"},
    static_fields={"service": "ferry", "version": "2026.12.3"}))
log = logging.getLogger("ferry.pkg"); log.handlers, log.propagate = [handler], False
log.setLevel(logging.INFO)

log.info("ticket_saved", extra={"booking_id": 4711, "duration_ms": 38})
log.warning({"event": "retry", "attempt": 2})                     # a dict as the message works too
try: log.info("customer", extra={"name": "Mara"})
except KeyError as error: print("KeyError:", error)               # the trap of the standard library stays`, out: `{"level": "INFO", "logger": "ferry.pkg", "event": "ticket_saved", "service": "ferry", "version": "2026.12.3", "booking_id": 4711, "duration_ms": 38}
{"level": "WARNING", "logger": "ferry.pkg", "event": "retry", "service": "ferry", "version": "2026.12.3", "attempt": 2}
KeyError: "Attempt to overwrite 'name' in LogRecord"
` }, { title: 'PYTHON', name: "structlog_config.py", norun: true, src: `import logging, sys, uuid
import structlog
from structlog.contextvars import bind_contextvars, clear_contextvars, merge_contextvars

def redact(logger, method, event):
    for key in event.keys() & {"password", "token", "authorization"}: event[key] = "***"
    return event

shared = [merge_contextvars, structlog.stdlib.add_log_level, structlog.stdlib.add_logger_name,
          structlog.processors.TimeStamper(fmt="iso", utc=True), redact]
last = structlog.dev.ConsoleRenderer() if sys.stderr.isatty() else structlog.processors.JSONRenderer()

structlog.configure(processors=shared + [structlog.stdlib.ProcessorFormatter.wrap_for_formatter],
                    logger_factory=structlog.stdlib.LoggerFactory(), cache_logger_on_first_use=True)
handler = logging.StreamHandler(sys.stdout)
handler.setFormatter(structlog.stdlib.ProcessorFormatter(
    foreign_pre_chain=shared,                                     # lines of Uvicorn, SQLAlchemy … get the same fields
    processors=[structlog.stdlib.ProcessorFormatter.remove_processors_meta, structlog.processors.format_exc_info, last]))
logging.basicConfig(handlers=[handler], level=logging.INFO, force=True)
log = structlog.get_logger("ferry")

@app.middleware("http")                                           # FastAPI
async def with_request_id(request, call_next):
    clear_contextvars()
    rid = request.headers.get("x-request-id") or uuid.uuid4().hex
    bind_contextvars(request_id=rid, route=request.url.path)
    response = await call_next(request)
    response.headers["x-request-id"] = rid
    return response

log.info("ticket_saved", booking_id=4711, duration_ms=38)` }],
  quiz: [["Which call gives you lines that can be counted?",["log.info(f\"booking {id} saved\")","log.info(\"booking_saved\", extra={\"booking_id\": id})","print(\"saved\", id)"],1,"The event stays constant, the value is a field."],["A job runs in a ThreadPoolExecutor and its lines have no request id. Why?",["submit does not copy the context","Threads cannot log","The formatter is wrong"],0,"Hand over copy_context().run, or use asyncio.to_thread, which copies it."],["A token has got into the log. What is the first thing to do?",["Delete the line","Lower the level","Replace the token"],2,"Logs are copied many times. The token counts as known to others."]],
  cheat: ["One JSON object per line on stdout: `time` (UTC), `level`, `logger`, `event`, then typed facts.","Event name constant, values as fields, the unit in the name: `duration_ms`.","`extra={…}` puts attributes on the LogRecord. Names like `name`, `args`, `message` raise KeyError.","JSON formatter on the root logger: `json.dumps(line, default=str)`; the traceback is one field.","Request id: `ContextVar`, set in the middleware, added by a Filter, `reset(token)` at the end.","Tasks and `to_thread` copy the context; executors and queues do not: `copy_context().run`.","structlog: `bind()` returns a new logger, processors pass on a dict, the last one renders.","Never log passwords, tokens, bodies. `QueueHandler` for slow outputs, sampling per request."],
}),
/* == end structured-logging == */
};
