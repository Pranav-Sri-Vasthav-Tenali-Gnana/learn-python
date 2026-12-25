import { lesson } from '../mk.js';

export default {
/* == wsgi-deep == */
'wsgi-deep': lesson({
  min: 32,
  learn: ["Explain what WSGI is and which problem it solved","Read an `environ` and call a WSGI app without any server","Use `start_response` and return the body as an iterable of bytes","Write a small framework: request, response, routing, errors","Stream a large body and release resources with `close()`","Say what WSGI cannot do and why ASGI exists"],
  met: ["Input", "Operation", "Result"],
  boxes: [["sock","Server","server","Gunicorn, uWSGI, wsgiref"],["env","environ","doc","one dict per request"],["app","Application","code","app(environ, start_response)"],["body","Body","layers","an iterable of bytes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One function call", h: "What stands between the socket and your view function?", 
      p: ["A browser opens a connection and sends some lines of text: `GET /books/7 HTTP/1.1`, a few headers, an empty line. At the other end you write `def book(request, id)`. Somebody has to read the bytes, cut them into parts, call your function and turn its result into bytes again. In Python two programs share this work: a server such as Gunicorn, and a framework such as Flask or Django. They come from different people and still fit together.",
          "They fit because both follow a small contract with the name WSGI, the Web Server Gateway Interface. It says exactly how the server calls the application, and nothing else. In this lesson we write both sides by hand. You will call an application without a server, just like any other function, and at the end you have a framework in about sixty lines. After that, Flask has few secrets left."],
      c: ["key","WSGI is not a program and not a library. It is an agreement on one function call."], on: ["sock"], o: {"mem":{"l":"One function call","c":["bytes from a socket","server reads, app answers","one call per request"],"hl":[2]}},
      f: [["sock","mem","good","server reads, app answers"]], note: "status and headers via start_response, body as the return value", m: ["bytes from a socket","server reads, app answers","one call per request"] },
    { tag: "THEORY", n: "Why a contract", h: "Which problem did WSGI solve?", 
      p: ["Around the year 2000 each Python framework had its own way to talk to a web server. Whoever chose a framework had chosen the server too, and the other way round. With five frameworks and five servers you need twenty-five adapters. PEP 333 (2003) put one interface in the middle: now each side writes one adapter, ten in total. PEP 3333 (2010) is the version for Python 3, and it is still valid today without changes.",
          "Such an interface is deliberately poor. It knows no request object, no cookies, no routing, because the frameworks would never have agreed on those. It uses only what each Python has: a dict, a callable, an iterable of bytes. The price is that it looks old-fashioned. The gain is that a Flask app from 2012 runs under a server written in 2024, and that a middleware can stand between any two of them."],
      c: ["key","With one common interface, N servers and M frameworks need N + M adapters, not N × M."], on: ["env"], o: {"mem":{"l":"Why a contract","c":["5 servers, 5 frameworks","each one speaks WSGI","10 adapters, not 25"],"hl":[2]}},
      f: [["env","mem","good","each one speaks WSGI"]], note: "PEP 333 (2003)  ->  PEP 3333 (2010), for Python 3", m: ["5 servers, 5 frameworks","each one speaks WSGI","10 adapters, not 25"] },
    { tag: "CONCEPT", n: "The callable", h: "What does the smallest application look like?", 
      p: ["`def app(environ, start_response):` is all that is asked for: a callable with two positional parameters. The first is a dict with everything about the request. The second is a function that the server gives you. You call it once with a status such as `\"200 OK\"` and a list of header pairs, and then you return the body as an iterable of bytes, normally a list with one element: `[b\"hello\"]`.",
          "“Callable” is meant literally. A function works, and so does an object with `__call__`, which is what `Flask(__name__)` and Django’s `get_wsgi_application()` are. The names of the parameters are free, only their position counts. The server imports the object, from `shop:app` for example, keeps it for the whole life of the process and calls it again for each request. So the object is created once, the call happens a million times."],
      c: ["key","`app(environ, start_response)` gives back an iterable of bytes. That is the whole interface."], on: ["app"], o: {"mem":{"l":"The callable","c":["environ, start_response","start_response(\"200 OK\", [...])","[b\"hello\"]"],"hl":[2]}},
      f: [["app","mem","good","start_response(\"200 OK\", [...])"]], note: "def app(environ, start_response): start_response(\"200 OK\", [(\"Content-Type\", \"text/plain\")]); return [b\"hello\"]", m: ["environ, start_response","start_response(\"200 OK\", [...])","[b\"hello\"]"] },
    { tag: "CONCEPT", n: "environ", h: "What is in the dict?", 
      p: ["`environ` is a normal dict, new for each request. The names come from CGI, the way of the 1990s: `REQUEST_METHOD`, `PATH_INFO`, `QUERY_STRING`, `SERVER_NAME`, `SERVER_PORT`. Request headers get the prefix `HTTP_`, capital letters and underscores, so `X-Request-Id` becomes `HTTP_X_REQUEST_ID`. Two are exceptions without a prefix: `CONTENT_TYPE` and `CONTENT_LENGTH`. The keys with `wsgi.` in front come from the server itself, such as `wsgi.url_scheme` or `wsgi.errors`.",
          "The body is not in the dict as text. Under `wsgi.input` there is an object like a file, and you read from it when you want to. This is wise, since a body may have two gigabytes. A detail with consequences: `-` and `_` both become `_`, so `X-User` and `X_User` end up under the same key. An attacker can use this to slip in a header that a proxy should have removed. That is why nginx drops headers with underscores by default."],
      c: ["key","Header `X-Request-Id` → key `HTTP_X_REQUEST_ID`. Only `CONTENT_TYPE` and `CONTENT_LENGTH` have no prefix."], on: ["env"], o: {"mem":{"l":"environ","c":["X-Request-Id: 42","upper case, _ for -, HTTP_ in front","environ[\"HTTP_X_REQUEST_ID\"]"],"hl":[2]}},
      f: [["env","mem","good","upper case, _ for -, HTTP_ in front"]], note: "environ[\"PATH_INFO\"], environ[\"QUERY_STRING\"], environ[\"wsgi.input\"]", m: ["X-Request-Id: 42","upper case, _ for -, HTTP_ in front","environ[\"HTTP_X_REQUEST_ID\"]"],
      table: [["Request","Key in environ"],["`POST`","`REQUEST_METHOD`"],["`/books/7`","`PATH_INFO` (already unquoted)"],["`?page=2`","`QUERY_STRING` (raw, without `?`)"],["`Host: shop.test`","`HTTP_HOST`"],["`Content-Length: 12`","`CONTENT_LENGTH`, a str"]] },
    { tag: "CONCEPT", n: "Without a server", h: "How do you call an application in a test?", 
      p: ["Since it is only a function, you call it. You need a dict and a small `start_response` that remembers what it gets. The standard library helps: `wsgiref.util.setup_testing_defaults(environ)` fills in all the keys that the standard asks for, with sensible values. After that, `b\"\".join(app(environ, start_response))` is the body. No port, no thread, no waiting: such a test takes a few microseconds.",
          "All test clients of the frameworks do just this. `app.test_client().get(\"/\")` in Flask builds an environ, calls the app and wraps the result in a response object. That also explains what these tests do not see: timeouts, the number of workers, headers that the proxy adds. To check whether your own app or middleware respects the contract, wrap it in `wsgiref.validate.validator(app)`. It raises an AssertionError at each violation, for example if a header value is not a str."],
      c: ["key","A test client is a function that builds an environ and calls your app."], on: ["app"], o: {"mem":{"l":"Without a server","c":["{\"PATH_INFO\": \"/\"}","setup_testing_defaults fills in the rest","app(environ, sr) in a plain test"],"hl":[2]}},
      f: [["app","mem","good","setup_testing_defaults fills in the rest"]], note: "body = b\"\".join(app(environ, start_response))", m: ["{\"PATH_INFO\": \"/\"}","setup_testing_defaults fills in the rest","app(environ, sr) in a plain test"] },
    { tag: "PROBLEM", n: "Bytes and strings", h: "Why does “é” in the path look like “Ã©”?", 
      p: ["HTTP carries bytes, but the values in `environ` are str. PEP 3333 needed a rule that can never fail, and it chose Latin-1: each byte becomes the character with the same number. If the browser sends `/caf%C3%A9`, the server unquotes it to the bytes `C3 A9` and writes two characters into `PATH_INFO`: “Ã©”. Nothing is lost, but it is not readable yet. The specification calls this a “native string”.",
          "You get the real text with `path.encode(\"latin-1\").decode(\"utf-8\")`: back to the bytes, then decode correctly. Every framework does it for you, and you notice it only in your own middleware or on reading logs. In the other direction the same rule is valid: status and header values are str whose characters must all fit into Latin-1. The body is different, there only bytes are allowed. `return [\"hello\"]` is an error, and `return \"hello\"` as well."],
      c: ["warn","Text in `environ` was decoded with Latin-1. Bring it back to bytes before you read it as UTF-8."], bad: ["env"], o: {"mem":{"l":"Bytes and strings","c":["%C3%A9","Latin-1: two characters “Ã©”","encode(\"latin-1\").decode(\"utf-8\") = \"é\""],"hl":[2]}},
      f: [["env","mem","bad","Latin-1: two characters “Ã©”"]], note: "path = environ[\"PATH_INFO\"].encode(\"latin-1\").decode(\"utf-8\")", m: ["%C3%A9","Latin-1: two characters “Ã©”","encode(\"latin-1\").decode(\"utf-8\") = \"é\""] },
    { tag: "CONCEPT", n: "Reading the body", h: "How much may you read from wsgi.input?", 
      p: ["`environ[\"wsgi.input\"].read(n)` gives you up to n bytes of the body. How many are there? The header `Content-Length` says so, as a str in `CONTENT_LENGTH`, which can be missing or empty. So `n = int(environ.get(\"CONTENT_LENGTH\") or 0)`. If you simply write `read()` without a number, some servers wait for the end of the connection, and the end does not come, since the browser keeps it open for the next request. Your worker hangs.",
          "The number is written by the client, so do not trust it. Set an upper limit and answer 413 if it is larger, before you read. And the stream can be read only once: if a middleware reads the body for a log, the application finds nothing. Then the middleware has to put a new object back, `environ[\"wsgi.input\"] = io.BytesIO(data)`. JSON comes last: `json.loads(data)`, and a ValueError there means 400, not 500."],
      c: ["warn","Never call `read()` without a limit, and remember that the stream can be read only once."], on: ["env"], o: {"mem":{"l":"Reading the body","c":["CONTENT_LENGTH = \"18\"","check the limit, then read(18)","b'{\"title\": \"Dune\"}\\n'"],"hl":[2]}},
      f: [["env","mem","good","check the limit, then read(18)"]], note: "n = int(environ.get(\"CONTENT_LENGTH\") or 0)", m: ["CONTENT_LENGTH = \"18\"","check the limit, then read(18)","b'{\"title\": \"Dune\"}\\n'"] },
    { tag: "CONCEPT", n: "start_response", h: "Why is the status not part of the return value?", 
      p: ["The server hands you a function, and you call it with status, headers and possibly `exc_info`. It looks roundabout, but it has a reason: old CGI programs wrote directly to the output, so `start_response` returns a `write` function for them. New code should not use it. The important rule: status and headers must be known before the first byte of the body goes out. The server sends them only when the first non-empty part comes.",
          "So there is a window in which you can change your mind. If something breaks after `start_response(\"200 OK\", …)` but before the first bytes, you call it again with `exc_info=sys.exc_info()` and status 500, and the server replaces the headers. If the first bytes are already out, it raises your exception again, and the connection breaks off. The client then sees a 200 with half a body. This is a law of HTTP and not of Python: what is sent cannot be taken back."],
      c: ["key","Headers go out together with the first piece of the body. Until then an error can still become a 500."], on: ["body"], o: {"mem":{"l":"start_response","c":["start_response(\"200 OK\", …)","nothing is sent yet","a second call with exc_info replaces it"],"hl":[2]}},
      f: [["body","mem","good","nothing is sent yet"]], note: "start_response(\"500 Internal Server Error\", headers, sys.exc_info())", m: ["start_response(\"200 OK\", …)","nothing is sent yet","a second call with exc_info replaces it"] },
    { tag: "CONCEPT", n: "Streaming", h: "How do you send a file with 2 GB?", 
      p: ["The return value is an iterable, not necessarily a list. The server goes through it and sends each piece at once. A generator that reads 64 KB, yields it and reads on needs 64 KB of memory for a file of any size. A list with one big bytes object needs everything at once, times the number of parallel requests. The wrong way is a plain `bytes` object: it is iterable too, but gives single numbers, so `return b\"hello\"` breaks.",
          "A generator has a catch. Its code runs only when the server takes the first piece, and that is after your function has ended. A `with open(…)` around the `return` would have closed the file already. The clean solution is in the contract: if the returned object has a method `close()`, the server calls it at the end, even when the client has gone away. A generator has `close()`, and it triggers your `finally`."],
      c: ["key","Return pieces, not the whole. The server calls `close()` on your iterable, whatever happens."], on: ["body"], o: {"mem":{"l":"Streaming","c":["a file of 2 GB","yield 64 KB at a time","memory stays at 64 KB"],"hl":[2]}},
      f: [["body","mem","good","yield 64 KB at a time"]], note: "try: yield from iter(lambda: f.read(65536), b\"\")   finally: f.close()", m: ["a file of 2 GB","yield 64 KB at a time","memory stays at 64 KB"] },
    { tag: "SOLUTION", n: "A framework in 60 lines", h: "What does a framework add to the contract?", 
      p: ["Four things. A `Request` that turns the dict into something pleasant: `request.path`, `request.query`, `request.json()`. A `Response` with status, headers and body that knows how to call `start_response`. A table of routes: `@app.route(\"GET\", \"/books/<int:id>\")` converts the pattern into a regular expression and stores it with the function. And a central place for errors: `HTTPError(404)` becomes a decent answer, all other exceptions a 500 with an entry in the log.",
          "The heart is `__call__`: build the request, find the route, call the view, turn its result into a Response, and hand that over. The first program below does all this. Note how the response is itself a WSGI application: `return response(environ, start_response)`. Werkzeug, the library under Flask, does the same. It makes composition simple, since each part speaks the same language."],
      c: ["key","Framework = Request + Response + routes + error handling around one `__call__`."], on: ["app"], o: {"mem":{"l":"A framework in 60 lines","c":["GET /books/7","regex matches, view(request, id=7)","Response -> start_response + body"],"hl":[2]}},
      f: [["app","mem","good","regex matches, view(request, id=7)"]], note: "def __call__(self, environ, start_response): return self.handle(Request(environ))(environ, start_response)", m: ["GET /books/7","regex matches, view(request, id=7)","Response -> start_response + body"] },
    { tag: "CASE", n: "The server side", h: "What does the other half of the contract do?", 
      p: ["A server listens on a socket, reads the request and fills the dict. Then it calls `result = app(environ, start_response)` and goes through `result`: before the first non-empty piece it writes the status line and headers, then the piece. At the end it calls `close()` if there is one. If the application gave no `Content-Length`, the server must mark the end in another way, with chunked encoding or by closing the connection.",
          "`wsgiref.simple_server.make_server(\"\", 8000, app).serve_forever()` is such a server in the standard library. It handles one request at a time and is meant for trying things out. `wsgiref.handlers.SimpleHandler` does the same without a socket, with files as input and output, and the second program uses it to show you the raw answer. Two entries in the dict tell the application how it is run: `wsgi.multithread` and `wsgi.multiprocess`."],
      c: ["warn","`wsgiref` is for learning and testing. In production you use Gunicorn or another real server."], on: ["sock"], o: {"mem":{"l":"The server side","c":["result = app(environ, sr)","headers with the first piece, then close()","bytes on the socket"],"hl":[2]}},
      f: [["sock","mem","good","headers with the first piece, then close()"]], note: "make_server(\"\", 8000, app).serve_forever()", m: ["result = app(environ, sr)","headers with the first piece, then close()","bytes on the socket"] },
    { tag: "TRADE-OFF", n: "The limits", h: "What can WSGI not do?", 
      p: ["One call is one request, and for its whole duration it occupies a thread or a process. If your view waits two seconds for another service, the worker waits too. With eight workers, eight slow requests are enough and the ninth stands in the queue. Threads help up to some hundreds. For ten thousand open connections, such as a chat or a live display, the model is not made.",
          "The second limit is the form. A request goes in, a response comes out, then the call is over. A WebSocket, where both sides speak whenever they like, has no place there: there is no function to receive a second message. Nor is there an event for “the client has gone”. ASGI replaces the one call by two channels, `receive` and `send`, and is asynchronous. But WSGI is not outdated by this: for classic pages and database work it is simple, well understood and fast enough."],
      c: ["key","One request occupies one worker until the last byte. WebSockets do not fit into a single call."], bad: ["sock"], o: {"mem":{"l":"The limits","c":["8 workers, 8 calls of 2 s each","all are waiting","request 9 stands in the queue"],"hl":[2]}},
      f: [["sock","mem","bad","all are waiting"]], note: "WSGI: response = app(request)      ASGI: await app(scope, receive, send)", m: ["8 workers, 8 calls of 2 s each","all are waiting","request 9 stands in the queue"] },
    { tag: "INTERVIEW", n: "Tell it in two minutes", h: "How do you explain a request from socket to view?", 
      p: ["A good answer follows the way of the data. “nginx takes the connection and passes it to Gunicorn. A worker process reads the request, builds the environ and calls the WSGI callable, which it imported at the start. The framework makes a request object, middleware runs from outside to inside, the router selects the view. The response calls `start_response` and returns an iterable. The worker sends the headers with the first piece and calls `close()`.”",
          "Then come the typical follow-ups. “Is `Flask(__name__)` created per request?” No, once per process; that is why global state in it is shared between threads. “Where does streaming end?” When the iterable is exhausted or the client goes. “Why can an error in a generator no longer become a 500?” Because the headers have left already. “How do you test it without a port?” By calling the function. Each answer comes from the one line of the contract."],
      c: ["key","Follow the data: socket → environ → callable → router → view → iterable → socket."], on: ["app"], o: {"mem":{"l":"Tell it in two minutes","c":["“What does Gunicorn do?”","parses, builds environ, calls app","never knows your routes"],"hl":[2]}},
      f: [["app","mem","good","parses, builds environ, calls app"]], note: "gunicorn shop:app   # imports shop, takes the attribute app", m: ["“What does Gunicorn do?”","parses, builds environ, calls app","never knows your routes"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The server calls `app(environ, start_response)` once per request. The dict describes the request with CGI names, the body waits in `wsgi.input`. You call `start_response` with a status such as `\"200 OK\"` and a list of str pairs, and you return pieces of bytes. The server sends the headers with the first piece and calls `close()` at the end, whatever has happened before.",
          "Keep the traps in mind too: Latin-1 for text in the dict, never `read()` without a limit, no `str` in the body, no `with` around a generator that is read later. And remember the limit of the model: a worker is busy until the last byte has gone. If you know this, you can read any framework, write a middleware of your own and explain strange errors in production."],
      c: ["key","Two parameters, one iterable of bytes. Everything else is comfort on top."], on: ["body"], o: {"mem":{"l":"The rules","c":["environ + start_response","status, headers, pieces of bytes","close() at the end"],"hl":[2]}},
      f: [["body","mem","good","status, headers, pieces of bytes"]], note: "validator(app) from wsgiref.validate checks the contract", m: ["environ + start_response","status, headers, pieces of bytes","close() at the end"],
      table: [["Rule","Trap"],["header → `HTTP_…`","not for `CONTENT_TYPE` and `CONTENT_LENGTH`"],["text is Latin-1","“é” appears as “Ã©”"],["read with a limit","`read()` can hang"],["body = iterable of bytes","`\"hello\"` and `b\"hello\"` are both wrong"],["`close()` is always called","a `with` around `return gen()` closes too early"]] },
  ],
  code: { title: 'PYTHON', name: "mini_framework.py", src: `import json, re
from http import HTTPStatus
from urllib.parse import parse_qs
from wsgiref.util import setup_testing_defaults

class HTTPError(Exception):
    pass

class Request:
    def __init__(self, environ):
        self.environ = environ
        self.method = environ["REQUEST_METHOD"]
        self.path = environ["PATH_INFO"].encode("latin-1").decode("utf-8")
        self.query = parse_qs(environ["QUERY_STRING"])

class Response:                                          # is a WSGI application itself
    def __init__(self, data, status=200):
        self.body = json.dumps(data).encode()
        self.status = f"{status} {HTTPStatus(status).phrase}"

    def __call__(self, environ, start_response):
        start_response(self.status, [("Content-Type", "application/json"),
                                     ("Content-Length", str(len(self.body)))])
        return [self.body]

class App:
    def __init__(self):
        self.routes = []

    def route(self, method, pattern):                    # "/books/<id>" -> a regular expression
        regex = re.compile(re.sub(r"<(\\w+)>", r"(?P<\\1>[^/]+)", pattern))
        def add(view):
            self.routes.append((method, regex, view))
            return view
        return add

    def handle(self, request):
        known = False
        for method, regex, view in self.routes:
            if m := regex.fullmatch(request.path):
                known = True
                if method == request.method:
                    return Response(view(request, **m.groupdict()))
        raise HTTPError(405 if known else 404)

    def __call__(self, environ, start_response):
        try:
            response = self.handle(Request(environ))
        except HTTPError as e:
            response = Response({"error": HTTPStatus(e.args[0]).phrase}, e.args[0])
        except Exception:                                # and an entry in the log
            response = Response({"error": "Internal Server Error"}, 500)
        return response(environ, start_response)

app = App()

@app.route("GET", "/books/<id>")
def book(request, id):
    return {"id": int(id), "lang": request.query.get("lang", ["en"])[0]}

def call(method, path, query=""):                        # a tiny test client
    environ = {"REQUEST_METHOD": method, "PATH_INFO": path, "QUERY_STRING": query}
    setup_testing_defaults(environ)
    seen = []
    body = b"".join(app(environ, lambda status, headers: seen.append(status)))
    print(f"{method:4} {path:8} {seen[0]:25} {body.decode()}")

call("GET", "/books/7", "lang=de")
call("GET", "/nothing")
call("POST", "/books/7")
call("GET", "/books/x")                                  # int("x") raises inside the view`, out: `GET  /books/7 200 OK                    {"id": 7, "lang": "de"}
GET  /nothing 404 Not Found             {"error": "Not Found"}
POST /books/7 405 Method Not Allowed    {"error": "Method Not Allowed"}
GET  /books/x 500 Internal Server Error {"error": "Internal Server Error"}
` },
  codes: [{ title: 'PYTHON', name: "raw_answer.py", src: `import io
from wsgiref.handlers import SimpleHandler
from wsgiref.util import setup_testing_defaults

class Lines:                                             # an iterable with close()
    def __init__(self, n):
        self.n = n
    def __iter__(self):
        for i in range(self.n):
            print("  app: makes piece", i)
            yield f"line {i}\\n".encode()
    def close(self):
        print("  server called close()")

def app(environ, start_response):
    print("  app: called with", environ["PATH_INFO"], repr(environ["HTTP_X_USER"]))
    start_response("200 OK", [("Content-Type", "text/plain")])
    return Lines(3)

class Handler(SimpleHandler):                            # the server side, without a socket
    origin_server = False                                # as in CGI: "Status:" instead of "HTTP/1.1"
    def _write(self, data):
        print("  server sends", data)

environ = {"PATH_INFO": "/log", "HTTP_X_USER": "ann"}
setup_testing_defaults(environ)
Handler(io.BytesIO(), io.BytesIO(), io.StringIO(), environ).run(app)

# text in environ: bytes that were decoded with Latin-1
path = b"/caf\\xc3\\xa9".decode("latin-1")
print(len(path), ascii(path), path.encode("latin-1").decode("utf-8"))`, out: `  app: called with /log 'ann'
  app: makes piece 0
  server sends b'Status: 200 OK\\r\\n'
  server sends b'Content-Type: text/plain\\r\\n\\r\\n'
  server sends b'line 0\\n'
  app: makes piece 1
  server sends b'line 1\\n'
  app: makes piece 2
  server sends b'line 2\\n'
  server called close()
6 '/caf\\xc3\\xa9' /café
` }],
  quiz: [["What does a WSGI application return?",["A str with the whole response","An iterable of bytes","A tuple of status, headers and body"],1,"Status and headers go through `start_response`, the body is the return value."],["Under which key do you find the header `X-Request-Id`?",["`environ[\"X-Request-Id\"]`","`environ[\"headers\"][\"x-request-id\"]`","`environ[\"HTTP_X_REQUEST_ID\"]`"],2,"Capital letters, `_` instead of `-`, and `HTTP_` in front."],["When does the server send status and headers?",["With the first non-empty piece of the body","As soon as `start_response` is called","When the application has ended"],0,"Until then a second call with `exc_info` can still turn the answer into a 500."]],
  cheat: ["`app(environ, start_response)` → iterable of bytes. PEP 3333.","`start_response(\"200 OK\", [(\"Content-Type\", \"text/plain\")])`: str pairs, once.","Header `X-User` → `HTTP_X_USER`; `CONTENT_TYPE`, `CONTENT_LENGTH` have no prefix.","Text in environ: `.encode(\"latin-1\").decode(\"utf-8\")`.","Body: `environ[\"wsgi.input\"].read(int(environ.get(\"CONTENT_LENGTH\") or 0))`, with an upper limit.","Large answers: a generator with `try/finally`. The server calls `close()`.","Test: `setup_testing_defaults(environ)`, then call the app. `wsgiref.validate.validator` checks it.","Limit: one request occupies one worker, no WebSockets."],
}),
/* == end wsgi-deep == */
/* == asgi-deep == */
'asgi-deep': lesson({
  min: 32,
  learn: ["Explain the three parameters `scope`, `receive` and `send`","Answer an HTTP request with the two messages of a response","Read a body that arrives in several pieces, with a limit","Handle startup and shutdown through the `lifespan` protocol","Speak WebSocket by hand: accept, receive, send, close","Notice a client that has gone, and test an app without a server"],
  met: ["Input", "Operation", "Result"],
  boxes: [["srv","Server","server","Uvicorn, Hypercorn, Granian"],["scope","scope","doc","what kind of connection"],["chan","receive / send","link","messages in both directions"],["app","Application","code","async def app(...)"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A conversation, not a call", h: "What if both sides want to speak several times?", 
      p: ["A shop wants to show the state of an order live. The browser opens a WebSocket, the server reports “paid”, “packed”, “sent” whenever something happens, and the customer may send a question in between. With WSGI this is impossible: one call takes one request and returns one response. There is no way to receive a second message, and a thread would be occupied for the whole time the window is open.",
          "ASGI, the Asynchronous Server Gateway Interface, solves both. The application is a coroutine, so waiting costs almost nothing. And in place of a return value it gets two channels: `await receive()` gives the next event from the client, `await send(…)` sends one to it. In this lesson we use them by hand for HTTP, for startup and shutdown, and for WebSockets. FastAPI and Starlette do nothing else inside."],
      c: ["key","WSGI: one call, one answer. ASGI: a coroutine with two channels that lives as long as the connection."], on: ["chan"], o: {"mem":{"l":"A conversation, not a call","c":["an open WebSocket","receive() and send(), as often as needed","one coroutine per connection"],"hl":[2]}},
      f: [["chan","mem","good","receive() and send(), as often as needed"]], note: "async def app(scope, receive, send): ...", m: ["an open WebSocket","receive() and send(), as often as needed","one coroutine per connection"] },
    { tag: "THEORY", n: "Where it comes from", h: "Who defines ASGI, and who uses it?", 
      p: ["ASGI came out of Django Channels, around 2016 to 2018, when Django needed WebSockets. It was then separated from Django and is now a specification of its own, at asgi.readthedocs.io, in version 3. It is not a PEP and not in the standard library. The servers are Uvicorn, Hypercorn, Daphne and Granian. The applications are written with Starlette, FastAPI, Django (`get_asgi_application()`), Litestar and others.",
          "The idea is the same as with WSGI: a common interface in the middle, so that servers and frameworks can be combined freely. What is new is that everything is an event, written as a plain dict with a key `type`. `http.request`, `websocket.receive` and `lifespan.startup` are such types. A new protocol therefore needs no new kind of function, only new types of events. And since dicts can be printed, you can watch the whole traffic with two lines of code."],
      c: ["key","ASGI describes a connection as a sequence of dicts, each one with a `type`."], on: ["srv"], o: {"mem":{"l":"Where it comes from","c":["http, websocket, lifespan","one form for all of them","{\"type\": \"http.request\", ...}"],"hl":[2]}},
      f: [["srv","mem","good","one form for all of them"]], note: "uvicorn shop:app      # imports shop, takes app", m: ["http, websocket, lifespan","one form for all of them","{\"type\": \"http.request\", ...}"] },
    { tag: "CONCEPT", n: "scope", h: "What do you know at the beginning?", 
      p: ["`scope` is a dict that describes the connection and does not change. `scope[\"type\"]` comes first: `\"http\"`, `\"websocket\"` or `\"lifespan\"`. For HTTP there are `method`, `path`, `query_string`, `headers`, `client` and `scheme`. A decision by `type` is the first line of each application, and an unknown type should raise an error, so that the server learns that you do not support it.",
          "Pay attention to the types of the values. `path` is a str, already unquoted and decoded with UTF-8, so the Latin-1 dance of WSGI is gone. `query_string` is bytes, and `headers` is a list of pairs of bytes, the names in small letters: `[(b\"host\", b\"shop.test\")]`. It is a list since a header such as `cookie` may appear twice. `dict(scope[\"headers\"])` is short, but with two equal names only the last survives."],
      c: ["key","`path` is str, `query_string` and `headers` are bytes, header names are in small letters."], on: ["scope"], o: {"mem":{"l":"scope","c":["GET /orders?id=7","scope[\"type\"] == \"http\"","path \"/orders\", query_string b\"id=7\""],"hl":[2]}},
      f: [["scope","mem","good","scope[\"type\"] == \"http\""]], note: "headers = dict(scope[\"headers\"]);  headers.get(b\"authorization\")", m: ["GET /orders?id=7","scope[\"type\"] == \"http\"","path \"/orders\", query_string b\"id=7\""],
      table: [["Key","Example","Type"],["`type`","`\"http\"`","str"],["`method`","`\"GET\"`, capital letters","str"],["`path`","`\"/café\"`, decoded","str"],["`query_string`","`b\"id=7\"`","bytes"],["`headers`","`[(b\"host\", b\"shop.test\")]`","list of bytes pairs"],["`client`","`(\"10.0.0.5\", 50212)` or None","host and port"]] },
    { tag: "CONCEPT", n: "Send a response", h: "Which two messages make a response?", 
      p: ["First `{\"type\": \"http.response.start\", \"status\": 200, \"headers\": [...]}`. Second `{\"type\": \"http.response.body\", \"body\": b\"...\"}`. The status is an int here, not a text such as “200 OK”, and the headers are bytes again. The first message by itself sends nothing yet: like in WSGI the server waits for the first body, so that an error in between can still become a 500.",
          "If the body comes in pieces, each message carries `\"more_body\": True`, and the last one leaves it out or sets it to False. Only then is the response finished. If you forget this last message, the server reports “ASGI callable returned without completing response”, and the client gets an incomplete answer. If you send the start twice, the server raises an error too. The order is a small state machine: start, then bodies, then done."],
      c: ["key","One start, then one or more bodies. The body without `more_body` ends the response."], on: ["chan"], o: {"mem":{"l":"Send a response","c":["start(200), body(b\"hi\")","the last body has no more_body","response complete"],"hl":[2]}},
      f: [["chan","mem","good","the last body has no more_body"]], note: "await send({\"type\": \"http.response.body\", \"body\": b\"part 1\", \"more_body\": True})", m: ["start(200), body(b\"hi\")","the last body has no more_body","response complete"] },
    { tag: "CONCEPT", n: "Receive a body", h: "Why does the body come in several messages?", 
      p: ["Because it does so on the network. A large upload arrives in many packets, and the server hands on what it has: `{\"type\": \"http.request\", \"body\": b\"...\", \"more_body\": True}`. You collect the pieces in a loop until `more_body` is missing or False. For a small request you get one message with everything, and on your laptop it is always like this. So the code that takes only the first message works in all tests and breaks in production, with cut-off JSON.",
          "While you wait in `await receive()`, other coroutines run. This is the difference from `wsgi.input.read()`, which blocks a whole thread for a slow client. The limit must still be there: count the bytes in the loop and stop with 413 as soon as there are too many. `Content-Length` alone is not enough, because a body with chunked encoding has none. And each message arrives only once, exactly as with the stream in WSGI."],
      c: ["warn","One `receive()` is not the whole body. Loop until `more_body` is False."], on: ["chan"], o: {"mem":{"l":"Receive a body","c":["b'{\"na', b'me\": 1}'","join until more_body is False","b'{\"name\": 1}'"],"hl":[2]}},
      f: [["chan","mem","good","join until more_body is False"]], note: "while more: m = await receive(); body += m.get(\"body\", b\"\"); more = m.get(\"more_body\", False)", m: ["b'{\"na', b'me\": 1}'","join until more_body is False","b'{\"name\": 1}'"] },
    { tag: "PROBLEM", n: "A blocking call", h: "Why do all users wait for one?", 
      p: ["An ASGI server normally runs all connections of a process in one thread, on one event loop. As long as each coroutine waits with `await`, this works for thousands. But one `time.sleep(2)`, one `requests.get(…)` or a big calculation blocks the loop: nobody else can receive or send during that time, not even the answer to the health check. With WSGI, the same mistake would have blocked only one of many workers.",
          "So asynchronous code has a condition: everything below must be asynchronous too, or be moved to a thread with `await asyncio.to_thread(f, x)`. Frameworks do this for you if your view is a plain `def`: Starlette and FastAPI put it into a thread pool. The most expensive variant is therefore `async def` with a blocking database driver inside. It looks modern and is slower than the old code under WSGI, because all users share one queue."],
      c: ["warn","A blocking call in `async def` stops all connections of the process, not only its own."], bad: ["app"], o: {"mem":{"l":"A blocking call","c":["time.sleep(2) in one view","the event loop stands still","everybody waits 2 s"],"hl":[2]}},
      f: [["app","mem","bad","the event loop stands still"]], note: "rows = await asyncio.to_thread(old_driver.query, sql)", m: ["time.sleep(2) in one view","the event loop stands still","everybody waits 2 s"] },
    { tag: "CONCEPT", n: "lifespan", h: "Where do you open the database pool?", 
      p: ["A pool of connections should be opened once, before the first request, and closed at the end. For this the server calls the application one extra time, with `scope[\"type\"] == \"lifespan\"`, and this call lives as long as the process. You receive `lifespan.startup`, open your resources and send `lifespan.startup.complete`. Only then does the server accept connections. Then you wait in `receive()` until `lifespan.shutdown` comes, clean up and answer with `lifespan.shutdown.complete`.",
          "If the start fails, send `lifespan.startup.failed` with a message, and the server ends instead of accepting requests without a database. In Starlette and FastAPI you write the same thing as an async context manager: before the `yield` is startup, after it shutdown. With several workers each process has its own lifespan. So it is the right place for a pool, and the wrong one for migrations: with four workers they would run four times at once."],
      c: ["key","Lifespan is one extra call per process: startup, wait, shutdown."], on: ["scope"], o: {"mem":{"l":"lifespan","c":["lifespan.startup","open the pool, send startup.complete","then the first request comes"],"hl":[2]}},
      f: [["scope","mem","good","open the pool, send startup.complete"]], note: "@asynccontextmanager  async def lifespan(app): pool = await connect(); yield {\"pool\": pool}; await pool.close()", m: ["lifespan.startup","open the pool, send startup.complete","then the first request comes"] },
    { tag: "CONCEPT", n: "WebSocket", h: "How does a conversation look?", 
      p: ["The scope has the type `\"websocket\"`. The first event is `websocket.connect`: the browser asks. You check the login and the `origin` header, and answer with `websocket.accept`, or refuse with `websocket.close`. After that both sides may speak at any time: `websocket.receive` brings `text` or `bytes`, `websocket.send` sends one of the two. When the browser leaves, `websocket.disconnect` with a code arrives, for example 1001 for “going away”.",
          "The simple form is a loop: receive, answer, receive. But a live display must send although the client says nothing. Then you need two tasks at the same time, one that receives and one that takes messages from a queue and sends them. If one ends, the other must be cancelled, and that is what a `TaskGroup` is good at. Browsers do not restrict WebSockets to their own origin, so you must check `origin` yourself."],
      c: ["key","connect → accept, then receive and send in any order, at the end disconnect."], on: ["chan"], o: {"mem":{"l":"WebSocket","c":["websocket.receive \"ping\"","await send({\"type\": \"websocket.send\", ...})","the client reads \"pong\""],"hl":[2]}},
      f: [["chan","mem","good","await send({\"type\": \"websocket.send\", ...})"]], note: "await send({\"type\": \"websocket.accept\"})", m: ["websocket.receive \"ping\"","await send({\"type\": \"websocket.send\", ...})","the client reads \"pong\""] },
    { tag: "CONCEPT", n: "The client leaves", h: "How do you notice that nobody is listening?", 
      p: ["A user starts a report that takes thirty seconds and closes the window after two. In WSGI you would find out only when writing. In ASGI there is an event: after the body has been read completely, the next `await receive()` waits, and returns `{\"type\": \"http.disconnect\"}` as soon as the client has gone. So a second task can wait for exactly this and cancel the expensive work.",
          "For a stream, for example the answer of a language model, this saves real money. Starlette does it in its `StreamingResponse`: a second task listens for the disconnect, and with newer servers `send` itself raises an OSError. Your generator then gets a `CancelledError`, or `GeneratorExit` at the `yield`. So put everything that must be released into `finally`. And be careful with an order or a payment: it must not be stopped halfway merely because a browser window was closed."],
      c: ["key","After the body, `receive()` waits for `http.disconnect`. Use it to cancel useless work."], on: ["chan"], o: {"mem":{"l":"The client leaves","c":["http.disconnect","cancel the task that calculates","CancelledError, finally cleans up"],"hl":[2]}},
      f: [["chan","mem","good","cancel the task that calculates"]], note: "if (await receive())[\"type\"] == \"http.disconnect\": task.cancel()", m: ["http.disconnect","cancel the task that calculates","CancelledError, finally cleans up"] },
    { tag: "SOLUTION", n: "Without a server", h: "How do you test an ASGI app?", 
      p: ["You play the server. `scope` is a dict that you write yourself, `receive` is a small coroutine that returns prepared events, and `send` puts the messages into a list. Then `await app(scope, receive, send)`, and you look at the list. The first program does this for HTTP, lifespan and WebSocket. You see every message, and nothing is hidden by a framework.",
          "In a project you take a finished client: `TestClient` from Starlette, or HTTPX with `ASGITransport(app=app)`. Both build the same three things and do not open a port. One difference matters: `httpx.ASGITransport` does not trigger the lifespan. If your pool is opened there, the test fails with a strange AttributeError. Starlette’s `TestClient` starts the lifespan only as a context manager, `with TestClient(app) as client:`."],
      c: ["key","A dict, a function that gives events, a list that collects: this is a test server."], on: ["app"], o: {"mem":{"l":"Without a server","c":["scope, prepared events","await app(scope, receive, sent.append)","a list of messages to compare"],"hl":[2]}},
      f: [["app","mem","good","await app(scope, receive, sent.append)"]], note: "transport = httpx.ASGITransport(app=app)      # no lifespan!", m: ["scope, prepared events","await app(scope, receive, sent.append)","a list of messages to compare"] },
    { tag: "CASE", n: "Down to one line", h: "What does Starlette make of this?", 
      p: ["`Request(scope, receive)` wraps the two incoming parts: `request.headers`, `await request.body()` with the loop from above, `request.client`. A `Response` is itself an ASGI application: `await response(scope, receive, send)` sends the two messages. That is why a middleware, a router, a mounted sub-application and a response can all stand in the same place. Each has the same signature and calls the next one.",
          "The router compares `scope[\"path\"]` and writes `path_params` into a copy of the scope. This is the usual way to pass something on: `scope[\"user\"] = user`, or `state` for what the lifespan has opened. FastAPI adds the reading of type hints, validation with Pydantic and the documentation. If you have understood this lesson, you can read the source code of Starlette. It is astonishingly short."],
      c: ["key","In ASGI everything is an application: middleware, router, sub-app and even the response."], on: ["app"], o: {"mem":{"l":"Down to one line","c":["scope + receive","Request: comfort for reading","Response: comfort for send"],"hl":[2]}},
      f: [["app","mem","good","Request: comfort for reading"]], note: "await Response(\"hi\", 200)(scope, receive, send)", m: ["scope + receive","Request: comfort for reading","Response: comfort for send"] },
    { tag: "TRADE-OFF", n: "WSGI or ASGI", h: "Which one should a new project take?", 
      p: ["ASGI is worth it if a request mostly waits: many calls to other services, streaming answers, WebSockets, thousands of open connections. A single process then does the work of hundreds of threads. It gains nothing if the work is calculation, since one core remains one core, and nothing if the database driver blocks. A typical page with three fast queries is about equally fast in both worlds.",
          "The costs are real. Every library must be asynchronous, a blocking call hurts everybody, tracebacks get longer, and testing needs an event loop. An existing Flask project with a proxy in front is not “legacy” for that reason. The two can also be mixed: `WsgiToAsgi` from asgiref or `a2wsgi` puts an old application under an ASGI server, where each request then takes a thread again. Django runs under both."],
      c: ["key","Many waiting connections: ASGI. Classic pages and blocking libraries: WSGI is fine."], on: ["srv"], o: {"mem":{"l":"WSGI or ASGI","c":["5,000 open WebSockets","one coroutine each","impossible with 5,000 threads in practice"],"hl":[2]}},
      f: [["srv","mem","good","one coroutine each"]], note: "from asgiref.wsgi import WsgiToAsgi;  asgi_app = WsgiToAsgi(flask_app)", m: ["5,000 open WebSockets","one coroutine each","impossible with 5,000 threads in practice"] },
    { tag: "INTERVIEW", n: "Compare the two", h: "What is the short answer with substance?", 
      p: ["“WSGI is a synchronous call per request: dict in, iterable out. ASGI is a coroutine per connection with a scope and two channels for events. That is why ASGI can do WebSockets, notices disconnects and has a lifespan. The price is that nothing may block the loop.” This is thirty seconds, and it names the mechanism, the consequence and the cost.",
          "Follow-ups that are liked: “Is ASGI faster?” Not for a single request; it handles more waiting connections per process. “What happens with `def` in FastAPI?” It runs in a thread pool, so the loop stays free. “Where do you open a pool?” In the lifespan, once per process. “How do you stop work for a client that has gone?” Wait for `http.disconnect` and cancel the task. And “what is in `send`?” A dict with a `type`, so not bytes."],
      c: ["key","Mechanism, consequence, price: coroutine and channels, WebSockets, nothing may block."], on: ["app"], o: {"mem":{"l":"Compare the two","c":["“Is ASGI faster?”","not for one request","more waiting connections per process"],"hl":[2]}},
      f: [["app","mem","good","not for one request"]], note: "def view(): ... runs in a thread, async def view(): ... on the loop", m: ["“Is ASGI faster?”","not for one request","more waiting connections per process"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["An ASGI application is `async def app(scope, receive, send)`. The scope says what kind of connection it is, `receive` and `send` carry dicts with a `type`. A response is one `http.response.start` and one or more `http.response.body`, a request body is a loop until `more_body` is False. Lifespan and WebSocket use the same three parameters with other types.",
          "Never block the loop, count the bytes that come in, react to `http.disconnect`, and always send the last message. Test by playing the server: a dict, a prepared list of events, a list for what comes back. And decide for ASGI because of waiting connections, not because it is the newer one."],
      c: ["key","Scope, receive, send. Everything else is a question of which `type` comes next."], on: ["chan"], o: {"mem":{"l":"The rules","c":["scope + events","start, body, body …","done when more_body is False"],"hl":[2]}},
      f: [["chan","mem","good","start, body, body …"]], note: "assert sent[0] == {\"type\": \"http.response.start\", \"status\": 200, \"headers\": [...]}", m: ["scope + events","start, body, body …","done when more_body is False"],
      table: [["Protocol","You receive","You send"],["http","`http.request`, `http.disconnect`","`http.response.start`, `http.response.body`"],["lifespan","`lifespan.startup`, `lifespan.shutdown`","`….complete` or `….failed`"],["websocket","`websocket.connect`, `.receive`, `.disconnect`","`websocket.accept`, `.send`, `.close`"]] },
  ],
  code: { title: 'PYTHON', name: "by_hand.py", src: `import json

state = {}

async def app(scope, receive, send):
    if scope["type"] == "lifespan":
        await lifespan(receive, send)
    elif scope["type"] == "http":
        await http(scope, receive, send)
    elif scope["type"] == "websocket":
        await chat(receive, send)
    else:
        raise NotImplementedError(scope["type"])

async def lifespan(receive, send):
    while True:
        event = await receive()
        if event["type"] == "lifespan.startup":
            state["db"] = "open"
        else:
            state["db"] = "closed"
        await send({"type": event["type"] + ".complete"})
        if event["type"] == "lifespan.shutdown":
            return

async def http(scope, receive, send):
    body, more = b"", True
    while more:                                          # the body comes in pieces
        event = await receive()
        body += event.get("body", b"")
        more = event.get("more_body", False)
    answer = json.dumps({"path": scope["path"], "got": json.loads(body), "db": state["db"]}).encode()
    await send({"type": "http.response.start", "status": 200,
                "headers": [(b"content-type", b"application/json")]})
    await send({"type": "http.response.body", "body": answer})

async def chat(receive, send):
    while (event := await receive())["type"] != "websocket.disconnect":
        if event["type"] == "websocket.connect":
            await send({"type": "websocket.accept"})
        else:
            await send({"type": "websocket.send", "text": event["text"].upper()})

async def play_server(scope, events):                    # our whole test server
    events = iter(events)
    async def receive():
        return next(events)
    async def send(message):
        print("  <-", message)
    print(scope["type"])
    await app(scope, receive, send)

await play_server({"type": "lifespan"}, [{"type": "lifespan.startup"}, {"type": "lifespan.shutdown"}])
state["db"] = "open"                                     # a server would send the requests in between
await play_server({"type": "http", "path": "/orders"}, [
    {"type": "http.request", "body": b'{"book"', "more_body": True},
    {"type": "http.request", "body": b': 7}'}])
await play_server({"type": "websocket", "path": "/chat"}, [
    {"type": "websocket.connect"}, {"type": "websocket.receive", "text": "hi"},
    {"type": "websocket.disconnect", "code": 1001}])`, out: `lifespan
  <- {'type': 'lifespan.startup.complete'}
  <- {'type': 'lifespan.shutdown.complete'}
http
  <- {'type': 'http.response.start', 'status': 200, 'headers': [(b'content-type', b'application/json')]}
  <- {'type': 'http.response.body', 'body': b'{"path": "/orders", "got": {"book": 7}, "db": "open"}'}
websocket
  <- {'type': 'websocket.accept'}
  <- {'type': 'websocket.send', 'text': 'HI'}
` },
  codes: [{ title: 'PYTHON', name: "disconnect.py", src: `import asyncio

async def report(scope, receive, send):
    async def work():
        try:
            await send({"type": "http.response.start", "status": 200, "headers": []})
            for i in range(100):
                await send({"type": "http.response.body", "body": b"row %d" % i, "more_body": True})
                await asyncio.sleep(0.4)                 # an expensive query
            await send({"type": "http.response.body", "body": b""})
        finally:
            print("cursor closed")

    task = asyncio.create_task(work())
    while (await receive())["type"] != "http.disconnect":
        pass                                             # body messages do not matter here
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        print("client gone, work stopped")

async def main():
    events = asyncio.Queue()
    await events.put({"type": "http.request", "body": b""})
    sent = []

    async def send(message):
        sent.append(message)

    app = asyncio.create_task(report({"type": "http"}, events.get, send))
    await asyncio.sleep(1)                               # the user looks for one second
    await events.put({"type": "http.disconnect"})
    await app
    print([m["body"].decode() for m in sent[1:]], "of 100 rows")

await main()`, out: `cursor closed
client gone, work stopped
['row 0', 'row 1', 'row 2'] of 100 rows
` }],
  quiz: [["Which messages make a complete HTTP response?",["`http.response.start`, then at least one `http.response.body`","One `http.response` with status and body","`http.response.body`, then `http.response.end`"],0,"The last body message has no `more_body`, and that ends the response."],["Your view takes only the first `await receive()` for the body. What happens?",["The server joins the pieces","It always works","Large bodies are cut off"],2,"The body can come in many messages. Loop until `more_body` is False."],["Where does the connection pool belong?",["Into each request","Into the lifespan: startup opens it, shutdown closes it","Into the module, at import"],1,"One lifespan call per process, and requests come only after `startup.complete`."]],
  cheat: ["`async def app(scope, receive, send)`: first look at `scope[\"type\"]`.","`path` is str; `query_string` and `headers` are bytes, names in small letters.","Response: `http.response.start` (status int), then `http.response.body` until `more_body` is missing.","Request body: loop over `receive()` until `more_body` is False, with a limit.","Lifespan: `startup` → open, `….complete`; `shutdown` → close, `….complete`. Once per process.","WebSocket: `connect` → `accept`, then `receive` / `send`, at the end `disconnect`. Check `origin`.","Client gone: `http.disconnect` → cancel the task, clean up in `finally`.","Never block the loop: `await asyncio.to_thread(f)` or a plain `def` view."],
}),
/* == end asgi-deep == */
};
