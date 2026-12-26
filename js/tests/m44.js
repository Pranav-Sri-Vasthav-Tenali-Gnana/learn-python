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
/* == fastapi-large-apps == */
'fastapi-large-apps': [
  ["m", "What structure does FastAPI prescribe for large applications?", ["Apps as in Django","One file per route","None, you have to draw the lines yourself","Folders `routers`, `models`, `services`"], 2, "That is freedom and a task at the same time."],
  ["m", "What is the advantage of packages by topic over folders by kind?", ["A change to one topic stays in one folder","Fewer files","Faster imports","FastAPI finds the routes by itself"], 0, "What changes together lies together."],
  ["m", "What is the “door” of a package?", ["Its first route","The few functions and types that others may use","The file `main.py`","The database connection"], 1, "Behind it you can rebuild everything without asking anybody."],
  ["m", "In which direction may imports go within a topic?", ["data → service → route","In all directions","service → route → data","route → service → data"], 3, "The service knows no HTTP, the data layer no rules."],
  ["m", "Why should a service not raise an `HTTPException`?", ["Because it also runs without HTTP, for instance in a worker","Because it is slower","Because FastAPI forbids it","Because it cannot be imported there"], 0, "It raises errors of the domain, and the edge translates them."],
  ["m", "`bookings` and `payments` import each other. Which of these only hides the problem?", ["The common part goes into a third package","One side announces an event","The import is moved into a function","What is needed is passed as an argument"], 2, "The knot remains: neither can be understood alone."],
  ["m", "What is the main advantage of `create_app(settings)`?", ["The app answers faster","Nothing happens at import, and each test gets a fresh app with its own settings","Routers are not needed any more","The documentation gets shorter"], 1, "`lifespan` opens the connections when it really starts."],
  ["m", "What happens to an exception handler that is registered after the first request?", ["It holds at once","It replaces all others","The server starts again","It has no effect, for the chain has already been built"], 3, "So register everything within the factory."],
  ["m", "In which order do dependencies run that are given at the app, at `include_router`, at the router and at the route?", ["From outside in: app, include, router, route","From inside out","In alphabetical order","All at the same time"], 0, "So a whole area can be protected in one place."],
  ["m", "How does `app.mount(\"/admin\", other)` differ from `include_router`?", ["There is no difference","It is faster","The mounted app is on its own: own middleware, handlers and documentation","It works only with files"], 2, "Dependencies of the outer app do not hold inside."],
  ["m", "When should a missing setting be noticed?", ["When it is used for the first time","At the start, together with all other errors","In the nightly report","Never, there is a default"], 1, "Then the new version does not start, and the old one goes on running."],
  ["m", "Which default is dangerous?", ["`debug: bool = False`","`pool_size: int = 15`","`send_mails: bool = False`","`database_url: str = \"postgresql://localhost/dev\"`"], 3, "If the variable is missing in production, it silently writes to the wrong place."],
  ["m", "What is better than `if settings.env == \"production\": send()`?", ["`if settings.send_mails: send()`","`if not debug: send()`","`if os.environ[\"ENV\"] == \"production\": send()`","A second branch in Git"], 0, "Ask for the property. A new environment then only needs values."],
  ["m", "Where is `SeatTaken` turned into a 409?", ["In the service","In each route by `try`","In one exception handler at the edge","In the database"], 2, "One table from the error to the status is enough."],
  ["m", "Who may commit?", ["Every function that writes","One place that spans the whole action of the user","The data layer","Only middleware"], 1, "Otherwise there are half bookings after an error."],
  ["m", "What does an outbox solve?", ["It makes mails faster","It replaces the database","It prevents double delivery","An event is written in the same transaction as the change and so cannot get lost"], 3, "A worker delivers it, perhaps twice; listeners must cope with that."],
  ["m", "What do events between topics achieve?", ["The topic that announces something need not know its listeners","They run faster than function calls","They replace transactions","They make tests unnecessary"], 0, "The direction of the dependency is turned round."],
  ["m", "What is doubled for a second version of the interface?", ["The database","The services","Routes and models at the edge","Everything"], 2, "Both call the same service."],
  ["m", "What do you need before you can switch v1 off?", ["A new domain","A counter that shows who still uses it","A major version of FastAPI","A second database"], 1, "Together with `deprecated=True` and a `Sunset` header."],
  ["m", "What is a good reason to take a service out of a monolith?", ["It is modern","The application has more than fifty routes","Imports form a circle","One part needs a completely different size or a team that delivers independently"], 3, "Without clear lines you would only get a distributed knot."],
  ["o", `import ast
source = "import os\\nfrom app.shows import x\\ndef f():\\n    from app.payments.tables import Row\\n"
found = []
for n in ast.walk(ast.parse(source)):
    if isinstance(n, ast.Import): found += [a.name for a in n.names]
    elif isinstance(n, ast.ImportFrom): found.append(n.module)
print(sorted(found))`, ["['app.shows', 'os']","['app.shows.x', 'app.payments.tables.Row', 'os']","['app.payments.tables', 'app.shows', 'os']","['app.payments', 'app.shows', 'os']"], 2, "`ast.walk` goes into functions too, so hidden imports are found as well."],
  ["o", `class DomainError(Exception): status = 400
class Conflict(DomainError): status = 409
class SeatTaken(Conflict): pass
handlers = {DomainError: "domain", Conflict: "conflict", Exception: "500"}
def handler(e): return next(handlers[c] for c in type(e).__mro__ if c in handlers)
print(handler(SeatTaken()), SeatTaken.status, handler(KeyError()), handler(DomainError()))`, ["conflict 409 500 domain","domain 409 500 domain","500 409 500 500","conflict 400 500 domain"], 0, "Starlette also looks along the `__mro__` for the nearest handler."],
  ["o", `listeners = {}
def on(kind, f): listeners.setdefault(kind, []).append(f)
def publish(kind, x):
    for f in listeners.get(kind, []): f(x)
log = []
on("booked", lambda x: log.append(f"mail{x}"))
on("booked", lambda x: x > 1 and publish("many", x))
on("many", lambda x: log.append(f"discount{x}"))
publish("booked", 1); publish("booked", 2); publish("lost", 3)
print(log)`, ["['mail1', 'mail2']","['mail1', 'discount1', 'mail2', 'discount2']","['mail1', 'mail2', 'discount2', 'lost3']","['mail1', 'mail2', 'discount2']"], 3, "Listeners may announce something themselves. An event without a listener vanishes silently."],
  ["o", `class Secret(str):
    def __repr__(self): return "***"
    __str__ = __repr__
s = Secret("abc")
print(s, f"{s}", [s], len(s), s + "", s == "abc")`, ["abc abc [abc] 3 abc True","*** *** [***] 3 *** True","*** *** [***] 3 abc True","*** abc [***] 3 abc False"], 2, "The sum is an ordinary text again. That is why `SecretStr` is no `str` and needs `.get_secret_value()`."],
  ["o", `env = {"DEBUG": "False", "PORT": "8000"}
debug = bool(env.get("DEBUG", ""))
port = env.get("PORT") or 80
truth = env.get("DEBUG", "").lower() in ("1", "true", "yes")
print(debug, type(port).__name__, truth)`, ["False int False","True str False","False str False","True int True"], 1, "Every text that is not empty is true. This is the reason for typed settings."],
  ["o", `db, pending = [], []
def take_seat(): pending.append("seat")
def invoice(fail): 
    if fail: raise ValueError
    pending.append("invoice")
def action(fail):
    try: take_seat(); invoice(fail)
    except ValueError: pending.clear(); return "rolled back"
    db.extend(pending); pending.clear(); return "committed"
print(action(True), db, action(False), db)`, ["rolled back ['seat', 'invoice'] committed ['seat', 'invoice']","rolled back [] committed ['seat', 'invoice']","rolled back ['seat'] committed ['seat', 'seat', 'invoice']","committed ['seat'] committed ['seat', 'invoice']"], 0, "`print` shows the same list twice, after both calls. The first action itself has left nothing behind."],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import APIRouter, Depends, FastAPI
from fastapi.testclient import TestClient
log = []
def d(n): return Depends(lambda: log.append(n))
r = APIRouter(dependencies=[d("router")])
@r.get("/x", dependencies=[d("route")])
def x(): log.append("fn")
app = FastAPI(dependencies=[d("app")])
app.include_router(r, prefix="/v1", dependencies=[d("include")])
TestClient(app).get("/v1/x"); print(*log)`, ["route router include app fn","app router include route fn","app include router route fn","router route app include fn"], 2, "From outside in, and at last the function.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient
def stop(): raise HTTPException(401)
app, inner = FastAPI(dependencies=[Depends(stop)]), FastAPI()
@app.get("/a")
def a(): return 1
@inner.get("/b")
def b(): return 1
app.mount("/inner", inner)
c = TestClient(app)
print(c.get("/a").status_code, c.get("/inner/b").status_code, "/inner/b" in app.openapi()["paths"])`, ["401 401 True","401 401 False","200 200 False","401 200 False"], 3, "The login of the outer app does not protect the mounted one. A dangerous surprise.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import APIRouter, FastAPI
r = APIRouter(prefix="/bookings", tags=["bookings"])
@r.get("/{id}")
def show(id: int): ...
app = FastAPI(generate_unique_id_function=lambda x: f"{x.tags[0]}_{x.name}")
app.include_router(r, prefix="/v1", deprecated=True)
for p, m in app.openapi()["paths"].items(): print(p, m["get"]["operationId"], m["get"]["deprecated"])`, ["/v1/bookings/{id} bookings_show True","/v1/bookings/{id} show_v1_bookings__id__get True","/bookings/{id} bookings_show True","/bookings/v1/{id} bookings_show False"], 0, "Prefixes are put together from outside in, and the name in generated clients stays short.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient
class DomainError(Exception): code = "error"
class SeatTaken(DomainError): code = "seat_taken"
def make(early):
    app = FastAPI()
    @app.get("/")
    def f(): raise SeatTaken
    add = lambda: app.add_exception_handler(DomainError, lambda r, e: JSONResponse({"code": e.code}, 409))
    c = TestClient(app, raise_server_exceptions=False)
    if early: add()
    c.get("/"); add(); return c.get("/").status_code
print(make(True), make(False))`, ["409 409","409 500","500 409","500 500"], 1, "After the first request the chain is built. A later handler has no effect and gives no message.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.testclient import TestClient
log = []
def create_app(name):
    @asynccontextmanager
    async def lifespan(app): log.append(name + "+"); yield; log.append(name + "-")
    return FastAPI(lifespan=lifespan)
a, b = create_app("a"), create_app("b"); log.append("made")
TestClient(a).get("/")
with TestClient(b) as c: c.get("/")
print(*log)`, ["a+ b+ made b- a-","made a+ a- b+ b-","made b+ b-","b+ made b-"], 2, "The factory opens nothing. And without `with` the TestClient does not run the `lifespan`.", {"lib":"FastAPI 0.168"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import Depends, FastAPI
from fastapi.routing import APIRoute
def login(): ...
PUBLIC = {"/health"}
app = FastAPI()
@app.get("/health")
def health(): ...
@app.get("/me", dependencies=[Depends(login)])
def me(): ...
@app.get("/report")
def report(): ...
def all_calls(d): return [d.call] + [c for x in d.dependencies for c in all_calls(x)]
print([r.path for r in app.routes if isinstance(r, APIRoute) and login not in all_calls(r.dependant) and r.path not in PUBLIC])`, ["['/health', '/report']","['/me']","[]","['/report']"], 3, "A test in five lines that finds each forgotten login.", {"lib":"FastAPI 0.168"}],
  ["t", "How do you structure a FastAPI application with two hundred routes?", "By topic: bookings, shows, payments, each a package with routes, service, tables and schemas, and with a small door that others may use. Within a package imports go only downwards, and the service knows no HTTP. What is common, such as session, settings, errors and events, lies in a small core that knows no topic. create_app(settings) puts routers, middleware and handlers together, lifespan opens connections. Tests check the direction of imports. I would not begin like that with ten routes, but draw each line when its pain appears."],
  ["t", "Why do you use an application factory?", "With a global app everything happens at import: engine, clients, log files. Tests then open connections although they need one function, and different settings are not possible. create_app(settings) makes an app on demand; each test gets a fresh one with its own settings and without traces of the last. Opening connections happens only in the lifespan. Besides, the composition of the application can be read in one place, and everything is registered before the first request, which matters because later handlers have no effect. Uvicorn supports it with --factory."],
  ["t", "How do you solve circular imports between two packages?", "First I ask who may know whom, since the circle is a problem of design and an import within a function only hides it. Then there are three ways. The common part moves to a third package that both may know. Or what is needed is handed over as an argument, for example a function. Or one direction becomes an event: payments knows bookings, bookings announces Booked, and payments listens; the factory connects them. After that I add a test which finds circles, so that it does not come back unnoticed."],
  ["t", "How do you handle errors in the whole application uniformly?", "Services raise exceptions of the domain with a code and values, all below one base class, and know no status. One handler at the edge maps them to a status and to the common format, for instance problem details, with the request number. RequestValidationError gets the same format. Unexpected exceptions remain a 500: logged completely, while the client sees only the number. Routes thus need no try, and a new error is one class plus one line. Clients decide by the code. Tests check the table and that no code is used twice."],
  ["t", "What belongs into settings, and how do you treat secrets?", "Everything that differs between environments, read once at the start by a typed class, with all errors reported together, so that a wrong container does not start. No defaults for things like the database, because a forgotten variable would be hidden. The code asks for properties such as send_mails and never for the name of the environment. Secrets come from the environment or from files of a secret store, are SecretStr, and do not appear in logs, errors or Git. Nobody but this class reads os.environ, and tests build the object themselves."],
  ["t", "Where does the transaction begin and end in your architecture?", "Around one action of the user, in the service function that stands for this action. Lower functions write and flush, but never commit, so that several steps are all there or not at all. Within the transaction there are no calls to foreign services, for they would hold locks while waiting; I write a note into an outbox, commit, and a worker makes the call. Reading routes need no commit. If one service uses another, both work in the same session, and only the outermost commits. An exception rolls back by itself through the context manager."],
  ["t", "When do you use events within an application, and what are the risks?", "When a topic should not know who reacts: after a booking mail, points and statistics follow, and new listeners come along. The heart then does not change. The risks: the flow is harder to read; errors of a listener may hit the action or get lost; the order is hidden. So I decide for each: within the transaction if it must happen together, afterwards if it is unimportant, and through an outbox table with a worker if it must not get lost. Then listeners have to be idempotent. For a simple call in the permitted direction I take a function call."],
  ["t", "How do you introduce version 2 of an API?", "First I check whether it is needed, for new fields and optional parameters are not a break. If something disappears or changes its meaning, I add a second set of routes and models at the edge, and both call the same service of today. v1 becomes a translation. It is marked as deprecated, sends Deprecation and Sunset headers, and a counter by client shows who still uses it, so that I can write to them. A saved openapi.json protects v1 from accidental changes. At the date announced it is switched off, first for a short trial."],
  ["t", "Modular monolith or microservices?", "I begin with a modular monolith: one deployment, one database, but packages with doors and tested imports. Calls are fast, transactions simple, refactoring is done by the editor. I take out a service if there is a reason I can name: different scaling, another language, an independent team, stricter protection. The price is a network between them: timeouts, retries, idempotency, events instead of transactions, versions of interfaces, tracing. Without clear lines beforehand one only gets a distributed knot. With good doors the cut later is a matter of weeks."],
  ["t", "You take over a main.py with 4,000 lines. How do you proceed?", "Not by rewriting everything. First tests from outside for the most important routes and a saved openapi.json, so that I notice changes. Then a factory and settings, as this makes tests possible. Then one topic after the other: router into its own package, SQL out of the route into a service, and errors of the domain instead of HTTPException. I begin with the topic that changes most often, since that is where it pays. A test for imports with a list of today's exceptions keeps the lines, and the list may only shrink. Each step is small and is delivered."],
  ["c", "Who may import whom?", "Write `check(files, allowed)`. `files` is a dict from module name (`\"app.bookings.service\"`) to source text, `allowed` a dict from topic (`\"bookings\"`) to the set of topics it may import. Return a sorted list of texts. Only imports of `app.…` count; the topic is the second part. Rules: an import of another topic that is not in `allowed[topic]` (missing means: none) → `\"bookings.service -> payments\"` (importing module without `app.`, imported **topic**); an allowed import that goes past the door, thus deeper than `app.<topic>` → `\"bookings.service -> payments.tables (private)\"`. Names count too: `from app.payments import tables` goes past the door if `app.payments.tables` is a module in `files`; `from app import payments` imports the topic. Relative imports must be resolved (`from . import x`, `from ..payments import y`); a module is a package if another module in `files` begins with its name and a dot. Imports in functions count, those below `if TYPE_CHECKING:` (or `typing.TYPE_CHECKING`) do not, but its `else` does. Each text appears once.", `import ast

def check(files, allowed):
    return []`, `F = {"app.payments": "", "app.payments.tables": "", "app.payments.service": "from . import tables\\nfrom .tables import Row", "app.core": "", "app.core.db": ""}
def c(source, name="app.bookings.service", allowed={"bookings": {"payments"}}): return check({**F, name: source}, allowed)
assert c("import os\\nfrom app.payments import charge\\nimport app.payments") == [] and check(F, {}) == []
assert c("from app.core import x\\nimport app.core.db") == ["bookings.service -> core"]
assert c("from app.payments.tables import Row") == ["bookings.service -> payments.tables (private)"] == c("from app.payments import tables, charge") == c("import app.payments.tables as t")
assert c("def f():\\n  from app import payments, core") == ["bookings.service -> core"]
assert c("from ..payments import charge\\nfrom ..core.db import x") == ["bookings.service -> core"] and c("from ..payments.tables import Row") == ["bookings.service -> payments.tables (private)"]
assert c("from . import tables\\nfrom .x import y\\nimport app.bookings.z") == []
assert c("from typing import TYPE_CHECKING\\nif TYPE_CHECKING:\\n    from app.core import x\\nelse:\\n    import app.shows") == ["bookings.service -> shows"] and c("import typing\\nif typing.TYPE_CHECKING:\\n    from app.core import x") == []
assert check({**F, "app.bookings": "from .service import book\\nfrom ..core import db", "app.bookings.service": ""}, {}) == ["bookings -> core"]
assert check({**F, "app.bookings": "from .service import book\\nfrom ..core import db", "app.bookings.service": ""}, {"bookings": {"core"}}) == ["bookings -> core.db (private)"]
assert c("import application\\nimport app\\nfrom application.x import y") == []`, `import ast

def check(files, allowed):
    result = set()

    def nodes(node):
        for child in ast.iter_child_nodes(node):
            if isinstance(child, ast.If) and ast.unparse(child.test) in ("TYPE_CHECKING", "typing.TYPE_CHECKING"):
                for other in child.orelse:
                    yield other
                    yield from nodes(other)
                continue
            yield child
            yield from nodes(child)

    for module, source in files.items():
        parts = module.split(".")
        is_package = any(name.startswith(module + ".") for name in files)
        targets = []
        for node in nodes(ast.parse(source)):
            if isinstance(node, ast.Import):
                targets += [a.name for a in node.names]
            elif isinstance(node, ast.ImportFrom):
                base = node.module or ""
                if node.level:
                    up = node.level - (1 if is_package else 0)
                    start = parts[:len(parts) - up]
                    base = ".".join(start + ([node.module] if node.module else []))
                for a in node.names:
                    full = f"{base}.{a.name}"
                    targets.append(full if base == "app" or full in files else base)
        for target in targets:
            path = target.split(".")
            if path[0] != "app" or len(path) < 2 or path[1] == parts[1]:
                continue
            who = ".".join(parts[1:])
            if path[1] not in allowed.get(parts[1], ()):
                result.add(f"{who} -> {path[1]}")
            elif len(path) > 2:
                result.add(f"{who} -> {'.'.join(path[1:])} (private)")
    return sorted(result)`],
  ["c", "Events with an outbox", "Write the class `Outbox` with `on(kind, f)`, `begin()` (a context manager for a transaction), `publish(event)` and `deliver(max_tries=3)`. `publish` outside a transaction raises `RuntimeError`. Events published within `begin()` are kept only if the block ends without an exception; otherwise all of them vanish and the exception goes out. Transactions can be nested: the inner one discards only its own events, and what it keeps is finally kept only if the outer one succeeds. `deliver` hands out all events kept, in order, to the functions registered for exactly `type(event)`, in their order of registration, and returns the number of successful calls. If a function raises an exception, the others still run; the event is tried again for **this function only** at the next `deliver`, and after `max_tries` failed attempts in all it goes into the list `outbox.dead` as `(event, f, text of the exception)`. Which functions get an event is decided when it is delivered for the first time. Events that are published during a `deliver` (within a `begin()`) wait for the next one.", `from contextlib import contextmanager

class Outbox:
    def __init__(self): self.listeners, self.dead = {}, []
    def on(self, kind, f): self.listeners.setdefault(kind, []).append(f)
    @contextmanager
    def begin(self): yield
    def publish(self, event):
        for f in self.listeners.get(type(event), []): f(event)
    def deliver(self, max_tries=3): return 0`, `log = []
class Booked(str): pass
class Special(Booked): pass
o = Outbox(); o.on(Booked, lambda e: log.append("mail " + e)); o.on(Booked, lambda e: log.append("points " + e))
try: o.publish(Booked("x")); raise AssertionError
except RuntimeError: pass
with o.begin(): o.publish(Booked("1")); assert log == []; o.publish(Booked("2")); o.publish(Special("s"))
assert log == [] and o.deliver() == 4 and log == ["mail 1", "points 1", "mail 2", "points 2"] and o.deliver() == 0
try:
    with o.begin(): o.publish(Booked("3")); raise KeyError
except KeyError: assert o.deliver() == 0
with o.begin():
    o.publish(Booked("a"))
    try:
        with o.begin(): o.publish(Booked("b")); raise KeyError
    except KeyError: pass
    with o.begin(): o.publish(Booked("c"))
    assert o.deliver() == 0
log.clear(); assert o.deliver() == 4 and log[::2] == ["mail a", "mail c"]
try:
    with o.begin():
        with o.begin(): o.publish(Booked("d"))
        raise KeyError
except KeyError: assert o.deliver() == 0
p, tries = Outbox(), []
def bad(e): tries.append(e); raise ValueError("down " + str(len(tries)))
good = []; p.on(str, bad); p.on(str, good.append)
with p.begin(): p.publish("e")
assert p.deliver() == 1 and good == ["e"] and p.dead == []; p.on(str, lambda e: good.append("late"))
assert p.deliver() == 0 and p.dead == [] and p.deliver() == 0 and p.dead == [("e", bad, "down 3")] and p.deliver() == 0 and len(tries) == 3 and good == ["e"]
q = Outbox(); seen = []
def again(e):
    seen.append(e)
    if e < 3:
        with q.begin(): q.publish(e + 1)
q.on(int, again)
with q.begin(): q.publish(1)
assert q.deliver() == 1 and seen == [1] and q.deliver() == 1 and q.deliver() == 1 and q.deliver() == 0 and seen == [1, 2, 3]`, `from contextlib import contextmanager

class Outbox:
    def __init__(self):
        self.listeners, self.dead = {}, []
        self.levels, self.waiting = [], []

    def on(self, kind, f):
        self.listeners.setdefault(kind, []).append(f)

    @contextmanager
    def begin(self):
        self.levels.append([])
        try:
            yield
        except BaseException:
            self.levels.pop()
            raise
        kept = self.levels.pop()
        if self.levels:
            self.levels[-1].extend(kept)
        else:
            self.waiting += [(event, None) for event in kept]

    def publish(self, event):
        if not self.levels:
            raise RuntimeError("publish only within a transaction")
        self.levels[-1].append(event)

    def deliver(self, max_tries=3):
        now, self.waiting, again, done = self.waiting, [], [], 0
        for event, open_calls in now:
            if open_calls is None:
                open_calls = [(f, 0) for f in self.listeners.get(type(event), [])]
            failed = []
            for f, tries in open_calls:
                try:
                    f(event)
                    done += 1
                except Exception as e:
                    if tries + 1 >= max_tries:
                        self.dead.append((event, f, str(e)))
                    else:
                        failed.append((f, tries + 1))
            if failed:
                again.append((event, failed))
        self.waiting = again + self.waiting
        return done`],
  ["c", "Settings that check themselves", "Write `load(cls, *sources)`. `cls` is a class with annotations and perhaps defaults; `sources` are dicts, the **first** one that contains the name in capitals wins (such as environment before file). Types: `str`, `int`, `bool` (`1/true/yes/on`, `0/false/no/off` in any case), `list[str]` (split at commas, spaces cut off, empty parts dropped), `Secret`, `X | None` (an empty text gives `None`); a nested class with annotations reads its fields with the prefix `NAME__` (such as `DB__HOST`) and has no value of its own. Return an object of `cls` with all values as attributes; changeable defaults must be copied. If anything is wrong, raise `SettingsError` whose attribute `problems` is a sorted list: `\"DB__HOST: missing\"`, `\"PORT: not int\"`, `\"DEBUG: not bool\"`; the value itself must not appear. An empty text for `int` or `bool` is wrong. `Secret(value)` shows `Secret(***)` for `repr` and `str`; `.reveal()` gives the text.", `class SettingsError(Exception):
    def __init__(self, problems): self.problems = problems; super().__init__("; ".join(problems))
class Secret:
    def __init__(self, value): self.value = value

def load(cls, *sources):
    s = cls()
    for name in cls.__annotations__: setattr(s, name, sources[0][name.upper()])
    return s`, `class Db: host: str; port: int = 5432; tags: list[str] = ["a"]
class S: name: str; db: Db; debug: bool = False; hosts: list[str] = []; key: Secret | None = None; limit: int | None = 7
s = load(S, {"NAME": "x", "DB__HOST": "h"})
assert (s.name, s.db.host, s.db.port, s.debug, s.hosts, s.key, s.limit) == ("x", "h", 5432, False, [], None, 7) and isinstance(s, S) and isinstance(s.db, Db)
s.hosts.append(1); s.db.tags.append(1); t = load(S, {"NAME": "x", "DB__HOST": "h"}); assert t.hosts == [] and t.db.tags == ["a"]
s = load(S, {"NAME": "env", "DEBUG": "ON", "LIMIT": ""}, {"NAME": "file", "DB__HOST": "f", "DB__PORT": " 1 ", "HOSTS": "a, b,,c ", "KEY": "k"})
assert (s.name, s.db.host, s.db.port, s.debug, s.hosts, s.limit) == ("env", "f", 1, True, ["a", "b", "c"], None)
assert repr(s.key) == str(s.key) == "Secret(***)" and s.key.reveal() == "k"
assert repr([s.key]) == "[Secret(***)]" and load(S, {"NAME": "", "DB__HOST": "h", "KEY": ""}).key is None and load(S, {"NAME": "", "DB__HOST": "h"}).name == ""
def p(*a):
    try: load(S, *a)
    except SettingsError as e: return e.problems, str(e)
    raise AssertionError
problems, text = p({"DB__PORT": "secret1", "DEBUG": "maybe", "LIMIT": "x"})
assert problems == ["DB__HOST: missing", "DB__PORT: not int", "DEBUG: not bool", "LIMIT: not int", "NAME: missing"] and "secret1" not in text
assert p({"NAME": "x", "DB__HOST": "h", "DB__PORT": "", "DEBUG": ""})[0] == ["DB__PORT: not int", "DEBUG: not bool"]`, `import copy, types
from typing import Union, get_args, get_origin, get_type_hints

class SettingsError(Exception):
    def __init__(self, problems): self.problems = problems; super().__init__("; ".join(problems))

class Secret:
    def __init__(self, value): self._value = value
    def __repr__(self): return "Secret(***)"
    __str__ = __repr__
    def reveal(self): return self._value

WORDS = {**dict.fromkeys(("1", "true", "yes", "on"), True), **dict.fromkeys(("0", "false", "no", "off"), False)}

def convert(kind, raw):
    if kind is bool:
        if raw.strip().lower() not in WORDS:
            raise ValueError
        return WORDS[raw.strip().lower()]
    if get_origin(kind) is list:
        return [part.strip() for part in raw.split(",") if part.strip()]
    return kind(raw)

def load(cls, *sources):
    problems = []

    def build(c, prefix):
        result = c()
        for name, kind in get_type_hints(c).items():
            key, optional = prefix + name.upper(), False
            if get_origin(kind) in (Union, types.UnionType):
                kind = next(a for a in get_args(kind) if a is not types.NoneType)
                optional = True
            if isinstance(kind, type) and kind not in (str, int, bool, Secret) and get_origin(kind) is None:
                setattr(result, name, build(kind, key + "__"))
                continue
            raw = next((s[key] for s in sources if key in s), None)
            if raw is None:
                if hasattr(c, name):
                    setattr(result, name, copy.deepcopy(getattr(c, name)))
                else:
                    problems.append(f"{key}: missing")
            elif optional and raw == "":
                setattr(result, name, None)
            else:
                try:
                    setattr(result, name, convert(kind, raw))
                except ValueError:
                    problems.append(f"{key}: not {kind.__name__}")
        return result

    settings = build(cls, "")
    if problems:
        raise SettingsError(sorted(problems))
    return settings`],
],
/* == end fastapi-large-apps == */
/* == pydantic-core-deep == */
'pydantic-core-deep': [
  ["m", "What does Pydantic make of the annotations of a class first?", ["Bytecode","A core schema, a nested building plan","An OpenAPI file","A database table"], 1, "From this plan Rust builds the validator and the serialiser."],
  ["m", "When is the validator of a model built?", ["With each object","With the first error","When the class is made (or completed)","When the server stops"], 2, "So do not make models or adapters within functions that run often."],
  ["m", "What does lax mode do with `5.5` for an `int`?", ["It refuses the value, for something would be lost","It rounds to 6","It cuts off to 5","It returns the text “5.5”"], 0, "`5.0`, on the other hand, becomes 5."],
  ["m", "What becomes of `True` for an `int` field in lax mode?", ["An error","`True`","0","1"], 3, "In strict mode it is an error. Such mistakes are found in this way."],
  ["m", "Where does strict mode suit best?", ["For values from a query string","For JSON between services that can send real types","For HTML forms","For command line arguments"], 1, "Where only texts can come, lax mode is right."],
  ["m", "`Annotated[int, B1, B2, A1, A2]` with two before and two after validators. What is the order?", ["B1, B2, int, A1, A2","B1, B2, int, A2, A1","B2, B1, int, A1, A2","A1, A2, int, B1, B2"], 2, "Each entry is put around the ones before it."],
  ["m", "What does an after validator receive?", ["The finished value of the right type","The raw value from the request","The JSON text","The whole error list"], 0, "That is why it is the safest kind."],
  ["m", "Which exception does a validator raise for a wrong value?", ["`ValidationError`","`HTTPException`","`KeyError`","`ValueError` or `PydanticCustomError`"], 3, "Pydantic collects it with its place in the `ValidationError`."],
  ["m", "How do you compare two fields, such as `start < end`?", ["With a before validator on `end`","With `model_validator(mode=\"after\")`","With `Field(gt=\"start\")`","With `frozen=True`"], 1, "There all fields are present and checked."],
  ["m", "What is the advantage of `SeatCode = Annotated[str, AfterValidator(f)]` over a `field_validator`?", ["It runs in Rust","It is not inherited","The rule can be used in every model, route and list","It appears in no documentation"], 2, "A rule as a named type stands in one place."],
  ["m", "How does `int | str` treat the text `\"5\"` in the normal (smart) mode?", ["It stays `\"5\"`, for `str` fits best","It becomes 5, for `int` stands first","It is an error","It becomes `b\"5\"`"], 0, "With `union_mode=\"left_to_right\"` it would become 5."],
  ["m", "What does a discriminator bring for a union of twelve models?", ["The models get smaller","Unknown fields are ignored","The order no longer counts, but all are still tried","One attempt, and only the errors of the model that is meant"], 3, "Without it each error is reported for all members."],
  ["m", "How do you find out for a PATCH which fields the client has really sent?", ["By comparing with `None`","By `model_dump(exclude_unset=True)`","By `model_dump(exclude_none=True)`","By `extra=\"allow\"`"], 1, "`null` sent and a missing field are two things."],
  ["m", "What happens to `n: int = \"x\"` in a model?", ["An error when the class is made","An error when an object is made","Nothing at first, for defaults are not checked","It becomes 0"], 2, "`validate_default=True` switches the check on."],
  ["m", "A field `lead: Person` contains a `Staff` object with `salary`. What does the JSON contain?", ["Only the fields of `Person`","All fields of `Staff`","An error","Only `salary`"], 0, "The declared type decides, and thus protects secrets."],
  ["m", "What is typical of `model_construct()`?", ["It checks more strictly","It reads JSON directly","It is always the fastest way","It checks nothing and is often even slower than the check in Rust"], 3, "It is a Python function that goes through the fields."],
  ["m", "You have JSON text with 1,000 objects. What do you use?", ["`json.loads`, then a loop with `Model(**d)`","`TypeAdapter(list[Model]).validate_json(text)`, with the adapter made once","`eval`","A new `TypeAdapter` for each object"], 1, "The whole work happens in Rust."],
  ["m", "By what should a client distinguish errors?", ["By `msg`","By the order of the list","By `type`","By `input`"], 2, "Texts change between versions."],
  ["m", "Why can `input` in an error entry be dangerous?", ["It may contain a password that was sent","It makes JSON invalid","It changes the object","It is always empty"], 0, "`errors(include_input=False)` leaves it out."],
  ["m", "Why do you separate `ShowIn` and `ShowOut`?", ["Because Pydantic forbids a common class","Because it is faster","Because `id` may not be a number","Because input and output change for different reasons and secrets stay inside"], 3, "What they have in common can stand in a base class."],
  ["o", `from typing import Annotated, get_args
A = Annotated[int, "B1", "B2"]
B = Annotated[A, "A1"]
print(get_args(B), get_args(B)[0] is int)`, ["(Annotated[int, 'B1', 'B2'], 'A1') False","(<class 'int'>, 'B1', 'B2', 'A1') True","(<class 'int'>, 'A1', 'B1', 'B2') True","(<class 'int'>, 'A1') True"], 1, "Nested notes are put into one flat row, inner ones first."],
  ["o", `def before(f, inner): return lambda v: inner(f(v))
def after(f, inner): return lambda v: f(inner(v))
log = []
def see(n):
    def f(v): log.append(n); return v
    return f
check = lambda v: (log.append("int"), int(v))[1]
for wrap, n in ((before, "B1"), (after, "A1"), (before, "B2"), (after, "A2")): check = wrap(see(n), check)
check("5"); print(*log)`, ["B2 B1 int A1 A2","B1 B2 int A1 A2","B1 A1 B2 A2 int","B2 B1 int A2 A1"], 0, "Every note goes around what is already there."],
  ["o", `def lax_int(v):
    if isinstance(v, bool): return int(v)
    if isinstance(v, float): return int(v) if v == int(v) else "error"
    try: return int(v)
    except (TypeError, ValueError): return "error"
print([lax_int(v) for v in ("5", 5.0, 5.5, True, "x", None)])`, ["[5, 5, 5, 1, 'error', 'error']","[5, 5, 6, True, 'error', 0]","['error', 5, 'error', 1, 'error', 'error']","[5, 5, 'error', 1, 'error', 'error']"], 3, "Convert as long as nothing is lost."],
  ["o", `class Model:
    fields = {"title": "?", "note": None}
    def __init__(self, **kw): self.sent = set(kw); self.__dict__.update({**self.fields, **kw})
    def dump(self, unset=True, none=True): return {k: getattr(self, k) for k in self.fields if (unset or k in self.sent) and (none or getattr(self, k) is not None)}
a, b = Model(note=None), Model()
print(a.dump(unset=False), b.dump(unset=False), a.dump(none=False))`, ["{} {} {'title': '?'}","{'note': None} {'note': None} {}","{'note': None} {} {'title': '?'}","{'title': '?', 'note': None} {} {}"], 2, "Only what was sent distinguishes “delete” from “leave alone”."],
  ["o", `errors = []
for name, ok in (("Booked", False), ("Cancelled", False), ("Moved", False)):
    if not ok: errors.append(name)
kinds = {"booked": "Booked", "cancelled": "Cancelled", "moved": "Moved"}
data = {"kind": "moved"}
print(len(errors), [kinds[data["kind"]]], kinds.get("x", "unknown: " + ", ".join(kinds)))`, ["3 ['Moved'] unknown: booked, cancelled, moved","1 ['Moved'] unknown: booked, cancelled, moved","3 ['Booked'] unknown: moved","3 ['Moved'] None"], 0, "With the discriminator you go directly to the right member, and an unknown value has one clear message."],
  ["o", `class Person: fields = ("name",)
class Staff(Person): fields = ("name", "salary")
def dump(o, declared=None): return {f: getattr(o, f) for f in (declared or type(o)).fields}
ada = Staff(); ada.name, ada.salary = "Ada", 5
print(dump(ada, Person), dump(ada))`, ["{'name': 'Ada', 'salary': 5} {'name': 'Ada', 'salary': 5}","{'name': 'Ada'} {'name': 'Ada'}","{'name': 'Ada', 'salary': 5} {'name': 'Ada'}","{'name': 'Ada'} {'name': 'Ada', 'salary': 5}"], 3, "On the left the declared type decides, on the right the actual one, as with `SerializeAsAny`."],
  ["o", `from datetime import date
from pydantic import TypeAdapter, ValidationError
d = TypeAdapter(date)
def t(f, *a):
    try: f(*a, strict=True); return "ok"
    except ValidationError: return "error"
print(t(d.validate_json, '"2026-12-01"'), t(d.validate_python, "2026-12-01"), t(TypeAdapter(int).validate_json, '"5"'), t(TypeAdapter(float).validate_python, 1))`, ["error error error error","ok error error ok","ok ok error error","ok error ok ok"], 1, "JSON has no date, so a text is permitted there even in strict mode. For `float` an `int` is always allowed.", {"lib":"Pydantic 2.14"}],
  ["o", `from typing import Annotated
from pydantic import Field, TypeAdapter
U = TypeAdapter(int | str)
L = TypeAdapter(Annotated[int | str, Field(union_mode="left_to_right")])
print([U.validate_python(v) for v in ("5", 5, 5.0)], [L.validate_python(v) for v in ("5", 5, "x")])`, ["[5, 5, 5] [5, 5, 'x']","['5', 5, '5.0'] ['5', 5, 'x']","['5', 5, 5] [5, 5, 'x']","['5', 5, 5] ['5', 5, 'x']"], 2, "Smart takes the best match, left_to_right the first that works.", {"lib":"Pydantic 2.14"}],
  ["o", `from pydantic import BaseModel, ConfigDict, ValidationError
class A(BaseModel): n: int = "x"; tags: list = []
class B(A): model_config = ConfigDict(validate_assignment=True, extra="forbid")
a = A(extra=1); a.n = "y"
try: b = B(); b.n = "y"; r = "ok"
except ValidationError as e: r = e.errors()[0]["type"]
print(a.n, B().n, r, A().tags is A().tags)`, ["y x int_parsing False","y x ok True","x x int_parsing False","y 0 int_parsing True"], 0, "Defaults and assignments are unchecked by default, and changeable defaults are copied.", {"lib":"Pydantic 2.14"}],
  ["o", `from pydantic import BaseModel, model_validator, ValidationError
class Show(BaseModel):
    start: int; end: int
    @model_validator(mode="after")
    def order(self):
        if self.end <= self.start: raise ValueError("end before start")
        return self
def t(**k):
    try: Show(**k); return "ok"
    except ValidationError as e: return [(x["type"], x["loc"]) for x in e.errors()]
print(t(start=2, end="1"), t(start="x", end=1))`, ["[('value_error', ('end',))] [('int_parsing', ('start',)), ('value_error', ())]","[('value_error', ())] [('int_parsing', ('start',)), ('value_error', ())]","[('int_parsing', ('end',))] [('int_parsing', ('start',))]","[('value_error', ())] [('int_parsing', ('start',))]"], 3, "The after validator of the model has no place of its own, and it does not run if a field is already wrong.", {"lib":"Pydantic 2.14"}],
  ["o", `from decimal import Decimal
from pydantic import BaseModel, computed_field
class P(BaseModel):
    price: Decimal; n: int = 2
    @computed_field
    @property
    def total(self) -> Decimal: return self.price * self.n
p = P(price="1.50")
print(p.model_dump_json(), p.model_dump(exclude_unset=True), type(p.model_dump(mode="json")["price"]).__name__)`, ["{\"price\":1.5,\"n\":2,\"total\":3.0} {'price': Decimal('1.50')} float","{\"price\":\"1.50\",\"n\":2,\"total\":\"3.00\"} {'price': Decimal('1.50'), 'total': Decimal('3.00')} str","{\"price\":\"1.50\",\"n\":2,\"total\":\"3.00\"} {'price': Decimal('1.50')} str","{\"price\":\"1.50\",\"n\":2} {'price': '1.50', 'total': '3.00'} str"], 1, "Decimal goes out as text without loss. Calculated fields come along even with `exclude_unset`.", {"lib":"Pydantic 2.14"}],
  ["o", `from pydantic import BaseModel
class Seat(BaseModel): n: int
class W(BaseModel): seat: Seat
bad = Seat.model_construct(n="many")
w = W(seat=bad)
print(w.seat is bad, w.seat.n, Seat.model_validate(bad).n, Seat.model_validate({"n": "4"}).n)`, ["False many many 4","True 0 0 4","True many many 4","True many 4 4"], 2, "An object that already is an instance is trusted by default (`revalidate_instances=\"never\"`).", {"lib":"Pydantic 2.14"}],
  ["t", "Explain what happens between class Seat(BaseModel) and Seat(row=\"C\", n=\"4\").", "When the class is made, Pydantic reads the annotations and their notes and writes a core schema, a nested dict with one node per type. pydantic-core in Rust builds a SchemaValidator and a SchemaSerializer from it and hangs them on the class. The call goes directly into the validator: it looks for each field, converts \"4\" to 4 without loss, checks limits, calls my functions where there are any, collects all errors, and fills the object. Building is expensive and happens once, checking is cheap. That is why I do not make models or adapters in functions."],
  ["t", "When do you use strict mode and when lax mode?", "Lax for everything that comes as text: query, path, forms, environment variables. There \"5\" must become 5. Strict where the sender can send real types, for instance JSON between services or messages, since there a text instead of a number is a mistake that I want to see early, and True as an amount of 1 is a real danger. It can be switched on for a field, a model or a call. With JSON strict mode still accepts dates as text, because the format has nothing else. For amounts of money I use strict integers in cents."],
  ["t", "Explain the kinds of validators and their order.", "Before gets raw data: I use it for trimming or for turning an empty text into None. After gets the checked value of the right type, my normal case. Wrap surrounds the check and can catch errors or skip it. Plain replaces it. In Annotated each one is put around the previous ones, so before validators run from the last to the first, after validators from the first to the last. For several fields there is the model validator in after mode. I raise ValueError or PydanticCustomError, and limits I write as Field, because they stay in Rust."],
  ["t", "Why do you need discriminated unions?", "With a plain union of models Pydantic tries all members, takes the best match, and if nothing fits reports the errors of all. With many members this is slow and unreadable. A discriminator is a field with a fixed literal value in each model. Pydantic reads it first, goes directly to the right model and reports only its errors; an unknown value gives one clear message with the permitted ones. The OpenAPI schema contains it too, so generated clients can distinguish the types. I use it for events, payments and all kinds of messages."],
  ["t", "How do you implement a PATCH correctly with Pydantic?", "A model of its own in which each field is optional. Then I need to know what was sent, since null and missing both show up as None. model_dump(exclude_unset=True) gives only the fields that were present; I write these to the row and leave the others. Fields that must not become null need a check, because the optional type would let null through. Rules over several fields I check on the merged state, not on the change alone. The model for changes has no calculated fields, as they would come along, and extra is forbidden, so that typing mistakes are noticed."],
  ["t", "What decides what model_dump writes out, and which surprises are there?", "The declared types, not the actual objects. If a field is declared as Person and holds a Staff object, salary stays inside; whoever wants all writes SerializeAsAny. mode=\"json\" turns dates and decimals into JSON types, model_dump_json writes the text directly in Rust. Aliases are used only with by_alias, which FastAPI sets. field_serializer changes a field, perhaps only for JSON, and computed_field adds one, which is there even with exclude_unset. For output I use a separate model, so that a new column in the table never appears in the API by itself."],
  ["t", "An endpoint spends most of its time in Pydantic. What do you do?", "First I check it with a profile, and how much data there is; pages usually solve more than any trick. Then: is an adapter or a model built within the function? Do I parse with json.loads although validate_json exists? Is there a Python loop instead of one adapter for the list? Do functions of my own run for every element although Field could do it? Is the output checked a second time by the response model? For very large lists I use TypedDict or let the database write JSON. model_construct I do not take: it is unchecked and usually slower than the check in Rust."],
  ["t", "Which rules belong in a Pydantic model and which do not?", "Rules that can be decided from the data alone: types, limits, formats, the relation of two fields. Not rules that need the database or the time, such as whether a seat is free or a show has been sold out. In a validator they would hide a query, would be hard to test, and the answer could be old a moment later. They belong in the service, within the transaction and with a constraint in the database. Rights do not belong in the model either. In short: the model says whether the data make sense, the service whether the action is allowed now."],
  ["t", "How do you give useful validation errors to clients?", "Each entry has type, loc, msg, input and ctx. My interface promises type and loc; msg is only for people and may change. For my own rules I raise PydanticCustomError with a type of its own and values, so clients can translate them. The input I leave out of answers and logs, since it can contain passwords, by include_input=False or hide_input_in_errors. In an exception handler I bring the list into the error format of the whole API, for instance problem details with a list of fields. Tests check types and places, not the wording."],
  ["t", "Compare Pydantic with dataclasses, attrs and msgspec.", "dataclasses describe data without checking anything; right for the inside of an application, where my own code makes the objects. attrs can do more, with validators and slots, and cattrs does the conversion separately, so that classes know nothing of JSON. msgspec is very fast with JSON and strict, but smaller in converters and hooks. Pydantic checks, converts, documents, and FastAPI and many tools rest on it. So Pydantic at the border, dataclasses inside, and msgspec if a service does hardly anything but read messages and a measurement shows that it is worth it."],
  ["c", "A small lax and strict checker", "Write `check(kind, value, strict=False)`, which returns the converted value or raises `ValueError` with exactly this text. `int`: lax accepts `int`, `bool` (→ 0/1), `float` without a remainder (otherwise `\"fraction\"`; `nan` and infinite likewise), and texts such as `\" 5 \"`, `\"-5\"`, `\"5.0\"` (digits, one optional sign, optionally `.` and only zeros); strict accepts only `int` and not `bool`. `bool`: lax accepts `bool`, the numbers 0 and 1, and the texts `true/false/yes/no/on/off/1/0` in any case; strict only `bool`. `str`: always only `str`. `list[X]`: lax accepts `list` and `tuple`, strict only `list`; elements are checked with the same mode, the text begins with the position: `\"1: type\"`, nested `\"1.0: fraction\"`. `X | None`: `None` is permitted. Everything else that does not fit: `\"type\"`. A text that is not a number: `\"parse\"`.", `def check(kind, value, strict=False):
    return kind(value)`, `from typing import Optional
def e(*a, **k):
    try: return check(*a, **k)
    except ValueError as x: return "!" + str(x)
def same(a, b): return a == b and type(a) is type(b)
for v, lax, strict in ((5, 5, 5), (True, 1, "!type"), (5.0, 5, "!type"), (5.5, "!fraction", "!type"), (" 5 ", 5, "!type"), ("-5", -5, "!type"), ("5.0", 5, "!type"), ("+5.00", 5, "!type"), ("5.5", "!parse", "!type"), ("5.", "!parse", "!type"), ("", "!parse", "!type"), ("1_0", "!parse", "!type"), ("--5", "!parse", "!type"), (None, "!type", "!type"), (float("nan"), "!fraction", "!type"), (float("inf"), "!fraction", "!type"), ([], "!type", "!type")):
    assert same(e(int, v), lax) and same(e(int, v, strict=True), strict), v
for v, lax, strict in ((True, True, True), (1, True, "!type"), (0, False, "!type"), (2, "!type", "!type"), ("Yes", True, "!type"), ("OFF", False, "!type"), ("maybe", "!type", "!type"), (1.0, True, "!type"), (None, "!type", "!type"), ([], "!type", "!type")):
    assert same(e(bool, v), lax) and same(e(bool, v, strict=True), strict), v
assert e(str, "a") == "a" and e(str, 5) == "!type" and e(str, b"a") == "!type"
assert e(list[int], ("1", 2.0)) == [1, 2] and e(list[int], (1,), strict=True) == "!type" and e(list[int], [1, None]) == "!1: type" and e(list[int], "12") == "!type"
assert e(list[list[int]], [[1], [2.5]]) == "!1.0: fraction" and e(list[int | None], [None, "3"]) == [None, 3] and e(Optional[int], None) is None and e(int | None, "x") == "!parse"
assert e(list[int], ["1"], strict=True) == "!0: type"`, `import math, re, types
from typing import Union, get_args, get_origin

WORDS = {"true": True, "yes": True, "on": True, "1": True, "false": False, "no": False, "off": False, "0": False}

def check(kind, value, strict=False):
    origin = get_origin(kind)
    if origin in (Union, types.UnionType):
        if value is None:
            return None
        inner = next(a for a in get_args(kind) if a is not types.NoneType)
        return check(inner, value, strict)
    if origin is list:
        if not isinstance(value, list if strict else (list, tuple)):
            raise ValueError("type")
        result = []
        for i, item in enumerate(value):
            try:
                result.append(check(get_args(kind)[0], item, strict))
            except ValueError as e:
                path, _, text = str(e).rpartition(": ")
                raise ValueError(f"{i}{'.' + path if path else ''}: {text}") from None
        return result
    if type(value) is kind:
        return value
    if strict or kind is str:
        raise ValueError("type")
    if kind is bool:
        if isinstance(value, (int, float)) and value in (0, 1):
            return bool(value)
        if isinstance(value, str) and value.lower() in WORDS:
            return WORDS[value.lower()]
    if kind is int:
        if isinstance(value, int):
            return int(value)
        if isinstance(value, float):
            if not math.isfinite(value) or value % 1:
                raise ValueError("fraction")
            return int(value)
        if isinstance(value, str):
            found = re.fullmatch(r"([+-]?[0-9]+)(?:\\.0+)?", value.strip())
            if not found:
                raise ValueError("parse")
            return int(found[1])
    raise ValueError("type")`],
  ["c", "Fields sent, fields changed", "Write `apply(row, data, allowed, not_null=())` for a PATCH. `row` is a dict, `data` the JSON object sent. Return `(new_row, changes, errors)`. `row` is never changed. For every key in `data`, in the order of sending: not in `allowed` → error `{\"type\": \"extra_forbidden\", \"loc\": [key]}`; `None` for a key in `not_null` → `{\"type\": \"null_not_allowed\", \"loc\": [key]}`; otherwise the value is taken. If the value in `row` **and** the value sent are dicts, the dict is merged in the same way, recursively and without `allowed`/`not_null`: keys sent are set, others stay; `None` **deletes** a key there (as in a JSON Merge Patch). `changes` lists in the order of sending `(path, old, new)` for every value that really changes, with `path` as a text such as `\"address.city\"`; for a deleted key `new` is `None`, for a new one `old` is `None`. Different types count as different (`1` is not `True`). If there are errors, `new_row` is the old row (equal, but another dict) and `changes` is empty.", `def apply(row, data, allowed, not_null=()):
    return {**row, **data}, [], []`, `row = {"title": "Hamlet", "note": "x", "n": 1, "address": {"city": "Ulm", "zip": "1", "geo": {"x": 1}}, "tags": ["a"]}
import copy; before = copy.deepcopy(row); A = {"title", "note", "n", "address", "tags"}
assert apply(row, {}, A) == (row, [], []) and apply(row, {}, A)[0] is not row
assert apply(row, {"note": None, "title": "Hamlet"}, A, {"title"}) == ({**row, "note": None}, [("note", "x", None)], [])
assert apply(row, {"title": None, "nix": 1, "note": "y"}, A, {"title"}) == (row, [], [{"type": "null_not_allowed", "loc": ["title"]}, {"type": "extra_forbidden", "loc": ["nix"]}])
new, changes, errors = apply(row, {"address": {"city": "Bonn", "zip": None, "street": "S"}}, A)
assert new["address"] == {"city": "Bonn", "street": "S", "geo": {"x": 1}} and changes == [("address.city", "Ulm", "Bonn"), ("address.zip", "1", None), ("address.street", None, "S")] and errors == []
assert row == before
new, changes, _ = apply(row, {"address": {"geo": {"x": 2, "nothing": None}}}, A); assert changes == [("address.geo.x", 1, 2)] and new["address"]["geo"] == {"x": 2} and row == before
assert apply(row, {"n": True}, A)[1] == [("n", 1, True)] and apply(row, {"address": None}, A)[0]["address"] is None and apply(row, {"address": None}, A, {"address"})[2]
assert apply(row, {"tags": ["b"]}, A)[1] == [("tags", ["a"], ["b"])] and apply(row, {"note": {"a": None}}, A)[0]["note"] == {"a": None}`, `import copy

def apply(row, data, allowed, not_null=()):
    errors = []
    for key, value in data.items():
        if key not in allowed:
            errors.append({"type": "extra_forbidden", "loc": [key]})
        elif value is None and key in not_null:
            errors.append({"type": "null_not_allowed", "loc": [key]})
    if errors:
        return copy.deepcopy(row), [], errors
    changes = []

    def differs(a, b):
        return type(a) is not type(b) or a != b

    def merge(old, sent, path, delete):
        new = copy.deepcopy(old)
        for key, value in sent.items():
            where = f"{path}.{key}" if path else key
            before = old.get(key)
            if isinstance(before, dict) and isinstance(value, dict):
                new[key] = merge(before, value, where, True)
            elif delete and value is None:
                if key in old:
                    del new[key]
                    changes.append((where, before, None))
            else:
                if key not in old or differs(before, value):
                    changes.append((where, before, value))
                new[key] = copy.deepcopy(value)
        return new

    return merge(row, data, "", False), changes, []`],
  ["c", "A schema from annotations", "Write `json_schema(cls)`, which turns a plain class with annotations into a JSON Schema: `{\"type\": \"object\", \"title\": <name>, \"properties\": {…}, \"required\": […]}`; `required` is missing if empty and lists fields without a default in their order. Types: `int float str bool` → `integer number string boolean`; `list[X]` → `{\"type\": \"array\", \"items\": …}`; `Literal[...]` → `{\"enum\": [...]}`; `X | None` → `{\"anyOf\": [<X>, {\"type\": \"null\"}]}`, likewise for other unions in the order of the members; another class → `{\"$ref\": \"#/$defs/<name>\"}`, and its schema (without a `$defs` of its own) stands once under `$defs` at the very top, for the main class only if it is referred to itself. Dicts within `Annotated` are merged into the schema of the field in order. Defaults appear as `\"default\"` (after that). Fields of parent classes come first. Classes may refer to each other in a circle (as texts). `$defs` is missing if empty.", `def json_schema(cls):
    return {"type": "object", "title": cls.__name__, "properties": {}}`, `from typing import Annotated, Literal, Optional
class Empty: pass
assert json_schema(Empty) == {"type": "object", "title": "Empty", "properties": {}}
class Seat: row: Annotated[str, {"maxLength": 2}, "no dict", {"description": "Row"}]; n: int = 1
S = {"type": "object", "title": "Seat", "properties": {"row": {"type": "string", "maxLength": 2, "description": "Row"}, "n": {"type": "integer", "default": 1}}, "required": ["row"]}
assert json_schema(Seat) == S, json_schema(Seat)
class Base: id: int
class Booking(Base): kind: Literal["a", "b"]; seats: list[Seat]; best: Seat | None = None; x: int | str | None = 0; ok: Optional[bool] = True; p: list[list[float]] = ()
r = json_schema(Booking); P = r["properties"]
assert list(P) == ["id", "kind", "seats", "best", "x", "ok", "p"] and r["required"] == ["id", "kind", "seats"] and r["$defs"] == {"Seat": S}
assert P["seats"] == {"type": "array", "items": {"$ref": "#/$defs/Seat"}} and P["best"] == {"anyOf": [{"$ref": "#/$defs/Seat"}, {"type": "null"}], "default": None}
assert P["x"] == {"anyOf": [{"type": "integer"}, {"type": "string"}, {"type": "null"}], "default": 0} and P["kind"] == {"enum": ["a", "b"]} and P["p"]["items"] == {"type": "array", "items": {"type": "number"}}
class Node: next: "Node | None" = None
import sys; sys.modules[Node.__module__].Node = Node
r = json_schema(Node); assert r["$defs"]["Node"]["properties"]["next"]["anyOf"][0] == {"$ref": "#/$defs/Node"} and "$defs" not in r["$defs"]["Node"] and r["title"] == "Node"
class Deep: b: Booking
assert set(json_schema(Deep)["$defs"]) == {"Booking", "Seat"}`, `import types
from typing import Annotated, Literal, Union, get_args, get_origin, get_type_hints

NAMES = {int: "integer", float: "number", str: "string", bool: "boolean", types.NoneType: "null"}

def json_schema(cls):
    defs = {}

    def of(kind):
        origin, args = get_origin(kind), get_args(kind)
        if origin is Annotated:
            result = of(args[0])
            for note in args[1:]:
                if isinstance(note, dict):
                    result = {**result, **note}
            return result
        if origin is list:
            return {"type": "array", "items": of(args[0])}
        if origin is Literal:
            return {"enum": list(args)}
        if origin in (Union, types.UnionType):
            return {"anyOf": [of(a) for a in args]}
        if kind in NAMES:
            return {"type": NAMES[kind]}
        if kind.__name__ not in defs:
            defs[kind.__name__] = None
            defs[kind.__name__] = model(kind)
        return {"$ref": f"#/$defs/{kind.__name__}"}

    def model(c):
        hints = {}
        for parent in reversed(c.__mro__[:-1]):
            for name in vars(parent).get("__annotations__") or getattr(parent, "__annotations__", {}):
                hints.setdefault(name, None)
        hints.update(get_type_hints(c, include_extras=True))
        properties, required = {}, []
        for name, kind in hints.items():
            properties[name] = of(kind)
            if hasattr(c, name):
                properties[name] = {**properties[name], "default": getattr(c, name)}
            else:
                required.append(name)
        result = {"type": "object", "title": c.__name__, "properties": properties}
        return {**result, "required": required} if required else result

    result = model(cls)
    return {**result, "$defs": defs} if defs else result`],
],
/* == end pydantic-core-deep == */
/* == litestar-robyn-others == */
'litestar-robyn-others': [
  ["m", "What comes first when choosing a framework?", ["A table of benchmarks","Criteria with weights from your own project","The number of stars on GitHub","The newest version"], 1, "If the weights are chosen afterwards, the favourite always wins."],
  ["m", "Which three criteria decide often and are forgotten often?", ["Colour, name, logo","Routes, tests, folders","People, life expectancy, the way back","CPU, memory, network"], 2, "Technical ones are easy to try out, these are not."],
  ["m", "What is Litestar closest to?", ["FastAPI: ASGI, type hints, OpenAPI","Flask: WSGI without types","gRPC","Celery"], 0, "It brings more along and binds dependencies by name."],
  ["m", "How does a Litestar handler get its `db` parameter?", ["By `Depends` in the signature","From a global variable","From the request header","By name, from a dict on the handler or a layer around it"], 3, "The innermost layer that provides the name wins."],
  ["m", "Which library does Litestar mainly rely on for JSON?", ["`pickle`","`msgspec`","`simplejson`","`lxml`"], 1, "It also accepts Pydantic, attrs and dataclasses."],
  ["m", "What is a DTO in Litestar used for?", ["To open the database","To start threads","To derive an input or output form from a model, for example without the id","To run tests"], 2, "With it you save separate classes for each direction."],
  ["m", "What does `sync_to_thread=True` say in Litestar?", ["The sync handler should run in a thread, so that it does not hold up the loop","The handler becomes a coroutine","Several requests share one thread","The answer is sent twice"], 0, "FastAPI decides that by itself from `def`; Litestar wants to be told."],
  ["m", "What is the strength of `Depends` compared with binding by name?", ["It is faster","It needs no types","It works in workers too","You see in the function itself where a part comes from"], 3, "By name it is easier to exchange, but you have to search."],
  ["m", "What distinguishes Robyn from FastAPI in operation?", ["It needs Uvicorn","It brings a server and a router of its own in Rust","It runs only on Windows","It needs no Python"], 1, "For this it leaves the ASGI world with its middleware."],
  ["m", "A request takes 0.05 ms in the server, 0.5 ms in Python and 5 ms in the database. The server becomes ten times as fast. What do you gain?", ["About ten times","About 50 %","Less than 1 %","Nothing changes in the server"], 2, "5.55 ms become 5.505 ms."],
  ["m", "How do you get a server in Rust below a FastAPI application?", ["With Granian, by changing the start command","Not at all","By rewriting it for Robyn","With `scope=\"lifespan\"`"], 0, "It speaks ASGI, so the application stays as it is."],
  ["m", "What do ASGI frameworks have in common?", ["The same documentation page","The same ORM","The same company","The application is a callable with `scope`, `receive` and `send`"], 3, "That is why servers and middleware can be exchanged."],
  ["m", "A project needs admin pages, forms, login and migrations for five employees. What suggests itself?", ["Starlette","Django","Robyn","gRPC"], 1, "With FastAPI you would build all that by hand."],
  ["m", "What does a “Hello World” benchmark measure above all?", ["The database","Your business rules","Server and router","The network of your customers"], 2, "It measures exactly what hardly counts in a real route."],
  ["m", "Which question about a benchmark is the least important?", ["Which colour the diagram has","How many worker processes ran","Whether both did the same work","Whether p99 or the average is shown"], 0, "The other three can turn the result round."],
  ["m", "What makes a later change of the framework expensive?", ["Many thin routes","Many tests","Type hints","`HTTPException`, `Request` and `Depends` within the services"], 3, "What stands only at the edge is quickly exchanged."],
  ["m", "What is the strangler pattern?", ["Switching everything over in one night","Moving one path after the other to the new application through a proxy","Stopping all old workers","A lock for databases"], 1, "Old and new run side by side until nothing is left of the old one."],
  ["m", "What belongs in an architecture decision record?", ["The complete source code","Only the name of the winner","Situation, criteria, candidates, choice, price, date of the next look","The passwords of the test system"], 2, "In three years it answers “why did we do that?”."],
  ["m", "Two candidates get 3.9 and 3.8 points. What do you do?", ["Take the more widespread one that the team knows","Take 3.9, for the table decides","Add criteria until one is clearly in front","Take both"], 0, "Such a difference lies within the error of the estimates."],
  ["m", "An old Flask application runs well and earns money. The usually right answer to “should we rewrite it in FastAPI?”", ["Yes, at once","Yes, but in Robyn","Only if the tests are missing","No; tidy it up, and use something new for new parts at most"], 3, "What hurts today usually has another remedy."],
  ["o", `def amdahl(p, s): return 1 / ((1 - p) + p / s)
print(round(amdahl(0.5, 2), 2), round(amdahl(0.01, 1000), 2), round(amdahl(0.9, 10), 2))`, ["2.0 10.0 9.0","1.33 1.01 5.26","1.33 1.0 10.0","1.5 1.01 5.26"], 1, "Even an infinitely fast part of 1 % brings only 1 %."],
  ["o", `points = {"A": {"x": 5, "y": 1}, "B": {"x": 3, "y": 3}}
def best(w): return max(points, key=lambda n: sum(points[n][k] * v for k, v in w.items()))
print(best({"x": 2, "y": 1}), best({"x": 1, "y": 2}), best({"x": 1, "y": 1}))`, ["A B B","B A A","A B A","A A B"], 2, "With equal weights both have 6, and `max` takes the first. Whoever chooses the weights chooses the winner."],
  ["o", `layers = [{"db": "primary", "user": "login"}, {"db": "replica"}, {}]
def provider(name): return next((l[name] for l in reversed(layers) if name in l), "missing")
print(provider("db"), provider("user"), provider("mail"))`, ["replica login missing","primary login missing","replica missing missing","primary login login"], 0, "The innermost layer that knows the name wins; if it does not know it, you go on outwards."],
  ["o", `from collections import ChainMap
app, router = {"db": "primary", "cache": "redis"}, {"db": "replica"}
deps = ChainMap({}, router, app)
app["cache"] = "memory"
print(deps["db"], deps["cache"], len(deps))`, ["primary memory 3","replica redis 2","replica memory 3","replica memory 2"], 3, "`ChainMap` looks through its dicts from left to right and sees later changes. It counts equal keys once."],
  ["o", `import asyncio
async def app(scope, receive, send):
    await send({"type": "http.response.start", "status": 200, "headers": []})
    await send({"type": "http.response.body", "body": scope["path"].encode()})
def shout(inner):
    async def outer(scope, receive, send):
        async def loud(m): await send({**m, "body": m["body"].upper()} if "body" in m else m)
        await inner(scope, receive, loud)
    return outer
sent = []
async def send(m): sent.append(m.get("body", m.get("status")))
asyncio.run(shout(app)({"path": "/ada"}, None, send))
print(sent)`, ["[200, b'/ada']","[200, b'/ADA']","[b'/ADA']","[b'/ADA', 200]"], 1, "A middleware in nine lines without any framework. It fits below each ASGI application."],
  ["o", `def wsgi(environ, start_response):
    start_response("200 OK", [("X-Path", environ["PATH_INFO"])])
    yield b"Ham"
    yield b"let"
seen = []
body = wsgi({"PATH_INFO": "/x"}, lambda status, headers: seen.append(status))
print(len(seen), end=" ")
print(b"".join(body), len(seen))`, ["0 b'Hamlet' 1","1 b'Hamlet' 1","0 b'Hamlet' 0","1 b'Ham' 2"], 0, "As a generator the application only begins when the server fetches the first piece."],
  ["o", `def book(seats, seat):
    if seat in seats: raise LookupError("taken")
    return {**seats, seat: "Ada"}
def fastapi_like(seat):
    try: return 201, book({1: "Ben"}, seat)[seat]
    except LookupError as e: return 409, str(e)
def command(seat):
    try: return f"ok {book({1: 'Ben'}, seat)[seat]}"
    except LookupError as e: return f"error {e}"
print(fastapi_like(1), command(2))`, ["(201, 'Ada') ok Ada","(409, 'taken') error taken","(409, 'Ben') ok Ada","(409, 'taken') ok Ada"], 3, "Two edges, one core. That is all “being independent of a framework” means."],
  ["o", `times = [10] * 98 + [900, 1000]
times.sort()
average = sum(times) / len(times)
p50, p99 = times[len(times) // 2], times[int(len(times) * 0.99)]
print(average, p50, p99)`, ["28.8 28.8 900","10 10 1000","28.8 10 1000","28.8 10 10"], 2, "The average describes nobody: most wait 10 ms and a few a whole second."],
  ["o", `moved = ("/v2", "/shows")
def target(path): return "new" if any(path == m or path.startswith(m + "/") for m in moved) else "old"
print([target(p) for p in ("/shows", "/shows/7", "/showstoppers", "/v2/x", "/")])`, ["['new', 'new', 'old', 'new', 'old']","['new', 'new', 'new', 'new', 'old']","['old', 'new', 'old', 'new', 'old']","['new', 'new', 'old', 'new', 'new']"], 0, "The heart of a strangler proxy. Mind the slash, otherwise foreign paths come along."],
  ["o", `import warnings; warnings.simplefilter("ignore")
from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.routing import Route
from starlette.testclient import TestClient
async def show(request): return JSONResponse({"id": request.path_params["id"], "n": request.query_params.get("n")})
app = Starlette(routes=[Route("/shows/{id}", show), Route("/typed/{id:int}", show)])
c = TestClient(app)
print(c.get("/shows/7?n=2").json(), c.get("/typed/7").json(), c.get("/typed/x").status_code)`, ["{'id': 7, 'n': 2} {'id': 7, 'n': None} 422","{'id': '7', 'n': '2'} {'id': 7, 'n': None} 404","{'id': '7', 'n': '2'} {'id': '7', 'n': None} 404","{'id': '7', 'n': 2} {'id': 7, 'n': None} 422"], 1, "Without FastAPI everything stays a text unless the path itself says `int`. And a wrong type is simply no match.", {"lib":"Starlette 1.11"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
from fastapi import FastAPI
from starlette.applications import Starlette
from starlette.responses import PlainTextResponse
from starlette.routing import Route
from starlette.testclient import TestClient
old = Starlette(routes=[Route("/hello", lambda r: PlainTextResponse(r.url.path + " " + r.scope["root_path"]))])
app = FastAPI(); app.mount("/old", old)
c = TestClient(app)
print(c.get("/old/hello").text, "|", c.get("/hello").status_code, len(app.openapi()["paths"]))`, ["/hello /old | 404 0","/old/hello | 200 1","/old/hello /old | 404 0","/old/hello /old | 200 0"], 2, "The mounted application knows its prefix from `root_path`. It does not appear in the documentation.", {"lib":"Starlette 1.11"}],
  ["o", `from fastapi import FastAPI
from fastapi.routing import APIRoute
from starlette.applications import Starlette
from starlette.routing import Route
import inspect
print(issubclass(FastAPI, Starlette), issubclass(APIRoute, Route), inspect.iscoroutinefunction(FastAPI.__call__), list(inspect.signature(FastAPI.__call__).parameters)[1:])`, ["True True False ['environ', 'start_response']","False False True ['scope', 'receive', 'send']","True False True ['request']","True True True ['scope', 'receive', 'send']"], 3, "FastAPI is a Starlette and stands on the common floor ASGI.", {"lib":"FastAPI 0.168"}],
  ["t", "Why did you choose FastAPI for your last project? Give a model of a good answer.", "We had an API for a web app and partners, a team that likes types, and many calls to other services. The three heaviest criteria were therefore checking and documentation from one source, async, and that new colleagues know it. We gave up what Django brings along: admin pages, login, migrations; we built a small part of that ourselves. We also accepted a 0.x version, so we pin it and compare the saved schema. We would decide differently if most of the work were forms and administration. The services know no FastAPI, so the way back is open."],
  ["t", "Compare FastAPI and Litestar.", "Both are ASGI, use type hints and create OpenAPI. Litestar has more included: controllers, guards, stores, response caching, DTOs, plugins for SQLAlchemy; it uses msgspec for JSON and allows settings on layers from the app to the handler, where the innermost wins. Dependencies are bound by name instead of with Depends, which makes them easier to exchange and harder to trace. FastAPI has far more users, material and extensions, and people know it. Speed differs mainly for tiny answers. With a team that knows neither I would build one difficult route in both and then decide."],
  ["t", "What do you say when somebody wants to change the framework because of a benchmark?", "I ask what was measured, with how many workers, whether both did the same work, and which number is shown. Then we measure one of our own routes and see which share the framework has. If it is one percent, even an infinitely fast one brings one percent, by Amdahl. Usually a query, the size of the answer or a blocked loop stands at the top, and there an index or a page helps by factors. If the share is really large, for instance with very many tiny answers, I first try another ASGI server, since that changes only the start command."],
  ["t", "What are ASGI and WSGI, and why does it matter for the choice?", "Both are agreements between server and application. WSGI: a sync function for each request, one thread or process is occupied until the answer is ready. ASGI: an async callable with scope, receive and send, which also covers websockets, long streams and the lifespan. Whoever stays on ASGI can exchange servers and middleware and mount other applications; a WSGI application can be carried along by an adapter. Frameworks with a server of their own, such as Robyn, give that up in return for speed in the server part. So I ask which tools I need around it, for instance for tracing."],
  ["t", "How do you keep an application independent of its framework without overdoing it?", "I keep the framework at the edge. Routes are thin: read values, call a service, answer. Services take ordinary arguments, raise their own errors and know no request, no Depends and no HTTPException. The test is whether the same rules would run in a command line program. What I do not do is build my own layer around the framework, with interfaces for routes and responses, for a change that will probably never come. Such a layer costs every day and does not hold in the end. Good separation is useful even if nobody ever changes, because it makes tests simple."],
  ["t", "How do you replace an old application by a new one without stopping operation?", "With the strangler pattern. A proxy stands in front and at first sends everything to the old one. I take one path, preferably one with little risk, build it new, compare the answers of both for a while with real traffic, and then switch it over; back is one line in the proxy. Both use the same database at first, and only one of them may change the tables. Login must work in both, for example with a common session or token. So it goes path by path, and at the end the old one is switched off. A rewrite in one night fails too often."],
  ["t", "Which framework would you take for a system with forms, admin pages and a small API, and why?", "Django. Login, rights, admin pages, forms, migrations and an ORM are there, well tested and with long support, and exactly these are most of the work. For the API I add Django Ninja if the team likes type hints, or DRF if it already knows it. With FastAPI I would have to choose ten packages, connect them and look after them. The price is a heavier framework, a strong opinion on structure, and an ORM whose async parts are younger. If the API later grew much larger than the rest, it could become an application of its own."],
  ["t", "How do you judge whether an open source project will last?", "I look at who has released in the last year and how many people that are, how often releases come, how quickly security holes were closed, and how the last incompatible version was introduced. Then who stands behind it, a foundation, a company or one person, and which larger users depend on it. Open questions and how they are answered tell more than stars. For a small project I ask what we would do if it stopped: could we maintain it, how deep is it in our code? If the answers are acceptable, I take it and write the risk into the decision."],
  ["t", "What does a Rust server bring, and what does it not bring?", "It makes accepting connections, parsing HTTP and routing faster and uses several threads without the GIL. For tiny answers, proxies and many open connections that is visible. It does not change what happens in my function: Python code, validation and above all the database. In an ordinary route the server part is about one percent. I can have it without a new framework, since Granian serves ASGI applications. With Robyn I would also take over its own world, with other middleware and a younger community. So first measure, then try the server, and only then think about the framework."],
  ["t", "Describe how your team would make a decision about a framework.", "We write down the situation and five to seven criteria with weights before anybody names a product, and mark which of them are musts. Two or three candidates that fulfil the musts remain. With each we build the same difficult piece in one or two days: login, a transaction, a file, a test. Then we give points with reasons and check whether the winner stays if a weight changes a little. If it is close, the more widespread one wins. The result is one page with the price and a date for looking again. Whoever was against it is named with their argument, too."],
  ["c", "Weigh and check", "Write `decide(points, weights, must=None)`. `points` is a dict from candidate to `{criterion: 1–5}`, `weights` a dict from criterion to a whole number ≥ 0, `must` a dict from criterion to the minimum. Return a dict: `\"out\"` = dict from excluded candidate to the sorted list of the criteria not met (a missing criterion counts as 0 points); `\"ranking\"` = list `(name, score)` of the others, best first, for equal scores in alphabetical order, `score` = weighted average rounded to 2 places (0.0 if all weights are 0); rank by the exact, not the rounded value; `\"stable\"` = `True` if the first stays the first whenever **one** single weight is changed by +1 or −1 (not below 0), with the same rule for ties; with fewer than two in the ranking always `True`; `\"close\"` = the names of all others whose exact average lies at most 0.1 below the first, in the order of the ranking. Use exact arithmetic (`fractions`).", `def decide(points, weights, must=None):
    ranking = sorted(((n, sum(p[k] * w for k, w in weights.items())) for n, p in points.items()), key=lambda x: -x[1])
    return {"out": {}, "ranking": ranking, "stable": True, "close": []}`, `P = {"Django": dict(inc=5, typ=3, ppl=5), "FastAPI": dict(inc=3, typ=5, ppl=5), "Litestar": dict(inc=4, typ=5, ppl=2)}
r = decide(P, dict(inc=1, typ=3, ppl=2)); assert r == {"out": {}, "ranking": [("FastAPI", 4.67), ("Django", 4.0), ("Litestar", 3.83)], "stable": True, "close": []}, r
r = decide(P, dict(inc=2, typ=2)); assert r["ranking"] == [("Litestar", 4.5), ("Django", 4.0), ("FastAPI", 4.0)] and r["stable"] is False and r["close"] == []
r = decide(P, dict(inc=1, typ=1, ppl=1)); assert r["ranking"][:2] == [("Django", 4.33), ("FastAPI", 4.33)] and r["stable"] is False and r["close"] == ["FastAPI"], r
r = decide(P, dict(typ=1), {"inc": 4, "ppl": 3, "x": 0}); assert r["out"] == {"FastAPI": ["inc"], "Litestar": ["ppl"]} and r["ranking"] == [("Django", 3.0)] and r["stable"] and r["close"] == []
assert decide(P, dict(typ=1), {"x": 1})["out"] == {n: ["x"] for n in P} and decide(P, {}, {"x": 1})["ranking"] == [] and decide(P, {}, {"x": 1})["stable"]
r = decide(P, dict(typ=0)); assert r["ranking"] == [("Django", 0.0), ("FastAPI", 0.0), ("Litestar", 0.0)] and r["stable"] is False and r["close"] == ["FastAPI", "Litestar"]
r = decide({"b": {"q": 3, "z": 1}, "a": {"q": 3}}, dict(q=299, z=1)); assert [n for n, _ in r["ranking"]] == ["b", "a"] and r["ranking"][1][1] == 2.99 and r["close"] == ["a"] and r["stable"] is False`, `from fractions import Fraction

def decide(points, weights, must=None):
    out = {}
    for name, p in points.items():
        missing = sorted(k for k, least in (must or {}).items() if p.get(k, 0) < least)
        if missing:
            out[name] = missing

    def rank(w):
        total = sum(w.values())
        scores = {name: Fraction(sum(p.get(k, 0) * v for k, v in w.items()), total) if total else Fraction(0)
                  for name, p in points.items() if name not in out}
        return sorted(scores.items(), key=lambda x: (-x[1], x[0]))

    ranking = rank(weights)
    stable, close = True, []
    if len(ranking) > 1:
        first, best = ranking[0]
        stable = all(rank({**weights, k: max(0, v + d)})[0][0] == first for k, v in weights.items() for d in (1, -1))
        close = [name for name, score in ranking[1:] if best - score <= Fraction(1, 10)]
    return {"out": out, "ranking": [(n, round(float(s), 2)) for n, s in ranking], "stable": stable, "close": close}`],
  ["c", "Dependencies by name through layers", "Write the class `Layer(parent=None, provide=None, guards=())` with `sub(provide=None, guards=())`, which makes an inner layer, and `handler(f)`, which returns a function without arguments. `provide` is a dict from name to function. Every parameter of `f` is filled by name: the **innermost** layer (seen from that of the handler) that knows the name provides the function, whose own parameters are filled in the same way, again beginning with the innermost layer. A parameter with a default value keeps it if nobody provides the name. If a provider asks for **its own** name, it gets the one from the next layer **further out** than its own. Each provider runs at most once per call of the handler. Guards of all layers run first, from outside in, in their order; an exception stops everything. Everything must be checked at once in `handler(f)`: `LookupError(\"nobody provides x\")` or `LookupError(\"circle at x\")` (`x` = the name which would be resolved for the second time). Later changes to the dict given have no effect.", `class Layer:
    def __init__(self, parent=None, provide=None, guards=()): self.parent, self.provide, self.guards = parent, provide or {}, guards
    def sub(self, provide=None, guards=()): return Layer(self, provide, guards)
    def handler(self, f): return f`, `log = []
def primary(): log.append("primary"); return "primary"
def repo(db): log.append("repo"); return f"repo({db})"
app = Layer(provide={"db": primary, "repo": repo}, guards=[lambda: log.append("g1"), lambda: log.append("g2")])
r = app.sub({"db": lambda: "replica"}, [lambda: log.append("g3")])
def h(repo, db, page=1): return repo, db, page
a, b = app.handler(h), r.handler(h); assert log == []
assert a() == ("repo(primary)", "primary", 1) and log == ["g1", "g2", "primary", "repo"], log
log.clear(); assert b() == ("repo(replica)", "replica", 1) and log == ["g1", "g2", "g3", "repo"]; a(); assert log.count("primary") == 1
assert app.sub({"page": lambda: 7}).handler(h)()[2] == 7
log.clear(); w = app.sub({"db": lambda db: f"timed({db})"}).sub({"db": lambda db: f"logged({db})"}); assert w.handler(lambda db: db)() == "logged(timed(primary))" and w.handler(h)()[0] == "repo(logged(timed(primary)))"
def fails(f, *a):
    try: f(*a)
    except LookupError as e: return e.args[0]
assert fails(app.handler, lambda nix: 1) == "nobody provides nix" and fails(app.sub({"x": lambda nix: 1}).handler, lambda x: 1) == "nobody provides nix"
assert fails(Layer(provide={"a": lambda b: 1, "b": lambda a: 1}).handler, lambda a: 1) == "circle at a" and fails(Layer(provide={"a": lambda a: 1}).handler, lambda a: 1) == "nobody provides a"
def stop(): raise PermissionError
s = app.sub({}, [stop]).handler(h); log.clear()
try: s(); raise AssertionError
except PermissionError: assert log == ["g1", "g2"]
d = {"x": lambda: 1}; l = Layer(provide=d); f = l.handler(lambda x: x); d["x"] = lambda: 2; assert f() == 1 and l.handler(lambda x: x)() == 1`, `import inspect

class Layer:
    def __init__(self, parent=None, provide=None, guards=()):
        self.parent, self.provide, self.guards = parent, dict(provide or {}), list(guards)

    def sub(self, provide=None, guards=()):
        return Layer(self, provide, guards)

    def _chain(self):
        return (self.parent._chain() if self.parent else []) + [self]

    def handler(self, f):
        chain = self._chain()

        def find(name, below):
            return next((i for i in range(below - 1, -1, -1) if name in chain[i].provide), None)

        def needs(g, own=None, depth=None):
            for name, p in inspect.signature(g).parameters.items():
                where = find(name, depth if name == own else len(chain))
                if where is not None:
                    yield name, where
                elif p.default is p.empty:
                    raise LookupError(f"nobody provides {name}")

        def check(g, path, own=None, depth=None):
            for name, where in needs(g, own, depth):
                if (name, where) in path:
                    raise LookupError(f"circle at {name}")
                check(chain[where].provide[name], [*path, (name, where)], name, where)

        def call(g, cache, own=None, depth=None):
            values = {}
            for name, where in needs(g, own, depth):
                if (name, where) not in cache:
                    cache[name, where] = call(chain[where].provide[name], cache, name, where)
                values[name] = cache[name, where]
            return g(**values)

        def run():
            for layer in chain:
                for guard in layer.guards:
                    guard()
            return call(f, {})

        check(f, [])
        return run`],
  ["c", "A switch for a move, path by path", "Write the class `Switch(old, new)`. `old` and `new` are functions `path -> answer`. `move(prefix, percent=100, compare=False)` sets a rule for `prefix` and everything below it (`/shows` fits `/shows` and `/shows/7`, not `/showstoppers`; `/` fits everything); the **longest** fitting prefix counts, a rule for the same prefix is replaced. `call(path, user)` answers: without a rule from `old`. With a rule `sum(user.encode()) % 100 < percent` decides whether this user gets `new`; so everybody always sees the same side. If `new` raises an exception, the answer comes from `old`, and the prefix is counted in `switch.errors` (dict prefix → number); after 3 errors of a prefix its rule is switched off (`old` answers) until `move` is called again for it, which also sets its counter to 0. With `compare=True` the users who get `old` cause a call of `new` as well: if it differs, `(path, old_answer, new_answer)` goes into `switch.differences`; for an exception the new answer is the text of `repr(e)`; this neither counts as an error nor changes the answer. Exceptions of `old` always go out, and then nothing is compared.", `class Switch:
    def __init__(self, old, new): self.old, self.new, self.errors, self.differences = old, new, {}, []
    def move(self, prefix, percent=100, compare=False): pass
    def call(self, path, user): return self.old(path)`, `calls = []
def old(p): calls.append("o"); return "old" + p
def new(p):
    calls.append("n")
    if "bad" in p: raise ValueError(p)
    return "new" + p if "same" not in p else "old" + p
s = Switch(old, new); assert s.call("/shows", "Ada") == "old/shows"
s.move("/shows"); assert s.call("/shows", "u") == "new/shows" and s.call("/shows/7", "u") == "new/shows/7" and s.call("/showstoppers", "u") == "old/showstoppers"
s.move("/shows/admin", 0); assert s.call("/shows/admin/x", "u") == "old/shows/admin/x" and s.call("/shows/adminx", "u")[:3] == "new"
u = {n: sum(n.encode()) % 100 for n in ("Ada", "Ben", "Cleo", "Zoe")}; s.move("/p", 50)
assert all((s.call("/p", n) == "new/p") == (v < 50) for n, v in u.items()) and len({v < 50 for v in u.values()}) == 2
for i in range(3): assert s.call("/shows/bad", "u") == "old/shows/bad"
assert s.errors == {"/shows": 3} and s.call("/shows", "u") == "old/shows" and s.call("/p", "Ada")[4:] == "p"
calls.clear(); s.call("/shows/7", "u"); assert calls == ["o"]
s.move("/shows"); assert s.call("/shows", "u") == "new/shows" and s.errors.get("/shows", 0) == 0
c = Switch(old, new); c.move("/", 0, compare=True); assert c.call("/x", "u") == "old/x" and c.call("/same", "u") == "old/same" and c.call("/bad", "u") == "old/bad"
assert c.differences == [("/x", "old/x", "new/x"), ("/bad", "old/bad", "ValueError('/bad')")] and not c.errors.get("/")
def broken(p): raise KeyError(p)
b = Switch(broken, new); b.move("/", 0, True); calls.clear()
try: b.call("/x", "u"); raise AssertionError
except KeyError: assert b.differences == [] and calls == []
b.move("/", 100)
try: b.call("/bad", "u"); raise AssertionError
except KeyError: assert b.errors == {"/": 1}`, `class Switch:
    def __init__(self, old, new):
        self.old, self.new = old, new
        self.rules, self.errors, self.differences = {}, {}, []

    def move(self, prefix, percent=100, compare=False):
        self.rules[prefix] = (percent, compare)
        self.errors.pop(prefix, None)

    def _rule(self, path):
        fitting = [p for p in self.rules if p == "/" or path == p or path.startswith(p + "/")]
        return max(fitting, key=len, default=None)

    def call(self, path, user):
        prefix = self._rule(path)
        if prefix is None or self.errors.get(prefix, 0) >= 3:
            return self.old(path)
        percent, compare = self.rules[prefix]
        if sum(user.encode()) % 100 < percent:
            try:
                return self.new(path)
            except Exception:
                self.errors[prefix] = self.errors.get(prefix, 0) + 1
                return self.old(path)
        answer = self.old(path)
        if compare:
            try:
                other = self.new(path)
            except Exception as e:
                other = repr(e)
            if other != answer:
                self.differences.append((path, answer, other))
        return answer`],
],
/* == end litestar-robyn-others == */
/* == sync-async-threadpool == */
'sync-async-threadpool': [
  ["m", "Where does FastAPI run a route written with `def`?", ["On the event loop","In a thread of a pool","In a new process","In the thread of the client"], 1, "The loop awaits the result and serves others in the meantime."],
  ["m", "Where does a route written with `async def` run?", ["In a thread of the pool","In a thread of its own for each request","Directly on the event loop","In a worker of its own"], 2, "That is why it must never block."],
  ["m", "An `async def` route calls `time.sleep(5)`. What else happens in this process?", ["Nothing, all other requests wait for five seconds","Only `def` routes go on","The route is moved into a thread","FastAPI raises an error"], 0, "There is only one loop for all of them."],
  ["m", "What does `async def` promise?", ["That the function is faster","That it runs in parallel","That it has a timeout","That it waits only with `await` and never holds up the loop"], 3, "Nobody checks this promise."],
  ["m", "When does the event loop change to another task?", ["Every five milliseconds","At an `await` that really has to wait","After every line","With every function call"], 1, "It is cooperative; nobody is interrupted."],
  ["m", "`async def f(): return sum(range(10**7))`, called with `await f()`. Does it block the loop?", ["No, there is an `await`","Only with several workers","Yes, for nothing behind the `await` really waits","Only in debug mode"], 2, "An `await` alone does not hand back control."],
  ["m", "How many threads does the pool have for `def` routes by default?", ["40 per process","One per processor","As many as there are requests","15"], 0, "All `def` routes and dependencies share them."],
  ["m", "40 threads, each request takes 2 seconds in its thread. What is the highest throughput?", ["80 per second","40 per second","2 per second","20 per second"], 3, "Places divided by duration."],
  ["m", "You raise the pool from 40 to 80 threads, but the connection pool has 15 places. What do you gain for routes that need a connection all the time?", ["Twice the throughput","Practically nothing, for the smallest limit decides","Shorter queries","Fewer connections"], 1, "65 threads would then be waiting for a connection."],
  ["m", "Which of these is a hidden blocker on the loop?", ["`await client.get(url)` with HTTPX","`await asyncio.sleep(1)`","`show.play.title` with lazy loading and a sync driver","`return {\"ok\": True}`"], 2, "It looks like an attribute and is a query."],
  ["m", "An async route must call an old SDK that waits without `await`. What do you do?", ["`await run_in_threadpool(sdk.send, data)`","`await sdk.send(data)`","`asyncio.run(sdk.send(data))`","`sdk.send(data)`, for it is short in the test"], 0, "That moves the call into a thread, and the loop stays free."],
  ["m", "A route renders a PDF for two seconds of pure Python calculation. What suits best?", ["`async def`","`def`","`run_in_threadpool`","A process pool or a worker"], 3, "In a thread it would share the GIL with the loop."],
  ["m", "What does `asyncio.TaskGroup` gain for three calls of 120, 80 and 200 ms?", ["400 ms become 80 ms","400 ms become about 200 ms","Nothing","400 ms become 133 ms"], 1, "It lasts as long as the slowest."],
  ["m", "Why can three tasks not use one `AsyncSession` at the same time?", ["Because sessions need a thread","Because of the GIL","Because it is one connection with one conversation","Because `TaskGroup` forbids it"], 2, "Each task needs a session of its own, and with it a connection."],
  ["m", "A timeout lies around a function in a thread. The time is up. What does the thread do?", ["It goes on until its call returns","It is stopped at once","It is stopped at its next line","It raises `CancelledError`"], 0, "So put the limit into the call itself."],
  ["m", "What timeout does `requests.get(url)` have by default?", ["5 seconds","30 seconds","60 seconds","None, it may wait for ever"], 3, "Always state it: `timeout=(3, 5)`."],
  ["m", "What is a bulkhead in a web application?", ["A larger thread pool","A limit of its own for each slow neighbour","A second database","A firewall"], 1, "If payments hang, only their share of the places is gone."],
  ["m", "What happens if a `ContextVar` is set in a pool thread?", ["All requests see the new value","An error is raised","Outside nothing changes, for the thread has a copy","It holds until the server stops"], 2, "Reading what was set before works."],
  ["m", "The delay of the loop rises to 500 ms again and again. What does that tell you?", ["Something holds up the loop, such as a blocking call or a calculation","The network is slow","The database has too few connections","There are too many threads waiting"], 0, "Pure waiting with `await` does not raise it."],
  ["m", "5 containers with 4 workers each and a pool of 15 connections: how many connections at most?", ["15","60","75","300"], 3, "Each process has a pool of its own."],
  ["o", `import asyncio
async def a(): print("a1", end=" "); await asyncio.sleep(0); print("a2", end=" ")
async def b(): print("b1", end=" "); print("b2", end=" ")
async def main(): await asyncio.gather(a(), b())
asyncio.run(main())`, ["a1 a2 b1 b2","a1 b1 b2 a2","a1 b1 a2 b2","b1 b2 a1 a2"], 1, "At `sleep(0)` the task hands over once. Without a real `await` `b` runs through."],
  ["o", `import asyncio
log = []
async def inner(): log.append("inner")
async def a(): await inner(); log.append("a")
async def b(): log.append("b")
async def main(): await asyncio.gather(a(), b())
asyncio.run(main())
print(*log)`, ["inner a b","inner b a","b inner a","a inner b"], 0, "`await` of a coroutine that does not wait goes straight through, without giving others a turn."],
  ["o", `def throughput(threads, connections, ms): return min(threads, connections) * 1000 // ms
print(throughput(40, 15, 100), throughput(80, 15, 100), throughput(40, 60, 100), throughput(40, 40, 5000))`, ["400 800 400 8","150 300 400 8","150 150 400 8","150 150 600 40"], 2, "The smallest number in the chain decides."],
  ["o", `import asyncio
async def job(n, ms): await asyncio.sleep(ms / 1000); return n
async def main():
    a = await asyncio.gather(job("x", 30), job("y", 1))
    b = [await f for f in asyncio.as_completed([job("x", 30), job("y", 1)])]
    return a, b
print(asyncio.run(main()))`, ["(['y', 'x'], ['y', 'x'])","(['x', 'y'], ['x', 'y'])","(['y', 'x'], ['x', 'y'])","(['x', 'y'], ['y', 'x'])"], 3, "`gather` keeps the order of the arguments, `as_completed` that of finishing."],
  ["o", `import asyncio
async def slow():
    try: await asyncio.sleep(10)
    except asyncio.CancelledError: print("cancelled", end=" "); raise
async def main():
    try:
        async with asyncio.timeout(0.01): await slow()
    except TimeoutError: print("timeout", end=" ")
    print("goes on")
asyncio.run(main())`, ["timeout cancelled goes on","cancelled timeout goes on","cancelled goes on","timeout goes on"], 1, "The task is cancelled at its `await`, and outside a `TimeoutError` becomes of it."],
  ["o", `import asyncio
active = most = 0
async def call(limit):
    global active, most
    async with limit:
        active += 1; most = max(most, active)
        await asyncio.sleep(0.001); active -= 1
async def main():
    limit = asyncio.Semaphore(3)
    await asyncio.gather(*[call(limit) for _ in range(10)])
asyncio.run(main())
print(most, active)`, ["3 0","10 0","1 0","3 3"], 0, "The semaphore lets only three in at the same time."],
  ["o", `import asyncio
async def work(n):
    try: await asyncio.sleep(0.001 if n == "bad" else 5)
    except asyncio.CancelledError: log.append(n + " cancelled"); raise
    raise ValueError(n)
log = []
async def main():
    try:
        async with asyncio.TaskGroup() as tg: tg.create_task(work("bad")); tg.create_task(work("long"))
    except* ValueError as e: log.append(str(len(e.exceptions)))
asyncio.run(main())
print(log)`, ["['1']","['bad cancelled', '1']","['long cancelled', '1']","['1', 'long cancelled']"], 2, "If one task fails, the group cancels the others, waits for them, and only then raises a group of exceptions."],
  ["o", `import asyncio, threading
from starlette.concurrency import run_in_threadpool
main_thread = threading.main_thread()
def where(): return threading.current_thread() is main_thread
async def main(): return where(), await run_in_threadpool(where), await asyncio.to_thread(where)
print(asyncio.run(main()))`, ["(True, True, False)","(False, False, False)","(True, False, False)","(True, False, True)"], 2, "Directly on the loop, or in a thread by both ways.", {"lib":"FastAPI 0.168"}],
  ["o", `import asyncio, contextvars
from starlette.concurrency import run_in_threadpool
v = contextvars.ContextVar("v", default=0)
def f(): old = v.get(); v.set(9); return old
async def main():
    v.set(1); a = await run_in_threadpool(f); b = v.get(); c = await run_in_threadpool(f); return a, b, c
print(asyncio.run(main()))`, ["(0, 1, 0)","(1, 9, 9)","(1, 1, 9)","(1, 1, 1)"], 3, "Each call gets a fresh copy of the context.", {"lib":"FastAPI 0.168"}],
  ["o", `import anyio, time
from anyio import to_thread
async def main():
    lim = anyio.CapacityLimiter(2)
    async with anyio.create_task_group() as tg:
        for _ in range(5): tg.start_soon(lambda: to_thread.run_sync(time.sleep, 0.1, limiter=lim))
        await anyio.sleep(0.05); s = lim.statistics()
        print(s.borrowed_tokens, s.tasks_waiting, end=" ")
    print(lim.statistics().borrowed_tokens)
anyio.run(main)`, ["5 0 0","2 3 0","2 5 2","2 3 2"], 1, "Two work, three wait, and at the end all places are free again.", {"lib":"AnyIO 4.16"}],
  ["o", `import anyio, time
from anyio import to_thread
async def limited(work):
    t = time.perf_counter()
    with anyio.move_on_after(0.05): await work()
    return time.perf_counter() - t > 0.25
async def main():
    print(await limited(lambda: anyio.sleep(0.3)), await limited(lambda: to_thread.run_sync(time.sleep, 0.3)))
anyio.run(main)`, ["False True","False False","True True","True False"], 0, "The async sleep is cancelled, the thread is waited for to the end.", {"lib":"AnyIO 4.16"}],
  ["o", `import warnings; warnings.simplefilter("ignore")
import threading
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
app, log = FastAPI(), []
def here(): return "loop" if threading.current_thread().name != "AnyIO worker thread" else "thread"
def d1(): log.append(here())
async def d2(): log.append(here())
@app.get("/", dependencies=[Depends(d1), Depends(d2)])
async def f(): log.append(here())
TestClient(app).get("/")
print(log)`, ["['loop', 'loop', 'loop']","['thread', 'thread', 'loop']","['thread', 'loop', 'loop']","['thread', 'loop', 'thread']"], 2, "Each function is judged on its own: a `def` dependency needs a thread even in an async route.", {"lib":"FastAPI 0.168"}],
  ["t", "Explain the difference between def and async def in FastAPI.", "async def is called directly on the event loop, the one thread that serves all connections of a process. def is sent to a thread pool of 40 places, and the loop awaits the result. So async def is right if everything that waits is awaited; one blocking call in it stops all requests of the process. def tolerates blocking calls but takes one of the 40 places for its whole duration. The way through the thread costs microseconds. If in doubt I write def. The rule holds for each dependency separately."],
  ["t", "An application stops for seconds again and again, even /health. How do you find the cause?", "If a trivial async route waits too, something shared is occupied, most probably the loop. I measure its delay with a small task that sleeps 100 ms and looks when it wakes up. If it rises at the same time, something blocks: py-spy dump shows the line of the main thread at that moment, and asyncio's debug mode reports long steps. Typical causes are a sync client in an async route, lazy loading, a password hash or a huge JSON. If the delay is normal, I look at waiting threads and at the connection pool instead."],
  ["t", "How do you decide between def, async def, a thread and a process?", "I ask what the function waits for. The network with an async library along the whole path: async def. It waits with a sync library, such as SQLAlchemy sync or boto3: def. Both in one function: async def and the blocking part with run_in_threadpool. It calculates for longer than a few milliseconds: a process pool, or a worker with a queue, since a thread shares the GIL with the loop. It does almost nothing: async def, which saves the thread. And if the result may come later, it does not belong in the request at all."],
  ["t", "Is async faster?", "Not for a single request: the query takes as long as before, and the loop adds a little. Async makes waiting cheap. A thread that waits occupies memory and one of 40 places, a waiting task only a few kilobytes, so one process can look after thousands of open connections. That pays with websockets, streaming and calls to several services, which can also be started together. With a normal application and a database the limit is the connection pool, and then async gains little. If somebody blocks the loop, async is even much worse than threads."],
  ["t", "Why does a timeout around a thread not help, and what do you do instead?", "Python cannot interrupt a thread from outside. The waiter can be cancelled, but the thread goes on until its call returns, and its place in the pool stays taken; with enough of them the pool is empty. The limit must therefore stand where the waiting happens: timeout for connect and read in the HTTP client, statement_timeout in the database, a limit in the SDK. In addition I limit how many such calls may run at once. Long work I move into a job, so that nobody has to wait for it within a request."],
  ["t", "What is a bulkhead, and how do you build it in FastAPI?", "A wall between parts of the application, so that a slow neighbour does not use up everything. If payments, search and pages share 40 threads and the payment service hangs, after a few seconds nothing works. I therefore give payments a CapacityLimiter with ten places, in async code a Semaphore, or max_concurrency at the dependency. Whoever does not get a place within half a second receives a 503 with Retry-After. Together with timeouts in the call and a circuit breaker the rest of the application goes on living. The number must be reckoned per worker."],
  ["t", "Which problems arise if data are shared between threads of the pool?", "def routes really overlap. A counter in a global dict loses steps, since reading and writing are two things; a cache filled by several is filled several times; a session or an SDK client that is not thread-safe mixes up answers. I share as little as possible: a session per request, counters in the database or with a lock, only clients whose documentation promises thread safety. threading.local is dangerous, as threads are reused. A ContextVar is copied into the thread, so the request number can be read there, but changes do not come back."],
  ["t", "How do you size threads, connections and workers?", "From the back. The database allows, say, 100 connections, I keep some for maintenance and other programs. Divided by all processes, that is containers times workers, it gives the pool per process. The number of threads need not be much larger than that for routes which always need a connection; more would only wait. Throughput is places divided by duration, so I first shorten the time a connection is held. Workers I begin with one per core. Then a load test shows p95 and p99, the waiting times at both pools and the delay of the loop, and I change one number at a time."],
  ["t", "You start three queries with a TaskGroup to become faster. What do you have to consider?", "A session is one connection with one conversation, so the three tasks need three sessions. Then one request takes three connections, and under load the pool is empty three times sooner; if a request already holds one and waits for two more, all can wait for each other. The three also see different snapshots, because they are three transactions. Often one query with a join, or two in a row of two milliseconds each, is better. For calls to several HTTP services, on the other hand, the group is ideal: the sum becomes a maximum, and if one fails the others are cancelled."],
  ["t", "How would you test that nobody blocks the event loop?", "A test starts a few requests to the suspicious route and at the same time a short async route over an ASGI transport, and expects the short one to be answered long before the others. Alternatively a small task measures how late it wakes up from a sleep of five milliseconds. The limits must be wide, otherwise the test becomes unreliable on slow machines. In addition debug mode with slow_callback_duration in the test run reports long steps, linters find known sync calls in async functions, and in operation the delay of the loop is a metric with an alarm."],
  ["c", "Simulate the event loop", "Write `run(tasks)`. `tasks` is a list of `(name, start, steps)`, `steps` a list of `(\"cpu\", ms)` or `(\"wait\", ms)`. There is one loop. A task is ready from `start` on, or when its waiting is over. If the loop is free, it takes the ready task that has been ready **longest** (for a tie the one that comes first in the list) and lets it run through all `cpu` steps up to the next `wait` or to the end. `(\"wait\", 0)` hands over control: the task is ready again at once, behind all that are ready at this moment or earlier. Return `(finished, longest)`: a dict from name to the time at which the task was done, and the longest stretch the loop was occupied without a break by **one** task. A task without steps is done when the loop gets to it.", `def run(tasks):
    now, finished = 0, {}
    for name, start, steps in tasks:
        now = max(now, start) + sum(ms for _, ms in steps)
        finished[name] = now
    return finished, now`, `assert run([]) == ({}, 0)
assert run([("a", 0, [("cpu", 5)]), ("b", 0, [("cpu", 3)])]) == ({"a": 5, "b": 8}, 5)
assert run([("a", 0, [("wait", 100), ("cpu", 1)]), ("b", 0, [("wait", 100), ("cpu", 1)])]) == ({"a": 101, "b": 102}, 1)
assert run([("a", 0, [("cpu", 200)]), ("health", 5, [("cpu", 1)])]) == ({"a": 200, "health": 201}, 200)
assert run([("a", 0, [("cpu", 2), ("wait", 0), ("cpu", 2)]), ("b", 0, [("cpu", 1)])]) == ({"a": 5, "b": 3}, 2)
assert run([("a", 0, [("cpu", 2), ("cpu", 3), ("wait", 10), ("cpu", 1)]), ("b", 0, [("cpu", 1)])]) == ({"a": 16, "b": 6}, 5)
assert run([("late", 50, []), ("x", 0, [("cpu", 60)])]) == ({"x": 60, "late": 60}, 60)
assert run([("a", 0, [("wait", 0), ("cpu", 1)]), ("b", 0, [("wait", 0), ("cpu", 1)])]) == ({"a": 1, "b": 2}, 1)
assert run([("x", 0, [("cpu", 10)]), ("b", 4, [("cpu", 1)]), ("a", 3, [("cpu", 1)])]) == ({"x": 10, "a": 11, "b": 12}, 10)
assert run([("w", 0, [("cpu", 1), ("wait", 5)]), ("x", 0, [("cpu", 20)])]) == ({"w": 21, "x": 21}, 20)
assert run([("a", 0, [("cpu", 5), ("wait", 0), ("cpu", 1)]), ("b", 5, [("cpu", 1)])]) == ({"b": 6, "a": 7}, 5)`, `import heapq

def run(tasks):
    ready, finished = [], {}
    now = longest = 0
    for number, (name, start, steps) in enumerate(tasks):
        heapq.heappush(ready, (start, 0, number, name, tuple(steps)))
    turn = 0
    while ready:
        since, _, number, name, steps = heapq.heappop(ready)
        now = max(now, since)
        begin, i = now, 0
        while i < len(steps) and steps[i][0] == "cpu":
            now += steps[i][1]
            i += 1
        longest = max(longest, now - begin)
        if i == len(steps):
            finished[name] = now
        else:
            turn += 1
            behind = turn if steps[i][1] == 0 else 0
            heapq.heappush(ready, (now + steps[i][1], behind, number, name, steps[i + 1:]))
    return finished, longest`],
  ["c", "A limiter with a queue", "Write the class `Limiter(places, max_waiting)` for asyncio, used with `async with limiter:`. At most `places` are inside at the same time; the others wait **in the order in which they came**. If somebody comes while no place is free and already `max_waiting` are waiting, `Full` is raised at once. Whoever leaves hands the place directly to the first one waiting, so a newcomer never overtakes. If somebody waiting is cancelled (also by a timeout), he leaves the queue; if he had just been given the place, he passes it on. The place is freed even after an exception inside. `limiter.stats()` returns `(inside, waiting)`, where those cancelled are not counted.", `import asyncio
class Full(Exception): pass

class Limiter:
    def __init__(self, places, max_waiting): self.s = asyncio.Semaphore(places)
    async def __aenter__(self): await self.s.acquire()
    async def __aexit__(self, *a): self.s.release()
    def stats(self): return 0, 0`, `import asyncio
async def tick(n=5):
    for _ in range(n): await asyncio.sleep(0)
async def main():
    lim, log, go = Limiter(2, 2), [], {n: asyncio.Event() for n in "abcdefg"}
    async def job(n):
        try:
            async with lim: log.append(n); await go[n].wait()
        except Full: log.append(n + "!")
    t = {n: asyncio.create_task(job(n)) for n in "abcd"}; await tick()
    assert log == ["a", "b"] and lim.stats() == (2, 2), (log, lim.stats())
    t["e"] = asyncio.create_task(job("e")); await tick(); assert log[-1] == "e!" and lim.stats() == (2, 2)
    t["c"].cancel(); await tick(); assert lim.stats() == (2, 1)
    go["b"].set(); await tick(); assert log[-1] == "d" and lim.stats() == (2, 0)
    t["f"] = asyncio.create_task(job("f")); await tick(); assert lim.stats() == (2, 1)
    go["a"].set(); t["f"].cancel(); await tick(); assert lim.stats() == (1, 0) and log[-1] == "d", (log, lim.stats())
    go["d"].set(); await tick(); assert lim.stats() == (0, 0)
    try:
        async with lim: raise KeyError
    except KeyError: pass
    assert lim.stats() == (0, 0)
    one = Limiter(1, 5); order = []
    async def quick(n):
        async with one: order.append(n); await asyncio.sleep(0)
    await one.__aenter__(); w = [asyncio.create_task(quick(1)), asyncio.create_task(quick(2))]; await tick()
    await one.__aexit__(None, None, None); w.append(asyncio.create_task(quick(3))); await asyncio.gather(*w); assert order == [1, 2, 3] and one.stats() == (0, 0)
    await one.__aenter__(); x, y = asyncio.create_task(quick("x")), asyncio.create_task(quick("y")); await tick()
    await one.__aexit__(None, None, None); x.cancel(); await tick(); assert order[-1] == "y" and one.stats() == (0, 0), (order, one.stats())
    zero = Limiter(1, 0); await zero.__aenter__()
    try: await zero.__aenter__(); raise AssertionError
    except Full: assert zero.stats() == (1, 0)
asyncio.run(asyncio.wait_for(main(), 5))`, `import asyncio
from collections import deque

class Full(Exception): pass

class Limiter:
    def __init__(self, places, max_waiting):
        self.places, self.max_waiting = places, max_waiting
        self.inside, self.queue = 0, deque()

    async def __aenter__(self):
        if self.inside < self.places and not self.queue:
            self.inside += 1
            return self
        if len(self.queue) >= self.max_waiting:
            raise Full
        turn = asyncio.get_running_loop().create_future()
        self.queue.append(turn)
        try:
            await turn
        except asyncio.CancelledError:
            if turn in self.queue:
                self.queue.remove(turn)
            elif turn.done() and not turn.cancelled():
                self._leave()
            raise
        return self

    async def __aexit__(self, *error):
        self._leave()

    def _leave(self):
        while self.queue:
            turn = self.queue.popleft()
            if not turn.done():
                turn.set_result(None)
                return
        self.inside -= 1

    def stats(self):
        return self.inside, sum(not turn.done() for turn in self.queue)`],
  ["c", "Which places are enough?", "Write `plan(limits, services)`, which reckons the sizes of an application. `limits` = `{\"db_connections\": n, \"reserve\": n, \"containers\": n, \"workers\": n}`, `services` = a dict from name to `(per_second, ms, kind)`, for the **whole** application; `kind` is `\"db\"` (a thread and a connection), `\"sync\"` (only a thread) or `\"async\"` (neither). By Little's law `per_second * ms / 1000` places are occupied on average; plan twice as many, divide by the number of processes and round **up** to whole places for each service (at least 1). Return a dict: `\"pool\"` = connections per process at most possible (`(db_connections - reserve) // processes`), `\"needed\"` = dict from name to places per process for `db` and `sync`, `\"threads\"` = their sum, but at least 40, `\"problems\"` = a list in this order: `\"database\"` if the needed places of all `db` services exceed the `pool`; `\"threads\"` if the sum is more than 100; then for each service in its order `\"<name>: longer than 1 s\"` for `ms > 1000` if it is not `async`. Reckon with whole numbers, without rounding errors.", `def plan(limits, services):
    processes = limits["containers"] * limits["workers"]
    return {"pool": limits["db_connections"] // processes, "needed": {}, "threads": 40, "problems": []}`, `L = {"db_connections": 100, "reserve": 10, "containers": 3, "workers": 2}
r = plan(L, {"shows": (300, 20, "db"), "pay": (6, 500, "sync"), "ws": (1000, 5000, "async")})
assert r == {"pool": 15, "needed": {"shows": 2, "pay": 1}, "threads": 40, "problems": []}, r
r = plan(L, {"shows": (900, 100, "db"), "report": (3, 4000, "db"), "pdf": (9, 1500, "sync")})
assert r == {"pool": 15, "needed": {"shows": 30, "report": 4, "pdf": 5}, "threads": 40, "problems": ["database", "report: longer than 1 s", "pdf: longer than 1 s"]}, r
r = plan({**L, "containers": 1, "workers": 1}, {"a": (100, 700, "sync"), "b": (1, 1, "db")})
assert r == {"pool": 90, "needed": {"a": 140, "b": 1}, "threads": 141, "problems": ["threads"]}, r
assert plan(L, {}) == {"pool": 15, "needed": {}, "threads": 40, "problems": []}
assert plan(L, {"x": (300, 150, "db")})["needed"] == {"x": 15} and plan(L, {"x": (300, 150, "db")})["problems"] == [] and plan(L, {"x": (300, 151, "db")})["problems"] == ["database"]
assert plan({**L, "containers": 1, "workers": 1}, {"x": (55, 1000, "sync")})["threads"] == 110 and plan({**L, "containers": 1, "workers": 1}, {"x": (50, 1000, "sync")})["problems"] == []`, `def plan(limits, services):
    processes = limits["containers"] * limits["workers"]
    pool = (limits["db_connections"] - limits["reserve"]) // processes
    needed = {}
    for name, (per_second, ms, kind) in services.items():
        if kind != "async":
            needed[name] = max(1, -(-2 * per_second * ms // (1000 * processes)))
    total = sum(needed.values())
    problems = []
    if sum(places for name, places in needed.items() if services[name][2] == "db") > pool:
        problems.append("database")
    if total > 100:
        problems.append("threads")
    problems += [f"{name}: longer than 1 s" for name, (_, ms, kind) in services.items() if ms > 1000 and kind != "async"]
    return {"pool": pool, "needed": needed, "threads": max(40, total), "problems": problems}`],
],
/* == end sync-async-threadpool == */
};
