export default {
/* == middleware-design == */
'middleware-design': [
  ["m", "What is a middleware in WSGI and ASGI?", ["A special class that the server knows","An application that wraps and calls another application","A function that the view calls","A process between proxy and server"], 1, "It has the same signature as an app. The server notices no difference."],
  ["m", "`A(B(C(app)))`: who sees the finished answer last?", ["A","B","C","app"], 0, "On the way out the order is reversed: C, B, A. The outermost layer closes the onion."],
  ["m", "In Django’s setting `MIDDLEWARE = [X, Y]`, which one is outside?", ["Y, since the last one wins","Both run at the same time","X, the first entry","It depends on the view"], 2, "The first entry sees the request first and the response last."],
  ["m", "In Starlette you call `add_middleware(X)` and then `add_middleware(Y)`. Which one runs first for a request?", ["X","Neither, the router runs first","They are sorted by name","Y, since each call puts a layer outside around the others"], 3, "This is the reverse of Django’s list. Look at a log once instead of guessing."],
  ["m", "What does “short circuit” mean for a middleware?", ["It calls the inner app twice","It answers itself and does not call the inner app","It raises an exception","It skips the server"], 1, "Login (401), limiter (429) and cache do this. Nothing further inside runs then."],
  ["m", "How does a WSGI middleware add a header to the answer?", ["It changes the returned list","It writes into `environ`","It passes on its own `start_response` that extends the headers","It calls `start_response` a second time"], 2, "Status and headers go through this function, not through the return value."],
  ["m", "How does an ASGI middleware add a header?", ["It wraps `send` and changes the message `http.response.start`","It returns the headers","It wraps `receive`","It changes `scope[\"headers\"]`"], 0, "`scope[\"headers\"]` are those of the request. The answer goes through `send`."],
  ["m", "What should an ASGI middleware for HTTP do with `scope[\"type\"] == \"lifespan\"`?", ["Answer it itself","Raise an error","Ignore it and return","Pass it on unchanged"], 3, "Otherwise startup and shutdown of the inner app never happen."],
  ["m", "A login middleware checks only `http`. Which hole is left?", ["Static files are too slow","WebSocket connections go through without a login","The lifespan is public","None"], 1, "They have their own scope type. Decide for each type."],
  ["m", "A WSGI middleware wraps the returned iterable in a generator. What must it take care of?", ["The `Content-Type`","A new `environ`","Calling `close()` of the original iterable at the end","Nothing"], 2, "The server calls only the `close()` of the outer object. Otherwise cursors stay open."],
  ["m", "Why is `body = b\"\".join(app(environ, start_response))` in a middleware a problem?", ["Streams arrive only when they are finished, and everything lies in memory","`join` does not work with bytes","The headers get lost","The status becomes 500"], 0, "Change and pass on piece by piece instead."],
  ["m", "A middleware makes the body shorter but leaves `Content-Length`. What happens?", ["The server corrects it","Nothing, the header is only a hint","The status becomes 206","The client waits for bytes that never come"], 3, "Remove the header or set it to the right value."],
  ["m", "Where does a `ContextVar` help in a request-id middleware?", ["It is faster than a dict","Code deep inside reads the id without a parameter, and requests do not mix","It stores the id in the database","It is shared by all processes"], 1, "Each task and each thread has its own value."],
  ["m", "Why does the middleware call `rid.reset(token)` in `finally`?", ["To delete the log","Because a ContextVar can be used only once","So that the old value is back, also after an error, for example in a reused thread","To send the id to the client"], 2, "With thread pools the next request may run in the same thread."],
  ["m", "Why should the CORS layer stand outside the login?", ["The preflight request has no login, and errors need the CORS headers too","CORS needs the user","The login would delete the headers","The order does not matter"], 0, "With a 401 for OPTIONS the browser never sends the real request."],
  ["m", "Where do you put a rate limiter per user?", ["Outside everything","Outside the request id","Inside the view","Inside the login, since it needs the user"], 3, "A limit per IP address stands outside instead and protects the login itself."],
  ["m", "What may stand on `self` in a middleware?", ["The current user","The next app and settings from the start","The start time of the request","The body of the request"], 1, "One object serves all requests at once. Everything about one request belongs in locals or in the scope."],
  ["m", "“Only the owner may see order 7.” Where does this check belong?", ["Into the outermost middleware","Into the proxy","Into a dependency or decorator at the view","Into the logging filter"], 2, "It needs the route and the data. A middleware knows only path and headers."],
  ["m", "What does `BaseHTTPMiddleware` in Starlette cost?", ["An extra task per request, and context variables set in the view do not come back","It collects every body","It works only with `def` views","It forbids headers"], 0, "Fine for simple things. For streams and heavy traffic write a pure ASGI middleware."],
  ["m", "Your limiter counts in a dict, and there are 4 workers. What is the real limit?", ["A quarter","Exactly the configured one","None","Up to four times the configured one"], 3, "Each process has its own dict. A shared store such as Redis counts for all."],
  ["o", `def layer(name, f):
    def w():
        return name + f() + name
    return w
print(layer("a", layer("b", lambda: "x"))())`, ["xbaab","baxab","abxba","aabbx"], 2, "a is the outermost layer: first in, last out."],
  ["o", `def add(app):
    def w(env, sr):
        return app(env, lambda s, h: sr(s, h + ["X"]))
    return w
def app(env, sr):
    sr("200", ["A"])
    return []
add(add(app))({}, lambda s, h: print(h))`, ["['A']","['X', 'X', 'A']","['A', 'X']","['A', 'X', 'X']"], 3, "Both layers extend the headers on their way out."],
  ["o", `class M:
    def __init__(self, app):
        self.app = app
    def __call__(self, x):
        self.user = x
        r = self.app(x)
        return self.user, r
def view(x):
    if x == "ann":
        m("ben")
    return x
m = M(view)
print(m("ann"))`, ["('ben', 'ann')","('ann', 'ann')","('ben', 'ben')","RecursionError"], 0, "While Ann’s request is running, Ben’s comes through the same object and changes `self.user`."],
  ["o", `def inner():
    try:
        yield 1
        yield 2
    finally:
        print("closed", end=" ")
def outer(g):
    for x in g:
        yield x * 10
o = outer(inner())
print(next(o), end=" ")
print(sum(o))`, ["10 30","10 closed 20","closed 10 20","10 20 closed"], 1, "If the stream runs to its end, the inner `finally` runs before the sum is complete."],
  ["o", `from contextvars import ContextVar
rid = ContextVar("rid", default="-")
token = rid.set("7f")
a = rid.get()
rid.reset(token)
print(a, rid.get())`, ["7f 7f","- -","7f -","7f None"], 2, "`reset` brings back the value before the `set`, here the default."],
  ["o", `import asyncio
from contextvars import ContextVar
rid = ContextVar("rid")
async def handle(x):
    rid.set(x)
    await asyncio.sleep(0.01)
    return rid.get()
print(await asyncio.gather(handle("a"), handle("b")))`, ["['a', 'b']","['b', 'b']","['a', 'a']","LookupError"], 0, "`gather` makes a task of each coroutine, and each task has its own copy of the context."],
  ["o", `import asyncio
current = None
async def handle(x):
    global current
    current = x
    await asyncio.sleep(0.01)
    return current
print(await asyncio.gather(handle("a"), handle("b")))`, ["['a', 'b']","['a', 'a']","[None, None]","['b', 'b']"], 3, "A global variable is shared. The second request overwrites it while the first one waits."],
  ["o", `import asyncio
async def app(scope, receive, send):
    await send({"type": "http.response.start", "headers": [(b"a", b"1")]})
    await send({"type": "http.response.body", "body": b"x"})
def layer(app):
    async def w(scope, receive, send):
        async def send2(m):
            if m["type"].endswith("start"):
                m = {**m, "headers": m["headers"] + [(b"b", b"2")]}
            await send(m)
        await app(scope, receive, send2)
    return w
out = []
async def collect(m):
    out.append(m)
await layer(app)({}, None, collect)
print(len(out), len(out[0]["headers"]))`, ["1 2","2 2","2 1","3 2"], 1, "Both messages pass, only the first one is changed."],
  ["o", `def login(app):
    def w(user):
        if user is None:
            return 401
        return app(user)
    return w
def log(app):
    def w(user):
        r = app(user)
        print("log", r, end=" ")
        return r
    return w
view = lambda user: 200
login(log(view))(None)
log(login(view))(None)`, ["log 401 log 401","log 200 log 401","log 401","nothing is printed"], 2, "In the first chain the login is outside, so the log never learns of the refusal."],
  ["o", `import gzip
body = b"lamp " * 200
small = gzip.compress(body)
headers = [("Content-Length", str(len(body))), ("Content-Type", "text/plain")]
print(len(small) < len(body), dict(headers)["Content-Length"] == str(len(small)))`, ["True False","True True","False False","False True"], 0, "The body is shorter now, the header still has the old length."],
  ["o", `import time
def stream():
    for i in range(3):
        time.sleep(0.05)
        yield i
t = time.perf_counter()
body = stream()
took = time.perf_counter() - t
print(took < 0.05, len(list(body)))`, ["False 3","True 0","False 0","True 3"], 3, "Calling a generator function only creates the generator. A timer that stops here measures nothing."],
  ["o", `def errors(app):
    def w(x):
        try:
            return app(x)
        except ValueError:
            return 500
    return w
def stream(x):
    yield 1
    raise ValueError
try:
    print(list(errors(stream)("x")))
except ValueError:
    print("not caught")`, ["[1, 500]","not caught","500","[1]"], 1, "The generator starts only after the `try` has been left. The layer must also guard the iteration."],
  ["t", "Explain the onion model with an example.", "Each middleware wraps the next application. With `Errors(Log(Login(app)))` a request goes from outside to inside: Errors, Log, Login, view, and the answer the reverse way. So the outer layers see everything, also what the inner ones refuse: if Login returns 401, the view never runs, but Log still writes a line. An exception in the view passes through Login and Log and is turned into a 500 by Errors. The order is therefore a part of the behaviour, not a matter of taste."],
  ["t", "In which order do you arrange the usual layers, and why?", "Outside stand errors and the request id, so that each mistake is caught and each line has an id. Then log and time, so that refused requests are recorded too. Then CORS, because a preflight has no login and the browser needs the headers on errors as well. Then a limit per address that protects the login. Then session and login, which put the user into the request, then limits per user and permissions, at last the app. I ask for each: what does it need, and what must it still see?"],
  ["t", "How do you implement a request id from the proxy to the last log line?", "The outermost middleware takes `X-Request-ID` if it comes from my proxy and has a valid form, otherwise it creates one. It puts the value into a `ContextVar`, calls the inner app, adds the id to the headers of the answer and resets the variable in `finally`. A logging filter reads the variable and writes the id into each record. Calls to other services pass the header on. So I find all lines of a request, over several services, with one search."],
  ["t", "What is wrong with a middleware that joins the body?", "It waits until the inner app has produced everything. A streamed answer arrives late and in one piece, a large export lies completely in memory, and with server-sent events nothing ever arrives. A client that has gone is noticed late. If the layer needs to change the content, it should do so piece by piece; if it needs a checksum, it can calculate it on the way and only log it. If it really needs the whole body, it should do so only for small answers of a known type."],
  ["t", "Why may a middleware not store request data on `self`?", "The object is created once per process at the start. In a server with threads or with an event loop many requests run through it at the same time. If one writes `self.user`, the next one overwrites it while the first is still waiting, and the first continues with the wrong user. This shows only under load and is a security problem. Data of a request belongs in local variables of `__call__`, in the scope or environ, or in a `ContextVar`. On `self` stand only the app and settings."],
  ["t", "Compare a middleware, a decorator and a dependency in FastAPI.", "A middleware sees each request before the router, knows only path and headers, and also covers 404s, static files and errors. It is good for technical matters: ids, time, compression, headers. A decorator belongs to one view and knows its arguments, but the framework does not see what it needs. A dependency is declared in the signature, gets parsed values, can depend on others, appears in the documentation and can be replaced in tests. So permissions on concrete objects belong there."],
  ["t", "Which particularities does a middleware for compression have?", "It must check `Accept-Encoding`, set `Content-Encoding` and `Vary: Accept-Encoding`, and remove or correct `Content-Length`; an ETag should be made weak. Small answers and content that is already compressed are left alone. Streams must be compressed piece by piece with a flush, otherwise they are delayed. With pages that contain a secret and text from outside, compression can leak the secret through the length, the BREACH attack. Usually the proxy does it better."],
  ["t", "What must an error-handling middleware consider?", "It must stand far outside to catch the mistakes of other layers. It writes the traceback with the request id to the log and shows the client only a neutral text. It must know whether the answer has already started: after the first bytes a 500 is no longer possible, then it can only log and let the connection break. In WSGI it has to guard the iteration over the body too, not only the call. And it must not swallow `CancelledError` in asynchronous code."],
  ["t", "How do you test a middleware?", "I call it with a small app of my own, without a framework. The cases: a normal answer; an app that raises an error, before and after the start of the response; a streaming app, where I check that the first piece arrives before the second has been made; an inner iterable whose `close()` must be called; two requests at the same time with different users; and for ASGI the scopes `lifespan` and `websocket`, which must pass. For the order I test the finished chain of the project once."],
  ["t", "When does a task belong in the proxy instead of a middleware?", "If it needs nothing of the application and concerns every byte: TLS, compression, static files, limits for the size of headers and body, simple limits per address, redirects from http to https. The proxy does it in C, before a Python worker is occupied, and once for all services. What needs the user, the route or the data stays in the application. For security headers either place is fine, but only one of them should do it, otherwise they appear twice or contradict each other."],
  ["c", "Time and status", "Write the ASGI middleware `Timing(app, log, clock)`. After each HTTP request it calls `log(method, path, status, seconds)`, with `seconds` = difference of two `clock()` calls, from the start to the end of the answer. If the app raises an exception, the status is 500 and the exception flies on. Other types of scope pass without a log entry. Nothing may be stored on `self` per request.", `class Timing:
    def __init__(self, app, log, clock):
        self.app, self.log, self.clock = app, log, clock

    async def __call__(self, scope, receive, send):
        await self.app(scope, receive, send)
        self.log(scope["method"], scope["path"], 200, 0)`, `import asyncio
now = [0]
lines = []
async def app(scope, receive, send):
    if scope["type"] == "lifespan":
        return await send({"type": "lifespan.startup.complete"})
    now[0] += 1
    await asyncio.sleep(0)
    if scope["path"] == "/bug":
        raise ValueError("bug")
    status = 404 if scope["path"] == "/no" else 200
    await send({"type": "http.response.start", "status": status, "headers": []})
    now[0] += 2
    await send({"type": "http.response.body", "body": b"x"})
t = Timing(app, lambda *a: lines.append(a), lambda: now[0])
sent = []
async def send(m):
    sent.append(m["type"])
def get(path):
    return t({"type": "http", "method": "GET", "path": path}, None, send)
await get("/no")
assert lines == [("GET", "/no", 404, 3)], "the status of the answer, until its end"
assert len(sent) == 2, "messages must pass"
try:
    await get("/bug")
except ValueError:
    pass
else:
    raise AssertionError("the exception must fly on")
assert lines[-1] == ("GET", "/bug", 500, 1)
await t({"type": "lifespan"}, None, send)
assert len(lines) == 2 and sent[-1] == "lifespan.startup.complete"
await asyncio.gather(get("/a"), get("/no"))
assert {(l[1], l[2]) for l in lines[2:]} == {("/a", 200), ("/no", 404)}`, `class Timing:
    def __init__(self, app, log, clock):
        self.app, self.log, self.clock = app, log, clock

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        status, start = 500, self.clock()

        async def watch(message):
            nonlocal status
            if message["type"] == "http.response.start":
                status = message["status"]
            await send(message)

        try:
            await self.app(scope, receive, watch)
        except Exception:
            status = 500
            raise
        finally:
            self.log(scope["method"], scope["path"], status, self.clock() - start)`],
  ["c", "Compress a WSGI stream", "Write `compress(app)` for WSGI. If `HTTP_ACCEPT_ENCODING` contains `gzip` and the Content-Type begins with `text/`, the body is compressed piece by piece with `zlib.compressobj(wbits=31)`; the headers get `Content-Encoding: gzip` and `Vary: Accept-Encoding`, and `Content-Length` is removed. After each piece flush with `Z_SYNC_FLUSH`, so that a stream is not delayed. All other answers pass unchanged. `close()` of the original must be called.", `import zlib

def compress(app):
    def wrapper(environ, start_response):
        body = b"".join(app(environ, start_response))
        return [zlib.compress(body, wbits=31)]
    return wrapper`, `import zlib
made, closed = [], []
class Body:
    def __init__(self, parts):
        self.parts = parts
    def __iter__(self):
        for p in self.parts:
            made.append(p)
            yield p
    def close(self):
        closed.append(1)
def app(environ, start_response):
    start_response("200 OK", [("Content-Type", environ["t"]), ("Content-Length", "6")])
    return Body([b"one", b"two"])
def call(kind, accept):
    made.clear(); closed.clear()
    head = {}
    env = {"t": kind}
    if accept:
        env["HTTP_ACCEPT_ENCODING"] = accept
    return compress(app)(env, lambda s, h, e=None: head.update(h)), head
body, head = call("text/plain", "br, gzip")
it = iter(body)
d = zlib.decompressobj(wbits=31)
assert d.decompress(next(it)) == b"one", "the first piece must arrive at once"
assert made == [b"one"], "do not collect the stream"
assert head == {"Content-Type": "text/plain", "Content-Encoding": "gzip", "Vary": "Accept-Encoding"}
assert d.decompress(b"".join(it)) == b"two" and d.eof, "finish the gzip stream"
body.close()
assert closed == [1], "close the original exactly once"
for kind, accept in (("image/png", "gzip"), ("text/plain", None)):
    body, head = call(kind, accept)
    assert b"".join(body) == b"onetwo" and head["Content-Length"] == "6" and "Content-Encoding" not in head
    if hasattr(body, "close"):
        body.close()
    assert closed == [1]`, `import zlib

class Pieces:
    def __init__(self, body):
        self.body = body

    def __iter__(self):
        z = zlib.compressobj(wbits=31)
        for piece in self.body:
            yield z.compress(piece) + z.flush(zlib.Z_SYNC_FLUSH)
        yield z.flush()

    def close(self):
        if hasattr(self.body, "close"):
            self.body.close()

def compress(app):
    def wrapper(environ, start_response):
        use = False

        def sr(status, headers, exc_info=None):
            nonlocal use
            kind = {k.lower(): v for k, v in headers}.get("content-type", "")
            use = "gzip" in environ.get("HTTP_ACCEPT_ENCODING", "") and kind.startswith("text/")
            if use:
                headers = [(k, v) for k, v in headers if k.lower() != "content-length"]
                headers += [("Content-Encoding", "gzip"), ("Vary", "Accept-Encoding")]
            return start_response(status, headers, exc_info)

        body = app(environ, sr)
        return Pieces(body) if use else body
    return wrapper`],
  ["c", "A rate limiter", "Write the ASGI middleware `RateLimit(app, limit, window, clock)`: each address (`scope[\"client\"][0]`) may make `limit` requests per window of `window` seconds. A window begins with the first request of an address and ends `window` seconds later. Further requests get status 429 with the header `retry-after` (whole seconds until the end of the window, rounded up) and the body `b\"slow down\"`; the app is not called. Other scope types and the path `/health` are not limited.", `class RateLimit:
    def __init__(self, app, limit, window, clock):
        self.app, self.limit, self.window, self.clock = app, limit, window, clock
        self.count = 0

    async def __call__(self, scope, receive, send):
        self.count += 1
        if self.count <= self.limit:
            await self.app(scope, receive, send)`, `now = [100.0]
calls = []
async def app(scope, receive, send):
    calls.append(scope["type"])
    if scope["type"] == "http":
        await send({"type": "http.response.start", "status": 200, "headers": []})
        await send({"type": "http.response.body", "body": b"ok"})
rl = RateLimit(app, 2, 10, lambda: now[0])
async def get(ip, path="/"):
    sent = []
    async def send(m):
        sent.append(m)
    await rl({"type": "http", "path": path, "client": (ip, 5)}, None, send)
    return sent[0]["status"], dict(sent[0]["headers"]), sent[1]["body"]
assert (await get("a"))[0] == 200
now[0] += 3.5
assert (await get("a"))[0] == 200
n = len(calls)
assert await get("a") == (429, {b"retry-after": b"7"}, b"slow down")
assert len(calls) == n, "the app must not be called"
assert (await get("b"))[0] == 200, "each address has its own counter"
for _ in range(5):
    assert (await get("a", "/health"))[0] == 200
    await rl({"type": "lifespan"}, None, None)
now[0] = 110.0
assert (await get("a"))[0] == 200, "a new window"
assert (await get("a"))[0] == 200
assert (await get("a"))[1] == {b"retry-after": b"10"}`, `import math

class RateLimit:
    def __init__(self, app, limit, window, clock):
        self.app, self.limit, self.window, self.clock = app, limit, window, clock
        self.seen = {}                      # address -> (start of the window, count)

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["path"] == "/health":
            return await self.app(scope, receive, send)
        ip, now = scope["client"][0], self.clock()
        start, count = self.seen.get(ip, (now, 0))
        if now - start >= self.window:
            start, count = now, 0
        if count >= self.limit:
            wait = str(math.ceil(start + self.window - now)).encode()
            await send({"type": "http.response.start", "status": 429, "headers": [(b"retry-after", wait)]})
            await send({"type": "http.response.body", "body": b"slow down"})
            return
        self.seen[ip] = (start, count + 1)
        await self.app(scope, receive, send)`],
],
/* == end middleware-design == */
/* == reverse-proxy-python == */
'reverse-proxy-python': [
  ["m", "What is a reverse proxy?", ["A program that hides the client from the internet","A server in front of your application that accepts requests and passes them on","A cache in the browser","A second Python process"], 1, "nginx, Caddy, Traefik or a cloud load balancer. The client speaks only with it."],
  ["m", "What does `REMOTE_ADDR` show behind an nginx on the same machine?", ["The address of the customer","Always an empty str","127.0.0.1","The address of the database"], 2, "For Python the proxy is the client, since it has opened the connection."],
  ["m", "Which header carries the original scheme?", ["`X-Forwarded-Proto`","`X-Forwarded-For`","`Upgrade`","`Via`"], 0, "Without it the application believes it was called with http and builds wrong links."],
  ["m", "Why is the first entry of `X-Forwarded-For` not trustworthy?", ["It is encrypted","It is always the proxy","It is always IPv6","The client can send this header itself, and proxies only append"], 3, "What your own proxy has written stands at the right end."],
  ["m", "You have two proxies of your own, one behind the other. Which entry is the client?", ["The first from the left","The second from the right","The last one","The longest one"], 1, "The outer proxy wrote the client’s address, the inner one that of the outer proxy."],
  ["m", "When may the server believe forwarded headers at all?", ["Always","Only with HTTPS","Only if the request comes directly from a proxy you trust","Only for GET"], 2, "Whoever reaches the port directly could write anything into them."],
  ["m", "In a container the headers are ignored although the proxy sets them. Why?", ["The proxy’s address is not in `forwarded_allow_ips`, whose default is only the local machine","Containers delete headers","Gunicorn does not know these headers","The scheme is not allowed in containers"], 0, "Enter the network of the proxy, for example `10.0.0.0/8`."],
  ["m", "What does `ProxyFix(app, x_for=1)` mean?", ["One client is allowed","The first entry is taken","The header is deleted","Exactly one proxy appends to the header, so take the last entry"], 3, "If the number is too large, you believe an entry written by the client."],
  ["m", "A password reset link is built from the header `Host`. What is the risk?", ["The link is too long","An attacker sends a foreign host, and the victim’s mail contains a link to it","The mail lands in spam","None, the browser sets the host"], 1, "Check the host against a list or take the address from the settings."],
  ["m", "The login redirects in a circle between http and https. What is the most likely reason?", ["The cookie is too large","The certificate has expired","The application does not learn that the client uses https","The proxy is too slow"], 2, "It redirects to https again and again, since it always sees http from the proxy."],
  ["m", "FastAPI’s documentation stays empty below `/shop` behind a proxy. What is missing?", ["`root_path=\"/shop\"`","A second worker","An API key","`proxy_buffering off`"], 0, "The page looks for `/openapi.json` without the prefix that the proxy has cut off."],
  ["m", "Which header suits `app.3f9a1c.css`?", ["`Cache-Control: no-store`","`Cache-Control: no-cache`","`Expires: 0`","`Cache-Control: public, max-age=31536000, immutable`"], 3, "The name contains a hash of the content. A new content has a new name."],
  ["m", "What does `Cache-Control: no-cache` mean?", ["Do not store","Store, but ask the server before each use","Store for a day","Only for proxies"], 1, "With an `ETag` the answer to the question is often a small 304. “Do not store” is `no-store`."],
  ["m", "How does nginx send a protected file after a check by the application?", ["The application reads the file and sends it","nginx checks the login itself","The application answers with `X-Accel-Redirect`, and nginx sends the file from an `internal` location","With a longer timeout"], 2, "The worker is free at once, and the location cannot be reached from outside."],
  ["m", "Why does a buffering proxy help sync workers?", ["The worker delivers its answer quickly, and the proxy feeds the slow client","It makes Python faster","It compresses the database","It removes the need for timeouts"], 0, "Without it a phone with a bad connection would occupy a worker for many seconds."],
  ["m", "For which answer must buffering be off?", ["For large pictures","For redirects","For JSON","For server-sent events and other streams"], 3, "`X-Accel-Buffering: no` from the application switches it off for one answer."],
  ["m", "What does a 502 from nginx tell you?", ["The client sent too much","The server behind it did not answer properly: not running, killed or connection broken","The page does not exist","The client is not logged in"], 1, "A 504 would be: it runs, but did not answer in time."],
  ["m", "What does 499 in the nginx log mean?", ["Too many requests","A wrong certificate","The client closed the connection before the answer came","The upload was too large"], 2, "Many of them are a sign of slow answers: people do not wait."],
  ["m", "Which check prevents path traversal?", ["`(base / name).resolve().is_relative_to(base)`","`name.replace(\"../\", \"\")`","`os.path.exists(name)`","`name.startswith(\"/\")`"], 0, "Replacing can be tricked, for example with `....//`. Check the finished path."],
  ["m", "When can you do without nginx?", ["Never","If you have more than ten workers","If the application uses Flask","If a load balancer ends TLS, a CDN serves files and the server copes with slow clients"], 3, "The tasks must be done, but not necessarily by nginx."],
  ["o", `xff = "10.0.0.1, 203.0.113.9"
print(xff.split(",")[0], xff.split(",")[-1].strip())`, ["10.0.0.1 203.0.113.9","203.0.113.9 10.0.0.1","10.0.0.1 10.0.0.1","203.0.113.9 203.0.113.9"], 0, "The left value can be forged by the client, the right one comes from the nearest proxy."],
  ["o", `from ipaddress import ip_address, ip_network
net = ip_network("10.0.0.0/8")
print([ip_address(a) in net for a in ("10.9.8.7", "11.0.0.1", "127.0.0.1")])`, ["[True, True, False]","[True, False, False]","[False, False, True]","[True, False, True]"], 1, "/8 fixes the first number, here 10. Everything else may vary."],
  ["o", `chain = ["1.1.1.1", "9.9.9.9", "10.0.0.2"]
own = {"10.0.0.2", "10.0.0.3"}
client = next(a for a in reversed(chain) if a not in own)
print(client)`, ["1.1.1.1","10.0.0.2","9.9.9.9","StopIteration"], 2, "From the right: skip your own proxies, the first foreign address is the client."],
  ["o", `from pathlib import PurePosixPath
base = PurePosixPath("/srv/files")
print(base / "a.txt", base / "/etc/passwd")`, ["/srv/files/a.txt /srv/files/etc/passwd","/srv/files/a.txt ValueError","a.txt /etc/passwd","/srv/files/a.txt /etc/passwd"], 3, "An absolute name replaces the base completely. So it is not enough to join."],
  ["o", `import posixpath
print(posixpath.normpath("/srv/files/../../etc/passwd"))`, ["/srv/files/etc/passwd","/etc/passwd","/srv/etc/passwd","../../etc/passwd"], 1, "Each `..` removes one folder. The result lies outside, so check it after resolving."],
  ["o", `name = "....//secret"
print(name.replace("../", ""))`, ["../secret","secret","....//secret","/secret"], 0, "Removing the inner `../` builds a new one. That is why one does not repair but checks and refuses."],
  ["o", `def fix(headers, scheme):
    return headers.get("X-Forwarded-Proto", scheme)
print(fix({}, "http"), fix({"X-Forwarded-Proto": "https"}, "http"))`, ["https https","http http","http https","None https"], 2, "Without the header the application believes the scheme of the inner connection."],
  ["o", `import hashlib
def name(content):
    return f"app.{hashlib.sha256(content).hexdigest()[:6]}.css"
a, b, c = name(b"red"), name(b"blue"), name(b"red")
print(a == c, a == b)`, ["False False","True True","False True","True False"], 3, "Same content, same name; other content, other name. So the file may be cached for a year."],
  ["o", `def static(headers):
    etag = '"abc"'
    if headers.get("If-None-Match") == etag:
        return 304, b""
    return 200, b"body"
print(static({}), static({"If-None-Match": '"abc"'}))`, ["(200, b'body') (304, b'')","(200, b'body') (200, b'body')","(304, b'') (304, b'')","(404, b'') (304, b'')"], 0, "The second time the browser asks with the ETag and gets only a confirmation."],
  ["o", `from urllib.parse import urljoin
print(urljoin("https://x.example/shop/cart", "/login"), urljoin("https://x.example/shop/cart", "login"))`, ["https://x.example/shop/login https://x.example/login","https://x.example/login https://x.example/shop/login","https://x.example/login https://x.example/login","https://x.example/shop/cart/login https://x.example/shop/login"], 1, "A link with a leading slash loses the prefix. Hence `root_path` and `url_for`."],
  ["o", `def upload(size, proxy_limit, app_limit):
    if size > proxy_limit:
        return "413 from the proxy"
    if size > app_limit:
        return "413 from the app"
    return "200"
print(upload(4, 1, 5), "|", upload(8, 20, 5))`, ["200 | 413 from the app","413 from the app | 413 from the proxy","413 from the proxy | 413 from the app","413 from the proxy | 200"], 2, "In the first case your application never hears of it, so its log is empty."],
  ["o", `buffer, seen = [], []
for i, piece in enumerate(["a", "b", "c", "d"], 1):
    buffer.append(piece)
    if len(buffer) == 3:
        seen.append((i, "".join(buffer)))
        buffer.clear()
print(seen, buffer)`, ["[(1, 'a'), (2, 'b'), (3, 'c'), (4, 'd')] []","[(4, 'abcd')] []","[(3, 'abc'), (4, 'd')] []","[(3, 'abc')] ['d']"], 3, "A buffer passes data on only when it is full. The last piece waits for the end of the stream."],
  ["t", "Why do you put a reverse proxy in front of a Python server?", "It takes work off the few expensive workers: it ends TLS, holds thousands of slow connections cheaply, buffers requests and answers, delivers static files from the disk, limits sizes and times, and distributes to several servers. Python then sees only complete, checked requests from one place. It also gives one point for redirects, certificates and a maintenance page. The costs: one more configuration, and the loss of address, scheme and host, which must be passed on in headers and be trusted correctly."],
  ["t", "How do you determine the address of the client safely?", "First I check who has opened the connection. Only if it is one of my proxies do I look at `X-Forwarded-For`. Then I go from right to left, because each proxy appends on the right, and skip the addresses of my own networks; the first other one is the client. The left part may have been sent by the client itself. In practice I let the server or `ProxyFix` do this with the right number of proxies, and I make sure that the port of the application cannot be reached from outside."],
  ["t", "A colleague sets `forwarded_allow_ips = \"*\"`. What do you say?", "This means: believe the headers of everybody. It is harmless only if nobody except the proxy can reach the port, for example because of the network rules of the cluster. If the port is open somewhere, each client can choose its address and scheme, go around rate limits, get into areas reserved for internal addresses and falsify logs. Better is the network of the proxy in CIDR form. If `*` is unavoidable, I write the reason next to it and test from outside that the port is closed."],
  ["t", "Which attacks use the `Host` header, and how do you prevent them?", "The client chooses this header freely. If the application builds absolute links from it, an attacker can request a password reset for somebody and put a foreign host into the mail, so the token goes to the attacker. Caches can be poisoned too, if a page with the foreign host is stored for all. I allow only known names, in the proxy with a default server that rejects, and in the application with a list, and I take the address for mails from the configuration and not from the request."],
  ["t", "Explain buffering at the proxy and when it hurts.", "The proxy takes the answer of the worker as fast as the local network allows, keeps it in memory or on disk, and gives it to the client at its speed. So the worker is free early. Uploads are collected first in the same way. It hurts with streams: server-sent events, progress displays or answers of a language model stay in the buffer until it is full or the stream ends. For these I send `X-Accel-Buffering: no` or switch it off for the path, and I also check compression and other proxies on the way."],
  ["t", "How do you deliver static files in production?", "Not through Python. The build gives each file a name with a hash of its content, for example `app.3f9a1c.css`, and the HTML refers to it. nginx or a CDN delivers it with `Cache-Control: public, max-age=31536000, immutable`, so the browser does not ask again for a year. The HTML itself gets `no-cache` and an ETag, so that a new version is visible at once. Old files stay for some time, because open pages still refer to them. For a small site WhiteNoise within the application is enough."],
  ["t", "How do you protect private downloads such as invoices?", "They do not lie in a public folder. The request goes to the application, which checks the login and whether this invoice belongs to this person. Then it does not send the bytes itself but answers with `X-Accel-Redirect` to a location that is marked `internal`, or redirects to a signed address of the object storage that expires after a few minutes. So no worker is occupied for long. I send `Content-Disposition: attachment` and `private, no-store` for the caches, and the name of the file comes from my database, not from the request."],
  ["t", "Users report 502 errors now and then. How do you look for the cause?", "502 is written by the proxy: the server behind it did not answer properly. I compare the time with the log of Gunicorn. If there is a WORKER TIMEOUT or exit code 137, a worker was killed, because of a long request or of memory. If it happens during deployments, the shutdown is not orderly. If there is no entry at all and it hits about one in a thousand, I suspect keep-alive: the server closes an idle connection while the proxy uses it. Then the keep-alive of the server must be longer than that of the proxy."],
  ["t", "Which limits belong in the proxy, which in the application?", "The proxy protects against volume: size of the body and headers, number of connections and requests per address, time for connecting and reading. It works before a worker is occupied, but knows nothing about users. The application knows the meaning: 5 MB for a profile picture, ten orders per minute and user, allowed file types. It also has a general limit in case somebody gets past the proxy. The proxy’s limit for a path should be a little larger than that of the application, so that the user gets the clear message of the application."],
  ["t", "What do you check when an application moves behind a new proxy?", "Five requests: is the address of the client right in the log, and does a forged `X-Forwarded-For` change it? Does a redirect after the login lead to https and the right host? Does an upload of the largest allowed size work? Does a stream arrive piece by piece? Are there errors if I restart the server under load? In addition I check that the port of the application is not reachable from outside, that cookies have `Secure`, and that the timeouts get shorter from outside to inside."],
  ["c", "The real client", "Write `client(peer, xff, trusted)`: `peer` is the address of the connection, `xff` the header or None, `trusted` a list of networks as str. If `peer` is not trusted, it is the client itself. Otherwise go through `xff` from the right and return the first address that is not trusted. If an entry is not a valid address, stop and return the last valid one (at first `peer`). If all are trusted, return the leftmost.", `def client(peer, xff, trusted):
    return xff.split(",")[0].strip() if xff else peer`, `nets = ["10.0.0.0/8", "::1/128"]
assert client("203.0.113.9", "1.1.1.1", nets) == "203.0.113.9", "do not believe a foreign sender"
assert client("10.0.0.5", "203.0.113.9", nets) == "203.0.113.9"
assert client("10.0.0.5", "1.1.1.1, 203.0.113.9, 10.2.2.2", nets) == "203.0.113.9"
assert client("::1", "2001:db8::7", nets) == "2001:db8::7"
assert client("10.0.0.5", None, nets) == "10.0.0.5"
assert client("10.0.0.5", "", nets) == "10.0.0.5"
assert client("10.0.0.5", "10.0.0.7, 10.0.0.6", nets) == "10.0.0.7", "an internal caller"
assert client("10.0.0.5", "1.1.1.1, <script>, 10.0.0.6", nets) == "10.0.0.6"`, `from ipaddress import ip_address, ip_network

def client(peer, xff, trusted):
    nets = [ip_network(n) for n in trusted]
    own = lambda a: any(ip_address(a) in n for n in nets)
    result = peer
    if not own(peer):
        return peer
    for entry in reversed((xff or "").split(",")):
        try:
            ip_address(entry.strip())
        except ValueError:
            return result
        result = entry.strip()
        if not own(result):
            return result
    return result`],
  ["c", "Safe static files", "Write `serve(base, name, if_none_match=None)`: `(status, headers, body)`. Only files below `base` (after resolving) are delivered, otherwise `(404, {}, b\"\")`, also for folders and names with a NUL character. The headers are `ETag` (first 16 characters of the SHA-256 in quotes) and `Cache-Control`: `public, max-age=31536000, immutable` if the name has a hash of at least 6 hex characters between two dots (`app.3f9a1c.css`), otherwise `no-cache`. With a matching ETag: 304 and an empty body.", `from pathlib import Path

def serve(base, name, if_none_match=None):
    path = Path(base) / name
    return 200, {"Cache-Control": "no-cache"}, path.read_bytes()`, `import hashlib, tempfile
from pathlib import Path
with tempfile.TemporaryDirectory() as tmp:
    base = Path(tmp, "public"); (base / "css").mkdir(parents=True)
    Path(tmp, "public-secret").write_bytes(b"s"); (base / "a.txt").write_bytes(b"hi")
    (base / "css" / "app.3f9a1c.css").write_bytes(b"x"); (base / "v1.min.js").write_bytes(b"y")
    s, h, b = serve(base, "a.txt")
    tag = '"' + hashlib.sha256(b"hi").hexdigest()[:16] + '"'
    assert (s, h, b) == (200, {"ETag": tag, "Cache-Control": "no-cache"}, b"hi")
    assert serve(base, "a.txt", tag) == (304, h, b"")
    assert serve(base, "a.txt", '"old"')[0] == 200
    assert serve(base, "css/app.3f9a1c.css")[1]["Cache-Control"].endswith("immutable")
    assert serve(base, "v1.min.js")[1]["Cache-Control"] == "no-cache", "min is not a hash"
    for bad in ("../public-secret", str(Path(tmp, "public-secret")), "css", "nothing", "a.txt\\0.png", "css/../../public-secret"):
        assert serve(base, bad) == (404, {}, b""), bad`, `import hashlib
import re
from pathlib import Path

def serve(base, name, if_none_match=None):
    base = Path(base).resolve()
    try:
        path = (base / name).resolve()
        ok = path.is_relative_to(base) and path.is_file()
    except ValueError:
        ok = False
    if not ok:
        return 404, {}, b""
    data = path.read_bytes()
    etag = '"' + hashlib.sha256(data).hexdigest()[:16] + '"'
    hashed = re.search(r"\\.[0-9a-f]{6,}\\.", path.name)
    head = {"ETag": etag, "Cache-Control": "public, max-age=31536000, immutable" if hashed else "no-cache"}
    if if_none_match == etag:
        return 304, head, b""
    return 200, head, data`],
  ["c", "A buffering proxy", "Write the async function `forward(app, scope, body, client_send, limit)`. It calls the ASGI `app` with the complete `body` in one message. Without the response header `x-accel-buffering: no`, all pieces are collected and sent on only when the app has ended: the start, then one body. With this header each message is passed on at once, and the header itself is removed. If `body` is longer than `limit`, answer 413 (start with empty headers, empty body) without calling the app. If the app raises an exception before anything was sent, answer 502 in the same form.", `async def forward(app, scope, body, client_send, limit):
    async def receive():
        return {"type": "http.request", "body": body}
    await app(scope, receive, client_send)`, `def make(headers, fail=False):
    async def app(scope, receive, send):
        log.append("app got " + (await receive())["body"].decode())
        await send({"type": "http.response.start", "status": 200, "headers": headers})
        for p in (b"a", b"b"):
            await send({"type": "http.response.body", "body": p, "more_body": True})
            log.append("made " + p.decode())
        if fail:
            raise ValueError
        await send({"type": "http.response.body", "body": b""})
    return app
async def run(app, body=b"q", limit=5):
    log.clear(); sent.clear()
    async def client_send(m):
        sent.append(m); log.append("client")
    await forward(app, {"type": "http"}, body, client_send, limit)
log, sent = [], []
await run(make([(b"a", b"1")]))
assert log == ["app got q", "made a", "made b", "client", "client"], "collect first"
assert sent[0]["status"] == 200 and sent[0]["headers"] == [(b"a", b"1")]
assert sent[1]["body"] == b"ab" and not sent[1].get("more_body")
await run(make([(b"X-Accel-Buffering", b"no"), (b"a", b"1")]))
assert log == ["app got q", "client", "client", "made a", "client", "made b", "client"], "a stream passes at once"
assert sent[0]["headers"] == [(b"a", b"1")]
def short(): return [(m["type"][-5:], m.get("status"), m.get("body")) for m in sent]
await run(make([]), b"123456")
assert short() == [("start", 413, None), (".body", None, b"")] and log == ["client", "client"]
await run(make([], fail=True))
assert short() == [("start", 502, None), (".body", None, b"")]`, `async def forward(app, scope, body, client_send, limit):
    async def answer(status):
        await client_send({"type": "http.response.start", "status": status, "headers": []})
        await client_send({"type": "http.response.body", "body": b""})

    if len(body) > limit:
        return await answer(413)
    start, parts, live = None, [], False

    async def receive():
        return {"type": "http.request", "body": body}

    async def send(message):
        nonlocal start, live
        if message["type"] == "http.response.start":
            rest = [(k, v) for k, v in message["headers"] if k.lower() != b"x-accel-buffering"]
            live = any(k.lower() == b"x-accel-buffering" and v == b"no" for k, v in message["headers"])
            start = {**message, "headers": rest}
            if live:
                await client_send(start)
        elif live:
            await client_send(message)
        else:
            parts.append(message.get("body", b""))

    try:
        await app(scope, receive, send)
    except Exception:
        if live:
            raise
        return await answer(502)
    if not live:
        await client_send(start)
        await client_send({"type": "http.response.body", "body": b"".join(parts)})`],
],
/* == end reverse-proxy-python == */
/* == wsgi-deep == */
'wsgi-deep': [
  ["m", "What is WSGI?", ["A web server written in Python","A library that Flask and Django import","An agreement on how a server calls a Python application","A protocol between the browser and the server"], 2, "PEP 3333 describes one function call. Servers and frameworks implement the two sides."],
  ["m", "Which signature does a WSGI application have?", ["`app(environ, start_response)`","`app(request)`","`app(scope, receive, send)`","`app(status, headers, body)`"], 0, "Two positional parameters. `scope, receive, send` belongs to ASGI."],
  ["m", "What must the application return?", ["A str with the page","A tuple of status and body","A dict","An iterable of bytes objects"], 3, "Usually a list with one element, or a generator for large answers."],
  ["m", "Under which key does the header `X-Request-Id` appear?", ["`X-Request-Id`","`HTTP_X_REQUEST_ID`","`X_REQUEST_ID`","`http.x-request-id`"], 1, "Capital letters, `_` for `-`, `HTTP_` in front, as in CGI."],
  ["m", "Which two headers have no `HTTP_` prefix in `environ`?", ["`Host` and `Cookie`","`Accept` and `User-Agent`","`Content-Type` and `Content-Length`","`Authorization` and `Date`"], 2, "They are called `CONTENT_TYPE` and `CONTENT_LENGTH`, again a heritage of CGI."],
  ["m", "When does the server send status line and headers?", ["Together with the first non-empty piece of the body","At the moment `start_response` is called","After `close()`","Before it calls the application"], 0, "So an error before the first piece can still change the status."],
  ["m", "What is `exc_info` in `start_response` for?", ["It writes the traceback into the page","It is needed for each status from 400","It stops the worker","It allows a second call that replaces the headers, as long as nothing has been sent"], 3, "If the headers have left already, the server raises the exception again."],
  ["m", "`PATH_INFO` contains “/cafÃ©”. What has happened?", ["The browser sent wrong bytes","The UTF-8 bytes were decoded with Latin-1, as PEP 3333 demands","The file system uses another encoding","The proxy has damaged the path"], 1, "`.encode(\"latin-1\").decode(\"utf-8\")` gives back “/café”."],
  ["m", "Why is `environ[\"wsgi.input\"].read()` without a number dangerous?", ["It returns str","It reads only one line","It can wait for more data that never comes","It is forbidden by Python"], 2, "The browser keeps the connection open. Read at most `CONTENT_LENGTH` bytes."],
  ["m", "A middleware reads the whole body for a log. What must it do then?", ["Put a new stream with the same bytes into `environ[\"wsgi.input\"]`","Nothing, each `read()` starts at the beginning","Call `start_response` again","Set `CONTENT_LENGTH` to 0"], 0, "The stream can be read only once. `io.BytesIO(data)` replaces it."],
  ["m", "Why is `return b\"hello\"` wrong?", ["bytes cannot be iterated","The header is missing","It must be `\"hello\"`","Iterating over bytes gives ints, not pieces of bytes"], 3, "Write `[b\"hello\"]`. A list with one element is the usual form."],
  ["m", "What does the server do with a `close()` method of the returned iterable?", ["It ignores it","It calls it at the end of the request, also after an error","It calls it before the first piece","It calls it only for files"], 1, "Generators have `close()`, so their `finally` runs too."],
  ["m", "A view opens a file with `with` and returns a generator that reads from it. What happens?", ["The file is read completely before the return","The generator keeps the file open","The file is already closed when the server takes the first piece","The server opens it again"], 2, "The `with` ends at the `return`. Open the file inside the generator."],
  ["m", "How often is `app = Flask(__name__)` executed under Gunicorn with 4 workers and without preload?", ["Once in each worker process","Once per request","Once per thread","Once on the whole machine"], 0, "Each worker imports the module. After that the same object serves all requests of the process."],
  ["m", "What does a test client of a WSGI framework do?", ["It starts a server on a random port","It sends requests through the browser","It replaces the views by mocks","It builds an `environ` and calls the application directly"], 3, "So such tests are fast and do not see the server or the proxy."],
  ["m", "What does `wsgiref.validate.validator(app)` do?", ["It checks the HTML","It wraps the app and raises an AssertionError if a side breaks the contract","It measures the time","It checks tokens"], 1, "Useful for your own middleware, for example if a header value is not a str."],
  ["m", "Why does nginx drop headers with an underscore by default?", ["They are too long","HTTP forbids them","`X-User` and `X_User` would end up under the same key in `environ`","Python cannot read them"], 2, "An attacker could slip in a header that the proxy sets or removes."],
  ["m", "What does Flask’s `Response` object have in common with an application?", ["It can be called with `environ` and `start_response` itself","It reads `wsgi.input`","It has routes","It is created once per process"], 0, "Werkzeug’s responses are small WSGI applications. This makes composition easy."],
  ["m", "Eight sync workers, each view waits 2 s for another service. What happens to the ninth request?", ["It is refused with 503 by WSGI","It is handled by an eighth of a worker","Python starts a new worker","It waits until a worker is free"], 3, "One request occupies one worker for its whole duration."],
  ["m", "Why does a WebSocket not fit into WSGI?", ["WSGI knows only GET","One call takes one request and gives one response; there is no channel for further messages","Python is too slow for it","`environ` cannot hold the header `Upgrade`"], 1, "ASGI has `receive` and `send` for this."],
  ["o", `def app(environ, start_response):
    start_response("200 OK", [])
    return [b"a", b"b"]
seen = []
body = b"".join(app({}, lambda s, h: seen.append(s)))
print(body, seen)`, ["b'ab' ['200 OK']","[b'a', b'b'] ['200 OK']","b'ab' []","ab 200 OK"], 0, "The caller plays the server: it collects the status and joins the pieces."],
  ["o", `from wsgiref.util import setup_testing_defaults
env = {"PATH_INFO": "/x"}
setup_testing_defaults(env)
print(env["REQUEST_METHOD"], env["PATH_INFO"], env["wsgi.url_scheme"])`, ["GET / http","None /x None","GET /x http","POST /x https"], 2, "It fills in only what is missing and keeps your values."],
  ["o", `path = "/é".encode().decode("latin-1")
print(len(path), path.encode("latin-1").decode("utf-8") == "/é")`, ["2 True","3 True","3 False","UnicodeDecodeError"], 1, "é has two bytes in UTF-8, so Latin-1 makes two characters of it. The way back is exact."],
  ["o", `def app(environ, start_response):
    print("called", end=" ")
    start_response("200 OK", [])
    yield b"x"
result = app({}, lambda s, h: print(s, end=" "))
print("got it", end=" ")
print(list(result))`, ["called 200 OK got it [b'x']","got it [b'x']","called got it 200 OK [b'x']","got it called 200 OK [b'x']"], 3, "The app is a generator function: its body runs only when the server takes the first piece."],
  ["o", `for piece in b"hi":
    print(piece, end=" ")`, ["104 105","b'h' b'i'","h i","b'hi'"], 0, "That is why a WSGI app must not return a bare bytes object."],
  ["o", `def pieces():
    try:
        yield b"1"
        yield b"2"
    finally:
        print("closed", end=" ")
g = pieces()
print(next(g), end=" ")
g.close()
print(list(g))`, ["b'1' [b'2'] closed","b'1' closed [b'2']","b'1' closed []","closed b'1' []"], 2, "`close()` triggers the `finally` and ends the generator. The server does it when the client is gone."],
  ["o", `def key(header):
    k = header.upper().replace("-", "_")
    return k if k in ("CONTENT_TYPE", "CONTENT_LENGTH") else "HTTP_" + k
print(key("Accept"), key("Content-Type"), key("X-User") == key("X_User"))`, ["HTTP_ACCEPT HTTP_CONTENT_TYPE False","ACCEPT CONTENT_TYPE True","HTTP_ACCEPT CONTENT_TYPE False","HTTP_ACCEPT CONTENT_TYPE True"], 3, "The last value shows the risk: two different headers have the same key."],
  ["o", `import io
env = {"CONTENT_LENGTH": "", "wsgi.input": io.BytesIO(b"abc")}
n = int(env.get("CONTENT_LENGTH") or 0)
print(n, env["wsgi.input"].read(n))`, ["3 b'abc'","0 b''","ValueError: invalid literal for int() with base 10: ''","0 b'abc'"], 1, "`or 0` catches the empty str as well as a missing key."],
  ["o", `import io
stream = io.BytesIO(b"name=ann")
first = stream.read()
print(first, stream.read())`, ["b'name=ann' b'name=ann'","b'name=ann' None","b'name=ann' b''","EOFError"], 2, "The position is at the end. A middleware that reads has to replace the stream."],
  ["o", `from urllib.parse import parse_qs
print(parse_qs("a=1&a=2&b="))`, ["{'a': ['1', '2']}","{'a': ['1', '2'], 'b': ['']}","{'a': '2', 'b': ''}","{'a': [1, 2]}"], 0, "Values are lists of str. Empty ones are left out unless you pass `keep_blank_values=True`."],
  ["o", `class App:
    def __init__(self):
        self.count = 0
    def __call__(self, environ, start_response):
        self.count += 1
        return [str(self.count).encode()]
app = App()
print(app({}, None), app({}, None))`, ["[b'1'] [b'1']","[b'0'] [b'1']","TypeError: 'App' object is not callable","[b'1'] [b'2']"], 3, "One object for all requests of the process, so its state stays. With threads that needs care."],
  ["o", `from wsgiref.validate import validator
from wsgiref.util import setup_testing_defaults
def app(environ, start_response):
    start_response("200 OK", [("Content-Type", "text/plain"), ("X-Page", 1)])
    return [b"x"]
env = {"QUERY_STRING": ""}
setup_testing_defaults(env)
try:
    validator(app)(env, lambda s, h, e=None: None)
    print("fine")
except AssertionError:
    print("broken contract")`, ["fine","broken contract","200","TypeError"], 1, "Header values must be str. A real server might only stumble over the int in production."],
  ["t", "Explain WSGI to a colleague who knows only Flask.", "WSGI is the contract between a web server and a Python application. For each request the server builds a dict, `environ`, with method, path, headers and a stream for the body, and calls `app(environ, start_response)`. The application calls `start_response` with a status and headers and returns an iterable of bytes. Flask’s `app` object is such a callable; it turns the dict into `request` and your return value into the bytes. Therefore Flask runs under any WSGI server and can be tested without one."],
  ["t", "What happens from `GET /books/7` on the socket until your view runs?", "The worker accepts the connection, reads the request line and headers, and fills `environ`: `REQUEST_METHOD`, `PATH_INFO`, `HTTP_…` keys, `wsgi.input`. Then it calls the application object it imported at the start. Middleware wraps this object, so it runs from outside to inside. The framework builds a request object, the router compares path and method with its table, converts `7` and calls the view. The way back is the reverse, up to the first bytes on the socket."],
  ["t", "Why are status and headers passed through `start_response` and not returned?", "The form comes from the time of CGI: `start_response` returns a `write` function, so that old programs that write directly could be adapted. It also allows a second call with `exc_info`: if an error happens after the first call but before a byte has been sent, the application replaces the headers with a 500. Today a tuple would be simpler, and frameworks hide the function anyway. For a decision about the status it is important that it is fixed with the first piece of the body."],
  ["t", "How do you stream a large CSV export, and what can go wrong?", "I return a generator that takes rows from the database in blocks, formats them and yields bytes. The memory stays small and the client gets the first bytes at once. What can go wrong: a `with` for the session around the `return` closes it before the generator runs, so the resource belongs inside with `try/finally`. An error in the middle can no longer become a 500, the client only sees a broken file. And a middleware or a proxy that collects the whole body destroys the effect."],
  ["t", "What is special about text in `environ`?", "HTTP has bytes, `environ` has str. PEP 3333 prescribes Latin-1 for the conversion, because each byte is valid there and nothing gets lost. A path in UTF-8 therefore looks wrong at first, “Ã©” instead of “é”. I get the bytes back with `.encode(\"latin-1\")` and decode them as UTF-8. Frameworks do this for me, but in my own middleware or in logs I have to do it myself. Header values that I send must also fit into Latin-1."],
  ["t", "How do you read a request body safely in plain WSGI?", "I take `CONTENT_LENGTH`, which may be missing or empty, as an int with a default of 0; a broken number is a 400. Then I compare it with my limit and answer 413 before reading anything. Then I read exactly this many bytes from `wsgi.input`, never without a number, because the call could wait forever. Decoding and `json.loads` stand in a try, errors there mean 400. If another part needs the body as well, I put an `io.BytesIO` back into `environ`."],
  ["t", "Which tasks does a framework have beyond WSGI?", "It turns the dict into a request object with decoded path, query, form and cookies, and turns return values into a response that calls `start_response`. It keeps a table of routes and converts parts of the path. It has a central place for errors, so that an exception becomes a 404 or 500 and a log entry. It offers hooks or middleware before and after the view. Sessions, templates and forms are comfort on top. The contract below stays the same single call."],
  ["t", "Which limits does WSGI have, and when are they a problem?", "A call is one request and occupies a thread or process until the last byte. With slow external services or slow clients all workers are soon waiting, and requests queue up. Long connections such as WebSockets, long polling or server-sent events for thousands of users do not fit. There is also no event for a client that has gone. For classic pages and database work with a proxy in front it is not a problem, and the code is simpler than asynchronous code."],
  ["t", "Why can two headers collide in `environ`, and what follows for security?", "For the key, letters become capitals and `-` becomes `_`. So `X-User` and `X_User` give the same `HTTP_X_USER`. If a proxy sets `X-User` after the login and removes only this spelling from the request of the client, an attacker sends `X_User: admin` and perhaps wins. nginx therefore drops headers with underscores by default. In general an application should trust such headers only if they can come from its own proxy and nobody else reaches the port."],
  ["t", "How do you test a WSGI application, and what do these tests not find?", "I call it as a function: `setup_testing_defaults` fills an `environ`, a small `start_response` keeps the status and headers, and the joined pieces are the body. Test clients of the frameworks do the same. It is fast and needs no port. It does not find what lies outside the call: wrong timeouts, too few workers, a proxy that collects streams or sets headers, encodings of the real server. For that I need some tests against the real setup."],
  ["c", "A JSON echo in plain WSGI", "Write the WSGI application `app`. `POST /echo` reads a JSON object from the body (only `CONTENT_LENGTH` bytes) and answers it with status `200 OK`. Broken JSON gives `400 Bad Request`, more than 100 bytes `413 Content Too Large` without reading, another path `404 Not Found`, another method `405 Method Not Allowed`. Every answer is JSON with a correct `Content-Length`.", `import json

def app(environ, start_response):
    data = json.loads(environ["wsgi.input"].read())
    start_response("200 OK", [("Content-Type", "application/json")])
    return [json.dumps(data).encode()]`, `import io, json
def call(body=b"", path="/echo", method="POST", length=None):
    class Stream(io.BytesIO):
        asked = 0
        def read(self, n=-1):
            assert n >= 0, "never read without a limit"
            Stream.asked += n
            return super().read(n)
    env = {"REQUEST_METHOD": method, "PATH_INFO": path, "wsgi.input": Stream(body + b"NEXT REQUEST"),
           "CONTENT_LENGTH": str(len(body) if length is None else length)}
    got = []
    out = b"".join(app(env, lambda s, h, e=None: got.extend((s, dict(h)))))
    assert got[1]["Content-Length"] == str(len(out)), "Content-Length must be right"
    assert got[1]["Content-Type"] == "application/json"
    return got[0], json.loads(out), Stream.asked
assert call(b'{"a": 1}') == ("200 OK", {"a": 1}, 8)
assert call(b"{oops")[0] == "400 Bad Request"
big = call(b"x" * 101)
assert big[0] == "413 Content Too Large" and big[2] == 0, "check before reading"
assert call(path="/")[0] == "404 Not Found"
assert call(method="GET")[0] == "405 Method Not Allowed"
assert call(length="")[0] == "400 Bad Request", "an empty length means an empty body"`, `import json

def app(environ, start_response):
    def answer(status, data):
        body = json.dumps(data).encode()
        start_response(status, [("Content-Type", "application/json"), ("Content-Length", str(len(body)))])
        return [body]
    if environ["PATH_INFO"] != "/echo":
        return answer("404 Not Found", {"error": "not found"})
    if environ["REQUEST_METHOD"] != "POST":
        return answer("405 Method Not Allowed", {"error": "use POST"})
    n = int(environ.get("CONTENT_LENGTH") or 0)
    if n > 100:
        return answer("413 Content Too Large", {"error": "too large"})
    try:
        data = json.loads(environ["wsgi.input"].read(n))
    except ValueError:
        return answer("400 Bad Request", {"error": "no valid JSON"})
    return answer("200 OK", data)`],
  ["c", "The server side", "Write `serve(app, environ)`: call the application like a server and return the raw answer as bytes: `HTTP/1.1 200 OK`, the headers, an empty line, the body; lines end with `\\r\\n`. The headers are written with the first non-empty piece (or at the end). A second `start_response` with `exc_info` replaces the headers. `close()` of the iterable is always called, also after an error.", `def serve(app, environ):
    head = []
    def start_response(status, headers, exc_info=None):
        head[:] = [status, headers]
    body = b"".join(app(environ, start_response))
    lines = [f"HTTP/1.1 {head[0]}"] + [f"{k}: {v}" for k, v in head[1]]
    return "\\r\\n".join(lines).encode() + body`, `import sys
def hello(environ, start_response):
    start_response("200 OK", [("Content-Type", "text/plain"), ("X-Path", environ["PATH_INFO"])])
    return [b"", b"hi ", b"you"]
assert serve(hello, {"PATH_INFO": "/a"}) == b"HTTP/1.1 200 OK\\r\\nContent-Type: text/plain\\r\\nX-Path: /a\\r\\n\\r\\nhi you"
def nothing(environ, start_response):
    start_response("204 No Content", [])
    return []
assert serve(nothing, {}) == b"HTTP/1.1 204 No Content\\r\\n\\r\\n"
def late(environ, start_response):
    start_response("200 OK", [("A", "1")])
    try:
        1 / 0
    except ZeroDivisionError:
        start_response("500 Internal Server Error", [], sys.exc_info())
    yield b"sorry"
assert serve(late, {}) == b"HTTP/1.1 500 Internal Server Error\\r\\n\\r\\nsorry"
closed = []
class Broken:
    def __iter__(self):
        yield b"x"
        raise OSError("disk")
    def close(self):
        closed.append(True)
def broken(environ, start_response):
    start_response("200 OK", [])
    return Broken()
try:
    serve(broken, {})
except OSError:
    pass
assert closed == [True], "close() must be called after an error too"`, `def serve(app, environ):
    head, out = [], []

    def start_response(status, headers, exc_info=None):
        if exc_info and out:
            raise exc_info[1]
        head[:] = [status, headers]

    def send_head():
        lines = [f"HTTP/1.1 {head[0]}"] + [f"{k}: {v}" for k, v in head[1]]
        out.append(("\\r\\n".join(lines) + "\\r\\n\\r\\n").encode("latin-1"))

    result = app(environ, start_response)
    try:
        for piece in result:
            if piece:
                if not out:
                    send_head()
                out.append(piece)
        if not out:
            send_head()
    finally:
        if hasattr(result, "close"):
            result.close()
    return b"".join(out)`],
  ["c", "A router with converters", "Write the class `Router` with `add(method, pattern, view)` and `match(method, path)`. A pattern such as `/books/<int:id>/<name>` has parts for int (digits only, the result is an int) and for str (everything except `/`). `match` returns `(view, params)`. No pattern fits: raise `LookupError(\"404\")`; the path fits only with another method: `LookupError(\"405\")`. Other characters in the pattern, such as `.`, stand for themselves.", `class Router:
    def __init__(self):
        self.routes = {}

    def add(self, method, pattern, view):
        self.routes[method, pattern] = view

    def match(self, method, path):
        return self.routes[method, path], {}`, `r = Router()
r.add("GET", "/books/<int:id>", "show")
r.add("DELETE", "/books/<int:id>", "delete")
r.add("GET", "/books/<int:id>/<name>", "file")
r.add("GET", "/robots.txt", "robots")
assert r.match("GET", "/books/7") == ("show", {"id": 7})
assert r.match("DELETE", "/books/7") == ("delete", {"id": 7})
assert r.match("GET", "/books/7/a-b.pdf") == ("file", {"id": 7, "name": "a-b.pdf"})
assert r.match("GET", "/robots.txt") == ("robots", {})
def error(method, path):
    try:
        return r.match(method, path)
    except LookupError as e:
        return str(e)
assert error("GET", "/books/x") == "404"
assert error("GET", "/books/7/") == "404"
assert error("GET", "/books/7\\n") == "404", "use fullmatch"
assert error("GET", "/robotsxtxt") == "404", "a dot is only a dot"
assert error("PUT", "/books/7") == "405"`, `import re

class Router:
    KINDS = {"int": (r"[0-9]+", int), "str": (r"[^/]+", str)}

    def __init__(self):
        self.routes = []

    def add(self, method, pattern, view):
        regex, kinds, pos = "", {}, 0
        for m in re.finditer(r"<(?:(\\w+):)?(\\w+)>", pattern):
            kind, name = m[1] or "str", m[2]
            regex += re.escape(pattern[pos:m.start()]) + f"(?P<{name}>{self.KINDS[kind][0]})"
            kinds[name] = self.KINDS[kind][1]
            pos = m.end()
        regex += re.escape(pattern[pos:])
        self.routes.append((method, re.compile(regex), kinds, view))

    def match(self, method, path):
        found = False
        for m, regex, kinds, view in self.routes:
            if hit := regex.fullmatch(path):
                if m == method:
                    return view, {k: kinds[k](v) for k, v in hit.groupdict().items()}
                found = True
        raise LookupError("405" if found else "404")`],
],
/* == end wsgi-deep == */
/* == asgi-deep == */
'asgi-deep': [
  ["m", "Which signature does an ASGI application have?", ["`def app(environ, start_response)`","`async def app(scope, receive, send)`","`async def app(request) -> Response`","`async def app(reader, writer)`"], 1, "The scope describes the connection, the other two are channels for events."],
  ["m", "What is an event in ASGI?", ["A callback that the server registers","An `asyncio.Event`","A dict with a key `type`","A line of the HTTP protocol"], 2, "For example `{\"type\": \"http.request\", \"body\": b\"…\"}`."],
  ["m", "Which types can `scope[\"type\"]` have in the specification?", ["`http`, `websocket` and `lifespan`","`request` and `response`","`GET`, `POST`, `PUT`","`http1`, `http2`, `http3`"], 0, "The version of HTTP stands in `scope[\"http_version\"]`."],
  ["m", "Which type do the header names in `scope[\"headers\"]` have?", ["str, as the client wrote them","str in capital letters with `HTTP_`","keys of a dict","bytes in small letters, in a list of pairs"], 3, "`[(b\"host\", b\"shop.test\")]`. A list, since names may repeat."],
  ["m", "What type is `scope[\"path\"]`?", ["bytes, still quoted","str, unquoted and decoded with UTF-8","str, decoded with Latin-1","A `pathlib.Path`"], 1, "This is more pleasant than `PATH_INFO` in WSGI. The raw form is in `raw_path`."],
  ["m", "How does an HTTP response end?", ["With `http.response.end`","With the return of the coroutine alone","With a body message whose `more_body` is missing or False","After as many bytes as the server likes"], 2, "If it is missing, the server reports an incomplete response."],
  ["m", "An app reads only one `http.request` event. When does the mistake show?", ["With larger bodies that arrive in several pieces","At once, with each request","Only with GET","Never, the server joins them"], 0, "On your laptop small bodies come in one piece. In production JSON is suddenly cut off."],
  ["m", "How do you limit the size of a body in ASGI?", ["`Content-Length` is always enough","The specification has a limit of 1 MB","`receive(limit=…)`","Count the bytes in the loop and stop with 413"], 3, "With chunked encoding there is no `Content-Length`, and it can lie."],
  ["m", "What happens with `time.sleep(2)` in an `async def` view?", ["Only this request waits","The whole event loop stands still, and all connections with it","The server starts a second thread","A RuntimeError"], 1, "Use `await asyncio.sleep`, or `asyncio.to_thread` for code that blocks."],
  ["m", "What does FastAPI do with a view that is a plain `def`?", ["It refuses it","It calls it on the event loop","It runs it in a thread pool","It turns it into a coroutine that never blocks"], 2, "So a blocking driver is harmless there, up to the size of the pool."],
  ["m", "When does the server accept requests?", ["After `lifespan.startup.complete`","Before it sends `lifespan.startup`","As soon as the module has been imported","After the first `receive()`"], 0, "So the pool is ready when the first request comes."],
  ["m", "You have 4 workers. How often does the lifespan run?", ["Once","Once per request","Four times one after the other in one process","Once in each of the four processes"], 3, "Good for pools, bad for database migrations."],
  ["m", "What must the application answer to `websocket.connect`?", ["`http.response.start` with 101","`websocket.accept`, or `websocket.close` to refuse","`websocket.send` with an empty text","Nothing"], 1, "Before the accept no messages can be exchanged. Here you check login and origin."],
  ["m", "Why must a WebSocket endpoint check the header `origin`?", ["To choose the language","Because browsers send it only over HTTPS","Browsers allow connections from foreign pages, with the cookies of the user","To find the fastest server"], 2, "The same-origin policy does not protect WebSockets. This attack is called cross-site WebSocket hijacking."],
  ["m", "How does an ASGI app notice that the client has gone?", ["`receive()` returns `{\"type\": \"http.disconnect\"}`","`scope[\"client\"]` becomes None","The server kills the process","`send` returns False"], 0, "After the body has been read, the next `receive()` waits for exactly this."],
  ["m", "A live display must send although the client is silent. How is this built?", ["With `time.sleep` in the receive loop","With a second server","By reading `receive()` faster","With two tasks: one receives, one sends from a queue"], 3, "If one ends, cancel the other. A `TaskGroup` does this."],
  ["m", "What does `httpx.ASGITransport(app=app)` NOT do?", ["Call the app without a port","Run the lifespan","Build the scope","Collect the response"], 1, "If the pool is opened there, start the lifespan yourself in the test, for example with a fixture."],
  ["m", "How does a middleware pass data to the view in ASGI?", ["With a global variable","As a fourth parameter","By putting it into the `scope`, for example `scope[\"user\"]`","With an extra event"], 2, "The scope is handed on from application to application."],
  ["m", "What is a `Response` in Starlette?", ["Itself an ASGI application that sends the two messages","A tuple","A subclass of bytes","A generator of strings"], 0, "`await response(scope, receive, send)`. So it can stand wherever an app can."],
  ["m", "Where does ASGI gain nothing?", ["With thousands of open WebSockets","With many calls to slow services","With streamed answers","With calculations that use the CPU"], 3, "One event loop uses one core. Waiting is cheap there, calculating is not."],
  ["o", `import asyncio
async def app(scope, receive, send):
    await send({"type": "http.response.start", "status": 204, "headers": []})
    await send({"type": "http.response.body"})
sent = []
async def send(m):
    sent.append(m["type"].split(".")[-1])
await app({"type": "http"}, None, send)
print(sent)`, ["['http', 'http']","['start', 'body']","[204]","[]"], 1, "A complete response with two messages. The body may be missing in the second one."],
  ["o", `parts = [{"body": b"ab", "more_body": True}, {"body": b"cd", "more_body": True}, {"body": b"e"}]
it = iter(parts)
async def receive():
    return next(it)
body, more = b"", True
while more:
    m = await receive()
    body += m["body"]
    more = m.get("more_body", False)
print(body)`, ["b'ab'","b'abcd'","b'abcde'","StopAsyncIteration"], 2, "The last message has no `more_body`, so its part is still added and the loop ends."],
  ["o", `headers = [(b"cookie", b"a=1"), (b"host", b"x"), (b"cookie", b"b=2")]
print(dict(headers)[b"cookie"], len(dict(headers)))`, ["b'a=1' 2","b'a=1; b=2' 2","KeyError: b'cookie'","b'b=2' 2"], 3, "With equal keys the last one wins. This is why the scope has a list."],
  ["o", `scope = {"headers": [(b"x-user", b"ann")]}
h = dict(scope["headers"])
print(h.get("x-user"), h.get(b"X-User"), h.get(b"x-user"))`, ["None None b'ann'","ann None b'ann'","b'ann' b'ann' b'ann'","None b'ann' b'ann'"], 0, "Names are bytes in small letters. A str or capital letters find nothing."],
  ["o", `import asyncio
async def work():
    try:
        await asyncio.sleep(10)
    finally:
        print("clean", end=" ")
t = asyncio.create_task(work())
await asyncio.sleep(0)
t.cancel()
try:
    await t
except asyncio.CancelledError:
    print("stopped")`, ["stopped","clean stopped","clean","stopped clean"], 1, "The CancelledError is raised at the `await`, so the `finally` runs first."],
  ["o", `class Tag:
    def __init__(self, app, name):
        self.app, self.name = app, name
    async def __call__(self, scope, receive, send):
        scope = {**scope, "path": scope["path"] + self.name}
        await self.app(scope, receive, send)
async def app(scope, receive, send):
    print(scope["path"])
await Tag(Tag(app, "a"), "b")({"path": "/"}, None, None)`, ["/ab","/","/ba","/b"], 2, "The outer middleware is called first and changes its copy, then the inner one."],
  ["o", `import asyncio
async def blocked():
    import time
    time.sleep(0.2)
    print("a", end=" ")
async def quick():
    print("b", end=" ")
await asyncio.gather(blocked(), quick())
print("c")`, ["a b c","b a c","a c b","b c a"], 0, "`time.sleep` does not give up control, so `quick` starts only after it.", {"local":"time.sleep does not block the event loop of the browser"}],
  ["o", `import asyncio
async def waits():
    await asyncio.sleep(0.2)
    print("a", end=" ")
async def quick():
    print("b", end=" ")
await asyncio.gather(waits(), quick())
print("c")`, ["a b c","b c a","a c b","b a c"], 3, "During `await asyncio.sleep` the other coroutine runs. `gather` waits for both."],
  ["o", `async def app(scope, receive, send):
    if scope["type"] != "http":
        raise NotImplementedError(scope["type"])
try:
    await app({"type": "lifespan"}, None, None)
except NotImplementedError as e:
    print("server learns:", e)`, ["server learns: http","nothing is printed","server learns: lifespan","server learns:"], 2, "So the server knows that the app has no lifespan, and goes on without one."],
  ["o", `import asyncio
q = asyncio.Queue()
await q.put({"type": "websocket.receive", "text": "hi"})
await q.put({"type": "websocket.disconnect", "code": 1001})
out = []
while (m := await q.get())["type"] != "websocket.disconnect":
    out.append(m["text"])
print(out, m["code"])`, ["['hi'] 1001","['hi', None] 1001","[] 1001","['hi'] None"], 0, "The walrus keeps the last event, so the code is still there after the loop."],
  ["o", `from contextlib import asynccontextmanager
@asynccontextmanager
async def lifespan(app):
    print("open", end=" ")
    yield {"pool": 1}
    print("close", end=" ")
async with lifespan(None) as state:
    print(state["pool"], end=" ")
print("end")`, ["open close 1 end","open 1 close end","1 open close end","open 1 end close"], 1, "Before the `yield` is startup, after it shutdown. The value goes to the requests as state."],
  ["o", `import inspect
class App:
    async def __call__(self, scope, receive, send):
        return "x"
app = App()
result = app({}, None, None)
print(inspect.iscoroutine(result), await result)`, ["False x","True None","TypeError: object App can't be used in 'await' expression","True x"], 3, "An object with an async `__call__` is a fine application. Calling it gives a coroutine."],
  ["t", "Explain ASGI and its three parameters.", "An ASGI application is a coroutine that the server starts once per connection. `scope` is a dict with everything that is fixed: type, path, headers, client. `receive` is awaited and gives the next event from the client, such as a part of the body, a WebSocket message or a disconnect. `send` takes an event, such as the start of the response or a part of its body. All events are dicts with a `type`. So one form serves HTTP, WebSockets and the lifespan."],
  ["t", "Compare WSGI and ASGI.", "WSGI is a synchronous function: one dict in, one iterable of bytes out, and a thread or process is busy for the whole time. ASGI is a coroutine with two channels, so it can receive and send several times, and waiting costs hardly any memory. This makes WebSockets, streaming for many clients and a reaction to a disconnect possible, and there is a lifespan for startup and shutdown. The price: every library must be asynchronous, because one blocking call stops all connections of the process."],
  ["t", "How do you read a large upload correctly in plain ASGI?", "In a loop: `await receive()`, take `body`, go on as long as `more_body` is True. I count the bytes and answer 413 when the limit is exceeded, because `Content-Length` can be missing or wrong. I do not collect a large file in memory but write each piece to a file or to object storage, with an asynchronous library or in a thread. I also expect an `http.disconnect` in the middle, then I delete the incomplete file."],
  ["t", "What is the lifespan protocol for? What does not belong there?", "It is an extra call per process with its own scope. On `lifespan.startup` I open what all requests share: the database pool, an HTTP client, a loaded model. The server takes requests only after `startup.complete`. On `lifespan.shutdown` I close everything in the reverse order. Migrations or scheduled jobs do not belong there: with several workers or containers they would run several times at the same moment. These are separate steps of the deployment."],
  ["t", "A colleague writes `async def` everywhere but uses a blocking database driver. What do you say?", "The coroutine runs on the event loop, and the driver does not give up control while it waits. So during each query the whole process stands still: no other request, no health check, no WebSocket. It is worse than plain threads. There are three ways out: an asynchronous driver such as asyncpg or psycopg in async mode, `await asyncio.to_thread(…)` around the calls, or a plain `def` view, which the framework runs in its thread pool. The debug mode of asyncio shows slow callbacks."],
  ["t", "How do you stop expensive work when the user has closed the page?", "After the body has been read, `receive()` waits and returns `http.disconnect` when the client has gone. So I run the work as a task and wait for this event next to it; when it comes I cancel the task. Inside, a CancelledError is raised at the next `await`, and cursors and files are released in `finally`. Only for work without lasting effect: a payment or an order must be finished, so it is better placed in a background job."],
  ["t", "Describe the life of a WebSocket in ASGI.", "The server calls the app with a scope of the type `websocket`. The first event is `websocket.connect`. I check the origin and the login and answer `websocket.accept` or `websocket.close`. Then events come and go in any order: `websocket.receive` with text or bytes, `websocket.send` from me. For messages without a request I have a second task that takes them from a queue. The end is `websocket.disconnect` with a code; then I remove the client from all lists and cancel the second task."],
  ["t", "How do you test an ASGI application?", "It is a coroutine, so I can call it: a scope as a dict, a `receive` that returns prepared events, a `send` that collects in a list. This is good for middleware and strange cases, such as a body in three pieces or a sudden disconnect. For normal tests I take HTTPX with `ASGITransport` or the `TestClient` of Starlette, without a port. I remember that `ASGITransport` does not run the lifespan and `TestClient` does it only in a `with` block."],
  ["t", "When would you stay with WSGI?", "If the application is a classic one: pages and an API with a few database queries, no WebSockets, moderate traffic. Then threads and processes are enough, all libraries work, debugging is simple and a blocking call hurts only one request. Rewriting it brings risk and hardly any speed, since the time is spent in the database. If only one part needs live updates, I can build this part as a small ASGI service next to it, or run the old app through an adapter."],
  ["t", "Why is a middleware so simple to write in ASGI, and which trap is there?", "It has the same signature as an application and holds a reference to the next one. It can change the scope on the way in, wrap `receive` to see the body, and wrap `send` to see or change the response, for example to add a header at `http.response.start`. The traps: it must pass on scopes of other types unchanged, it must not collect the whole body of a stream, and it must not keep state on `self`, because many requests run through the same object at the same time."],
  ["c", "Read the whole body", "Write `async def read_body(receive, limit)`: collect all parts until `more_body` is missing or False. If more than `limit` bytes have arrived, raise `ValueError(\"413\")` at once, without asking for more. If `http.disconnect` comes in between, raise `ConnectionError`. A message without `body` counts as empty.", `async def read_body(receive, limit):
    message = await receive()
    return message["body"]`, `def source(*events):
    it = iter(events)
    async def receive():
        receive.asked += 1
        return next(it)
    receive.asked = 0
    return receive
def part(body, more=True):
    return {"type": "http.request", "body": body, "more_body": more}
assert await read_body(source(part(b"ab"), part(b"c"), part(b"d", False)), 10) == b"abcd"
assert await read_body(source({"type": "http.request"}), 10) == b""
assert await read_body(source(part(b"x" * 10, False)), 10) == b"x" * 10
r = source(part(b"x" * 8), part(b"x" * 8), part(b"x" * 8))
try:
    await read_body(r, 10)
except ValueError as e:
    assert str(e) == "413" and r.asked == 2, "stop as soon as it is too much"
else:
    raise AssertionError("too large")
try:
    await read_body(source(part(b"x"), {"type": "http.disconnect"}), 10)
except ConnectionError:
    pass
else:
    raise AssertionError("the client has gone")`, `async def read_body(receive, limit):
    parts, size = [], 0
    while True:
        message = await receive()
        if message["type"] == "http.disconnect":
            raise ConnectionError("client gone")
        parts.append(message.get("body", b""))
        size += len(parts[-1])
        if size > limit:
            raise ValueError("413")
        if not message.get("more_body", False):
            return b"".join(parts)`],
  ["c", "The lifespan runner", "Write the class `Lifespan(app)`, the server side of the lifespan protocol. `await startup()` starts the app as a task with the scope `{\"type\": \"lifespan\"}`, sends `lifespan.startup` and waits for `lifespan.startup.complete`. If `lifespan.startup.failed` comes, raise `RuntimeError` with its `message`. If the app raises an exception (it does not support lifespan), `startup()` ends quietly. `await shutdown()` does the same for the shutdown; without support it does nothing.", `import asyncio

class Lifespan:
    def __init__(self, app):
        self.app = app

    async def startup(self):
        pass

    async def shutdown(self):
        pass`, `import asyncio
log = []
async def good(scope, receive, send):
    assert scope["type"] == "lifespan"
    assert (await receive())["type"] == "lifespan.startup"
    await asyncio.sleep(0.05)
    log.append("open")
    await send({"type": "lifespan.startup.complete"})
    assert (await receive())["type"] == "lifespan.shutdown"
    log.append("close")
    await send({"type": "lifespan.shutdown.complete"})
ls = Lifespan(good)
await asyncio.wait_for(ls.startup(), 3)
assert log == ["open"], "wait until startup is complete"
await asyncio.wait_for(ls.shutdown(), 3)
assert log == ["open", "close"]
async def bad(scope, receive, send):
    await receive()
    await send({"type": "lifespan.startup.failed", "message": "no database"})
try:
    await asyncio.wait_for(Lifespan(bad).startup(), 3)
except RuntimeError as e:
    assert str(e) == "no database"
else:
    raise AssertionError("a failed start must be reported")
async def old(scope, receive, send):
    raise NotImplementedError
ls = Lifespan(old)
await asyncio.wait_for(ls.startup(), 3)
await asyncio.wait_for(ls.shutdown(), 3)`, `import asyncio

class Lifespan:
    def __init__(self, app):
        self.app = app
        self.inbox, self.outbox = asyncio.Queue(), asyncio.Queue()
        self.task = None

    async def _run(self):
        try:
            await self.app({"type": "lifespan"}, self.inbox.get, self.outbox.put)
        except Exception:
            pass
        await self.outbox.put({"type": "ended"})

    async def _ask(self, phase):
        await self.inbox.put({"type": f"lifespan.{phase}"})
        answer = await self.outbox.get()
        if answer["type"].endswith(".failed"):
            raise RuntimeError(answer.get("message", ""))

    async def startup(self):
        self.task = asyncio.create_task(self._run())
        await self._ask("startup")

    async def shutdown(self):
        if not self.task.done():
            await self._ask("shutdown")`],
  ["c", "A chat room", "Write the class `Room` as an ASGI application for WebSockets. Each client that connects is accepted and added; each text is sent to all connected clients, the sender included; whoever disconnects is removed. The attribute `clients` is a set of the `send` functions. If sending to one client raises an OSError, it is removed and the others still get the message.", `class Room:
    def __init__(self):
        self.clients = set()

    async def __call__(self, scope, receive, send):
        await send({"type": "websocket.accept"})
        while True:
            message = await receive()
            await send({"type": "websocket.send", "text": message["text"]})`, `import asyncio
class Client:
    def __init__(self, room, broken=False):
        self.events, self.got, self.broken = asyncio.Queue(), [], broken
        self.events.put_nowait({"type": "websocket.connect"})
        self.task = asyncio.create_task(room({"type": "websocket"}, self.events.get, self.send))
    async def send(self, message):
        if message["type"] == "websocket.send" and self.broken:
            raise OSError("gone")
        self.got.append(message.get("text", message["type"]))
    def say(self, text):
        self.events.put_nowait({"type": "websocket.receive", "text": text})
    def leave(self):
        self.events.put_nowait({"type": "websocket.disconnect", "code": 1001})
async def settle():
    for _ in range(20):
        await asyncio.sleep(0)
room = Room()
a, b, c = Client(room), Client(room), Client(room, broken=True)
await settle()
assert a.got == ["websocket.accept"] and len(room.clients) == 3
a.say("hi"); await settle()
assert a.got[1:] == ["hi"] and b.got[1:] == ["hi"], "everybody gets the text"
assert len(room.clients) == 2, "the broken client is removed"
b.leave(); await settle()
assert b.task.done() and len(room.clients) == 1, "a disconnect ends the coroutine"
a.say("alone"); await settle()
assert a.got[-1] == "alone" and b.got[-1] == "hi"
a.leave(); c.leave(); await settle()
assert room.clients == set()`, `class Room:
    def __init__(self):
        self.clients = set()

    async def broadcast(self, text):
        for send in list(self.clients):
            try:
                await send({"type": "websocket.send", "text": text})
            except OSError:
                self.clients.discard(send)

    async def __call__(self, scope, receive, send):
        await receive()
        await send({"type": "websocket.accept"})
        self.clients.add(send)
        try:
            while (message := await receive())["type"] != "websocket.disconnect":
                await self.broadcast(message["text"])
        finally:
            self.clients.discard(send)`],
],
/* == end asgi-deep == */
/* == gunicorn-uvicorn-granian == */
'gunicorn-uvicorn-granian': [
  ["m", "What does the master process of Gunicorn do with an incoming request?", ["It parses it and passes it to a free worker","Nothing; the workers accept connections on the inherited socket","It writes it into a queue in Redis","It answers static files itself"], 1, "The master only opens the socket, starts workers and watches them."],
  ["m", "Why does Gunicorn not run on Windows?", ["Windows has no HTTP","It needs a GPU","It needs `fork()`, which only Unix has","Its licence forbids it"], 2, "Uvicorn uses `spawn` for its workers and therefore works there too."],
  ["m", "How many requests does a `sync` worker handle at the same time?", ["One","As many as `--threads` says","1,000","2 × cores + 1"], 0, "And while it waits for the database, its process does nothing else."],
  ["m", "You set `--worker-class sync --threads 4`. What happens?", ["An error at the start","The threads are ignored","Four processes start","Gunicorn uses the `gthread` worker instead"], 3, "With more than one thread the sync worker is replaced automatically."],
  ["m", "80 requests per second with 0.25 s each: how many are in progress on average?", ["320","20","4","80"], 1, "Little’s law: 80 × 0.25 = 20. Plan a reserve on top of it."],
  ["m", "Four gthread workers with 8 threads each. How many database connections can they need at most in one container?", ["4","8","32","12"], 2, "One per place. Multiply by the number of containers and compare it with the limit of the database."],
  ["m", "What is the backlog?", ["Connections that wait in the operating system until a worker accepts them","The log file of the master","The list of failed requests","The number of threads"], 0, "Your application does not see this waiting time, because the request has not started for it."],
  ["m", "What does `timeout = 30` mean for a `gthread` worker?", ["Each request is stopped after 30 s","The client gets a 504 after 30 s","A thread ends after 30 s of idling","The master kills the worker only if it gives no sign of life for 30 s"], 3, "A single slow request goes on. Only a sync worker is limited by it per request."],
  ["m", "A sync worker calculates a report for 45 s, `timeout` is 30. What does the client get?", ["The report, a bit later","A broken connection, or a 502 from the proxy","A 500 page of the framework","A 408 with a message"], 1, "The process is killed in the middle, so the framework cannot answer any more."],
  ["m", "How should timeouts be set from the load balancer to the database?", ["All the same","Longer towards the inside","Shorter towards the inside","Only the outermost one matters"], 2, "Then the inner place gives up first and a decent answer is still possible."],
  ["m", "The load balancer keeps idle connections for 60 s, the server for 5 s. What do you see?", ["Rare 502 errors without an entry in the application log","Slow answers for all","A memory leak","Nothing"], 0, "The balancer sends a request into a connection that the server is just closing. Set the server to 65 s or more."],
  ["m", "What does SIGHUP do with a Gunicorn master without preload?", ["It ends the server at once","It doubles the workers","It only opens the log files again","It starts workers with the new code and lets the old ones finish"], 3, "With `--preload` the old code would stay, since the master has already imported it."],
  ["m", "Why is `CMD gunicorn shop:app` in a Dockerfile worse than `CMD [\"gunicorn\", \"shop:app\"]`?", ["It is slower","A shell becomes process 1 and does not pass SIGTERM on","It cannot use threads","It needs root"], 1, "So requests are cut off by SIGKILL when the grace period ends."],
  ["m", "What is dangerous about `--preload`?", ["The start takes longer","Memory is not shared any more","Connections opened at import are shared by all workers after the fork","SIGTERM is ignored"], 2, "Two processes on one database socket mix up their answers. Open connections in `post_fork`."],
  ["m", "What is `max_requests_jitter` for?", ["So that not all workers restart at the same moment","To make response times equal","To test the limits","To distribute requests at random"], 0, "They all count about equally fast. The random part spreads the restarts."],
  ["m", "CPU at 20 %, response times rise, all threads are busy. What is the most likely reason?", ["Python is too slow","Too many workers","The log is too long","The threads wait for something: database, external service, lock"], 3, "Find out what they wait for, for example with `py-spy dump`, before you add workers."],
  ["m", "Which statement about Granian is right?", ["It is a framework","HTTP is handled in Rust; it speaks ASGI, WSGI and its own RSGI","It runs only WSGI applications","It makes your database queries faster"], 1, "With 50 ms in the database, the choice of the server is hardly noticeable."],
  ["m", "Which package now contains the Uvicorn worker class for Gunicorn?", ["`gunicorn-asgi`","`uvicorn.workers`, unchanged","`uvicorn-worker`","`granian`"], 2, "`uvicorn.workers` still exists but is deprecated. Gunicorn also has its own `asgi` worker class."],
  ["m", "Usual advice for an ASGI app in Kubernetes:", ["One process per container and more replicas","One container with 64 workers","A Gunicorn master for the whole cluster","`--reload` in production"], 0, "The cluster does the counting, restarting and spreading. On a bare machine the master does it."],
  ["m", "At which load do you plan the places of a server?", ["100 %, otherwise it is waste","10 %","It makes no difference","About 60 to 70 %"], 3, "Near full load the queue grows steeply with every small wave of requests."],
  ["o", `rate, duration = 40, 0.5
places = 4 * 4
needed = rate * duration
print(needed, needed <= places)`, ["80.0 False","20.0 False","20.0 True","16 True"], 1, "20 requests are in progress, 16 places exist. The queue grows without end."],
  ["o", `import heapq
free = [0, 0]
ends = []
for arrives in (0, 0, 0, 0):
    start = max(arrives, heapq.heappop(free))
    heapq.heappush(free, start + 2)
    ends.append(start + 2)
print(ends)`, ["[2, 2, 2, 2]","[2, 4, 6, 8]","[2, 2, 4, 4]","[2, 2, 2, 4]"], 2, "Two places, four requests of 2 s: the last two wait until a place is free."],
  ["o", `from concurrent.futures import ThreadPoolExecutor
pool = ThreadPoolExecutor(1)
f = pool.submit(lambda: "done")
pool.shutdown(wait=True)
try:
    pool.submit(print)
except RuntimeError:
    print("closed", f.result())`, ["closed done","done closed","closed None","RuntimeError"], 0, "This is a graceful end: nothing new is taken, what has begun is finished.", {"local":"threads"}],
  ["o", `def workers(cores, model):
    return 2 * cores + 1 if model == "sync" else cores
print(workers(4, "sync"), workers(4, "gthread"), workers(1, "sync"))`, ["8 4 2","9 9 3","4 4 1","9 4 3"], 3, "The formula is only for sync. With threads or a loop about one process per core is the start."],
  ["o", `import random
random.seed(1)
limits = {1000 + random.randint(0, 100) for _ in range(50)}
print(min(limits) >= 1000, max(limits) <= 1100, len(limits) > 10)`, ["True True False","True True True","False True True","True False True"], 1, "The jitter spreads the restarts between 1,000 and 1,100 requests."],
  ["o", `limits = {"load balancer": 60, "worker": 30, "http client": 45, "query": 3}
values = list(limits.values())
bad = [b for a, b in zip(limits, list(limits)[1:]) if limits[b] >= limits[a]]
print(values == sorted(values, reverse=True), bad)`, ["True []","False ['worker']","False ['http client']","False ['query']"], 2, "The client waits longer (45 s) than the worker lives (30 s). Its error handling never runs."],
  ["o", `state = {"conn": None}
def get_conn():
    if state["conn"] is None:
        state["conn"] = object()
        print("open", end=" ")
    return state["conn"]
print(get_conn() is get_conn())`, ["open True","open open False","True","open open True"], 0, "A lazy connection opens at the first use, so after the fork, in each worker by itself."],
  ["o", `median, slow = 0.1, 1.0
average = (9 * median + 1 * slow) / 10
print(round(average, 2), round(50 * average, 1))`, ["0.1 5.0","0.55 27.5","1.0 50.0","0.19 9.5"], 3, "One slow request in ten nearly doubles the number of places. Do not calculate with the median."],
  ["o", `pods, workers, threads, db_limit = 6, 4, 4, 100
used = pods * workers * threads
print(used, "ok" if used * 2 <= db_limit else "too many during a deployment")`, ["96 ok","96 too many during a deployment","24 ok","16 ok"], 1, "During a rolling update old and new pods run at the same time."],
  ["o", `import signal
seen = []
def on_term(sig, frame):
    seen.append(signal.Signals(sig).name)
on_term(signal.SIGTERM, None)
print(seen, signal.SIGTERM.value)`, ["['SIGKILL'] 9","['TERM'] 15","['SIGTERM'] 15","[] 15"], 2, "A handler gets the number and the current frame. SIGKILL (9) can never be handled."],
  ["o", `exit_code = 137
print(exit_code - 128, "killed by the system" if exit_code - 128 == 9 else "own error")`, ["9 killed by the system","9 own error","137 own error","15 killed by the system"], 0, "Codes above 128 mean 128 + signal. 9 is SIGKILL, often because of too much memory."],
  ["o", `def share(server_ms, db_ms, faster):
    old = server_ms + db_ms
    new = server_ms / faster + db_ms
    return round((old - new) / old * 100, 1)
print(share(1, 49, 2), share(1, 0, 2))`, ["50.0 50.0","2.0 100.0","0.5 50.0","1.0 50.0"], 3, "With an empty view twice as fast, in a real application 1 %."],
  ["t", "Explain the pre-fork model and its advantages.", "A master process opens the listening socket and then creates several workers with `fork()`. They inherit the socket and accept connections themselves; the operating system distributes them. The master only watches, replaces dead or silent workers and handles signals. The advantages: all cores are used in spite of the GIL, a crash or a leak hurts one process only, and a new version can be brought in worker by worker. The price is memory for each process, and care with everything that was opened before the fork."],
  ["t", "How do you find the right number of workers and threads?", "I measure the arrival rate and the average duration under load and multiply them: that is the number of requests in progress. With a reserve, so that the load stays around 60 to 70 %, I get the number of places. For waiting code I divide them into about one process per core and several threads; for calculations only processes count, at most one per core. Then I check memory per process and the number of database connections over all containers, and at last I test with a load generator instead of believing the formula."],
  ["t", "What happens at “WORKER TIMEOUT”, and what do you do about it?", "The worker has given no sign of life for `timeout` seconds, so the master has killed it. With a sync worker the cause is one long request, with an event loop a call that blocks the loop, with threads usually a C call that holds the GIL. The client gets a broken connection. I do not raise the value first, but look for the place: slow query, external call without a timeout, large report. Long work goes into a background job. Only if a long request is really justified do I raise the limit for this service."],
  ["t", "How does a deployment work without lost requests?", "New instances start and report ready. Then the old one gets SIGTERM: it should first be taken out of the load balancer, take no new connections, finish the requests in progress and close its pools. For this the grace time of the server must be shorter than that of the platform, the process must receive the signal itself (exec form of CMD), and a short pause before closing gives the balancer time. I test it by sending load during a restart and counting the errors. Migrations must fit the old and the new version."],
  ["t", "Compare sync, gthread, gevent and ASGI workers.", "Sync takes one request per process: simple and robust, but it wastes the time of waiting and needs a buffering proxy. gthread adds a thread pool, so waiting is used, keep-alive works, and normal libraries stay; the code must be thread-safe. gevent replaces blocking calls by switches between greenlets, for thousands of connections with synchronous code, but C libraries may not play along. ASGI workers run coroutines and need asynchronous libraries. None of them makes calculations parallel within a process with the GIL."],
  ["t", "Which problems come from opening connections before the fork?", "After the fork all workers have the same file descriptor and thus the same connection to the database. If two write queries at the same time, the bytes mix, or one reads the answer meant for the other: wrong data, protocol errors, closed connections, all of it seemingly random. TLS state is copied too. So the pool is opened in the worker, in `post_fork`, in the lifespan or lazily at the first query, and an inherited engine is disposed of without closing the parent’s connections. Threads started before the fork do not exist in the child either."],
  ["t", "Why does the response time explode near full load?", "Requests do not arrive evenly and do not take equally long. At half load a small wave drains quickly, because places are free. Near full load there is no spare capacity, so each wave adds to the queue, and the waiting time grows far faster than the load. One slow dependency has the same effect, since requests occupy their places longer. That is why one plans for 60 to 70 %, watches the busy places, sets short timeouts to the outside, and rejects early with 503 instead of letting everybody wait."],
  ["t", "Gunicorn, Uvicorn or Granian: how do you decide?", "First by the interface: a WSGI application runs under Gunicorn, usually with threads; an ASGI application under Uvicorn, or Gunicorn with its own `asgi` worker or the `uvicorn-worker` package if I want its process management. Granian speaks both and handles HTTP in Rust. Benchmarks with empty views show large differences, but in my application the database dominates, so I measure with the real one. Operation is more important: signals, metrics, known behaviour in case of errors, support for Windows, experience of the team."],
  ["t", "One process per container or several workers in one container?", "With an orchestrator I prefer one process per container for ASGI: scaling, restarts, limits and metrics then belong to one unit. Several workers per container are useful if a big model or library is shared through preload, if the workers are sync and one slow request would block the health check, or on a machine without an orchestrator. Then I need merged metrics and must pay attention to the CPU limit, because `os.cpu_count()` shows the cores of the host and not the quota."],
  ["t", "The site is slow, CPU is low. How do you proceed?", "Low CPU with slow answers means waiting. I look at how many places are busy. If all are, I take a stack dump with py-spy and see where the threads stand: usually in a database driver, an HTTP client or a lock on a pool. Then I look at this dependency: slow queries, missing timeouts, a pool that is too small. If places are free, I measure outside: proxy, TLS, network, the backlog. Only when I know the reason do I change numbers, one at a time, and I check whether the database can take more connections."],
  ["c", "Plan the places", "Write `plan(rate, avg, cores, db_limit, pods, load=0.65)`. Places needed per pod: `rate * avg / load / pods`, rounded up. Workers per pod = `cores`, threads = places / workers, rounded up, at least 1. Return a dict with `workers`, `threads`, `connections` (over all pods). If `connections` exceeds `db_limit`, raise `ValueError` with the number in its text.", `def plan(rate, avg, cores, db_limit, pods, load=0.65):
    return {"workers": 2 * cores + 1, "threads": 1, "connections": pods}`, `assert plan(130, 0.2, 2, 100, 2) == {"workers": 2, "threads": 10, "connections": 40}
assert plan(1, 0.01, 1, 10, 1) == {"workers": 1, "threads": 1, "connections": 1}
assert plan(100, 0.3, 4, 200, 3) == {"workers": 4, "threads": 4, "connections": 48}
assert plan(100, 0.3, 4, 200, 3, load=1) == {"workers": 4, "threads": 3, "connections": 36}
try:
    plan(1000, 0.3, 4, 200, 3)
except ValueError as e:
    assert "468" in str(e), e
else:
    raise AssertionError("too many connections for the database")`, `import math

def plan(rate, avg, cores, db_limit, pods, load=0.65):
    places = math.ceil(rate * avg / load / pods)
    threads = max(1, math.ceil(places / cores))
    connections = pods * cores * threads
    if connections > db_limit:
        raise ValueError(f"{connections} connections, the database allows {db_limit}")
    return {"workers": cores, "threads": threads, "connections": connections}`],
  ["c", "The arbiter", "Write the class `Arbiter(size, timeout, clock)` that manages workers without real processes. `workers` is a dict id → time of the last sign of life; ids count up from 1. `beat(id)` records a sign of life. `check()` removes workers that have been silent for more than `timeout`, starts new ones until `size` is reached, and returns the list of killed ids. `died(id)` removes a worker (the next `check()` replaces it). `resize(n)` changes the size; if there are too many, `check()` removes the oldest (smallest id) without counting them as killed.", `class Arbiter:
    def __init__(self, size, timeout, clock):
        self.size, self.timeout, self.clock = size, timeout, clock
        self.workers = {i: clock() for i in range(1, size + 1)}

    def beat(self, id):
        self.workers[id] = self.clock()

    def check(self):
        return []`, `now = [0]
a = Arbiter(3, 30, lambda: now[0])
assert a.check() == [] and list(a.workers) == [1, 2, 3]
now[0] = 20
a.beat(1); a.beat(3)
now[0] = 30
assert a.check() == [], "exactly 30 is not yet too long"
now[0] = 31
assert a.check() == [2] and sorted(a.workers) == [1, 3, 4]
assert a.workers[4] == 31, "a new worker begins with a fresh sign of life"
a.died(1)
assert a.check() == [] and sorted(a.workers) == [3, 4, 5]
a.resize(1)
assert a.check() == [] and list(a.workers) == [5]
a.resize(2)
a.check()
assert sorted(a.workers) == [5, 6]
a.beat(99)
assert 99 not in a.workers, "a killed worker may not come back"`, `import itertools

class Arbiter:
    def __init__(self, size, timeout, clock):
        self.size, self.timeout, self.clock = size, timeout, clock
        self.ids, self.workers = itertools.count(1), {}
        self.check()

    def beat(self, id):
        if id in self.workers:
            self.workers[id] = self.clock()

    def died(self, id):
        self.workers.pop(id, None)

    def resize(self, n):
        self.size = n

    def check(self):
        now = self.clock()
        killed = [i for i, t in self.workers.items() if now - t > self.timeout]
        for i in killed:
            del self.workers[i]
        while len(self.workers) > self.size:
            del self.workers[min(self.workers)]
        while len(self.workers) < self.size:
            self.workers[next(self.ids)] = now
        return killed`],
  ["c", "End gracefully", "Write the asynchronous class `Server(handler, grace)`. `await request(x)` runs `handler(x)` and returns its result; after `shutdown()` has been called it raises `ConnectionRefusedError`. `await shutdown()` waits at most `grace` seconds for the requests in progress, cancels the rest, and returns `(finished, cancelled)`, the numbers of requests that were in progress and ended normally or were cancelled.", `class Server:
    def __init__(self, handler, grace):
        self.handler, self.grace = handler, grace

    async def request(self, x):
        return await self.handler(x)

    async def shutdown(self):
        return (0, 0)`, `import asyncio
cleaned = []
async def handler(x):
    try:
        await asyncio.sleep(x)
        return f"slept {x}"
    finally:
        cleaned.append(x)
s = Server(handler, 0.4)
assert await s.request(0) == "slept 0"
tasks = [asyncio.create_task(s.request(x)) for x in (0.05, 0.1, 5)]
await asyncio.sleep(0.01)
t = asyncio.create_task(s.shutdown())
await asyncio.sleep(0.01)
try:
    await s.request(0)
except ConnectionRefusedError:
    pass
else:
    raise AssertionError("nothing new during the shutdown")
assert await asyncio.wait_for(t, 3) == (2, 1)
r = await asyncio.gather(*tasks, return_exceptions=True)
assert r[:2] == ["slept 0.05", "slept 0.1"] and isinstance(r[2], asyncio.CancelledError)
assert 5 in cleaned, "the cancelled handler must clean up before shutdown returns"
assert await Server(handler, 1).shutdown() == (0, 0)`, `import asyncio

class Server:
    def __init__(self, handler, grace):
        self.handler, self.grace = handler, grace
        self.running, self.open = set(), True

    async def request(self, x):
        if not self.open:
            raise ConnectionRefusedError
        task = asyncio.create_task(self.handler(x))
        self.running.add(task)
        task.add_done_callback(self.running.discard)
        return await task

    async def shutdown(self):
        self.open = False
        if not self.running:
            return (0, 0)
        done, late = await asyncio.wait(set(self.running), timeout=self.grace)
        for task in late:
            task.cancel()
        await asyncio.gather(*late, return_exceptions=True)
        return (len(done), len(late))`],
],
/* == end gunicorn-uvicorn-granian == */
/* == starlette-internals == */
'starlette-internals': [
  ["m", "What is the relation between FastAPI and Starlette?", ["They are competitors","FastAPI is built on Starlette and adds types, validation and documentation","Starlette is a server for FastAPI","Starlette is the older name of FastAPI"], 1, "Routing, requests, responses and middleware come from Starlette."],
  ["m", "What happens with a path pattern when the route is created?", ["It is compiled once into a regular expression with converters","It is compared letter by letter at each request","It is sent to the server","Nothing until the first request"], 0, "At each request only the finished regular expression is used."],
  ["m", "In Starlette `/users/{id}` stands above `/users/me`. Which view does `/users/me` reach?", ["The one for `/users/me`, since it is more specific","Both, one after the other","The one for `/users/{id}`","None, that is an error at the start"], 2, "The list is searched from top to bottom, the first match wins."],
  ["m", "And with the same two rules in Flask?", ["The first one in the source","A 500","It depends on the server","The one for `/users/me`, since Werkzeug prefers fixed parts"], 3, "Werkzeug sorts rules by weight, so the order in the source does not matter here."],
  ["m", "Which status fits “the path exists, but not with this method”?", ["404","405, with the header `Allow`","422","400"], 1, "The router remembers that a pattern fitted and only the method did not."],
  ["m", "In FastAPI `/users/{id}` has `id: int`. A call with `/users/abc` gives:", ["404","405","422","500"], 2, "The route fits (`[^/]+`), but the validation of the value fails afterwards."],
  ["m", "What does `Mount(\"/admin\", app=x)` do?", ["It starts a second server","It hands requests below `/admin` to x, with the prefix in `root_path`","It copies the routes of x","It protects the path with a login"], 1, "Since x is an application like any other, it can be a FastAPI, StaticFiles or an adapted Flask app."],
  ["m", "Which two keys share the path in WSGI when an app is mounted?", ["`SCRIPT_NAME` and `PATH_INFO`","`ROOT` and `REST`","`HTTP_HOST` and `PATH`","`SERVER_NAME` and `QUERY_STRING`"], 0, "The first is what has been used up, the second what is still left."],
  ["m", "You call `await request.body()` twice in the same view. What happens?", ["The second one gives b\"\"","RuntimeError","The body is requested again from the client","Both give the same bytes, since the object keeps them"], 3, "`stream()`, on the other hand, keeps nothing."],
  ["m", "What does `request.stream()` offer?", ["A socket","A copy of the body as a file","The pieces of the body as they arrive, once","The response as a stream"], 2, "Good for large uploads. After it `body()` is no longer possible."],
  ["m", "What is `request` in Flask?", ["A proxy that finds the current request at each access through a `ContextVar`","A new object that Flask puts into each module","A normal global variable","A thread"], 0, "So a single global name gives each thread the right request."],
  ["m", "What does “Working outside of request context” mean?", ["The request was too long","The client has gone","The route is missing","The proxy was used where no request has been put into the context"], 3, "Typical in threads of your own, in scripts and tests."],
  ["m", "A `def` view in Starlette runs …", ["on the event loop, and blocks it","in a thread of a pool, while the loop goes on","in a new process","only if you call `to_thread` yourself"], 1, "Starlette checks at creation whether the function is a coroutine function."],
  ["m", "How many threads does this pool have by default?", ["As many as CPU cores","8","40 per process","Unlimited"], 2, "The limit comes from AnyIO. `total_tokens` of the default limiter changes it."],
  ["m", "Which parts share these threads?", ["`def` views, `def` dependencies, file responses and `def` background tasks","Only views","All `async def` functions","Only the database pool"], 0, "So one slow external service can stop them all."],
  ["m", "CPU 2 %, no answers, `/health` as a `def` view hangs too. Your first suspicion?", ["Too little memory","A wrong route","The log is full","All threads of the pool are waiting for something slow"], 3, "As `async def` the health check would need no thread. The real cure is a timeout."],
  ["m", "A `ContextVar` is set inside a `def` view. Is the value visible in the middleware afterwards?", ["Yes, always","No, the thread works with a copy of the context","Only in Flask","Only for str"], 1, "Reading works, since the context is copied into the thread. Changes stay inside."],
  ["m", "Where does an unknown exception in Starlette become a 500?", ["In the router","In the server","In the outermost layer, `ServerErrorMiddleware`","In the view"], 2, "It sends the answer and raises the exception again, so that the server logs it."],
  ["m", "You register a handler for `ShopError`. Does it also catch `OutOfStock(ShopError)`?", ["Yes, handlers are searched along the class hierarchy","No, each class needs its own handler","Only if OutOfStock is registered first","Only in Flask"], 0, "The search goes through `__mro__`, from the special class to the general one."],
  ["m", "Which data should rather be a parameter than context?", ["The request id for the log","The trace id","The start time","The user on whom the logic depends"], 3, "`def cancel(order, by)` can be tested and used in a job. For observation the context is fine."],
  ["o", `import re
p = re.compile(r"^/users/(?P<id>[0-9]+)$")
print(p.match("/users/7").groupdict(), p.match("/users/abc"), bool(p.match("/users/7/x")))`, ["{'id': '7'} None False","{'id': 7} None False","{'id': '7'} None True","{'id': '7'} {} False"], 0, "The group is still a str, the converter makes an int of it. `$` forbids the rest."],
  ["o", `import re
routes = [("user", r"^/users/(?P<id>[^/]+)$"), ("me", r"^/users/me$")]
print(next(n for n, p in routes if re.match(p, "/users/me")))`, ["me","user","StopIteration","['user', 'me']"], 1, "The first pattern that fits wins, as in Starlette."],
  ["o", `routes = ["/users/{id}", "/users/me", "/files/{a}/{b}", "/files/{a}/x"]
order = sorted(routes, key=lambda r: ["{" in part for part in r.split("/")])
print(order[:2])`, ["['/users/{id}', '/users/me']","['/files/{a}/{b}', '/files/{a}/x']","['/users/me', '/files/{a}/x']","['/users/me', '/users/{id}']"], 3, "False comes before True, so fixed parts win at each position. That is the idea of Werkzeug’s weights."],
  ["o", `scope = {"path": "/admin/users", "root_path": ""}
prefix = "/admin"
inner = {**scope, "root_path": scope["root_path"] + prefix, "path": scope["path"].removeprefix(prefix)}
print(inner["path"], inner["root_path"], scope["path"])`, ["/admin/users /admin /admin/users","/users /admin /users","users /admin /admin/users","/users /admin /admin/users"], 3, "The inner app gets a changed copy. The scope outside stays as it was."],
  ["o", `class Proxy:
    def __init__(self, find):
        self.find = find
    def __getattr__(self, name):
        return getattr(self.find(), name)
current = "abc"
p = Proxy(lambda: current)
a = p.upper()
current = "xyz"
print(a, p.upper())`, ["ABC XYZ","ABC ABC","XYZ XYZ","AttributeError"], 0, "At each access the proxy asks anew who is meant."],
  ["o", `from contextvars import ContextVar, copy_context
v = ContextVar("v", default=0)
ctx = copy_context()
ctx.run(v.set, 5)
print(v.get(), ctx.run(v.get))`, ["5 5","0 5","0 0","5 0"], 1, "The value lives only in the copy. A thread of the pool works with such a copy too."],
  ["o", `class Req:
    reads = 0
    async def body(self):
        if not hasattr(self, "_body"):
            Req.reads += 1
            self._body = b"x"
        return self._body
r = Req()
await r.body(); await r.body()
await Req().body()
print(Req.reads)`, ["1","3","2","0"], 2, "Each object keeps its own copy. The second object reads again, and with a real stream it finds nothing."],
  ["o", `import inspect
def a(): ...
async def b(): ...
class C:
    async def __call__(self): ...
print([inspect.iscoroutinefunction(x) for x in (a, b, C())])`, ["[False, True, True]","[True, True, False]","[False, False, False]","[False, True, False]"], 3, "An object with an async `__call__` is not recognised directly, so Starlette also looks at `__call__`."],
  ["o", `class ShopError(Exception): ...
class OutOfStock(ShopError): ...
handlers = {Exception: 500, ShopError: 409}
def find(e):
    return next(handlers[c] for c in type(e).__mro__ if c in handlers)
print(find(OutOfStock()), find(KeyError()))`, ["409 500","500 500","409 409","StopIteration"], 0, "The search begins with the class itself and goes up, so the special handler wins."],
  ["o", `import asyncio
limit = asyncio.Semaphore(2)
log = []
async def job(n):
    async with limit:
        log.append(n)
        await asyncio.sleep(0.1)
tasks = [asyncio.create_task(job(n)) for n in range(4)]
await asyncio.sleep(0.02)
print(log)
await asyncio.gather(*tasks)`, ["[0, 1, 2, 3]","[0, 1]","[0]","[]"], 1, "Two places are taken, the others wait. The thread pool behaves in the same way with 40."],
  ["o", `def make_response(rv):
    status = 200
    if isinstance(rv, tuple):
        rv, status = rv
    if isinstance(rv, dict):
        return "json", status
    return "html", status
print(make_response({"a": 1}), make_response(("no", 404)))`, ["('json', 200) ('html', 200)","('html', 200) ('html', 404)","('json', 200) ('html', 404)","('json', 404) ('html', 404)"], 2, "Flask accepts several forms like this. Starlette wants a Response object."],
  ["o", `from contextvars import ContextVar
current = ContextVar("current")
try:
    current.get()
except LookupError:
    print("outside of a request", current.get("nobody"))`, ["None nobody","outside of a request None","LookupError","outside of a request nobody"], 3, "Without a value and a default, `get()` raises LookupError. Flask turns it into a RuntimeError."],
  ["t", "Follow a request through Starlette from the server to the view.", "Uvicorn calls the application with scope, receive and send. The call goes through `ServerErrorMiddleware`, my own middleware and `ExceptionMiddleware` to the router. The router compares the path with its compiled patterns, takes the first full match, converts the values and writes them into a copy of the scope. The route wraps scope and receive in a `Request` and calls the function: awaited if it is a coroutine function, otherwise in the thread pool. The returned Response sends the start and the body through the same layers back."],
  ["t", "Why does the order of routes matter in FastAPI but not in Flask?", "Starlette keeps a list and takes the first route whose pattern fits. A variable such as `{id}` fits any text without a slash, also “me”, so the general route hides the fixed one below it. Werkzeug gives the rules weights: fixed parts before converters, more parts before fewer, and searches with a state machine, so the most specific rule wins. In FastAPI I therefore write fixed paths first and pay attention to the order of `include_router`, and I have a test for such pairs."],
  ["t", "How can `flask.request` be global and still belong to one request?", "It is a `LocalProxy`, a shell without data of its own. At each access to an attribute it fetches the current context from a `ContextVar` and passes the access on. The variable has its own value in each thread and each task; Flask sets it at the beginning of a request and resets it at the end. So parallel requests do not see each other. Outside there is no value, hence “Working outside of request context”. In a thread of my own I must pass the values or copy the context."],
  ["t", "`def` or `async def` in FastAPI: how do you decide?", "If the function only calls asynchronous libraries, or does nothing that takes long, I take `async def`: it runs directly on the loop without a thread. If it uses a blocking library, such as a synchronous database driver or `requests`, I take `def`, and Starlette runs it in its thread pool. The bad mixture is `async def` with a blocking call, which stops all requests of the process. With `def` I think of the limit of 40 threads per process, shared with dependencies and file responses, and set timeouts."],
  ["t", "Your FastAPI service hangs, CPU is idle. How do you find the reason?", "I suspect the thread pool. `py-spy dump` shows the threads: if 40 workers stand in the same call, for example in `requests.get` or while waiting for a database connection, the cause is found. First aid is a short timeout and a restart. Then I repair: asynchronous client for the slow service, a limiter of its own, the size of the pool in accordance with the database connections. The health check becomes `async def`. A metric of busy threads shows the problem earlier next time."],
  ["t", "What must you consider when a middleware wants to read the request body?", "The body comes through `receive` and only once. If the middleware makes a `Request` and calls `body()`, it is kept in this object, while the view later creates its own `Request` and waits for data that will never come. So the middleware has to pass on its own `receive` that returns the collected bytes again. It needs a limit for the size and should not touch uploads and streams. Often a dependency or a route class is the better place, because it shares the request object of the view."],
  ["t", "Compare the request as a parameter with a proxy.", "A parameter makes the dependency visible: the signature shows it, tests pass a value, type checkers know it, and the function can also be used outside of a request. A proxy saves the passing through many levels and is comfortable in templates and small applications, but hides the dependency, fails outside a request with a RuntimeError, and needs contexts in tests. I use context for technical data such as a request id in the log, and parameters for everything the logic depends on."],
  ["t", "How do error handlers in Starlette work, and what does your middleware see?", "There is a table from exception classes or status codes to functions. `ExceptionMiddleware`, close to the router, catches exceptions with a registered handler, searched along the class hierarchy, and sends the answer. So my middleware outside sees an ordinary response with 404 or 409. All others fly through my middleware as exceptions up to `ServerErrorMiddleware`, which sends a 500 and raises them again for the server log. If the answer has already started, no handler can change it any more."],
  ["t", "When do you use a mount instead of routers?", "A router belongs to the same application: common dependencies, error handlers, one documentation. A mount hands the rest of the path to an independent application with its own middleware, handlers and docs. I use it for static files, for an admin area by another team, for a second API version with its own documentation, or for a step-by-step migration, with the old Flask application behind an adapter. The outer middleware covers both, but dependencies of the outer app do not apply in the inner one, which matters for the login."],
  ["t", "What would you show somebody who is afraid of long tracebacks of a framework?", "That the traceback is the onion from outside to inside: server, error layer, middleware, router, thread pool, view. One reads from below up to the first line in a file of one’s own; there is the mistake in most cases. The stations also exclude things: without `routing.py` the request did not reach a route, `run_in_threadpool` means a `def` view, an ExceptionGroup means a task group. And the source of Starlette is short; reading `routing.py` once for an hour takes the fear away for good."],
  ["c", "Compile a pattern", "Write `compile_path(pattern)`: it returns `(regex, convert)`. `{name}` and `{name:str}` fit everything except `/`, `{name:int}` digits, `{name:path}` everything. `convert` is a dict name → function (`str` or `int`). Other characters stand for themselves. An unknown converter or a name used twice raises `ValueError`. Write also `match(pattern, path)`: the converted values as a dict, or None.", `import re

def compile_path(pattern):
    regex = re.sub(r"{(\\w+)}", r"(?P<\\1>.+)", pattern)
    return re.compile(regex), {}

def match(pattern, path):
    regex, convert = compile_path(pattern)
    m = regex.match(path)
    return m and m.groupdict()`, `assert match("/users/{id:int}", "/users/42") == {"id": 42}
assert match("/users/{id:int}", "/users/x") is None
assert match("/users/{id}", "/users/a/b") is None
assert match("/files/{p:path}", "/files/a/b.txt") == {"p": "a/b.txt"}
assert match("/v1.0/{a}-{b:int}", "/v1.0/x-3") == {"a": "x", "b": 3}
assert match("/v1.0/{a}", "/v1x0/y") is None, "a dot is a dot"
assert match("/a", "/a") == {} and match("/a", "/ab") is None
regex, convert = compile_path("/x/{n:int}/{s}")
assert convert == {"n": int, "s": str}
for bad in ("/x/{a:float9}", "/x/{a}/{a}"):
    try:
        compile_path(bad)
    except ValueError:
        pass
    else:
        raise AssertionError(bad)`, `import re

KINDS = {"str": (r"[^/]+", str), "int": (r"[0-9]+", int), "path": (r".*", str)}

def compile_path(pattern):
    regex, convert, pos = "", {}, 0
    for m in re.finditer(r"{(\\w+)(?::(\\w+))?}", pattern):
        name, kind = m[1], m[2] or "str"
        if kind not in KINDS:
            raise ValueError(f"unknown converter {kind}")
        if name in convert:
            raise ValueError(f"{name} is used twice")
        regex += re.escape(pattern[pos:m.start()]) + f"(?P<{name}>{KINDS[kind][0]})"
        convert[name] = KINDS[kind][1]
        pos = m.end()
    return re.compile(regex + re.escape(pattern[pos:])), convert

def match(pattern, path):
    regex, convert = compile_path(pattern)
    m = regex.fullmatch(path)
    return m and {k: convert[k](v) for k, v in m.groupdict().items()}`],
  ["c", "A proxy", "Write the class `Local` (a namespace per context) and `LocalProxy(local, name)`. `local.x = 1` stores the value in a `ContextVar`, so that each task sees only its own values; a missing one raises AttributeError. `LocalProxy(local, \"user\")` passes on attributes (read and write), items (`p[\"a\"]`), `==`, `str()` and `bool()` to the current object. Without a current object an access raises `RuntimeError`, and `bool()` is False.", `class Local:
    pass

class LocalProxy:
    def __init__(self, local, name):
        self._obj = getattr(local, name, None)

    def __getattr__(self, name):
        return getattr(self._obj, name)`, `import asyncio
from types import SimpleNamespace
local = Local()
user = LocalProxy(local, "user")
assert not user
try:
    user.name
except RuntimeError:
    pass
else:
    raise AssertionError("no current object: RuntimeError")
async def request(name):
    local.user = SimpleNamespace(name=name)
    await asyncio.sleep(0.01)
    user.seen = True
    return user.name, local.user.seen, bool(user)
assert await asyncio.gather(request("ann"), request("ben")) == [("ann", True, True), ("ben", True, True)]
assert not user, "what a task sets must not come out"
local.user = {"a": 1}
assert user["a"] == 1 and user == {"a": 1} and str(user) == "{'a': 1}"
local.user = {"a": 2}
assert user["a"] == 2, "ask anew at each access"
try:
    local.nothing
except AttributeError:
    pass
else:
    raise AssertionError("missing: AttributeError")`, `from contextvars import ContextVar

class Local:
    def __init__(self):
        object.__setattr__(self, "_data", ContextVar("data"))

    def __setattr__(self, name, value):
        self._data.set({**self._data.get({}), name: value})

    def __getattr__(self, name):
        try:
            return self._data.get({})[name]
        except KeyError:
            raise AttributeError(name) from None

class LocalProxy:
    def __init__(self, local, name):
        object.__setattr__(self, "_local", local)
        object.__setattr__(self, "_name", name)

    def _now(self):
        try:
            return getattr(self._local, self._name)
        except AttributeError:
            raise RuntimeError("outside of a request") from None

    def __getattr__(self, name):
        return getattr(self._now(), name)

    def __setattr__(self, name, value):
        setattr(self._now(), name, value)

    def __getitem__(self, key):
        return self._now()[key]

    def __eq__(self, other):
        return self._now() == other

    __hash__ = None

    def __str__(self):
        return str(self._now())

    def __bool__(self):
        try:
            return bool(self._now())
        except RuntimeError:
            return False`],
  ["c", "Exception handlers", "Write the class `Handlers` with `add(key, f)` (key = an exception class or an int status) and `async handle(view, *args)`. It calls the view (def or async def) and returns its result. If it raises an exception, the handler is searched: for `HTTPError` first by `e.status`, then for all by the class and its bases, the nearest first. The handler (def or async def) gets the exception, its result is returned. Without a handler the exception flies on.", `class HTTPError(Exception):
    def __init__(self, status):
        self.status = status

class Handlers:
    def __init__(self):
        self.table = {}

    def add(self, key, f):
        self.table[key] = f

    async def handle(self, view, *args):
        try:
            return view(*args)
        except Exception as e:
            return self.table[type(e)](e)`, `class ShopError(Exception): ...
class OutOfStock(ShopError): ...
h = Handlers()
h.add(ShopError, lambda e: ("shop", str(e)))
h.add(404, lambda e: "not found")
h.add(HTTPError, lambda e: e.status)
async def slow(e):
    return "value"
h.add(ValueError, slow)
def raiser(e):
    raise e
async def araiser(e):
    raise e
async def ok(x):
    return x
assert await h.handle(ok, 5) == 5 and await h.handle(lambda: 6) == 6
assert await h.handle(raiser, OutOfStock("lamp")) == ("shop", "lamp"), "search the bases"
assert await h.handle(araiser, OutOfStock("lamp")) == ("shop", "lamp"), "async views too"
assert await h.handle(raiser, HTTPError(404)) == "not found"
assert await h.handle(raiser, HTTPError(403)) == 403
assert await h.handle(raiser, UnicodeError()) == "value", "async handlers must be awaited"
h.add(OutOfStock, lambda e: "nearest")
assert await h.handle(raiser, OutOfStock()) == "nearest"
try:
    await h.handle(raiser, KeyError("k"))
except KeyError:
    pass
else:
    raise AssertionError("no handler: the exception flies on")`, `import inspect

class HTTPError(Exception):
    def __init__(self, status):
        self.status = status

async def resolve(value):
    return await value if inspect.isawaitable(value) else value

class Handlers:
    def __init__(self):
        self.table = {}

    def add(self, key, f):
        self.table[key] = f

    def find(self, e):
        if isinstance(e, HTTPError) and e.status in self.table:
            return self.table[e.status]
        return next((self.table[c] for c in type(e).__mro__ if c in self.table), None)

    async def handle(self, view, *args):
        try:
            return await resolve(view(*args))
        except Exception as e:
            handler = self.find(e)
            if handler is None:
                raise
            return await resolve(handler(e))`],
],
/* == end starlette-internals == */
};
