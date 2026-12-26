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
};
