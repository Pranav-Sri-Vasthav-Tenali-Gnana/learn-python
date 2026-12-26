export default {
/* == grpc-python == */
'grpc-python': [
  ["m", "What identifies a field in a protobuf message on the wire?", ["Its name","Its number","Its position in the file","Its type name"], 1, "The name is not sent. That is why renaming is harmless and renumbering is not."],
  ["m", "A proto3 field `int32 count = 2;` was not sent. What does the receiver read?", ["None","An exception is raised","0","-1"], 2, "The default value of the type. With `optional` you can ask HasField."],
  ["m", "How do you distinguish “zero pieces” from “not said”?", ["Declare the field `optional` and ask `HasField(\"count\")`","Compare the field with None","Give the field number 0","Send the number as a text"], 0, "Without optional both look the same."],
  ["m", "Which command generates the Python code?", ["python -m grpc.compile stock.proto","pip install stock.proto","python stock.proto","python -m grpc_tools.protoc … stock.proto"], 3, "It comes from the package grpcio-tools."],
  ["m", "What is a stub?", ["An empty test object","The generated client object whose methods make the calls over the network","The base class of the server","A closed connection"], 1, "It looks like an ordinary object, but each call can fail or hang."],
  ["m", "Which field numbers need only one byte together with the wire type?", ["0 to 9","1 to 127","1 to 15","1 to 31"], 2, "Three bits go to the wire type and one to “more follows”, so four bits remain."],
  ["m", "Which kind of call fits “tell me about every change of stock from now on”?", ["Server streaming","Unary","Client streaming","None, gRPC cannot do that"], 0, "One question, many answers: `returns (stream Stock)`."],
  ["m", "How long does a call wait by default if the server hangs?", ["1 second","20 seconds","60 seconds","Without end"], 3, "gRPC sets no deadline by itself. Always pass timeout."],
  ["m", "A grpc.aio method runs when the deadline of the client passes. What happens to it?", ["It runs to its end in peace","Its coroutine is cancelled","The whole server is restarted","It gets twice the time"], 1, "CancelledError arrives at the next await. In the thread server it would go on."],
  ["m", "Your server calls a third service. What do you pass as its timeout in Python?", ["Nothing, the deadline is passed on by itself","Always 30 seconds","`context.time_remaining()`, perhaps a bit less","The timeout of the client, unchanged"], 2, "In Python it does not travel by itself. The original duration would begin anew."],
  ["m", "Your method raises a KeyError that nobody catches. What does the client get?", ["The status UNKNOWN","The status NOT_FOUND","A KeyError","HTTP 500 with a stack trace"], 0, "With the text of the exception. Set a fitting code with context.abort."],
  ["m", "Which status code is the usual one for a repetition?", ["INVALID_ARGUMENT","PERMISSION_DENIED","NOT_FOUND","UNAVAILABLE"], 3, "The server was probably not reached. The others stay the same."],
  ["m", "What is a gRPC channel, and how do you use it?", ["An object per call, closed at once","A long-lived connection that is created once and used by many calls at the same time","A thread of the server","A queue between two services"], 1, "A channel per request is the most frequent performance mistake."],
  ["m", "Why does an ordinary TCP load balancer distribute gRPC badly?", ["It cannot read UDP","It changes the order of the bytes","It distributes connections, and the client keeps only one","It closes each connection at once"], 2, "You need balancing per call, by a proxy that knows HTTP/2 or in the client."],
  ["m", "How many open streams can block `grpc.server(ThreadPoolExecutor(max_workers=10))`?", ["10","1","100","None, streams need no thread"], 0, "Each stream occupies its thread as long as it lasts."],
  ["m", "Where does the token of the caller belong?", ["In the first field of each message","In the name of the method","In the .proto file","In the metadata"], 3, "Metadata are the headers of gRPC. An interceptor reads them."],
  ["m", "What does a server interceptor correspond to in a web framework?", ["To a template","To middleware","To a database session","To a route"], 1, "It sees each call before the method: login, metrics, errors."],
  ["m", "You delete the field `price = 3`. What do you write into the message?", ["Nothing","`price = 0;`","`reserved 3;`","`deleted 3;`"], 2, "So the compiler prevents that somebody gives the number a new meaning."],
  ["m", "Why can a browser not call a gRPC server directly?", ["JavaScript has no access to HTTP/2 trailers and frames, which gRPC needs","Browsers cannot send binary data","Browsers do not know HTTP/2","gRPC works only with Python"], 0, "gRPC-Web with a proxy such as Envoy translates."],
  ["m", "What is the best reason for gRPC between Python services?", ["It makes Python code faster","It needs no server","It is easier to read in the browser","A strict contract with generated code, streams and deadlines, also across languages"], 3, "The time for parsing is rarely what costs you."],
  ["o", `def varint(n):
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    out.append(n)
    return out.hex(" ")

print(varint(3), "/", varint(128), "/", varint(300))`, ["03 / 80 / 12 c0","03 / 80 01 / ac 02","03 / 01 80 / 02 ac","03 / 80 00 / ac 01"], 1, "Seven bits per byte, the lowest first. The highest bit says that more follows."],
  ["o", `def tag(number, wire_type):
    return number << 3 | wire_type

print([tag(1, 0), tag(2, 2), tag(15, 0), tag(16, 0)], 0x12 >> 3, 0x12 & 7)`, ["[1, 4, 15, 16] 2 2","[8, 18, 120, 128] 1 2","[8, 18, 120, 128] 2 2","[10, 22, 150, 160] 2 2"], 2, "The number is shifted by three bits. From 16 on the tag is above 127 and needs a second byte."],
  ["o", `DEFAULTS = {"count": 0, "shelf": "", "active": False}
def receive(sent):
    return DEFAULTS | sent

print(receive({"count": 0}) == receive({}), receive({"shelf": "B1"})["active"])`, ["True False","False False","True None","False None"], 0, "Without `optional` a zero that was sent and a missing field look the same."],
  ["o", `import struct
def frame(message):
    return struct.pack(">BI", 0, len(message)) + message

data = frame(b"abc") + frame(b"") + frame(b"hello")
sizes, i = [], 0
while i < len(data):
    compressed, size = struct.unpack_from(">BI", data, i)
    sizes.append(size)
    i += 5 + size
print(sizes, len(data))`, ["[3, 5] 18","[3, 0, 5] 8","[8, 5, 10] 23","[3, 0, 5] 23"], 3, "gRPC puts five bytes in front of each message: a flag and the length. 15 + 8 = 23."],
  ["o", `def outer(handler):
    def wrapped(request): return "o(" + handler(request) + ")"
    return wrapped
def inner(handler):
    def wrapped(request): return "i(" + handler(request) + ")"
    return wrapped

handler = str.upper
for wrap in reversed([outer, inner]):
    handler = wrap(handler)
print(handler("x"))`, ["i(o(X))","o(i(X))","o(X)","i(X)"], 1, "Wrapping from the back makes the first interceptor the outermost one."],
  ["o", `import asyncio
log = []
async def method():
    try:
        log.append("begin")
        await asyncio.sleep(60)
        log.append("done")
    finally:
        log.append("clean up")

async def main():
    try:
        async with asyncio.timeout(0.05):
            await method()
    except TimeoutError:
        log.append("DEADLINE_EXCEEDED")

await main()
print(log)`, ["['begin', 'DEADLINE_EXCEEDED']","['begin', 'done', 'clean up']","['begin', 'clean up', 'DEADLINE_EXCEEDED']","['begin', 'DEADLINE_EXCEEDED', 'clean up']"], 2, "The coroutine is cancelled, its finally block runs, and then the caller sees the error."],
  ["o", `import asyncio
async def watch(product):
    for quantity in (5, 4, 0):
        yield product, quantity

async def main():
    seen = []
    async for product, quantity in watch(7):
        seen.append(quantity)
        if quantity < 5:
            break
    return seen

print(await main())`, ["[5, 4]","[5]","[5, 4, 0]","[(7, 5), (7, 4)]"], 0, "A server stream is an asynchronous generator, and the client may leave early."],
  ["o", `OLD = {1: "product_id", 3: "price"}
NEW = {1: "product_id", 3: "weight"}
def read(schema, wire):
    return {schema[n]: v for n, v in wire.items() if n in schema}

wire = {1: 7, 3: 1999, 9: "x"}
print(read(NEW, wire))`, ["{'product_id': 7, 'price': 1999}","KeyError: 9","{'product_id': 7}","{'product_id': 7, 'weight': 1999}"], 3, "The reused number gives the old value a new meaning. The unknown number 9 is skipped."],
  ["o", `RETRY = {"UNAVAILABLE"}
def call(answers, attempts=3):
    for n in range(1, attempts + 1):
        code = answers[n - 1]
        if code not in RETRY:
            break
    return code, n

print(call(["UNAVAILABLE", "OK"]), call(["NOT_FOUND", "OK"]), call(["UNAVAILABLE"] * 3))`, ["('OK', 2) ('OK', 2) ('UNAVAILABLE', 3)","('OK', 2) ('NOT_FOUND', 1) ('UNAVAILABLE', 3)","('OK', 1) ('NOT_FOUND', 1) ('UNAVAILABLE', 2)","('UNAVAILABLE', 1) ('NOT_FOUND', 1) ('UNAVAILABLE', 1)"], 1, "Only codes from the list are repeated, and at most three times."],
  ["o", `from itertools import cycle
servers = ["a", "b", "c"]
per_connection = {"client": servers[0]}
by_call = cycle(servers)

one = [per_connection["client"] for _ in range(6)]
two = [next(by_call) for _ in range(6)]
print({s: one.count(s) for s in servers}, {s: two.count(s) for s in servers})`, ["{'a': 2, 'b': 2, 'c': 2} {'a': 2, 'b': 2, 'c': 2}","{'a': 6, 'b': 0, 'c': 0} {'a': 6, 'b': 0, 'c': 0}","{'a': 6, 'b': 0, 'c': 0} {'a': 2, 'b': 2, 'c': 2}","{'a': 1, 'b': 0, 'c': 0} {'a': 2, 'b': 2, 'c': 2}"], 2, "With one long connection one server gets everything. round_robin distributes the calls."],
  ["o", `def grpc_timeout(seconds):
    ms = round(seconds * 1000)
    return f"{ms}m"

def left(header, used_ms):
    return max(0, int(header[:-1]) - used_ms)

h = grpc_timeout(0.5)
print(h, left(h, 200), left(h, 700))`, ["500m 300 0","0.5m 300 -200","500m 300 -200","500m 200 0"], 0, "The header carries the remaining time; the unit m means milliseconds, not minutes."],
  ["o", `class Abort(Exception): pass
class Context:
    code = "OK"
    def abort(self, code):
        self.code = code
        raise Abort

def get_stock(product, context):
    if product != 7:
        context.abort("NOT_FOUND")
    return 12

out = []
for product in (7, 9):
    context = Context()
    try: out.append(get_stock(product, context))
    except Abort: out.append(context.code)
print(out)`, ["[12, 12]","['OK', 'NOT_FOUND']","[12, None]","[12, 'NOT_FOUND']"], 3, "abort raises, so the line after it does not run. No return is needed."],
  ["t", "What is gRPC, and what do you get compared with JSON over HTTP?", "gRPC is a system for remote calls. A .proto file describes services, methods and messages, and a tool generates the messages, the client stub and the base class of the server for many languages. Compared with JSON over HTTP you get a contract with types that is checked, a compact binary format, many parallel calls over one HTTP/2 connection, streams in both directions, deadlines that travel along, and uniform status codes. You pay with a tool chain, traffic that you cannot read directly, and missing support in browsers, so I use it mainly between services of our own."],
  ["t", "How do you change a .proto file without breaking existing clients?", "I remember that old and new programs run at the same time, and that only the field numbers travel. Allowed are new fields with new numbers, new methods, and new names. The old side skips unknown fields, the new one sees default values, so my code has to cope with zeros. Forbidden are new meanings for old numbers, changed numbers and most changes of types, because old bytes would be read wrongly without any error. Deleted fields are reserved. A tool such as buf compares the versions in the build. For a really different contract I create a new package, for example v2, and run both for a while."],
  ["t", "How do deadlines work in gRPC, and what must you do yourself in Python?", "The client passes timeout with each call; without it there is no limit at all. gRPC turns it into a deadline and sends the remaining time in a header. When it has passed, the client gets DEADLINE_EXCEEDED, and on a grpc.aio server the coroutine is cancelled, whereas a method in the thread server runs on unless it asks context.is_active(). If my server calls others, I have to pass the rest myself with context.time_remaining(), since Python does not do this automatically. And the error does not say whether the work was done, so I repeat only idempotent methods."],
  ["t", "When do you take grpc.aio, and when the server with threads?", "It depends on the libraries in my methods. With asynchronous drivers and many open streams I take grpc.aio, because a waiting coroutine costs little, while in the thread server every open stream occupies a thread; ten workers and ten streams block all other calls. If my code uses blocking libraries, the thread server is simpler and safer, since one blocking call in asyncio would stop everything. In both cases one process uses one core, so I start several processes or pods. And I create channels and servers only after a fork."],
  ["t", "You scale from one to five gRPC servers, but only one is busy. Explain and fix it.", "A gRPC client keeps one HTTP/2 connection open and sends all its calls through it. A normal balancer or a Kubernetes Service distributes connections when they are made, so the existing one stays with the first server. There are three solutions. A proxy that understands HTTP/2 and distributes single calls, such as Envoy or a service mesh. Balancing in the client: a DNS name that yields all addresses, in Kubernetes a headless service, and the policy round_robin. Or a maximum age for connections on the server, so that clients reconnect from time to time and spread out."],
  ["t", "Which four kinds of calls are there, and how do you choose?", "Unary has one request and one answer, server streaming one request and many answers, client streaming many requests and one answer, bidirectional streaming many on both sides. I begin with unary, because it is easy to repeat, balance, limit and test. I use a server stream for changes that go on or for very large results, a client stream for large uploads, both directions for a real conversation, such as a device that reports and receives commands. For each stream I plan what happens when it breaks: the client reconnects and says from which position it wants to go on."],
  ["t", "How do errors work in gRPC? What do you do in the server and in the client?", "There are 17 status codes, such as NOT_FOUND, INVALID_ARGUMENT or UNAVAILABLE. In the server I end a call with context.abort, a code and a short text. An exception that is not caught becomes UNKNOWN and its text reaches the client, so an interceptor catches everything, logs it and sends INTERNAL without details. The client catches AioRpcError and decides by error.code(). I repeat UNAVAILABLE with growing pauses, best by a retryPolicy in the service config, and DEADLINE_EXCEEDED only for idempotent methods. For structured details there is the package grpcio-status."],
  ["t", "Why are protobuf messages smaller than JSON, and what are the disadvantages?", "Protobuf writes for each field only a tag from the number and the wire type, and then the value. Names, quotes and commas are missing, small whole numbers need one byte, and fields with default values are left out. That saves space and parsing time. The disadvantages: without the .proto file nobody can read the message, a debugger or curl shows only bytes, and a missing field cannot be told from a default value unless it is optional. Repetitive JSON with compression often comes close in size, so size alone is seldom a good reason."],
  ["t", "What belongs in an interceptor, what in metadata, and what in the message?", "In the interceptor goes what every method needs: checking the token, metrics, traces, logging, and the conversion of unexpected exceptions into a clean status. Metadata are pairs of key and text like HTTP headers; they carry the technical things that the interceptors use: token, trace id, idempotency key. The message contains what the method needs for its work, and it is described in the contract, unlike the metadata. In Python I pay attention that intercept_service runs when the handler is looked up; to measure or catch errors, I must return a handler that wraps the original one."],
  ["t", "How do you test a gRPC service in Python?", "In three layers. The logic stands in ordinary classes without gRPC, and gets ordinary unit tests. For the service I start a real grpc.aio server in the test on port 0, so that the system chooses a free port, open a channel to it, and call it through the generated stub; that takes milliseconds and checks codes, metadata, interceptors and deadlines too. Third, the contract: buf breaking or a similar comparison in the build finds changes that would break old clients. On the client side I replace the stub by a small fake class that raises errors and delays, and look at how my code reacts."],
  ["c", "Varints", "Write `encode(n)` and `decode(data)` for the whole numbers of protobuf. `encode` returns bytes: seven bits per byte, lowest first, the highest bit set if more follows; a negative number raises `ValueError`. `decode` returns `(value, rest)`, where `rest` are the bytes after the number; if the data end in the middle of a number (or are empty), raise `ValueError`.", `def encode(n):
    return bytes([n % 256])

def decode(data):
    return data[0], data[1:]`, `assert encode(0) == b"\\x00" and encode(127) == b"\\x7f", "one byte up to 127"
assert encode(128) == b"\\x80\\x01" and encode(300) == b"\\xac\\x02"
assert decode(b"\\xac\\x02abc") == (300, b"abc")
assert decode(b"\\x00") == (0, b"")
for n in (1, 255, 16383, 16384, 2 ** 40, 2 ** 63):
    assert decode(encode(n) + b"!") == (n, b"!"), n
for broken in (b"", b"\\x80", b"\\xff\\xff"):
    try: decode(broken)
    except ValueError: pass
    else: raise AssertionError("incomplete number")
try: encode(-1)
except ValueError: pass
else: raise AssertionError("negative")`, `def encode(n):
    if n < 0:
        raise ValueError("negative")
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    out.append(n)
    return bytes(out)

def decode(data):
    value = 0
    for i, byte in enumerate(data):
        value |= (byte & 127) << (7 * i)
        if byte < 128:
            return value, data[i + 1:]
    raise ValueError("incomplete")`],
  ["c", "Which changes break?", "Write `breaking(old, new)`. A schema is `{\"fields\": {number: (name, type)}, \"reserved\": {numbers}}`. Return a sorted list of texts: `\"3: type changed\"` if a number exists in both with different types; `\"3: deleted, not reserved\"` if a number of `old` is neither a field nor reserved in `new`; `\"3: reserved number used\"` if `new` uses a number that is reserved in `old`. New names and new fields are fine.", `def breaking(old, new):
    return []`, `def s(fields, reserved=()): return {"fields": fields, "reserved": set(reserved)}
old = s({1: ("id", "int32"), 2: ("count", "int32"), 3: ("price", "int32")}, [4])
assert breaking(old, old) == []
assert breaking(old, s({1: ("id", "int32"), 2: ("quantity", "int32"), 3: ("price", "int32"), 5: ("shelf", "string")}, [4])) == [], "new names and new numbers are fine"
assert breaking(old, s({1: ("id", "int32"), 2: ("count", "string")}, [3, 4])) == ["2: type changed"]
assert breaking(old, s({1: ("id", "int32"), 2: ("count", "int32")}, [4])) == ["3: deleted, not reserved"]
assert breaking(old, s({1: ("id", "int32"), 2: ("count", "int32"), 3: ("price", "int32"), 4: ("x", "int32")})) == ["4: reserved number used"]
assert breaking(old, s({2: ("count", "bool"), 4: ("x", "int32")})) == ["1: deleted, not reserved", "2: type changed", "3: deleted, not reserved", "4: reserved number used"]`, `def breaking(old, new):
    found = []
    for number, (_, kind) in old["fields"].items():
        if number in new["fields"]:
            if new["fields"][number][1] != kind:
                found.append(f"{number}: type changed")
        elif number not in new["reserved"]:
            found.append(f"{number}: deleted, not reserved")
    for number in new["fields"]:
        if number in old["reserved"]:
            found.append(f"{number}: reserved number used")
    return sorted(found)`],
  ["c", "Interceptors", "Write `build(method, handler, interceptors)`. An interceptor is an async function `(request, context, proceed)`; `await proceed()` runs the next one and in the end `handler(request, context)`. The first in the list is the outermost. Then write the interceptor `clean_errors`: an `RpcError` passes unchanged, every other `Exception` is appended to `context[\"log\"]` as the name of its type and becomes `RpcError(\"INTERNAL\")`. `build` returns an async function `(request, context)` and sets `context[\"method\"]` before anything runs.", `class RpcError(Exception):
    pass

def build(method, handler, interceptors):
    return handler

async def clean_errors(request, context, proceed):
    return await proceed()`, `order = []
def named(n):
    async def interceptor(request, context, proceed):
        order.append(n)
        result = await proceed()
        order.append("/" + n)
        return result
    return interceptor
async def double(request, context):
    order.append(context["method"])
    return request * 2
call = build("Double", double, [named("a"), named("b")])
assert await call(4, {}) == 8
assert order == ["a", "b", "Double", "/b", "/a"], order
assert await call(5, {}) == 10, "it can be called again"
assert await build("Double", double, [])(1, {}) == 2
async def refuse(request, context, proceed): raise RpcError("UNAUTHENTICATED")
async def broken(request, context): return {}["x"]
async def outcome(*parts):
    context = {"log": []}
    try: await build("M", *parts)(1, context)
    except Exception as e: return type(e).__name__, str(e), context["log"]
assert await outcome(broken, [clean_errors]) == ("RpcError", "INTERNAL", ["KeyError"])
order.clear()
assert await outcome(double, [clean_errors, refuse]) == ("RpcError", "UNAUTHENTICATED", []) and order == [], "the method must not run"`, `class RpcError(Exception):
    pass

def build(method, handler, interceptors):
    async def call(request, context):
        context["method"] = method
        async def step(i):
            if i == len(interceptors):
                return await handler(request, context)
            return await interceptors[i](request, context, lambda: step(i + 1))
        return await step(0)
    return call

async def clean_errors(request, context, proceed):
    try:
        return await proceed()
    except RpcError:
        raise
    except Exception as error:
        context["log"].append(type(error).__name__)
        raise RpcError("INTERNAL") from None`],
],
/* == end grpc-python == */
/* == graphql-python == */
'graphql-python': [
  ["m", "Who decides in GraphQL which fields an answer contains?", ["The client, in its query","The server, for each address","The database","The version number of the interface"], 0, "The server only describes what there is."],
  ["m", "What does `title: String!` mean in a schema?", ["The title is important","The title must be unique","The title is never null","The title is only for staff"], 2, "Without the exclamation mark null is allowed."],
  ["m", "What does Strawberry make out of `photo: str | None`?", ["`photo: String!`","`photo: String`","`photo: [String]`","An error, unions are not allowed"], 1, "Nullable is the normal case in GraphQL, so there is simply no exclamation mark."],
  ["m", "How does a client see the Python field `starts_at` by default?", ["starts_at","StartsAt","starts-at","startsAt"], 3, "Strawberry converts names into camel case."],
  ["m", "When is a misspelt field in a query noticed?", ["Before the execution, when the query is checked against the schema","When the resolver of this field runs","Only in the client","Never, it becomes null"], 0, "Validation comes first, so nothing has run yet."],
  ["m", "What is a resolver?", ["A tool that solves merge conflicts","The function that delivers the value of a field","A part of the DNS","A type for input"], 1, "For plain attributes the library supplies one that reads the attribute."],
  ["m", "Fifty talks, each with a speaker, without a DataLoader. How many database queries?", ["1","2","50","51"], 3, "One for the list and one per talk: N+1."],
  ["m", "What does a DataLoader do?", ["It loads the schema from a file","It distributes queries among several databases","It collects keys from many resolvers and loads them with one call","It checks the rights"], 2, "And within the request it is a cache as well."],
  ["m", "Which two conditions must the result of the batch function fulfil?", ["The same length and the same order as the keys","Sorted by id and without duplicates","A dict and not empty","At most 100 entries and no None"], 0, "Therefore put the rows into a dict and build the list from the keys."],
  ["m", "A key does not exist in the database. What does the batch function return for it?", ["Nothing, the list gets shorter","None (or an exception object) in its place","An empty list for all","The next existing row"], 1, "If the list got shorter, all the following would shift."],
  ["m", "How does a DataLoader decide when to start the batch?", ["After 100 milliseconds","When 100 keys are there","It lets the event loop run it in the next round, after the ready resolvers have asked","When the client says so"], 2, "Therefore the resolvers have to run at the same time."],
  ["m", "Why should a DataLoader not be global?", ["It would be too slow","Python forbids global futures","It could only load one type","It would keep old data and give one user what another one was allowed to see"], 3, "One per request, in the context."],
  ["m", "What happens in Strawberry with an ordinary `def` resolver that blocks for 200 ms?", ["It stops the event loop for 200 ms, and with it all requests","It runs in a thread of its own","It is cancelled","Nothing, GraphQL is asynchronous"], 0, "Unlike the path functions of FastAPI, it is not moved into a thread."],
  ["m", "A nullable field fails. What does the client get?", ["HTTP 500 without data","An empty answer","The rest of the data, null for this field, and an entry in `errors` with the path","The previous value"], 2, "GraphQL can answer in part, usually with HTTP 200."],
  ["m", "How should a mutation say “sold out”?", ["As an exception with the text “sold out”","As a type of its own in the union of results","With HTTP 409","With null"], 1, "It is an expected result. The client can treat it with `... on SoldOut`."],
  ["m", "Why is a limit on requests per minute not enough for GraphQL?", ["GraphQL has no HTTP requests","Clients have no IP address","Limits work only with GET","One single request can ask for millions of objects or contain a thousand aliases"], 3, "Limit the depth, the aliases, the tokens and the cost too."],
  ["m", "What are persisted queries?", ["Queries known from the build; the client sends only their number","Queries that run again every minute","Queries whose results stay in the database","Queries of the administrator"], 0, "With an allow list the server accepts no other questions."],
  ["m", "Why do CDNs and proxies store nothing for ordinary GraphQL requests?", ["The answers are encrypted","The answers are too small","All go as POST to one address","GraphQL forbids it"], 2, "With persisted queries via GET it becomes possible again."],
  ["m", "Where do you check that only staff can see `speaker.email`?", ["At the address /graphql","At the field or in the layer that loads the data","In the app","In the name of the field"], 1, "There are many ways through the graph to the same object."],
  ["m", "In which situation is GraphQL most worthwhile?", ["One website and one backend by the same small team","A public interface for file downloads","Two Python services that exchange numbers","Several different clients that need different pieces of linked data"], 3, "Otherwise you pay for loaders, limits and rights per field without much use."],
  ["o", `async def load(ids):
    rows = [(1, "Ada"), (2, "Guido"), (3, "Grace")]     # sorted by the database
    return [name for i, name in rows if i in ids]

keys = [3, 1]
print(dict(zip(keys, await load(keys))))`, ["{3: 'Grace', 1: 'Ada'}","{1: 'Ada', 3: 'Grace'}","{3: 'Ada', 1: 'Grace'}","{3: 'Grace'}"], 2, "The classic bug: the order of the rows is not the order of the keys."],
  ["o", `async def load(ids):
    by_id = {i: n for i, n in [(1, "Ada"), (3, "Grace")]}
    return [by_id.get(i) for i in ids]

print(await load([3, 2, 1]))`, ["['Grace', None, 'Ada']","['Ada', 'Grace']","['Ada', None, 'Grace']","KeyError: 2"], 0, "Same length, same order, None in the place of the missing one."],
  ["o", `import asyncio
class Loader:
    def __init__(self): self.batches, self.waiting = [], []
    async def load(self, key):
        if not self.waiting:
            asyncio.get_running_loop().call_soon(self.dispatch)
        future = asyncio.get_running_loop().create_future()
        self.waiting.append((key, future))
        return await future
    def dispatch(self):
        self.batches.append([k for k, _ in self.waiting])
        for k, f in self.waiting: f.set_result(k * 10)
        self.waiting = []

a, b = Loader(), Loader()
await asyncio.gather(*(a.load(i) for i in (1, 2, 3)))
for i in (1, 2, 3):
    await b.load(i)
print(a.batches, b.batches)`, ["[[1, 2, 3]] [[1, 2, 3]]","[[1], [2], [3]] [[1], [2], [3]]","[[1, 2, 3]] [[1], [2], [3]]","[[1], [2], [3]] [[1, 2, 3]]"], 2, "Awaiting one after the other gives each key a round of its own."],
  ["o", `def objects(levels, first):
    total, parents = 0, 1
    for _ in range(levels):
        parents *= first
        total += parents
    return total

print(objects(1, 20), objects(3, 20), objects(5, 10))`, ["20 60 50","20 8420 111110","20 8000 100000","21 8421 111111"], 1, "20 + 400 + 8000. Each level multiplies, so the depth is what costs."],
  ["o", `def snake_to_camel(name):
    first, *rest = name.split("_")
    return first + "".join(w.capitalize() for w in rest)

print([snake_to_camel(n) for n in ("title", "starts_at", "speaker_home_page")])`, ["['Title', 'StartsAt', 'SpeakerHomePage']","['title', 'starts_at', 'speaker_home_page']","['title', 'startsat', 'speakerhomepage']","['title', 'startsAt', 'speakerHomePage']"], 3, "This is what the client sees of your Python names."],
  ["o", `calls = []
class Talk:
    def title(self): calls.append("title"); return "GIL"
    def speaker(self): calls.append("speaker"); return "Ada"

def execute(obj, fields):
    return {f: getattr(obj, f)() for f in fields}

print(execute(Talk(), ["title"]), calls)`, ["{'title': 'GIL'} ['title']","{'title': 'GIL', 'speaker': 'Ada'} ['title', 'speaker']","{'title': 'GIL'} ['title', 'speaker']","{'title': 'GIL', 'speaker': None} ['title']"], 0, "What is not asked for is not calculated."],
  ["o", `import asyncio
log = []
async def field(name, rounds):
    log.append(name)
    for _ in range(rounds): await asyncio.sleep(0)
    log.append("/" + name)

async def main():
    await asyncio.gather(field("photo", 2), field("name", 1))
    return log
print(await main())`, ["['photo', '/photo', 'name', '/name']","['photo', 'name', '/name', '/photo']","['name', '/name', 'photo', '/photo']","['photo', 'name', '/photo', '/name']"], 1, "Siblings run at the same time; the quicker one is ready first."],
  ["o", `class Null(Exception): pass
def complete(value, nullable):
    if value is None and not nullable: raise Null
    return value
def talk(photo, photo_nullable, talk_nullable):
    try: return {"photo": complete(photo, photo_nullable)}
    except Null: return complete(None, talk_nullable)

print(talk(None, True, True), talk(None, False, True), talk("p.jpg", False, True))`, ["{'photo': None} {'photo': None} {'photo': 'p.jpg'}","None None {'photo': 'p.jpg'}","{'photo': None} None {'photo': 'p.jpg'}","{'photo': None} {} {'photo': 'p.jpg'}"], 2, "If the field may not be null, its parent becomes null instead."],
  ["o", `response = {"status": 200, "data": {"talks": [{"photo": None}]}, "errors": [{"path": ["talks", 0, "photo"]}]}
def http_monitor(r): return r["status"] < 400
def graphql_monitor(r): return r["status"] < 400 and not r.get("errors")
print(http_monitor(response), graphql_monitor(response), response["errors"][0]["path"][-1])`, ["False False photo","True True photo","True False 0","True False photo"], 3, "Status 200 does not mean that everything worked. Look at `errors` too."],
  ["o", `from dataclasses import dataclass
@dataclass
class Registered: seat: int
@dataclass
class SoldOut: waiting: int

def register(free):
    return Registered(free) if free else SoldOut(12)

def app(result):
    match result:
        case Registered(seat): return f"seat {seat}"
        case SoldOut(waiting): return f"{waiting} waiting"
print(app(register(3)), "/", app(register(0)))`, ["seat 3 / 12 waiting","seat 3 / seat 0","3 waiting / 12 waiting","seat 3 / None"], 0, "An expected result is a type, and the client treats each case."],
  ["o", `import re
def aliases(query):
    return len(re.findall(r"\\w+\\s*:\\s*\\w+\\s*\\(", query))
attack = "mutation { " + " ".join(f'a{i}: login(pin: "{i:04}") {{ ok }}' for i in range(500)) + " }"
requests = 1
print(requests, aliases(attack), aliases('{ talks(first: 5) { title } }'))`, ["500 500 0","1 1 1","1 500 0","1 500 1"], 2, "One request, five hundred attempts. A limit per request does not see it."],
  ["o", `cache = {}
def load(user, key):
    if key not in cache:
        cache[key] = "secret" if user == "staff" else "hidden"
    return cache[key]

print(load("staff", "email:7"), load("guest", "email:7"))`, ["secret hidden","secret secret","hidden hidden","hidden secret"], 1, "A cache that outlives the request gives away what was loaded with other rights."],
  ["t", "What problem does GraphQL solve, and what does it cost?", "With REST a screen often needs several requests one after another and gets many fields that it does not use, or the server collects special addresses for each client. With GraphQL the client describes the shape of the answer and gets it with one request, checked against a schema with types. That suits several clients with different needs. The costs are on the server: unknown queries, the N+1 problem, limits for depth and cost, rights on each field instead of each address, no HTTP caching, monitoring that has to look into the answer. For a single client by the same team this is seldom worth it."],
  ["t", "Explain the N+1 problem in GraphQL and its solution.", "The resolver of a field is called for each parent object. If a list has 50 talks and the resolver of speaker makes a query, there are 51 queries. The resolver cannot see its neighbours, and the server does not know beforehand whether speakers are wanted at all. The solution is a DataLoader: each resolver calls load with its key and waits. In the next round of the event loop the loader calls a batch function with all the keys, which makes one query with IN. The results are handed out, so 51 becomes 2. A test that counts the queries keeps it that way."],
  ["t", "Which rules apply to the batch function of a DataLoader, and what goes wrong otherwise?", "It gets a list of keys and must return a list of exactly the same length in exactly the same order. The database promises neither: rows come in any order, and missing ones are simply absent. If I returned the rows directly, talks would get the wrong speakers without any error. So I build a dict from key to row and create the result from the keys, with None or an exception object for missing ones. For relations with many children I group the rows by key and return a list of lists. In addition the loader must live only as long as the request."],
  ["t", "How does a DataLoader know when to start its batch?", "It uses the event loop. The first load call creates a future and schedules the dispatch with call_soon, so for the next round. In the current round all other resolvers that are ready still run and register their keys, since the executor started them together with gather. Then the dispatch takes the list, calls the batch function, and fulfils the futures. It follows that it does nothing for you if you await load in a for loop, because every key gets its own round. For several keys I use load_many or gather."],
  ["t", "How do you protect a public GraphQL server against expensive queries?", "One request can ask for millions of objects, so limits per request are not enough. I limit the depth, the number of aliases and the number of tokens, in Strawberry with ready extensions. Each list has a maximum page size. A cost calculation before the execution multiplies the page sizes and refuses what is too expensive, and I can subtract the cost from a budget per user instead of counting requests. There is a time limit for the whole request and for each database query. If only our own apps are clients, I allow only persisted queries from the build, which is the safest solution."],
  ["t", "How do you treat errors in GraphQL?", "I distinguish expected and unexpected ones. Expected results such as sold out or already registered are part of the schema: the mutation returns a union, and the client has to deal with each case. Unexpected ones, such as a database failure, appear in errors with a path; an extension masks the details and I log them. Since partial answers are possible, I decide for each field whether it may be null: a failing non-null field makes its parent null, up to the whole answer. And because the status is mostly 200, the monitoring has to count the errors in the answers."],
  ["t", "Where do you check permissions in a GraphQL application?", "Not only at the entrance, since there is just one address and many ways through the graph to the same object. Authentication happens once per request: the context contains the user. Authorization stands where the data are loaded, in the service layer or in the loader, so that every way passes it; for single fields Strawberry offers permission classes. I also pay attention that a DataLoader is created per request, otherwise it would hand objects to a user that were loaded for another one. A test asks for the protected field through several paths."],
  ["t", "How do you develop a GraphQL schema further without versions?", "Adding is always possible: new types, new fields, new optional arguments, because clients get only what they ask for. Removing and renaming are breaking changes. So I add the new field beside the old one, mark the old one as deprecated with a reason, and look into the logs at who still uses it, which works well because each query names its fields. When nobody does any more, I remove it. Changes from nullable to non-null in arguments, or the other way round in results, also break clients. The exported schema lies in the repository, and a tool compares it in every pull request."],
  ["t", "How does caching work with GraphQL, compared to REST?", "With REST each resource has an address, so browsers, proxies and a CDN can store answers by Cache-Control and ETag. GraphQL sends different questions as POST to one address, which these caches do not store. So the cache moves: clients such as Apollo store objects by type and id, which is why each query should ask for the id. On the server a DataLoader avoids double loading within a request, and Redis stores objects or expensive fields. With persisted queries a GET with a hash is possible, and then a CDN can store public answers again."],
  ["t", "How do you test a GraphQL API built with Strawberry?", "Most of the logic lies in functions and services without GraphQL and gets ordinary tests. For the schema I call schema.execute with a query, variables and a context with a fake user, without any HTTP, and check data and errors. Important tests are: the number of database queries for a list, so that no N+1 creeps in, protected fields through various paths, queries that are too deep or too expensive and have to be refused, and the partial answer when one field fails. A few tests go through HTTP to check login and context. And the exported schema is compared with the stored version."],
  ["c", "A DataLoader", "Write the class `DataLoader(batch)`. `load(key)` returns something you can await with the value for the key. All keys that are requested in the same round of the event loop go to `await batch(keys)` in **one** call, each key once, in the order of the first request. The same key is loaded only once during the life of the loader. If the batch returns an exception object in one place, only the waiting code for this key gets it raised; if the lengths do not match, all get a `ValueError`. `clear(key)` forgets a key.", `import asyncio

class DataLoader:
    def __init__(self, batch):
        self.batch = batch
    async def load(self, key):
        return (await self.batch([key]))[0]
    def clear(self, key):
        pass`, `batches = []
async def batch(keys):
    batches.append(list(keys))
    await asyncio.sleep(0)
    return [KeyError(k) if k < 0 else k * 10 for k in keys]
loader = DataLoader(batch)
async def get(k): return await loader.load(k)
assert await asyncio.gather(*(get(k) for k in (3, 1, 3, 2))) == [30, 10, 30, 20]
assert batches == [[3, 1, 2]], batches
assert await get(1) == 10 and batches == [[3, 1, 2]], "the second time from the cache"
loader.clear(1)
assert await get(1) == 10 and batches[-1] == [1]
good, bad = await asyncio.gather(get(5), get(-1), return_exceptions=True)
assert good == 50 and isinstance(bad, KeyError), "only one key fails"
async def short(keys): return [1]
broken = DataLoader(short)
async def get2(k): return await broken.load(k)
results = await asyncio.gather(get2(1), get2(2), return_exceptions=True)
assert [type(r) for r in results] == [ValueError, ValueError]`, `import asyncio

class DataLoader:
    def __init__(self, batch):
        self.batch, self.futures, self.waiting, self.tasks = batch, {}, [], set()

    def load(self, key):
        if key not in self.futures:
            loop = asyncio.get_running_loop()
            future = self.futures[key] = loop.create_future()
            if not self.waiting:
                loop.call_soon(self._dispatch)
            self.waiting.append((key, future))
        return self.futures[key]

    def clear(self, key):
        self.futures.pop(key, None)

    def _dispatch(self):
        waiting, self.waiting = self.waiting, []
        task = asyncio.ensure_future(self._run(waiting))
        self.tasks.add(task)
        task.add_done_callback(self.tasks.discard)

    async def _run(self, waiting):
        try:
            values = await self.batch([key for key, _ in waiting])
            if len(values) != len(waiting):
                raise ValueError("wrong number of results")
        except Exception as error:
            values = [error] * len(waiting)
        for (_, future), value in zip(waiting, values):
            if future.done():
                continue
            if isinstance(value, Exception):
                future.set_exception(value)
            else:
                future.set_result(value)`],
  ["c", "Depth and cost", "A query is a list of fields `(name, first, children)`: `first` is None for a single value or object and a number for a list, `children` is a list of fields. Write `depth(fields)`, the number of levels (0 for an empty list), and `cost(fields)`: each field costs 1 for each time it is resolved, and a list with `first` n resolves its children n times. Write `check(fields, max_depth, max_cost)`, which raises `ValueError(\"depth\")` or `ValueError(\"cost\")` (the depth is checked first), otherwise returns the cost.", `def depth(fields):
    return 1

def cost(fields):
    return len(fields)

def check(fields, max_depth, max_cost):
    return cost(fields)`, `title = ("title", None, [])
assert depth([]) == 0 and cost([]) == 0
assert depth([title]) == 1 and cost([title]) == 1
talks = [("talks", 50, [title, ("speaker", None, [("name", None, [])])])]
assert depth(talks) == 3
assert cost(talks) == 1 + 50 * (1 + 1 + 1), cost(talks)
deep = [("a", 20, [("b", 20, [("c", 20, [title])])])]
assert cost(deep) == 1 + 20 + 400 + 8000 and depth(deep) == 4
assert depth([title, deep[0]]) == 4 and cost([title, deep[0]]) == 8422
assert check(talks, 5, 1000) == 151
def why(*a):
    try: check(*a)
    except ValueError as e: return str(e)
assert why(deep, 3, 10) == "depth" and why(deep, 4, 8000) == "cost" and why(deep, 4, 8421) is None`, `def depth(fields):
    return max((1 + depth(children) for _, _, children in fields), default=0)

def cost(fields):
    return sum(1 + (1 if first is None else first) * cost(children) for _, first, children in fields)

def check(fields, max_depth, max_cost):
    if depth(fields) > max_depth:
        raise ValueError("depth")
    total = cost(fields)
    if total > max_cost:
        raise ValueError("cost")
    return total`],
  ["c", "Execute with partial answers", "Write the async function `execute(fields, parent, resolvers, errors, path=())`. `fields` is a dict from name to child fields (a dict, or None for a value). `resolvers` maps a name to an async function that gets `parent`; without an entry take `parent[name]`. All fields of a level run **at the same time**. If a resolver raises an `Exception`, the field becomes None and `errors` gets `{\"path\": [...], \"message\": str(error)}`. For lists each element is executed, and its index is part of the path. None stays None. Return a dict in the order of `fields`.", `import asyncio

async def execute(fields, parent, resolvers, errors, path=()):
    result = {}
    for name in fields:
        result[name] = await resolvers[name](parent)
    return result`, `started = []
async def talks(p): return [{"title": "GIL", "id": 1}, {"title": "JIT", "id": 2}]
async def photo(p):
    if p["id"] == 2: raise RuntimeError("service down")
    return "p1.jpg"
async def speaker(p): return {"name": "Ada"} if p["id"] == 1 else None
R = {"talks": talks, "photo": photo, "speaker": speaker}
errors = []
answer = await execute({"talks": {"title": None, "photo": None, "speaker": {"name": None}}}, None, R, errors)
assert answer == {"talks": [{"title": "GIL", "photo": "p1.jpg", "speaker": {"name": "Ada"}}, {"title": "JIT", "photo": None, "speaker": None}]}, answer
assert errors == [{"path": ["talks", 1, "photo"], "message": "service down"}], errors
assert list(answer["talks"][0]) == ["title", "photo", "speaker"]
gate = asyncio.Event()
async def waits(p): await asyncio.wait_for(gate.wait(), 2); return 1
async def opens(p): gate.set(); return 2
errors = []
assert await execute({"waits": None, "opens": None}, None, {"waits": waits, "opens": opens}, errors) == {"waits": 1, "opens": 2} and errors == [], "at the same time"
async def tags(p): return ["a", "b"]
assert await execute({"tags": None}, None, {"tags": tags}, errors) == {"tags": ["a", "b"]}`, `import asyncio

async def execute(fields, parent, resolvers, errors, path=()):
    async def one(name, children):
        here = (*path, name)
        try:
            value = await resolvers[name](parent) if name in resolvers else parent[name]
        except Exception as error:
            errors.append({"path": list(here), "message": str(error)})
            return None
        if children is None or value is None:
            return value
        if isinstance(value, list):
            return list(await asyncio.gather(*(
                execute(children, item, resolvers, errors, (*here, i)) for i, item in enumerate(value))))
        return await execute(children, value, resolvers, errors, here)

    values = await asyncio.gather(*(one(name, children) for name, children in fields.items()))
    return dict(zip(fields, values))`],
],
/* == end graphql-python == */
/* == websockets-python == */
'websockets-python': [
  ["m", "How does a WebSocket connection begin?", ["With an HTTP GET request that has the header `Upgrade: websocket`","With a UDP packet","With a POST that contains JSON","With a DNS query"], 0, "The server answers 101 Switching Protocols, and then the protocol changes."],
  ["m", "Which status code does the server send when it accepts the handshake?", ["200","101","204","301"], 1, "Switching Protocols. After that there is no HTTP on this connection any more."],
  ["m", "What is the main difference between SSE and WebSockets?", ["SSE is encrypted, WebSockets are not","SSE is faster","SSE goes only from the server to the client, a WebSocket in both directions","WebSockets work only on phones"], 2, "For one direction SSE is simpler and reconnects by itself."],
  ["m", "What ends an event in an SSE stream?", ["A semicolon","The text END","The end of the connection","An empty line"], 3, "So a line break in the data has to become several data: lines."],
  ["m", "What does the browser send when an EventSource reconnects?", ["The header `Last-Event-ID` with the last number it saw","All events that it has already seen","Nothing","The time of the interruption"], 0, "If you numbered the events, you can deliver what was missed."],
  ["m", "Why does an auction server need two tasks for each WebSocket?", ["One for text and one for bytes","While one waits for messages from the client, the other must be able to send","One for each processor core","Python demands it"], 1, "`await receive` waits, and a bid of somebody else must not wait with it."],
  ["m", "What happens in `for ws in clients: await ws.send_text(bid)` if one client has a full buffer?", ["It is skipped","Its message is dropped","All the clients behind it wait","The server ends"], 2, "send waits until the network takes something again."],
  ["m", "A client’s queue is full, and it is about the current price. What is sensible?", ["Wait until there is space","Double the queue","Block the bidder","Throw away the old prices and keep the newest"], 3, "Nobody needs the old prices any more."],
  ["m", "A client’s queue is full, and it is a chat. What is sensible?", ["Disconnect; it comes back and fetches what it missed","Drop a message in silence","Make all the others wait","Restart the server"], 0, "No message may be missing without being noticed."],
  ["m", "What is a ping in a WebSocket good for?", ["It measures the speed of the browser","It finds dead connections and keeps idle ones alive in proxies","It transports small messages","It renews the certificate"], 1, "If no pong comes back in time, the connection is closed."],
  ["m", "What does the close code 1006 mean?", ["Normal end","Message too large","The connection broke without a farewell; nobody sends this code","The server restarts"], 2, "The browser reports it when it got no close frame."],
  ["m", "You start four workers, and part of the viewers sees no bids. Why?", ["Uvicorn supports no WebSockets with workers","The bids are too large","The browsers are too old","Each process knows only its own connections"], 3, "A common place such as Redis has to connect the processes."],
  ["m", "What does Redis Pub/Sub guarantee to a subscriber who is away for a moment?", ["Nothing, the messages of this time are lost","Delivery within a minute","Delivery after the reconnection","Exactly one delivery"], 0, "Redis Streams store entries, Pub/Sub does not."],
  ["m", "In which order do you connect a new viewer without a gap?", ["Read the state, then subscribe","Subscribe, then read the state, ignore duplicates","Only subscribe","Only read the state"], 1, "Otherwise a bid can slip in between."],
  ["m", "Why must a WebSocket server check the `Origin` header?", ["For statistics","To choose the language","A foreign page can open the connection, and the cookies of the user come along","Because it is encrypted"], 2, "The CORS rules do not protect WebSockets."],
  ["m", "Why not `wss://…?token=<token valid for a year>`?", ["Addresses may not contain a question mark","The token would be too long","WebSockets have no addresses","Addresses land in logs"], 3, "Take a ticket that works once and only for some seconds."],
  ["m", "Why do clients reconnect after a random pause?", ["So that not all return in the same second after a deployment","So that the server does not recognise them","Because the ping needs time","To save battery"], 0, "Otherwise a freshly started server meets a stampede."],
  ["m", "What is the default for `ping_interval` in the library websockets?", ["1 second","20 seconds","5 minutes","There is no ping"], 1, "And another 20 seconds for the answer."],
  ["m", "nginx in front of an SSE address passes on the events only after a long time, all at once. Why?", ["SSE does not work with nginx","The events have no number","nginx collects the answer first (buffering)","The browser is waiting"], 2, "`X-Accel-Buffering: no` or `proxy_buffering off`."],
  ["m", "The state of a parcel changes twice a day. What do you take?", ["A WebSocket","SSE with a ping every 15 seconds","Redis Streams in the browser","Polling every few minutes, with an ETag"], 3, "The simplest thing that is fast enough."],
  ["o", `import base64, hashlib
GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
def accept(key):
    return base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode()

a = accept("dGhlIHNhbXBsZSBub25jZQ==")
print(a == accept("dGhlIHNhbXBsZSBub25jZQ=="), len(a), len(base64.b64decode(a)))`, ["True 28 20","False 28 20","True 40 20","True 20 28"], 0, "The same key always gives the same answer: SHA-1 has 20 bytes, 28 characters in base64."],
  ["o", `def head(size, masked):
    extra = 0 if size < 126 else 2 if size < 65536 else 8
    return 2 + extra + (4 if masked else 0)

print(head(40, False), head(40, True), head(1000, False), head(100_000, True))`, ["2 2 4 10","1 5 3 13","2 6 4 14","2 6 2 6"], 2, "Two bytes at least, more for long messages, and four for the mask of the client."],
  ["o", `def xor(data, mask):
    return bytes(b ^ mask[i % 4] for i, b in enumerate(data))

mask = b"\\x01\\x02\\x03\\x04"
print(xor(b"900", mask) == b"900", xor(xor(b"900", mask), mask))`, ["True b'900'","False b'831'","True b'\\x00\\x00\\x00'","False b'900'"], 3, "Applying the mask twice gives the original again. It is no encryption: the mask stands beside it."],
  ["o", `def event(data, id=None):
    lines = [] if id is None else [f"id: {id}"]
    lines += [f"data: {x}" for x in data.split("\\n")]
    return "\\n".join(lines) + "\\n\\n"

print(repr(event("a\\nb", 7)))`, ["'id: 7\\ndata: a\\ndata: b\\n\\n'","'id: 7\\ndata: a\\nb\\n\\n'","'id: 7\\ndata: a\\n\\ndata: b\\n\\n'","'id: 7 data: a b'"], 0, "Each line of the data gets its own data:, and the empty line ends the event."],
  ["o", `import asyncio
q = asyncio.Queue(2)
for price in (900, 910, 920, 930):
    if q.full():
        while not q.empty():
            q.get_nowait()
    q.put_nowait(price)
print([q.get_nowait() for _ in range(q.qsize())])`, ["[900, 910]","[920, 930]","[930]","[910, 920, 930]"], 1, "At 920 it is full, so both old ones go. 930 fits in again."],
  ["o", `import asyncio
async def main():
    got, stuck = [], asyncio.Event()
    async def send(name, x):
        if name == "lift":
            await stuck.wait()
        got.append(name)
    async def loop():
        for name in ("a", "lift", "b"):
            await send(name, 900)
    task = asyncio.create_task(loop())
    for _ in range(5): await asyncio.sleep(0)
    before = list(got)
    stuck.set(); await task
    return before, got

print(await main())`, ["(['a', 'b'], ['a', 'b', 'lift'])","([], ['a', 'lift', 'b'])","(['a'], ['a', 'lift', 'b'])","(['a', 'lift', 'b'], ['a', 'lift', 'b'])"], 2, "b is quick, but it stands behind the slow one in the loop."],
  ["o", `clients = {"a", "b", "c"}
try:
    for c in clients:
        clients.discard("a"); clients.discard("b"); clients.add("d")
    print("ok")
except RuntimeError as e:
    print(e)`, ["ok","dictionary changed size during iteration","'a'","Set changed size during iteration"], 3, "Somebody joins or leaves while the loop waits. Go over a copy: list(clients)."],
  ["o", `class Bus:
    def __init__(self): self.subscribers = []
    def publish(self, m):
        for s in self.subscribers: s.append(m)

bus, a, b = Bus(), [], []
bus.subscribers.append(a)
bus.publish(1)
bus.subscribers.append(b)
bus.publish(2)
bus.subscribers.remove(a)
bus.publish(3)
print(a, b)`, ["[1, 2] [2, 3]","[1, 2, 3] [1, 2, 3]","[1, 2] [1, 2, 3]","[1] [2, 3]"], 0, "Pub/Sub delivers only to those who are listening at this moment."],
  ["o", `stored = [(41, "x"), (42, "y"), (43, "z")]
queue = [(43, "z"), (44, "w")]             # arrived after subscribing
def resume(last):
    out = []
    for n, m in stored + queue:
        if n > last:
            out.append(m); last = n
    return out

print(resume(42), resume(0))`, ["['z', 'z', 'w'] ['x', 'y', 'z', 'z', 'w']","['z', 'w'] ['x', 'y', 'z', 'w']","['w'] ['x', 'y', 'z', 'w']","['y', 'z', 'w'] ['x', 'y', 'z', 'w']"], 1, "43 stands in the store and in the queue. The number makes the duplicate harmless."],
  ["o", `viewers, interval = 5000, 2
print(viewers // interval, end=" ")
bids_per_second, collected = 20, 10
print(viewers * bids_per_second, viewers * collected)`, ["10000 100000 50000","2500 5000 5000","2500 100000 50000","2500 100 500"], 2, "Requests per second when polling; sends per second without and with collecting for 100 ms."],
  ["o", `ALLOWED = {"https://auction.example"}
def handshake(headers, tickets):
    if headers.get("origin") not in ALLOWED: return 1008
    if tickets.pop(headers.get("ticket"), None) is None: return 1008
    return "accept"

t = {"t1": "ada"}
good = {"origin": "https://auction.example", "ticket": "t1"}
evil = {"origin": "https://evil.example", "ticket": "t1"}
print(handshake(evil, t), handshake(good, t), handshake(good, t))`, ["1008 accept accept","accept accept 1008","1008 1008 1008","1008 accept 1008"], 3, "The foreign origin is refused before the ticket is used, and a ticket works only once."],
  ["o", `import asyncio
async def main():
    log = []
    async def read():
        await asyncio.sleep(0)
        raise ConnectionError
    async def write():
        try: await asyncio.sleep(60)
        finally: log.append("writer ended")
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(read()); tg.create_task(write())
    except* ConnectionError:
        log.append("disconnected")
    return log
print(await main())`, ["['disconnected']","['writer ended', 'disconnected']","['disconnected', 'writer ended']","['writer ended']"], 1, "The group ends the writer as soon as the reader fails, and only then goes on."],
  ["t", "Compare polling, Server-Sent Events and WebSockets. When do you take which?", "With polling the client asks at intervals. It is simple and robust and right for things that change seldom, especially with an ETag. SSE is an HTTP answer that stays open and in which the server sends events; login, proxies and logging work as usual, and the browser reconnects by itself with the last id. It fits prices, notifications, progress and the output of language models. A WebSocket is a channel of its own in both directions with little overhead, for chats, games and common editing. It costs more: reconnection, login, heartbeats and proxies are my business. I begin with the simplest one that is fast enough."],
  ["t", "How do you send a message to 5,000 WebSocket clients without one slow client holding up the others?", "I never await send in a loop over the clients. Each connection gets a limited queue and a writing task of its own. Publishing only calls put_nowait for each queue, which does not wait, so nobody depends on anybody else. If a queue is full, the client is too slow, and what happens then depends on the content: for prices I throw away the old values and keep the newest, for a chat I disconnect the client, which comes back and fetches the missing messages. A limit is essential, since otherwise dead clients fill the memory. For many messages I collect some for 100 milliseconds."],
  ["t", "Your WebSocket application works with one worker, but not with four. Why, and what do you do?", "The list of connections lives in the memory of one process. A message that arrives in worker A is given only to the clients of worker A. So I need a connection between the processes: each one subscribes to a channel in Redis, messages are published there, and each process passes them on to its own clients. One subscription per process is enough. Pub/Sub does not store anything, so if no message may be lost I write it to the database or a Redis Stream first and use the message as a hint. Information about who is online also moves to Redis, with an expiry time."],
  ["t", "A client loses its connection for 30 seconds. How do you make sure that it misses nothing?", "Each message has a rising number. The client remembers the last one and sends it when it reconnects, with SSE that happens automatically by Last-Event-ID. The server first subscribes to the live messages, then reads everything after this number from the store, sends it, and then goes on with the live ones. Because of this order there is no gap, but there may be duplicates, which are recognised by the number. For data where only the last state counts, such as a price, it is simpler: after connecting I send the complete state. The client waits for a random, growing time before it reconnects."],
  ["t", "How do you secure a WebSocket endpoint?", "CORS does not protect WebSockets, so I compare the Origin header with my own pages before I accept, otherwise a foreign page can use the cookies of a user. For the login I use the cookie or a ticket that was given out by HTTP and is valid once and for a few seconds; I do not put long-lived tokens into the address, because it appears in logs. After that I check the rights for each message, validate the content, and limit the size, the rate and the number of connections per user. The connection is always wss. And if the rights are withdrawn, open connections must be closed."],
  ["t", "How do you notice that a client is no longer there?", "If the client closes properly, a close frame arrives and receive raises or the loop ends. If the network disappears, TCP reports nothing for a long time. So the server sends a ping regularly, for example every 20 seconds, and closes if no pong comes back in time; the libraries do that by default. The ping also prevents proxies from cutting idle connections. In my code the removal from the hub stands in a finally block, so that it happens in every case. Entries about presence in Redis have an expiry time, because a crashed server cannot sign off its clients."],
  ["t", "What happens to WebSocket connections during a deployment, and how do you prepare for it?", "All connections of the old server end. It should stop accepting new ones, send a close frame with code 1012 or 1001, and end after a grace period. The clients reconnect, and if they all did it at once, logins and queries would overload the new servers. So they wait for a random time that grows with each attempt. After reconnecting they say what they saw last and get the rest. I replace the servers one after another, so that only a part has to reconnect at a time. And I test this, by restarting a server on purpose while a load test is running."],
  ["t", "How does SSE work technically, and which traps are there?", "The browser makes an ordinary GET, and the server answers with the type text/event-stream and does not end the answer. Events are blocks of lines with data, event and id, ended by an empty line. If the connection breaks, the EventSource reconnects and sends Last-Event-ID. Traps: proxies that buffer, so I switch that off by a header; idle connections are cut, so I send a comment line regularly; with HTTP/1.1 there are only six connections per host, so HTTP/2 is needed; EventSource cannot set headers, so the login goes by cookie; and line breaks in the data have to be split into several data lines."],
  ["t", "How do you test code with WebSockets?", "I separate the logic from the connection. The hub with its queues is an ordinary class, and I test it with fake clients: one that gets stuck, one that breaks, one that joins while something is being sent. I check that the others get everything and that the slow one is treated according to the rule. The protocol of my messages gets tests for invalid and unknown types. For the whole way I use the test client of FastAPI or a real server on a free port with a client from the library websockets. And a load test with some thousand connections shows memory, delay and what happens during a restart."],
  ["t", "How many WebSocket connections can a Python server hold, and what limits it?", "Idle connections are cheap: with asyncio each one costs some tens of kilobytes, so ten thousand per process are realistic if the limit for open files has been raised. What limits is the work: the number of messages times the number of receivers, JSON, compression and TLS, all on one core per process. 5,000 viewers and 20 bids a second are already 100,000 sends. So I encode a message only once, collect several within a short time, send only to those who are interested, switch compression off for small messages, and spread connections over several processes with Redis between them. I measure this with a load test instead of guessing."],
  ["c", "A hub with queues", "Write the class `Hub(size, latest=False)`. `join()` returns a new `asyncio.Queue(size)` and remembers it, `leave(queue)` forgets it (also if it is unknown). `publish(message)` is **not** async and puts the message into all queues. If a queue is full: with `latest=True` it is emptied first, and then gets only the new message; otherwise the client is removed, its queue is emptied, and gets a single `None` as a sign to end. It returns the number of the queues that got the message.", `import asyncio

class Hub:
    def __init__(self, size, latest=False):
        self.queues = []
    def join(self):
        self.queues.append(asyncio.Queue())
        return self.queues[-1]
    def leave(self, queue):
        self.queues.remove(queue)
    def publish(self, message):
        return 0`, `def drain(q):
    out = []
    while not q.empty(): out.append(q.get_nowait())
    return out
h = Hub(2)
a, b = h.join(), h.join()
assert h.publish(1) == 2 and h.publish(2) == 2
assert drain(a) == [1, 2]
assert h.publish(3) == 1, "b was full"
assert drain(b) == [None] and drain(a) == [3]
assert h.publish(4) == 1 and b.empty(), "b no longer belongs to it"
h.leave(b); h.leave(a)
assert h.publish(5) == 0
p = Hub(3, latest=True)
s, f = p.join(), p.join()
seen = []
for price in range(900, 950, 10):
    assert p.publish(price) == 2
    seen += drain(f)
assert seen == [900, 910, 920, 930, 940] and drain(s) == [930, 940]`, `import asyncio

class Hub:
    def __init__(self, size, latest=False):
        self.size, self.latest, self.queues = size, latest, set()

    def join(self):
        queue = asyncio.Queue(self.size)
        self.queues.add(queue)
        return queue

    def leave(self, queue):
        self.queues.discard(queue)

    def publish(self, message):
        reached = 0
        for queue in list(self.queues):
            if queue.full():
                while not queue.empty():
                    queue.get_nowait()
                if not self.latest:
                    self.queues.discard(queue)
                    queue.put_nowait(None)
                    continue
            queue.put_nowait(message)
            reached += 1
        return reached`],
  ["c", "An SSE parser", "Write the class `EventSource`. `feed(text)` gets any piece of the stream and returns the list of the events completed by it, each as `(name, data)`. Lines end with `\\n`, an event with an empty line. `data:` lines are joined with a line break, `event:` sets the name (otherwise \"message\"), `id:` sets `last_id` when the event is complete, lines beginning with `:` are ignored. One blank after the colon is removed. A block without data yields no event (but its id counts). `reset()` throws away what is incomplete, `last_id` stays.", `class EventSource:
    def __init__(self):
        self.last_id = None
    def feed(self, text):
        return []
    def reset(self):
        pass`, `e = EventSource()
assert e.feed("data: a\\n\\n") == [("message", "a")]
assert e.feed("event: bid\\nid: 7\\nda") == [] and e.last_id is None, "not complete yet"
assert e.feed("ta: 900\\n") == [] and e.feed("\\n") == [("bid", "900")] and e.last_id == "7"
assert e.feed(": ping\\n\\n") == []
assert e.feed("data: x\\ndata:  y\\ndata:z\\n\\ndata: next\\n\\n") == [("message", "x\\n y\\nz"), ("message", "next")]
assert e.feed("id: 8\\n\\n") == [] and e.last_id == "8"
assert e.feed('data: {"a": "b: c"}\\n\\n') == [("message", '{"a": "b: c"}')], "only the first colon separates"
e.feed("id: 9\\ndata: lost"); e.reset()
assert e.last_id == "8" and e.feed("data: new\\n\\n") == [("message", "new")]`, `class EventSource:
    def __init__(self):
        self.last_id, self.buffer = None, ""

    def feed(self, text):
        self.buffer += text
        events = []
        while "\\n\\n" in self.buffer:
            block, self.buffer = self.buffer.split("\\n\\n", 1)
            name, data = "message", []
            for line in block.split("\\n"):
                field, _, value = line.partition(":")
                value = value.removeprefix(" ")
                if field == "data":
                    data.append(value)
                elif field == "event":
                    name = value
                elif field == "id":
                    self.last_id = value
            if data:
                events.append((name, "\\n".join(data)))
        return events

    def reset(self):
        self.buffer = ""`],
  ["c", "Go on without a gap", "Write the async generator `follow(store, bus, last)`. `store.after(n)` (async) returns a sorted list of `(number, message)` with number > n. `bus.subscribe()` returns an `asyncio.Queue` with the live messages of the same form, where `None` means the end; `bus.unsubscribe(queue)` ends it. Deliver every message with a number > `last` exactly once and in order, also if one arrives **while** the store is being read. Unsubscribe in every case, also if the consumer stops early.", `async def follow(store, bus, last):
    for item in await store.after(last):
        yield item
    queue = bus.subscribe()
    while (item := await queue.get()) is not None:
        yield item`, `import asyncio
class Bus:
    def __init__(self): self.queues = []
    def subscribe(self): q = asyncio.Queue(); self.queues.append(q); return q
    def unsubscribe(self, q): self.queues.remove(q)
    def publish(self, m):
        for q in self.queues: q.put_nowait(m)
class Store:
    def __init__(self, bus): self.rows, self.bus = [(41, "a"), (42, "b"), (43, "c")], bus
    async def after(self, n):
        await asyncio.sleep(0)
        self.rows.append((44, "d")); self.bus.publish((44, "d"))      # arrives while reading
        result = [r for r in self.rows if r[0] > n]
        self.rows.append((45, "e")); self.bus.publish((45, "e"))      # and one just after
        self.bus.publish((46, "f")); self.bus.publish(None)
        return result
bus = Bus()
got = [x async for x in follow(Store(bus), bus, 42)]
assert got == [(43, "c"), (44, "d"), (45, "e"), (46, "f")], got
assert bus.queues == [], "unsubscribe"
bus = Bus()
stream = follow(Store(bus), bus, 0)
assert await anext(stream) == (41, "a")
await stream.aclose()
assert bus.queues == [], "also if the consumer stops early"`, `async def follow(store, bus, last):
    queue = bus.subscribe()
    try:
        for number, message in await store.after(last):
            last = number
            yield number, message
        while (item := await queue.get()) is not None:
            if item[0] > last:
                last = item[0]
                yield item
    finally:
        bus.unsubscribe(queue)`],
],
/* == end websockets-python == */
};
