export default {
/* == fastapi-internals == */
'fastapi-internals': [
  ["m", "What is FastAPI itself in the building?", ["A server like Uvicorn","A thin layer that connects Starlette and Pydantic through your signature","A copy of Flask with types","A part of Pydantic"], 1, "The web comes from Starlette, checking from Pydantic."],
  ["m", "When does FastAPI read the signature of your function?", ["With each request","With the first request","Once, when the decorator runs at import","When `/docs` is opened"], 2, "After that each request only carries out the plan."],
  ["m", "A parameter has a type for which Pydantic knows no checker. When do you notice?", ["At the start, by a `FastAPIError`","With the first request, by a 422","Never","Only in the documentation"], 0, "The checkers are built at import."],
  ["m", "Where does `count: int = 1` come from if the path does not contain `count`?", ["From the body","From a header","From the environment","From the query"], 3, "Simple types without a mark come from the query."],
  ["m", "Where does FastAPI expect `tags: list[str]` without a mark?", ["In the query","In the body","In the path","Nowhere, it is an error"], 1, "For `?tags=a&tags=b` write `Annotated[list[str], Query()]`."],
  ["m", "A route has one model parameter, and you add a second one. What changes for the clients?", ["Nothing","The second one comes from the query","The body must now contain both under the names of the parameters","The route needs a new path"], 2, "`Body(embed=True)` fixes this form from the beginning."],
  ["m", "What is the main advantage of `Annotated[int, Query(ge=1)] = 1` over `int = Query(1, ge=1)`?", ["The default is a real number, also when the function is called directly","It is checked faster","It works without Pydantic","It appears twice in the documentation"], 0, "In the old form the function gets a `Query` object when you call it yourself."],
  ["m", "In which order does the router try the routes?", ["The most specific first","Alphabetically","The shortest first","In the order in which they were added"], 3, "So fixed paths belong before those with parameters."],
  ["m", "`/shows/{show}` with `show: int` stands above `/shows/next`. What does `GET /shows/next` give?", ["The next show","422","404","500"], 1, "The type is only checked after the route has been chosen."],
  ["m", "What does `/shows/{show:int}` change?", ["The number is converted twice","Only the documentation","Starlette checks the path itself, so `next` does not fit","The parameter becomes optional"], 2, "The router then goes on to the next route."],
  ["m", "A request has a wrong path value and a missing field in the body. What does the client get?", ["One 422 with both errors","Only the first error","A 400 without details","Two responses"], 0, "`loc` says where each error lies."],
  ["m", "Your function returns data that do not fit the `response_model`. Result?", ["422","200 without the wrong field","400","500, because the server made the mistake"], 3, "Behind it is a `ResponseValidationError`."],
  ["m", "Which return value is **not** checked against the response model?", ["A dict","A `Response` that you built yourself","A row of the database","A list of dicts"], 1, "FastAPI hands it on as it is."],
  ["m", "What does the response model do with additional fields in a dict?", ["It raises an error","It sends them along","It leaves them out","It renames them"], 2, "So `password_hash` stays inside."],
  ["m", "A function needs 20 ms, the response 250 ms. What is the likely reason?", ["Checking and turning a large result into JSON","A slow middleware of Starlette","The import of the module","The documentation"], 0, "It happens after your `return`, so a timer within the function does not see it."],
  ["m", "When is the OpenAPI schema built?", ["At import","With each call of `/docs`","When the server stops","With the first call, and then it is kept"], 3, "New versions build it again only when routes have been added since."],
  ["m", "What is `/docs`?", ["A page that FastAPI computes for each route","A small HTML page that loads and draws `openapi.json`","A copy of your source code","A separate server"], 1, "The schema is the actual product."],
  ["m", "Which place sees requests for which no route exists?", ["A dependency","A route class","A middleware","The response model"], 2, "It lies outside the router. All others need a route that fits."],
  ["m", "What do you need a route class of your own for?", ["To put something around exactly one route or router, with access to request and response","To add a new path","To choose the server","To use `async def`"], 0, "`get_route_handler()` returns the function that you wrap."],
  ["m", "Why does “Hello World” say little about the speed of your application?", ["Because it has no types","Because Uvicorn is slow at the start","Because it is not measured in Python","Because queries and large answers usually take far longer than the framework"], 3, "The overhead lies in the range of microseconds."],
  ["o", `import inspect
from typing import Annotated, get_type_hints
def book(show: int, count: Annotated[int, "1–6"] = 1): ...
s = inspect.signature(book)
print(list(s.parameters), s.parameters["count"].default, get_type_hints(book)["count"], get_type_hints(book, include_extras=True)["count"].__metadata__)`, ["['show'] 1 <class 'int'> ('1–6',)","['show', 'count'] 1 <class 'int'> ('1–6',)","['show', 'count'] 1 1–6 ('1–6',)","['show', 'count'] 1–6 <class 'int'> (1,)"], 1, "The note stands beside the type. Only `include_extras=True` shows it."],
  ["o", `class Query:
    def __init__(self, default): self.default = default
def old(count: int = Query(1)): return count
def new(count: int = 1): return count * 2
print(type(old()).__name__, new())`, ["Query 2","int 2","Query 1","NoneType 2"], 0, "Called directly, the old form hands over the mark instead of the number."],
  ["o", `import re
routes = [r"^/shows/(?P<show>[^/]+)$", r"^/shows/next$"]
def find(path, rs): return next((i for i, r in enumerate(rs) if re.match(r, path)), None)
print(find("/shows/next", routes), find("/shows/next", routes[::-1]), find("/shows/3/x", routes))`, ["1 0 None","0 1 None","0 0 None","1 1 0"], 2, "The first one that fits wins, in both orders it is number 0. `[^/]+` does not go over a slash."],
  ["o", `SIMPLE = (int, float, str, bool)
def source(name, kind, path, mark=None):
    if mark: return mark
    if "{" + name + "}" in path: return "path"
    return "query" if kind in SIMPLE else "body"
p = "/shows/{show}"
print([source(*a) for a in (("show", int, p), ("day", str, p), ("tags", list, p), ("tags", list, p, "query"), ("show", dict, p))])`, ["['path', 'query', 'query', 'query', 'body']","['query', 'query', 'body', 'query', 'body']","['path', 'query', 'body', 'body', 'path']","['path', 'query', 'body', 'query', 'path']"], 3, "Mark, then the name in the path, then simple types, then the rest."],
  ["o", `def check(data, spec):
    errors = [(k, "missing") for k in spec if k not in data]
    errors += [(k, "type") for k, t in spec.items() if k in data and not isinstance(data[k], t)]
    return errors or {k: data[k] for k in spec}
spec = {"id": int, "row": str}
print(check({"id": "x"}, spec), check({"id": 1, "row": "C", "secret": 2}, spec))`, ["[('row', 'missing')] {'id': 1, 'row': 'C'}","[('row', 'missing'), ('id', 'type')] {'id': 1, 'row': 'C'}","[('row', 'missing'), ('id', 'type')] {'id': 1, 'row': 'C', 'secret': 2}","[('id', 'type')] {'id': 1, 'row': 'C'}"], 1, "All errors together, and unknown fields stay inside."],
  ["o", `log = []
def layer(name, inner):
    def call(x): log.append(name + "↓"); r = inner(x); log.append(name + "↑"); return r
    return call
app = layer("outer", layer("inner", lambda x: x * 2))
print(app(2), " ".join(log))`, ["4 outer↓ inner↓ inner↑ outer↑","4 outer↓ outer↑ inner↓ inner↑","4 inner↓ outer↓ outer↑ inner↑","2 outer↓ inner↓ inner↑ outer↑"], 0, "The outer one sees the request first and the response last."],
  ["o", `from typing import Annotated
from fastapi import FastAPI, Query, Request
from pydantic import BaseModel
class Seat(BaseModel): n: int
app = FastAPI()
@app.post("/shows/{show}")
def book(show: int, seat: Seat, request: Request, day: str = "", ids: Annotated[list[int], Query()] = []): ...
d = app.routes[-1].dependant
print([[p.name for p in getattr(d, k + "_params")] for k in ("path", "query", "body")], d.request_param_name)`, ["[['show'], ['day'], ['seat', 'ids']] request","[['show'], ['day', 'ids', 'request'], ['seat']] None","[['show'], ['day', 'ids'], ['seat']] request","[['show', 'day'], ['ids'], ['seat']] request"], 2, "`Request` is handed over itself and is no parameter of the client.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import FastAPI
from fastapi.testclient import TestClient
app = FastAPI()
@app.get("/a/{x}")
def a(x: int): return x
@app.get("/a/me")
def b(): return "me"
@app.get("/b/{x:int}")
def c(x: int): return x
@app.get("/b/me")
def d(): return "me"
t = TestClient(app)
print([t.get(p).status_code for p in ("/a/me", "/b/me", "/b/3", "/c")])`, ["[200, 200, 200, 404]","[422, 404, 200, 404]","[422, 422, 200, 404]","[422, 200, 200, 404]"], 3, "Only the type in the path itself takes part in the choice of the route.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import FastAPI, Response
from fastapi.testclient import TestClient
from pydantic import BaseModel
class Out(BaseModel): id: int
app = FastAPI()
@app.get("/a")
def a() -> Out: return {"id": "7", "secret": 1}
@app.get("/b", response_model=Out)
def b(): return Response("free text")
@app.get("/c")
def c() -> Out: return {"id": "x"}
t = TestClient(app, raise_server_exceptions=False)
print(t.get("/a").json(), t.get("/b").text, t.get("/c").status_code)`, ["{'id': 7} free text 500","{'id': '7', 'secret': 1} free text 422","{'id': 7, 'secret': 1} {} 500","{'id': 7} free text 422"], 0, "Converted and filtered, passed through unchecked, and an error of the server.", {"lib":"FastAPI 0.168"}],
  ["o", `from typing import Annotated
from fastapi import FastAPI, Query
app = FastAPI()
def bad(count: Annotated[int, Query()] = Query(3)): ...
try: app.get("/bad")(bad); a = "ok"
except AssertionError: a = "refused"
@app.get("/good")
def good(count: Annotated[int, Query(ge=1)] = 3): return count
print(a, good(), good(-5))`, ["ok 3 -5","refused 3 -5","refused 3 422","refused Query(3) -5"], 1, "Two marks contradict each other. And a direct call checks nothing: that is done by FastAPI, not by the function.", {"lib":"FastAPI 0.168"}],
  ["o", `from fastapi import FastAPI
app = FastAPI()
@app.get("/a")
def a(): ...
n = len(app.openapi()["paths"])
@app.get("/b")
def b(): ...
m = len(app.openapi()["paths"])
same = app.openapi() is app.openapi()
app.openapi()["paths"].clear()
print(n, m, same, len(app.openapi()["paths"]))`, ["1 2 False 2","1 1 True 2","1 2 True 0","1 2 True 2"], 2, "The dict is built again when routes have been added, otherwise the same one is kept, with all your changes in it.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel
class A(BaseModel): x: int
class B(BaseModel): y: int
app = FastAPI()
@app.post("/one")
def one(a: A): return "ok"
@app.post("/two")
def two(a: A, b: B): return "ok"
t = TestClient(app)
print([t.post(p, json=j).status_code for p, j in (("/one", {"x": 1}), ("/two", {"x": 1, "y": 2}), ("/two", {"a": {"x": 1}, "b": {"y": 2}}))])`, ["[200, 200, 422]","[422, 422, 200]","[200, 200, 200]","[200, 422, 200]"], 3, "With two models each stands under its own name in the body.", {"lib":"FastAPI 0.168"}],
  ["t", "Describe what happens in FastAPI between import and the first response.", "At import the decorator creates an APIRoute: the path becomes a pattern, the signature is read with resolved annotations, each parameter gets a source and a checker from Pydantic, and dependencies are read in the same way. With the first request the chain of middleware is built. The router takes the first fitting route, reads the body, resolves dependencies and checks all values, collecting the errors. Then it calls my function, checks and filters the result with the response model and writes JSON. The schema arises separately, when somebody asks for it."],
  ["t", "How does FastAPI decide where a parameter comes from, and which surprises follow?", "An explicit mark such as Query, Header, Body or Depends wins. Special types such as Request get the object. A name that occurs in the path comes from there. Simple types come from the query, everything else from the body. Surprises: a list without a mark is looked for in the body, and a second body model changes the form of the JSON, since each then stands under its own name. I therefore mark lists with Query, use Body(embed=True) if a second model is likely, and look at openapi.json in the review."],
  ["t", "What is the point of Annotated in FastAPI?", "The type stays a real type for the type checker, the rule for FastAPI stands beside it as a note, and the default value is a real value. Before, the default was a Query object, and whoever called the function directly in a test got this object. Besides, I can name the combination, for example CurrentUser or PageSize, and use it in many routes, so a rule is changed in one place. Notes of several libraries can stand side by side. FastAPI refuses a mark in both places at import."],
  ["t", "Why does a wrong response lead to a 500 while a wrong request leads to a 422?", "A 422 says that the client has sent something that does not fit; it can repair that. If the return value does not fit the response model, my code has broken its promise, and the client can do nothing about it, so it is a server error, a ResponseValidationError. The check protects clients from wrong data and filters fields that must not go out. It does not work for a Response that I build myself, and an object that already is an instance of the model is not checked again."],
  ["t", "A route is slow although its function is fast. How do you proceed?", "I measure from outside, in a middleware or with a load test, since checking and JSON come after the return. Then I look at the size of the result: thousands of rows are checked and serialised, in an async route even on the event loop, which blocks everybody. I limit with pages, leave out fields, state a response model so that Pydantic writes the JSON directly, and avoid building models twice. For very large answers I stream or let the database make the JSON. Only then do I think of another framework."],
  ["t", "Middleware, dependency, exception handler, route class: when do you take which?", "A middleware for everything that concerns all requests, also those without a route: request number, timing, CORS. It knows no parameters. A dependency for values and checks a route needs: user, session, limits; it appears in the documentation and can be exchanged in tests. An exception handler turns errors of my domain into responses in one place. A route class if I need both ends of certain routes, for instance the raw body before parsing or the finished response. I begin with the dependency, for it is the most visible and easiest to test."],
  ["t", "How do you use the OpenAPI schema beyond the documentation page?", "I treat it as the contract. openapi.json lies in Git, a test compares it with app.openapi(), so each change of the interface is visible in the review. Clients are generated from it, therefore I give stable operation ids by generate_unique_id_function. Errors are described with responses, models have examples. A comparison tool reports breaking changes. What I do not do is patch the schema by hand to say something else than the code, since then the greatest advantage, that both come from the same source, is gone."],
  ["t", "What are the roles of Uvicorn, Starlette and Pydantic, and why does it matter?", "Uvicorn is the server: it accepts connections, speaks HTTP and calls the app through ASGI. Starlette is the web toolkit: routing, middleware, requests, responses, websockets. Pydantic checks and converts data and knows nothing about the web. FastAPI connects them. It matters for searching: a problem with keep-alive lies in the server, one with the order of middleware in Starlette, one with a validator in Pydantic. And it matters for changing: any ASGI server fits, and any Starlette middleware can be used."],
  ["t", "Why do errors in the order of routes happen, and how do you prevent them?", "The router goes through the routes in the order in which they were added and takes the first whose pattern fits; the types of the function are not asked for that. So /shows/{show} swallows /shows/next and answers with 422. I write fixed paths first, or put the type into the path, {show:int}, so that the pattern itself is stricter. With several routers the order of include_router counts too. A test that calls each documented path once with sensible values finds routes which can never be reached."],
  ["t", "When would you use plain Starlette instead of FastAPI?", "When there is nothing to check or describe: a proxy that passes on bytes, a health check, a simple websocket hub with very many messages, or a library that should have few dependencies. The gain is in microseconds per request, so for routes with database queries it is not a reason. Both can be mixed, since FastAPI is a Starlette app: I can mount a Starlette app or add plain routes, which then do not stand in the schema. For an ordinary API I take FastAPI, because checks and documentation would otherwise be work of my own."],
  ["c", "A plan from the signature", "Write `plan(path, f)`. It returns a dict from parameter name to `(source, required)`. Sources: a note `Mark(\"query\"|\"header\"|\"body\")` in `Annotated` decides; otherwise `\"request\"` for the type `Request`; otherwise `\"path\"` if the name occurs in the path as `{name}` or `{name:type}`; otherwise `\"query\"` for `int float str bool` and for these with `| None`; otherwise `\"body\"`. `required` is `True` if there is no default value; path parameters are always required, `request` never. Raise `PlanError` if: the path contains a name that is no parameter (or is marked otherwise), a path name occurs twice, a parameter has no annotation, a **default value** is a `Mark`, a path parameter has a default, or there is more than one mark. Annotations may be texts (`\"int\"`).", `class Mark:
    def __init__(self, source): self.source = source
class Request: pass
class PlanError(Exception): pass

def plan(path, f):
    return {name: ("query", True) for name in f.__annotations__}`, `from typing import Annotated
def a(show: int, request: Request, seat: dict, day: str | None = None, n: "int" = 1, tags: Annotated[list[str], Mark("query")] = (), trace: Annotated[str, "note", Mark("header")] = "", x: Annotated[int, Mark("body")] = 0): ...
assert plan("/shows/{show}", a) == {"show": ("path", True), "request": ("request", False), "seat": ("body", True), "day": ("query", False), "n": ("query", False), "tags": ("query", False), "trace": ("header", False), "x": ("body", False)}
def b(y: "Annotated[int, 'just a note']", z: list[int] | None = None): ...
assert plan("/x/{y:int}", b) == {"y": ("path", True), "z": ("body", False)} and plan("/x", b)["y"] == ("query", True)
def none(): ...
assert plan("/", none) == {}
def ret(q: bool) -> dict: ...
assert plan("/", ret) == {"q": ("query", True)}
def c(q): ...
def d(q: int = Mark("query")): ...
def e(show: int = 1): ...
def g(q: Annotated[int, Mark("query"), Mark("body")]): ...
def h(show: Annotated[int, Mark("query")]): ...
for path, f in (("/{nix}", a), ("/", c), ("/", d), ("/{show}", e), ("/", g), ("/{show}", h), ("/{show}/{show}", a)):
    try: plan(path, f)
    except PlanError: pass
    else: raise AssertionError((path, f.__name__))`, `import inspect, re
from types import NoneType
from typing import Annotated, get_args, get_origin, get_type_hints

class Mark:
    def __init__(self, source): self.source = source
class Request: pass
class PlanError(Exception): pass

SIMPLE = {int, float, str, bool, NoneType}

def plan(path, f):
    in_path = re.findall(r"{(\\w+)(?::\\w+)?}", path)
    if len(in_path) != len(set(in_path)):
        raise PlanError("name twice in the path")
    hints, result = get_type_hints(f, include_extras=True), {}
    for name, p in inspect.signature(f).parameters.items():
        if name not in hints:
            raise PlanError(f"{name}: no annotation")
        if isinstance(p.default, Mark):
            raise PlanError(f"{name}: mark as default value")
        kind, marks = hints[name], []
        if get_origin(kind) is Annotated:
            kind, *notes = get_args(kind)
            marks = [n for n in notes if isinstance(n, Mark)]
        if len(marks) > 1:
            raise PlanError(f"{name}: several marks")
        required = p.default is p.empty
        if marks:
            source = marks[0].source
        elif kind is Request:
            source, required = "request", False
        elif name in in_path:
            source = "path"
            if not required:
                raise PlanError(f"{name}: path parameter with a default")
        elif set(get_args(kind) or [kind]) <= SIMPLE and get_origin(kind) not in (list, dict, tuple, set):
            source = "query"
        else:
            source = "body"
        result[name] = source, required
    for name in in_path:
        if result.get(name, ("",))[0] != "path":
            raise PlanError(f"{name}: not a path parameter")
    return result`],
  ["c", "A router that explains itself", "Write the class `Router` with `add(method, path, name)`, `match(method, path)` and `unreachable()`. Paths contain parameters `{x}` (one or more characters without `/`), `{x:int}` (digits) and `{x:path}` (everything, also with `/`, also empty). `match` returns `(200, name, values)` for the first fitting route, with values of `int` as numbers. If the path fits, but no route has the method: `(405, sorted list of the methods, {})`; if nothing fits: `(404, None, {})`. If nothing fits, but the path with a slash at the end removed (or added) would fit with this method: `(307, new path, {})`. All other characters in the path, such as a dot, are meant literally. `unreachable()` returns the names of all routes that can never be reached because an **earlier** one with the same method fits its example path too; the example path arises when `{x}` becomes `a`, `{x:int}` becomes `1` and `{x:path}` becomes `a/b`.", `import re

class Router:
    def __init__(self): self.routes = []
    def add(self, method, path, name): self.routes.append((method, path, name))
    def match(self, method, path):
        for m, p, name in self.routes:
            if m == method and p == path: return 200, name, {}
        return 404, None, {}
    def unreachable(self): return []`, `r = Router()
for args in [("GET", "/shows/{show}", "one"), ("GET", "/shows/next", "next"), ("POST", "/shows/{show}", "change"), ("GET", "/n/{n:int}", "n"), ("GET", "/n/me", "me"), ("GET", "/files/{p:path}", "file"), ("GET", "/v1.0/x", "dot"), ("GET", "/list/", "list"), ("GET", "/shows/{a}/{b:int}", "two")]: r.add(*args)
assert r.match("GET", "/shows/7") == (200, "one", {"show": "7"}) and r.match("GET", "/shows/next")[1] == "one"
assert r.match("GET", "/n/42") == (200, "n", {"n": 42}) and r.match("GET", "/n/me")[1] == "me" and r.match("GET", "/n/x") == (404, None, {})
assert r.match("GET", "/files/a/b.txt") == (200, "file", {"p": "a/b.txt"}) and r.match("GET", "/files/") == (200, "file", {"p": ""})
assert r.match("DELETE", "/shows/7") == (405, ["GET", "POST"], {}) and r.match("GET", "/shows/7/8") == (200, "two", {"a": "7", "b": 8}) and r.match("GET", "/shows/7/x")[0] == 404
assert r.match("GET", "/v1.0/x")[0] == 200 and r.match("GET", "/v1a0/x")[0] == 404 and r.match("GET", "/shows/\\n")[0] in (200, 404)
assert r.match("GET", "/list") == (307, "/list/", {}) and r.match("GET", "/shows/7/") == (307, "/shows/7", {}) and r.match("PUT", "/list")[0] == 404 and r.match("GET", "")[0] == 404
assert r.match("GET", "/n/1x")[0] == 404
assert r.unreachable() == ["next"], r.unreachable()
r.add("GET", "/n/{other:int}", "again"); r.add("GET", "/files/new", "new"); r.add("POST", "/files/new", "ok"); assert r.unreachable() == ["next", "again", "new"]`, `import re

class Router:
    PATTERN = {"": r"[^/]+", "int": r"[0-9]+", "path": r"(?s:.*)"}
    EXAMPLE = {"": "a", "int": "1", "path": "a/b"}

    def __init__(self): self.routes = []

    def add(self, method, path, name):
        parts = re.split(r"{(\\w+)(?::(\\w+))?}", path)
        pattern, example, ints = re.escape(parts[0]), parts[0], set()
        for i in range(1, len(parts), 3):
            key, kind, text = parts[i], parts[i + 1] or "", parts[i + 2]
            pattern += f"(?P<{key}>{self.PATTERN[kind]})" + re.escape(text)
            example += self.EXAMPLE[kind] + text
            if kind == "int":
                ints.add(key)
        self.routes.append((method, re.compile(pattern), name, example, ints))

    def _find(self, method, path):
        for m, pattern, name, _, ints in self.routes:
            if m == method and (found := pattern.fullmatch(path)):
                return 200, name, {k: int(v) if k in ints else v for k, v in found.groupdict().items()}
        return None

    def match(self, method, path):
        if found := self._find(method, path):
            return found
        methods = {m for m, pattern, *_ in self.routes if pattern.fullmatch(path)}
        if methods:
            return 405, sorted(methods), {}
        other = path[:-1] if path.endswith("/") else path + "/"
        if path and self._find(method, other):
            return 307, other, {}
        return 404, None, {}

    def unreachable(self):
        result = []
        for i, (method, _, name, example, _) in enumerate(self.routes):
            if any(m == method and pattern.fullmatch(example) for m, pattern, *_ in self.routes[:i]):
                result.append(name)
        return result`],
  ["c", "What has changed in the schema?", "Write `breaking(old, new)`, which compares two simplified schemas and returns a sorted list of texts with changes that break existing clients. A schema is a dict from `\"GET /shows\"` to `{\"params\": {name: (type, required)}, \"response\": {field: (type, may_be_null)}}`. Breaking are: `\"GET /x: removed\"`; a parameter that is **new and required** or has become required (`\"GET /x: parameter n is now required\"`); a parameter that has been removed (`\"GET /x: parameter n removed\"`); a parameter with another type (`\"GET /x: parameter n is now str\"`), except from `int` to `float` (more is accepted than before); a field missing in the response (`\"GET /x: field f removed\"`); a field with another type (`\"GET /x: field f is now str\"`), except from `float` to `int` (every int is a valid float for the client); a field that may now be null and could not be before (`\"GET /x: field f may be null\"`). Several problems of the same parameter or field are all reported. Everything else is allowed.", `def breaking(old, new):
    return [f"{route}: removed" for route in old if route not in new]`, `S = lambda params=None, response=None: {"params": params or {}, "response": response or {}}
old = {"GET /a": S({"n": ("int", False), "q": ("str", True)}, {"id": ("int", False), "price": ("float", False), "note": ("str", True)}), "GET /b": S()}
assert breaking(old, old) == [] and breaking({}, old) == [] and breaking(old, {"GET /a": old["GET /a"]}) == ["GET /b: removed"]
def a(params=None, response=None): return breaking(old, {**old, "GET /a": S({**old["GET /a"]["params"], **(params or {})}, {**old["GET /a"]["response"], **(response or {})})})
assert a({"new": ("int", False)}) == [] and a({"new": ("int", True)}) == ["GET /a: parameter new is now required"]
assert a({"n": ("int", True)}) == ["GET /a: parameter n is now required"] and a({"q": ("str", False)}) == []
assert a({"n": ("float", False)}) == [] and a({"n": ("str", True)}) == ["GET /a: parameter n is now required", "GET /a: parameter n is now str"]
assert a(None, {"id": ("float", False)}) == ["GET /a: field id is now float"] and a(None, {"price": ("int", False)}) == [] and a(None, {"extra": ("str", True)}) == []
assert a(None, {"id": ("str", True)}) == ["GET /a: field id is now str", "GET /a: field id may be null"] and a(None, {"note": ("str", False)}) == []
assert breaking(old, {"GET /a": S({"n": ("int", False)}, {"id": ("int", False)}), "GET /b": S()}) == ["GET /a: field note removed", "GET /a: field price removed", "GET /a: parameter q removed"]`, `def breaking(old, new):
    problems = []
    for route, before in old.items():
        if route not in new:
            problems.append(f"{route}: removed")
            continue
        after = new[route]
        say = lambda text: problems.append(f"{route}: {text}")
        for name, (kind, _) in before["params"].items():
            if name not in after["params"]:
                say(f"parameter {name} removed")
            elif (now := after["params"][name][0]) != kind and (kind, now) != ("int", "float"):
                say(f"parameter {name} is now {now}")
        for name, (_, required) in after["params"].items():
            if required and not before["params"].get(name, ("", False))[1]:
                say(f"parameter {name} is now required")
        for name, (kind, nullable) in before["response"].items():
            if name not in after["response"]:
                say(f"field {name} removed")
                continue
            now, may_be_null = after["response"][name]
            if now != kind and (kind, now) != ("float", "int"):
                say(f"field {name} is now {now}")
            if may_be_null and not nullable:
                say(f"field {name} may be null")
    return sorted(problems)`],
],
/* == end fastapi-internals == */
/* == dependency-injection-deep == */
'dependency-injection-deep': [
  ["m", "What does dependency injection mean?", ["A function imports its parts itself","A function gets its parts from outside instead of making them","A class inherits from a framework","All objects are global"], 1, "In FastAPI the outside is the framework, in a test it is you."],
  ["m", "In which order is the tree of a route resolved?", ["The function first, then its dependencies","In alphabetical order","From the leaves up to the function","All at the same time"], 2, "What needs nothing comes first."],
  ["m", "Two dependencies wait 100 ms each for a service. How long do both take together?", ["About 200 ms, for they run one after the other","About 100 ms, for FastAPI starts them together","About 50 ms","It depends on the number of workers"], 0, "For both at once write one dependency with `asyncio.gather`."],
  ["m", "What is the key of the cache within a request?", ["The name of the parameter","The type annotation","The path of the route","The function object, with OAuth scopes and lifetime"], 3, "So two lambdas with the same text are called twice."],
  ["m", "How long does the result of an ordinary dependency stay in this cache?", ["Until the server stops","For this one request","For five minutes","Until the function changes"], 1, "It is no replacement for a real cache between requests."],
  ["m", "When does the code after `yield` normally run?", ["Before your function","Immediately after your function, before the response","After the response and the background tasks","When the server stops"], 2, "With `scope=\"function\"` it runs before the response."],
  ["m", "Why must `commit()` not stand after the `yield`?", ["If it fails, the client has already received a success","It is too slow there","The session is already closed","FastAPI forbids it at import"], 0, "Commit in the service or in the route."],
  ["m", "Two dependencies with `yield` have been opened, first the connection, then the transaction. What is closed first?", ["The connection","Both at once","It is random","The transaction"], 3, "It works like a stack: last opened, first closed."],
  ["m", "What sees the `except` around a `yield`?", ["Only database errors","Exceptions of your function, also an `HTTPException`","Nothing, exceptions go past it","Only errors of the server"], 1, "Clear up there and raise the exception again."],
  ["m", "A dependency catches an exception and does not raise it again. What does the client get?", ["200 with an empty body","The original error","A 500, and the real reason is lost","422"], 2, "FastAPI has neither response nor exception and raises a `FastAPIError`."],
  ["m", "Which law holds for lifetimes?", ["What lives longer must not need what lives shorter","All must live equally long","The shorter must not need the longer","Only one lifetime per application is allowed"], 0, "Otherwise a pool would hold on to a session that has long been closed."],
  ["m", "What is `Depends(make_pool, scope=\"lifespan\")` good for in new versions?", ["For a pool per request","For a session that ends before the response","For dependencies without `yield`","For something that is made once at the start and shared by all"], 3, "Its second half runs when the application stops."],
  ["m", "Why does `Depends(Role(\"admin\"))`, written in two places of one tree, check twice?", ["Because classes are never kept","Because two different objects are two keys","Because roles are not allowed to be kept","Because `Role` has no `yield`"], 1, "Put the object into a variable or an `Annotated` name."],
  ["m", "How does a test replace the session of all routes?", ["By changing the source code","By a second app","By `app.dependency_overrides[session] = fake`","By `use_cache=False`"], 2, "The key is the function object that the route uses."],
  ["m", "What do you have to do after a test with `dependency_overrides`?", ["Clear the entries, for they stay in the app","Nothing, they are valid for one request","Start the server again","Import the module again"], 0, "A fixture with `yield` and `clear()` does it reliably."],
  ["m", "Where should `Depends` stand in a larger application?", ["In every service function","In the database models","In the worker","Only in the web layer; services take ordinary arguments"], 3, "Then workers and command line programs can use the same services."],
  ["m", "A `def` dependency with `yield` takes a `threading.RLock` before and releases it after. What can happen?", ["Nothing, both halves run in the same thread","The second half runs in another thread and must not release it","The lock is released twice","The function is not called"], 1, "The halves are sent to the thread pool separately."],
  ["m", "What does `max_concurrency=10` at `Depends` limit?", ["The number of requests per second","The number of parameters","How many calls of this dependency are open at the same time","The number of workers"], 2, "With `yield` a call counts until its second half is done."],
  ["m", "When does a container of your own pay for itself?", ["With many services, several variants and several entry points","As soon as there is one database","Always, from the first day","When FastAPI is used"], 0, "With a few services, functions and `Depends` are easier to read."],
  ["m", "A route returns one name and has a tree of 25 dependencies. What is the first step?", ["Take more workers","Switch the cache off","Turn all of them into middleware","Make the tree and its queries visible"], 3, "`route.dependant` contains it. Then you see what the route does not need."],
  ["o", `calls = []
def session(): calls.append("s"); return object()
def solve(f, cache, needs):
    if f in cache: return cache[f]
    cache[f] = f(*[solve(n, cache, needs) for n in needs.get(f, [])]); return cache[f]
def user(s): calls.append("u"); return s
def book(u, s): calls.append("b"); return u is s
print(solve(book, {}, {user: [session], book: [user, session]}), "".join(calls))`, ["False susb","True sub","True bus","False sub"], 1, "Leaves first, and the session only once."],
  ["o", `f, g = (lambda: 1), (lambda: 1)
class Role:
    def __init__(self, r): self.r = r
    def __call__(self): return self.r
admin = Role("admin")
print(len({f, g}), len({admin, admin}), len({Role("admin"), Role("admin")}))`, ["2 1 2","1 1 1","1 1 2","2 2 2"], 0, "Function objects and instances without `__eq__` are compared by identity."],
  ["o", `from contextlib import contextmanager
log = []
@contextmanager
def dep(n):
    log.append(n + "+")
    try: yield n
    finally: log.append(n + "-")
try:
    with dep("a"), dep("b"): log.append("f"); raise ValueError
except ValueError: log.append("!")
print(" ".join(log))`, ["a+ b+ f a- b- !","a+ b+ f ! b- a-","a+ b+ f !","a+ b+ f b- a- !"], 3, "In reverse order, and before the exception arrives outside."],
  ["o", `from contextlib import contextmanager
@contextmanager
def quiet():
    try: yield
    except ValueError: pass
@contextmanager
def loud():
    try: yield
    except ValueError: raise
def run(dep):
    try:
        with dep(): raise ValueError
        return "no error, no result"
    except ValueError: return "error"
print(run(quiet), "|", run(loud))`, ["error | error","no error, no result | error","error | no error, no result","no error, no result | no error, no result"], 1, "That is exactly the state in which FastAPI has nothing to send."],
  ["o", `def session():
    print("open", end=" ")
    try: yield "s"
    finally: print("close", end=" ")
g = session()
s = next(g)
print("work", s, end=" ")
try: g.throw(KeyError("x"))
except KeyError: print("out")`, ["open work s out","open close work s out","open work s close out","work s open close out"], 2, "FastAPI does nothing else: `next`, work, then go on or throw in."],
  ["o", `ORDER = {"function": 0, "request": 1, "lifespan": 2}
def ok(who, needs): return ORDER[needs] >= ORDER[who]
pairs = [("request", "lifespan"), ("lifespan", "request"), ("request", "function"), ("function", "request"), ("request", "request")]
print([ok(*p) for p in pairs])`, ["[True, False, False, True, True]","[False, True, True, False, True]","[True, False, False, True, False]","[True, True, False, True, True]"], 0, "You may only need what lives at least as long as you do."],
  ["o", `import warnings; warnings.simplefilter("ignore")
from typing import Annotated
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
app, n = FastAPI(), []
def dep(): n.append(1); return len(n)
A = Annotated[int, Depends(dep)]
def mid(a: A): return a
@app.get("/")
def f(a: A, m: Annotated[int, Depends(mid)], c: Annotated[int, Depends(dep, use_cache=False)]): return [a, m, c]
t = TestClient(app)
print(t.get("/").json(), t.get("/").json())`, ["[1, 2, 3] [4, 5, 6]","[1, 1, 1] [1, 1, 1]","[1, 1, 2] [1, 1, 2]","[1, 1, 2] [3, 3, 4]"], 3, "Kept within the request, a call of its own on demand, and everything anew with the next request.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import BackgroundTasks, Depends, FastAPI
from fastapi.testclient import TestClient
app, log = FastAPI(), []
def dep(n):
    def f(): log.append(n + "+"); yield; log.append(n + "-")
    return f
@app.get("/", dependencies=[Depends(dep("r")), Depends(dep("f"), scope="function")])
def f(b: BackgroundTasks): b.add_task(log.append, "task"); log.append("fn")
TestClient(app).get("/")
print(" ".join(log))`, ["r+ f+ fn task f- r-","r+ f+ fn f- task r-","r+ f+ fn f- r- task","f+ r+ fn r- f- task"], 1, "The function scope ends before the response, the request scope after the background tasks.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient
app = FastAPI()
def before(): raise HTTPException(401)
def after():
    yield
    raise HTTPException(418)
@app.get("/a", dependencies=[Depends(before)])
def a(): return 1
@app.get("/b", dependencies=[Depends(after)])
def b(): return 1
@app.get("/c", dependencies=[Depends(after, scope="function")])
def c(): return 1
t = TestClient(app, raise_server_exceptions=False)
print([t.get(p).status_code for p in ("/a", "/b", "/c")])`, ["[401, 418, 418]","[401, 500, 500]","[401, 200, 418]","[200, 200, 418]"], 2, "After the response it is too late. With the function scope the response has not been sent yet.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from typing import Annotated
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
app = FastAPI()
def db(): return "real"
def user(d: Annotated[str, Depends(db)]): return "Ada@" + d
@app.get("/")
def f(u: Annotated[str, Depends(user)]): return u
t = TestClient(app)
app.dependency_overrides[db] = lambda q: q
print(t.get("/").status_code, t.get("/?q=test").json(), user("x"))`, ["422 Ada@test Ada@x","200 Ada@real Ada@x","422 Ada@real Ada@x","200 Ada@test Ada@test"], 0, "The replacement has its own signature: `q` becomes a query parameter of the route. A frequent trap with lambdas.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from typing import Annotated
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
app = FastAPI()
class Page:
    def __init__(self, limit: int = 50, offset: int = 0): self.limit, self.offset = min(limit, 100), offset
@app.get("/")
def f(p: Annotated[Page, Depends()]): return [p.limit, p.offset]
t = TestClient(app)
print(t.get("/").json(), t.get("/?limit=500&offset=3").json(), t.get("/?limit=x").status_code)`, ["[50, 0] [500, 3] 422","[50, 0] [100, 3] 500","[None, None] [100, 3] 422","[50, 0] [100, 3] 422"], 3, "`Depends()` without an argument takes the annotated class, and its constructor gives the parameters.", {"lib":"FastAPI 0.168"}],
  ["o", `from typing import Annotated
from fastapi import Depends, FastAPI
app = FastAPI()
def short(): yield
def make(dep_scope, own_scope):
    def outer(x: Annotated[None, Depends(short, scope=dep_scope)]): yield
    try: app.get("/")(lambda: 1); app.get("/x", dependencies=[Depends(outer, scope=own_scope)])(lambda: 1); return "ok"
    except Exception as e: return type(e).__name__
print(make("function", "request"), make("request", "function"))`, ["ok ok","DependencyScopeError ok","ok DependencyScopeError","DependencyScopeError DependencyScopeError"], 1, "What lives longer must not need what lives shorter. FastAPI checks it at import.", {"lib":"FastAPI 0.168"}],
  ["t", "Explain step by step how FastAPI resolves the dependencies of a request.", "At import it has read the signatures and built a tree. For a request it goes through the dependencies of the route in their order and first resolves what each of them needs, so from the leaves. Before each call it looks for an override and into the cache of this request, whose key is the function object with scopes and lifetime. Functions with yield become context managers on a stack. async functions are awaited, ordinary ones run in a thread. Validation errors are collected. Only when everything is there is my function called, and afterwards the stack is emptied in reverse."],
  ["t", "What happens after the yield, and what must not stand there?", "The second half clears up: close the session, give back a connection, stop a timer. By default it runs after the response and the background tasks, in reverse order. Therefore nothing may stand there that decides the result. A commit there can fail after the client has read 201, and an HTTPException there changes nothing any more. I commit in the service. If the connection should be free before a slow client has read everything, I use the function scope, but then a streaming response must not read from the session."],
  ["t", "How do you handle exceptions in a dependency with yield?", "My function's exception is thrown in at the yield, including HTTPException and validation errors. If I only need to clear up, I use with or finally and no except at all, since the context manager of the session rolls back by itself. If I need except, for a rollback or a metric, I raise again at the end. Otherwise FastAPI has neither a response nor an exception, raises an error of its own, and the reason is lost. Turning domain errors into responses I do in an exception handler, in one place, not in dependencies."],
  ["t", "Compare the lifetimes function, request and lifespan with an example each.", "Request is the normal case: a session that lives until the response has been sent, also while streaming. Function ends when my function has returned, before the response: good for a session if the result is already complete, because the connection is free earlier and errors on closing can still become a 500. Lifespan is made once at the start and shared: a connection pool, an HTTP client, a loaded model. The rule is that the longer must not need the shorter, for otherwise the pool would hold a closed session. In older versions I use the lifespan function and state for that."],
  ["t", "Why should services not know anything about Depends?", "Because Depends only works where FastAPI makes the call. In a worker, a command line program or a scheduled job nobody resolves it, and the function gets a strange default object. If the service takes a session and a mailer as ordinary arguments, the same code runs everywhere and can be tested without the app. The route is a thin layer: it asks for the parts with Depends and passes them on. Each program has one place where the parts are put together. It also means that I could exchange the framework without touching the rules of the business."],
  ["t", "How do dependency overrides work, and which mistakes are typical?", "dependency_overrides is a dict of the app from the original function to a replacement. Before each call FastAPI looks into it, so everything that rests on that function gets the replacement as well. Typical mistakes: the key is another object than the route uses, for instance a lambda or a new instance; the replacement has parameters that suddenly become query parameters; the entry is not cleared and changes other tests; and too much is replaced, so that login and rights are never tested. I replace only the edges, such as mail and payment, within a fixture that clears up."],
  ["t", "An application stops with timeouts of the connection pool although the database is bored. How can dependencies be the reason?", "Each request takes a connection by a dependency with yield and gives it back only after the response has been sent. Slow clients, streaming or background tasks thus hold connections without using them. On top of that forty threads may want connections, while the pool has fifteen. I look at how long connections are checked out and whether they are idle in a transaction. Then I end the session with the function scope, move long background work to a worker, keep transactions short and limit the number of open calls, rather than simply making the pool larger."],
  ["t", "How do you build a check of permissions with dependencies?", "In layers. One dependency reads the token, one loads the user, one refuses blocked users, and a factory require(\"shows.cancel\") returns a dependency that checks a right and raises 403. The route asks only for the top one, and because of the cache the user is loaded once. For whole areas I put it on the router, so that new routes are protected without anyone thinking of it. Rights on a single object, such as Ada's own booking, need the object, so they stand in a dependency that loads it or in the service. Tests check each role against each route."],
  ["t", "Do you need a dependency injection container in Python?", "Usually not at first. Functions take arguments, modules are single objects, and Depends covers the web layer. A container maps types to recipes with lifetimes and builds whole object graphs. That is worth it when there are many services, several variants and several entry points such as web, worker and command line that would otherwise repeat the wiring. The price: the wiring becomes invisible to the editor, errors appear at run time, people have to learn it. If I take one, I check the wiring at the start and in a test, and services still do not know the container."],
  ["t", "What are the dangers of a large dependency tree, and how do you keep it healthy?", "A single parameter can hide ten queries, and since dependencies run in turn their waiting times add up. Global dependencies also run for the health check and for every future route. I make the tree visible, for instance by printing route.dependant, count the queries per request in a test, and set a limit. Dependencies should obtain and check, not act: no bookings, no mails. What concerns every request, also those without a route, belongs in a middleware. And what only one route needs may simply be a function call in this route."],
  ["c", "Resolve a tree", "Write `solve(f, cache=None, overrides=None)`. A dependency is a function whose parameters have default values of the class `Depends(f, use_cache=True)`. `solve` resolves these from the leaves, in the order of the parameters, calls `f` with them **by name** and returns the result. Parameters without a `Depends` keep their default value; one without any default raises `TypeError` with the name of the function and of the parameter in the text (before anything is called). `cache` is a dict from function to result; results are kept there under the **original** function and used again, unless `use_cache=False` (then it is called again, but an existing entry is not overwritten). `overrides` replaces a function by another, whose own signature counts. A circle raises `RecursionError` with the text `\"a -> b -> a\"` (names of the functions), before anything is called.", `class Depends:
    def __init__(self, f, use_cache=True): self.f, self.use_cache = f, use_cache

def solve(f, cache=None, overrides=None):
    return f()`, `log = []
def s(): log.append("s"); return len(log)
def u(db=Depends(s), role="staff"): log.append("u"); return (db, role)
def b(who=Depends(u), db=Depends(s), other=Depends(s, use_cache=False), *, n=3): log.append("b"); return who, db, other, n
assert solve(b) == ((1, "staff"), 1, 3, 3) and log == ["s", "u", "s", "b"], log
log.clear(); cache = {}
assert solve(b, cache) == ((1, "staff"), 1, 3, 3) and cache[s] == 1 and cache[u] == (1, "staff"); assert solve(u, cache) == (1, "staff") and len(log) == 4
log.clear(); assert solve(b, None, {s: lambda: "test"}) == (("test", "staff"), "test", "test", 3) and log == ["u", "b"]
log.clear(); assert solve(b, None, {u: lambda q=Depends(s): q + 100})[0] == 101
c2 = {}; solve(u, c2, {s: lambda: 9}); assert c2[s] == 9
def none(): log.append("none")
def two(a=Depends(none), b=Depends(none)): return (a, b)
log.clear(); assert solve(two) == (None, None) and log == ["none"]
def bad(db=Depends(s), *, show): ...
def deep(x=Depends(s), y=Depends(bad)): ...
log.clear()
for f in (bad, deep):
    try: solve(f); raise AssertionError
    except TypeError as e: assert "bad" in str(e) and "show" in str(e) and log == []
def one(x=None): ...
def other(x=Depends(one)): ...
one.__defaults__ = (Depends(other),)
def start(q=Depends(s), z=Depends(one)): ...
try: solve(start); raise AssertionError
except RecursionError as e: assert str(e) == "one -> other -> one" and log == [], e`, `import inspect

class Depends:
    def __init__(self, f, use_cache=True): self.f, self.use_cache = f, use_cache

def solve(f, cache=None, overrides=None):
    cache = {} if cache is None else cache
    overrides = overrides or {}

    def parameters(g):
        return inspect.signature(overrides.get(g, g)).parameters.items()

    def check(g, path):
        if g in path:
            circle = [*path[path.index(g):], g]
            raise RecursionError(" -> ".join(x.__name__ for x in circle))
        for name, p in parameters(g):
            if isinstance(p.default, Depends):
                check(p.default.f, [*path, g])
            elif p.default is p.empty and p.kind not in (p.VAR_POSITIONAL, p.VAR_KEYWORD):
                raise TypeError(f"{g.__name__}: nothing for {name}")

    def run(g, use_cache=True):
        if use_cache and g in cache:
            return cache[g]
        values = {name: run(p.default.f, p.default.use_cache)
                  for name, p in parameters(g) if isinstance(p.default, Depends)}
        result = overrides.get(g, g)(**values)
        cache.setdefault(g, result)
        return result

    check(f, [])
    return run(f)`],
  ["c", "A stack that clears up", "Write the class `Stack` with `enter(gen_func, *args)`, `close(error=None)` and use as a context manager. `enter` calls the generator function, runs it up to the `yield` and returns the value; if it ends without a `yield`, raise `RuntimeError(\"no yield\")`. `close` finishes all of them in reverse order. Without an error they go on after the `yield`. With an error it is **thrown in** at the `yield`: if the generator raises the same one again, it goes on to the next generator; if it raises another, that one counts from now on; if it swallows the error and ends, the next ones run **without** an error. A generator that has a second `yield` raises `RuntimeError(\"second yield\")`, which counts as an error like any other. An error raised while clearing up never keeps the other generators from being finished. At the end `close` raises the last valid error, or returns `True` if an error came in and was swallowed, otherwise `False`. In a `with` block a swallowed error is **not** raised.", `class Stack:
    def __enter__(self): return self
    def __exit__(self, kind, error, tb): return self.close(error)
    def enter(self, gen_func, *args):
        return next(gen_func(*args))
    def close(self, error=None):
        return False`, `log = []
def dep(n, mode="plain"):
    log.append(n + "+")
    try: yield n
    except Exception as e:
        log.append(f"{n}:{e}")
        if mode == "swallow": return
        if mode == "other": raise KeyError(n)
        raise
    finally: log.append(n + "-")
    if mode == "late": raise OSError("late")
    if mode == "two": yield 2
with Stack() as s:
    assert s.enter(dep, "a") == "a" and s.enter(dep, "b") == "b"; log.append("f")
assert log == ["a+", "b+", "f", "b-", "a-"], log
def run(*modes, error=ValueError("x")):
    log.clear()
    try:
        with Stack() as s:
            for i, m in enumerate(modes): s.enter(dep, "abc"[i], m)
            if error: raise error
        return "quiet"
    except Exception as e: return type(e).__name__
assert run("plain", "plain") == "ValueError" and log == ["a+", "b+", "b:x", "b-", "a:x", "a-"], log
assert run("plain", "swallow") == "quiet" and log == ["a+", "b+", "b:x", "b-", "a-"], log
assert run("plain", "other") == "KeyError" and log[-2] == "a:'b'" and run("swallow", "other") == "quiet"
assert run("plain", "late", error=None) == "OSError" and log == ["a+", "b+", "b-", "a:late", "a-"], log
assert run("plain", "two", error=None) == "RuntimeError" and log[-2:] == ["a:second yield", "a-"], log
assert run("plain", error=None) == "quiet"
s = Stack(); s.enter(dep, "a", "swallow"); assert s.close(ValueError("v")) is True and s.close() is False
s.enter(dep, "a"); assert s.close() is False and log[-1] == "a-"
def empty():
    return
    yield
try: Stack().enter(empty); raise AssertionError
except RuntimeError as e: assert str(e) == "no yield"
try:
    with Stack() as s: log.clear(); s.enter(dep, "a"); s.enter(empty)
except RuntimeError: assert log == ["a+", "a:no yield", "a-"], log`, `class Stack:
    def __init__(self): self.open = []

    def __enter__(self): return self

    def __exit__(self, kind, error, tb): return self.close(error)

    def enter(self, gen_func, *args):
        generator = gen_func(*args)
        try:
            value = next(generator)
        except StopIteration:
            raise RuntimeError("no yield") from None
        self.open.append(generator)
        return value

    def close(self, error=None):
        came_in, first = error is not None, error
        while self.open:
            generator = self.open.pop()
            try:
                if error is None:
                    next(generator)
                else:
                    generator.throw(error)
            except StopIteration:
                error = None
            except BaseException as e:
                error = e
            else:
                try:
                    generator.close()
                except BaseException:
                    pass
                error = RuntimeError("second yield")
        if error is not None:
            if error is first:
                return self._raise(error)
            raise error
        return came_in

    @staticmethod
    def _raise(error):
        raise error`],
  ["c", "Does the wiring fit?", "Write `check(recipes)`, which finds errors in a wiring before the start. `recipes` is a dict from name to `(needs, life)`, `needs` a list of names, `life` one of `\"call\"`, `\"request\"`, `\"app\"`. Return a sorted list of texts: `\"x needs y, which nobody makes\"`; `\"circle: a -> b -> a\"` (each circle once, beginning with the name that comes first in the alphabet); `\"x (app) lives longer than y (request)\"`. A `\"call\"` thing is made anew for each user and lives **with** it; so it counts itself never as too short, but passes on what it needs: if `x (app)` needs `m (call)` and that needs `y (request)`, the last message is reported for `x` and `y`, also through several `\"call\"` things. Direct and indirect paths to the same `y` give one message. Missing names and circles must not break the rest of the check.", `def check(recipes):
    return [f"{x} needs {y}, which nobody makes" for x, (needs, _) in recipes.items() for y in needs if y not in recipes]`, `ok = {"pool": ([], "app"), "session": (["pool"], "request"), "mail": ([], "call"), "booking": (["session", "mail"], "call"), "report": (["booking", "session"], "request")}
assert check(ok) == [] and check({}) == []
assert check({**ok, "cache": (["session"], "app")}) == ["cache (app) lives longer than session (request)"]
assert check({**ok, "job": (["booking", "session"], "app")}) == ["job (app) lives longer than session (request)"]
assert check({**ok, "outer": (["booking"], "call"), "job": (["outer"], "app")}) == ["job (app) lives longer than session (request)"]
assert check({"a": (["x", "y"], "call"), "b": (["x"], "app")}) == ["a needs x, which nobody makes", "a needs y, which nobody makes", "b needs x, which nobody makes"]
assert check({"b": (["c"], "call"), "c": (["a"], "call"), "a": (["b"], "call"), "z": (["b"], "app")}) == ["circle: a -> b -> c -> a"]
assert check({"a": (["a"], "app")}) == ["circle: a -> a"]
assert check({"a": (["b", "c"], "call"), "b": (["a"], "call"), "c": (["a"], "call")}) == ["circle: a -> b -> a", "circle: a -> c -> a"]
assert check({"p": (["q"], "app"), "q": (["r", "p"], "request"), "r": (["nix"], "call")}) == ["circle: p -> q -> p", "p (app) lives longer than q (request)", "r needs nix, which nobody makes"]`, `def check(recipes):
    problems = set()

    def circles(name, path):
        for need in recipes[name][0]:
            if need not in recipes:
                problems.add(f"{name} needs {need}, which nobody makes")
            elif need in path:
                circle = path[path.index(need):]
                start = circle.index(min(circle))
                circle = circle[start:] + circle[:start]
                problems.add("circle: " + " -> ".join([*circle, circle[0]]))
            else:
                circles(need, [*path, need])

    def request_things(name, seen):
        for need in recipes[name][0]:
            if need not in recipes or need in seen:
                continue
            life = recipes[need][1]
            if life == "request":
                yield need
            elif life == "call":
                yield from request_things(need, seen | {need})

    for name, (_, life) in recipes.items():
        circles(name, [name])
        if life == "app":
            for need in request_things(name, {name}):
                problems.add(f"{name} (app) lives longer than {need} (request)")
    return sorted(problems)`],
],
/* == end dependency-injection-deep == */
};
