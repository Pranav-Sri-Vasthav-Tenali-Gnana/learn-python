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
/* == metrics-python == */
'metrics-python': lesson({
  min: 36,
  learn: ["Tell counter, gauge and histogram apart and choose the right one","Read what `/metrics` returns and how Prometheus works with it","Estimate a percentile from buckets, and know when it is wrong","Avoid labels that blow up the number of time series","Measure a web service by rate, errors and duration","Collect metrics from several worker processes"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","The service","server","counts in memory"],["met","The metric","chart","name, labels, number"],["prom","Prometheus","clock","asks every 15 s"],["who","The question","eye","how many, how slow"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "How many?", h: "How large is the problem?", 
      p: ["The mail service of the ferry company answered 503 last night, and one customer got no ticket. You found the case in the logs. Now your boss asks: how many customers were affected? Since when? Is it over? Is it worse than last week? You could count log lines, but the store has to read millions of them for every question, and of the successful requests you keep only every tenth.",
          "For such questions there are **metrics**: numbers that the service keeps in memory and that a second program collects at fixed intervals. “Mails sent: 48,120. Failed: 391.” Fifteen seconds later the numbers are a little higher, and the difference says what happened in between. Such a pair costs a few bytes, no matter whether ten or ten million mails were sent. So you may keep them for a year, draw curves and set alarms. What a metric cannot tell you is *which* customer it was. For that you still have the logs."],
      c: ["key","Logs tell you which one. Metrics tell you how many, how fast and since when, at a constant price."], on: ["who"], o: {"mem":{"l":"How many?","c":["“How many got no mail last night?”","failed now minus failed at 22:00","391"],"hl":[2]}},
      f: [["who","mem","good","failed now minus failed at 22:00"]], note: "mails_total{result=\"failed\"} 391", m: ["“How many got no mail last night?”","failed now minus failed at 22:00","391"] },
    { tag: "CONCEPT", n: "Name and labels", h: "What is a metric made of?", 
      p: ["A metric has a **name**, any number of **labels**, and a number: `bookings_total{route=\"kiel-oslo\", status=\"ok\"} 4711`. Each combination of label values is a **time series** of its own, which Prometheus stores separately. With the labels you can cut the number later: all bookings of a route, the share of failures, the sum of everything. So one metric with a label is better than ten metrics `bookings_kiel_oslo_total`, `bookings_kiel_goeteborg_total` and so on.",
          "The name follows rules that all tools expect. Begin with what is counted, use base units, seconds and bytes, not milliseconds, and write the unit at the end: `request_duration_seconds`. Counters end in `_total`; the Python client adds this by itself. Create each metric **once**, at the top of a module, not within a function: a second `Counter(\"bookings\", …)` with the same name raises `ValueError: Duplicated timeseries in CollectorRegistry`. This happens often in tests that load the application twice."],
      c: ["key","Name + labels = one series. Base units, unit in the name, one global object per metric."], on: ["met"], o: {"mem":{"l":"Name and labels","c":["5 routes × 3 results","one metric with two labels","15 series, and any sum of them"],"hl":[2]}},
      f: [["met","mem","good","one metric with two labels"]], note: "BOOKINGS = Counter(\"bookings\", \"Bookings by route\", [\"route\", \"status\"])", m: ["5 routes × 3 results","one metric with two labels","15 series, and any sum of them"] },
    { tag: "THEORY", n: "The scrape", h: "How do the numbers get out of the program?", 
      p: ["The usual way is turned around: the service sends nothing. It answers `GET /metrics` with a plain text of all its current numbers, one line per series. **Prometheus** fetches this page from every instance, mostly every 15 or 30 seconds, and writes each number with the time into its database. This is called *pull* or scraping. An `inc()` in your code is only an addition in memory under a lock, about a microsecond, and no network is involved.",
          "The method has pleasant consequences. If Prometheus is down for a while, your service notices nothing. If a service does not answer, Prometheus knows it at once, and the series `up` becomes 0. You can look at the page yourself with a browser. And its limit: whatever happens between two scrapes is seen only as a sum. A peak of two seconds is invisible in a gauge that is read every 15 seconds. Do not put `/metrics` on the public internet, since it tells a lot about your business."],
      c: ["key","The service only adds up in memory. Prometheus comes and reads the current state."], on: ["prom"], o: {"mem":{"l":"The scrape","c":["GET /metrics every 15 s","text, one line per series","(time, number) into the database"],"hl":[2]}},
      f: [["prom","mem","good","text, one line per series"]], note: "# TYPE bookings_total counter", m: ["GET /metrics every 15 s","text, one line per series","(time, number) into the database"] },
    { tag: "CONCEPT", n: "Counter", h: "What use is a number that only rises?", 
      p: ["A **counter** can only go up: requests, errors, bytes sent. `inc(-1)` raises a `ValueError`. Its value itself says little, because 48,120 since when? Interesting is how fast it rises. `rate(mails_total[5m])` takes the readings of the last five minutes and gives the rise per second. When a process restarts, its counter begins at 0 again. `rate` recognises that: if a number is smaller than the one before, there was a reset, and the new value counts in full.",
          "This is why you count and do not send “requests per second”. A rate calculated in the program loses everything that lies between two readings; from a counter you can calculate the rate for any window later. One more rule follows: first `rate`, then `sum`. Whoever adds up the counters of ten instances first and then takes the rate sees a huge jump at each restart. And errors are counted as a share: failed divided by all, because 50 errors a minute are many at 100 requests and few at 100,000."],
      c: ["key","Count events, let Prometheus calculate the speed. `sum(rate(…))`, never `rate(sum(…))`."], on: ["met"], o: {"mem":{"l":"Counter","c":["readings 100, 160, 20, 50","60 + 20 + 30","a rise of 110, in spite of the restart"],"hl":[2]}},
      f: [["met","mem","good","60 + 20 + 30"]], note: "sum(rate(mails_total{result=\"failed\"}[5m])) / sum(rate(mails_total[5m]))", m: ["readings 100, 160, 20, 50","60 + 20 + 30","a rise of 110, in spite of the restart"] },
    { tag: "CONCEPT", n: "Gauge", h: "What about things that rise and fall?", 
      p: ["A **gauge** shows a state: the length of the queue, connections in the pool, requests that are running, free memory. It knows `set`, `inc` and `dec`. For running requests there is a context manager that also counts down after an exception: `with IN_PROGRESS.track_inprogress():`. With `gauge.set_function(queue.qsize)` the client asks only at the moment of the scrape, which is cheaper than updating at each change.",
          "A useful trick is a gauge with a **time stamp**: `LAST_SUCCESS.set_to_current_time()` at the end of the nightly job. The query `time() - last_success_timestamp_seconds` gives the age, and an alarm at more than 26 hours finds everything: the job failed, hung, or was never started. If you exported the age yourself, it would stand still exactly when the program stands still. Never use a gauge for something you could count: “errors in the last minute” as a gauge loses what happened between two readings."],
      c: ["key","Gauge = a state at this moment. Export the time of the last success, not its age."], on: ["met"], o: {"mem":{"l":"Gauge","c":["job hangs since yesterday","time() - last_success_timestamp_seconds","93,600 s: alarm"],"hl":[2]}},
      f: [["met","mem","good","time() - last_success_timestamp_seconds"]], note: "with IN_PROGRESS.track_inprogress(): …", m: ["job hangs since yesterday","time() - last_success_timestamp_seconds","93,600 s: alarm"] },
    { tag: "THEORY", n: "Histogram", h: "How does one measure durations?", 
      p: ["A thousand requests have a thousand durations, and nobody wants to store them all. A **histogram** has fixed limits, the *buckets*, for example 0.1, 0.5, 1 and 5 seconds. `observe(0.3)` adds one to the counter of the right bucket, adds 0.3 to the sum and one to the number. In the output the buckets are **cumulative**: `le=\"0.5\"` contains everything up to 0.5 s, so also what was faster than 0.1. The last one, `le=\"+Inf\"`, is equal to the number of all.",
          "From these few numbers `histogram_quantile(0.95, …)` *estimates* below which duration 95 % of the requests lie. It looks for the bucket in which the 95th of a hundred lies and assumes that the values are spread evenly within it. So the result can never be more exact than the width of the bucket: between 1 and 5 seconds it may say 3.4 although all were at 1.1. The advantage outweighs it: buckets of different instances may be added up, and then you get the percentile of all."],
      c: ["key","A histogram is a handful of counters with limits. Percentiles from it are estimates within one bucket."], on: ["met"], o: {"mem":{"l":"Histogram","c":["100 requests: 60 up to 0.1, 90 up to 0.5, 100 up to 1 s","the 95th lies in 0.5 … 1","p95 ≈ 0.75 s"],"hl":[2]}},
      f: [["met","mem","good","the 95th lies in 0.5 … 1"]], note: "histogram_quantile(0.95, sum by (le) (rate(request_duration_seconds_bucket[5m])))", m: ["100 requests: 60 up to 0.1, 90 up to 0.5, 100 up to 1 s","the 95th lies in 0.5 … 1","p95 ≈ 0.75 s"] },
    { tag: "PROBLEM", n: "Averages lie", h: "Why does nobody look at the mean?", 
      p: ["Your dashboard says: 120 ms on average. All is well, and still customers complain. 98 of 100 requests take 20 ms, two take 5 seconds. The mean is 120 ms, a duration that not a single request had. The **median** (p50) shows the usual case, 20 ms, and p99 shows the pain, 5 seconds. A page of the booking makes ten calls to your service, so almost every fifth customer meets at least one of the slow ones: 1 − 0.98¹⁰ ≈ 18 %.",
          "The second mistake is worse, since it looks so harmless: averaging percentiles. Instance A has a p99 of 0.1 s for 9,900 requests, instance B of 9 s for 100. The mean of both, 4.55 s, describes nothing, for the true p99 of all lies near that of A. Percentiles cannot be added, averaged, or calculated from hourly values for the day. That is why the type *Summary*, which calculates its quantiles within the process, is hardly used. (The Python client gives only sum and number for it anyway.) Add the buckets, then estimate."],
      c: ["warn","Never average percentiles. Add up the buckets of all instances, then calculate the percentile once."], bad: ["who"], o: {"mem":{"l":"Averages lie","c":["98 × 20 ms and 2 × 5 s","mean","120 ms, which no request ever had"],"hl":[2]}},
      f: [["who","mem","bad","mean"]], note: "(98 * 0.020 + 2 * 5) / 100   # 0.1196", m: ["98 × 20 ms and 2 × 5 s","mean","120 ms, which no request ever had"] },
    { tag: "CONCEPT", n: "Choosing buckets", h: "Which limits are the right ones?", 
      p: ["The default limits of the Python client go from 5 ms to 10 s, for web requests a good start. For a nightly job that runs for twenty minutes they are useless: everything lands in `+Inf`, and the estimate says 10 s, the highest limit there is. For file sizes too you need others. Choose them around the question that you ask. If you promised “99 % below 300 ms”, then 0.3 has to be **one of the limits**; then the share is no estimate but an exact number.",
          "Each bucket is a series of its own, and it is multiplied by all labels. Twelve buckets, thirty routes, five status classes and twenty instances: 12 × 30 × 5 × 20 = 36,000 series for a single metric. So choose about ten limits. If you change them later, old and new data no longer fit together. **Native histograms** remove this trade: the limits lie close together by themselves, and one series holds them all. The Prometheus server has them as a stable feature since version 3.8; the Python client does not offer them in its normal interface yet."],
      c: ["key","Put your promise in as a limit. About ten buckets, for each one costs a series per label combination."], on: ["met"], o: {"mem":{"l":"Choosing buckets","c":["promise: 99 % below 0.3 s","bucket le=\"0.3\" divided by the number","the exact share, no estimate"],"hl":[2]}},
      f: [["met","mem","good","bucket le=\"0.3\" divided by the number"]], note: "Histogram(\"request_duration_seconds\", \"…\", [\"route\"], buckets=(.05, .1, .2, .3, .5, 1, 2, 5))", m: ["promise: 99 % below 0.3 s","bucket le=\"0.3\" divided by the number","the exact share, no estimate"] },
    { tag: "PROBLEM", n: "Cardinality", h: "How do you bring down Prometheus?", 
      p: ["With a single line: `BOOKINGS.labels(customer_id=customer.id).inc()`. Each customer is a new time series. With a million customers there are a million series, each with an entry in the memory of Prometheus, a few kilobytes apiece, and after a few hours it is out of memory. Your own service grows as well, since the client keeps each combination for ever. This is called **high cardinality**, and it is the most frequent accident with metrics.",
          "The rule: a label may only have values that you could write down on a sheet of paper, such as the method, the route, the class of the status, the region. Never ids, e-mail addresses, times, free texts or messages of exceptions. The most hidden case is the **path**: `/bookings/4711` is a new value for each booking. Use the template of the route, `/bookings/{id}`, and for unknown addresses one common value, or else every scanner that tries out addresses creates series. If you need the id, it belongs into the log or the trace."],
      c: ["warn","Labels only with few, known values. Ids belong into logs and traces."], bad: ["prom"], o: {"mem":{"l":"Cardinality","c":["labels(path=\"/bookings/4711\")","1,000,000 bookings","a million series, out of memory"],"hl":[2]}},
      f: [["prom","mem","bad","1,000,000 bookings"]], note: "route = request.scope[\"route\"].path   # \"/bookings/{id}\"", m: ["labels(path=\"/bookings/4711\")","1,000,000 bookings","a million series, out of memory"] },
    { tag: "SOLUTION", n: "What to measure", h: "Which numbers does a service need?", 
      p: ["For everything that answers requests, three are enough, known as **RED**: *rate*, how many requests per second, *errors*, the share that failed, *duration*, as a histogram. A histogram with the labels route and status gives you all three at once, because it contains the number. Put it into one middleware, not into each function. For everything that can be used up, such as a connection pool, a queue or a CPU, use **USE**: *utilisation*, *saturation* (how many are waiting), *errors*.",
          "Then come a few numbers of the business: bookings, payments refused, mails sent. They find mistakes that no technical value shows. If all requests are answered with 200 in 20 ms, but no bookings have arrived for an hour, something is broken. The client brings metrics of the process with it, memory, CPU time, open files on Linux, and of the garbage collector. The version of the program belongs into an `Info` metric, so that each curve can show when a deployment happened. Do not measure everything: a metric that appears in no dashboard and no alarm may go."],
      c: ["key","RED for requests, USE for resources, and a few numbers of the business."], on: ["app"], o: {"mem":{"l":"What to measure","c":["all 200, all quick, but bookings_total stands still","rate(bookings_total[1h]) == 0","the payment button is broken"],"hl":[2]}},
      f: [["app","mem","good","rate(bookings_total[1h]) == 0"]], note: "with DURATION.labels(route, method).time(): …", m: ["all 200, all quick, but bookings_total stands still","rate(bookings_total[1h]) == 0","the payment button is broken"] },
    { tag: "PROBLEM", n: "Several workers", h: "Why does the number jump back and forth?", 
      p: ["Gunicorn starts four worker processes. Each has its own memory and its own counters. Prometheus asks `/metrics`, and the answer comes from any one of the four: 120, then 95, then 131. For `rate` a smaller number looks like a restart, and the result is nonsense. In development with one process you never see that. Threads and asyncio are harmless here, for they share the memory.",
          "The Python client has a **multiprocess mode**. If the environment variable `PROMETHEUS_MULTIPROC_DIR` names an empty directory, each process writes its numbers into files there, and `/metrics` adds up all files with a `MultiProcessCollector`. Counters and histograms are summed. For a gauge you choose `multiprocess_mode`: `livesum` for running requests, `max`, `min`, or `mostrecent`. The mode has limits: no `Info`, no exemplars, no process metrics. Empty the directory before each start, and tell it in the hook `child_exit` when a worker dies. On Kubernetes there is an easier way: one process per pod."],
      c: ["warn","One process, one memory. With several workers use the multiprocess mode, or one process per container."], bad: ["app"], o: {"mem":{"l":"Several workers","c":["scrapes: 120, 95, 131","each from another worker","rate sees two restarts that never happened"],"hl":[2]}},
      f: [["app","mem","bad","each from another worker"]], note: "PROMETHEUS_MULTIPROC_DIR=/tmp/metrics gunicorn -w 4 shop:app", m: ["scrapes: 120, 95, 131","each from another worker","rate sees two restarts that never happened"] },
    { tag: "TRADE-OFF", n: "Jobs and the way out", h: "When is pull not the right way?", 
      p: ["A nightly job that runs for 40 seconds is gone before Prometheus comes. For such cases there is the **Pushgateway**: at the end the job sends its numbers there with `push_to_gateway`, and Prometheus fetches them from the gateway. It keeps the last value until somebody deletes it, so it is only good for jobs that exist once, not for services with many instances, whose old numbers would stay for ever. A long-running worker such as Celery needs no gateway: it starts a small server with `start_http_server(9000)`.",
          "Or you write in another language. **OpenTelemetry** has metrics too, sends them by itself (push), and Prometheus 3 can receive them. That pays off if you have traces from there anyway. StatsD and Datadog count by UDP packets. The ideas are the same everywhere: counter, gauge, histogram, and few labels. What metrics can never do is explain a single case. An **exemplar** builds a bridge: it attaches the trace id of one real request to a bucket, and one click leads from the peak in the curve to this request."],
      c: ["key","Short jobs: Pushgateway. Workers: a small server of their own. Exemplars lead from the curve to a trace."], on: ["prom"], o: {"mem":{"l":"Jobs and the way out","c":["backup runs 40 s, scrape every 60 s","push_to_gateway at the end","the time of the last success is visible"],"hl":[2]}},
      f: [["prom","mem","good","push_to_gateway at the end"]], note: "push_to_gateway(\"pushgateway:9091\", job=\"backup\", registry=registry)", m: ["backup runs 40 s, scrape every 60 s","push_to_gateway at the end","the time of the last success is visible"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Count events with a counter and let `rate` calculate the speed. Use a gauge for states, and for jobs the time of the last success. Measure durations with a histogram whose limits contain your promise; add up buckets first, then estimate the percentile, and never average percentiles. Give labels only a few known values, and never an id. RED for each service, USE for each resource, a few numbers of the business. With several processes you need the multiprocess mode.",
          "Your boss gets the answer in a minute. The curve of `mails_total{result=\"failed\"}` rises at 21:58 and is flat again at 22:31; in between lie 391 mails, 6 % of all. Last week there was nothing of the kind. But the booking page was slow at the same time as well, p99 at 5 seconds, and nobody understands why: what has the mail service to do with booking? A metric does not know which part of a request took the time. This is shown by a trace, and that is the next lesson."],
      c: ["key","counter + rate, gauge, histogram. Few labels. Sum the buckets, then the percentile."], on: ["who"], o: {"mem":{"l":"The rules","c":["failed mails between 21:58 and 22:31","increase(mails_total{result=\"failed\"}[33m])","391, 6 % of all"],"hl":[2]}},
      f: [["who","mem","good","increase(mails_total{result=\"failed\"}[33m])"]], note: "RED: rate · errors · duration", m: ["failed mails between 21:58 and 22:31","increase(mails_total{result=\"failed\"}[33m])","391, 6 % of all"] },
  ],
  code: { title: 'PYTHON', name: "mini_prometheus.py", src: `from bisect import bisect_left
from collections import defaultdict

class Counter:
    def __init__(self, name): self.name, self.values = name, defaultdict(float)
    def inc(self, n=1, **labels):
        if n < 0: raise ValueError("counters only go up")
        self.values[tuple(sorted(labels.items()))] += n
    def text(self):
        yield f"# TYPE {self.name}_total counter"
        for labels, v in self.values.items(): yield f"{self.name}_total{show(labels)} {v:g}"

class Histogram:
    def __init__(self, name, limits):
        self.name, self.limits = name, [*limits, float("inf")]
        self.counts, self.sum = [0] * len(self.limits), 0.0
    def observe(self, value):
        self.counts[bisect_left(self.limits, value)] += 1            # le: a value equal to the limit still belongs to it
        self.sum += value
    def cumulative(self):
        total = 0
        for limit, n in zip(self.limits, self.counts): total += n; yield limit, total
    def text(self):
        yield f"# TYPE {self.name} histogram"
        for limit, n in self.cumulative():
            yield f'{self.name}_bucket{{le="{"+Inf" if limit == float("inf") else limit}"}} {n}'
        yield f"{self.name}_sum {self.sum:g}"
        yield f"{self.name}_count {sum(self.counts)}"

def show(labels): return "{" + ",".join(f'{k}="{v}"' for k, v in labels) + "}" if labels else ""

def quantile(q, buckets):
    """What histogram_quantile does: find the bucket, then a straight line within it."""
    buckets = list(buckets); rank = q * buckets[-1][1]
    low = before = 0
    for limit, n in buckets:
        if n >= rank:
            return low if limit == float("inf") else low + (limit - low) * (rank - before) / (n - before)
        low, before = limit, n

mails = Counter("mails")
mails.inc(48_120, result="ok"); mails.inc(391, result="failed")
duration = Histogram("request_duration_seconds", (0.1, 0.5, 1.0))
for seconds in [0.02] * 60 + [0.3] * 30 + [0.6] * 10: duration.observe(seconds)
print("\\n".join([*mails.text(), *duration.text()]))
for q in (0.5, 0.9, 0.95): print(f"p{q * 100:.0f} is about {quantile(q, duration.cumulative()):.3f} s")
print("in truth all of the last ten took 0.6 s")`, out: `# TYPE mails_total counter
mails_total{result="ok"} 48120
mails_total{result="failed"} 391
# TYPE request_duration_seconds histogram
request_duration_seconds_bucket{le="0.1"} 60
request_duration_seconds_bucket{le="0.5"} 90
request_duration_seconds_bucket{le="1.0"} 100
request_duration_seconds_bucket{le="+Inf"} 100
request_duration_seconds_sum 16.2
request_duration_seconds_count 100
p50 is about 0.083 s
p90 is about 0.500 s
p95 is about 0.750 s
in truth all of the last ten took 0.6 s
` },
  codes: [{ title: 'PYTHON', name: "rate_and_mean.py", src: `def increase(readings):
    """The rise of a counter. A smaller number means: the process was restarted at 0."""
    return sum(b - a if b >= a else b for a, b in zip(readings, readings[1:]))

print("one instance, with a restart:", increase([100, 160, 20, 50]))

a, b = [100, 160, 220, 280], [900, 960, 20, 80]                      # b restarts before the third reading
print("rise of each, then the sum:  ", increase(a) + increase(b))
print("sum first, then the rise:    ", increase([x + y for x, y in zip(a, b)]))

print("four workers behind one port:", increase([120, 95, 131, 122]), "instead of a handful")

times = [0.020] * 98 + [5.0] * 2
print(f"mean {sum(times) / 100 * 1000:.0f} ms, median {sorted(times)[50] * 1000:.0f} ms, p99 {sorted(times)[98] * 1000:.0f} ms")
print(f"ten calls per page: {1 - 0.98 ** 10:.0%} of the pages meet a slow one")

def p99(values): return sorted(values)[int(len(values) * 0.99) - 1]
fast, slow = [0.1] * 9_900, [9.0] * 100
print("p99 of A and B:", p99(fast), p99(slow), " mean of both:", (p99(fast) + p99(slow)) / 2, " truth:", p99(fast + slow))`, out: `one instance, with a restart: 110
rise of each, then the sum:   320
sum first, then the rise:     480
four workers behind one port: 253 instead of a handful
mean 120 ms, median 20 ms, p99 5000 ms
ten calls per page: 18% of the pages meet a slow one
p99 of A and B: 0.1 9.0  mean of both: 4.55  truth: 0.1
` }, { title: 'PYTHON', name: "real_client.py", lib: "prometheus-client 0.21", src: `from prometheus_client import CollectorRegistry, Counter, Gauge, Histogram, disable_created_metrics, generate_latest

disable_created_metrics()                                         # without the extra series *_created
registry = CollectorRegistry()                                    # normally the global one; here so that you can run it twice
REQUESTS = Histogram("request_duration_seconds", "Duration by route", ["route", "status"], buckets=(.1, .3, 1), registry=registry)
RUNNING = Gauge("requests_in_progress", "Requests that are running", registry=registry)
MAILS = Counter("mails", "Mails by result", ["result"], registry=registry)
for result in ("ok", "failed"): MAILS.labels(result)              # so that the series exist with 0 from the start

def handle(route, seconds, fail=False):
    status = "2xx"
    with RUNNING.track_inprogress():
        try:
            if fail: raise ConnectionError
        except ConnectionError: status = "5xx"
        finally: REQUESTS.labels(route, status).observe(seconds)  # with a real clock: .time()

for number, seconds in enumerate([.05, .2, .2, .8]): handle("/bookings/{id}", seconds, fail=number == 3)
MAILS.labels(result="ok").inc()
print(generate_latest(registry).decode())

for text, call in {"negative": lambda: MAILS.labels("ok").inc(-1), "no label": lambda: MAILS.inc(),
                   "same name": lambda: Counter("mails", "again", registry=registry)}.items():
    try: call()
    except ValueError as error: print(f"{text}: {str(error)[:52]}")`, out: `# HELP request_duration_seconds Duration by route
# TYPE request_duration_seconds histogram
request_duration_seconds_bucket{le="0.1",route="/bookings/{id}",status="2xx"} 1.0
request_duration_seconds_bucket{le="0.3",route="/bookings/{id}",status="2xx"} 3.0
request_duration_seconds_bucket{le="1.0",route="/bookings/{id}",status="2xx"} 3.0
request_duration_seconds_bucket{le="+Inf",route="/bookings/{id}",status="2xx"} 3.0
request_duration_seconds_count{route="/bookings/{id}",status="2xx"} 3.0
request_duration_seconds_sum{route="/bookings/{id}",status="2xx"} 0.45
request_duration_seconds_bucket{le="0.1",route="/bookings/{id}",status="5xx"} 0.0
request_duration_seconds_bucket{le="0.3",route="/bookings/{id}",status="5xx"} 0.0
request_duration_seconds_bucket{le="1.0",route="/bookings/{id}",status="5xx"} 1.0
request_duration_seconds_bucket{le="+Inf",route="/bookings/{id}",status="5xx"} 1.0
request_duration_seconds_count{route="/bookings/{id}",status="5xx"} 1.0
request_duration_seconds_sum{route="/bookings/{id}",status="5xx"} 0.8
# HELP requests_in_progress Requests that are running
# TYPE requests_in_progress gauge
requests_in_progress 0.0
# HELP mails_total Mails by result
# TYPE mails_total counter
mails_total{result="ok"} 1.0
mails_total{result="failed"} 0.0

negative: Counters can only be incremented by non-negative amo
no label: counter metric is missing label values
same name: Duplicated timeseries in CollectorRegistry: {'mails_
` }, { title: 'PYTHON', name: "four_workers.py", lib: "prometheus-client 0.21", src: `import os, subprocess, sys, tempfile

WORKER = """
import sys
from prometheus_client import Counter, Gauge
n = int(sys.argv[1])
Counter("bookings", "Bookings").inc(n)
Gauge("requests_in_progress", "Now", multiprocess_mode="livesum").set(1)
Gauge("largest_group", "Persons", multiprocess_mode="max").set(n)
"""
if __name__ == "__main__":
    from prometheus_client import CollectorRegistry, generate_latest
    from prometheus_client.multiprocess import MultiProcessCollector, mark_process_dead
    with tempfile.TemporaryDirectory() as folder:                 # must be empty at the start
        env = os.environ | {"PROMETHEUS_MULTIPROC_DIR": folder}  # has to be set BEFORE the import in the worker
        workers = [subprocess.Popen([sys.executable, "-c", WORKER, str(n)], env=env) for n in (120, 95, 131, 122)]
        for worker in workers: worker.wait()

        def scrape():
            registry = CollectorRegistry()
            MultiProcessCollector(registry, path=folder)
            return sorted(l for l in generate_latest(registry).decode().splitlines() if l[0] != "#")

        print("files:", len(os.listdir(folder)), "in the directory")
        print(scrape())
        mark_process_dead(workers[0].pid, path=folder)            # Gunicorn: in the hook child_exit
        print(scrape())`, out: `files: 12 in the directory
['bookings_total 468.0', 'largest_group 131.0', 'requests_in_progress 4.0']
['bookings_total 468.0', 'largest_group 131.0', 'requests_in_progress 3.0']
` }, { title: 'PYTHON', name: "middleware.py", norun: true, src: `# ---- metrics.py: the objects, once per process ----
from prometheus_client import Counter, Gauge, Histogram
DURATION = Histogram("http_request_duration_seconds", "Duration of requests", ["method", "route", "status"],
                     buckets=(.025, .05, .1, .2, .3, .5, 1, 2, 5))     # 0.3 is our promise
RUNNING = Gauge("http_requests_in_progress", "Running requests", multiprocess_mode="livesum")
LAST_BACKUP = Gauge("backup_last_success_timestamp_seconds", "End of the last good backup", multiprocess_mode="mostrecent")

# ---- app.py: FastAPI ----
@app.middleware("http")
async def measure(request, call_next):
    start, status = time.perf_counter(), 500
    with RUNNING.track_inprogress():
        try:
            response = await call_next(request); status = response.status_code
            return response
        finally:
            route = request.scope.get("route")                         # known only after the call
            DURATION.labels(request.method, route.path if route else "unknown", f"{status // 100}xx").observe(time.perf_counter() - start)

@app.get("/metrics", include_in_schema=False)
def metrics():
    registry = CollectorRegistry()
    MultiProcessCollector(registry)                                    # adds up the files of all workers
    return Response(generate_latest(registry), media_type=CONTENT_TYPE_LATEST)

# ---- gunicorn.conf.py ----   start: rm -rf /tmp/metrics; mkdir /tmp/metrics; PROMETHEUS_MULTIPROC_DIR=/tmp/metrics gunicorn app:app
def child_exit(server, worker):
    from prometheus_client import multiprocess
    multiprocess.mark_process_dead(worker.pid)` }],
  quiz: [["Which label is dangerous?",["method=\"POST\"","customer_id=\"81723\"","status=\"5xx\""],1,"Every customer would be a time series of its own."],["Two instances report p99 = 0.1 s and p99 = 9 s. What is the p99 of both together?",["4.55 s","9.1 s","It cannot be calculated from these two numbers"],2,"Add up the buckets of both and estimate once."],["Your counter falls from 160 to 20. What does rate() do?",["It takes it as a restart and counts the 20 in full","It gives a negative value","It stops"],0,"Counters only fall when the process begins again at 0."]],
  cheat: ["Counter: only rises, `rate(x_total[5m])`. Gauge: a state, `set / inc / dec`. Histogram: durations and sizes.","Names: base units, unit at the end, `_total` for counters. One object per metric, at module level.","`sum(rate(…))`, never `rate(sum(…))`: restarts would become jumps.","Percentile: `histogram_quantile(0.95, sum by (le) (rate(x_bucket[5m])))`. Never average percentiles.","Buckets: about ten, and your promise is one of the limits.","Labels: few, known values. Route template instead of path, never an id.","RED for requests: rate, errors, duration. USE for resources: utilisation, saturation, errors.","Several workers: `PROMETHEUS_MULTIPROC_DIR`, `MultiProcessCollector`, `child_exit`. Jobs: time of the last success."],
}),
/* == end metrics-python == */
/* == opentelemetry-python == */
'opentelemetry-python': lesson({
  min: 38,
  learn: ["Read a trace and see where the time of a request goes","Explain how a span finds its parent, within a process and across services","Read and write the header traceparent","Combine automatic and manual spans sensibly","Repair traces that fall apart at threads and queues","Choose a sampling method and know what it loses"],
  met: ["Input", "Operation", "Result"],
  boxes: [["req","The request","user","booking page"],["span","The span","clock","one step with a duration"],["ctx","The context","key","who is my parent"],["back","The backend","search","shows the waterfall"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Five seconds", h: "Where did the time go?", 
      p: ["Last night the booking page took five seconds for some customers. The metric shows when and how many. The logs show single events. But a booking passes through the web service, the price service, PostgreSQL, Redis and the mail service, and each writes logs of its own. Which of them was slow? Were they called one after another or at the same time? You would have to collect lines from five places and subtract times by hand, from clocks that do not agree exactly.",
          "A **trace** is the picture of one single request. It shows each step as a bar with beginning, end and name, and which step was started by which. A glance is enough: here is a bar of 5.0 seconds, `POST mail-service/send`, and it lies in the middle of the booking. So somebody sends the mail while the customer is waiting. **OpenTelemetry** is the common standard for this: one interface and one data format, for Python and all the other languages, with dozens of programs that can display the result."],
      c: ["key","Metrics say that it is slow, a trace says where. One request, all steps, across all services."], on: ["req"], o: {"mem":{"l":"Five seconds","c":["booking page: 5.2 s","the trace shows 9 bars","mail service: 5.0 s of them"],"hl":[2]}},
      f: [["req","mem","good","the trace shows 9 bars"]], note: "GET /bookings ├ SELECT … 12 ms ├ price 40 ms └ POST mail-service 5,000 ms", m: ["booking page: 5.2 s","the trace shows 9 bars","mail service: 5.0 s of them"] },
    { tag: "CONCEPT", n: "Trace and span", h: "What is it made of?", 
      p: ["One bar is a **span**. It has a name, a start and an end, a *span id* of 8 bytes, the id of its **parent**, and the *trace id* of 16 bytes, which is the same for all spans of a request. The span without a parent is the root. In addition there are attributes, for example `http.route=\"/bookings\"`, a status, and the kind: *server* for a request that was received, *client* for a call to somebody else, *producer* and *consumer* for queues, *internal* for the rest.",
          "Notice what a span is not: it does not contain its children. Each span is sent on its own, as soon as it ends, by the service in which it ran. The root ends last and therefore usually arrives last. Only the backend, for example Jaeger, Grafana Tempo or a commercial one, collects all spans with the same trace id and builds the tree from the parent ids. If one span is missing, its children hang in the air, and many programs show “missing parent”."],
      c: ["key","A span knows its parent and its trace, nothing else. The tree is built later."], on: ["span"], o: {"mem":{"l":"Trace and span","c":["span 3 has parent 1 and trace 4bf9…","the backend sorts by trace id","a tree of nine spans"],"hl":[2]}},
      f: [["span","mem","good","the backend sorts by trace id"]], note: "{trace_id: \"4bf9…\", span_id: \"00f0…\", parent_id: \"a3ce…\", name: \"SELECT\", start, end}", m: ["span 3 has parent 1 and trace 4bf9…","the backend sorts by trace id","a tree of nine spans"] },
    { tag: "THEORY", n: "The current span", h: "How does a span find its parent?", 
      p: ["You write `with tracer.start_as_current_span(\"load prices\"):` in one function, and three calls deeper another library opens a span for its SQL query. Nobody passed anything on, and yet the SQL span has the right parent. The mechanism is the one from the lesson on logging: a **context variable** holds the current span. When a span starts, it reads its parent there, puts itself in its place, and at the end of the `with` block the old value returns.",
          "Therefore everything holds that you know about `contextvars`. Every asyncio task gets a copy when it is created, so five parallel queries started with `gather` all have the same parent and lie next to each other in the picture. `tracer.start_span()` without *as current* creates a span, but does not make it the current one, and later spans do not become its children. That is a frequent reason for a flat trace. And the same variable gives the logs their trace id: `trace.get_current_span().get_span_context().trace_id`."],
      c: ["key","The current span lies in a ContextVar. Who starts, reads the parent there and takes its place."], on: ["ctx"], o: {"mem":{"l":"The current span","c":["with span A: await query()","the library reads the current span","SQL span with parent A"],"hl":[2]}},
      f: [["ctx","mem","good","the library reads the current span"]], note: "with tracer.start_as_current_span(\"load prices\") as span: …", m: ["with span A: await query()","the library reads the current span","SQL span with parent A"] },
    { tag: "THEORY", n: "traceparent", h: "How does the trace get to the next service?", 
      p: ["A context variable ends at the border of the process. So the caller writes the necessary numbers into an HTTP header. It is standardised by the W3C and is called **traceparent**: `00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01`. Four parts, separated by hyphens: the version, the trace id (32 hex digits), the id of the calling span (16), and flags. The last digit `1` means *sampled*: this trace is being recorded.",
          "Writing is called **inject**, reading is called **extract**. The instrumentation of HTTPX or requests does the first, that of FastAPI, Django or Flask the second. The first span in the new service takes over the trace id and has the id from the header as its parent. An invalid header is ignored and a new trace begins; it must never lead to an error. A second header, `tracestate`, carries additions of single vendors. And `baggage` passes on own values, such as the customer number, but it goes to *every* service that is called, foreign ones too, so put nothing confidential in it."],
      c: ["key","version-trace id-parent id-flags. The caller injects, the receiver extracts."], on: ["ctx"], o: {"mem":{"l":"traceparent","c":["web service calls the price service","header traceparent","same trace id, parent = the client span"],"hl":[2]}},
      f: [["ctx","mem","good","header traceparent"]], note: "traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01", m: ["web service calls the price service","header traceparent","same trace id, parent = the client span"], hub: [["java","tracing-otel"],["rest","logging-tracing"]] },
    { tag: "CONCEPT", n: "Automatic spans", h: "What do you get without writing code?", 
      p: ["For most libraries there are ready-made **instrumentations**: FastAPI, Django, Flask, HTTPX, requests, SQLAlchemy, psycopg, Redis, Celery. They wrap the library’s functions and open a span around each request, each query, each call. You can switch them on without changing a line. `opentelemetry-bootstrap -a install` looks which libraries you use and installs the fitting packages. `opentelemetry-instrument uvicorn app:app` then starts the program with all of them.",
          "The settings come from environment variables: `OTEL_SERVICE_NAME=booking`, `OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318`. The service name is the most important, for without it everything is called `unknown_service`. That is enough for the first and most useful picture: who calls whom, and for how long. The limits: patching must happen **before** the application is imported and set up, a reloader such as `uvicorn --reload` can get in the way, and of your own functions nothing is to be seen, since no library knows them."],
      c: ["key","Frameworks, HTTP clients and databases report by themselves. Set the service name, or everything is “unknown”."], on: ["span"], o: {"mem":{"l":"Automatic spans","c":["opentelemetry-instrument uvicorn app:app","no line of code changed","spans for HTTP, SQL and Redis"],"hl":[2]}},
      f: [["span","mem","good","no line of code changed"]], note: "OTEL_SERVICE_NAME=booking opentelemetry-instrument uvicorn app:app", m: ["opentelemetry-instrument uvicorn app:app","no line of code changed","spans for HTTP, SQL and Redis"] },
    { tag: "CONCEPT", n: "Manual spans", h: "Where do you add your own?", 
      p: ["Where the automatic ones leave a gap that you cannot explain. If a request takes 800 ms and the SQL spans add up to 100, the rest is your code, and a span `calculate discounts` around the suspicious part shows it. A module takes its tracer with `tracer = trace.get_tracer(__name__)`, and the span can be a `with` block or a decorator, `@tracer.start_as_current_span(\"calculate discounts\")`, which recent versions support for `async def` as well.",
          "Do not wrap every function. A span costs some ten microseconds and a few hundred bytes on the way to the backend. A loop with 10,000 spans is slow, expensive, and shows a picture that nobody can read; one span around the loop with the attribute `items.count` says the same. A good measure: steps that have a name in the language of the business, that can fail on their own, or that wait for something. For the durations of tiny functions there are **profilers**."],
      c: ["key","Own spans for steps with a meaning of their own. Not for each function and never within a large loop."], on: ["span"], o: {"mem":{"l":"Manual spans","c":["request 800 ms, SQL 100 ms","span \"calculate discounts\" around the rest","640 ms found"],"hl":[2]}},
      f: [["span","mem","good","span \"calculate discounts\" around the rest"]], note: "@tracer.start_as_current_span(\"calculate discounts\")", m: ["request 800 ms, SQL 100 ms","span \"calculate discounts\" around the rest","640 ms found"] },
    { tag: "CONCEPT", n: "Attributes and errors", h: "What do you write on a span?", 
      p: ["The **name** should have few variants, like the label of a metric: `GET /bookings/{id}` and not `GET /bookings/4711`. The backend groups by it. The number itself goes into an *attribute*: `span.set_attribute(\"booking.id\", 4711)`. Here ids are welcome, for a trace is a single case. For common things use the names of the **semantic conventions**: `http.response.status_code`, `db.query.text`, `messaging.system`, so that the tools understand them. No secrets and no personal data; the rules for logs apply here too.",
          "If an exception leaves the `with` block, OpenTelemetry records it with its traceback and sets the **status** to `ERROR`. If you catch it yourself, you have to do that: `span.record_exception(error)` and `span.set_status(StatusCode.ERROR)`. An answer 404 is an error for the client span, but not for the server span: the service has worked as it should. Attributes must be set before the end of the span; afterwards it has already been handed over, and the call has no effect except a warning."],
      c: ["key","Name with few variants, details as attributes. Exceptions that you catch have to be reported by yourself."], on: ["span"], o: {"mem":{"l":"Attributes and errors","c":["\"GET /bookings/4711\" as a name","a million different names","GET /bookings/{id} + booking.id=4711"],"hl":[2]}},
      f: [["span","mem","good","a million different names"]], note: "span.set_attribute(\"booking.id\", 4711); span.set_status(StatusCode.ERROR)", m: ["\"GET /bookings/4711\" as a name","a million different names","GET /bookings/{id} + booking.id=4711"] },
    { tag: "PROBLEM", n: "Torn traces", h: "Why does the trace end in the middle?", 
      p: ["Everything is instrumented, and yet a trace stops after the first service, or a request falls into three separate traces. The reason is always the same: the context got lost somewhere. In the process it is mostly a **ThreadPoolExecutor**, whose threads do not see the context of the caller; use `asyncio.to_thread`, hand over `copy_context().run`, or switch on the instrumentation for threading. Between services it is a proxy that removes unknown headers, or an HTTP client that nobody instrumented.",
          "With **queues** a decision is needed. If the job runs at once, let it continue the trace: put `traceparent` into the headers of the message, and the worker extracts it. But if a worker fetches a hundred messages at a time, then the one span has a hundred parents, and that is not possible. For this there are **links**: the span of the batch begins a trace of its own and refers to the hundred others. Links also suit jobs that run hours later, because a trace that lasts six hours is of no use to anybody."],
      c: ["warn","Threads, queues and proxies lose the context. Carry it over, and use links when there are several origins."], bad: ["ctx"], o: {"mem":{"l":"Torn traces","c":["pool.submit(load)","empty context in the thread","a second trace with a single span"],"hl":[2]}},
      f: [["ctx","mem","bad","empty context in the thread"]], note: "links=[Link(context_of(message)) for message in batch]", m: ["pool.submit(load)","empty context in the thread","a second trace with a single span"] },
    { tag: "SOLUTION", n: "Reading a trace", h: "Which patterns do you recognise?", 
      p: ["**A staircase**: many short bars of the same kind, one after the other. Two hundred times `SELECT … WHERE id = ?`, 3 ms each: this is the N+1 problem, and one query with a join replaces them. **Bars below one another that do not need each other**: price, weather and seats are fetched one by one, 300 ms in total; with `asyncio.gather` it takes as long as the slowest. **One long bar**: look inside, or ask the owner of that service.",
          "**A gap** in which no span lies: your own code is calculating, or the process is waiting without being asked, for a free connection of the pool, for the event loop, for the garbage collector. Here a manual span or a profiler helps. Finally look at what does *not have to* be in the request. The mail of the ferry company is such a case: the customer waits five seconds for something that they do not need. It belongs into a queue. The longest chain of bars that depend on each other is called the **critical path**; only what lies on it makes the request shorter."],
      c: ["key","Staircase = N+1, one below the other = parallelise, gap = own code or waiting. Only the critical path counts."], on: ["back"], o: {"mem":{"l":"Reading a trace","c":["200 × SELECT, 3 ms each","a staircase of 600 ms","one query with a join: 8 ms"],"hl":[2]}},
      f: [["back","mem","good","a staircase of 600 ms"]], note: "price ▬▬ · weather ▬▬▬ · seats ▬▬  →  gather: as long as the longest", m: ["200 × SELECT, 3 ms each","a staircase of 600 ms","one query with a join: 8 ms"] },
    { tag: "TRADE-OFF", n: "Sampling", h: "Do you keep everything?", 
      p: ["At 1,000 requests per second with twenty spans each there are 1.7 billion spans a day. Nobody pays for that, and nobody looks at them. So one keeps a part. With **head sampling** the decision falls at the beginning: for example 5 %, calculated from the trace id. All services that calculate with the same id come to the same result. In Python this is `ParentBased(TraceIdRatioBased(0.05))`. *ParentBased* means: if the caller has decided already, which the flag in `traceparent` shows, then stick to it.",
          "Without this rule each service decides for itself, and you get traces with holes. The method is cheap, because spans that are not recorded cost almost nothing. But at the beginning nobody knows how the request will end. An error that occurs once in 10,000 requests is caught by 5 % only every twentieth time. The default setting records everything, and for a small service that is right. Metrics must not be calculated from the sampled traces without scaling them up; count before the sampling."],
      c: ["key","Head sampling: decide once at the start by the trace id, everybody sticks to it. Cheap, but blind for what comes."], on: ["back"], o: {"mem":{"l":"Sampling","c":["5 % of 10,000 requests, one of them fails","the chance that this one was kept","1 in 20"],"hl":[2]}},
      f: [["back","mem","good","the chance that this one was kept"]], note: "OTEL_TRACES_SAMPLER=parentbased_traceidratio  OTEL_TRACES_SAMPLER_ARG=0.05", m: ["5 % of 10,000 requests, one of them fails","the chance that this one was kept","1 in 20"] },
    { tag: "CONCEPT", n: "Tail sampling", h: "Can you keep exactly the interesting ones?", 
      p: ["Yes, if the decision falls at the **end**. All services send all spans to the **collector**, a separate program that stands between your services and the backend. It keeps the spans of a trace in memory for some seconds, and then applies rules: every trace with an error, every one above two seconds, and of the rest 1 %. So you lose nothing important and still save 95 % of the storage.",
          "The price lies elsewhere. Your services must produce and send all spans, so there you save nothing. The collector needs memory for all open traces: traffic × waiting time. And if there are several collectors, all the spans of one trace must go to the same one, for which a first layer distributes them by trace id. Spans that come later than the waiting time are lost or decided separately. So many begin with head sampling and add tail sampling when an error was missing for the third time."],
      c: ["key","The collector waits for the whole trace, then decides: all errors, all slow ones, a little of the rest."], on: ["back"], o: {"mem":{"l":"Tail sampling","c":["1,000 traces, 3 with errors, 10 slow","rules at the end","13 interesting + 1 % of the rest"],"hl":[2]}},
      f: [["back","mem","good","rules at the end"]], note: "tail_sampling: status_code ERROR · latency > 2000 ms · probabilistic 1 %", m: ["1,000 traces, 3 with errors, 10 slow","rules at the end","13 interesting + 1 % of the rest"] },
    { tag: "CONCEPT", n: "The way out", h: "How do the spans leave the program?", 
      p: ["Not one by one. A `BatchSpanProcessor` puts finished spans into a queue in memory, and a thread sends them in packets, every five seconds or when 512 have come together. If the queue is full, 2,048 by default, further spans are thrown away; tracing must never slow down the service. The format is **OTLP**, over gRPC on port 4317 or HTTP on 4318. `SimpleSpanProcessor` sends each one at once and is only for tests, best with the `InMemorySpanExporter`.",
          "Two traps in Python. At the end of the program the last packet has to go out: `provider.shutdown()`; short scripts and Lambda functions otherwise lose everything. And threads do not survive a `fork`: with Gunicorn set up the provider in the hook `post_fork`, not before. Send to a collector next to your service and not directly to the vendor. It takes the packets quickly, repeats after errors, removes secrets, and if you change the vendor, you change one configuration and not twenty services."],
      c: ["key","Packets from a thread, OTLP to a collector. Call shutdown() at the end, set up after the fork."], on: ["back"], o: {"mem":{"l":"The way out","c":["a script ends after 2 s","the packet would go after 5 s","without shutdown() no span arrives"],"hl":[2]}},
      f: [["back","mem","good","the packet would go after 5 s"]], note: "provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter()))", m: ["a script ends after 2 s","the packet would go after 5 s","without shutdown() no span arrives"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A trace is one request, a span one step with a parent. The current span lies in a context variable; between services the header `traceparent` carries it. Begin with the automatic instrumentation and a service name, add own spans only where a gap remains, give them names with few variants and details as attributes. Threads and queues lose the context, so carry it over or use links. Sample by the trace id, and let the collector keep all errors and slow requests.",
          "The picture of the night is clear now. The booking page called the mail service directly and waited for its time limit of five seconds, for each booking. The repair is small: the mail goes into the queue, the page answers after 60 ms, and the worker continues the trace. So you know *that* it happened, *how often* and *where*. One question remains, an unpleasant one: why did a customer have to call before you noticed? That is about errors and alarms, the last lesson of this module."],
      c: ["key","Where does the time go? Trace. Context is everything: ContextVar inside, traceparent outside."], on: ["back"], o: {"mem":{"l":"The rules","c":["mail within the request: 5.2 s","mail into the queue","60 ms, and the trace still contains the mail"],"hl":[2]}},
      f: [["back","mem","good","mail into the queue"]], note: "context → span → traceparent → span → collector → waterfall", m: ["mail within the request: 5.2 s","mail into the queue","60 ms, and the trace still contains the mail"] },
  ],
  code: { title: 'PYTHON', name: "mini_tracer.py", src: `import asyncio, contextvars, itertools
from contextlib import contextmanager

current = contextvars.ContextVar("current_span", default=None)
clock = itertools.count()                                            # a clock that ticks at each question, so the output stays the same
ids = itertools.count(1)
finished = []                                                        # what an exporter would send

class Span:
    def __init__(self, name, parent):
        self.name, self.parent_id = name, parent and parent.span_id
        self.trace_id = parent.trace_id if parent else f"t{next(ids)}"
        self.span_id, self.attributes, self.status = f"s{next(ids)}", {}, "OK"

@contextmanager
def span(name, **attributes):
    s = Span(name, current.get()); s.attributes |= attributes; s.start = next(clock)
    token = current.set(s)                                           # from now on I am the parent
    try: yield s
    except Exception as error: s.status = f"ERROR {type(error).__name__}"; raise
    finally: current.reset(token); s.end = next(clock); finished.append(s)   # each one is sent alone, at its end

async def query(sql):                                                # a library that knows nothing of our request
    with span("SELECT", sql=sql): await asyncio.sleep(0)

async def booking_page(number):
    with span("GET /bookings/{id}", **{"booking.id": number}):
        await query("booking")
        with span("load extras"):
            await asyncio.gather(query("seats"), query("weather"))   # two tasks, both copy the context
        try:
            with span("POST mail-service"): raise TimeoutError
        except TimeoutError: pass

def waterfall(spans):
    children = {}
    for s in sorted(spans, key=lambda s: s.start): children.setdefault(s.parent_id, []).append(s)
    def show(parent, depth):
        for s in children.get(parent, []):
            more = " ".join(f"{k}={v}" for k, v in s.attributes.items())
            print(f"{'  ' * depth + s.name:24}{' ' * s.start}{'#' * (s.end - s.start):14}".ljust(42), s.status, more)
            show(s.span_id, depth + 1)
    show(None, 0)

await booking_page(4711)
print("order of arrival:", [s.name.split()[0] for s in finished])
print("one trace:", len({s.trace_id for s in finished}) == 1)
waterfall(finished)`, out: `order of arrival: ['SELECT', 'SELECT', 'SELECT', 'load', 'POST', 'GET']
one trace: True
GET /bookings/{id}      ###########        OK booking.id=4711
  SELECT                 #                 OK sql=booking
  load extras              #####           OK 
    SELECT                  ##             OK sql=seats
    SELECT                   ##             OK sql=weather
  POST mail-service              #              ERROR TimeoutError 
` },
  codes: [{ title: 'PYTHON', name: "traceparent.py", src: `import re, secrets

def inject(headers, trace_id, span_id, sampled=True):
    headers["traceparent"] = f"00-{trace_id}-{span_id}-{'01' if sampled else '00'}"

def extract(headers):
    """(trace_id, parent_id, sampled) or None. A broken header must never break the request."""
    m = re.fullmatch(r"([0-9a-f]{2})-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})(-.*)?", headers.get("traceparent", "").strip())
    if not m or m[1] == "ff" or (m[1] == "00" and m[5]): return None
    if not int(m[2], 16) or not int(m[3], 16): return None              # only zeros is forbidden
    return m[2], m[3], bool(int(m[4], 16) & 1)

log = []
def price_service(headers):
    context = extract(headers)
    trace_id, parent, sampled = context or (secrets.token_hex(16), None, True)      # no header: a new trace begins
    log.append(("price", trace_id, parent)); return sampled

trace_id, client_span = "4bf92f3577b34da6a3ce929d0e0e4736", "00f067aa0ba902b7"
headers = {}
inject(headers, trace_id, client_span); print(headers["traceparent"])
price_service(headers)
print("same trace:", log[-1][1] == trace_id, " parent is the client span:", log[-1][2] == client_span)
price_service({})
print("without the header:", "same trace" if log[-1][1] == trace_id else "a trace of its own", "with parent", log[-1][2])
for bad in ("", "00-abc-def-01", f"00-{'0' * 32}-{client_span}-01", f"ff-{trace_id}-{client_span}-01", headers["traceparent"].upper()):
    print(f"{bad[:20]:22}", extract({"traceparent": bad}))
print("future version, one field more:", extract({"traceparent": f"cc-{trace_id}-{client_span}-01-new"}) is not None)`, out: `00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
same trace: True  parent is the client span: True
without the header: a trace of its own with parent None
                       None
00-abc-def-01          None
00-00000000000000000   None
ff-4bf92f3577b34da6a   None
00-4BF92F3577B34DA6A   None
future version, one field more: True
` }, { title: 'PYTHON', name: "sampling.py", src: `import random
rng = random.Random(7)

def by_ratio(trace_id, ratio): return trace_id & (2**64 - 1) < ratio * 2**64      # like TraceIdRatioBased: only the id decides

requests = [{"id": rng.getrandbits(128), "ms": 60 if rng.random() > .01 else 4000, "error": rng.random() < .003} for _ in range(20_000)]
SERVICES = 4

# every service throws its own dice
whole = sum(all(rng.random() < .05 for _ in range(SERVICES)) for _ in requests)
some = sum(any(rng.random() < .05 for _ in range(SERVICES)) for _ in requests)
print(f"own dice:  {some - whole} traces with holes, {whole} complete")

# head sampling by the trace id: all come to the same result
kept = [r for r in requests if by_ratio(r["id"], .05)]
print(f"by the id: {len(kept)} complete, 0 with holes")
errors = sum(r["error"] for r in requests)
print(f"errors:    {sum(r['error'] for r in kept)} of {errors} kept by head sampling")
print("5 % is contained in 20 %:", all(by_ratio(r["id"], .20) for r in kept))

# tail sampling: the collector has seen the whole trace
def rules(r): return r["error"] or r["ms"] > 2000 or by_ratio(r["id"], .01)
tail = [r for r in requests if rules(r)]
print(f"tail:      {sum(r['error'] for r in tail)} of {errors} errors, all slow ones, {len(tail) / len(requests):.1%} of the traces")`, out: `own dice:  3687 traces with holes, 0 complete
by the id: 1023 complete, 0 with holes
errors:    3 of 63 kept by head sampling
5 % is contained in 20 %: True
tail:      63 of 63 errors, all slow ones, 2.3% of the traces
` }, { title: 'PYTHON', name: "real_setup.py", norun: true, src: `# Without code:   pip install opentelemetry-distro opentelemetry-exporter-otlp
#                 opentelemetry-bootstrap -a install
#                 OTEL_SERVICE_NAME=booking OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318 opentelemetry-instrument uvicorn app:app
# With code:
from opentelemetry import context, propagate, trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.sdk.trace.sampling import ParentBased, TraceIdRatioBased
from opentelemetry.trace import Link, SpanKind, StatusCode

def setup(app):                                                       # Gunicorn: call it in post_fork
    provider = TracerProvider(resource=Resource.create({"service.name": "booking", "service.version": "2026.12.3"}),
                              sampler=ParentBased(TraceIdRatioBased(0.05)))
    provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter()))        # OTLP over HTTP, port 4318
    trace.set_tracer_provider(provider)
    FastAPIInstrumentor.instrument_app(app, excluded_urls="health,metrics")
    HTTPXClientInstrumentor().instrument()
    return provider                                                   # provider.shutdown() at the end

tracer = trace.get_tracer(__name__)

async def book(order):
    with tracer.start_as_current_span("calculate discounts") as span:
        span.set_attribute("booking.persons", len(order.persons))
        try: price = await discounts(order)
        except RuleMissing as error:                                  # caught here, so report it yourself
            span.record_exception(error); span.set_status(StatusCode.ERROR, "rule missing")
            price = order.full_price
    headers = {}
    with tracer.start_as_current_span("send mail job", kind=SpanKind.PRODUCER):
        propagate.inject(headers)                                     # writes traceparent
        await queue.publish({"order": order.id}, headers=headers)
    return price

def work(message):                                                    # one message: the trace goes on
    with tracer.start_as_current_span("mail job", context=propagate.extract(message.headers), kind=SpanKind.CONSUMER):
        send_mail(message)

def work_batch(messages):                                             # many messages: a trace of its own with links
    links = [Link(trace.get_current_span(propagate.extract(m.headers)).get_span_context()) for m in messages]
    with tracer.start_as_current_span("mail batch", links=links, kind=SpanKind.CONSUMER): send_all(messages)` }],
  quiz: [["What does the header traceparent contain?",["Version, trace id, id of the calling span, flags","All spans so far","The name of the service and the duration"],0,"With it the next service continues the trace and knows the parent."],["A job in a ThreadPoolExecutor appears as a trace of its own. Why?",["Threads are not supported","The context with the current span was not handed over","The exporter is too slow"],1,"copy_context().run or asyncio.to_thread carry it over."],["You want to keep all traces with errors. What do you need?",["Head sampling with 5 %","A shorter trace id","Tail sampling in the collector"],2,"At the beginning nobody knows yet how the request will end."]],
  cheat: ["Trace = one request, span = one step: name, start, end, trace id, span id, parent id, attributes, status.","Parent = the current span in a ContextVar: `with tracer.start_as_current_span(\"…\") as span:`","Between services: `traceparent: 00-<32 hex>-<16 hex>-01`. `inject` when calling, `extract` when receiving.","Start: `OTEL_SERVICE_NAME=x opentelemetry-instrument …`, own spans only for gaps.","Name with few variants, ids as attributes. Caught exceptions: `record_exception` + `set_status`.","Threads: `copy_context().run`. Queues: header in the message; batches: links.","Head: `ParentBased(TraceIdRatioBased(0.05))`. Tail in the collector: errors, slow ones, 1 % of the rest.","`BatchSpanProcessor` → OTLP (4317 gRPC, 4318 HTTP) → collector. `shutdown()` at the end, set up after fork."],
}),
/* == end opentelemetry-python == */
/* == error-tracking == */
'error-tracking': lesson({
  min: 36,
  learn: ["Say what an error tracker adds to logs","Explain how events are grouped and steer it by a fingerprint","Set up the Sentry SDK without sending secrets","Remove noise so that a new error is noticed","Calculate an error budget and how fast it burns","Write alerts that wake somebody only when it matters"],
  met: ["Input", "Operation", "Result"],
  boxes: [["err","The error","bug","one exception"],["group","The issue","layers","many events, one cause"],["slo","The promise","shield","99.9 % in 30 days"],["bell","The alarm","bell","wakes a person"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The customer calls first", h: "Why did nobody notice?", 
      p: ["For 33 minutes the mail service was down. 391 customers got no ticket, the logs were full of errors, the metric rose steeply, the traces showed five seconds of waiting. All of it was recorded, and nobody looked. You learned of it from Mara, who called at 22:14. Recording is only half of the work. The other half is that the right person hears of it at the right time, and not of everything else.",
          "There are two different tools for this. An **error tracker** such as Sentry collects exceptions, puts equal ones together, and says: this one is new, since the version of this afternoon, and it has hit 391 customers. An **alert** on a metric says: too many requests are failing, look at it now. The first is for the working day, the second also for the night. Both have the same enemy, *noise*: if a hundred messages arrive every day, the hundred and first is not read, and that is the one that mattered."],
      c: ["key","Recorded is not noticed. The art lies in what you do not report."], on: ["bell"], o: {"mem":{"l":"The customer calls first","c":["391 failures, logs full","nobody looks into logs at 21:58","noticed after 16 minutes, by a customer"],"hl":[2]}},
      f: [["bell","mem","good","nobody looks into logs at 21:58"]], note: "exception → issue → person   ·   metric → promise broken? → alarm", m: ["391 failures, logs full","nobody looks into logs at 21:58","noticed after 16 minutes, by a customer"] },
    { tag: "CONCEPT", n: "The error tracker", h: "What does it do that a log does not?", 
      p: ["In the log the mail failure stands 391 times, between a million other lines. In the error tracker it is **one issue**: `ConnectionError in send_ticket`, 391 events, 388 users, first seen 21:58, last seen 22:31, version 2026.12.3. It sorts by cause and not by time. That is the first difference. The second is the *state*: an issue is new, assigned to somebody, resolved, or ignored, and it returns by itself if the error appears again after the repair.",
          "The third is the depth. For each event the tracker keeps the traceback with a few lines of code around each place, the values of the local variables, the request, the version, and what happened shortly before. So you often understand an error without reproducing it. Sentry is the best known; its SDK is open source, the server can be hosted by yourself or rented. GlitchTip understands the same protocol, and Rollbar, Bugsnag or the Error Tracking of Datadog work in a similar way."],
      c: ["key","The log shows events in the order of time, the tracker shows causes with number, state and history."], on: ["group"], o: {"mem":{"l":"The error tracker","c":["391 equal lines in the log","grouped by cause","1 issue: 391 events, 388 users, new since 21:58"],"hl":[2]}},
      f: [["group","mem","good","grouped by cause"]], note: "ConnectionError · send_ticket · 391 events · first seen 21:58 · release 2026.12.3", m: ["391 equal lines in the log","grouped by cause","1 issue: 391 events, 388 users, new since 21:58"] },
    { tag: "THEORY", n: "The event", h: "What is sent when it crashes?", 
      p: ["The SDK hooks into the places at which exceptions end: the error handler of the framework, `sys.excepthook`, threads, tasks of Celery. It walks along `error.__traceback__` and writes down file, function, line, some lines of code and the local variables of each **frame**. Causes that were chained with `raise … from` are attached. Then follow the tags, small key-value pairs by which one can search: `route`, `customer_class`, `server_name`, and always the `release` and the `environment`.",
          "In addition there are **breadcrumbs**: the last hundred things that happened before, for example queries, HTTP calls and log lines. They are collected in the current *scope*, which lies in a context variable, so that requests that run at the same time do not mix. The event is then put into a queue and sent by a thread. If the tracker cannot be reached, events are discarded, and your program goes on. Exceptions that you catch and handle are not sent by anybody: say it yourself with `capture_exception(error)`, if it is worth it."],
      c: ["key","Traceback with variables, tags, release, breadcrumbs. It is sent in the background and never disturbs the program."], on: ["err"], o: {"mem":{"l":"The event","c":["raise in send_ticket(order=4711)","frames with variables","order = 4711 can be read in the event"],"hl":[2]}},
      f: [["err","mem","good","frames with variables"]], note: "sentry_sdk.capture_exception(error)", m: ["raise in send_ticket(order=4711)","frames with variables","order = 4711 can be read in the event"] },
    { tag: "THEORY", n: "Grouping", h: "When are two errors the same?", 
      p: ["From each event the tracker calculates a **fingerprint**, and equal fingerprints form one issue. By default it takes the type of the exception and the frames of *your own* code, that is module and function, *in-app* in the language of Sentry. Frames of libraries count little, and line numbers do not count, since otherwise each new version would produce new issues. The message is used only if there is no traceback, and numbers in it are replaced by placeholders.",
          "So `ValueError` in `parse_date` and `ValueError` in `parse_price` are two issues, and the same error for 388 customers is one. Sentry adds a comparison by a language model, which puts similar tracebacks together. You can steer this yourself: with `scope.fingerprint = [\"mail-service-down\"]` everything with this value goes into one issue, wherever it was raised. `[\"{{ default }}\", supplier]` divides the usual group further, one issue for each supplier. Such changes apply only to new events, the old ones stay where they are."],
      c: ["key","Type + own functions = one issue. Neither message nor line numbers, or else every event would be new."], on: ["group"], o: {"mem":{"l":"Grouping","c":["388 customers, the same traceback","equal fingerprint","one issue with 391 events"],"hl":[2]}},
      f: [["group","mem","good","equal fingerprint"]], note: "scope.fingerprint = [\"{{ default }}\", supplier]", m: ["388 customers, the same traceback","equal fingerprint","one issue with 391 events"] },
    { tag: "PROBLEM", n: "Wrong groups", h: "What if the grouping is wrong?", 
      p: ["**Too many groups.** Every message contains an id, there is no traceback, and each event becomes an issue of its own: `Order 4711 failed`, `Order 4712 failed`. This happens with `capture_message(f\"…\")` and with `log.error(f\"…\")`, which the SDK reports as well. The remedy is the one from the first lesson: constant text, values as fields. Or a database failure strikes in forty places at once and gives forty issues, although there is one cause; then a common fingerprint helps.",
          "**Too few groups.** All errors run through one function, `raise ApiError(status)` in your HTTP client, and so the time limit of the bank, the wrong password and the typing error in the address all land in one issue. You repair one of them, press *resolve*, and the issue is back an hour later because of another. Use separate exception classes, or put the supplier and the status into the fingerprint. Too few is worse than too many, because there a new error hides behind an old one."],
      c: ["warn","Ids in the message give a thousand issues, a common helper function gives a single one. Both hide what is new."], bad: ["group"], o: {"mem":{"l":"Wrong groups","c":["ApiError for bank, mail and map service","all raised in client.request()","one issue for three problems"],"hl":[2]}},
      f: [["group","mem","bad","all raised in client.request()"]], note: "class BankTimeout(ApiError): …   # classes are the best fingerprint", m: ["ApiError for bank, mail and map service","all raised in client.request()","one issue for three problems"] },
    { tag: "CONCEPT", n: "The SDK", h: "How do you set it up?", 
      p: ["A single call at the start: `sentry_sdk.init(dsn=…, release=…, environment=…)`. The **DSN** is the address with a public key; it only permits sending, but it still belongs into the settings, so that your laptop does not report into production. Integrations for FastAPI, Django, Flask, Celery and SQLAlchemy switch themselves on when the package is installed. Without a DSN the SDK does nothing, which is exactly right for tests.",
          "The most useful option is `before_send(event, hint)`, a function through which each event passes. It may change it, or drop it by returning `None`; in `hint[\"exc_info\"]` you find the real exception. There you throw away what is expected, remove what is secret, and set fingerprints. For whole classes `ignore_errors=[ClientDisconnect]` is enough. In tests pass your own `transport`, which only collects the events; so you can check that the password does not go out. `sample_rate=0.1` sends only a tenth, but first repair the frequent error, that saves more."],
      c: ["key","init with release and environment, before_send as a filter. No DSN: nothing is sent."], on: ["err"], o: {"mem":{"l":"The SDK","c":["ClientDisconnect, 2,000 times a day","before_send returns None","is not sent at all"],"hl":[2]}},
      f: [["err","mem","good","before_send returns None"]], note: "sentry_sdk.init(dsn=DSN, release=\"ferry@2026.12.3\", before_send=before_send)", m: ["ClientDisconnect, 2,000 times a day","before_send returns None","is not sent at all"] },
    { tag: "PROBLEM", n: "Noise", h: "What does not belong into it?", 
      p: ["After a week there are 214 open issues, and nobody opens the page any more. Most are no errors of your program: the customer entered a wrong date, somebody closed the browser, a scanner looked for `/wp-admin`, a supplier did not answer once and the second attempt worked. Expected things are answers and not exceptions, or at least they are not reported. Report a failed attempt only when all repetitions are used up.",
          "For the rest one rule is enough: every issue gets a decision. **Repair** it, or set it to *ignored* until it appears more than a hundred times an hour, or assign it to somebody with a date. The aim is an empty list, for only then is a new entry an event. Let the tracker write into the chat only if an issue is **new** or has **returned**, not for each event. And look at the numbers once a week: the three most frequent issues mostly cause more than half of all events."],
      c: ["warn","An expected failure is no issue. Whoever reports everything reports nothing."], bad: ["group"], o: {"mem":{"l":"Noise","c":["214 open issues","repair, ignore or assign","0 open: the next one is noticed"],"hl":[2]}},
      f: [["group","mem","bad","repair, ignore or assign"]], note: "notify when: issue is new · issue regressed · more than 100 users in an hour", m: ["214 open issues","repair, ignore or assign","0 open: the next one is noticed"] },
    { tag: "CONCEPT", n: "Releases", h: "Since when, and by whom?", 
      p: ["If each event carries the version, the tracker can answer the most important question of an incident: is it *new* since the last deployment? Take the same text as everywhere, `ferry@2026.12.3` or the hash of the commit, set when the image is built, never `latest`. When the version goes live, the pipeline reports the release with its commits. Then an issue shows the suspicious commit: who changed the function in the traceback last.",
          "With it a repair becomes checkable. You mark the issue as *resolved in the next release*. Events from the old version, which is still running on two servers, change nothing. If the same fingerprint comes from a newer version, the issue opens again as a **regression** and goes to whoever repaired it. For a canary, a version that first gets 5 % of the traffic, you compare the errors per request of both versions; the lesson on release strategies builds on this. A file with rules, such as `payments/* → team-pay`, assigns the issues."],
      c: ["key","No event without a release. Then “new since”, “returned” and “suspicious commit” come for free."], on: ["group"], o: {"mem":{"l":"Releases","c":["resolved in 2026.12.4, event from 2026.12.3","older than the repair","stays closed"],"hl":[2]}},
      f: [["group","mem","good","older than the repair"]], note: "release=os.environ[\"GIT_SHA\"]", m: ["resolved in 2026.12.4, event from 2026.12.3","older than the repair","stays closed"] },
    { tag: "CONCEPT", n: "Data protection", h: "What do you hand over?", 
      p: ["Local variables are a gift when searching for errors, and a danger. `def login(email, password)` crashes, and both values stand in the event, on the server of a foreign company. The SDK filters known names such as `password`, `token`, `secret`, `authorization` and `session`, and shows `[Filtered]` instead. But it does not know that your variable `pin2` is secret, and in the text of a message it finds nothing at all: `raise ValueError(f\"bad card {number}\")`.",
          "So decide deliberately. `send_default_pii` is `False` and should stay so: no IP addresses, no cookies, no names of users. Set a user only by an internal number, `sentry_sdk.set_user({\"id\": \"17\"})`, then the number of affected people is right without a name. Extend the filter list by your own words, `EventScrubber(denylist=…)`, or switch off variables with `include_local_variables=False` in services with sensitive data. Choose the region of the storage and a contract, since under the GDPR the supplier processes data on your behalf. Never write values into the text of an exception."],
      c: ["key","Names are filtered, texts are not. Users only as a number, your own words on the list."], on: ["err"], o: {"mem":{"l":"Data protection","c":["def login(email, password) crashes","frame variables","password = [Filtered], email readable!"],"hl":[2]}},
      f: [["err","mem","good","frame variables"]], note: "EventScrubber(denylist=DEFAULT_DENYLIST + [\"pin2\", \"email\"])", m: ["def login(email, password) crashes","frame variables","password = [Filtered], email readable!"] },
    { tag: "THEORY", n: "Promise and budget", h: "When is it bad enough?", 
      p: ["Nothing works at 100 %. So say what is good enough. The **SLI** is a measured share: good requests divided by all, where *good* means, for example, answered without 5xx and within one second. The **SLO** is the goal: 99.9 % in 30 days. What remains is the **error budget**: 0.1 %. With ten million requests a month, ten thousand may fail. Expressed as time, a total outage may last 43 minutes. In a contract with a penalty it is called an SLA, and that one is set lower.",
          "The budget turns a feeling into a calculation. If much is left, you may take risks: more deployments, an experiment. If it is used up, stability has priority over new features, and this was agreed on beforehand with everybody. Choose the goal by what customers notice and not by what is possible: each further nine costs about ten times as much. A service with 99.99 % that calls a supplier with 99.9 % during each request cannot keep its promise, unless it can do without the supplier."],
      c: ["key","SLI = share of good requests, SLO = goal, budget = what may go wrong. 99.9 % = 43 minutes a month."], on: ["slo"], o: {"mem":{"l":"Promise and budget","c":["10,000,000 requests, SLO 99.9 %","0.1 % may fail","budget: 10,000 requests"],"hl":[2]}},
      f: [["slo","mem","good","0.1 % may fail"]], note: "30 * 24 * 60 * 0.001   # 43.2 minutes", m: ["10,000,000 requests, SLO 99.9 %","0.1 % may fail","budget: 10,000 requests"], hub: [["rest","slos-monitoring"],["java","slos-alerting"]] },
    { tag: "SOLUTION", n: "Burn rate", h: "When does the phone ring?", 
      p: ["The obvious rule, “error rate over 1 % in one minute”, is bad. At night, with twenty requests a minute, a single error is 5 % and wakes somebody. And a slow leak of 0.8 % never reports, although it uses up the budget eight times too fast. Better ask: *how fast does the budget burn?* The **burn rate** is the error share divided by the permitted share. At 1 the budget lasts for exactly 30 days; at 14.4 it is gone after two days, and 2 % of it are used within an hour.",
          "From this follow two or three rules. **Quick**: burn rate above 14.4 over one hour → wake somebody. **Slow**: above 6 over six hours → wake somebody as well, 5 % are gone. **Creeping**: above 1 over three days → a ticket for the working day. To each belongs a short window, a twelfth of the long one, which has to exceed the limit as well. It makes the alarm end soon after the repair, instead of ringing for another hour. The three rules replace dozens of others."],
      c: ["key","Alarm by how fast the budget burns, over a long and a short window at once."], on: ["bell"], o: {"mem":{"l":"Burn rate","c":["6 % errors, SLO 99.9 %","6 % / 0.1 %","burn rate 60: alarm after about a quarter of an hour"],"hl":[2]}},
      f: [["bell","mem","good","6 % / 0.1 %"]], note: "burn(1h) > 14.4 and burn(5m) > 14.4 → page", m: ["6 % errors, SLO 99.9 %","6 % / 0.1 %","burn rate 60: alarm after about a quarter of an hour"] },
    { tag: "TRADE-OFF", n: "Good alarms", h: "What deserves to wake somebody?", 
      p: ["Three questions: does a customer notice it? Does it have to happen *now*? Can the person woken do something? If one answer is no, it is a ticket or a line in the dashboard. So put alarms on **symptoms**, failed and slow bookings, and not on causes such as “CPU at 90 %”, for a busy CPU may be perfectly fine. Causes belong into the dashboard that you open after the alarm. Each alarm has a link to a **runbook**: what does it mean, where do you look, how do you relieve the situation.",
          "The other mistake is silence. An alarm on errors says nothing if no requests come in at all, or if the nightly job does not even start. So watch the absence as well: no booking for an hour in the daytime, no successful backup for 26 hours. And who watches the watcher? A **dead man’s switch** is an alarm that always fires, and a service outside sounds the bell if it *stops* arriving. After each night with a call, ask whether the alarm was necessary, and change it if it was not."],
      c: ["key","Symptoms wake, causes explain. And an alarm for silence."], on: ["bell"], o: {"mem":{"l":"Good alarms","c":["CPU at 92 %, all requests quick and good","no customer notices","dashboard, no alarm"],"hl":[2]}},
      f: [["bell","mem","good","no customer notices"]], note: "absent bookings for 1 h (08–20) → page   ·   heartbeat missing → page", m: ["CPU at 92 %, all requests quick and good","no customer notices","dashboard, no alarm"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Send exceptions with release, environment and useful tags to a tracker, and keep secrets out of it: filter names, keep values out of messages, users only as a number. Constant texts and separate exception classes give good groups. Expected failures are not reported, and every issue gets a decision, so that the list stays empty and something new stands out. Promise a share of good requests, calculate the budget, and let the phone ring when it burns too fast, not when a single value is high.",
          "A month later the mail service fails again, at 03:10. No booking waits for it any more, since the queue holds the mails. The tracker shows one new issue, and the budget of the booking page does not burn, so nobody is woken. In the morning you see that the queue became long and then empty again. That was the aim of this module: logs, metrics, traces, errors, each for its own question. The next one packs the service into a container and lets it be stopped without losing a booking."],
      c: ["key","Few, clear signals: new issue → working day, budget burns → now."], on: ["bell"], o: {"mem":{"l":"The rules","c":["mail service down at 03:10","mails wait in the queue, budget untouched","everybody sleeps, one issue in the morning"],"hl":[2]}},
      f: [["bell","mem","good","mails wait in the queue, budget untouched"]], note: "logs: what · metrics: how much · traces: where · tracker: new? · SLO: how bad?", m: ["mail service down at 03:10","mails wait in the queue, budget untouched","everybody sleeps, one issue in the morning"] },
  ],
  code: { title: 'PYTHON', name: "mini_tracker.py", src: `import hashlib, re, traceback

class Tracker:
    """Groups exceptions like Sentry: type + own functions, without line numbers and messages."""
    def __init__(self, release, own=lambda frame: not frame.name.startswith("lib_")):
        self.release, self.own, self.issues, self.news = release, own, {}, []

    def fingerprint(self, error, extra=()):
        frames = [f.name for f in traceback.extract_tb(error.__traceback__) if self.own(f)]
        return hashlib.sha256("|".join([type(error).__name__, *frames, *map(str, extra)]).encode()).hexdigest()[:8]

    def capture(self, error, user=None, fingerprint=None, extra=()):
        key = fingerprint or self.fingerprint(error, extra)
        issue = self.issues.get(key)
        if issue is None:
            title = f"{type(error).__name__}: {re.sub(r'[0-9]+', '<n>', str(error))}"
            issue = self.issues[key] = {"title": title, "events": 0, "users": set(), "first": self.release, "resolved_in": None}
            self.news.append(("NEW", title))
        elif issue["resolved_in"] and self.release >= issue["resolved_in"]:
            issue["resolved_in"] = None
            self.news.append(("RETURNED", issue["title"]))
        issue["events"] += 1; issue["users"].add(user)
        return key

def lib_post(url): raise ConnectionError(f"{url} does not answer")       # a frame of a library
def send_ticket(order): lib_post(f"mail/{order}")
def parse_price(text): return int(text)
def parse_date(text): return int(text)

tracker = Tracker("2026.12.3")
def report(f, value, user, **more):
    try: f(value)
    except Exception as error: return tracker.capture(error, user, **more)

keys = {report(send_ticket, n, f"u{n % 388}") for n in range(391)}
report(parse_price, "38 €", "u1"); report(parse_date, "tomorrow", "u2")
print("fingerprints of 391 failed mails:", len(keys))
for issue in tracker.issues.values(): print(f"  {issue['events']:3} events {len(issue['users']):3} users  {issue['title']}")

mail = keys.pop()
tracker.issues[mail]["resolved_in"] = "2026.12.4"
report(send_ticket, 1, "u1"); print("old version still running:", len(tracker.news), "messages")
tracker.release = "2026.12.4"
for n in range(50): report(send_ticket, n, "u1")
print("messages to the team:"); [print("  ", *n) for n in tracker.news]`, out: `fingerprints of 391 failed mails: 1
  391 events 388 users  ConnectionError: mail/<n> does not answer
    1 events   1 users  ValueError: invalid literal for int() with base <n>: '<n> €'
    1 events   1 users  ValueError: invalid literal for int() with base <n>: 'tomorrow'
old version still running: 3 messages
messages to the team:
   NEW ConnectionError: mail/<n> does not answer
   NEW ValueError: invalid literal for int() with base <n>: '<n> €'
   NEW ValueError: invalid literal for int() with base <n>: 'tomorrow'
   RETURNED ConnectionError: mail/<n> does not answer
` },
  codes: [{ title: 'PYTHON', name: "burn_rate.py", src: `SLO = 0.999                                                        # 99.9 % good requests in 30 days
print(f"budget: {30 * 24 * 60 * (1 - SLO):.1f} minutes of total outage in 30 days")

# one day, minute by minute: (requests, errors)
def minute(t):
    requests = 20 if t < 360 else 6000                             # the night is quiet
    if t in (45, 130, 200, 290): return requests, 1                # single errors at night
    if 480 <= t < 780: return requests, requests * 8 // 1000       # 08:00 to 13:00: a leak of 0.8 %
    if 900 <= t < 902: return requests, requests // 5              # 15:00: two bad minutes
    if 1318 <= t < 1351: return requests, requests * 6 // 100      # 21:58 to 22:31: the mail service
    return requests, 0
day = [minute(t) for t in range(1440)]

def burn(t, window):
    part = day[max(0, t - window + 1):t + 1]
    return sum(e for _, e in part) / sum(r for r, _ in part) / (1 - SLO)

def alarms(rule):
    """The beginnings and lengths of the alarms."""
    out, start = [], None
    for t in range(1440):
        on = rule(t)
        if on and start is None: start = t
        if start is not None and (not on or t == 1439): out.append((f"{start // 60:02}:{start % 60:02}", t - start)); start = None
    return out

print("over 1 % in one minute:", alarms(lambda t: day[t][1] / day[t][0] > 0.01))
print("only the long window:  ", alarms(lambda t: burn(t, 60) > 14.4))
print("quick, both windows:   ", alarms(lambda t: burn(t, 60) > 14.4 and burn(t, 5) > 14.4))
print("slow, both windows:    ", alarms(lambda t: burn(t, 360) > 6 and burn(t, 30) > 6))
print(f"used today: {burn(1439, 1440) / 30:.0%} of the monthly budget")`, out: `budget: 43.2 minutes of total outage in 30 days
over 1 % in one minute: [('00:45', 1), ('02:10', 1), ('03:20', 1), ('04:50', 1), ('15:00', 2), ('21:58', 33)]
only the long window:   [('22:12', 64)]
quick, both windows:    [('22:12', 22)]
slow, both windows:     [('12:30', 37), ('15:01', 18)]
used today: 15% of the monthly budget
` }, { title: 'PYTHON', name: "sentry_offline.py", lib: "sentry-sdk 2.18", src: `import sentry_sdk
from sentry_sdk.scrubber import DEFAULT_DENYLIST, EventScrubber
from sentry_sdk.transport import Transport

sent = []
class Collect(Transport):                                          # nothing leaves this computer
    def capture_envelope(self, envelope):
        if event := envelope.get_event(): sent.append(event)

class ClientDisconnect(Exception): pass
class MailDown(Exception): pass

def before_send(event, hint):
    error = hint["exc_info"][1] if "exc_info" in hint else None
    if isinstance(error, ClientDisconnect): return None            # expected, so do not send
    if isinstance(error, MailDown): event["fingerprint"] = ["mail-service-down"]
    return event

sentry_sdk.init(dsn="http://public@localhost/1", transport=Collect, before_send=before_send, default_integrations=False,
                release="ferry@2026.12.3", environment="production",
                event_scrubber=EventScrubber(denylist=DEFAULT_DENYLIST + ["pin2"]))

def login(email, password, pin2): raise MailDown(f"no mail to {email}")
def leave(): raise ClientDisconnect

for call in (lambda: login("mara@example.org", "secret!", "1234"), leave):
    with sentry_sdk.new_scope() as scope:                          # what the framework does for each request
        scope.set_tag("route", "/login"); scope.set_user({"id": "17"})
        sentry_sdk.add_breadcrumb(category="query", message="SELECT customer")
        try: call()
        except Exception as error: sentry_sdk.capture_exception(error)

print("events:", len(sent))
event = sent[0]; error = event["exception"]["values"][0]
print(error["type"], event["fingerprint"], event["release"], event["tags"], event["user"])
print("breadcrumbs:", [b["message"] for b in event["breadcrumbs"]["values"]])
print("variables of login:", error["stacktrace"]["frames"][-1]["vars"])
print("message:", error["value"], " <- the filter does not look into texts")
sentry_sdk.init()                                                  # switched off again`, out: `events: 1
MailDown ['mail-service-down'] ferry@2026.12.3 {'route': '/login'} {'id': '17'}
breadcrumbs: ['SELECT customer']
variables of login: {'email': "'mara@example.org'", 'password': '[Filtered]', 'pin2': '[Filtered]'}
message: no mail to mara@example.org  <- the filter does not look into texts
` }, { title: 'PYTHON', name: "rules.py", norun: true, src: `# ---- in the application ----
sentry_sdk.init(dsn=settings.sentry_dsn, release=os.environ["GIT_SHA"], environment=settings.environment,
                send_default_pii=False, before_send=before_send, ignore_errors=[ClientDisconnect],
                traces_sample_rate=0.0)                             # traces go to OpenTelemetry

@app.exception_handler(PaymentRefused)                             # expected: an answer, no event
async def refused(request, error): return JSONResponse({"error": "payment_refused"}, 402)

async def send_with_retries(mail):
    for attempt in range(5):
        try: return await post(mail)
        except ConnectionError as error:
            last = error; log.warning("mail_retry", attempt=attempt)
            await asyncio.sleep(2 ** attempt)
    sentry_sdk.capture_exception(last)                             # only when all attempts are used up

# ---- Prometheus: alert rules (YAML) ----
"""
- record: booking:errors:ratio_rate1h                              # the same for 5m, 30m, 6h
  expr: sum(rate(http_requests_total{route="/bookings",status="5xx"}[1h])) / sum(rate(http_requests_total{route="/bookings"}[1h]))
- alert: BookingBudgetBurnsFast
  expr: booking:errors:ratio_rate1h > 14.4 * 0.001 and booking:errors:ratio_rate5m > 14.4 * 0.001
  labels: {severity: page}
  annotations: {summary: "Bookings fail: 2 % of the budget in an hour", runbook: "https://wiki.example/booking-errors"}
- alert: NoBookings
  expr: sum(increase(bookings_total[1h])) == 0 and on() hour() > 7 < 20
  labels: {severity: page}
- alert: Heartbeat                                                 # always fires; a service outside rings if it stops
  expr: vector(1)
"""` }],
  quiz: [["By what does an error tracker group events by default?",["By the time","By the message with all numbers","By the type of the exception and the functions of your own code"],2,"Messages and line numbers change, so they would tear equal errors apart."],["Your SLO is 99.9 %, and at the moment 1.44 % of the requests fail. How high is the burn rate?",["1.44","14.4","0.0144"],1,"1.44 % divided by the permitted 0.1 %. After two days the budget would be gone."],["Which alarm may wake somebody at night?",["The error budget of the booking page burns 20 times too fast","CPU at 92 %","A new issue with one event"],0,"A symptom customers feel, urgent, and something can be done about it."]],
  cheat: ["Tracker: exceptions → issues with number, users, first/last seen, release, state.","Fingerprint: type + own functions. Steer it with exception classes or `scope.fingerprint = [\"{{ default }}\", x]`.","`sentry_sdk.init(dsn, release, environment, before_send, ignore_errors)`; no DSN: nothing is sent.","Expected failures are answers, not events. Every issue: repair, ignore with a limit, or assign.","Variables named `password`, `token` … are filtered, texts are not. `send_default_pii=False`, users as a number.","SLI = good / all. SLO 99.9 % in 30 days = 0.1 % budget = 43 minutes.","Burn rate = error share / permitted share. Page: > 14.4 over 1 h and 5 min, > 6 over 6 h and 30 min.","Alarms on symptoms, with a runbook. Also for silence: no bookings, no backup, no heartbeat."],
}),
/* == end error-tracking == */
};
