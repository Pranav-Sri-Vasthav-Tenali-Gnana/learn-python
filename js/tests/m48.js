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
};
