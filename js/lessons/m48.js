import { lesson } from '../mk.js';

export default {
/* == grpc-python == */
'grpc-python': lesson({
  min: 36,
  learn: ["Write a contract in a .proto file and change it without breaking anybody","Read the bytes that protobuf sends, and explain why they are small","Choose between the four kinds of calls","Write a server with grpc.aio and know when threads are better","Give every call a deadline and pass the rest of the time on","Put logging, login and metrics into interceptors"],
  met: ["Input", "Operation", "Result"],
  boxes: [["proto","The contract","doc","stock.proto"],["stub","Client and stub","plug","in the shop"],["wire","HTTP/2","net","one connection, many calls"],["srv","The server","server","in the warehouse"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A renamed field", h: "Why did all products vanish?", 
      p: ["The shop asks the warehouse service for the stock of a product, 2,000 times a second, as JSON over HTTP. On Tuesday somebody in the warehouse team renames `count` to `quantity`. Their tests are green. The shop reads `data.get(\"count\", 0)`, gets a zero, and shows “sold out” for every product. No error, no alarm, only a quiet afternoon. The contract between the two programs stood nowhere, except in a wiki page from two years ago.",
          "**gRPC** begins with this contract. A small file names every method, every message and every field with its type, and from this file a tool writes the Python code for both sides. On top of it you get a compact binary format, one long-lived connection for many calls, streams in both directions, and deadlines. It was made for calls between services, where both ends are yours. This lesson builds the stock service with it, and shows where the traps are for Python."],
      c: ["warn","JSON without a checked contract breaks silently. gRPC puts the contract first and generates the code from it."], bad: ["wire"], o: {"mem":{"l":"A renamed field","c":["count is renamed to quantity","the shop reads .get(\"count\", 0)","“sold out” everywhere, no error"],"hl":[2]}},
      f: [["wire","mem","bad","the shop reads .get(\"count\", 0)"]], note: "data.get(\"count\", 0)   # 0 for every product", m: ["count is renamed to quantity","the shop reads .get(\"count\", 0)","“sold out” everywhere, no error"] },
    { tag: "CONCEPT", n: "The contract", h: "What stands in a .proto file?", 
      p: ["A `service` contains methods, each with exactly one request message and one answer message. A `message` contains fields, and every field has a type, a name and a **number**: `int32 count = 2;`. The number is what travels, the name does not. So renaming a field on Tuesday would have harmed nobody, while a changed number breaks everything. Numbers from 1 to 15 need one byte together with the type, so give them to the fields that are always there.",
          "In proto3 a field that was not sent has the default value of its type: 0, an empty text, `False`. The receiver cannot tell “zero pieces” from “not said”. If the difference matters, write `optional int32 count = 2;`, and then `answer.HasField(\"count\")` gives the answer. Lists are `repeated`, dictionaries `map<string, int32>`, points in time come from Google’s ready-made `Timestamp`. An `enum` must begin with a value 0, and by custom that one means “unspecified”."],
      c: ["key","The number of a field is its identity, the name is only for people. Use `optional` if “not sent” means something."], on: ["proto"], o: {"mem":{"l":"The contract","c":["int32 count = 2;","the name is changed, the number stays","old and new programs still understand each other"],"hl":[2]}},
      f: [["proto","mem","good","the name is changed, the number stays"]], note: "rpc GetStock(StockRequest) returns (Stock);", m: ["int32 count = 2;","the name is changed, the number stays","old and new programs still understand each other"],
      table: [["proto","in Python"],["int32, int64","int"],["double","float"],["string, bytes","str, bytes"],["repeated X","a list-like container"],["map<string, int32>","a dict-like container"]] },
    { tag: "THEORY", n: "On the wire", h: "Why are the messages so small?", 
      p: ["Protobuf writes no names and no quotes. Each field is a **tag** followed by the value. The tag is the field number, shifted by three bits, plus a wire type that says how to find the end: 0 for a number, 2 for “a length follows”. Whole numbers are *varints*: seven bits per byte, and the eighth says whether another byte follows. So 3 needs one byte and 300 needs two: `ac 02`. Fields with a default value are not written at all.",
          "This has consequences. Somebody who has no `.proto` file sees only numbers and bytes, so you cannot simply read the traffic. A receiver that does not know field 9 can still skip it, for the wire type tells how long it is; this is what makes changes possible. And a negative `int32` takes ten bytes, because it is stretched to 64 bits; use `sint32` if negative values are common. The size and speed are pleasant, but rarely the reason to choose gRPC."],
      c: ["key","Tag, value, tag, value. No names, defaults left out, unknown fields can be skipped."], on: ["wire"], o: {"mem":{"l":"On the wire","c":["count = 300 in field 2","tag, then varint","three bytes: 10, then ac 02"],"hl":[2]}},
      f: [["wire","mem","good","tag, then varint"]], note: "tag = number << 3 | wire_type", m: ["count = 300 in field 2","tag, then varint","three bytes: 10, then ac 02"], hub: [["java","ids-and-protobuf"]] },
    { tag: "CONCEPT", n: "Generated code", h: "Where do the Python classes come from?", 
      p: ["The package `grpcio-tools` contains the compiler. One command turns `stock.proto` into three files: `stock_pb2.py` with the messages, `stock_pb2.pyi` with the types for your editor and mypy, and `stock_pb2_grpc.py` with the **stub** for the client and a base class, the *servicer*, for the server. You never edit them. The stub looks like an object with ordinary methods; behind each of them a request goes over the network. Do not forget that: a call can fail or hang.",
          "Put the generated files in one package that both sides install, or generate them in the build of each side from the same `.proto` file. Do not copy them by hand. Two typical stumbling blocks: the generated file imports `stock_pb2` as a top-level module, so it breaks when it lies in a package, unless the path in `-I` is chosen to match the package. And the runtime `protobuf` must not be older than the version that generated the code."],
      c: ["key","Generate, never edit. One source for the `.proto` file, and a runtime at least as new as the generator."], on: ["proto"], o: {"mem":{"l":"Generated code","c":["stock.proto","python -m grpc_tools.protoc …","messages, type hints, stub and servicer"],"hl":[2]}},
      f: [["proto","mem","good","python -m grpc_tools.protoc …"]], note: "python -m grpc_tools.protoc -I. --python_out=. --pyi_out=. --grpc_python_out=. stock.proto", m: ["stock.proto","python -m grpc_tools.protoc …","messages, type hints, stub and servicer"] },
    { tag: "CONCEPT", n: "Four kinds of calls", h: "Who sends how much?", 
      p: ["The word `stream` in the contract decides. **Unary**: one question, one answer, `await stub.GetStock(request)`. **Server streaming**: one question, many answers; you write `async for change in stub.WatchStock(request)`, and the server writes `yield`. **Client streaming**: many questions, one answer at the end, for example an upload of 50,000 stock counts. **Bidirectional**: both sides send when they like, for example a scanner in the warehouse that reports and gets instructions back.",
          "Take unary as long as it is good enough; it can be repeated, cached, balanced and tested easily. A stream is a bond to **one** server: after a deployment it breaks, and your client has to begin it again and must know from where. Streams have a brake built in: if the reader is slow, HTTP/2 stops the sender at some point, and `yield` in the server waits. A list with 200 entries needs no stream, a `repeated` field is enough. One with 2 million does."],
      c: ["key","Unary by default. A stream for endless or very large things, and with a plan for its end."], on: ["wire"], o: {"mem":{"l":"Four kinds of calls","c":["rpc WatchStock(…) returns (stream Change)","async for change in stub.WatchStock(…)","one question, answers for hours"],"hl":[2]}},
      f: [["wire","mem","good","async for change in stub.WatchStock(…)"]], note: "rpc WatchStock(StockRequest) returns (stream Change);", m: ["rpc WatchStock(…) returns (stream Change)","async for change in stub.WatchStock(…)","one question, answers for hours"] },
    { tag: "CONCEPT", n: "The server", h: "asyncio or threads?", 
      p: ["There are two servers. `grpc.server(ThreadPoolExecutor(max_workers=10))` runs each call in a thread; ten calls that wait for the database, and the eleventh waits outside. A stream occupies its thread for as long as it lasts, so ten watchers are enough to block everything. `grpc.aio.server()` runs the methods as coroutines: thousands of open streams are no problem, but one blocking call such as `requests.get` or `time.sleep` stops them all. Choose by the libraries that you use inside.",
          "Both run in **one** process and so on one core, as with every Python server. For more cores start several processes, each with its own server; on Linux they can share the port by `SO_REUSEPORT`, or you start several pods. Stop politely: `await server.stop(grace=10)` takes no new calls and gives the running ones ten seconds. And never create a channel or a server **before** a `fork`: gunicorn with `--preload` and gRPC is a well-known way to a process that hangs."],
      c: ["key","aio for many streams and async libraries, threads for blocking ones. One process is one core. Never fork afterwards."], on: ["srv"], o: {"mem":{"l":"The server","c":["10 threads, 10 open streams","an ordinary GetStock comes","it waits until a stream ends"],"hl":[2]}},
      f: [["srv","mem","good","an ordinary GetStock comes"]], note: "server = grpc.aio.server(); await server.stop(grace=10)", m: ["10 threads, 10 open streams","an ordinary GetStock comes","it waits until a stream ends"] },
    { tag: "CONCEPT", n: "The channel", h: "One connection or many?", 
      p: ["The client opens a **channel** and creates stubs on it. A channel is expensive to set up, with TCP, TLS and HTTP/2, and cheap to use: many calls run in it at the same time. So create one at the start of the program and keep it. A new channel for each request is the most common mistake, and it makes gRPC slower than plain HTTP. If the connection is cut, the channel sets it up again by itself, with growing pauses.",
          "The long life has a downside. A normal load balancer distributes **connections**, and there is only one. You start five new servers, and all the calls still go to the old one. There are three ways out: a proxy that understands HTTP/2 and distributes single calls, such as Envoy; balancing in the client with `dns:///stock:50051` and the policy `round_robin`; or a server that closes connections after some minutes, `grpc.max_connection_age_ms`, so that clients spread anew. In Kubernetes a plain Service has just this problem."],
      c: ["key","One channel for the whole life of the program. Balance calls, not connections."], on: ["stub"], o: {"mem":{"l":"The channel","c":["5 servers behind a TCP balancer","the client has one channel","server 1 does everything, 4 are idle"],"hl":[2]}},
      f: [["stub","mem","good","the client has one channel"]], note: "grpc.aio.insecure_channel(\"dns:///stock:50051\", options=[(\"grpc.lb_policy_name\", \"round_robin\")])", m: ["5 servers behind a TCP balancer","the client has one channel","server 1 does everything, 4 are idle"] },
    { tag: "CONCEPT", n: "Deadlines", h: "How long may a call take?", 
      p: ["By default there is **no** limit: a call to a server that hangs waits for ever. So every call gets `timeout=0.5`. gRPC makes a deadline out of it and sends the remaining time along in the header `grpc-timeout`. Both sides know it now. When it is over, the client gets `DEADLINE_EXCEEDED`, and with `grpc.aio` the coroutine on the server is **cancelled**, so it does not go on working for nobody. In the thread server a method runs to its end, unless it asks `context.is_active()` in between.",
          "If the server calls a third service, the rest of the time has to go along. In Go and Java that happens through the context, in Python you do it by hand: `timeout=context.time_remaining()`, a little less for your own work. Without it, the third one calculates for two minutes for a question that has long been given up. And remember that `DEADLINE_EXCEEDED` does not tell whether the work was done. A booking may have succeeded just after the client stopped waiting."],
      c: ["key","Always give `timeout`. Pass on `context.time_remaining()`, because Python does not do it for you."], on: ["wire"], o: {"mem":{"l":"Deadlines","c":["shop gives 0.5 s, stock used 0.2 s","timeout=context.time_remaining()","the third service gets 0.3 s"],"hl":[2]}},
      f: [["wire","mem","good","timeout=context.time_remaining()"]], note: "await stub.GetStock(request, timeout=0.5)", m: ["shop gives 0.5 s, stock used 0.2 s","timeout=context.time_remaining()","the third service gets 0.3 s"] },
    { tag: "CONCEPT", n: "Errors", h: "What does the client see when it fails?", 
      p: ["gRPC has its own 17 **status codes** instead of those of HTTP. The server ends a call with `await context.abort(grpc.StatusCode.NOT_FOUND, \"no product 7\")`; this raises, so nothing after it runs. The client catches `grpc.aio.AioRpcError`, or `grpc.RpcError` for both kinds, and asks `error.code()` and `error.details()`. If your method raises some other exception, the client gets `UNKNOWN`, with the text of the exception. That tells strangers about your insides, so catch it in an interceptor.",
          "Which one may be repeated? `UNAVAILABLE` means that the server was probably not reached, so yes, with a pause. `INVALID_ARGUMENT` and `NOT_FOUND` stay the same. With `DEADLINE_EXCEEDED` only if the method is idempotent. You need not write the loop: a *service config* on the channel, a piece of JSON with a `retryPolicy`, names the methods, the attempts, the pauses and the codes. Details beyond a text, such as which field was wrong, travel as `google.rpc.Status` with the package `grpcio-status`."],
      c: ["key","`abort` with a fitting code, never a bare exception. Retry `UNAVAILABLE`, by configuration instead of a loop."], on: ["srv"], o: {"mem":{"l":"Errors","c":["the method raises KeyError","the client gets UNKNOWN","say NOT_FOUND with abort instead"],"hl":[2]}},
      f: [["srv","mem","good","the client gets UNKNOWN"]], note: "await context.abort(grpc.StatusCode.NOT_FOUND, \"no product 7\")", m: ["the method raises KeyError","the client gets UNKNOWN","say NOT_FOUND with abort instead"],
      table: [["gRPC","about like HTTP"],["INVALID_ARGUMENT","400"],["UNAUTHENTICATED, PERMISSION_DENIED","401, 403"],["NOT_FOUND, ALREADY_EXISTS","404, 409"],["RESOURCE_EXHAUSTED","429"],["UNAVAILABLE, DEADLINE_EXCEEDED","503, 504"]] },
    { tag: "CONCEPT", n: "Interceptors", h: "Where do login, log and metrics go?", 
      p: ["What every method needs does not belong into every method. A server **interceptor** gets the call before the method does: it can refuse it, measure it, or wrap the handler. It is the middleware of gRPC. Its method `intercept_service(continuation, handler_call_details)` sees the name of the method and the **metadata**, which are the headers of gRPC: pairs of a lowercase key and a text. There stand the token, the trace id and the language of the user. Things that belong to the business are fields of the message.",
          "On the client there are interceptors as well: they add the token, a default deadline if somebody forgot it, or a trace. One trap in Python: `intercept_service` runs when the method is **looked up**, not when it runs. To measure the duration or to catch exceptions you must return a new handler that calls the old one. So first look for a ready one; OpenTelemetry and Prometheus have interceptors for gRPC. Order matters here too: the first in the list is the outermost."],
      c: ["key","Interceptors are middleware. Metadata for the technical things, message fields for the business."], on: ["srv"], o: {"mem":{"l":"Interceptors","c":["metadata has no token","the interceptor stops the call","UNAUTHENTICATED, the method never runs"],"hl":[2]}},
      f: [["srv","mem","good","the interceptor stops the call"]], note: "grpc.aio.server(interceptors=[Errors(), Auth(), Metrics()])", m: ["metadata has no token","the interceptor stops the call","UNAUTHENTICATED, the method never runs"] },
    { tag: "PROBLEM", n: "Changing the contract", h: "What breaks old clients?", 
      p: ["You can never update all programs at the same instant. For minutes or months old clients speak with new servers and the other way round. **Safe** is: a new field with a new number, a new method, a new name for a field (although JSON output and Python code notice it). The old side skips what it does not know, and the new side sees the default value when the field is missing. So your code must cope with a zero in every new field.",
          "**Dangerous** is: using a number again, changing a type, changing a number. Then old bytes are read with a new meaning. If `price` had number 3 and `weight` gets 3 now, an old client sends 1999 cents and you see a package of two tons. No error appears. So when you delete a field, write `reserved 3;` and the compiler prevents it for ever. The tool **buf** compares two versions and fails the build when something breaks. For a truly different contract make a new package: `warehouse.v2`."],
      c: ["warn","Never give an old number a new meaning. Delete a field, reserve its number, and let `buf breaking` check it."], bad: ["proto"], o: {"mem":{"l":"Changing the contract","c":["field 3 was price, now it is weight","an old client sends 1999","the server believes in 1,999 kilograms"],"hl":[2]}},
      f: [["proto","mem","bad","an old client sends 1999"]], note: "reserved 3; reserved \"price\";", m: ["field 3 was price, now it is weight","an old client sends 1999","the server believes in 1,999 kilograms"] },
    { tag: "TRADE-OFF", n: "gRPC or REST?", h: "When is it worth it?", 
      p: ["gRPC is good between services of your own: a contract with types, code for many languages, streams, deadlines, small messages. It is bad where strangers or browsers call. A browser cannot speak it directly, since JavaScript has no access to the trailers of HTTP/2; you need gRPC-Web with a proxy. `curl` does not work either; you take `grpcurl`, and it needs *reflection* switched on. Caches and simple proxies do not understand it. And everybody has to learn a tool chain.",
          "So many companies do both: REST with OpenAPI outside, gRPC inside. If you have three services in Python and a hundred requests a second, FastAPI with Pydantic models and a generated client gives you nearly the same safety with fewer parts. In Python the speed is rarely the argument either, for your own code and the database take longer than the parsing. Ask instead: do we need streams, several languages, and one strict contract? With two times “yes” gRPC is a good choice."],
      c: ["key","Inside, between your own services, with several languages or streams: gRPC. Outside and for browsers: REST."], on: ["stub"], o: {"mem":{"l":"gRPC or REST?","c":["“We take gRPC because it is faster”","the database needs 20 ms, the JSON 0.1 ms","that is not the reason"],"hl":[2]}},
      f: [["stub","mem","good","the database needs 20 ms, the JSON 0.1 ms"]], note: "grpcurl -plaintext -d '{\"product_id\": 7}' stock:50051 warehouse.v1.Warehouse/GetStock", m: ["“We take gRPC because it is faster”","the database needs 20 ms, the JSON 0.1 ms","that is not the reason"], hub: [["rest","grpc"],["sys","api-styles"]] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The contract comes first, and the field number is its core. Generate the code, never edit it. Create one channel and keep it, and make sure that calls and not connections are balanced. Every call has a `timeout`, and the server passes the rest on. Errors are status codes set with `abort`, repeated only when they are `UNAVAILABLE` or the method is idempotent. What all methods need goes into an interceptor. Old numbers are reserved, never used again.",
          "On Tuesday the warehouse team renames `count` to `quantity` once more. This time nothing happens in the shop, for number 2 still travels over the wire. And if somebody had changed the number, the build would have been red before lunch. For your own services that is worth much. For a mobile app that wants to choose its fields itself, another style fits better: GraphQL, where the client writes the question. That is the next lesson."],
      c: ["key","Contract, channel, deadline, status, interceptor. And never use a number twice."], on: ["proto"], o: {"mem":{"l":"The rules","c":["count becomes quantity, number 2 stays","buf breaking in the build","nobody notices anything, as it should be"],"hl":[2]}},
      f: [["proto","mem","good","buf breaking in the build"]], note: "int32 quantity = 2;   // was “count”", m: ["count becomes quantity, number 2 stays","buf breaking in the build","nobody notices anything, as it should be"] },
  ],
  code: { title: 'PYTHON', name: "wire.py", src: `import json

def varint(n):
    """Seven bits per byte, the eighth says: more follows."""
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    out.append(n)
    return bytes(out)

def read_varint(data, i):
    value = shift = 0
    while True:
        byte = data[i]
        i += 1
        value |= (byte & 127) << shift
        if byte < 128: return value, i
        shift += 7

def encode(schema, message):
    out = b""
    for number, (name, kind) in schema.items():
        value = message.get(name, kind())
        if value == kind(): continue                       # defaults are not sent
        if kind is int:
            out += varint(number << 3 | 0) + varint(value)
        else:
            raw = value.encode()
            out += varint(number << 3 | 2) + varint(len(raw)) + raw
    return out

def decode(schema, data):
    message, i, skipped = {name: kind() for name, kind in schema.values()}, 0, []
    while i < len(data):
        tag, i = read_varint(data, i)
        number, wire = tag >> 3, tag & 7
        if wire == 0:
            value, i = read_varint(data, i)
        else:
            size, i = read_varint(data, i)
            value, i = data[i:i + size], i + size
        if number not in schema: skipped.append(number); continue
        name, kind = schema[number]
        message[name] = value if kind is int else value.decode()
    return message, skipped

V1 = {1: ("product_id", int), 2: ("count", int)}
V2 = {1: ("product_id", int), 2: ("quantity", int), 3: ("shelf", str)}      # renamed, and one new field

stock = {"product_id": 7, "quantity": 300, "shelf": "B12"}
data = encode(V2, stock)
print("bytes   ", data.hex(" "))
print("size    ", len(data), "instead of", len(json.dumps(stock)), "as JSON")
print("old client reads", decode(V1, data))
print("new client reads", decode(V2, encode(V1, {"product_id": 7, "count": 300})))
print("zero pieces     ", encode(V1, {"product_id": 7, "count": 0}).hex(" "), " <- the zero is not sent")
bad = {1: ("product_id", int), 2: ("weight", int)}
print("number 2 reused ", decode(bad, data)[0], " <- no error, only nonsense")`, out: `bytes    08 07 10 ac 02 1a 03 42 31 32
size     10 instead of 50 as JSON
old client reads ({'product_id': 7, 'count': 300}, [3])
new client reads ({'product_id': 7, 'quantity': 300, 'shelf': ''}, [])
zero pieces      08 07  <- the zero is not sent
number 2 reused  {'product_id': 7, 'weight': 300}  <- no error, only nonsense
` },
  codes: [{ title: 'PYTHON', name: "mini_rpc.py", src: `import asyncio, time

class RpcError(Exception):
    def __init__(self, code, details):
        super().__init__(f"{code}: {details}")
        self.code, self.details = code, details

class Context:
    """What the method gets besides the request: metadata, the time that is left, and abort."""
    def __init__(self, timeout, metadata):
        self.deadline, self.metadata = time.monotonic() + timeout, metadata
    def time_remaining(self): return max(0.0, self.deadline - time.monotonic())
    def abort(self, code, details): raise RpcError(code, details)

class Server:
    def __init__(self, methods, interceptors=()):
        self.methods, self.interceptors = methods, interceptors

    async def call(self, method, request, *, timeout, metadata=None):
        context = Context(timeout, metadata or {})
        handler = self.methods[method]
        for wrap in reversed(self.interceptors):               # the first in the list becomes the outermost
            handler = wrap(method, handler)
        try:
            async with asyncio.timeout(timeout):
                return await handler(request, context)
        except TimeoutError:
            raise RpcError("DEADLINE_EXCEEDED", method) from None
        except RpcError: raise
        except Exception as error:                              # as in gRPC: the text goes to the client
            raise RpcError("UNKNOWN", repr(error)) from None

# --- interceptors -------------------------------------------------------------------
calls = []
def metrics(method, handler):
    async def wrapped(request, context):
        code = "OK"
        try: return await handler(request, context)
        except RpcError as error: code = error.code; raise
        except asyncio.CancelledError: code = "CANCELLED"; raise
        except Exception: code = "UNKNOWN"; raise
        finally: calls.append((method, code))
    return wrapped

def auth(method, handler):
    async def wrapped(request, context):
        if context.metadata.get("authorization") != "Bearer shop": context.abort("UNAUTHENTICATED", "who are you?")
        return await handler(request, context)
    return wrapped

# --- the service --------------------------------------------------------------------
STOCK = {7: 12, 8: 0}
async def get_stock(request, context):
    if request["product_id"] not in STOCK: context.abort("NOT_FOUND", f"no product {request['product_id']}")
    return {"quantity": STOCK[request["product_id"]]}

async def forecast(request, context):
    left = context.time_remaining()
    print("   forecast passes on less than it got:", 0 < left <= 0.3)
    try: await asyncio.sleep(60)                                # the third service hangs
    except asyncio.CancelledError: print("   forecast is cancelled, nobody waits for it"); raise

async def broken(request, context): return {}["shelf"]

async def main():
    server = Server({"GetStock": get_stock, "Forecast": forecast, "Broken": broken}, [metrics, auth])
    token = {"authorization": "Bearer shop"}
    for method, request, metadata in [("GetStock", {"product_id": 7}, token), ("GetStock", {"product_id": 9}, token),
                                      ("GetStock", {"product_id": 7}, {}), ("Forecast", {}, token), ("Broken", {}, token)]:
        try: print(method, "->", await server.call(method, request, timeout=0.3, metadata=metadata))
        except RpcError as error: print(method, "->", error)
    print(calls)

await main()`, out: `GetStock -> {'quantity': 12}
GetStock -> NOT_FOUND: no product 9
GetStock -> UNAUTHENTICATED: who are you?
   forecast passes on less than it got: True
   forecast is cancelled, nobody waits for it
Forecast -> DEADLINE_EXCEEDED: Forecast
Broken -> UNKNOWN: KeyError('shelf')
[('GetStock', 'OK'), ('GetStock', 'NOT_FOUND'), ('GetStock', 'UNAUTHENTICATED'), ('Forecast', 'CANCELLED'), ('Broken', 'UNKNOWN')]
` }, { title: 'PYTHON', name: "stock_grpc.py", norun: true, src: `# stock.proto
#   syntax = "proto3";
#   package warehouse.v1;
#   service Warehouse {
#     rpc GetStock(StockRequest) returns (Stock);
#     rpc WatchStock(StockRequest) returns (stream Stock);
#   }
#   message StockRequest { int32 product_id = 1; }
#   message Stock { int32 product_id = 1; int32 quantity = 2; string shelf = 3; }
#
# python -m grpc_tools.protoc -I. --python_out=. --pyi_out=. --grpc_python_out=. stock.proto
import asyncio, grpc
import stock_pb2 as pb, stock_pb2_grpc as rpc

# ---- server ----
class Warehouse(rpc.WarehouseServicer):
    def __init__(self, repo): self.repo = repo

    async def GetStock(self, request, context):
        row = await self.repo.find(request.product_id, timeout=context.time_remaining())
        if row is None:
            await context.abort(grpc.StatusCode.NOT_FOUND, f"no product {request.product_id}")
        return pb.Stock(product_id=row.id, quantity=row.quantity, shelf=row.shelf)

    async def WatchStock(self, request, context):
        async for row in self.repo.changes(request.product_id):      # ends by itself when the client leaves
            yield pb.Stock(product_id=row.id, quantity=row.quantity)

class Auth(grpc.aio.ServerInterceptor):
    def __init__(self, token):
        self.token = f"Bearer {token}"
        async def refuse(request, context):
            await context.abort(grpc.StatusCode.UNAUTHENTICATED, "token missing or wrong")
        self.refuse = grpc.unary_unary_rpc_method_handler(refuse)    # streams need a handler of their own kind

    async def intercept_service(self, continuation, details):
        if dict(details.invocation_metadata).get("authorization") != self.token:
            return self.refuse
        return await continuation(details)

async def serve(repo, token):
    server = grpc.aio.server(interceptors=[Auth(token)])
    rpc.add_WarehouseServicer_to_server(Warehouse(repo), server)
    server.add_insecure_port("[::]:50051")                           # inside a mesh; otherwise add_secure_port
    await server.start()
    try: await server.wait_for_termination()
    finally: await server.stop(grace=10)

# ---- client: ONE channel for the whole life of the program ----
RETRY = """{"methodConfig": [{"name": [{"service": "warehouse.v1.Warehouse", "method": "GetStock"}],
  "retryPolicy": {"maxAttempts": 3, "initialBackoff": "0.1s", "maxBackoff": "1s", "backoffMultiplier": 2,
                  "retryableStatusCodes": ["UNAVAILABLE"]}}]}"""

async def client(token):
    async with grpc.aio.insecure_channel("dns:///stock:50051", options=[
            ("grpc.service_config", RETRY), ("grpc.lb_policy_name", "round_robin")]) as channel:
        stub = rpc.WarehouseStub(channel)
        meta = [("authorization", f"Bearer {token}")]
        try:
            answer = await stub.GetStock(pb.StockRequest(product_id=7), timeout=0.5, metadata=meta)
            print(answer.quantity)
        except grpc.aio.AioRpcError as error:
            if error.code() is not grpc.StatusCode.NOT_FOUND: raise
            print("unknown product:", error.details())` }],
  quiz: [["Which change of a .proto file breaks old programs on the wire?",["A new name for a field","A new field with a new number","A deleted field whose number is given to another one"],2,"The number is the identity. Reserve it when you delete a field."],["What limit does a gRPC call have if you do not pass timeout?",["None","5 seconds","30 seconds"],0,"It waits for ever if the server hangs. Always pass timeout."],["You start four more servers, but one still does all the work. Why?",["The servers have the same name","The channel is one long connection, and the balancer distributes connections","gRPC allows only one server"],1,"Balance calls: a proxy that knows HTTP/2, or round_robin in the client."]],
  cheat: ["Field number = identity. Never change or reuse it: `reserved 3;`. Names may change.","proto3: a missing field has the default value. `optional` + `HasField` if “not sent” matters.","Kinds: unary, server stream (`yield` / `async for`), client stream, both. Unary by default.","One channel per program, created after the fork. Balance calls: `dns:///` + `round_robin`, or Envoy.","`await stub.GetStock(request, timeout=0.5)`: there is no default limit. Pass on `context.time_remaining()`.","Errors: `await context.abort(grpc.StatusCode.NOT_FOUND, \"…\")`; client: `error.code()`, `error.details()`.","Retry: `retryPolicy` in the service config, for `UNAVAILABLE`; others only if idempotent.","Interceptors: login, log, metrics, errors. Metadata = headers. Browsers need gRPC-Web."],
}),
/* == end grpc-python == */
/* == graphql-python == */
'graphql-python': lesson({
  min: 36,
  learn: ["Describe a schema with Strawberry and type hints","Explain how a query is executed, field by field","Find the N+1 problem and solve it with a DataLoader","Choose between an error and an error as data","Protect the server against queries that are too expensive","Say when REST is the better choice"],
  met: ["Input", "Operation", "Result"],
  boxes: [["query","The question","search","written by the client"],["schema","The schema","graph","types and fields"],["res","Resolvers","code","one function per field"],["load","DataLoader","layers","many keys, one query"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One screen, eight requests", h: "Why is the app slow on the train?", 
      p: ["The conference app shows a list of talks. For each one it wants the title, the name of the speaker and their photo. The REST interface has `/talks` and `/speakers/7`. So the app first loads the talks, 40 fields each, of which it needs two. Then it loads each speaker, one request after the other. On the train every request takes 300 milliseconds. The web team solves it with a special address `/talks-for-home-screen`, and next week the tablet needs something slightly different.",
          "**GraphQL** turns the direction around. The server describes what there is, and the client writes down exactly what it wants: `{ talks { title speaker { name photo } } }`. It gets one answer in the same shape, with one request. The special addresses disappear. The price is that the server no longer knows which questions will come, and each field may cost a database query. In Python **Strawberry** is the usual library; it builds the schema from type hints."],
      c: ["key","The client chooses the fields and gets everything in one answer. The server has to cope with questions it does not know."], on: ["query"], o: {"mem":{"l":"One screen, eight requests","c":["talks, then 7 speakers one by one","{ talks { title speaker { name } } }","one request instead of eight"],"hl":[2]}},
      f: [["query","mem","good","{ talks { title speaker { name } } }"]], note: "{ talks { title speaker { name photo } } }", m: ["talks, then 7 speakers one by one","{ talks { title speaker { name } } }","one request instead of eight"] },
    { tag: "CONCEPT", n: "The schema", h: "What may a client ask?", 
      p: ["The schema is the contract: types with fields, and three entrances. `Query` for reading, `Mutation` for changing, `Subscription` for streams of news. Every field has a type. An exclamation mark means “never null”: `title: String!` always comes, `photo: String` may be missing. `[Talk!]!` is a list that is never missing and never contains a null. A query is checked against the schema **before** anything runs, so a misspelt field costs nothing but an error message.",
          "Clients can ask the schema about itself, which is called *introspection*. So editors complete the fields, and tools such as GraphQL Code Generator write typed code for the app. There are no versions as in REST: you add new fields, mark old ones with `@deprecated`, and look at who still uses them, because each query names its fields. Be generous with nullable fields that come from another system, for later you will see that a failed “never null” field takes its surroundings with it."],
      c: ["key","Types, fields, and what may be null. Queries are checked before they run, and the schema grows without versions."], on: ["schema"], o: {"mem":{"l":"The schema","c":["{ talks { titel } }","checked against the schema","an error at once, no function has run"],"hl":[2]}},
      f: [["schema","mem","good","checked against the schema"]], note: "type Talk { title: String!  speaker: Speaker  tags: [String!]! }", m: ["{ talks { titel } }","checked against the schema","an error at once, no function has run"] },
    { tag: "CONCEPT", n: "Types from hints", h: "How do you write this in Python?", 
      p: ["With Strawberry a type is a class with the decorator `@strawberry.type`, and it works like a dataclass. `title: str` becomes `title: String!`, and `photo: str | None` becomes nullable. Python names with underscores turn into camel case: `starts_at` is `startsAt` for the client. A field with a calculation is a method with `@strawberry.field`, and its parameters become the arguments of the field. Types for input get `@strawberry.input`. The schema arises from your code, which is called *code first*.",
          "Do not expose your database models directly, even though it is tempting. Then each new column would become public, and each rename would break an app in somebody’s pocket. Keep separate types, as with Pydantic models at a REST interface. Write the schema into a file with `strawberry export-schema app:schema`, put it under version control, and let a check in the build compare it. So everybody sees in the pull request what changes for the clients. Strawberry is still at version 0.x: pin the version and read the notes when you update."],
      c: ["key","Classes with hints become types. Optional means nullable, snake_case becomes camelCase. Export the schema and compare it."], on: ["schema"], o: {"mem":{"l":"Types from hints","c":["starts_at: datetime, photo: Optional[str]","@strawberry.type","startsAt: DateTime!, photo: String"],"hl":[2]}},
      f: [["schema","mem","good","@strawberry.type"]], note: "strawberry export-schema app:schema > schema.graphql", m: ["starts_at: datetime, photo: Optional[str]","@strawberry.type","startsAt: DateTime!, photo: String"],
      table: [["Python","GraphQL"],["str, int, float, bool","String!, Int!, Float!, Boolean!"],["Optional[str]","String"],["list[Talk]","[Talk!]!"],["strawberry.ID","ID!"],["datetime","DateTime!"]] },
    { tag: "THEORY", n: "Resolvers", h: "How does an answer come into being?", 
      p: ["Behind each field stands a function, the **resolver**. For plain attributes it only reads the attribute. The executor walks through the query from the top: it calls the resolver of `talks`, gets a list, and for each talk in it calls the resolvers of the chosen fields, `title` and `speaker`. For each speaker it goes on with `name`. Fields that were not asked for are never calculated. Each resolver gets its parent object (`self`), its arguments and `info` with the context of the request.",
          "Asynchronous resolvers of the same level run at the same time, so two slow fields cost only as much as the slower one. The fields of a mutation at the top level run one after the other. Beware of ordinary `def` resolvers: Strawberry calls them directly in the event loop, not in a thread as FastAPI does with its functions. A blocking database query there stops the whole server. So use `async def` with an asynchronous driver, or move the blocking part with `asyncio.to_thread`."],
      c: ["key","One function per field, from the top down, siblings at the same time. An ordinary blocking `def` stops the event loop."], on: ["res"], o: {"mem":{"l":"Resolvers","c":["{ talks { title } } with 3 talks","talks once, title three times","speaker is never calculated"],"hl":[2]}},
      f: [["res","mem","good","talks once, title three times"]], note: "async def speaker(self, info) -> Speaker: …", m: ["{ talks { title } } with 3 talks","talks once, title three times","speaker is never calculated"] },
    { tag: "PROBLEM", n: "N+1", h: "Why does one question make 51 queries?", 
      p: ["The resolver of `speaker` looks innocent: it takes `self.speaker_id` and gets the speaker from the database. For itself it is right. But the executor calls it once for **each** talk. With 50 talks there is one query for the list and 50 for the speakers; that is why it is called N+1. If each speaker has a company, 50 more are added. In your test with two talks nobody notices. The log of the database shows it: the same SELECT fifty times with a different number.",
          "In REST you know which data an address needs, and write a join. Here you do not know: the client perhaps wants the speakers, perhaps not. Always joining everything would make the simple questions slow. Could you look at `info.selected_fields` and join on demand? That works for one level, and soon it becomes a second query planner in your code. What is missing is something that **collects** the wishes of all the resolvers and answers them with a single query."],
      c: ["warn","A resolver sees only its own object. Fifty of them make fifty queries. Count the queries in a test."], bad: ["res"], o: {"mem":{"l":"N+1","c":["50 talks, each with a speaker","speaker(id) runs 50 times","1 + 50 queries"],"hl":[2]}},
      f: [["res","mem","bad","speaker(id) runs 50 times"]], note: "SELECT * FROM speaker WHERE id = 1; … = 2; … = 3; …", m: ["50 talks, each with a speaker","speaker(id) runs 50 times","1 + 50 queries"] },
    { tag: "SOLUTION", n: "The DataLoader", h: "How do 50 queries become one?", 
      p: ["The resolver no longer asks the database but a **DataLoader**: `return await info.context[\"speakers\"].load(self.speaker_id)`. The loader notes the key and gives back a promise. When all the resolvers of this level have said what they want, it calls your *batch function* once with all the keys: `load_speakers([1, 2, 3])`. There you write one query with `WHERE id IN (…)`. Every waiting resolver gets its speaker. The resolver stays as simple as before, and it does not matter how deep in the query it stands.",
          "The batch function has two strict rules. The result must have **the same length and the same order** as the keys, and the database promises neither: so put the rows into a dict and build the list from the keys. For a missing one return `None` in its place, or an exception object, and then only this one key fails. The most common bug is `return rows`: it works in the test and gives people the wrong photo in production."],
      c: ["key","Collect keys, one query, hand out. The result has exactly the order and the length of the keys."], on: ["load"], o: {"mem":{"l":"The DataLoader","c":["keys [3, 1, 3, 2]","load_speakers([3, 1, 2])","one query, each talk gets its speaker"],"hl":[2]}},
      f: [["load","mem","good","load_speakers([3, 1, 2])"]], note: "return [by_id.get(key) for key in keys]", m: ["keys [3, 1, 3, 2]","load_speakers([3, 1, 2])","one query, each talk gets its speaker"] },
    { tag: "THEORY", n: "Inside the loader", h: "How does it know that all have asked?", 
      p: ["It does not know; it uses the event loop. The first `load(3)` creates a future and asks the loop to run the dispatch **in the next round**. In the current round all other resolvers that are ready still run, and add their keys. Then comes the dispatch, takes the collected keys, and starts the batch function. When it is ready, it fulfils all the futures. So it works only if the resolvers really run at the same time. If you `await` in a `for` loop, each key gets a batch of its own.",
          "At the same time the loader is a **cache**: whoever asks for speaker 3 twice gets the same future. That is right within one request, and wrong beyond it. A loader that lives as long as the program shows old data, grows for ever, and, worst of all, gives one user what was loaded with the rights of another one. So create the loaders **anew for each request**, in the context. After a mutation remove the changed key with `clear(key)`."],
      c: ["key","The dispatch comes one round of the loop later. One loader per request, never a global one."], on: ["load"], o: {"mem":{"l":"Inside the loader","c":["for id in ids: await loader.load(id)","each load waits for its own round","one batch per key: nothing gained"],"hl":[2]}},
      f: [["load","mem","good","each load waits for its own round"]], note: "await asyncio.gather(*(loader.load(i) for i in ids))   # or loader.load_many(ids)", m: ["for id in ids: await loader.load(id)","each load waits for its own round","one batch per key: nothing gained"] },
    { tag: "CONCEPT", n: "Errors", h: "What if one field fails?", 
      p: ["GraphQL can answer in part. If the photo service fails, `photo` becomes null, the rest comes, and an entry in `errors` names the path: `[\"talks\", 3, \"photo\"]`. The HTTP status is usually 200 all the same, so monitoring that only counts status codes sees nothing. If the failed field may **not** be null, its parent becomes null instead, and so on upwards, until a nullable place comes. With exclamation marks everywhere, one broken photo empties the whole page.",
          "Distinguish two kinds. *Unexpected* errors, such as a database that is down, go into `errors`; with the extension `MaskErrors` the client sees only a general text, and the details are in your log. *Expected* results, such as “sold out” or “already registered”, are data: let the mutation return a union, `Annotated[Registered | SoldOut, strawberry.union(\"RegisterResult\")]`. The client then asks with `... on SoldOut { waitingList }`, and the type checker of the app reminds it of the case."],
      c: ["key","Unexpected goes into `errors`, expected is a type of its own. Null climbs up to the next nullable field."], on: ["res"], o: {"mem":{"l":"Errors","c":["photo: String! fails for talk 3","null climbs up: talk, list, data","the whole answer is empty"],"hl":[2]}},
      f: [["res","mem","good","null climbs up: talk, list, data"]], note: "{ \"data\": { … \"photo\": null }, \"errors\": [{ \"path\": [\"talks\", 3, \"photo\"] }] }", m: ["photo: String! fails for talk 3","null climbs up: talk, list, data","the whole answer is empty"] },
    { tag: "CONCEPT", n: "Context and rights", h: "Who may see what?", 
      p: ["For each request the server builds a **context**: the user, the database session, the loaders. In FastAPI you pass a `context_getter`, an ordinary dependency, to `GraphQLRouter`. In the resolvers it stands in `info.context`. A mistake with great effect: *one* database session for all the resolvers. They run at the same time, and an `AsyncSession` does not allow that. Give each batch function a session of its own from the pool, or put a lock around it.",
          "The rights cannot depend on the address any more, as there is only one, `/graphql`. Checking only at the entrance is not enough either: `talk { speaker { email } }` reaches the address book through a side door. So check at the **object or field**, wherever it is reached from. Strawberry has `permission_classes=[IsStaff]` for a field. For rules such as “only your own registrations” the better place is the layer below, the function that loads the data, since then each way passes it."],
      c: ["key","One context per request, with user and loaders. Check rights at the data, not at the entrance."], on: ["schema"], o: {"mem":{"l":"Context and rights","c":["{ talk(id: 7) { speaker { email } } }","the entrance allows talks","only a check at the field protects the address"],"hl":[2]}},
      f: [["schema","mem","good","the entrance allows talks"]], note: "email: str = strawberry.field(permission_classes=[IsStaff])", m: ["{ talk(id: 7) { speaker { email } } }","the entrance allows talks","only a check at the field protects the address"] },
    { tag: "PROBLEM", n: "Endless questions", h: "How do you stop an expensive query?", 
      p: ["A talk has a speaker, a speaker has talks, those have speakers. A client may write that ten levels deep. With 20 entries in each list, five levels are 3.2 million objects, and the query fits into a text message. A limit on requests per minute does not help, since it is **one** request. Another trick are aliases: `a: login(…) b: login(…)` a thousand times tries a thousand passwords in one request, past your brake for logins.",
          "So limit several things. The depth: `QueryDepthLimiter(max_depth=6)`. The aliases and the length: `MaxAliasesLimiter`, `MaxTokensLimiter`. Every list gets a compulsory limit, `first` with at most 100. A **cost** calculation multiplies the lists and refuses before anything runs. And a time limit for the whole request. If only your own apps ask, there is something better: *persisted queries*. The app sends a number instead of the text, and the server accepts only questions that it knows from the build."],
      c: ["warn","One small text can ask for millions of objects. Depth, aliases, tokens, page size, cost and time need limits."], bad: ["query"], o: {"mem":{"l":"Endless questions","c":["5 levels with 20 entries each","20 ** 5","3.2 million objects out of one short query"],"hl":[2]}},
      f: [["query","mem","bad","20 ** 5"]], note: "extensions=[QueryDepthLimiter(max_depth=6), MaxTokensLimiter(max_token_count=1000)]", m: ["5 levels with 20 entries each","20 ** 5","3.2 million objects out of one short query"] },
    { tag: "CONCEPT", n: "Pages and caches", h: "What happens to the things HTTP gave us?", 
      p: ["Lists are usually returned as *connections*, a pattern from Relay: `talks(first: 20, after: \"abc\")` gives `edges` with a `cursor` each and a `pageInfo` with `hasNextPage`. The cursor points behind the last entry, so new entries do not shift the pages as they do with `OFFSET`. For a short list that never grows, a simple list is enough. Strawberry has ready classes for it in `strawberry.relay`; you deliver the entries.",
          "The caching is harder. All queries go to one address as POST, so browsers, proxies and CDNs store nothing. The cache moves to the client: Apollo or urql keep each object under its type and its `id`, so ask for the id always. On the server you store in the loader functions, in Redis for example. With persisted queries GET is possible again, and with it the CDN. Files do not belong in here at all: give out an upload URL and let the file go straight to the storage."],
      c: ["key","Cursor pages for growing lists. HTTP caches do not help, so cache per object in the client and per key in the server."], on: ["query"], o: {"mem":{"l":"Pages and caches","c":["POST /graphql, always the same address","the CDN sees no difference","nothing is stored, each question reaches the server"],"hl":[2]}},
      f: [["query","mem","good","the CDN sees no difference"]], note: "talks(first: 20, after: \"Y3Vyc29yOjIw\") { edges { node { title } } pageInfo { hasNextPage } }", m: ["POST /graphql, always the same address","the CDN sees no difference","nothing is stored, each question reaches the server"] },
    { tag: "TRADE-OFF", n: "GraphQL or REST?", h: "When is it worth it?", 
      p: ["It is worth it when several different clients need different pieces of closely linked data, and when the people who write the clients are not those who write the server. A mobile app, a website and a tablet of the same product are the classic case. The teams then no longer wait for each other. In front of several services it can be the common entrance. If you have one website and one backend by the same five people, you pay for loaders, limits, rights per field and a client library, and gain little.",
          "For public interfaces REST is easier for strangers: `curl`, documentation, caches, rate limits per address. Between services gRPC is stricter and faster. And there are steps in between: a REST address with `?fields=title&include=speaker` covers much. In an interview do not say “GraphQL is faster”. It saves **round trips** and unneeded fields. The database works just as much, and without a DataLoader considerably more."],
      c: ["key","Many different clients and linked data: yes. One client, public interface or files: rather REST."], on: ["schema"], o: {"mem":{"l":"GraphQL or REST?","c":["“GraphQL is faster”","fewer round trips, the same rows","only true with loaders, and only over slow networks"],"hl":[2]}},
      f: [["schema","mem","good","fewer round trips, the same rows"]], note: "GET /talks?fields=title&include=speaker", m: ["“GraphQL is faster”","fewer round trips, the same rows","only true with loaders, and only over slow networks"], hub: [["rest","graphql"],["sys","api-styles"]] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The schema is the contract; it grows by adding, and nullable is a decision. Each field has a resolver, and it sees only its own object. So everything that is loaded by key goes through a DataLoader, created anew for each request, with a batch function that keeps order and length. Unexpected errors go into `errors`, expected ones are types. Rights are checked at the data. And no server goes public without limits for depth, aliases, length, pages and time.",
          "The app on the train now sends one question and gets the talks with names and photos in 300 milliseconds. The server makes two queries for it, however long the list is, and a test counts them so that it stays like that. What GraphQL does not solve elegantly: the app would like to know at once when a talk moves to another room. Asking every five seconds is not a good idea. How a server speaks without being asked is the next lesson."],
      c: ["key","Contract, resolver, loader per request, errors as types, limits. And a test that counts the queries."], on: ["load"], o: {"mem":{"l":"The rules","c":["50 talks with speakers","1 query for talks, 1 for speakers","2 instead of 51"],"hl":[2]}},
      f: [["load","mem","good","1 query for talks, 1 for speakers"]], note: "assert db.count == 2", m: ["50 talks with speakers","1 query for talks, 1 for speakers","2 instead of 51"] },
  ],
  code: { title: 'PYTHON', name: "mini_graphql.py", src: `import asyncio, re

def parse(text):
    """'{ talks(first: 2) { title } }' -> [(alias, name, arguments, children), ...]"""
    tokens = re.findall(r"\\w+|[{}():]", text)
    take = lambda: tokens.pop(0)
    def block():
        fields = []
        while tokens[0] != "}":
            alias = name = take()
            if tokens[0] == ":": take(); name = take()
            arguments = {}
            if tokens[0] == "(":
                take()
                while tokens[0] != ")":
                    key, _, value = take(), take(), take()
                    arguments[key] = int(value)
                take()
            children = []
            if tokens[0] == "{": take(); children = block()
            fields.append((alias, name, arguments, children))
        take()
        return fields
    take()
    return block()

class DataLoader:
    def __init__(self, batch): self.batch, self.futures, self.waiting, self.tasks = batch, {}, [], set()
    def load(self, key):
        if key not in self.futures:                             # asked twice: the same future
            loop = asyncio.get_running_loop()
            self.futures[key] = loop.create_future()
            if not self.waiting: loop.call_soon(self.dispatch)  # next round, when all have asked
            self.waiting.append(key)
        return self.futures[key]
    def dispatch(self):
        keys, self.waiting = self.waiting, []
        task = asyncio.ensure_future(self.run(keys))
        self.tasks.add(task); task.add_done_callback(self.tasks.discard)
    async def run(self, keys):
        for key, value in zip(keys, await self.batch(keys), strict=True):
            self.futures[key].set_result(value)

# --- a database that writes down its queries -------------------------------------------
TALKS = [{"type": "Talk", "id": i, "title": f"Talk {i}", "speaker_id": s} for i, s in enumerate([3, 1, 3, 2], 1)]
SPEAKERS = {1: "Ada", 2: "Guido", 3: "Grace"}
log = []
async def query(text, rows):
    log.append(text)
    await asyncio.sleep(0)
    return rows

async def load_speakers(ids):
    rows = await query(f"speakers WHERE id IN {tuple(ids)}", [(i, SPEAKERS[i]) for i in sorted(ids)])   # sorted by id!
    by_id = {i: {"type": "Speaker", "id": i, "name": name} for i, name in rows}
    return [by_id.get(i) for i in ids]                          # back into the order of the keys

# --- resolvers: one function per field --------------------------------------------------
async def talks(parent, context, first=100): return await query("talks", TALKS[:first])
async def speaker_naive(parent, context):
    i = parent["speaker_id"]
    return await query(f"speakers WHERE id = {i}", {"type": "Speaker", "id": i, "name": SPEAKERS[i]})
async def speaker_loader(parent, context): return await context["speakers"].load(parent["speaker_id"])

async def execute(resolvers, kind, parent, fields, context):
    async def value_of(alias, name, arguments, children):
        resolver = resolvers.get((kind, name))
        value = await resolver(parent, context, **arguments) if resolver else parent[name]
        if children and isinstance(value, list):
            value = list(await asyncio.gather(*(execute(resolvers, v["type"], v, children, context) for v in value)))
        elif children and value is not None:
            value = await execute(resolvers, value["type"], value, children, context)
        return alias, value
    return dict(await asyncio.gather(*(value_of(*field) for field in fields)))   # siblings at the same time

async def main():
    question = parse("{ talks { title speaker { name } } }")
    for name, speaker in ("naive", speaker_naive), ("with DataLoader", speaker_loader):
        log.clear()
        resolvers = {("Query", "talks"): talks, ("Talk", "speaker"): speaker}
        answer = await execute(resolvers, "Query", None, question, {"speakers": DataLoader(load_speakers)})
        print(f"{name}: {len(log)} queries")
        for line in log: print("   ", line)
    for talk in answer["talks"]: print(talk)
    log.clear()
    print(await execute(resolvers, "Query", None, parse("{ short: talks(first: 1) { title } }"), {}), log)

await main()`, out: `naive: 5 queries
    talks
    speakers WHERE id = 3
    speakers WHERE id = 1
    speakers WHERE id = 3
    speakers WHERE id = 2
with DataLoader: 2 queries
    talks
    speakers WHERE id IN (3, 1, 2)
{'title': 'Talk 1', 'speaker': {'name': 'Grace'}}
{'title': 'Talk 2', 'speaker': {'name': 'Ada'}}
{'title': 'Talk 3', 'speaker': {'name': 'Grace'}}
{'title': 'Talk 4', 'speaker': {'name': 'Guido'}}
{'short': [{'title': 'Talk 1'}]} ['talks']
` },
  codes: [{ title: 'PYTHON', name: "limits.py", src: `def objects(fields, parents=1):
    """How many objects can this query load at most? Each list multiplies."""
    total = 0
    for name, (first, children) in fields.items():
        here = parents * first
        total += here + objects(children, here)
    return total

def depth(fields):
    return 0 if not fields else 1 + max(depth(children) for _, children in fields.values())

def nested(levels, first):
    """talks { speaker { talks { speaker … } } }: lists only, a speaker is one object"""
    if levels == 0: return {}
    return {"talks": (first, {"speaker": (1, nested(levels - 1, first))})}

class Refused(Exception): pass

def check(fields, max_depth=6, max_first=100, max_cost=5_000):
    def pages(fs):
        for name, (first, children) in fs.items():
            if first > max_first: raise Refused(f"{name}: at most {max_first} per page")
            pages(children)
    pages(fields)
    if (d := depth(fields)) > max_depth: raise Refused(f"depth {d} > {max_depth}")
    if (c := objects(fields)) > max_cost: raise Refused(f"cost {c:,} > {max_cost:,}")
    return f"allowed, depth {d}, cost {c:,}"

for name, question in {"home screen": nested(1, 50), "two levels": nested(2, 20), "three levels": nested(3, 20),
                       "five levels": nested(5, 20), "everything": nested(1, 100_000)}.items():
    try: print(f"{name:13} {check(question)}")
    except Refused as why: print(f"{name:13} refused: {why}")
print(f"five levels would have loaded {objects(nested(5, 20)):,} objects")`, out: `home screen   allowed, depth 2, cost 100
two levels    allowed, depth 4, cost 840
three levels  refused: cost 16,840 > 5,000
five levels   refused: depth 10 > 6
everything    refused: talks: at most 100 per page
five levels would have loaded 6,736,840 objects
` }, { title: 'PYTHON', name: "conference.py", norun: true, src: `from typing import Annotated
import strawberry
from fastapi import Depends, FastAPI
from strawberry.dataloader import DataLoader
from strawberry.extensions import MaskErrors, MaxAliasesLimiter, MaxTokensLimiter, QueryDepthLimiter
from strawberry.fastapi import GraphQLRouter
from strawberry.permission import BasePermission

class IsStaff(BasePermission):
    message = "Only for the organisers"
    def has_permission(self, source, info: strawberry.Info, **kwargs) -> bool:
        return info.context["user"].is_staff

@strawberry.type
class Speaker:
    id: strawberry.ID
    name: str
    photo: str | None                                                 # from another system: may be missing
    email: str = strawberry.field(permission_classes=[IsStaff])

@strawberry.type
class Talk:
    id: strawberry.ID
    title: str
    speaker_id: strawberry.Private[int]                               # not visible in the schema

    @strawberry.field
    async def speaker(self, info: strawberry.Info) -> Speaker | None:
        return await info.context["speakers"].load(self.speaker_id)   # never the database directly

@strawberry.type
class Query:
    @strawberry.field
    async def talks(self, info: strawberry.Info, first: int = 20) -> list[Talk]:
        return await info.context["repo"].talks(limit=min(first, 100))

@strawberry.type
class Registered: talk: Talk

@strawberry.type
class SoldOut: waiting_list: int                                      # expected: a type, not an error

@strawberry.type
class Mutation:
    @strawberry.mutation
    async def register(self, info: strawberry.Info, talk_id: strawberry.ID
                       ) -> Annotated[Registered | SoldOut, strawberry.union("RegisterResult")]:
        return await info.context["repo"].register(info.context["user"], int(talk_id))

async def context(user=Depends(current_user), repo=Depends(get_repo)):
    async def load_speakers(ids: list[int]) -> list[Speaker | None]:
        by_id = {int(s.id): s for s in await repo.speakers(ids)}      # one query: WHERE id IN (...)
        return [by_id.get(i) for i in ids]                            # same length, same order
    return {"user": user, "repo": repo, "speakers": DataLoader(load_fn=load_speakers)}   # new for each request

schema = strawberry.Schema(query=Query, mutation=Mutation, extensions=[
    QueryDepthLimiter(max_depth=6), MaxAliasesLimiter(max_alias_count=15), MaxTokensLimiter(max_token_count=1000), MaskErrors()])
app = FastAPI()
app.include_router(GraphQLRouter(schema, context_getter=context), prefix="/graphql")` }],
  quiz: [["What must the batch function of a DataLoader return?",["The rows as the database delivers them","A list with the same length and order as the keys","A dict from key to row"],1,"Otherwise the wrong object ends up with the wrong parent."],["Where do you create the DataLoaders?",["Once at the start of the program","In each resolver","Anew for each request, in the context"],2,"A global one shows old data, and data loaded with somebody else’s rights."],["A field with the type String! fails. What does the client get?",["The parent becomes null, and so on up to the next nullable field","An empty text","HTTP status 500"],0,"Therefore fields from foreign systems should be nullable."]],
  cheat: ["Schema: `Query`, `Mutation`, `Subscription`. `str` → `String!`, `Optional[str]` → `String`, snake_case → camelCase.","Resolver = one function per field. Siblings run at the same time. A blocking `def` stops the event loop.","N+1: one list plus one query per entry. Count the queries in a test.","DataLoader: `load(key)` collects, one batch per round of the loop. Same length, same order as the keys.","Loaders and user belong in the context, new for each request. After a change: `clear(key)`.","Errors: unexpected → `errors` (with `MaskErrors`), expected → a union type. Null climbs up to a nullable field.","Limits: depth, aliases, tokens, page size, cost, time. Own apps: persisted queries.","Rights at the object or field, not at the entrance: there are many ways to each object."],
}),
/* == end graphql-python == */
};
