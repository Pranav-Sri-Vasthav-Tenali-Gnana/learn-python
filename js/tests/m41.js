export default {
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
env = {}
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
print("c")`, ["a b c","b a c","a c b","b c a"], 0, "`time.sleep` does not give up control, so `quick` starts only after it."],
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
};
