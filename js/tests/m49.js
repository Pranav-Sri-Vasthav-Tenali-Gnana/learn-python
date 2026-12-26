export default {
/* == structured-logging == */
'structured-logging': [
  ["m", "What is structured logging?", ["Each line is a record with named fields, usually JSON","Log files sorted by level in folders","Logging only by classes","Sentences with a fixed length"], 0, "The facts stay facts, and the store can be asked by field."],
  ["m", "Where does the value of `extra={\"booking_id\": 4711}` end up?", ["In `record.args`","As the attribute `booking_id` of the LogRecord","In the text of the message","In an environment variable"], 1, "The formatter has to write it, otherwise it stays invisible."],
  ["m", "Which key in `extra` raises a KeyError?", ["`customer`","`booking_id`","`name`","`amount`"], 2, "`name`, `args`, `message`, `module` … are already attributes of the record."],
  ["m", "Why is `log.info(f\"booking {id} saved\")` a bad habit?", ["f-strings are slower than `print`","`logging` cannot print f-strings","The level gets lost","Every message is a different text, so events cannot be counted or grouped"], 3, "The event should be constant, the values fields."],
  ["m", "What does `json.dumps(line, default=str)` prevent?", ["That a `UUID` or `datetime` in a field makes the log line fail","That lines become too long","That secrets are written","That keys are sorted"], 0, "Unknown types become text instead of a TypeError."],
  ["m", "What is a correlation id?", ["The primary key of the log table","An id that all lines of one request carry","The number of the process","A hash over the message"], 1, "It connects the lines of one request, also across services."],
  ["m", "Why a `ContextVar` and not a global variable for the request id?", ["It is faster","It can be used only once","Many requests run at the same time, and each must see its own value","Globals cannot hold text"], 2, "With a global, the last request would overwrite all others."],
  ["m", "What does an asyncio task get when it is created?", ["An empty context","The same context object as its creator","The context of the event loop at the start","A copy of the current context"], 3, "It inherits the id, and what it sets does not flow back."],
  ["m", "Lines from jobs in a `ThreadPoolExecutor` have no request id. What helps?", ["`pool.submit(copy_context().run, job)`","More threads","`logging.basicConfig(force=True)`","A lock around the logger"], 0, "`submit` does not copy the context, `asyncio.to_thread` does."],
  ["m", "Why reset the context variable at the end of a request?", ["To free memory","Otherwise later lines of the same thread carry the id of the previous request","`set` works only once","The formatter demands it"], 1, "A wrong id is worse than none."],
  ["m", "What does `log.bind(booking_id=4711)` do in structlog?", ["It changes the logger for all modules","It writes a line","It returns a new logger that adds this field to each line","It locks the booking"], 2, "The original stays unchanged, so nothing leaks."],
  ["m", "What is a processor in structlog?", ["A CPU core","A thread that writes files","A handler for errors","A function that receives the event dict and passes on a dict or, as the last one, text"], 3, "Time, level, redaction and rendering are all such functions."],
  ["m", "A token has been written into the logs. What is the most important step?", ["Replace the token","Delete the line in the store","Set the level to WARNING","Restart the service"], 0, "Logs are copied many times, so the token counts as known."],
  ["m", "A customer enters an invalid date, and the API answers 422. Which level fits?", ["ERROR","INFO, perhaps not a line of its own at all","CRITICAL","WARNING with an alert to the person on call"], 1, "The program works as it should. Errors are for things a person has to look at."],
  ["m", "What is a canonical log line?", ["The first line of the file","A line in the format of syslog","One line at the end of a request with all its important facts","A line without fields"], 2, "Route, status, duration, queries … stand together, no joining needed."],
  ["m", "Where should an exception be logged?", ["On each level it passes","Never, tracebacks are secret","Only in the database layer","Once, where it is handled"], 3, "Otherwise one error looks like many."],
  ["m", "How should a traceback appear in JSON logs?", ["As one field of one event, with the type as a second field","As one event per line","Not at all","As a separate file"], 0, "A collector that reads line by line would tear it apart otherwise."],
  ["m", "Why put a `QueueHandler` in front of a slow handler?", ["It compresses lines","The caller only puts the record into a queue, a thread of its own writes","It sorts by level","It removes doubles"], 1, "If stdout is blocked, the event loop does not stand still."],
  ["m", "Where should a service in a container write its logs?", ["Into a file in the container with rotation","Directly into the database","To stdout","By mail"], 2, "The platform collects them. Files in a container disappear with it."],
  ["m", "You keep every tenth successful request. By what do you decide?", ["By chance for each line","By the level","By the time of day","By the request id, so that a request is there completely or not at all"], 3, "Errors and slow requests are always kept."],
  ["o", `import logging
record = logging.makeLogRecord({"msg": "booking %s saved", "args": (4711,), "booking_id": 4711})
print(record.getMessage(), record.booking_id, record.msg)`, ["booking 4711 saved 4711 booking %s saved","booking %s saved 4711 booking %s saved","booking 4711 saved 4711 booking 4711 saved","AttributeError: booking_id"], 0, "The template stays in `msg`, the text is made by `getMessage()`, and extra keys are attributes."],
  ["o", `import logging
log = logging.getLogger("q.extra"); log.propagate = False
log.addHandler(logging.NullHandler()); log.setLevel("INFO")
def attempt(key):
    try: log.info("x", extra={key: 1}); return "ok"
    except KeyError: return "KeyError"
print([attempt(k) for k in ("name", "customer", "message", "args")])`, ["['ok', 'ok', 'ok', 'ok']","['KeyError', 'ok', 'KeyError', 'KeyError']","['KeyError', 'ok', 'ok', 'KeyError']","['KeyError', 'KeyError', 'KeyError', 'KeyError']"], 1, "Names of existing attributes, and also `message` and `asctime`, are refused."],
  ["o", `import contextvars
rid = contextvars.ContextVar("rid", default="-")
def inner():
    rid.set("r-2")
    return rid.get()
ctx = contextvars.copy_context()
print(rid.get(), ctx.run(inner), rid.get(), ctx[rid])`, ["- r-2 r-2 r-2","- r-2 - -","- r-2 - r-2","r-2 r-2 r-2 r-2"], 2, "`ctx.run` changes only the copy; the outer context keeps its default."],
  ["o", `import asyncio, contextvars
rid = contextvars.ContextVar("rid", default="-")
seen = []
async def request(name):
    rid.set(name)
    await asyncio.sleep(0)
    seen.append(rid.get())
await asyncio.gather(request("a"), request("b"))
print(seen, rid.get())`, ["['b', 'b'] b","['a', 'b'] b","['b', 'b'] -","['a', 'b'] -"], 3, "Each task has its own copy, and nothing flows back to the caller."],
  ["o", `import json, datetime
line = {"event": "saved", "day": datetime.date(2026, 12, 26), "ms": 38}
try: print(json.dumps(line))
except TypeError: print("lost,", json.dumps(line, default=str))`, ["lost, {\"event\": \"saved\", \"day\": \"2026-12-26\", \"ms\": 38}","{\"event\": \"saved\", \"day\": \"2026-12-26\", \"ms\": 38}","lost, {\"event\": \"saved\", \"day\": null, \"ms\": 38}","lost, {\"event\": \"saved\", \"day\": \"2026-12-26\", \"ms\": \"38\"}"], 0, "`default` is called only for types that JSON does not know; numbers stay numbers."],
  ["o", `import logging
calls = []
class Big:
    def __str__(self): calls.append(1); return "big"
log = logging.getLogger("q.lazy"); log.propagate = False
log.addHandler(logging.NullHandler()); log.setLevel("INFO")
log.debug("value %s", Big())
a = len(calls)
log.debug(f"value {Big()}")
print(a, len(calls))`, ["1 2","0 1","0 0","1 1"], 1, "With `%s` the text is never built, the f-string is built before the call."],
  ["o", `SECRET = {"password", "token"}
def clean(v):
    if isinstance(v, dict): return {k: "***" if k.lower() in SECRET else clean(x) for k, x in v.items()}
    if isinstance(v, list): return [clean(x) for x in v]
    return v
print(clean({"user": "mara", "auth": [{"Token": "abc", "ttl": 5}], "note": "token=abc"}))`, ["{'user': 'mara', 'auth': [{'Token': 'abc', 'ttl': 5}], 'note': 'token=abc'}","{'user': 'mara', 'auth': '***', 'note': '***'}","{'user': 'mara', 'auth': [{'Token': '***', 'ttl': 5}], 'note': 'token=abc'}","{'user': 'mara', 'auth': [{'Token': '***', 'ttl': 5}], 'note': '***'}"], 2, "Keys are found in any depth, but a secret inside a free text slips through."],
  ["o", `class Logger:
    def __init__(self, context=()): self.context = dict(context)
    def bind(self, **new): return Logger(self.context | new)
root = Logger()
a = root.bind(rid="r-1")
b = a.bind(booking=7, rid="r-2")
print(root.context, a.context, b.context)`, ["{'rid': 'r-2', 'booking': 7} {'rid': 'r-2', 'booking': 7} {'rid': 'r-2', 'booking': 7}","{} {'rid': 'r-2'} {'booking': 7, 'rid': 'r-2'}","{} {'rid': 'r-1'} {'booking': 7}","{} {'rid': 'r-1'} {'rid': 'r-2', 'booking': 7}"], 3, "Every bind makes a new logger. A key that exists keeps its place and gets the new value."],
  ["o", `import logging, io
out = io.StringIO()
parent, child = logging.getLogger("q.p"), logging.getLogger("q.p.c")
parent.propagate = False
for log in (parent, child): log.addHandler(logging.StreamHandler(out))
child.warning("saved")
child.propagate = False
child.warning("saved")
print(out.getvalue().split())`, ["['saved', 'saved', 'saved']","['saved', 'saved']","['saved', 'saved', 'saved', 'saved']","['saved']"], 0, "The first record goes to the own handler and to that of the parent: the usual reason for double lines."],
  ["o", `import logging
class Json(logging.Formatter):
    def format(self, record):
        return f"{record.levelname}|{record.exc_info[0].__name__ if record.exc_info else None}"
import io
out = io.StringIO(); h = logging.StreamHandler(out); h.setFormatter(Json())
log = logging.getLogger("q.exc"); log.propagate = False; log.addHandler(h)
try: 1 / 0
except ZeroDivisionError:
    log.error("a"); log.exception("b")
print(out.getvalue().split())`, ["['ERROR|ZeroDivisionError', 'ERROR|ZeroDivisionError']","['ERROR|None', 'ERROR|ZeroDivisionError']","['ERROR|None', 'CRITICAL|ZeroDivisionError']","['ERROR|None', 'ERROR|None']"], 1, "`exception` is `error` with `exc_info=True`. The level is the same."],
  ["o", `import zlib
def keep(request_id, every=4): return zlib.crc32(request_id.encode()) % every == 0
ids = [f"r-{n}" for n in range(1000)]
kept = {i for i in ids if keep(i)}
print(all(keep(i) for i in kept), any(keep(i) for i in ids if i not in kept), 200 < len(kept) < 300)`, ["True True True","False False True","True False True","True False False"], 2, "The decision depends only on the id, so all services and all lines of a request decide alike."],
  ["o", `import logging
class AddId(logging.Filter):
    def filter(self, record):
        record.rid = "r-1"
        return record.levelno >= logging.WARNING
import io
out = io.StringIO(); h = logging.StreamHandler(out)
h.addFilter(AddId()); h.setFormatter(logging.Formatter("%(rid)s:%(message)s"))
log = logging.getLogger("q.filter"); log.propagate = False; log.addHandler(h); log.setLevel("DEBUG")
log.info("a"); log.warning("b"); log.error("c")
print(out.getvalue().split())`, ["['r-1:a', 'r-1:b', 'r-1:c']","['b', 'c']","['r-1:a']","['r-1:b', 'r-1:c']"], 3, "A filter can add fields and also throw records away: a false result drops them."],
  ["t", "Why structured logs instead of readable sentences?", "The program has the facts as values: number of the booking, duration, status. A sentence destroys this structure, and later somebody needs regular expressions to recover it. With JSON fields the log store can filter, compare and count: all lines with booking_id 4711, all requests over two seconds, errors per version. The event name stays constant, so that alerts and groupings work. For people on a laptop one uses the same events with another renderer. The price is somewhat longer lines and the discipline to use the same field names and types in all services."],
  ["t", "How do you get the same request id into every line of a request?", "A middleware takes the id from a header such as X-Request-ID or traceparent, or generates one, and stores it in a ContextVar. A logging filter on the handler, or merge_contextvars in structlog, adds the value to each record, so libraries get it too. Every asyncio task has its own copy of the context, so parallel requests do not mix. For executors I pass copy_context().run, for queues and calls to other services I put the id into headers. At the end I reset the variable with its token and return the id to the client."],
  ["t", "Explain how a log call travels through the logging module.", "The logger first checks its effective level. If the level is enabled it creates a LogRecord with the message template, the arguments, the time, the place in the code and the keys of extra as attributes. The filters of the logger run, then the record goes to its handlers and, while propagate is true, to the handlers of all parent loggers. Each handler checks its own level and filters and asks its formatter for the text. So extra fields are visible only if the formatter writes them, and double lines mean that handlers sit on two levels of the tree."],
  ["t", "How do you keep secrets and personal data out of the logs?", "First by design: I log selected fields and never whole bodies, headers or objects. Second, a processor replaces values of suspicious keys such as password, token, authorization, also in nested structures. Third, types like SecretStr or dataclass fields with repr=False do not print themselves. I look at URLs with tokens in the query and at tracebacks with local variables, too. A test writes a known secret through the application and searches the output. If something has slipped through I replace the secret at once, because logs are copied to many places, and then I shorten the retention or delete."],
  ["t", "What is a canonical log line, and what is it good for?", "It is one line that is written at the end of each request and contains everything that characterises it: route, status, duration, customer, number of database queries, cache hits, version and error type. During the request the code only collects fields in a context. Most questions can then be answered by one query without joining lines, for example which customers see slow requests since the new version. It also reduces the volume, since ten small INFO lines can disappear. Other lines remain for warnings, errors and important business events within the request."],
  ["t", "Compare the standard library, python-json-logger and structlog.", "With the standard library I write a formatter of about fifteen lines; facts travel in extra, which is somewhat clumsy and refuses names such as name. python-json-logger is the same idea as a maintained package, with renaming and static fields, and needs no change to the calls. structlog turns the interface around: facts are keyword arguments, loggers can be bound, and a chain of processors builds the line, so redaction, context and rendering are simple functions that are easy to test. It can take in the lines of standard logging through ProcessorFormatter. For a small service the first two are enough."],
  ["t", "Logging makes your async service slow or even stops it. What can be the reason?", "A handler works synchronously: it takes a lock, formats and writes. If stdout is a pipe whose reader hangs, write blocks as soon as the buffer is full, and in an asyncio service this stops the event loop and all requests. The same happens with handlers that send over the network. The remedy is a QueueHandler, which only puts the record into a queue, and a QueueListener that writes in its own thread; with a bounded queue one has to decide whether to wait or to drop. Besides that I look at the volume, at f-strings for levels that are switched off, and at very large fields."],
  ["t", "Which levels do you use for what, and why does it matter?", "ERROR means that something failed for a customer and that a person should look at it. WARNING is for something unusual that was handled, for example a retry or a fallback. INFO is for business events and one line per request, DEBUG for details that are off in production but can be switched on while running. Invalid input of a customer is no error of the service. The distinction matters because alerts and the attention of people depend on it: if the error log is always full, nobody notices the new line that matters. So I regularly remove or repair the most frequent errors."],
  ["t", "How do you reduce the cost of logs without losing what matters?", "I start with one rich line per request instead of many, and drop health checks. Then I sample: all errors and all slow requests are kept, of the successful ones for example every tenth. The decision is made from a hash of the request or trace id, so a request is kept completely or not at all and all services decide alike. Whatever is only counted becomes a metric. Large fields are cut off, and the retention differs by kind: a few days for debug details, longer for audit events, which are never sampled. The sampling rate is written into the line, so that counts can be scaled up."],
  ["t", "How do you treat exceptions in logs?", "I log an exception once, at the place where it is handled, for example in the error handler of the framework, with log.exception or exc_info=True. The traceback becomes one field of the JSON line and the type a second one, so that I can count by type. In the layers in between I add knowledge to the exception, with raise … from error, attributes or add_note, instead of logging and raising again, which would produce the same error several times. For places nobody waits for, like background tasks and threads, I install the exception handler of the loop and threading.excepthook. Expected errors, such as a declined card, are events and not exceptions with a traceback."],
  ["c", "A JSON formatter", "Write `JsonFormatter(logging.Formatter)`. `format(record)` returns one line of JSON with the keys `level` (lower case), `logger`, `event` (the finished message), then all fields from `extra` in their order. If there is `exc_info`, add `error_type` (name of the class) and `exception` (the full text of the traceback). Types unknown to JSON become text by `str`. Keep umlauts readable (`ensure_ascii=False`).", `import json, logging

class JsonFormatter(logging.Formatter):
    def format(self, record):
        return json.dumps({"event": record.msg})`, `import datetime, json, logging
def make(level="INFO", msg="saved", args=(), exc=None, **extra):
    record = logging.LogRecord("ferry", getattr(logging, level), "x.py", 1, msg, args, exc)
    vars(record).update(extra); return record
f = JsonFormatter()
assert json.loads(f.format(make())) == {"level": "info", "logger": "ferry", "event": "saved"}
line = json.loads(f.format(make("WARNING", "try %d", (2,), booking_id=7, day=datetime.date(2026, 12, 26))))
assert line == {"level": "warning", "logger": "ferry", "event": "try 2", "booking_id": 7, "day": "2026-12-26"}
assert list(line) == ["level", "logger", "event", "booking_id", "day"], "order"
assert "Zürich" in f.format(make(city="Zürich"))
try: {}["ship"]
except KeyError as e: record = make("ERROR", "failed", exc=(type(e), e, e.__traceback__))
text = f.format(record)
assert "\\n" not in text, "one line"
line = json.loads(text)
assert line["error_type"] == "KeyError" and line["exception"].startswith("Traceback") and line["exception"].endswith("KeyError: 'ship'")
assert "exc_info" not in line and "exc_text" not in line and "args" not in line`, `import json, logging

STANDARD = set(vars(logging.makeLogRecord({}))) | {"message", "asctime"}

class JsonFormatter(logging.Formatter):
    def format(self, record):
        line = {"level": record.levelname.lower(), "logger": record.name, "event": record.getMessage()}
        line |= {k: v for k, v in vars(record).items() if k not in STANDARD}
        if record.exc_info:
            line["error_type"] = record.exc_info[0].__name__
            line["exception"] = self.formatException(record.exc_info)
        return json.dumps(line, default=str, ensure_ascii=False)`],
  ["c", "A chain of processors", "Write `Log(processors, context=None)`. `bind(**fields)` returns a new `Log`, `unbind(*names)` a new one without these fields (unknown names are ignored); the original never changes. `info(event, **fields)`, `warning`, `error` build `{\"event\": event, \"level\": level}` plus the context plus the fields of the call (these win), pass the dict through all processors (`f(line) -> line`) and return the result. If a processor raises `Drop`, the call returns None. A processor must not be able to change the context of the logger.", `class Drop(Exception): pass

class Log:
    def __init__(self, processors, context=None):
        self.processors, self.context = processors, context or {}
    def bind(self, **fields):
        self.context.update(fields)
        return self
    def info(self, event, **fields):
        return {"event": event}`, `seen = []
def note(line): seen.append(line["event"]); return line
def no_health(line):
    if line.get("route") == "/health": raise Drop
    return line
def spoil(line): line["tags"].append("x") if "tags" in line else None; line["extra"] = 1; return line
root = Log([no_health, note])
a = root.bind(rid="r-1"); b = a.bind(booking=7)
assert root.info("start") == {"event": "start", "level": "info"}
assert a.info("x") == {"event": "x", "level": "info", "rid": "r-1"}
assert b.error("y", booking=8) == {"event": "y", "level": "error", "rid": "r-1", "booking": 8}, "the call wins"
assert b.warning("z")["booking"] == 7 and b.warning("z")["level"] == "warning"
assert b.unbind("rid", "nothing").info("u") == {"event": "u", "level": "info", "booking": 7} and "rid" in b.info("v")
seen.clear()
assert a.info("h", route="/health") is None and seen == [], "later processors do not run"
assert Log([str.upper if False else (lambda line: "TEXT")]).info("x") == "TEXT", "the last one may return text"
c = Log([spoil], {"tags": ["t"]})
c.info("1"); assert c.info("2") == {"event": "2", "level": "info", "tags": ["t", "x"], "extra": 1}, "context stays clean"`, `import copy

class Drop(Exception): pass

class Log:
    def __init__(self, processors, context=None):
        self.processors, self.context = processors, dict(context or {})

    def bind(self, **fields):
        return Log(self.processors, self.context | fields)

    def unbind(self, *names):
        return Log(self.processors, {k: v for k, v in self.context.items() if k not in names})

    def _log(self, level, event, fields):
        line = {"event": event, "level": level, **copy.deepcopy(self.context), **fields}
        try:
            for process in self.processors:
                line = process(line)
        except Drop:
            return None
        return line

    def info(self, event, **fields): return self._log("info", event, fields)
    def warning(self, event, **fields): return self._log("warning", event, fields)
    def error(self, event, **fields): return self._log("error", event, fields)`],
  ["c", "The id of the request", "Write the decorator `with_request_id(handler)` for async handlers `handler(headers) -> dict` (the response headers). It takes the id from `headers[\"x-request-id\"]`, or from `new_id()` if the header is missing, empty, or longer than 64 characters. While the handler runs, `current_id()` returns it, also in tasks that the handler starts. The response gets the header `x-request-id`. Afterwards, also after an exception, `current_id()` in the caller is what it was before (`None` at the start).", `from contextvars import ContextVar

_id = None
def current_id(): return _id

def with_request_id(handler, new_id=lambda: "new"):
    async def wrapped(headers):
        global _id
        _id = headers.get("x-request-id")
        return await handler(headers)
    return wrapped`, `import asyncio
seen = []
async def deep(): await asyncio.sleep(0); seen.append(current_id())
async def handler(headers):
    await asyncio.sleep(0)
    await asyncio.gather(deep(), deep())
    if headers.get("fail"): raise ValueError
    return {"content-type": "text/plain"}
numbers = iter(["n1", "n2", "n3"])
h = with_request_id(handler, lambda: next(numbers))
assert await h({"x-request-id": "r-1"}) == {"content-type": "text/plain", "x-request-id": "r-1"}
assert seen == ["r-1", "r-1"] and current_id() is None
seen.clear()
answers = await asyncio.gather(h({"x-request-id": "a"}), h({"x-request-id": "b"}))
assert sorted(seen) == ["a", "a", "b", "b"] and [a["x-request-id"] for a in answers] == ["a", "b"]
assert (await h({}))["x-request-id"] == "n1" and (await h({"x-request-id": ""}))["x-request-id"] == "n2"
assert (await h({"x-request-id": "x" * 65}))["x-request-id"] == "n3" and (await h({"x-request-id": "x" * 64}))["x-request-id"] == "x" * 64
try: await h({"x-request-id": "r-9", "fail": "1"})
except ValueError: pass
assert current_id() is None, "reset after an exception too"`, `from contextvars import ContextVar

_id = ContextVar("request_id", default=None)
def current_id(): return _id.get()

def with_request_id(handler, new_id=lambda: "new"):
    async def wrapped(headers):
        rid = headers.get("x-request-id", "")
        if not rid or len(rid) > 64:
            rid = new_id()
        token = _id.set(rid)
        try:
            response = await handler(headers)
        finally:
            _id.reset(token)
        return {**response, "x-request-id": rid}
    return wrapped`],
],
/* == end structured-logging == */
/* == metrics-python == */
'metrics-python': [
  ["m", "Which question do metrics answer better than logs?", ["What did customer 4711 do?","How many requests failed per minute in the last month?","What was the traceback?","Which SQL ran in this request?"], 1, "Metrics are numbers over time at a constant price. Single cases are found in logs and traces."],
  ["m", "How does Prometheus usually get the numbers?", ["It fetches `/metrics` from each instance at fixed intervals","The service sends every `inc()` by HTTP","It reads the log files","By a message queue"], 0, "Pull: the service only adds up in memory."],
  ["m", "Which type fits the number of requests since the start?", ["Gauge","Info","Counter","Enum"], 2, "It only rises. The speed is calculated with `rate`."],
  ["m", "Which type fits the length of a queue?", ["Counter","Histogram","Summary","Gauge"], 3, "It rises and falls, it is a state."],
  ["m", "A counter falls from 160 to 20. What does `rate()` conclude?", ["An error in the data, it returns nothing","The process was restarted, and the 20 count in full","140 events were taken back","It uses the mean"], 1, "Counters never fall otherwise."],
  ["m", "Why `sum(rate(x_total[5m]))` and not `rate(sum(x_total)[5m:])`?", ["Restarts of single instances can only be recognised before the sum","It is only a matter of style","`sum` works only on gauges","`rate` needs labels"], 0, "After the sum a restart looks like a huge jump."],
  ["m", "What does the bucket `le=\"0.5\"` of a histogram contain?", ["All values between the previous limit and 0.5","Exactly the values 0.5","All values up to and including 0.5","The mean of the values below 0.5"], 2, "Buckets are cumulative in the output."],
  ["m", "How exact is a percentile from a classic histogram?", ["Exact to the millisecond","It is always too low","Exact if there are over 1,000 values","At most as exact as the width of the bucket in which it lies"], 3, "An even spread within the bucket is assumed."],
  ["m", "Two instances have a p99 of 0.1 s and 9 s. How do you get the p99 of both?", ["By the mean of the two","By adding the buckets of both and estimating from them","By the maximum","By adding the two"], 1, "Percentiles cannot be averaged."],
  ["m", "You promise “99 % below 300 ms”. What does that mean for the buckets?", ["Nothing","There must be a hundred of them","0.3 should be one of the limits","The highest limit must be 0.3"], 2, "Then the share below 0.3 s is an exact number."],
  ["m", "Which label creates a cardinality problem?", ["`method`","`region`","`status_class`","`user_id`"], 3, "Each value is a time series of its own, in the memory of Prometheus and of your service."],
  ["m", "Which value for the label `route` is right for the request `/bookings/4711?lang=de`?", ["`/bookings/{id}`","`/bookings/4711`","`/bookings/4711?lang=de`","`4711`"], 0, "The template has few values, the path has as many as there are bookings."],
  ["m", "What does RED stand for?", ["Read, Execute, Delete","Rate, Errors, Duration","Retry, Escalate, Drop","Requests, Events, Data"], 1, "The three basic numbers for everything that answers requests."],
  ["m", "Why does the client raise `Duplicated timeseries in CollectorRegistry`?", ["Two threads count at the same time","A label has the same value twice","A metric with the same name was created a second time","Prometheus asked twice"], 2, "Create metrics once at module level. In tests use a registry of their own."],
  ["m", "Four Gunicorn workers without multiprocess mode. What does Prometheus see?", ["The sum of the four","Always the first worker","An error","The numbers of whichever worker happens to answer"], 3, "The value jumps back and forth, and `rate` believes in restarts."],
  ["m", "What does the multiprocess mode of the Python client need?", ["The variable `PROMETHEUS_MULTIPROC_DIR` with an empty directory","A Redis server","The Pushgateway","One port per label"], 0, "Each process writes files there, and a collector adds them up."],
  ["m", "Which `multiprocess_mode` fits a gauge “requests in progress”?", ["`max`","`livesum`","`min`","`mostrecent`"], 1, "The sum over the processes that are alive."],
  ["m", "A nightly job should be watched. What do you export?", ["Its age in seconds as a gauge that the job updates","The number of its lines of code","The time stamp of its last success","Only its failures"], 2, "`time() - timestamp` also grows when the job is never started."],
  ["m", "What is the Pushgateway for?", ["For all services, so that pull is not needed","For storing logs","For alarms","For short jobs that are gone before Prometheus asks"], 3, "It keeps old values, so it does not suit services with many instances."],
  ["m", "98 requests take 20 ms, two take 5 s. What is true?", ["The mean is about 120 ms, a duration that no request had","The median is 120 ms","p99 is 20 ms","The mean shows the usual case"], 0, "Median 20 ms, p99 5 s."],
  ["o", `from bisect import bisect_left
limits = [0.1, 0.5, 1.0, float("inf")]
counts = [0] * 4
for v in (0.05, 0.1, 0.3, 0.5, 0.7, 9): counts[bisect_left(limits, v)] += 1
cumulative = [sum(counts[:i + 1]) for i in range(4)]
print(counts, cumulative)`, ["[1, 2, 2, 1] [1, 3, 5, 6]","[2, 2, 1, 1] [2, 4, 5, 6]","[2, 2, 1, 1] [6, 4, 2, 1]","[2, 4, 5, 6] [2, 2, 1, 1]"], 1, "`le` means less or equal: 0.1 and 0.5 still belong to their own bucket."],
  ["o", `def increase(xs): return sum(b - a if b >= a else b for a, b in zip(xs, xs[1:]))
print(increase([100, 160, 20, 50]), increase([5, 5, 5]), increase([7]))`, ["110 0 0","-50 0 7","50 0 0","90 5 7"], 0, "60, then a restart (20), then 30."],
  ["o", `def increase(xs): return sum(b - a if b >= a else b for a, b in zip(xs, xs[1:]))
a, b = [100, 160, 220], [900, 960, 20]
print(increase(a) + increase(b), increase([x + y for x, y in zip(a, b)]))`, ["200 200","200 -760","200 360","1080 360"], 2, "Summed first: 1000, 1120, 240. The fall counts as a restart with 240, although one instance never stopped."],
  ["o", `def quantile(q, buckets):
    rank, low, before = q * buckets[-1][1], 0, 0
    for limit, n in buckets:
        if n >= rank: return low + (limit - low) * (rank - before) / (n - before)
        low, before = limit, n
b = [(0.1, 60), (0.5, 90), (1.0, 100)]
print([round(quantile(q, b), 3) for q in (0.3, 0.75, 0.95)])`, ["[0.1, 0.5, 1.0]","[0.03, 0.375, 0.95]","[0.05, 0.5, 0.75]","[0.05, 0.3, 0.75]"], 3, "Rank 30 is half of the first 60; 75 is half of 60 … 90; 95 is half of 90 … 100."],
  ["o", `times = [20] * 98 + [5000] * 2
mean = sum(times) / len(times)
print(round(mean, 1), sorted(times)[50], sorted(times)[98], times.count(round(mean)))`, ["119.6 20 5000 0","119.6 119 5000 0","20.0 20 20 98","2510.0 20 5000 0"], 0, "The mean is a value that never occurred."],
  ["o", `series = set()
for customer in range(1000):
    for status in ("ok", "failed"):
        series.add(("bookings_total", customer, status))
        series.add(("bookings_by_class_total", customer % 3, status))
print(len(series), len({s for s in series if s[0] == "bookings_by_class_total"}))`, ["4000 2000","2006 6","2000 6","1003 3"], 1, "1,000 × 2 series for the id, but only 3 × 2 for the class."],
  ["o", `from collections import defaultdict
class Counter:
    def __init__(self): self.values = defaultdict(int)
    def inc(self, n=1, **labels): self.values[tuple(sorted(labels.items()))] += n
c = Counter()
c.inc(route="a", status="ok"); c.inc(status="ok", route="a"); c.inc(route="a", status="OK")
print(len(c.values), max(c.values.values()))`, ["3 1","1 3","2 2","2 1"], 2, "The order of the labels does not matter, but `ok` and `OK` are two series."],
  ["o", `def share_ok(buckets, limit): return dict(buckets)[limit] / buckets[-1][1]
b = [(0.1, 700), (0.3, 985), (1.0, 998), (float("inf"), 1000)]
print(share_ok(b, 0.3), share_ok(b, 0.3) >= 0.99, b[-1][1] - b[-2][1])`, ["0.985 True 2","0.7 False 2","0.285 False 998","0.985 False 2"], 3, "98.5 % are below 0.3 s, so the promise of 99 % is broken. Two took longer than 1 s."],
  ["o", `running, seen = 0, []
from contextlib import contextmanager
@contextmanager
def track():
    global running
    running += 1
    try: yield
    finally: running -= 1
for bad in (False, True):
    try:
        with track():
            seen.append(running)
            if bad: raise ValueError
    except ValueError: pass
print(seen, running)`, ["[1, 1] 0","[1, 2] 1","[1, 1] 1","[1, 2] 0"], 0, "`finally` counts down after an exception as well."],
  ["o", `p_slow = 0.02
for calls in (1, 10, 50):
    print(f"{1 - (1 - p_slow) ** calls:.0%}", end=" ")`, ["2% 20% 100%","2% 18% 64%","2% 2% 2%","98% 82% 36%"], 1, "The more calls a page makes, the more surely it meets the slow end."],
  ["o", `last_success, now = 1_000_000, 1_000_000 + 26 * 3600 + 1
def alarm(now, last, limit_hours=26): return now - last > limit_hours * 3600
print(alarm(now, last_success), alarm(now - 1, last_success), alarm(now, now))`, ["True True False","False False False","True False False","True True True"], 2, "Exactly 26 hours are still allowed."],
  ["o", `workers = [120, 95, 131, 122]
def increase(xs): return sum(b - a if b >= a else b for a, b in zip(xs, xs[1:]))
print(increase(workers), sum(workers))`, ["2 468","27 468","468 468","253 468"], 3, "95 (taken as a restart) + 36 + 122 (a restart again). Nothing of that happened."],
  ["t", "Explain counter, gauge and histogram with an example for each.", "A counter only rises, for example requests or failed mails; the absolute value matters little, and rate() gives the speed and recognises restarts. A gauge is a state that rises and falls, for example the length of a queue, connections in use or the time stamp of the last successful backup. A histogram counts observations in buckets with fixed limits and also keeps the sum and the number, for example the duration of requests; from it one gets the share below a limit, the mean and an estimate of percentiles. The buckets are counters, so they can be added over instances and used with rate()."],
  ["t", "Why must percentiles not be averaged?", "A percentile describes the position in one distribution and does not contain how many values stand behind it or what the rest looks like. If instance A has 9,900 requests with a p99 of 0.1 s and B has 100 with 9 s, the mean of 4.55 s describes nobody; the p99 of all requests is 0.1 s. The same is true for hourly percentiles of a day. The right way is to add up the buckets of the histogram over all instances or hours, since they are counters, and to calculate the percentile once from the sum. This is the reason to prefer histograms to summaries."],
  ["t", "What is cardinality, and how do you keep it small?", "Cardinality is the number of time series: every combination of label values is one, and with histograms it is multiplied by the number of buckets. Prometheus keeps the active series in memory, so a label with user ids can bring it down, and the memory of the service grows too. I only allow labels with few values known beforehand: method, route template instead of the path, class of the status, region. Unknown routes get one common value. Ids go into logs and traces. In addition I look at the top metrics by series regularly and set a sample_limit for each scrape."],
  ["t", "How do you choose the buckets of a histogram?", "I begin with the question. If there is a promise such as 99 % below 300 ms, then 0.3 must be a limit, because the share below a limit is exact while everything between two limits is an estimate. Around it I put about ten limits that cover the usual range, closer together where decisions are made. The default limits from 5 ms to 10 s suit web requests, but not jobs that take minutes or sizes in bytes. Each bucket multiplies the number of series, so I do not take fifty. Changing them later makes old and new data hard to compare. Native histograms solve much of that, where they are supported."],
  ["t", "What do you measure for a new web service?", "First RED for each route: rate, errors and duration, with one histogram in a middleware that has the labels route template, method and status class. Then USE for the resources that can run out: connection pool, thread pool, queues, memory, each with how full it is and how many are waiting. For calls to other services I measure the same as for my own routes, so I can see who is slow. And a few business numbers such as bookings per minute, since they show errors that are technically invisible. Finally the version as an info metric, to connect changes in the curves with deployments."],
  ["t", "Your service runs with four Gunicorn workers, and the curves are nonsense. Why?", "Each worker is a process with its own memory, so there are four independent counters. A scrape is answered by any one of them, the value jumps up and down, and rate() takes each fall for a restart. The Python client has a multiprocess mode for this: PROMETHEUS_MULTIPROC_DIR points to a directory that is emptied at the start, each process writes its values into files, and /metrics uses a MultiProcessCollector that adds them up. Gauges need a multiprocess_mode, and child_exit must call mark_process_dead. The alternative is one process per container and more replicas, so that each has its own address."],
  ["t", "Pull or push: what are the arguments?", "With pull Prometheus fetches the numbers. The service does not need to know where its monitoring is, does not suffer when it is down, and an instance that does not answer is noticed at once by up == 0. Everybody can look at the page with a browser. The limits are jobs shorter than the interval and programs behind a firewall. Push, as with OpenTelemetry, StatsD or a gateway, suits those, and serverless functions, but one needs a receiver that can stand the load, and silence can mean that all is well or that the program is dead. The Pushgateway is only meant for batch jobs, since it keeps old values."],
  ["t", "How do you monitor a nightly batch job?", "The most important number is the time stamp of the last success, set at the very end. The alarm compares it with the current time, for example more than 26 hours, and so it finds all cases: the job failed, hangs, was never started, or the machine is gone. In addition I export the duration and the number of processed rows, because a job that succeeds with zero rows is often broken as well. As the job is short I send this through the Pushgateway or write it into a file for the node exporter. An alarm only on failures would miss the job that never ran."],
  ["t", "How do metrics, logs and traces work together?", "A metric tells me that something is wrong and how much: the error rate rises since 21:58. It is cheap and complete, so alarms are built on it. A trace shows for one request where the time went and which service failed. The logs give the details of single events, with the message, the ids and the traceback. The bridges are common fields: the trace id stands in each log line, an exemplar attaches a trace id to a histogram bucket, and names such as service, route and version are the same everywhere. So one goes from the alarm to the trace and from there to the lines in a few clicks."],
  ["t", "What are typical mistakes when instrumenting a service?", "Labels with ids or raw paths, which blow up the number of series. Rates or errors in the last minute calculated in the program as a gauge, which loses events between two scrapes. Means instead of percentiles, or percentiles averaged over instances. Default buckets for jobs that run for minutes. Metrics created inside functions, which gives duplicated time series. A counter that appears only with the first error, so that the first rise is missing: initialise known label values with 0. Forgetting the multiprocess mode. And measuring everything without a question behind it, so that nobody finds what matters."],
  ["c", "A registry with text output", "Write `Registry` with `counter(name, labels=())`. It returns an object with `inc(n=1, **labels)`; a negative `n`, or label names other than the declared ones, raise ValueError, and so does a second `counter` with the same name. `text()` returns the lines joined by `\\n`: for each counter in order of creation `# TYPE <name>_total counter`, then its series sorted by label values: `<name>_total{a=\"1\",b=\"2\"} 3`, labels in the declared order, without braces if there are none. A counter without labels appears with 0 from the start. In values, `\\` becomes `\\\\`, `\"` becomes `\\\"`, a line break `\\n` (two characters).", `class Registry:
    def counter(self, name, labels=()):
        return self
    def inc(self, n=1, **labels):
        pass
    def text(self):
        return ""`, `def bad(f):
    try: f()
    except ValueError: return True
    return False
r = Registry()
mails = r.counter("mails", ["result", "lang"])
plain = r.counter("starts")
assert r.text() == "# TYPE mails_total counter\\n# TYPE starts_total counter\\nstarts_total 0"
mails.inc(result="ok", lang="de"); mails.inc(2, lang="de", result="ok"); mails.inc(result="failed", lang="en"); plain.inc()
assert r.text().split("\\n") == ["# TYPE mails_total counter", 'mails_total{result="failed",lang="en"} 1',
    'mails_total{result="ok",lang="de"} 3', "# TYPE starts_total counter", "starts_total 1"]
assert bad(lambda: mails.inc(-1, result="ok", lang="de")), "only up"
assert bad(lambda: mails.inc()) and bad(lambda: mails.inc(result="ok")) and bad(lambda: plain.inc(x=1))
assert bad(lambda: r.counter("mails")), "duplicate"
q = Registry(); q.counter("x", ["v"]).inc(v='a"b\\\\c\\nd')
assert q.text().split("\\n")[1] == 'x_total{v="a\\\\"b\\\\\\\\c\\\\nd"} 1'`, `class Counter:
    def __init__(self, name, labels):
        self.name, self.labels, self.values = name, tuple(labels), {}
        if not self.labels:
            self.values[()] = 0

    def inc(self, n=1, **labels):
        if n < 0:
            raise ValueError("counters only go up")
        if set(labels) != set(self.labels):
            raise ValueError("wrong labels")
        key = tuple(str(labels[k]) for k in self.labels)
        self.values[key] = self.values.get(key, 0) + n

    def lines(self):
        yield f"# TYPE {self.name}_total counter"
        for key in sorted(self.values):
            inner = ",".join(f'{k}="{escape(v)}"' for k, v in zip(self.labels, key))
            yield f"{self.name}_total" + (f"{{{inner}}}" if inner else "") + f" {self.values[key]}"

def escape(v):
    return v.replace("\\\\", "\\\\\\\\").replace('"', '\\\\"').replace("\\n", "\\\\n")

class Registry:
    def __init__(self):
        self.metrics = {}

    def counter(self, name, labels=()):
        if name in self.metrics:
            raise ValueError("duplicate " + name)
        self.metrics[name] = Counter(name, labels)
        return self.metrics[name]

    def text(self):
        return "\\n".join(line for m in self.metrics.values() for line in m.lines())`],
  ["c", "Percentiles from buckets", "Write `merge(*histograms)` and `quantile(q, histogram)`. A histogram is a dict from the upper limit to the **cumulative** number, with `float(\"inf\")` as the last limit. `merge` adds histograms with the same limits (otherwise ValueError). `quantile` works like Prometheus: rank = q × number; take the first bucket whose number is at least the rank and go in a straight line between its lower limit (0 for the first) and its upper limit. If it lies in the last bucket, return the highest finite limit. Without observations return None.", `def merge(*histograms):
    return histograms[0]

def quantile(q, histogram):
    return max(histogram)`, `INF = float("inf")
h = {0.1: 60, 0.5: 90, 1.0: 100, INF: 100}
assert round(quantile(0.95, h), 6) == 0.75 and round(quantile(0.3, h), 6) == 0.05 and round(quantile(0.6, h), 6) == 0.1
assert quantile(0.99, {0.1: 50, 10.0: 60, INF: 100}) == 10.0, "in +Inf: the highest finite limit"
assert quantile(0.5, {0.1: 0, INF: 0}) is None
assert round(quantile(0.5, {INF: 10, 1.0: 10, 0.5: 0}), 6) == 0.75, "order of the dict does not matter"
a, b = {0.1: 9900, 1.0: 9900, 10.0: 9900, INF: 9900}, {0.1: 0, 1.0: 0, 10.0: 100, INF: 100}
m = merge(a, b)
assert m == {0.1: 9900, 1.0: 9900, 10.0: 10000, INF: 10000} and a[INF] == 9900, "inputs unchanged"
assert round(quantile(0.99, m), 6) == 0.1 and (quantile(0.99, a) + quantile(0.99, b)) / 2 > 4
assert merge(a) == a and merge(a) is not a
try: merge(a, {0.1: 1, INF: 1})
except ValueError: pass
else: assert False, "different limits"`, `def merge(*histograms):
    if any(set(h) != set(histograms[0]) for h in histograms):
        raise ValueError("different limits")
    return {limit: sum(h[limit] for h in histograms) for limit in sorted(histograms[0])}

def quantile(q, histogram):
    buckets = sorted(histogram.items())
    total = buckets[-1][1]
    if not total:
        return None
    rank, low, before = q * total, 0, 0
    for limit, n in buckets:
        if n >= rank and n > before:
            if limit == float("inf"):
                return low
            return low + (limit - low) * (rank - before) / (n - before)
        low, before = limit, n`],
  ["c", "A guard against too many series", "Write `Guarded(allowed, limit=100)` for label values. `allowed` is a dict from the label name to the set of allowed values, or to None if any value may come. `clean(**labels)` returns the dict of labels with which you may count: a value that is not allowed becomes `\"other\"`. For labels with None at most `limit` different values per label are let through, in the order of their arrival; every further new one becomes `\"other\"`, known ones stay. Values are turned into text. An unknown label name raises KeyError. `dropped` counts how many values were replaced.", `class Guarded:
    def __init__(self, allowed, limit=100):
        self.allowed, self.limit, self.dropped = allowed, limit, 0
    def clean(self, **labels):
        return labels`, `g = Guarded({"method": {"GET", "POST"}, "route": None, "status": {"2xx", "5xx"}}, limit=2)
assert g.clean(method="GET", route="/a", status="2xx") == {"method": "GET", "route": "/a", "status": "2xx"} and g.dropped == 0
assert g.clean(method="BREW", route="/b") == {"method": "other", "route": "/b"} and g.dropped == 1
assert g.clean(route="/c") == {"route": "other"} and g.clean(route="/d") == {"route": "other"} and g.dropped == 3
assert g.clean(route="/a") == {"route": "/a"} and g.clean(route="/b") == {"route": "/b"} and g.dropped == 3
try: g.clean(user_id=7)
except KeyError: pass
else: assert False, "undeclared label"
h = Guarded({"a": None, "b": None}, limit=1)
assert h.clean(a=1, b=2) == {"a": "1", "b": "2"} and h.clean(a=2, b=2) == {"a": "other", "b": "2"}, "a limit per label"
assert h.clean(a="other") == {"a": "other"}
many = Guarded({"path": None}, limit=50)
assert len({many.clean(path=f"/bookings/{n}")["path"] for n in range(10_000)}) == 51 and many.dropped == 9_950`, `class Guarded:
    def __init__(self, allowed, limit=100):
        self.allowed, self.limit, self.dropped = allowed, limit, 0
        self.seen = {name: set() for name, values in allowed.items() if values is None}

    def clean(self, **labels):
        return {name: self._one(name, str(value)) for name, value in labels.items()}

    def _one(self, name, value):
        values = self.allowed[name]
        if values is not None:
            ok = value in values
        else:
            seen = self.seen[name]
            ok = value in seen or len(seen) < self.limit
            if ok:
                seen.add(value)
        if ok:
            return value
        self.dropped += 1
        return "other"`],
],
/* == end metrics-python == */
/* == opentelemetry-python == */
'opentelemetry-python': [
  ["m", "What does a trace show?", ["The mean of all requests","The steps of one single request with their durations, across services","All log lines of a day","The use of the CPU"], 1, "It answers where the time went."],
  ["m", "What do all spans of a request have in common?", ["The trace id","The span id","The parent id","The name"], 0, "By the trace id the backend collects them."],
  ["m", "Who builds the tree of a trace?", ["The first service","The root span, which contains its children","The exporter in each service","The backend, from the parent ids"], 3, "Each span is sent alone and knows only its parent."],
  ["m", "How does a span find its parent within a process?", ["By the stack of the interpreter","By a parameter","By a context variable with the current span","By the name of the function"], 2, "So it works across libraries and in asyncio tasks."],
  ["m", "What is the difference between `start_span` and `start_as_current_span`?", ["Only the second makes the span the parent of those that follow","The first is for asyncio","The second sends at once","None"], 0, "With `start_span` alone the trace becomes flat."],
  ["m", "What are the parts of `traceparent`?", ["Service, host, port, time","Version, trace id, id of the calling span, flags","User, session, signature","Trace id and duration"], 1, "`00-<32 hex>-<16 hex>-01`."],
  ["m", "What does the last part `01` of `traceparent` say?", ["Version 1","The first span","An error occurred","The trace is being sampled, that is recorded"], 3, "With `00` the callee should not record either."],
  ["m", "A service receives an invalid `traceparent`. What should it do?", ["Answer with 400","Repair it","Ignore it and begin a new trace","Switch off tracing"], 2, "Observation must never break the request."],
  ["m", "What does `opentelemetry-instrument uvicorn app:app` do?", ["It starts the program with ready-made spans for the libraries it uses","It translates the program to C","It installs a backend","It writes spans around each function"], 0, "Your own functions remain invisible."],
  ["m", "Why is the setting `OTEL_SERVICE_NAME` so important?", ["Without it nothing starts","It is the password","It sets the port","Otherwise all services are called `unknown_service`"], 3, "It is the first thing by which one filters."],
  ["m", "Which span name is good?", ["`GET /bookings/4711`","`GET /bookings/{id}`","`request of Mara at 22:14`","`4711`"], 1, "Few variants in the name, details as attributes."],
  ["m", "You catch an exception within a span. What does the span know of it?", ["Everything, by itself","Only the type","Nothing, unless you call `record_exception` and `set_status`","The span is thrown away"], 2, "Automatically it is recorded only when it leaves the `with` block."],
  ["m", "A worker processes 100 messages in one go. How is that shown?", ["A span with links to the 100 traces","A span with 100 parents","100 roots without connection","It cannot be shown"], 0, "A span has at most one parent. Links refer to others."],
  ["m", "The trace shows 200 bars `SELECT … WHERE id = ?`, one after the other. What is it?", ["A deadlock","Good caching","The N+1 problem","Too few connections"], 2, "One query with a join, or eager loading, replaces them."],
  ["m", "What is head sampling?", ["Keeping the first requests of the day","Deciding at the start of the trace whether it is recorded","Shortening attributes","Keeping only root spans"], 1, "Cheap, but errors that come later are not known yet."],
  ["m", "Why does `TraceIdRatioBased` decide by the trace id and not by chance?", ["Because it is faster","Because chance is not allowed","So that errors are kept","So that all services come to the same decision for a trace"], 3, "Otherwise there would be traces with holes."],
  ["m", "What does `ParentBased(…)` add?", ["If the caller has already decided, the decision is taken over","It keeps only spans with a parent","It doubles the rate","It keeps all errors"], 0, "The flag in `traceparent` carries the decision."],
  ["m", "What does tail sampling cost?", ["Nothing","It loses all errors","It needs a second trace id","All spans must be sent, and the collector needs memory for open traces"], 3, "In return the rules know the result of the request."],
  ["m", "A script of two seconds sends no spans. Why?", ["Scripts cannot be traced","`BatchSpanProcessor` waits for the next packet; `provider.shutdown()` is missing","The trace id is missing","`traceparent` is missing"], 1, "At the end the queue has to be emptied."],
  ["m", "Why is a collector put between the services and the vendor?", ["OpenTelemetry demands it","It calculates metrics faster than Python","It buffers, repeats, filters, samples, and one can change the vendor in one place","It replaces the logs"], 2, "The services only send OTLP to a near address."],
  ["o", `import contextvars
from contextlib import contextmanager
current = contextvars.ContextVar("c", default=None); out = []
@contextmanager
def span(name):
    out.append((name, current.get())); t = current.set(name)
    try: yield
    finally: current.reset(t)
with span("a"):
    with span("b"): pass
    with span("c"): pass
print(out)`, ["[('a', None), ('b', 'a'), ('c', 'b')]","[('a', None), ('b', 'a'), ('c', 'a')]","[('a', None), ('b', None), ('c', None)]","[('a', 'a'), ('b', 'b'), ('c', 'c')]"], 1, "After b the old value a returns, so c is a sister of b."],
  ["o", `import asyncio, contextvars
current = contextvars.ContextVar("c", default=None); out = []
async def step(name):
    out.append((name, current.get())); current.set(name)
    await asyncio.sleep(0)
current.set("root")
await asyncio.gather(step("a"), step("b"))
await step("c")
await step("d")
print(out)`, ["[('a', 'root'), ('b', 'root'), ('c', 'root'), ('d', 'c')]","[('a', 'root'), ('b', 'a'), ('c', 'b'), ('d', 'c')]","[('a', 'root'), ('b', 'root'), ('c', 'b'), ('d', 'c')]","[('a', 'root'), ('b', 'root'), ('c', 'root'), ('d', 'root')]"], 0, "`gather` makes tasks with copies. A plain `await` runs in the same context, so without a reset c stays the current one."],
  ["o", `header = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
version, trace, parent, flags = header.split("-")
print(len(trace) // 2, len(parent) // 2, bool(int(flags, 16) & 1))`, ["32 16 True","16 8 False","16 8 True","8 16 True"], 2, "16 bytes trace id, 8 bytes span id. Bit 0 of the flags means sampled."],
  ["o", `spans = [("select", 2, 1), ("price", 3, 1), ("get", 1, None), ("cache", 4, 3)]
children = {}
for name, id, parent in spans: children.setdefault(parent, []).append((name, id))
def depth(parent=None, d=0):
    return [x for n, i in children.get(parent, []) for x in [(n, d), *depth(i, d + 1)]]
print(depth())`, ["[('select', 0), ('price', 0), ('get', 1), ('cache', 2)]","[('get', 0), ('cache', 1), ('select', 1), ('price', 1)]","[('get', 0), ('select', 1), ('price', 2), ('cache', 3)]","[('get', 0), ('select', 1), ('price', 1), ('cache', 2)]"], 3, "The order of arrival does not matter. The parent ids give the tree."],
  ["o", `def keep(trace_id, ratio): return trace_id & (2**64 - 1) < ratio * 2**64
ids = [0, 2**62, 2**63, 2**64 - 1, 2**100]
print([keep(i, 0.5) for i in ids])`, ["[True, True, False, False, True]","[True, True, True, False, False]","[True, False, True, False, True]","[True, True, False, False, False]"], 0, "Only the lower 64 bits count: of 2**100 they are zero."],
  ["o", `def rate(ids, r): return {i for i in ids if i % 100 < r}
ids = range(1000)
five, twenty = rate(ids, 5), rate(ids, 20)
print(len(five), len(twenty), five <= twenty, five & twenty == five)`, ["5 20 True True","50 200 True True","50 200 False False","50 200 True False"], 1, "Whoever is in the 5 % is also in the 20 %. So a service with a higher rate still has the complete traces of the others."],
  ["o", `bars = {"price": 100, "weather": 180, "seats": 60}
print(sum(bars.values()), max(bars.values()), sum(bars.values()) - max(bars.values()))`, ["340 340 0","180 340 160","340 180 160","340 60 280"], 2, "One after another 340 ms, in parallel as long as the longest."],
  ["o", `class Span:
    def __init__(self): self.attributes, self.ended = {}, False
    def set_attribute(self, k, v):
        if not self.ended: self.attributes[k] = v
    def end(self): self.ended = True
s = Span()
s.set_attribute("booking.id", 1); s.set_attribute("booking.id", 2); s.end(); s.set_attribute("ms", 5)
print(s.attributes)`, ["{'booking.id': 1}","{'booking.id': 2, 'ms': 5}","{'booking.id': 1, 'ms': 5}","{'booking.id': 2}"], 3, "The last value wins, and after the end nothing changes any more."],
  ["o", `from collections import deque
queue, dropped = deque(), 0
for n in range(3000):
    if len(queue) < 2048: queue.append(n)
    else: dropped += 1
packets = []
while queue: packets.append(len([queue.popleft() for _ in range(min(512, len(queue)))]))
print(dropped, packets)`, ["952 [512, 512, 512, 512]","0 [3000]","952 [2048]","0 [512, 512, 512, 512, 512, 440]"], 0, "If the queue is full, spans are thrown away; the service is never held up."],
  ["o", `def decide(parent_sampled, own): return own if parent_sampled is None else parent_sampled
print([decide(p, o) for p, o in [(None, True), (None, False), (True, False), (False, True)]])`, ["[True, False, False, True]","[True, False, True, False]","[True, True, True, False]","[False, False, True, True]"], 1, "With a parent only its decision counts."],
  ["o", `spans = [("GET", 0, 800), ("SQL", 10, 60), ("SQL", 70, 120), ("mail", 700, 790)]
covered = set()
for name, a, b in spans[1:]: covered |= set(range(a, b))
root = spans[0]
print(root[2] - root[1] - len(covered))`, ["190","800","610","580"], 2, "50 + 50 + 90 ms are explained, 610 are the gap: own code or waiting."],
  ["o", `trace = [{"error": False, "ms": 60}, {"error": True, "ms": 40}, {"error": False, "ms": 2500}, {"error": True, "ms": 3000}]
rules = [lambda t: t["error"], lambda t: t["ms"] > 2000]
print([any(rule(t) for rule in rules) for t in trace], sum(all(rule(t) for rule in rules) for t in trace))`, ["[False, True, True, True] 3","[False, True, False, True] 1","[True, False, False, False] 1","[False, True, True, True] 1"], 3, "Tail sampling keeps a trace if any rule fits."],
  ["t", "Explain trace, span and context propagation.", "A trace is the record of one request, a span one step of it with name, start, end, attributes and status. All spans share the trace id, and each knows the id of its parent, so the backend can build a tree. Within a process the current span lies in a context variable; whoever starts a span reads its parent there. Between processes the context is written into a header, usually the W3C traceparent with version, trace id, calling span id and flags. The caller injects it, the receiver extracts it and continues with the same trace id. For queues the header is put into the message."],
  ["t", "When do you write spans yourself although there is automatic instrumentation?", "The automatic one covers borders: incoming requests, outgoing calls, queries, cache. I add my own where a gap remains that nobody can explain, or for steps that have a meaning in the business, for example calculating discounts or producing the PDF, since they can fail and take time on their own. I give them a name with few variants and attributes such as the number of items or the booking id. I do not wrap each function and never each round of a loop, because that costs time and money and makes the trace unreadable. For durations inside a calculation a profiler is the better tool."],
  ["t", "A trace breaks off in the middle or falls into several traces. How do you search?", "Somewhere the context got lost, so I look at the border between the last span that fits and the first that does not. Inside a process it is often a thread pool that was called with submit, a callback from another library, or a span started without being made current. Between services I check whether traceparent really goes out and arrives: the client may not be instrumented, a proxy may remove the header, or the two sides use different formats such as B3 and W3C. With queues the header must be in the message. Another reason is sampling that is decided by each service for itself instead of by the parent."],
  ["t", "Compare head sampling and tail sampling.", "Head sampling decides at the first span, normally by a ratio calculated from the trace id, and the decision travels in the flag of traceparent. It is cheap, because spans that are not recorded are neither built nor sent, and needs no further component. But it does not know the result, so rare errors are mostly missing. Tail sampling decides in the collector when the trace is complete: all errors, all slow requests, a small share of the rest. For this all spans must be sent, the collector needs memory and must get all spans of a trace. Many combine them: a high ratio at the head and rules at the end."],
  ["t", "How do you connect logs, metrics and traces?", "The key is the trace id. A processor or a logging filter reads the current span and writes trace_id and span_id into each log line, so I get from the trace to its lines and back. For metrics exemplars attach the trace id of a real request to a histogram bucket, and a click on the peak opens a slow trace. In addition the same resource attributes, service.name, version, environment, stand on all three. The usual way in an incident goes from the alarm on a metric to a typical trace and then to the logs of the span that failed."],
  ["t", "What does tracing cost, and how do you keep it small?", "In the process a recorded span costs some ten microseconds and memory until it is sent, one that is not sampled almost nothing. The BatchSpanProcessor sends from a thread, so the request does not wait, and throws spans away when its queue is full. The large costs are transport and storage: a thousand requests per second with twenty spans are over a billion spans a day. So I sample, exclude health checks and metrics endpoints, avoid spans in loops, and limit long attributes such as SQL texts. The collector next to the service takes over repetition and compression."],
  ["t", "You see a slow trace. What do you look at?", "First at the critical path: which chain of steps determines the end? Only they make the request faster. Then I look for patterns. Many equal short spans one after another are N+1 queries. Calls one below the other that do not need each other can run in parallel with gather or a TaskGroup. A single long span leads me into the other service or to the query plan. A gap without spans is own computation or waiting, for a connection from the pool, a lock or the event loop. Finally I ask what need not be in the request at all, for example sending a mail, and move it into a queue."],
  ["t", "What is OpenTelemetry, and what is it not?", "It is a standard with implementations for many languages: an API to create spans, metrics and logs, an SDK that samples and exports, conventions for names, the OTLP format, instrumentations for common libraries, and the collector that receives, processes and passes on. It is not a backend: one needs something like Jaeger, Tempo or a commercial product to store and display. The advantage is independence. Libraries and applications are instrumented once, and the vendor can be changed in the configuration of the collector. Libraries should depend only on the API, which does nothing when no SDK is installed."],
  ["t", "Which data must not appear in spans?", "The same as in logs: passwords, tokens, cookies, card data and, as far as possible, personal data. With traces there are some special places: the full SQL text with values instead of placeholders, URLs with tokens in the query string, recorded request headers, and messages of exceptions. Baggage is even more delicate, since it is sent on with every outgoing request, to foreign services too. I check what the instrumentations record by default, set attributes on purpose, and remove suspicious keys in the collector as a second line. Access to the backend should be limited, and the retention short."],
  ["t", "How do you test that your tracing works?", "In unit tests I use a TracerProvider with a SimpleSpanProcessor and the InMemorySpanExporter. After a call I look at the finished spans: names, parents, attributes, status after an error. For the borders I test that an outgoing request carries traceparent and that an incoming one is continued with the same trace id, including the case of a broken header. In a test environment I send one real request and check that it appears as a single trace through all services and queues. In operation I watch the number of dropped spans and the share of traces with a missing parent."],
  ["c", "A small tracer", "Write the class `Tracer(clock)` with `span(name, **attributes)` as a context manager. `clock()` returns the time. In the block one gets an object with `set(key, value)`. Finished spans land in `tracer.finished` as dicts with `name`, `parent` (name of the parent or None), `start`, `end`, `attributes`, `error` (name of the exception class or None), in the order of their end. Exceptions go on. The parent is the span that is current in this context, also with asyncio tasks. Two tracers know nothing of each other.", `from contextlib import contextmanager

class Tracer:
    def __init__(self, clock):
        self.clock, self.finished = clock, []
    @contextmanager
    def span(self, name, **attributes):
        yield self
    def set(self, key, value):
        pass`, `import asyncio, itertools
t = Tracer(itertools.count().__next__)
with t.span("a", x=1) as a:
    with t.span("b") as b: b.set("n", 2)
    a.set("y", 3)
assert [s["name"] for s in t.finished] == ["b", "a"]
assert t.finished[0] == {"name": "b", "parent": "a", "start": 1, "end": 2, "attributes": {"n": 2}, "error": None}
assert t.finished[1] == {"name": "a", "parent": None, "start": 0, "end": 3, "attributes": {"x": 1, "y": 3}, "error": None}
t.finished.clear()
try:
    with t.span("c"):
        with t.span("d"): raise KeyError("x")
except KeyError: pass
else: assert False, "the exception goes on"
assert [(s["name"], s["error"]) for s in t.finished] == [("d", "KeyError"), ("c", "KeyError")]
with t.span("e"): pass
assert t.finished[-1]["parent"] is None, "the old value returns after an error"
t.finished.clear()
async def work(name):
    with t.span(name):
        await asyncio.sleep(0)
        with t.span(name + "1"): await asyncio.sleep(0)
async def main():
    with t.span("root"): await asyncio.gather(work("p"), work("q"))
await main()
assert {s["name"]: s["parent"] for s in t.finished} == {"p1": "p", "q1": "q", "p": "root", "q": "root", "root": None}
u = Tracer(itertools.count().__next__)
with t.span("outer"):
    with u.span("other"): pass
assert u.finished[0]["parent"] is None`, `from contextlib import contextmanager
from contextvars import ContextVar

class Span:
    def __init__(self, name, parent, start, attributes):
        self.data = {"name": name, "parent": parent, "start": start, "end": None, "attributes": attributes, "error": None}

    def set(self, key, value):
        self.data["attributes"][key] = value

class Tracer:
    def __init__(self, clock):
        self.clock, self.finished = clock, []
        self.current = ContextVar("current", default=None)

    @contextmanager
    def span(self, name, **attributes):
        span = Span(name, self.current.get(), self.clock(), attributes)
        token = self.current.set(name)
        try:
            yield span
        except BaseException as error:
            span.data["error"] = type(error).__name__
            raise
        finally:
            self.current.reset(token)
            span.data["end"] = self.clock()
            self.finished.append(span.data)`],
  ["c", "The header traceparent", "Write `extract(headers)` and `child(headers, new_id)`. `extract` returns `(trace_id, parent_id, sampled)` or None if the header `traceparent` is missing or invalid: four parts with 2, 32, 16 and 2 lower-case hex digits, version not `ff`, trace id and parent id not only zeros; in version `00` nothing may follow, higher versions may have more parts after a hyphen. `child(headers, new_id)` returns the header value for an outgoing call: the same trace id and sampled flag with the new span id `new_id(8)`; without a valid header a new trace id `new_id(16)` (drawn first) and sampled. `new_id(n)` returns n bytes as hex. The names of the headers may have any case.", `def extract(headers):
    parts = headers["traceparent"].split("-")
    return parts[1], parts[2], True

def child(headers, new_id):
    return headers["traceparent"]`, `T, P = "4bf92f3577b34da6a3ce929d0e0e4736", "00f067aa0ba902b7"
assert extract({"traceparent": f"00-{T}-{P}-01"}) == (T, P, True)
assert extract({"TraceParent": f"00-{T}-{P}-00"}) == (T, P, False)
assert extract({"traceparent": f"00-{T}-{P}-03"}) == (T, P, True), "only bit 0 counts"
assert extract({"traceparent": f"cc-{T}-{P}-01-what-ever"}) == (T, P, True) and extract({"traceparent": f"cc-{T}-{P}-01"}) is not None
for bad in ("", "x", f"00-{T}-{P}", f"00-{T}-{P}-01-x", f"ff-{T}-{P}-01", f"00-{T.upper()}-{P}-01", f"00-{'0' * 32}-{P}-01",
            f"00-{T}-{'0' * 16}-01", f"00-{T[1:]}-{P}-01", f"cc-{T}-{P}-01x", f"00-{T}-{P}-01\\n"):
    assert extract({"traceparent": bad}) is None, bad
assert extract({}) is None
fake = iter(["a" * 32, "b" * 16, "c" * 16, "d" * 16])
def new_id(n):
    v = next(fake); assert len(v) == 2 * n, "length"; return v
assert child({}, new_id) == f"00-{'a' * 32}-{'b' * 16}-01"
assert child({"traceparent": f"00-{T}-{P}-01"}, new_id) == f"00-{T}-{'c' * 16}-01"
assert child({"traceparent": f"cc-{T}-{P}-00-x"}, new_id) == f"00-{T}-{'d' * 16}-00"`, `import re

PATTERN = re.compile(r"([0-9a-f]{2})-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})(-.*)?")

def extract(headers):
    value = next((v for k, v in headers.items() if k.lower() == "traceparent"), "")
    m = PATTERN.fullmatch(value)
    if not m:
        return None
    version, trace_id, parent_id, flags, rest = m.groups()
    if version == "ff" or (version == "00" and rest):
        return None
    if not int(trace_id, 16) or not int(parent_id, 16):
        return None
    return trace_id, parent_id, bool(int(flags, 16) & 1)

def child(headers, new_id):
    context = extract(headers)
    trace_id, sampled = (context[0], context[2]) if context else (new_id(16), True)
    return f"00-{trace_id}-{new_id(8)}-{'01' if sampled else '00'}"`],
  ["c", "Tail sampling", "Write `TailSampler(wait, rules)`. `add(span, now)` takes a dict with at least `trace`. `flush(now)` decides about all traces whose **first** span came `wait` seconds ago or more, and returns the spans of the traces that are kept, trace by trace in the order of their beginning. A trace is kept if any `rule(spans)` is true. The decision holds: a late span of a trace already decided is returned at the next `flush` if the trace was kept, or thrown away otherwise. `open` is the number of traces that are waiting.", `class TailSampler:
    def __init__(self, wait, rules):
        self.wait, self.rules, self.open = wait, rules, 0
    def add(self, span, now):
        pass
    def flush(self, now):
        return []`, `def s(trace, name, error=False, ms=10): return {"trace": trace, "name": name, "error": error, "ms": ms}
sampler = TailSampler(10, [lambda spans: any(x["error"] for x in spans), lambda spans: max(x["ms"] for x in spans) > 2000])
names = lambda spans: [x["name"] for x in spans]
sampler.add(s("A", "a1"), 0); sampler.add(s("B", "b1"), 1); sampler.add(s("A", "a2", error=True), 9); sampler.add(s("C", "c1", ms=5000), 2)
assert sampler.open == 3 and sampler.flush(9) == []
assert names(sampler.flush(10)) == ["a1", "a2"] and sampler.open == 2
assert names(sampler.flush(12)) == ["c1"] and sampler.open == 0, "B is thrown away, C is slow"
assert sampler.flush(99) == []
sampler.add(s("A", "a3"), 100); sampler.add(s("B", "b2", error=True), 100)
assert sampler.open == 0, "both are decided already"
assert names(sampler.flush(100)) == ["a3"] and sampler.flush(200) == []
sampler.add(s("D", "d1", error=True), 300); sampler.add(s("E", "e1", error=True), 299)
assert names(sampler.flush(400)) == ["d1", "e1"], "in the order in which the traces began to arrive"`, `class TailSampler:
    def __init__(self, wait, rules):
        self.wait, self.rules = wait, rules
        self.traces, self.decided, self.late = {}, {}, []

    @property
    def open(self):
        return len(self.traces)

    def add(self, span, now):
        trace = span["trace"]
        if trace in self.decided:
            if self.decided[trace]:
                self.late.append(span)
            return
        self.traces.setdefault(trace, (now, []))[1].append(span)

    def flush(self, now):
        out, self.late = self.late, []
        for trace, (start, spans) in list(self.traces.items()):
            if now - start < self.wait:
                continue
            del self.traces[trace]
            self.decided[trace] = any(rule(spans) for rule in self.rules)
            if self.decided[trace]:
                out += spans
        return out`],
],
/* == end opentelemetry-python == */
/* == error-tracking == */
'error-tracking': [
  ["m", "What does an error tracker add to a log?", ["It stores more lines","It groups equal exceptions into issues with number, users, state and history","It prevents exceptions","It replaces metrics"], 1, "The log is sorted by time, the tracker by cause."],
  ["m", "By what are events grouped by default?", ["By the exception type and the functions of your own code in the traceback","By the exact message","By the server","By the hour"], 0, "Messages and line numbers change too often."],
  ["m", "Why are line numbers left out of the fingerprint?", ["They are secret","They are not in the traceback","They are always the same","Otherwise each change above them would create a new issue"], 3, "An error keeps its issue across versions."],
  ["m", "`capture_message(f\"Order {id} failed\")` creates thousands of issues. What helps?", ["A lower sample rate","A larger server","A constant text, with the id as a tag or field","Another DSN"], 2, "Without a traceback the message is the fingerprint."],
  ["m", "All errors of three suppliers land in one issue, because one helper raises `ApiError`. What is best?", ["Exception classes of their own, or the supplier in the fingerprint","Ignore the issue","Remove the helper","Shorten the message"], 0, "Too few groups hide new errors behind old ones."],
  ["m", "What does `scope.fingerprint = [\"{{ default }}\", supplier]` do?", ["It replaces the grouping by the supplier alone","It divides the usual group further, by supplier","It turns grouping off","It hides the supplier"], 1, "`{{ default }}` stands for the usual fingerprint."],
  ["m", "What happens when `before_send` returns None?", ["The event is sent empty","The program stops","The event is repeated later","The event is not sent"], 3, "This is the place for filters."],
  ["m", "What does the Sentry SDK do without a DSN?", ["It raises an error","It writes into a file","Nothing is sent","It asks for one"], 2, "Right for tests and laptops."],
  ["m", "Which exception belongs into the tracker?", ["A `KeyError` in the calculation of the price","A customer enters an invalid date","The client closed the connection","The first of five attempts failed"], 0, "The others are expected and have been dealt with."],
  ["m", "An issue was resolved “in 2026.12.4”. An event arrives from 2026.12.3. What happens?", ["It opens again","The event is an error of the SDK","A second issue appears","It stays resolved, since the event comes from an older version"], 3, "Only from the repaired version on it would be a regression."],
  ["m", "What are breadcrumbs?", ["Small cookies","Things that happened shortly before the error, such as queries and calls","The frames of the traceback","Test data"], 1, "They show the way to the error."],
  ["m", "Which secret does the filter of the SDK not find?", ["A variable named `password`","A header `Authorization`","A card number within the message of an exception","A variable named `token`"], 2, "It filters by names, not by the content of texts."],
  ["m", "How do you count affected users without giving names away?", ["`set_user({\"id\": \"17\"})` with an internal number","With the e-mail address","Not possible","With `send_default_pii=True`"], 0, "The number is enough to count."],
  ["m", "What is an SLI?", ["A contract with a penalty","The goal for the next quarter","An alarm rule","A measured share, for example good requests divided by all"], 3, "SLO is the goal for it, SLA the contract."],
  ["m", "How long may a service be down completely in 30 days with an SLO of 99.9 %?", ["4 minutes","43 minutes","7 hours","1 minute"], 1, "30 × 24 × 60 × 0.001 = 43.2."],
  ["m", "The burn rate is 1. What does that mean?", ["The budget is used up","No errors","The budget lasts for exactly the whole period","1 % of the requests fail"], 2, "At 2 it would be gone after half of the period."],
  ["m", "Why does an alert use a long and a short window at once?", ["The long one avoids alarms for short spikes, the short one ends the alarm soon after the repair","To save memory","Because Prometheus demands it","For day and night"], 0, "Both have to exceed the limit."],
  ["m", "Why is “error rate over 1 % in one minute” a bad alarm?", ["1 % is always harmless","Minutes cannot be measured","It needs too much memory","With little traffic a single error triggers it, and slow leaks below 1 % never do"], 3, "The burn rate over longer windows solves both."],
  ["m", "Which alarm is about a symptom?", ["CPU over 90 %","The share of failed bookings is too high","Memory almost full","A pod was restarted"], 1, "Causes belong into the dashboard, symptoms wake."],
  ["m", "What is a dead man’s switch in monitoring?", ["A button that stops the service","An alarm on the number of errors","A signal that always arrives; its absence triggers the alarm","A backup server"], 2, "It notices when the monitoring itself is dead."],
  ["o", `import re
def title(error): return f"{type(error).__name__}: {re.sub(r'[0-9]+', '<n>', str(error))}"
events = [ValueError("order 4711 of 2026"), ValueError("order 9 of 2026"), KeyError("order 9")]
print(len({title(e) for e in events}), title(events[0]))`, ["3 ValueError: order 4711 of 2026","1 ValueError: order <n> of <n>","2 ValueError: order <n>","2 ValueError: order <n> of <n>"], 3, "With placeholders the two ValueErrors become equal."],
  ["o", `import traceback
def helper(): raise RuntimeError("x")
def a(): helper()
def b(): helper()
def key(f):
    try: f()
    except RuntimeError as e: return tuple(fr.name for fr in traceback.extract_tb(e.__traceback__))[1:]
print(key(a), key(a) == key(b), key(a)[-1] == key(b)[-1])`, ["('a', 'helper') False True","('helper', 'a') False False","('a', 'helper') True True","('helper',) True True"], 0, "The whole path differs, the last function is the same. Whoever groups only by the last one throws a and b together."],
  ["o", `slo = 0.999
print(round(30 * 24 * 60 * (1 - slo), 1), round(10_000_000 * (1 - slo)), round(0.0144 / (1 - slo), 1))`, ["4.3 1000 1.4","43.2 10000 1.4","43.2 10000 14.4","432.0 100000 14.4"], 2, "43 minutes, 10,000 requests; 1.44 % errors are a burn rate of 14.4."],
  ["o", `def days_left(burn, days=30): return days / burn
def share_used(burn, hours, days=30): return burn * hours / (days * 24)
print(round(days_left(14.4), 1), f"{share_used(14.4, 1):.0%} {share_used(6, 6):.0%} {share_used(1, 72):.0%}")`, ["14.4 1% 6% 72%","2.1 2% 5% 10%","2.1 14% 6% 1%","0.5 2% 5% 10%"], 1, "From this come the usual limits: 2 % in an hour, 5 % in six hours, 10 % in three days."],
  ["o", `def before_send(event, hint):
    error = hint.get("exc_info", (None, None, None))[1]
    if isinstance(error, ConnectionError): return None
    return event | {"seen": True}
def info(e): return {"exc_info": (type(e), e, None)}
print([before_send({}, h) for h in (info(ConnectionResetError()), info(OSError()), {})])`, ["[None, None, {'seen': True}]","[{'seen': True}, {'seen': True}, {'seen': True}]","[None, {'seen': True}, None]","[None, {'seen': True}, {'seen': True}]"], 3, "ConnectionResetError is a subclass of ConnectionError, OSError is its parent. Messages have no exc_info."],
  ["o", `minutes = [(20, 0)] * 58 + [(20, 1)] + [(20, 0)]
errors, requests = sum(e for _, e in minutes), sum(r for r, _ in minutes)
print(max(e / r for r, e in minutes), round(errors / requests / 0.001, 2))`, ["0.05 0.83","0.05 50.0","0.001 0.83","0.83 0.05"], 0, "In the minute it is 5 %, over the hour the budget burns at 0.83. No reason to wake anybody."],
  ["o", `DENY = {"password", "token"}
def scrub(variables): return {k: "[Filtered]" if k.lower() in DENY else v for k, v in variables.items()}
print(scrub({"Password": "a", "password2": "b", "text": "token=c"}))`, ["{'Password': '[Filtered]', 'password2': '[Filtered]', 'text': '[Filtered]'}","{'Password': 'a', 'password2': 'b', 'text': 'token=c'}","{'Password': '[Filtered]', 'password2': 'b', 'text': 'token=c'}","{'Password': '[Filtered]', 'password2': 'b', 'text': '[Filtered]'}"], 2, "A list of names finds neither `password2` nor secrets in texts."],
  ["o", `web, mail, bank = 0.9995, 0.999, 0.999
print(f"{web * mail * bank:.4f}", web * mail * bank >= 0.999)`, ["0.9990 True","0.9975 False","0.9995 True","0.9970 False"], 1, "What is needed for every request multiplies. The sum of the budgets is larger than each one."],
  ["o", `issue = {"resolved_in": None, "news": []}
def event(release):
    if issue["resolved_in"] and release >= issue["resolved_in"]:
        issue["resolved_in"] = None; issue["news"].append(release)
issue["resolved_in"] = "2026.12.4"
for release in ("2026.12.3", "2026.12.4", "2026.12.4", "2026.12.10"): event(release)
print(issue["news"], "2026.12.10" >= "2026.12.4")`, ["['2026.12.4', '2026.12.10'] True","['2026.12.3'] True","[] False","['2026.12.4'] False"], 3, "Only the first one opens the issue. And careful: as texts, 12.10 is smaller than 12.4."],
  ["o", `burn_long  = [20, 20, 16, 15, 14]
burn_short = [60, 0, 0, 0, 0]
print([a > 14.4 for a in burn_long].count(True), [a > 14.4 and b > 14.4 for a, b in zip(burn_long, burn_short)].count(True))`, ["4 1","4 4","5 1","1 4"], 0, "The long window goes on ringing for a while, although the failure is over. With the short one it stops at once."],
  ["o", `from collections import Counter
events = ["a"] * 700 + ["b"] * 150 + ["c"] * 90 + [f"x{i}" for i in range(60)]
c = Counter(events)
print(len(c), sum(n for _, n in c.most_common(3)) / len(events))`, ["3 0.94","63 0.7","63 0.94","1000 0.94"], 2, "Three of 63 issues make 94 % of the events. Repairing them saves more than sampling."],
  ["o", `try:
    try: {}["price"]
    except KeyError as e: raise ValueError("no price") from e
except ValueError as e:
    chain = []
    while e: chain.append(type(e).__name__); e = e.__cause__
print(chain)`, ["['KeyError', 'ValueError']","['ValueError', 'KeyError']","['ValueError']","['KeyError']"], 1, "`from` stores the cause in `__cause__`; the tracker shows the whole chain."],
  ["t", "What does an error tracker give you that logs do not?", "A log contains single events in the order of time; the same failure stands there hundreds of times between other lines. The tracker groups events by cause into an issue and shows the number of events and users, the first and last time, the affected versions and a state such as new, assigned or resolved. It reports when something is new or has returned after a repair. For each event it keeps the traceback with local variables, the request, tags and what happened before, so many errors can be understood without reproducing them. Logs remain necessary for everything that is not an exception."],
  ["t", "How does grouping work, and what do you do when it is wrong?", "A fingerprint is calculated from each event, normally from the exception type and the functions of one's own code in the traceback; line numbers, library frames and changing parts of messages are left out. If there are too many groups, the reason is mostly an id in a message without a traceback, or one cause that strikes in many places; then I use constant texts or set a common fingerprint. If there are too few, a common helper raises everything; then I introduce exception classes or add the supplier to the default fingerprint. Too few is more dangerous, because a new error disappears in an old issue."],
  ["t", "How do you keep an error tracker usable over the long term?", "By reporting only what somebody should look at. Expected failures such as invalid input, disconnected clients or a repeated attempt that succeeded are answers or log lines and no events; before_send and ignore_errors filter them. Each remaining issue gets a decision: repair, ignore up to a limit, or assign with a date. Messages to the chat come only for new and returned issues, not for each event. Rules assign issues to the team that owns the code. Once a week I look at the most frequent ones, because a few issues usually cause most of the events. The aim is an empty list."],
  ["t", "Which data does an error tracker receive, and how do you protect it?", "It gets tracebacks with source lines and local variables, request data, tags, breadcrumbs and the user, so it may contain passwords and personal data. The SDK filters variables and headers with known names, but not free texts. So I leave send_default_pii off, extend the filter list by our own names, set users only by an internal id, and never write values into messages of exceptions. In sensitive services I switch local variables off. A test with a transport of my own checks that a known secret does not go out. Finally there are the region of the storage, a contract for data processing, and a short retention."],
  ["t", "Explain SLI, SLO, SLA and error budget.", "An SLI is a measured share, such as requests answered without 5xx and within one second divided by all requests. The SLO is the internal goal for it over a period, for example 99.9 % in 30 days. The SLA is a contract with customers with consequences, and it is set lower than the SLO. The error budget is what the SLO leaves: 0.1 %, that is 10,000 of ten million requests, or 43 minutes of total outage. As long as budget is left one may take risks with deployments; when it is used up, stability goes before new features. So the discussion about quality becomes a calculation."],
  ["t", "Why alert on burn rates instead of on a fixed error rate?", "A fixed limit in a short window reacts to chance: at night, with few requests, a single error is several per cent. At the same time a leak just below the limit is never reported although it eats up the monthly budget. The burn rate divides the current error share by the permitted one and says how many times too fast the budget is used. With 14.4 over an hour, 2 % of the monthly budget are gone, with 6 over six hours 5 %. A second, short window has to exceed the limit too, so that the alarm ends soon after the repair. A few such rules per service replace many single alarms."],
  ["t", "What makes a good alert that is allowed to wake somebody?", "Customers notice the problem, it is urgent, and the person can do something about it. So it is based on symptoms like failed or slow bookings and not on causes such as CPU load. It names the service, the extent and a link to a runbook with first steps. It ends by itself when the problem is over. After each call at night the team asks whether it was necessary, and changes or deletes the rule if not. Everything that has time until the morning becomes a ticket. Otherwise people get used to alarms and overlook the important one, which is known as alert fatigue."],
  ["t", "How do you notice that something is not happening at all?", "Alarms on errors are silent when nothing runs. So I also watch absence. For traffic: no booking for an hour in the daytime. For batch jobs: the time stamp of the last success is older than, for example, 26 hours, which also covers jobs that hang or were never started. For metrics themselves: up == 0 or absent(). For the monitoring system I use a dead man's switch: a rule that always fires sends a signal regularly to a service outside my own infrastructure, and this service raises the alarm when the signal fails to appear. A synthetic test that makes a booking every few minutes helps too."],
  ["t", "Why does each event need the release, and what do you do with it?", "With the version the tracker can say whether an error is new since the last deployment, which is the first question in an incident. I set it when building, for example the commit hash, and pass it to logs, metrics and traces as well. With the commits of a release the tracker suggests the change that probably caused the error. An issue can be resolved in a certain version: events of older versions that are still running do not reopen it, events of the new one do, as a regression. For a canary deployment I compare the error rate of both versions and roll back if the new one is worse."],
  ["t", "A supplier fails for half an hour, and you get 40,000 events. What should have been different?", "First the behaviour: with timeouts, a circuit breaker and repetition with pauses the failure would have been handled, and the work would wait in a queue. Then the reporting: a failed attempt is a log line and a counter, and only when all attempts are used up is there an event. All these events should have one fingerprint, for example the name of the supplier, so that there is one issue and not forty. Rate limits in the SDK or the server protect the quota. The alarm should be based on the effect for customers, measured by the error budget, and not on the number of exceptions."],
  ["c", "An error tracker", "Write `Tracker()` with `capture(error, release, user=None, fingerprint=None)`. The key of the issue is `tuple(fingerprint)` if given, otherwise `(type name, *names of the functions in the traceback)`. It returns the key. `issues[key]` is a dict with `events` (number), `users` (set, without None), `first` and `last` (release), `state`: \"open\", \"resolved\" or \"ignored\". `resolve(key, release)` sets \"resolved\"; an event from this release or a newer one opens it again. Releases are texts such as \"2026.12.10\" and are compared as numbers. `news` collects `(\"new\", key)` and `(\"returned\", key)`. `ignore(key)` sets \"ignored\": events are counted, but there are no news.", `class Tracker:
    def __init__(self):
        self.issues, self.news = {}, []
    def capture(self, error, release, user=None, fingerprint=None):
        key = str(error)
        self.issues[key] = {"events": 1}
        return key
    def resolve(self, key, release):
        pass
    def ignore(self, key):
        pass`, `def parse(x): return int(x)
def price(x): return parse(x)
def date(x): return parse(x)
def error(f, x):
    try: f(x)
    except Exception as e: return e
t = Tracker()
k = t.capture(error(price, "a"), "2026.12.3", "u1")
assert k[0] == "ValueError" and k[-2:] == ("price", "parse")
assert t.capture(error(price, "b"), "2026.12.3", "u2") == k and t.capture(error(price, "b"), "2026.12.5") == k
assert t.issues[k] == {"events": 3, "users": {"u1", "u2"}, "first": "2026.12.3", "last": "2026.12.5", "state": "open"}
assert t.capture(error(date, "a"), "2026.12.3") != k and len(t.news) == 2 and t.news[0] == ("new", k)
t.resolve(k, "2026.12.9"); t.capture(error(price, "c"), "2026.12.4")
assert t.issues[k]["state"] == "resolved" and len(t.news) == 2, "an older version"
t.capture(error(price, "c"), "2026.12.10")
assert t.issues[k]["state"] == "open" and t.news[-1] == ("returned", k), "10 is more than 9"
t.capture(error(price, "c"), "2026.12.10"); assert len(t.news) == 3
f = t.capture(error(price, "c"), "2026.12.3", fingerprint=["mail"]); assert f == ("mail",) and t.news[-1] == ("new", f)
t.ignore(f); n = len(t.news); t.capture(error(date, "c"), "2027.1.1", fingerprint=["mail"])
assert t.issues[f]["events"] == 2 and t.issues[f]["state"] == "ignored" and len(t.news) == n`, `import traceback

def number(release):
    return tuple(int(part) for part in release.split("."))

class Tracker:
    def __init__(self):
        self.issues, self.news, self.fixed = {}, [], {}

    def capture(self, error, release, user=None, fingerprint=None):
        if fingerprint:
            key = tuple(fingerprint)
        else:
            key = (type(error).__name__, *(f.name for f in traceback.extract_tb(error.__traceback__)))
        issue = self.issues.get(key)
        if issue is None:
            issue = self.issues[key] = {"events": 0, "users": set(), "first": release, "last": release, "state": "open"}
            self.news.append(("new", key))
        elif issue["state"] == "resolved" and number(release) >= number(self.fixed[key]):
            issue["state"] = "open"
            self.news.append(("returned", key))
        issue["events"] += 1
        issue["last"] = release
        if user is not None:
            issue["users"].add(user)
        return key

    def resolve(self, key, release):
        self.issues[key]["state"], self.fixed[key] = "resolved", release

    def ignore(self, key):
        self.issues[key]["state"] = "ignored"`],
  ["c", "Burn rate alarms", "Write `burn(minutes, window, slo)` and `alarms(minutes, slo, rules)`. `minutes` is a list of `(requests, errors)`, the last one is now. `burn` returns the error share over the last `window` minutes (or fewer, if there are not so many) divided by `1 - slo`, and 0.0 without requests. `alarms` returns the names of the rules that fire now, in their order. A rule is `(name, long, short, limit)`: it fires if the burn rate is greater than `limit` in **both** windows.", `def burn(minutes, window, slo):
    requests, errors = minutes[-1]
    return errors / requests

def alarms(minutes, slo, rules):
    return [name for name, long, short, limit in rules]`, `RULES = [("fast", 60, 5, 14.4), ("slow", 360, 30, 6), ("creeping", 4320, 360, 1)]
ok = [(1000, 0)] * 5000
assert abs(burn(ok[:59] + [(1000, 60)], 60, 0.999) - 1.0) < 1e-9 and burn([], 60, 0.999) == 0.0 and burn([(0, 0)] * 9, 5, 0.999) == 0.0
assert abs(burn([(1000, 10)], 60, 0.999) - 10) < 1e-6, "shorter than the window"
assert abs(burn([(10, 0), (990, 10)], 2, 0.999) - 10) < 1e-6, "weighted by requests, not a mean of shares"
assert alarms(ok, 0.999, RULES) == []
assert alarms(ok + [(1000, 200)] * 2, 0.999, RULES) == [], "two bad minutes"
assert alarms(ok + [(1000, 60)] * 20, 0.999, RULES) == ["fast"]
assert alarms(ok + [(1000, 60)] * 33 + [(1000, 0)] * 6, 0.999, RULES) == [], "over: the short window has recovered"
assert alarms(ok + [(1000, 8)] * 300, 0.999, RULES) == ["slow"]
assert alarms([(1000, 3)] * 5000, 0.999, RULES) == ["creeping"] and alarms([(1000, 3)] * 5000, 0.99, RULES) == []`, `def burn(minutes, window, slo):
    part = minutes[-window:]
    requests = sum(r for r, _ in part)
    if not requests:
        return 0.0
    return sum(e for _, e in part) / requests / (1 - slo)

def alarms(minutes, slo, rules):
    return [name for name, long, short, limit in rules
            if burn(minutes, long, slo) > limit and burn(minutes, short, slo) > limit]`],
  ["c", "Clean events before sending", "Write `make_before_send(ignore, secret, limit)`, which returns a function `before_send(event, error)`. It returns None if `error` is an instance of a class in the tuple `ignore`, **or if one of its causes** (`__cause__`) is; or if more than `limit` events with the same `(type name, event[\"function\"])` have already been let through. Otherwise it returns a new event (the old one stays unchanged): in `event[\"vars\"]`, also in nested dicts and lists, the values of keys that contain one of the words in `secret` (any case) become `\"[Filtered]\"`; in `event[\"message\"]` every number with 13 to 19 digits becomes `\"[card]\"`.", `def make_before_send(ignore, secret, limit):
    def before_send(event, error):
        return event
    return before_send`, `def ev(message="x", function="f", **v): return {"message": message, "function": function, "vars": v}
class Gone(Exception): pass
class VeryGone(Gone): pass
f = make_before_send((Gone,), ["password", "pin"], 3)
assert f(ev(), Gone()) is None and f(ev(), VeryGone()) is None
wrapped = ValueError("x"); wrapped.__cause__ = KeyError(); wrapped.__cause__.__cause__ = Gone()
assert f(ev(), wrapped) is None, "a cause further down"
e = ev("card 4111111111111111 of order 4711", user_password="a", PIN2="1", n=5, deep={"list": [{"Password": "b", "ok": 1}]})
out = f(e, ValueError())
assert out["message"] == "card [card] of order 4711"
assert out["vars"] == {"user_password": "[Filtered]", "PIN2": "[Filtered]", "n": 5, "deep": {"list": [{"Password": "[Filtered]", "ok": 1}]}}
assert e["vars"]["user_password"] == "a" and e["vars"]["deep"]["list"][0]["Password"] == "b" and "4111" in e["message"], "unchanged"
assert [f(ev(), ValueError()) is None for _ in range(4)] == [False, False, True, True], "three in all"
assert f(ev(function="g"), ValueError()) is not None and f(ev(), TypeError()) is not None, "counted separately"
assert make_before_send((), [], 1)(ev("1" * 12 + " " + "2" * 20), ValueError())["message"] == "1" * 12 + " " + "2" * 20`, `import re
from collections import Counter

def make_before_send(ignore, secret, limit):
    seen = Counter()

    def clean(value):
        if isinstance(value, dict):
            return {k: "[Filtered]" if any(w in k.lower() for w in secret) else clean(v) for k, v in value.items()}
        if isinstance(value, list):
            return [clean(v) for v in value]
        return value

    def before_send(event, error):
        cause = error
        while cause is not None:
            if isinstance(cause, ignore):
                return None
            cause = cause.__cause__
        key = (type(error).__name__, event["function"])
        if seen[key] >= limit:
            return None
        seen[key] += 1
        message = re.sub(r"(?<!\\d)\\d{13,19}(?!\\d)", "[card]", event["message"])
        return {**event, "vars": clean(event["vars"]), "message": message}
    return before_send`],
],
/* == end error-tracking == */
};
