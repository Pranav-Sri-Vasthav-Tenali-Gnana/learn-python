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
/* == middleware-design == */
'middleware-design': lesson({
  min: 30,
  learn: ["Explain the onion model and predict the order of calls","Write middleware for WSGI and for ASGI, without a framework","Choose the right order for errors, request ids, CORS, login and compression","Carry a request id through all log lines with `contextvars`","Avoid the traps: collected streams, wrong lengths, state on `self`","Decide whether something belongs in middleware, a decorator or a dependency"],
  met: ["Input", "Operation", "Result"],
  boxes: [["out","Outer layer","shield","sees everything first and last"],["mid","Middleware","layers","wraps the next application"],["app","Application","code","router and views"],["log","Log","doc","one line per request"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The same lines everywhere", h: "Where does code go that every view needs?", 
      p: ["A shop has eighty views. Each request should be measured, each log line should carry an id, each answer needs two security headers, and an unknown error must become a clean 500. If you write this into the views, you have eighty copies, and the eighty-first view, written on a Friday, forgets one of them. Such tasks do not belong to one page. They belong to all requests, so people call them cross-cutting concerns.",
          "The place for them is around the application. A middleware is a layer that receives the request before the views, passes it on, and gets the answer back on the way out. The views know nothing about it. That sounds simple, and the code is short. The difficult parts are the order of the layers, streams that must not be collected, and data of one request that suddenly appears in another. These are the topics of this lesson."],
      c: ["key","What concerns every request stands around the application, not inside each view."], on: ["app"], o: {"mem":{"l":"The same lines everywhere","c":["80 views, 4 common tasks","one layer around all of them","no view can forget it"],"hl":[2]}},
      f: [["app","mem","good","one layer around all of them"]], note: "app = Errors(RequestId(Timing(app)))", m: ["80 views, 4 common tasks","one layer around all of them","no view can forget it"] },
    { tag: "CONCEPT", n: "An app around an app", h: "What exactly is a middleware?", 
      p: ["It is an application that calls another application. For the server it looks like an app, since it has the same signature; for the inner app it looks like the server. In WSGI: `def timing(app): def wrapper(environ, start_response): …; return app(environ, start_response); return wrapper`. You surely recognise the pattern: this is a decorator, only that the decorated function always has the same two parameters.",
          "As a class the same thing is easier to read when there are settings: `__init__(self, app, limit)` runs once at the start, `__call__` for each request. The specification says nothing special about middleware. It is a consequence of the interface: whatever takes `environ` and `start_response` can stand in the place of the application. That is why a middleware for Flask also works in front of Django, as long as it uses only WSGI and nothing of the framework."],
      c: ["key","Middleware = a callable with the signature of an app that holds the next app."], on: ["mid"], o: {"mem":{"l":"An app around an app","c":["app","timing(app) has the same signature","the server notices no difference"],"hl":[2]}},
      f: [["mid","mem","good","timing(app) has the same signature"]], note: "class Timing: def __init__(self, app): self.app = app", m: ["app","timing(app) has the same signature","the server notices no difference"] },
    { tag: "THEORY", n: "The onion", h: "In which order do the layers run?", 
      p: ["Take `A(B(C(app)))`. On the way in A runs first, then B, then C, then the application. On the way out it is the reverse: C, B, A. Each layer thus has two moments, before and after the call of the next one. The outermost layer sees the raw request and the final answer. The innermost one sees what the others have made of the request, and the answer as the view returned it.",
          "Frameworks let you write a list, and there the confusion begins. In Django’s `MIDDLEWARE` the first entry is the outermost. In Starlette and FastAPI, `app.add_middleware(X)` puts X outside around everything added before, so the last one added is the outermost; the list `middleware=[A, B]` in the constructor has A outside. When in doubt, do not guess: write a line to the log on the way in and out and look at it once."],
      c: ["warn","`add_middleware` in Starlette: last added = outermost. In Django’s list: first = outermost."], on: ["out"], o: {"mem":{"l":"The onion","c":["A(B(C(app)))","in: A B C, out: C B A","A measures everything, C only the view"],"hl":[2]}},
      f: [["out","mem","good","in: A B C, out: C B A"]], note: "app.add_middleware(Inner);  app.add_middleware(Outer)      # Outer runs first", m: ["A(B(C(app)))","in: A B C, out: C B A","A measures everything, C only the view"] },
    { tag: "CONCEPT", n: "Four things a layer can do", h: "What can happen on the way?", 
      p: ["First: look only, such as measuring time or writing a log line. Second: change the request, for example put the user or an id into `environ` or `scope`. Third: change the answer, add a header or compress the body. Fourth: answer itself and not call the inner app at all. A login layer returns 401, a rate limiter 429, a cache a stored page. Then nothing further inside sees the request, neither the views nor the layers below.",
          "This fourth form, the short circuit, makes the order important. If the limiter stands outside the logger, refused requests never appear in the log. If the cache stands outside the login, it hands the page of one user to another. So for each layer ask two questions. What must have happened before it? And what must still happen although it refuses? Almost every correct order follows from the answers."],
      c: ["key","Look, change the request, change the answer, or answer yourself: then nothing further inside runs."], on: ["mid"], o: {"mem":{"l":"Four things a layer can do","c":["no token in the request","the login layer returns 401","the view is never called"],"hl":[2]}},
      f: [["mid","mem","good","the login layer returns 401"]], note: "if not user: return [b\"...\"]      # self.app is not called", m: ["no token in the request","the login layer returns 401","the view is never called"] },
    { tag: "CONCEPT", n: "In WSGI", h: "How do you change status and headers on the way out?", 
      p: ["In WSGI the headers do not come back with the return value, they go through `start_response`. So a middleware passes on its own function: `def sr(status, headers, exc_info=None): return start_response(status, headers + [(\"X-Id\", rid)], exc_info)`, and calls `self.app(environ, sr)`. The body is the returned iterable. If you want to add something to it, you wrap it in a generator of your own.",
          "Two duties are often forgotten. If you wrap the iterable, you must call its `close()`, otherwise files and database cursors of the inner app stay open. `yield from` in a `try/finally` or a small class does it. And time: when `self.app(…)` returns, a generator has not even started. If you stop the clock there, you measure almost nothing for streams. The honest end is in `close()`, after the last byte."],
      c: ["warn","Whoever wraps the body takes over the duty to call `close()` on the original."], on: ["mid"], o: {"mem":{"l":"In WSGI","c":["headers of the view","own start_response adds one","X-Id is in each answer"],"hl":[2]}},
      f: [["mid","mem","good","own start_response adds one"]], note: "def sr(status, headers, exc_info=None): return start_response(status, headers + extra, exc_info)", m: ["headers of the view","own start_response adds one","X-Id is in each answer"] },
    { tag: "CONCEPT", n: "In ASGI", h: "How does it look with receive and send?", 
      p: ["The pattern is the same, only the points of attack are different. You change a copy of the `scope` before the call. To see the request body you wrap `receive`. To change the answer you wrap `send`: `async def send2(m): if m[\"type\"] == \"http.response.start\": m = {**m, \"headers\": [*m[\"headers\"], (b\"x-id\", rid)]}; await send(m)`. Then `await self.app(scope, receive, send2)`, and when this line returns, the answer has been sent completely.",
          "The first line of each ASGI middleware should be `if scope[\"type\"] != \"http\": return await self.app(scope, receive, send)`. Otherwise it breaks the lifespan or the WebSockets of the application, for these pass through the same place. Only an authentication layer has to look at `websocket` too, and forgetting it is a real security hole: the pages are protected, the live channel is open. So decide consciously for each type."],
      c: ["key","Copy the scope, wrap `receive`, wrap `send`. Pass on other types unchanged."], on: ["mid"], o: {"mem":{"l":"In ASGI","c":["http.response.start","send2 adds a header","body messages pass unchanged"],"hl":[2]}},
      f: [["mid","mem","good","send2 adds a header"]], note: "if scope[\"type\"] != \"http\": return await self.app(scope, receive, send)", m: ["http.response.start","send2 adds a header","body messages pass unchanged"] },
    { tag: "CASE", n: "Request id", h: "How do you find all log lines of one request?", 
      p: ["In a busy process the lines of many requests are mixed. If each line carries an id, you filter for it and read one story. The outermost layers take the header `X-Request-ID` from the proxy, or create a `uuid4().hex`, store it, and add it to the answer, so that a customer can quote it. If you call other services, pass the same id on. This is the simple form of tracing; the standard for it is the header `traceparent`.",
          "But how does the id get to a log line deep in the code, without a parameter in each function? With a `ContextVar`. It has one value per task, and per thread. The middleware calls `token = rid.set(value)` and, in `finally`, `rid.reset(token)`. A `logging.Filter` reads it and writes it into every record. A plain global variable would be overwritten by the next request. And check the incoming value: a line break in it could forge log lines."],
      c: ["key","A `ContextVar` holds the id per request, a logging filter writes it into every line."], on: ["log"], o: {"mem":{"l":"Request id","c":["X-Request-ID: 7f3a","rid.set(), a filter reads it","[7f3a] in each line of this request"],"hl":[2]}},
      f: [["log","mem","good","rid.set(), a filter reads it"]], note: "rid: ContextVar[str] = ContextVar(\"rid\", default=\"-\")", m: ["X-Request-ID: 7f3a","rid.set(), a filter reads it","[7f3a] in each line of this request"] },
    { tag: "PROBLEM", n: "The collected stream", h: "Why does the live answer suddenly arrive all at once?", 
      p: ["A view streams the answer of a language model word by word. After an update of a middleware the user sees nothing for ten seconds, and then everything. The layer needed the length or a checksum of the body and wrote `body = b\"\".join(app(environ, start_response))`. With this one line it waits for the end of the stream, keeps everything in memory, and a disconnect is noticed only at the end. With an endless stream, such as server-sent events, nothing arrives at all.",
          "In Starlette `BaseHTTPMiddleware` with its pleasant `dispatch(request, call_next)` does not collect the body, but it runs the inner app in a second task. That costs time per request, and a `ContextVar` that is set in the view is not visible in the middleware afterwards. For simple things it is fine. For streams, for much traffic or for context variables, write a pure ASGI middleware as in the previous step."],
      c: ["warn","`b\"\".join(...)` in a middleware destroys streaming: first byte at the end, everything in memory."], bad: ["mid"], o: {"mem":{"l":"The collected stream","c":["100 pieces over 10 s","the middleware joins them","the first byte comes after 10 s"],"hl":[2]}},
      f: [["mid","mem","bad","the middleware joins them"]], note: "for piece in self.app(environ, sr): yield change(piece)      # piece by piece", m: ["100 pieces over 10 s","the middleware joins them","the first byte comes after 10 s"] },
    { tag: "PROBLEM", n: "Wrong length", h: "Why does the browser cut off the page?", 
      p: ["A layer replaces a word in the HTML or compresses the body, and the browser reports an incomplete page or shows only a part of it. The inner app has set `Content-Length: 500`, and now there are 700 bytes, or 200. A receiver believes the header: it reads 500 bytes and takes the rest for the beginning of the next answer. Whoever changes the body must therefore correct the length or remove the header, and then the server uses chunked encoding.",
          "There is more to compression. `Content-Encoding: gzip` must be set, an `ETag` no longer fits exactly, `Vary: Accept-Encoding` is needed for caches, and what is already compressed, such as images, should stay as it is. There is even an attack: if a page contains a secret token and text from the attacker, the compressed length reveals the token bit by bit (BREACH). Take the finished middleware, or better let the proxy do it."],
      c: ["warn","Changed the body? Then correct or remove `Content-Length`, and think of `ETag` and `Vary`."], bad: ["mid"], o: {"mem":{"l":"Wrong length","c":["Content-Length: 500, body now 200 bytes","the client waits for 300 more","the page hangs"],"hl":[2]}},
      f: [["mid","mem","bad","the client waits for 300 more"]], note: "headers = [(k, v) for k, v in headers if k.lower() != \"content-length\"]", m: ["Content-Length: 500, body now 200 bytes","the client waits for 300 more","the page hangs"] },
    { tag: "THEORY", n: "The usual order", h: "Which layer belongs where?", 
      p: ["From outside to inside: errors, request id, log and time, trusted proxy headers, security headers, CORS, compression, limits, session and login, permissions, then the application. The layer for errors stands far outside, since it should catch the mistakes of the others too. The id comes before the log, because the log needs it, and if a 500 should carry it as well, it moves to the very outside. CORS stands before the login: a preflight request with OPTIONS never carries a login, and if it gets a 401 the browser blocks everything.",
          "You do not need to learn the list by heart, it follows from the two questions. The log should see refused requests, so it is outside the login. The browser must be able to read a 401 or a 500, so the CORS headers must be added to them too, hence outside. A limiter per user needs the user, so it stands inside the login; one per IP address protects the login itself, so it stands outside. Many systems have both."],
      c: ["key","Errors, id, log, CORS, limits, login, app: ask what must come before, and what must see refusals."], on: ["out"], o: {"mem":{"l":"The usual order","c":["OPTIONS without a login","CORS outside the login answers","the browser allows the real request"],"hl":[2]}},
      f: [["out","mem","good","CORS outside the login answers"]], note: "Errors(RequestId(Log(Cors(Limit(Login(app))))))", m: ["OPTIONS without a login","CORS outside the login answers","the browser allows the real request"],
      table: [["Layer","Why it stands there"],["errors","catches the mistakes of all others"],["request id","the log needs it"],["log, time","must also see refused requests"],["CORS","preflight has no login, errors need the headers"],["limit per IP","protects the login itself"],["login","puts the user into the scope for all below"]] },
    { tag: "PROBLEM", n: "State on self", h: "Why does Ann see the user of Ben?", 
      p: ["`self.user = user` in `__call__`, and later `self.user` when writing the log. In the test it works. In production there is only one middleware object per process, and all requests run through it, in threads or in coroutines on one loop. While Ann’s request waits for the database, Ben’s request sets the attribute anew. Ann’s log line then has Ben’s name, and in the worse case so does her page. The mistake appears only under load, and nobody can reproduce it.",
          "On `self` belongs only what is fixed at the start: the next app, settings, compiled patterns. Data of a request belongs in local variables, in `environ` or `scope`, or in a `ContextVar`. A counter for all requests is an exception and needs a lock with threads. Django creates the object once too, and the same rule holds for the classes there. In a review, `self.x =` inside `__call__` is a line to stop at."],
      c: ["warn","One middleware object serves all requests at the same time. Nothing of a request on `self`."], bad: ["app"], o: {"mem":{"l":"State on self","c":["Ann waits, Ben comes","self.user = \"ben\"","Ann’s log line says ben"],"hl":[2]}},
      f: [["app","mem","bad","self.user = \"ben\""]], note: "scope[\"user\"] = user      # not self.user = user", m: ["Ann waits, Ben comes","self.user = \"ben\"","Ann’s log line says ben"] },
    { tag: "TRADE-OFF", n: "Middleware or something else", h: "When is another place better?", 
      p: ["A middleware sees every request, also those for static files and the health check. It works with paths and headers, and not with the view, because the router runs only later. If you write `if path.startswith(\"/admin\")` in it, you copy a piece of the router, and the copy will not follow the next change. What concerns only some views belongs closer to them: a decorator in Flask, a dependency in FastAPI, a mixin in Django.",
          "A good rule of thumb: technical and for all, that is middleware: ids, time, errors, compression, headers. Professional and for some, that is a decorator or a dependency: “only the owner may see this order”. The login is between the two. Finding out who you are fits a middleware; whether you may do this is decided at the view. And what the proxy already does, such as TLS, compression or static files, you do not need twice."],
      c: ["key","Technical and for all requests: middleware. Depends on the view: decorator or dependency."], on: ["mid"], o: {"mem":{"l":"Middleware or something else","c":["“owner of order 7 only”","needs the view and the data","a dependency, not middleware"],"hl":[2]}},
      f: [["mid","mem","good","needs the view and the data"]], note: "@app.get(\"/orders/{id}\")  def order(o: Order = Depends(own_order)): ...", m: ["“owner of order 7 only”","needs the view and the data","a dependency, not middleware"] },
    { tag: "INTERVIEW", n: "Design a middleware", h: "How do you answer “write a rate limiter as middleware”?", 
      p: ["Say first where it stands and what it needs: inside the log, so that refusals are visible, and outside the login if it counts by address. Then the interface: a class with `app`, `limit` and `window` in the constructor, and `__call__`. Then the state: a dict in the process counts per worker only, so with four workers the limit is four times as large. A real one keeps the counter in Redis with an expiry. If Redis fails, decide: let through or refuse?",
          "Then the answer: status 429, the header `Retry-After`, a short body, and no call of the inner app. Name the traps before you are asked. Behind a proxy the address is always that of the proxy, unless you read `X-Forwarded-For` from a trusted source. WebSockets pass the same place. The health check should be excluded. So you show that you think of the operation, and not only of the code."],
      c: ["key","Position, interface, state, answer, failure: five sentences before the first line of code."], on: ["mid"], o: {"mem":{"l":"Design a middleware","c":["request 101 of a minute","the layer answers itself","429 with Retry-After"],"hl":[2]}},
      f: [["mid","mem","good","the layer answers itself"]], note: "class RateLimit: def __init__(self, app, limit, window, clock=time.monotonic): ...", m: ["request 101 of a minute","the layer answers itself","429 with Retry-After"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A middleware is an app around an app. The outermost layer is first on the way in and last on the way out. Each layer looks, changes the request, changes the answer, or answers itself. In WSGI you wrap `start_response` and the iterable, in ASGI `receive` and `send`. The order follows from two questions: what must have happened before, and who must still see a refusal?",
          "Four mistakes are responsible for most of the trouble: joining a stream, a wrong `Content-Length`, data of a request on `self`, and a layer that forgets `websocket` and `lifespan`. If you check a middleware for these four and test it with a streaming app, an app that raises an error and two requests at the same time, then it will do its work for years without anybody noticing it."],
      c: ["key","In: from outside to inside. Out: the reverse. Never collect, never store on `self`."], on: ["out"], o: {"mem":{"l":"The rules","c":["a new middleware","test: stream, error, two at once","ready for production"],"hl":[2]}},
      f: [["out","mem","good","test: stream, error, two at once"]], note: "test with: a generator body, an exception, asyncio.gather of two requests", m: ["a new middleware","test: stream, error, two at once","ready for production"],
      table: [["Trap","Sign","Cure"],["joined stream","first byte comes late","pass on piece by piece"],["old length","page is cut off or hangs","remove `Content-Length`"],["state on `self`","wrong user under load","`scope`, `environ`, `ContextVar`"],["other scope types","WebSocket broken or unprotected","decide for each type"]] },
  ],
  code: { title: 'PYTHON', name: "asgi_layers.py", src: `import asyncio
import logging
import sys
from contextvars import ContextVar

rid = ContextVar("rid", default="-")

class WithId(logging.Filter):                            # writes the id into every record
    def filter(self, record):
        record.rid = rid.get()
        return True

log = logging.getLogger("shop")
log.handlers.clear()
handler = logging.StreamHandler(sys.stdout)
handler.addFilter(WithId())
handler.setFormatter(logging.Formatter("[%(rid)s] %(message)s"))
log.addHandler(handler)
log.setLevel("INFO")
log.propagate = False

class RequestId:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":                      # lifespan, websocket: pass on
            return await self.app(scope, receive, send)
        value = dict(scope["headers"]).get(b"x-request-id", b"new").decode("latin-1")

        async def send_with_id(message):
            if message["type"] == "http.response.start":
                headers = [*message["headers"], (b"x-request-id", value.encode())]
                message = {**message, "headers": headers}
            await send(message)

        token = rid.set(value)
        try:
            await self.app(scope, receive, send_with_id)
        finally:
            rid.reset(token)

class Errors:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        started = False

        async def watch(message):
            nonlocal started
            started = started or message["type"] == "http.response.start"
            await send(message)

        try:
            await self.app(scope, receive, watch)
        except Exception as e:
            log.info("error: %r", e)
            if started:
                raise                                    # too late for a 500
            await send({"type": "http.response.start", "status": 500, "headers": []})
            await send({"type": "http.response.body", "body": b"internal error"})

async def price(name):                                   # deep in the code, no id parameter
    log.info("asking for %s", name)
    await asyncio.sleep(0.2 if name == "lamp" else 0.01)
    log.info("got %s", name)
    return {"lamp": 9, "desk": 120}[name]

async def shop(scope, receive, send):
    value = await price(scope["path"].strip("/"))
    await send({"type": "http.response.start", "status": 200, "headers": []})
    await send({"type": "http.response.body", "body": str(value).encode()})

app = RequestId(Errors(shop))                            # the id outside, so that errors have it too

async def get(path, request_id):
    sent = []
    async def send(message):
        sent.append(message)
    scope = {"type": "http", "path": path, "headers": [(b"x-request-id", request_id)]}
    await app(scope, None, send)
    return sent[0]["status"], sent[0]["headers"], sent[1]["body"]

async def main():
    for answer in await asyncio.gather(get("/lamp", b"ann-1"), get("/desk", b"ben-2")):
        print(answer)
    print(await get("/sofa", b"eve-3"))

await main()`, out: `[ann-1] asking for lamp
[ben-2] asking for desk
[ben-2] got desk
[ann-1] got lamp
(200, [(b'x-request-id', b'ann-1')], b'9')
(200, [(b'x-request-id', b'ben-2')], b'120')
[eve-3] asking for sofa
[eve-3] got sofa
[eve-3] error: KeyError('sofa')
(500, [(b'x-request-id', b'eve-3')], b'internal error')
` },
  codes: [{ title: 'PYTHON', name: "wsgi_layers.py", src: `def layer(name, app):                                    # shows the onion
    def wrapper(environ, start_response):
        print(f"{name} in", end="  ")
        def sr(status, headers, exc_info=None):
            return start_response(status, headers + [("X-Layer", name)], exc_info)
        body = app(environ, sr)
        print(f"{name} out", end="  ")
        return body
    return wrapper

def login(app):                                          # may answer itself
    def wrapper(environ, start_response):
        if "HTTP_COOKIE" not in environ:
            start_response("401 Unauthorized", [])
            return [b"who are you?"]
        return app(environ, start_response)
    return wrapper

class Upper:                                             # changes a stream piece by piece
    def __init__(self, app):
        self.app = app

    def __call__(self, environ, start_response):
        def sr(status, headers, exc_info=None):
            return start_response(status, headers, exc_info)
        body = self.app(environ, sr)
        try:
            for piece in body:
                yield piece.upper()
        finally:
            if hasattr(body, "close"):
                body.close()                             # our duty now

def shop(environ, start_response):
    print("view", end="  ")
    start_response("200 OK", [])
    return [b"lamp"]

def rows(environ, start_response):
    start_response("200 OK", [])
    try:
        for i in range(1000):
            print(f"row {i}", end="  ")
            yield b"row"
    finally:
        print("cursor closed", end="  ")

def call(app, environ):
    seen = []
    body = b"".join(app(environ, lambda s, h, e=None: seen.extend((s, h))))
    print(*seen, body)

app = layer("A", layer("B", login(layer("C", shop))))
call(app, {"HTTP_COOKIE": "id=1"})
call(app, {})                                            # C and the view never run

stream = Upper(rows)({}, lambda s, h, e=None: None)
print(next(stream), next(stream), end="  ")
stream.close()                                           # the client has gone after two rows
print()`, out: `A in  B in  C in  view  C out  B out  A out  200 OK [('X-Layer', 'C'), ('X-Layer', 'B'), ('X-Layer', 'A')] b'lamp'
A in  B in  B out  A out  401 Unauthorized [('X-Layer', 'B'), ('X-Layer', 'A')] b'who are you?'
row 0  row 1  b'ROW' b'ROW'  cursor closed  
` }],
  quiz: [["`A(B(app))`: in which order do the parts after the call run?",["A, then B","B, then A","At the same time"],1,"Like layers of an onion: the outermost is first on the way in and last on the way out."],["Why should CORS stand outside the login?",["The preflight request carries no login, and the browser must be able to read a 401","CORS is faster","The login needs the CORS headers"],0,"Otherwise the browser gets a 401 for OPTIONS and blocks the real request."],["Where does a middleware keep the user of a request?",["On `self`","In a global variable","In `scope` / `environ`, or in a ContextVar"],2,"One object serves all requests at the same time."]],
  cheat: ["Middleware = app around app. `A(B(app))`: in A, B, out B, A.","WSGI: wrap `start_response` for headers, wrap the iterable for the body, then call its `close()`.","ASGI: copy the scope, wrap `receive`, wrap `send`; pass on other types than `http`.","Order: errors, id, log, CORS, limits, login, app. Django: first = outside. `add_middleware`: last = outside.","Request id: `ContextVar` + `logging.Filter`, `set` and `reset(token)` in `finally`.","Never `b\"\".join(body)`: it destroys streaming.","Body changed: remove or correct `Content-Length`.","Nothing of a request on `self`. Rules for single views: decorator or dependency."],
}),
/* == end middleware-design == */
/* == gunicorn-uvicorn-granian == */
'gunicorn-uvicorn-granian': lesson({
  min: 32,
  learn: ["Explain the pre-fork model with a master and workers","Choose between sync, threads, gevent and an event loop","Calculate the number of workers and threads from measured numbers","Set timeouts that fit together, from proxy to database","Restart without losing a request, by signal or by a new container","Tell Gunicorn, Uvicorn and Granian apart"],
  met: ["Input", "Operation", "Result"],
  boxes: [["mas","Master","gear","starts and watches workers"],["work","Worker","server","runs your application"],["queue","Backlog","queue","connections that wait"],["ops","Operation","gauge","timeouts, signals, limits"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One process is not enough", h: "What happens when your laptop command goes to production?", 
      p: ["`flask run` or `uvicorn shop:app --reload` is enough for a week of work at home. In production other questions come up. One process uses one core, though the machine has eight. A crash ends everything. A view that hangs blocks a place for ever. A new version must go live while customers are paying. And memory grows from day to day, because some library keeps a reference it should have given back.",
          "An application server answers these questions. It starts several processes with your application, distributes connections, replaces workers that have died or do not react any more, and exchanges them in an orderly way for a new version. In this lesson you learn the model behind it, how to calculate its few important numbers, and how the three servers differ that you meet today: Gunicorn, Uvicorn and Granian."],
      c: ["key","An application server gives your app cores, replacement for crashed workers, and orderly restarts."], on: ["work"], o: {"mem":{"l":"One process is not enough","c":["8 cores, 1 process","7 cores do nothing","several workers use them"],"hl":[2]}},
      f: [["work","mem","good","7 cores do nothing"]], note: "gunicorn shop:app --workers 4 --threads 4 --bind 0.0.0.0:8000", m: ["8 cores, 1 process","7 cores do nothing","several workers use them"] },
    { tag: "CONCEPT", n: "Pre-fork", h: "How do several processes share one port?", 
      p: ["The master opens the socket on port 8000 first and only then creates the workers with `fork()`. A child inherits open files, so all workers have the same socket and call `accept()` on it. The operating system gives each connection to one of them. The master, called arbiter in Gunicorn, never touches a request. It only watches: if a worker dies, it starts a new one, and if one gives no sign of life for `timeout` seconds, it kills it.",
          "The separation of processes is a protection. A crash in a C library, a memory leak or a blocked GIL hurts only one worker. The price is memory, since each process loads your code and its libraries, often 100 to 300 MB. Uvicorn with `--workers 4` works in a similar way, but starts its children with `spawn`. That works on Windows too, while Gunicorn needs Unix. Under Windows people test with waitress or Uvicorn."],
      c: ["key","The master opens the socket and watches. The workers inherit it and do all the work."], on: ["mas"], o: {"mem":{"l":"Pre-fork","c":["port 8000, 4 workers","fork() inherits the socket","the system gives each connection to one worker"],"hl":[2]}},
      f: [["mas","mem","good","fork() inherits the socket"]], note: "gunicorn: fork (Unix only)      uvicorn --workers: spawn (Windows too)", m: ["port 8000, 4 workers","fork() inherits the socket","the system gives each connection to one worker"] },
    { tag: "THEORY", n: "Worker models", h: "How many requests can one worker handle at the same time?", 
      p: ["A `sync` worker takes exactly one. It is simple and robust, but while it waits for the database, it does nothing. It has no keep-alive, and a slow client occupies it completely, so it needs a proxy that buffers. A `gthread` worker has a pool: `--threads 8` means eight requests at the same time, and while one waits for the network, the GIL is free for the others. The code must be thread-safe, and most frameworks are.",
          "A `gevent` worker switches between thousands of greenlets, by replacing the blocking calls of the standard library. This is powerful, but C drivers must play along. An asynchronous worker runs an event loop for ASGI applications. Calculation is the same in all four: within a worker only one thread runs Python code at a time, as long as you use the normal build with the GIL. More power for calculations comes only from more processes."],
      c: ["key","sync: one. gthread: as many as threads. gevent and ASGI: thousands, as long as they wait."], on: ["work"], o: {"mem":{"l":"Worker models","c":["1 worker, views wait 90 %","sync 1, gthread 8, ASGI thousands","calculation always needs processes"],"hl":[2]}},
      f: [["work","mem","good","sync 1, gthread 8, ASGI thousands"]], note: "gunicorn shop:app -k gthread -w 4 --threads 8", m: ["1 worker, views wait 90 %","sync 1, gthread 8, ASGI thousands","calculation always needs processes"],
      table: [["Worker class","At the same time","Good for"],["`sync`","1","calculation, short requests behind a proxy"],["`gthread`","`threads`","most WSGI applications"],["`gevent`","thousands","much waiting, old synchronous code"],["`asgi`, Uvicorn","thousands","Starlette, FastAPI, WebSockets"]] },
    { tag: "CONCEPT", n: "How many workers?", h: "What is behind “2 × cores + 1”?", 
      p: ["The formula in the Gunicorn documentation is a starting point for sync workers: while one of two waits for the disk or network, the other can use the core. It knows nothing of your application. With threads or an event loop you need fewer processes, about one per core, because the waiting is done inside them. In a container the number of cores is often misleading: `os.cpu_count()` counts the machine, but the limit may be one CPU. Since 3.13 there is `os.process_cpu_count()`, which respects the affinity, though not a CPU quota.",
          "Little’s law is better than any formula: requests in progress = arrival rate × duration. With 50 requests per second of 200 ms each, 10 are in progress on average. So you need at least 10 places, and with some reserve for waves, 15 to 20: for example 4 workers with 4 threads, or 5. Measure the duration under load, put it in, and then test it. And count the database connections: 4 workers × 4 threads × 6 containers are 96."],
      c: ["key","Places needed = requests per second × seconds per request, plus a reserve."], on: ["ops"], o: {"mem":{"l":"How many workers?","c":["50 requests/s, 0.2 s each","50 × 0.2 = 10 in progress","16 places, e.g. 4 workers × 4 threads"],"hl":[2]}},
      f: [["ops","mem","good","50 × 0.2 = 10 in progress"]], note: "workers = 2 * cores + 1      # only a start, for sync", m: ["50 requests/s, 0.2 s each","50 × 0.2 = 10 in progress","16 places, e.g. 4 workers × 4 threads"] },
    { tag: "PROBLEM", n: "The waiting room", h: "Why does everything get slow at 90 %?", 
      p: ["If all places are taken, new connections wait in the backlog of the operating system, 2,048 of them by default in Gunicorn. Nobody sees them: no log line, no metric in your app, because the request has not begun yet. Your dashboard shows 200 ms, the customer waits four seconds. So measure at the proxy too, or use a header with the arrival time.",
          "The waiting time does not grow evenly. At half load there is almost none; near full load it explodes, since each small wave no longer has time to drain. A slow external service has the same effect: if each request suddenly takes two seconds in place of 0.2, you need ten times as many places. More workers then only delay the collapse, and they put more load on a database that is already struggling. Short timeouts to the outside and a fast 503 help more."],
      c: ["warn","Waiting in the backlog is invisible in your own logs. Watch the load of the places, not only the response time."], bad: ["queue"], o: {"mem":{"l":"The waiting room","c":["load 50 % / 90 % / 100 %","almost no / long / endless queue","plan for about 60 to 70 %"],"hl":[2]}},
      f: [["queue","mem","bad","almost no / long / endless queue"]], note: "uvicorn --limit-concurrency 200     # beyond that: 503 at once", m: ["load 50 % / 90 % / 100 %","almost no / long / endless queue","plan for about 60 to 70 %"] },
    { tag: "CONCEPT", n: "timeout", h: "What does “WORKER TIMEOUT” in the log mean?", 
      p: ["Each Gunicorn worker regularly gives a sign of life. If the master sees none for `timeout` seconds, 30 by default, it kills the process and starts a new one. In a sync worker the sign comes only between two requests. So there `timeout` is in effect the longest duration of a request, and the client gets an abort, with no answer and often no log entry of the application. With threads or an event loop a different part of the worker gives the sign, so a single slow request is not stopped.",
          "“Just set it to 300” is the usual reaction and usually wrong. It only means that a place may be blocked for five minutes. Better find out what takes so long: a query without an index, an HTTP call without a timeout, a report that belongs in a background job. A blocked event loop leads to the same message, by the way, as no sign can be given while your code calculates."],
      c: ["warn","For sync workers `timeout` limits the request. For threads and ASGI it only notices a dead worker."], on: ["mas"], o: {"mem":{"l":"timeout","c":["a view needs 45 s, sync worker","no sign of life for 30 s","the master kills it: WORKER TIMEOUT"],"hl":[2]}},
      f: [["mas","mem","good","no sign of life for 30 s"]], note: "[CRITICAL] WORKER TIMEOUT (pid:812)", m: ["a view needs 45 s, sync worker","no sign of life for 30 s","the master kills it: WORKER TIMEOUT"] },
    { tag: "THEORY", n: "A chain of timeouts", h: "Which limit must be shorter than which?", 
      p: ["A request passes several clocks: browser, load balancer, nginx, Gunicorn, your HTTP client, the database. If an outer clock ends first, the inner ones continue to work for somebody who has already gone. So the limits should become shorter from outside to inside: 60 s at the load balancer, 30 at the worker, 5 for the external service, 3 for a query. Then the innermost place reports the error, with a clear message, and you still have time for a decent answer.",
          "Keep-alive goes the other way round. The proxy keeps connections to the server open and uses them again. If the server closes an idle one after 5 seconds and the proxy thinks 60, then sooner or later it sends a request into a connection that is just being closed, and the customer sees a rare, puzzling 502. So the keep-alive of the server behind a load balancer must be longer than the idle time of the balancer: with AWS and 60 seconds, for example 65 or 75."],
      c: ["key","Processing: shorter towards the inside. Keep-alive: the inside waits longer than the outside."], on: ["ops"], o: {"mem":{"l":"A chain of timeouts","c":["proxy idle 60 s, server keep-alive 5 s","the proxy uses a dead connection","rare 502, cure: 65 s"],"hl":[2]}},
      f: [["ops","mem","good","the proxy uses a dead connection"]], note: "gunicorn --keep-alive 65 --timeout 30", m: ["proxy idle 60 s, server keep-alive 5 s","the proxy uses a dead connection","rare 502, cure: 65 s"] },
    { tag: "CONCEPT", n: "Graceful restart", h: "How does a new version go live without an error?", 
      p: ["At SIGTERM the server takes no new connections, finishes the requests in progress and then ends. For this it has `graceful_timeout`, 30 seconds by default; whatever still runs after that is cut off. At SIGHUP the Gunicorn master reads its configuration again, starts new workers with the new code and lets the old ones finish. Uvicorn does this too, one worker after the other. So on a server with systemd a reload is enough: `systemctl reload shop`.",
          "In Kubernetes or ECS a new container is started, and the old one gets SIGTERM. Two mistakes are common here. If a shell is process number 1 (`CMD gunicorn …` without brackets), the signal does not arrive, and after 30 seconds comes SIGKILL: take the form `[\"gunicorn\", …]`. And the load balancer needs some seconds to learn that the container is leaving. So first report “not ready”, wait briefly, and only then stop accepting: a `preStop` hook with a short sleep, or `--timeout-lame-duck` in Uvicorn."],
      c: ["key","SIGTERM: accept nothing new, finish the old. SIGHUP: replace the workers one after the other."], on: ["mas"], o: {"mem":{"l":"Graceful restart","c":["SIGTERM with 3 requests in progress","no new ones, finish these","exit without a single error"],"hl":[2]}},
      f: [["mas","mem","good","no new ones, finish these"]], note: "CMD [\"gunicorn\", \"shop:app\"]     # not: CMD gunicorn shop:app", m: ["SIGTERM with 3 requests in progress","no new ones, finish these","exit without a single error"] },
    { tag: "PROBLEM", n: "Preload and fork", h: "Why do two workers get each other’s data?", 
      p: ["With `--preload` the master imports the application before `fork()`. The start is faster, and memory pages that nobody changes are shared. But everything that is open at import time is inherited too. If the module opens a database connection, all workers have the same socket. Two of them send queries at the same time, and the answers get mixed: worker A reads the row for worker B. The error looks random and is dangerous. The state of random number generators and running threads are similar traps; threads do not survive a fork.",
          "The rule is simple: open connections only in the worker. With Gunicorn there is the hook `post_fork`, with ASGI the lifespan, and lazy pools open their first connection at the first query. SQLAlchemy recommends `engine.dispose(close=False)` in the child. And with preload a SIGHUP does not load your new code, since the master has it in memory already; then you need a complete restart."],
      c: ["warn","Never open sockets, pools or threads at import time if the server forks afterwards."], bad: ["mas"], o: {"mem":{"l":"Preload and fork","c":["connection opened at import, then fork","2 workers, 1 socket","answers get mixed"],"hl":[2]}},
      f: [["mas","mem","bad","2 workers, 1 socket"]], note: "def post_fork(server, worker): engine.dispose(close=False)", m: ["connection opened at import, then fork","2 workers, 1 socket","answers get mixed"] },
    { tag: "CASE", n: "A leak and max_requests", h: "What do you do when memory grows from day to day?", 
      p: ["A worker begins with 180 MB, after a week it has 900, and the container is killed (exit code 137). The right cure is to find the leak, with `tracemalloc` for example. Until then `max_requests = 1000` helps: after 1,000 requests a worker ends in an orderly way and the master starts a fresh one. `max_requests_jitter = 100` adds a random number to it, otherwise all workers restart at the same moment, because they all count equally fast.",
          "Uvicorn has `--limit-max-requests` with a jitter, Granian `--workers-lifetime` and `--workers-max-rss`, which look at time and memory. This is no shame but a safety net, and many big sites use it permanently. Only do not confuse it with a repair. Note the growing memory as a metric, or you will find out about the leak only when the interval between restarts gets too short."],
      c: ["key","`max_requests` with jitter hides a leak in an orderly way. It does not repair it."], on: ["ops"], o: {"mem":{"l":"A leak and max_requests","c":["+0.7 MB per 1,000 requests","restart after 1,000 with jitter","memory stays flat, one worker at a time"],"hl":[2]}},
      f: [["ops","mem","good","restart after 1,000 with jitter"]], note: "max_requests = 1000;  max_requests_jitter = 100", m: ["+0.7 MB per 1,000 requests","restart after 1,000 with jitter","memory stays flat, one worker at a time"] },
    { tag: "THEORY", n: "The three servers", h: "Gunicorn, Uvicorn or Granian?", 
      p: ["Gunicorn is the classic for WSGI: a mature master, many worker classes, hooks, a configuration in Python. Since the versions of 2026 it also brings an `asgi` worker of its own, so that FastAPI runs without an additional package. Uvicorn is the usual ASGI server, small and quick, with uvloop and httptools if they are installed. Its own `--workers` now also replaces dead processes. The old combination `gunicorn -k uvicorn.workers.UvicornWorker` still works, but that module is deprecated in favour of the package `uvicorn-worker`.",
          "Granian is written in Rust. HTTP is handled outside of Python, and it speaks ASGI, WSGI and RSGI, an interface of its own. In benchmarks with an empty view it is far ahead. In a real application with 50 ms in the database, you hardly notice it, since the server is perhaps 2 % of the time. Choose by operation: what does the team know, which signals and metrics are there, does it run on Windows? Hypercorn is a further choice, with HTTP/3."],
      c: ["key","WSGI: Gunicorn. ASGI: Uvicorn, or Gunicorn with `asgi`. Granian: Rust, both, measure it with your own app."], on: ["work"], o: {"mem":{"l":"The three servers","c":["50 ms of database, 0.1 ms of server","a server twice as fast","0.1 % gained"],"hl":[2]}},
      f: [["work","mem","good","a server twice as fast"]], note: "granian --interface asgi shop:app --workers 4", m: ["50 ms of database, 0.1 ms of server","a server twice as fast","0.1 % gained"],
      table: [["Server","Speaks","Written in","Several processes"],["Gunicorn","WSGI, ASGI since 2026","Python","fork, Unix only"],["Uvicorn","ASGI","Python, C parts optional","spawn"],["Granian","ASGI, WSGI, RSGI","Rust","yes"],["waitress","WSGI","Python","threads only, Windows too"]] },
    { tag: "TRADE-OFF", n: "One container, how many workers?", h: "Who multiplies: the server or the orchestrator?", 
      p: ["In Kubernetes, scaling is the job of the cluster: many small containers with one process each. A crash is visible as a restart, metrics belong to exactly one process, and the limits for CPU and memory are easy to set. This is the usual advice for ASGI applications: `uvicorn shop:app` without `--workers`, and more replicas. On a virtual machine without an orchestrator, by contrast, the master is needed: one service, as many workers as cores.",
          "In between there are good reasons for two to four workers per container. Memory shared through preload is cheaper with large machine-learning libraries, a blocked worker does not take the whole container out, and there are fewer containers to manage. But then the metrics must be merged, prometheus_client has a multiprocess mode for this. With sync workers one process per container is too few in any case: one slow request, and the health check gets no answer."],
      c: ["key","With an orchestrator: one process per container and more replicas. On a bare machine: workers per core."], on: ["ops"], o: {"mem":{"l":"One container, how many workers?","c":["8 pods × 1 process or 2 pods × 4","the same number of places","different failures, metrics, memory"],"hl":[2]}},
      f: [["ops","mem","good","the same number of places"]], note: "replicas: 8      # Kubernetes counts, not --workers", m: ["8 pods × 1 process or 2 pods × 4","the same number of places","different failures, metrics, memory"] },
    { tag: "INTERVIEW", n: "“The site is slow”", h: "How do you go about it?", 
      p: ["A task that experienced people like to ask: response times rise, the CPU is at 20 %. Whoever says “more workers” at once has lost. First measure: how many places are taken? If all are busy with little CPU, the workers are waiting, so look for what they wait for: the database, an external service, a lock, a pool that is too small. If there are free places, the time is lost before or after, in the proxy or the network. If the CPU is full, more processes or faster code helps.",
          "Then come numbers. “100 requests per second at 300 ms are 30 in progress. We have 4 sync workers, so 4 places, and the queue grows by the second. Threads would bring 32 places at once, without a new machine. After that I check whether the database can carry 32 connections.” Such a calculation takes thirty seconds and convinces more than a list of products."],
      c: ["key","Measure busy places and CPU. Busy without CPU means waiting: find out for what."], on: ["ops"], o: {"mem":{"l":"“The site is slow”","c":["100/s × 0.3 s = 30 needed, 4 places there","the queue grows without end","4 workers × 8 threads"],"hl":[2]}},
      f: [["ops","mem","good","the queue grows without end"]], note: "py-spy dump --pid 812      # where does the worker stand right now?", m: ["100/s × 0.3 s = 30 needed, 4 places there","the queue grows without end","4 workers × 8 threads"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A master opens the port and watches, workers do the work. The worker class decides how many requests one of them holds, and Little’s law says how many places you need. Take the formula 2 × cores + 1 only as a start for sync workers. Keep the load at around 60 to 70 %, since the queue before the server is invisible and grows steeply near the limit.",
          "Let timeouts get shorter towards the inside, and keep-alive longer. Test the restart: send SIGTERM under load and count the errors, the goal is zero. Open connections only after the fork. Restart workers after some thousand requests if memory grows, but look for the reason. And choose the server by what your application speaks and what your team can operate, not by a benchmark with an empty view."],
      c: ["key","Places = rate × duration. Timeouts shorter inside. SIGTERM under load must cost no request."], on: ["ops"], o: {"mem":{"l":"The rules","c":["rate, duration, cores","workers × threads with a reserve","load at 60 to 70 %"],"hl":[2]}},
      f: [["ops","mem","good","workers × threads with a reserve"]], note: "gunicorn -c gunicorn.conf.py shop:app", m: ["rate, duration, cores","workers × threads with a reserve","load at 60 to 70 %"],
      table: [["Setting","Default in Gunicorn","Think of"],["`workers`","1","rate × duration, cores, memory"],["`threads`","1","more than 1 selects `gthread`"],["`timeout`","30 s","limits requests only with sync"],["`graceful_timeout`","30 s","less than the grace time of the platform"],["`keepalive`","2 s","longer than the idle time of the proxy"],["`max_requests`","0, off","always together with a jitter"]] },
  ],
  code: { title: 'PYTHON', name: "queue_model.py", src: `import heapq
import random

def simulate(places, rate, duration, seconds=300):
    """Requests arrive at random; every 10th needs ten times as long. Returns waiting times."""
    dice, arrives = random.Random(7), 0.0
    free = [0.0] * places                                # when does each place become free?
    waits = []
    for i in range(int(rate * seconds)):
        arrives += dice.expovariate(rate)                # small waves, as in real life
        needs = duration * (10 if i % 10 == 9 else 1)
        start = max(arrives, heapq.heappop(free))        # the place that is free first
        waits.append(start - arrives)
        heapq.heappush(free, start + needs)
    return sorted(waits)

rate, duration = 50, 0.1
average = duration * (9 + 10) / 10                       # the slow ones count too
print(f"in progress on average: {rate} x {average:.2f} = {rate * average:.1f}")
print("places  load   median wait   95 % wait")
for places in (4, 9, 10, 12, 16):
    w = simulate(places, rate, duration)
    load = rate * average / places
    print(f"{places:6} {load:5.0%} {w[len(w) // 2]:10.2f} s {w[int(len(w) * .95)]:9.2f} s")

def places_needed(rate, duration, load=0.65):
    return rate * duration / load

print("places for 65 % load:", round(places_needed(rate, average), 1))
for workers, threads in ((9, 1), (4, 4)):
    print(f"{workers} workers x {threads} threads = {workers * threads} places")`, out: `in progress on average: 50 x 0.19 = 9.5
places  load   median wait   95 % wait
     4  238%     207.36 s    393.37 s
     9  106%       9.59 s     17.47 s
    10   95%       0.09 s      0.42 s
    12   79%       0.00 s      0.05 s
    16   59%       0.00 s      0.00 s
places for 65 % load: 14.6
9 workers x 1 threads = 9 places
4 workers x 4 threads = 16 places
` },
  codes: [{ title: 'PYTHON', name: "graceful.py", local: "threads and sockets", src: `import socket
import threading
import time
from concurrent.futures import ThreadPoolExecutor

def app(environ, start_response):                        # any WSGI application
    time.sleep(0.3 if environ["PATH_INFO"] == "/slow" else 0)
    start_response("200 OK", [("Content-Type", "text/plain")])
    return [b"done ", environ["PATH_INFO"].encode()]

class Server:                                            # one gthread worker in small
    def __init__(self, app, threads):
        self.app, self.pool = app, ThreadPoolExecutor(threads)
        self.sock = socket.create_server(("127.0.0.1", 0))
        self.port = self.sock.getsockname()[1]
        self.running = True
        self.thread = threading.Thread(target=self.serve)
        self.thread.start()

    def serve(self):
        while self.running:
            conn, _ = self.sock.accept()
            if self.running:
                self.pool.submit(self.handle, conn)
            else:
                conn.close()

    def handle(self, conn):
        with conn:
            method, path, _ = conn.makefile("rb").readline().decode().split()
            head = []
            body = b"".join(self.app({"REQUEST_METHOD": method, "PATH_INFO": path},
                                     lambda status, headers: head.append(status)))
            conn.sendall(f"HTTP/1.1 {head[0]}\\r\\nContent-Length: {len(body)}\\r\\n\\r\\n".encode() + body)

    def terminate(self):                                 # what SIGTERM does
        self.running = False
        socket.create_connection(("127.0.0.1", self.port)).close()    # wakes accept()
        self.thread.join()
        self.sock.close()                                # nothing new from here on
        self.pool.shutdown(wait=True)                    # finish what has begun

def get(port, path):
    with socket.create_connection(("127.0.0.1", port), timeout=5) as c:
        c.sendall(f"GET {path} HTTP/1.1\\r\\n\\r\\n".encode())
        return c.makefile("rb").read().split(b"\\r\\n")[-1].decode()

server = Server(app, threads=4)
print(get(server.port, "/fast"))

results = []
client = threading.Thread(target=lambda: results.append(get(server.port, "/slow")))
client.start()
time.sleep(0.15)                                         # the slow request is in progress
server.terminate()
client.join()
print("request in progress:", results[0])
try:
    get(server.port, "/new")
except OSError:
    print("new request: refused, the load balancer takes another server")`, out: `done /fast
request in progress: done /slow
new request: refused, the load balancer takes another server
` }, { title: 'PYTHON', name: "gunicorn.conf.py", norun: true, src: `# gunicorn -c gunicorn.conf.py shop:app        (Gunicorn is not installed here: shown, not run)
import os

bind = "0.0.0.0:8000"
worker_class = "gthread"                      # "sync", "gevent", "asgi"
workers = int(os.environ.get("WEB_CONCURRENCY", 4))
threads = 4                                   # 16 places; the database pool must fit

timeout = 30                                  # no sign of life for 30 s: kill
graceful_timeout = 25                         # Kubernetes waits 30 s before SIGKILL
keepalive = 65                                # longer than the 60 s of the load balancer

max_requests = 1000                           # against slow leaks
max_requests_jitter = 100                     # not all at the same moment

accesslog = "-"                               # stdout
forwarded_allow_ips = "10.0.0.0/8"            # whose X-Forwarded-* we believe

def post_fork(server, worker):                # connections belong in the worker
    from shop.db import engine
    engine.dispose(close=False)` }],
  quiz: [["100 requests per second take 0.3 s each. How many are in progress on average?",["3","30","300"],1,"Little’s law: rate × duration = 100 × 0.3. That many places are the minimum."],["What does the Gunicorn master do with a request?",["It parses it and gives it to a worker","It puts it into a queue","Nothing, the workers accept connections themselves"],2,"It only opens the socket, starts workers and watches them."],["`WORKER TIMEOUT` with a sync worker means:",["A request took longer than `timeout`","The client was too slow to connect","The database closed the connection"],0,"A sync worker gives a sign of life only between requests. So the master kills it."]],
  cheat: ["Master opens the socket, `fork()`, workers call `accept()`. The master never sees a request.","Places = workers × threads ≥ rate × duration, planned for 60–70 % load.","sync 1 at a time, `gthread` = threads, gevent / ASGI thousands (only while waiting).","`timeout` kills silent workers; with sync it limits the request.","Timeouts: shorter towards the inside. Keep-alive: longer than the idle time of the proxy.","SIGTERM: finish and end. SIGHUP: new workers, old ones finish. `CMD [\"gunicorn\", …]`.","Connections after the fork (`post_fork`, lifespan), never at import.","`max_requests` + jitter against leaks, until you have found them."],
}),
/* == end gunicorn-uvicorn-granian == */
/* == reverse-proxy-python == */
'reverse-proxy-python': lesson({
  min: 30,
  learn: ["Say what a reverse proxy does better than a Python server","Read `X-Forwarded-For` so that nobody can forge the address","Get the scheme, host and prefix right for links and redirects","Serve static files with caching, and never through a worker","Explain buffering for slow clients, uploads and live streams","Set limits for bodies, headers and time at the right place"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cli","Client","user","any browser, any attacker"],["prx","nginx","shield","TLS, files, buffers, limits"],["app","Gunicorn / Uvicorn","server","your Python code"],["disk","Static files","folder","CSS, images, uploads"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A door in front of the shop", h: "Why is there an nginx in front of almost every Python server?", 
      p: ["Gunicorn can answer HTTP, so why a second program? Because the internet is not polite. Clients are slow, send broken requests, open connections and say nothing. Certificates have to be renewed, pictures delivered, old addresses redirected. All of that would keep your few expensive Python workers busy with work that needs no Python. A reverse proxy such as nginx, Caddy, Traefik or a cloud load balancer does it with a few megabytes for ten thousand connections.",
          "But a second program also brings new mistakes. Suddenly each customer has the address 127.0.0.1. The login redirects to `http://` although the page was opened with `https://`. The live display arrives in one piece at the end, and an upload of 2 MB fails with 413, without any trace in your log. In this lesson you learn which information is lost at the proxy, how it is passed on, and whom you may believe."],
      c: ["key","The proxy speaks with the world, your Python server only with the proxy."], on: ["prx"], o: {"mem":{"l":"A door in front of the shop","c":["10,000 slow connections","nginx holds them cheaply","the workers see only complete requests"],"hl":[2]}},
      f: [["prx","mem","good","nginx holds them cheaply"]], note: "internet -> nginx :443 -> gunicorn 127.0.0.1:8000 -> app", m: ["10,000 slow connections","nginx holds them cheaply","the workers see only complete requests"] },
    { tag: "CONCEPT", n: "Two connections", h: "What happens to a request at the proxy?", 
      p: ["The client’s connection ends at the proxy. There TLS is decrypted, the request is read and checked, and then the proxy opens a second connection to your server, or takes one that is already open, and sends the request again. For Python the proxy is the client: `REMOTE_ADDR` in WSGI and `scope[\"client\"]` in ASGI show its address, `wsgi.url_scheme` is `http`, and `Host` may be `127.0.0.1:8000` if the configuration does not say anything else.",
          "What was known about the real client must therefore travel as headers. By convention these are `X-Forwarded-For` for the address, `X-Forwarded-Proto` for the scheme, and `Host` or `X-Forwarded-Host` for the name. The standardised header is called `Forwarded` (RFC 7239), but it is seldom used. The server must listen only locally or in the private network. If port 8000 can be reached from outside, anybody can go around the proxy and write whatever they like into these headers."],
      c: ["key","Behind a proxy address, scheme and host are those of the proxy. The real ones come in headers."], on: ["prx"], o: {"mem":{"l":"Two connections","c":["https from 203.0.113.9","the proxy opens a second connection","REMOTE_ADDR = 127.0.0.1, scheme http"],"hl":[2]}},
      f: [["prx","mem","good","the proxy opens a second connection"]], note: "gunicorn --bind 127.0.0.1:8000 shop:app      # not 0.0.0.0 on a bare server", m: ["https from 203.0.113.9","the proxy opens a second connection","REMOTE_ADDR = 127.0.0.1, scheme http"] },
    { tag: "PROBLEM", n: "The forged address", h: "Why must you not take the first entry of X-Forwarded-For?", 
      p: ["Each proxy appends the address it sees: `client, proxy1, proxy2`. So many programs take the first entry: `xff.split(\",\")[0]`. But a client can send this header itself. It writes `X-Forwarded-For: 10.0.0.1`, nginx appends the true address, and your application reads `10.0.0.1, 203.0.113.9`. The first entry is a lie. With it an attacker goes around the rate limit with a new address each time, gets into an admin area “only for the internal network”, or makes others responsible in the log.",
          "The right way is to count from the right. The last entry was written by your own proxy, and it is reliable. If you have two proxies of your own, take the second from the right. Or go from right to left and skip all addresses in the list of trusted networks: the first one that is not in it is the client. This is what the `real_ip` module in nginx does, and Gunicorn and Uvicorn check at least that the sender is a trusted one."],
      c: ["warn","Everything to the left of the entries of your own proxies was written by the client, and it may be a lie."], bad: ["cli"], o: {"mem":{"l":"The forged address","c":["\"10.0.0.1, 203.0.113.9\"","one trusted proxy: count from the right","203.0.113.9"],"hl":[2]}},
      f: [["cli","mem","bad","one trusted proxy: count from the right"]], note: "xff.split(\",\")[0]      # wrong: the client writes this one", m: ["\"10.0.0.1, 203.0.113.9\"","one trusted proxy: count from the right","203.0.113.9"] },
    { tag: "SOLUTION", n: "Whom to trust", h: "How do you tell the server about the proxy?", 
      p: ["In three places, but in only one of them at a time. Gunicorn: `forwarded_allow_ips`, by default `127.0.0.1,::1`; requests from there may set the scheme. Uvicorn: `--proxy-headers`, active by default, with `--forwarded-allow-ips` as the list of trusted senders. Flask and other WSGI applications: `app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)`, where the numbers say how many proxies append something. Django: `SECURE_PROXY_SSL_HEADER`.",
          "In a container the proxy does not come from 127.0.0.1 but from an address such as 10.0.3.7, so the default does not fit and the headers are silently ignored. Then many people write `\"*\"`. This is acceptable only if really nobody but the proxy can reach the port. Better give the network of the balancer. And the proxy itself must overwrite headers it does not append: `proxy_set_header X-Forwarded-Proto $scheme;` replaces whatever the client has sent."],
      c: ["key","Say exactly which addresses are your proxies, and how many of them stand one behind the other."], on: ["app"], o: {"mem":{"l":"Whom to trust","c":["sender 10.0.3.7, trusted 10.0.0.0/8","X-Forwarded-Proto is accepted","scheme = \"https\""],"hl":[2]}},
      f: [["app","mem","good","X-Forwarded-Proto is accepted"]], note: "app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)", m: ["sender 10.0.3.7, trusted 10.0.0.0/8","X-Forwarded-Proto is accepted","scheme = \"https\""] },
    { tag: "PROBLEM", n: "http in the link", h: "Why does the login send me to http://?", 
      p: ["Your application builds an absolute address: a redirect, a link in an e-mail, the `redirect_uri` for the login with Google. For this it takes scheme and host from the request, and behind the proxy both are wrong. The signs: “mixed content” in the browser, an endless loop of redirects from http to https and back, `redirect_uri_mismatch` at the identity provider, or cookies with `Secure` that are never sent back.",
          "The cure is the previous step: pass on scheme and host, and trust the proxy. The host is also an attack surface, for the client writes the header `Host`. If a password reset mail contains `https://{host}/reset?token=…`, an attacker requests it with `Host: evil.example`, and the victim gets a genuine mail with a foreign link. Therefore allow only known names, `ALLOWED_HOSTS` in Django, `TrustedHostMiddleware` in Starlette, `TRUSTED_HOSTS` in Flask, or take the address for mails from the settings."],
      c: ["warn","The client writes `Host`. Check it against a list, and never build a reset link from it unchecked."], bad: ["app"], o: {"mem":{"l":"http in the link","c":["Host: evil.example","an unchecked reset link","the victim’s token goes to the attacker"],"hl":[2]}},
      f: [["app","mem","bad","an unchecked reset link"]], note: "ALLOWED_HOSTS = [\"shop.example\"]", m: ["Host: evil.example","an unchecked reset link","the victim’s token goes to the attacker"] },
    { tag: "CONCEPT", n: "A path prefix", h: "How does the app live below /shop?", 
      p: ["The proxy passes `https://example.com/shop/…` to your application. Two variants exist. Either the proxy leaves the prefix in the path, or it cuts it off, with a slash at the end of `proxy_pass http://app/;`. If it cuts, the application sees `/cart` and builds the link `/cart`, which outside leads to another application. It must learn the prefix: `root_path` in ASGI, `SCRIPT_NAME` in WSGI.",
          "Uvicorn has `--root-path /shop`, FastAPI `FastAPI(root_path=\"/shop\")`, and `ProxyFix` reads it from `X-Forwarded-Prefix` with `x_prefix=1`. After that `url_for` gives the full path. If the documentation of FastAPI is empty behind a proxy, this is nearly always the reason: the page loads, but looks for `/openapi.json` without the prefix. The cookie path is another trap: two applications under one name share all cookies with `Path=/`, and if both call theirs `session`, they log each other out."],
      c: ["key","If the proxy cuts off a prefix, the application must know it, or all its links are wrong."], on: ["app"], o: {"mem":{"l":"A path prefix","c":["/shop/cart, prefix cut off","root_path = \"/shop\"","url_for gives /shop/cart"],"hl":[2]}},
      f: [["app","mem","good","root_path = \"/shop\""]], note: "location /shop/ { proxy_pass http://127.0.0.1:8000/; }", m: ["/shop/cart, prefix cut off","root_path = \"/shop\"","url_for gives /shop/cart"] },
    { tag: "CONCEPT", n: "Static files", h: "Why should Python never send a picture?", 
      p: ["A page needs one HTML answer and perhaps forty files. If a worker sends each picture, it is busy with copying bytes, and customers who want to pay wait behind it. nginx takes files directly from the disk with `sendfile`, without copying them through a program. Often you go one step further, and a CDN delivers them from a place close to the customer. In Django `collectstatic` gathers them; WhiteNoise is a decent solution within Python for smaller sites.",
          "Caching belongs to it. A file with a hash in its name, `app.3f9a1c.css`, never changes, so `Cache-Control: public, max-age=31536000, immutable` is right: a year without a question. A new version has a new name. Files without a hash get an `ETag`; the browser asks with `If-None-Match` and gets a 304 without a body. HTML should get `no-cache`, which does not mean “do not store” but “ask before use”."],
      c: ["key","Hash in the name plus a year of caching. The HTML refers to the current name."], on: ["disk"], o: {"mem":{"l":"Static files","c":["app.3f9a1c.css","immutable, one year","the second visit loads 0 bytes"],"hl":[2]}},
      f: [["disk","mem","good","immutable, one year"]], note: "Cache-Control: public, max-age=31536000, immutable", m: ["app.3f9a1c.css","immutable, one year","the second visit loads 0 bytes"] },
    { tag: "CASE", n: "Protected files", h: "How do you send an invoice that only one person may see?", 
      p: ["Invoices must not lie in the public folder, and a worker should not send 40 MB either. With nginx the application only decides: it checks the login, and answers with an empty body and the header `X-Accel-Redirect: /protected/invoice-7.pdf`. nginx sees this header, takes the file from a location marked `internal`, and sends it. From outside this location cannot be reached. With object storage the same idea is a signed address: the application redirects to a link which is valid for five minutes.",
          "If you must deliver files in Python, never join a user’s name to a path unchecked. `/files/../../etc/passwd` leaves the folder. So `(base / name).resolve()` and then `is_relative_to(base)`. Files uploaded by users should come with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`, and best from another domain. Otherwise an uploaded HTML page runs its script under your name."],
      c: ["warn","Never put a name from outside into a path without checking the result: `resolve()`, then `is_relative_to`."], on: ["disk"], o: {"mem":{"l":"Protected files","c":["name = \"../../secret.env\"","resolve() leaves the folder","404"],"hl":[2]}},
      f: [["disk","mem","good","resolve() leaves the folder"]], note: "X-Accel-Redirect: /protected/invoice-7.pdf", m: ["name = \"../../secret.env\"","resolve() leaves the folder","404"] },
    { tag: "THEORY", n: "Buffering", h: "How does the proxy protect workers from slow clients?", 
      p: ["A mobile phone in a tunnel fetches a page of 300 KB in twenty seconds. Without a proxy a sync worker is occupied for these twenty seconds. nginx takes the answer from Python within milliseconds, keeps it in memory or in a file, and lets the client fetch it slowly. The worker is free at once. In the other direction as well: a slow upload is collected completely first, and only then passed on. This also stops “Slowloris”, an attack with many extremely slow requests.",
          "For a stream this friendliness is fatal. Server-sent events or a streamed answer of a language model are collected until the buffer is full, and the user sees nothing. So switch it off for such paths: `proxy_buffering off;`, or from the application with the header `X-Accel-Buffering: no`, which is more practical, since the code knows best what a stream is. Compression with gzip collects too. And WebSockets need `Upgrade` and `Connection` passed on and a longer `proxy_read_timeout`."],
      c: ["key","Buffering frees the worker for normal answers. For streams it must be off."], on: ["prx"], o: {"mem":{"l":"Buffering","c":["300 KB to a slow phone","nginx collects in 5 ms","the worker is free, the phone takes its 20 s"],"hl":[2]}},
      f: [["prx","mem","good","nginx collects in 5 ms"]], note: "X-Accel-Buffering: no      # header of a streamed answer", m: ["300 KB to a slow phone","nginx collects in 5 ms","the worker is free, the phone takes its 20 s"] },
    { tag: "CONCEPT", n: "Limits", h: "Who says “too large” and “too long”?", 
      p: ["`client_max_body_size` in nginx is 1 MB by default. A photo of 4 MB therefore gets a 413 from nginx, and your application never hears of it. This is a common riddle: the error page looks foreign, and the log is empty. Raise the limit only for the path that needs it. In the application stands a second limit, since it knows more: at most 5 MB for a profile picture. For really large files let the browser upload directly to object storage with a signed address.",
          "The times: `proxy_connect_timeout`, `proxy_read_timeout`, both 60 seconds by default. If Python does not send anything for so long, the client gets a 504. A 502 means that the connection failed or broke off: server not started, worker killed, wrong port or socket. A 499 in the nginx log means that the client left before the answer. Each of these numbers tells you where to look, before you have opened a single line of code."],
      c: ["key","413 body too large, 502 connection broken, 504 Python too slow, 499 the client has gone."], on: ["prx"], o: {"mem":{"l":"Limits","c":["a 4 MB photo, limit 1 MB","nginx answers itself","413, nothing in the Python log"],"hl":[2]}},
      f: [["prx","mem","good","nginx answers itself"]], note: "location /upload { client_max_body_size 20m; }", m: ["a 4 MB photo, limit 1 MB","nginx answers itself","413, nothing in the Python log"],
      table: [["Status","Who writes it","Meaning"],["413","nginx","body over `client_max_body_size`"],["499","only in the nginx log","the client has gone"],["502","nginx","no or a broken answer: worker dead, wrong port"],["503","balancer or limiter","nobody free or healthy"],["504","nginx","no byte within `proxy_read_timeout`"]] },
    { tag: "TRADE-OFF", n: "Do you still need nginx?", h: "What if there is a cloud load balancer already?", 
      p: ["In Kubernetes or behind an AWS load balancer there is an entrance already: it ends TLS and distributes. Whether you need nginx in addition depends on what the balancer does not do. An ALB, for example, does not serve files and does not hold a complete slow upload back. With an ASGI server or threads this hurts little, since a slow client costs almost nothing there; with sync workers a buffering proxy is a must. Files then go to a CDN.",
          "Each station costs something: a place for wrong timeouts, a place where headers get lost, one more configuration. So choose as few as possible and know what each one does. On a single server nginx or Caddy is ideal, and Caddy fetches certificates by itself. In a cluster balancer plus CDN plus Uvicorn is usual. What never goes is a development server in the open: `flask run` and `runserver` warn you themselves."],
      c: ["key","Someone must end TLS, buffer slow clients and serve files. It need not be three programs."], on: ["prx"], o: {"mem":{"l":"Do you still need nginx?","c":["ALB + CDN + Uvicorn","TLS, files and streams are covered","no nginx needed"],"hl":[2]}},
      f: [["prx","mem","good","TLS, files and streams are covered"]], note: "flask run: “Do not use it in a production deployment.”", m: ["ALB + CDN + Uvicorn","TLS, files and streams are covered","no nginx needed"] },
    { tag: "INTERVIEW", n: "Find the mistake", h: "“All users have the same IP address”", 
      p: ["A typical riddle: after moving to a new server the rate limiter blocks everybody, and the log shows one address. The answer in one go: “The application sees the proxy. Either `X-Forwarded-For` is not set, or the server does not trust the sender, since the proxy now has another address. I look at the raw headers, enter the network of the proxy, and count from the right.” Then the warning that shows experience: “And I do not use the first entry, because the client can write it.”",
          "More of the kind: “502 now and then, once in a thousand requests” is keep-alive, with the server closing earlier than the proxy. “Works locally, but in production the stream comes all at once” is buffering. “The upload fails and there is no log” is the limit of the proxy. “Redirects in a circle” is a missing `X-Forwarded-Proto`. Who knows these five has seen real operation."],
      c: ["key","Ask first which program wrote the answer. The foreign error page is a hint: it was the proxy."], on: ["app"], o: {"mem":{"l":"Find the mistake","c":["413 without an entry in the log","the proxy has answered itself","client_max_body_size"],"hl":[2]}},
      f: [["app","mem","good","the proxy has answered itself"]], note: "curl -v https://shop.example/debug/headers      # look at what really arrives", m: ["413 without an entry in the log","the proxy has answered itself","client_max_body_size"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The proxy ends the connection of the client and opens a second one to Python. Address, scheme, host and prefix therefore arrive as headers, and you believe them only from your own proxy. For the address you count from the right. The host is checked against a list. Links, cookies and logins are right only when the scheme is.",
          "Files belong to nginx or a CDN, with a hash in the name and a year of caching. Protected files are released by the application and sent by the proxy. Buffering protects workers and has to be off for streams. Limits stand in both places, and the status codes 413, 499, 502 and 504 tell you who answered. If you check these points at each move to a new environment, the first evening after it will be a quiet one."],
      c: ["key","Trust only your own proxy, count from the right, let Python do only what needs Python."], on: ["prx"], o: {"mem":{"l":"The rules","c":["a new environment","check: address, https, upload, stream, 502","five requests with curl"],"hl":[2]}},
      f: [["prx","mem","good","check: address, https, upload, stream, 502"]], note: "five checks: client IP, scheme, 10 MB upload, SSE, restart under load", m: ["a new environment","check: address, https, upload, stream, 502","five requests with curl"],
      table: [["Sign","Reason","Cure"],["one address for all","proxy not trusted","`forwarded_allow_ips`, `ProxyFix`"],["redirect loop, mixed content","scheme is `http`","`X-Forwarded-Proto`"],["stream comes in one piece","buffering","`X-Accel-Buffering: no`"],["rare 502","server closes keep-alive first","longer keep-alive in the server"]] },
  ],
  code: { title: 'PYTHON', name: "client_address.py", src: `from ipaddress import ip_address, ip_network

TRUSTED = [ip_network("127.0.0.0/8"), ip_network("10.0.0.0/8")]      # our own proxies

def trusted(address):
    try:
        return any(ip_address(address) in net for net in TRUSTED)
    except ValueError:
        return False

class ProxyHeaders:                                      # WSGI middleware
    def __init__(self, app, hosts):
        self.app, self.hosts = app, hosts

    def __call__(self, environ, start_response):
        peer = environ["REMOTE_ADDR"]
        if trusted(peer):                                # only then are the headers worth anything
            chain = [a.strip() for a in environ.get("HTTP_X_FORWARDED_FOR", "").split(",") if a.strip()]
            for address in reversed(chain):              # from the right to the left
                peer = address
                if not trusted(address):
                    break
            environ["REMOTE_ADDR"] = peer
            if environ.get("HTTP_X_FORWARDED_PROTO") in ("http", "https"):
                environ["wsgi.url_scheme"] = environ["HTTP_X_FORWARDED_PROTO"]
        if environ.get("HTTP_HOST") not in self.hosts:
            start_response("400 Bad Request", [])
            return [b"unknown host"]
        return self.app(environ, start_response)

def app(environ, start_response):
    start_response("200 OK", [])
    link = f"{environ['wsgi.url_scheme']}://{environ['HTTP_HOST']}/login"
    return [f"{environ['REMOTE_ADDR']} {link}".encode()]

def call(peer, **headers):
    environ = {"REMOTE_ADDR": peer, "wsgi.url_scheme": "http", "HTTP_HOST": "shop.example",
               **{"HTTP_" + k.upper(): v for k, v in headers.items()}}
    naive = environ.get("HTTP_X_FORWARDED_FOR", peer).split(",")[0]
    body = b"".join(ProxyHeaders(app, {"shop.example"})(environ, lambda s, h: None)).decode()
    print(f"{body:45} first entry says: {naive}")

call("10.0.3.7", x_forwarded_for="203.0.113.9", x_forwarded_proto="https")
call("10.0.3.7", x_forwarded_for="10.0.0.1, 203.0.113.9, 10.0.9.9", x_forwarded_proto="https")
call("198.51.100.4", x_forwarded_for="10.0.0.1", x_forwarded_proto="https")     # past the proxy
call("10.0.3.7", x_forwarded_for="203.0.113.9", host="evil.example")`, out: `203.0.113.9 https://shop.example/login        first entry says: 203.0.113.9
203.0.113.9 https://shop.example/login        first entry says: 10.0.0.1
198.51.100.4 http://shop.example/login        first entry says: 10.0.0.1
unknown host                                  first entry says: 203.0.113.9
` },
  codes: [{ title: 'PYTHON', name: "static_files.py", src: `import hashlib
import tempfile
from pathlib import Path

class Static:                                            # good for learning; nginx does it better
    def __init__(self, folder):
        self.base = Path(folder).resolve()

    def __call__(self, name, headers):
        path = (self.base / name.lstrip("/")).resolve()
        if not path.is_relative_to(self.base) or not path.is_file():
            return 404, {}, b""                          # also for everything outside
        data = path.read_bytes()
        etag = '"' + hashlib.sha256(data).hexdigest()[:8] + '"'
        hashed = path.stem.count(".") == 1               # app.3f9a1c.css
        cache = "public, max-age=31536000, immutable" if hashed else "no-cache"
        head = {"ETag": etag, "Cache-Control": cache, "X-Content-Type-Options": "nosniff"}
        if headers.get("If-None-Match") == etag:
            return 304, head, b""                        # you have it already
        return 200, head, data

with tempfile.TemporaryDirectory() as tmp:
    public = Path(tmp, "public")
    public.mkdir()
    Path(tmp, "secret.env").write_text("KEY=1")
    (public / "app.3f9a1c.css").write_bytes(b"body { color: teal }")
    (public / "index.html").write_bytes(b"<h1>Shop</h1>")
    static = Static(public)
    for name in ("app.3f9a1c.css", "index.html", "../secret.env", "nothing.png"):
        status, head, body = static(name, {})
        print(status, f"{name:15}", len(body), "bytes", head.get("Cache-Control", ""))
        if name == "index.html":
            status, _, body = static(name, {"If-None-Match": head["ETag"]})
            print(status, f"{name:15}", len(body), "bytes, asked with the ETag")`, out: `200 app.3f9a1c.css  20 bytes public, max-age=31536000, immutable
200 index.html      13 bytes no-cache
304 index.html      0 bytes, asked with the ETag
404 ../secret.env   0 bytes 
404 nothing.png     0 bytes 
` }, { title: 'PYTHON', name: "nginx.conf", norun: true, src: `# nginx in front of Gunicorn (nginx is not installed here: shown, not run)
upstream shop { server 127.0.0.1:8000; keepalive 16; }

server {
    listen 443 ssl;
    server_name shop.example;
    client_max_body_size 1m;                                 # the default, written down

    location /static/ {                                      # never reaches Python
        root /srv/shop;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    location /protected/ { internal; alias /srv/invoices/; } # only through X-Accel-Redirect

    location / {
        proxy_pass http://shop;
        proxy_http_version 1.1;
        proxy_set_header Connection "";                      # keep-alive to Gunicorn
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;   # appends
        proxy_set_header X-Forwarded-Proto $scheme;          # overwrites
        proxy_read_timeout 35s;                              # a bit more than the worker timeout
    }
    location /upload { client_max_body_size 20m; proxy_pass http://shop; }
}` }],
  quiz: [["`X-Forwarded-For: 10.0.0.1, 203.0.113.9` and you have one proxy of your own. Who is the client?",["10.0.0.1","203.0.113.9","It cannot be known"],1,"The last entry was written by your proxy. The first may have been sent by the client itself."],["A photo upload fails with 413 and your application has no log entry. Why?",["The worker was killed","The database refused it","The proxy refused the body because of its own limit"],2,"`client_max_body_size` is 1 MB in nginx by default."],["Your server-sent events arrive all at once. What helps?",["The header `X-Accel-Buffering: no`","More workers","A longer timeout"],0,"The proxy buffers answers. For streams this has to be switched off."]],
  cheat: ["Proxy: TLS, slow clients, files, limits. Python listens on 127.0.0.1 or in the private network.","Client address: `X-Forwarded-For` from right to left, skip your own proxies. Never the first entry.","Trust: Gunicorn / Uvicorn `forwarded_allow_ips`, Flask `ProxyFix(x_for=1, x_proto=1, x_host=1)`.","`Host` comes from the client: list of allowed names.","Prefix cut off → `root_path` / `SCRIPT_NAME`.","Static: hash in the name + `immutable`; HTML `no-cache` + `ETag`. Private: `X-Accel-Redirect` or a signed URL.","Streams: `X-Accel-Buffering: no`.","413 body limit, 499 client gone, 502 connection broken, 504 too slow."],
}),
/* == end reverse-proxy-python == */
/* == starlette-internals == */
'starlette-internals': lesson({
  min: 32,
  learn: ["Follow a request through Starlette and through Werkzeug","Explain how patterns become regular expressions and how a route wins","Know what a request object does lazily and what can be read only once","Build a proxy such as `request` in Flask from a `ContextVar`","Explain the thread pool for `def` views, its size and its limits","Read tracebacks and source code of both libraries without fear"],
  met: ["Input", "Operation", "Result"],
  boxes: [["route","Router","route","path and method → view"],["req","Request","doc","a comfortable view of scope or environ"],["ctx","Context","tag","whose request is it?"],["pool","Thread pool","loop","for views with plain def"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Below the framework", h: "What is really running when you write @app.get?", 
      p: ["FastAPI and Flask look like large machines, but each of them stands on a small library that does the actual web work. Below FastAPI is Starlette: routing, request, response, middleware and WebSockets for ASGI. Below Flask is Werkzeug: the same for WSGI, plus a debugger and a server for development. In a traceback most of the lines come from these two, and many strange effects have their reason there.",
          "Four questions come up again and again. Why does `/users/me` land in the view for `/users/{id}`? Why is the body empty at the second reading? How can `from flask import request` be a global variable and still belong to the right user? And why does a FastAPI application with `def` views get stuck at forty requests? For each of them we build the mechanism ourselves, in a few lines that you can run."],
      c: ["key","FastAPI = Starlette + types + validation. Flask = Werkzeug + Jinja + context."], on: ["route"], o: {"mem":{"l":"Below the framework","c":["@app.get(\"/users/{id}\")","Starlette compiles and compares","your function with id"],"hl":[2]}},
      f: [["route","mem","good","Starlette compiles and compares"]], note: "FastAPI → Starlette → ASGI       Flask → Werkzeug → WSGI", m: ["@app.get(\"/users/{id}\")","Starlette compiles and compares","your function with id"] },
    { tag: "CONCEPT", n: "Compile a path", h: "How does “/users/{id:int}” become something that can be compared?", 
      p: ["When the route is created, the pattern is translated once into a regular expression: `^/users/(?P<id>[0-9]+)$`. Each converter brings its piece and a function that turns the text into a value: `int` gives `[0-9]+` and `int()`, `str` is `[^/]+`, and `path` is `.*`, so with slashes. In Flask you write `<int:id>`, in Starlette `{id:int}`; behind it is the same idea.",
          "So an `/users/abc` does not fit the pattern with `int` at all, and the answer is 404. In FastAPI the path is usually written as `/users/{id}` and the type stands in the function: `id: int`. Then the route fits, and only the validation afterwards fails: 422 with an explanation. Both are right, but they are different places. It also explains why a second route with the same shape is never reached there: for the router both are the same."],
      c: ["key","A pattern is compiled once to a regular expression plus converters. The type in a FastAPI signature is checked later."], on: ["route"], o: {"mem":{"l":"Compile a path","c":["\"/users/{id:int}\"","^/users/(?P<id>[0-9]+)$","match: {\"id\": 7}, \"abc\": 404"],"hl":[2]}},
      f: [["route","mem","good","^/users/(?P<id>[0-9]+)$"]], note: "re.compile(r\"^/users/(?P<id>[0-9]+)$\").match(\"/users/7\")", m: ["\"/users/{id:int}\"","^/users/(?P<id>[0-9]+)$","match: {\"id\": 7}, \"abc\": 404"] },
    { tag: "PROBLEM", n: "The first one wins", h: "Why does /users/me give a 422?", 
      p: ["Starlette keeps the routes in a list and goes through it from top to bottom. The first that fits is taken. If `/users/{id}` stands above `/users/me`, then “me” is taken as an id, and FastAPI answers 422, since “me” is not a number. The cure is the order: fixed paths above paths with variables. With several routers the order of `include_router` counts, and this is easily overlooked in larger projects.",
          "Werkzeug works differently. It sorts by weight: fixed parts before variable ones, and since version 2.2 it goes through a small state machine instead of a list. So in Flask `/users/me` wins, no matter where it stands. Going through a list also costs time, and with 500 routes you can measure it, but compared with a database query it is nothing. If the path fits and only the method does not, both answer 405 with the header `Allow`."],
      c: ["warn","Starlette and FastAPI: first match wins, so fixed paths go above variables. Flask sorts by itself."], bad: ["route"], o: {"mem":{"l":"The first one wins","c":["/users/{id} above /users/me","the first one fits already","id=\"me\" → 422"],"hl":[2]}},
      f: [["route","mem","bad","the first one fits already"]], note: "routes = [Route(\"/users/me\", me), Route(\"/users/{id}\", user)]", m: ["/users/{id} above /users/me","the first one fits already","id=\"me\" → 422"] },
    { tag: "CONCEPT", n: "Mount", h: "How does an app get into another app?", 
      p: ["`Mount(\"/admin\", app=admin)` compares only the beginning of the path. The rest is handed on: the inner app gets a copy of the scope in which `root_path` is longer by `/admin`, and it compares the rest with its own routes. In WSGI the same thing is a fixed part of the standard: `SCRIPT_NAME` is what has been used up already, `PATH_INFO` what is still left. Werkzeug’s `DispatcherMiddleware` moves the border between them.",
          "Because everything has the same signature, the inner app can be anything: a second FastAPI, `StaticFiles`, or an old Flask application behind an adapter. This is a good way to move from one framework to another, piece by piece. The outer middleware also runs for the mounted app, but its dependencies and error handlers do not. And whoever builds links must use `request.url_for(…)`, otherwise the prefix is missing."],
      c: ["key","A mount cuts off the front of the path and passes the rest to another application."], on: ["route"], o: {"mem":{"l":"Mount","c":["/admin/users, Mount(\"/admin\")","root_path \"/admin\", rest \"/users\"","the inner router compares /users"],"hl":[2]}},
      f: [["route","mem","good","root_path \"/admin\", rest \"/users\""]], note: "WSGI: SCRIPT_NAME + PATH_INFO      ASGI: path stays whole, root_path marks the front part", m: ["/admin/users, Mount(\"/admin\")","root_path \"/admin\", rest \"/users\"","the inner router compares /users"] },
    { tag: "CONCEPT", n: "The request object", h: "What does Request do, and when?", 
      p: ["Almost nothing at the beginning: it only keeps the scope and `receive`. `request.headers`, `request.query_params` and `request.cookies` are made at the first access and then kept. This is called lazy, and it is sensible, since most views need only a small part. `Headers` compares names without regard to capital letters, and `getlist` gives several values with the same name, which a normal dict cannot do.",
          "The body is something else, because it has to be waited for. `await request.body()` collects all pieces and keeps the result, so you may call it several times. `await request.json()` uses it. `request.stream()` gives the pieces as they come and keeps nothing: after it `body()` raises “Stream consumed”. In a middleware you see a second effect: each layer makes its own `Request` object, with its own memory. Whoever reads there takes the data away from the view, unless a new `receive` is passed on."],
      c: ["warn","`body()` is kept in this one object. `stream()` can be read only once."], on: ["req"], o: {"mem":{"l":"The request object","c":["await request.body(), twice","collected once, then from memory","the same bytes"],"hl":[2]}},
      f: [["req","mem","good","collected once, then from memory"]], note: "data = await request.json();   request.headers[\"x-id\"] == request.headers[\"X-ID\"]", m: ["await request.body(), twice","collected once, then from memory","the same bytes"] },
    { tag: "THEORY", n: "Global, yet right", h: "How can `request` be a global variable in Flask?", 
      p: ["`from flask import request` gives every module the same object. If this were the request itself, two users would get in each other’s way at once. In truth it is a `LocalProxy`: an empty shell which, at each access, asks “which request is running here?” and passes the access on. `request.path` becomes `current().path`. The answer to the question is in a `ContextVar`, which has its own value in each thread and each task.",
          "For every request Flask puts a context object into this variable, and takes it out at the end. In between `request`, `session`, `current_app` and `g` work. Outside you get “Working outside of request context”: nobody has put anything in. This happens in threads you start yourself, in scripts and in tests. The cure is `with app.app_context():`, or passing the values you need as parameters, which is nearly always the better way."],
      c: ["key","`request` in Flask is a proxy. At each access it reads the current request from a `ContextVar`."], on: ["ctx"], o: {"mem":{"l":"Global, yet right","c":["request.path in two threads","the proxy asks its ContextVar","each one sees its own path"],"hl":[2]}},
      f: [["ctx","mem","good","the proxy asks its ContextVar"]], note: "request = LocalProxy(lambda: _current.get().request)", m: ["request.path in two threads","the proxy asks its ContextVar","each one sees its own path"] },
    { tag: "TRADE-OFF", n: "Parameter or proxy", h: "Why does FastAPI pass the request as an argument?", 
      p: ["In Starlette the view gets the request as a parameter: `async def user(request)`. In FastAPI you name what you need, and it is passed in. Everything a function needs is in its signature, a test calls it with arguments, and the type checker helps. With a proxy, any function deep in the code may suddenly read `request.headers`. This is comfortable, and later the function cannot be used in a background job any more.",
          "On the other hand, a proxy saves you from handing something through ten levels, and for a request id in the log it is just right. As a rule of thumb: technical data for observation, such as an id or a trace, may live in a `ContextVar`. Data that the logic depends on, such as user, tenant or language, should be a parameter. A service function that needs a user should say so: `def cancel(order, by: User)`."],
      c: ["key","What the logic needs is a parameter. What only the log needs may be context."], on: ["ctx"], o: {"mem":{"l":"Parameter or proxy","c":["def cancel(order_id) reads request.user","cannot run in a job, hard to test","def cancel(order, by)"],"hl":[2]}},
      f: [["ctx","mem","good","cannot run in a job, hard to test"]], note: "async def user(request: Request): request.path_params[\"id\"]", m: ["def cancel(order_id) reads request.user","cannot run in a job, hard to test","def cancel(order, by)"] },
    { tag: "CONCEPT", n: "The thread pool", h: "What happens with a view that is a plain def?", 
      p: ["Starlette looks at the function when the route is created: is it a coroutine function? If yes, it is awaited on the event loop. If not, it runs in a thread: `await run_in_threadpool(view, request)`, which is `anyio.to_thread.run_sync` inside. Meanwhile the loop is free and serves the others. So a `def` view with a blocking database driver is right, and `async def` with the same driver is wrong.",
          "FastAPI does this also for dependencies: every `def` dependency takes a thread of its own, one after the other. If it only reads a header, that is wasted effort, and `async def` is the cheaper choice there. The context is copied into the thread, so a request id from a `ContextVar` can be read. What you set in there does not come back out, since it was a copy. Exceptions, by contrast, arrive in the caller as usual."],
      c: ["key","`def` → thread, the loop stays free. `async def` → on the loop, so nothing may block."], on: ["pool"], o: {"mem":{"l":"The thread pool","c":["def view(): old_driver.query()","run_in_threadpool","other requests go on"],"hl":[2]}},
      f: [["pool","mem","good","run_in_threadpool"]], note: "is_async = inspect.iscoroutinefunction(view)", m: ["def view(): old_driver.query()","run_in_threadpool","other requests go on"] },
    { tag: "PROBLEM", n: "Forty at a time", h: "Why does everything stop although the CPU sleeps?", 
      p: ["The pool has a limit: AnyIO allows 40 threads per process by default. If an external service takes ten seconds and forty `def` views are waiting for it, the forty-first waits too, and so does every other `def` view, even the health check. `FileResponse`, uploads and background tasks with `def` use the same limit. From outside the application looks dead, the CPU is at 2 %, and nothing appears in the log.",
          "You can raise the number at startup: `anyio.to_thread.current_default_thread_limiter().total_tokens = 100`. That moves the limit but does not remove it, and your database pool must fit. Better: set a short timeout for each external call; write the slow calls with an asynchronous client; give a slow service its own limiter, so that it cannot take away all threads from the others. And make the health check `async def`: then it needs no thread."],
      c: ["warn","40 threads for all `def` views, dependencies and files together. One slow service can take them all."], bad: ["pool"], o: {"mem":{"l":"Forty at a time","c":["40 views wait 10 s each","number 41 gets no thread","even /health hangs"],"hl":[2]}},
      f: [["pool","mem","bad","number 41 gets no thread"]], note: "anyio.to_thread.current_default_thread_limiter().total_tokens = 100", m: ["40 views wait 10 s each","number 41 gets no thread","even /health hangs"] },
    { tag: "CONCEPT", n: "Responses and errors", h: "How does a return value become an answer?", 
      p: ["Starlette wants a `Response` object; it is itself an application and sends the messages. `JSONResponse` encodes at creation, so an error there still becomes a clean 500. `StreamingResponse` gets an iterator, and what goes wrong in it comes too late. In FastAPI the return value is first checked against the `response_model` and then encoded. Flask is generous: a str, a dict, a tuple `(body, 404)` or a generator, all go through `make_response`.",
          "For errors there is a table: exception class → function. `HTTPException(404)` is caught by the inner layer, `ExceptionMiddleware`, close to the router. Everything unknown goes to `ServerErrorMiddleware`, quite outside. It sends a 500 and then raises the exception again, so that the server can log it. This is why your own middleware sees a 404 as a normal response, but a bug as an exception. Handlers are searched by the `__mro__`, so one for `ShopError` also covers its subclasses."],
      c: ["key","Known exceptions become answers near the router, unknown ones become a 500 at the very outside."], on: ["req"], o: {"mem":{"l":"Responses and errors","c":["raise OutOfStock","handler for its base class ShopError","409 with a JSON body"],"hl":[2]}},
      f: [["req","mem","good","handler for its base class ShopError"]], note: "@app.exception_handler(ShopError)", m: ["raise OutOfStock","handler for its base class ShopError","409 with a JSON body"] },
    { tag: "CASE", n: "Read a traceback", h: "Where in 60 lines is your mistake?", 
      p: ["A traceback from FastAPI begins with Uvicorn, goes through `applications.py`, `middleware/errors.py`, your middleware, `routing.py`, `concurrency.py` and ends in your view. It looks frightening, but after this lesson you know each station: server, outer error layer, middleware, inner error layer, router, thread pool. The path is the onion from outside to inside. The last line in a file of your own is nearly always the place you are looking for.",
          "The other way round, the stations tell you what cannot be the reason. If `routing.py` does not appear, the request never reached a route: look at the middleware. If `run_in_threadpool` is there, the view was a plain `def`. If you see an `ExceptionGroup`, a task group is involved, as with `BaseHTTPMiddleware` or a stream. Reading the source is allowed too: `starlette/routing.py` has a good thousand lines, the most important part of them fits on two screens."],
      c: ["key","Read from below up to the first file of your own. The lines above it are the onion."], on: ["route"], o: {"mem":{"l":"Read a traceback","c":["60 lines of traceback","server, layers, router, thread pool, view","the last own file is the place"],"hl":[2]}},
      f: [["route","mem","good","server, layers, router, thread pool, view"]], note: "python -c \"import starlette.routing as r; print(r.__file__)\"", m: ["60 lines of traceback","server, layers, router, thread pool, view","the last own file is the place"] },
    { tag: "INTERVIEW", n: "Questions about the inside", h: "What is asked when somebody says “I know FastAPI”?", 
      p: ["“`def` or `async def`?” Only those who mention the thread pool and its limit of 40 have really worked with it. “How does a request object get into the view?” The router copies `path_params` into the scope, wraps it in a `Request` and calls the function. “Why is `request` in Flask thread-safe?” A proxy that reads a `ContextVar`. “What is the difference between 404, 405 and 422?” No route fits, only the method does not fit, or the route fits but the values are invalid.",
          "A popular task is “write a small router”. Compile the patterns once, go through them, remember whether the path fitted with another method, and convert the values. Then say in passing that the order matters and how Werkzeug avoids that. With this you show both, that you can write it and that you know why the finished libraries do it in a different way."],
      c: ["key","Mechanism plus limit: “a thread pool, 40 by default, shared by all def views”."], on: ["pool"], o: {"mem":{"l":"Questions about the inside","c":["“404, 405 or 422?”","no route, wrong method, wrong value","three different places in the code"],"hl":[2]}},
      f: [["pool","mem","good","no route, wrong method, wrong value"]], note: "404: no pattern fits    405: path fits, method does not    422: validation", m: ["“404, 405 or 422?”","no route, wrong method, wrong value","three different places in the code"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A pattern is compiled once into a regular expression with converters. Starlette takes the first route that fits, Werkzeug sorts by weight. A mount cuts off the prefix and hands the rest to another application. The request object is lazy, keeps a body it has read, and a stream can be read only once. Known exceptions become answers inside, unknown ones a 500 outside.",
          "In Flask `request` is a proxy to a `ContextVar`; in Starlette it is a parameter. A `def` view runs in a pool of 40 threads, an `async def` view on the loop. If something hangs with an idle CPU, this pool is the first suspect. None of it is magic: each mechanism here needs between ten and thirty lines of Python, and you have now seen them all."],
      c: ["key","First match, lazy request, proxy or parameter, 40 threads. Four sentences explain most surprises."], on: ["route"], o: {"mem":{"l":"The rules","c":["path + method","router → request → loop or thread","response, or a handler for the error"],"hl":[2]}},
      f: [["route","mem","good","router → request → loop or thread"]], note: "40 = default limit of AnyIO, per process", m: ["path + method","router → request → loop or thread","response, or a handler for the error"],
      table: [["Question","Starlette / FastAPI","Werkzeug / Flask"],["which route wins?","the first in the list","the most specific"],["request","parameter","proxy to a `ContextVar`"],["`def` view","thread pool, 40","the thread of the worker"],["sub-application","`Mount`, `root_path`","`DispatcherMiddleware`, `SCRIPT_NAME`"]] },
  ],
  code: { title: 'PYTHON', name: "mini_starlette.py", src: `import inspect
import json
import re

CONVERTERS = {"str": (r"[^/]+", str), "int": (r"[0-9]+", int), "path": (r".*", str)}

def compile_path(pattern):                               # "/users/{id:int}"
    regex, convert, pos = "^", {}, 0
    for m in re.finditer(r"{(\\w+)(?::(\\w+))?}", pattern):
        piece, convert[m[1]] = CONVERTERS[m[2] or "str"]
        regex += re.escape(pattern[pos:m.start()]) + f"(?P<{m[1]}>{piece})"
        pos = m.end()
    return re.compile(regex + re.escape(pattern[pos:]) + "$"), convert

class Request:
    def __init__(self, scope, receive):
        self.scope, self._receive = scope, receive

    @property
    def path_params(self):
        return self.scope["path_params"]

    async def body(self):
        if not hasattr(self, "_body"):                   # read once, then keep
            self._body, more = b"", True
            while more:
                m = await self._receive()
                self._body += m.get("body", b"")
                more = m.get("more_body", False)
        return self._body

class JSONResponse:                                      # an application itself
    def __init__(self, data, status=200):
        self.body, self.status = json.dumps(data).encode(), status

    async def __call__(self, scope, receive, send):
        await send({"type": "http.response.start", "status": self.status,
                    "headers": [(b"content-type", b"application/json")]})
        await send({"type": "http.response.body", "body": self.body})

class Route:
    def __init__(self, pattern, view, methods=("GET",)):
        self.regex, self.convert = compile_path(pattern)
        self.view, self.methods = view, methods

    def match(self, scope):                              # None, "partial" (405) or "full"
        if not (m := self.regex.match(scope["path"])):
            return None, {}
        values = {k: self.convert[k](v) for k, v in m.groupdict().items()}
        return ("full" if scope["method"] in self.methods else "partial"), values

    async def handle(self, scope, receive, send):
        response = self.view(Request(scope, receive))
        if inspect.iscoroutine(response):                # Starlette: a def view goes into a thread
            response = await response
        await response(scope, receive, send)

class Mount:
    def __init__(self, prefix, app):
        self.prefix, self.app = prefix, app

    def match(self, scope):
        return ("full" if scope["path"].startswith(self.prefix + "/") else None), {}

    async def handle(self, scope, receive, send):
        # simplified: Starlette leaves "path" whole and lets the inner router subtract root_path
        await self.app({**scope, "root_path": scope.get("root_path", "") + self.prefix,
                        "path": scope["path"].removeprefix(self.prefix)}, receive, send)

class Router:
    def __init__(self, *routes):
        self.routes = routes

    async def __call__(self, scope, receive, send):
        partial = False
        for route in self.routes:                        # the first full match wins
            kind, values = route.match(scope)
            if kind == "full":
                return await route.handle({**scope, "path_params": values}, receive, send)
            partial = partial or kind == "partial"
        await JSONResponse({"error": "method" if partial else "not found"}, 405 if partial else 404)(scope, receive, send)

async def user(request):
    return JSONResponse({"user": request.path_params["id"]})

async def me(request):
    return JSONResponse({"me": True})

async def echo(request):
    await request.body()
    return JSONResponse({"twice": (await request.body()).decode()})

def where(request):
    return JSONResponse({"root": request.scope["root_path"], "path": request.scope["path"]})

app = Router(Route("/users/{id:int}", user), Route("/echo", echo, methods=("POST",)),
             Route("/files/{id}", user), Route("/files/me", me),        # too late!
             Mount("/admin", Router(Route("/{rest:path}", where))))

async def call(method, path, *parts):
    events = iter([{"body": p, "more_body": p != parts[-1]} for p in parts])
    async def receive():
        return next(events)
    async def send(m):
        print(m["status"] if "status" in m else m["body"].decode(), end="  ")
    print(f"{method} {path}", end=" -> ")
    await app({"type": "http", "method": method, "path": path}, receive, send)
    print()

await call("GET", "/users/7")
await call("GET", "/users/abc")
await call("GET", "/files/me")
await call("GET", "/echo")
await call("POST", "/echo", b"ab", b"cd")
await call("GET", "/admin/a/b")`, out: `GET /users/7 -> 200  {"user": 7}  
GET /users/abc -> 404  {"error": "not found"}  
GET /files/me -> 200  {"user": "me"}  
GET /echo -> 405  {"error": "method"}  
POST /echo -> 200  {"twice": "abcd"}  
GET /admin/a/b -> 200  {"root": "/admin", "path": "/a/b"}  
` },
  codes: [{ title: 'PYTHON', name: "proxy.py", src: `from contextvars import ContextVar, copy_context
from types import SimpleNamespace

class LocalProxy:                                        # what flask.request is
    def __init__(self, find):
        object.__setattr__(self, "_find", find)

    def __getattr__(self, name):
        return getattr(self._find(), name)

    def __setattr__(self, name, value):
        setattr(self._find(), name, value)

_current = ContextVar("current")

def _find():
    try:
        return _current.get()
    except LookupError:
        raise RuntimeError("Working outside of request context.") from None

request = LocalProxy(_find)                              # one global object for all modules

def view():
    return f"{request.path} for {request.user}"          # no parameter

def handle(path, user):
    token = _current.set(SimpleNamespace(path=path, user=user))
    try:
        result = view()
        request.user = "changed"                         # reaches only this request
        return result
    finally:
        _current.reset(token)

a, b = copy_context(), copy_context()                    # two requests side by side
a.run(_current.set, SimpleNamespace(path="/ann", user="ann"))
b.run(_current.set, SimpleNamespace(path="/ben", user="ben"))
print(a.run(view), "|", b.run(view), "|", a.run(view))
print(handle("/cart", "eve"))
try:
    view()
except RuntimeError as e:
    print("RuntimeError:", e)`, out: `/ann for ann | /ben for ben | /ann for ann
/cart for eve
RuntimeError: Working outside of request context.
` }, { title: 'PYTHON', name: "thread_pool.py", local: "threads", src: `import asyncio
import threading

limit = asyncio.Semaphore(4)                             # Starlette: 40, from AnyIO
answered = threading.Event()                             # the external service, slow until we say so

async def run_in_threadpool(f, *args):
    async with limit:
        return await asyncio.to_thread(f, *args)

def slow_service():
    answered.wait()

async def health_async():
    return "ok"

def health_def():
    return "ok"

async def main():
    busy = [asyncio.create_task(run_in_threadpool(slow_service)) for _ in range(4)]
    while not limit.locked():                            # until all four threads are taken
        await asyncio.sleep(0)
    with_async = asyncio.create_task(health_async())
    with_def = asyncio.create_task(run_in_threadpool(health_def))
    await asyncio.sleep(0.2)
    print("async def /health answered:", with_async.done())
    print("def /health answered:      ", with_def.done(), "(all threads are taken)")
    answered.set()                                       # the slow service has finished at last
    await asyncio.gather(*busy)
    print("def /health now:           ", await with_def)

asyncio.run(main())`, out: `async def /health answered: True
def /health answered:       False (all threads are taken)
def /health now:            ok
` }, { title: 'PYTHON', name: "werkzeug_parts.py", lib: "Werkzeug 3.1", src: `from werkzeug.exceptions import HTTPException
from werkzeug.routing import Map, Rule
from werkzeug.test import Client
from werkzeug.wrappers import Request, Response

urls = Map([Rule("/users/<name>", endpoint="user"),      # the general one stands first …
            Rule("/users/me", endpoint="me", methods=["GET"])])

@Request.application                                     # makes a WSGI app of a function
def app(request):
    try:
        endpoint, values = urls.bind_to_environ(request.environ).match()
    except HTTPException as e:
        return e                                         # an HTTPException is a response too
    return Response(f"{endpoint} {values} {request.args.getlist('tag')}")

client = Client(app)
for method, path in (("GET", "/users/ann?tag=a&tag=b"), ("GET", "/users/me"),   # … and still loses
                     ("GET", "/nothing")):
    r = client.open(path, method=method)
    print(r.status, "|", r.text if r.status_code == 200 else r.text.splitlines()[3])`, out: `200 OK | user {'name': 'ann'} ['a', 'b']
200 OK | me {} []
404 NOT FOUND | <h1>Not Found</h1>
` }],
  quiz: [["In FastAPI `/users/{id}` stands above `/users/me`. What does `/users/me` call?",["The view for `/users/me`","The view for `/users/{id}`","Neither, 404"],1,"Starlette takes the first route that fits. Fixed paths go first."],["What does Starlette do with a view that is a plain `def`?",["It runs it in a thread pool with 40 places by default","It runs it on the event loop","It refuses it"],0,"So a blocking driver does not stop the loop. The 40 places are shared by all."],["What is `flask.request`?",["The request itself, a new import for each","A copy per module","A proxy that reads the current request from a ContextVar"],2,"That is why the same global name gives each thread its own request."]],
  cheat: ["Pattern → regular expression + converters, once per route. `{id:int}` in Starlette, `<int:id>` in Flask.","Starlette, FastAPI: first match wins. Werkzeug: the most specific wins.","404 no path, 405 only the method is wrong, 422 values are invalid.","`Mount(\"/admin\", app)`: prefix to `root_path`, the rest to the inner app. WSGI: `SCRIPT_NAME`, `PATH_INFO`.","`await request.body()` is kept; `request.stream()` works only once.","`flask.request` = `LocalProxy` → `ContextVar`. Outside a request: RuntimeError.","`def` view → thread, 40 per process (AnyIO). `async def` → loop, never block.","Hangs with an idle CPU: look at the thread pool and at missing timeouts."],
}),
/* == end starlette-internals == */
};
