import { lesson } from '../mk.js';

export default {
/* == fastapi-internals == */
'fastapi-internals': lesson({
  min: 36,
  learn: ["Name the three layers of FastAPI and say which one does what","Explain what happens once at import and what happens for each request","Predict from a signature where each value comes from","Follow a request from the server to the response","Explain why a wrong response gives 500 and a wrong request 422","Read and shape the OpenAPI schema instead of fighting it"],
  met: ["Input", "Operation", "Result"],
  boxes: [["star","Starlette","layers","ASGI, routes, middleware"],["pyd","Pydantic","shield","checks and converts"],["sig","Signature","code","read once at import"],["open","OpenAPI","file","described from the same data"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Six lines, a lot of work", h: "Where does all this come from?", 
      p: ["`def book(show: int, seat: Seat, count: int = 1): …` and one decorator above it. With that FastAPI reads `show` from the path, `seat` from the JSON body and `count` from the query, converts texts to numbers, answers wrong input with an exact 422, writes the documentation and sends JSON back. You have written none of it. In the FastAPI course you have used that; here we open the machine.",
          "This is not a pastime. Whoever knows only the surface is helpless as soon as something surprises: a value is suddenly looked for in the query instead of the body, a response takes 200 milliseconds longer than the function, the documentation shows a wrong name. All three questions have the same answer: FastAPI **reads your signature once** and builds a plan from it. Know the plan, and you can predict what will happen."],
      c: ["key","FastAPI reads the signature once and makes a plan. Each request only carries out this plan."], on: ["sig"], o: {"mem":{"l":"Six lines, a lot of work","c":["def book(show: int, seat: Seat, count: int = 1)","path, body, query","plan, checks, documentation"],"hl":[2]}},
      f: [["sig","mem","good","path, body, query"]], note: "@app.post(\"/shows/{show}/book\")", m: ["def book(show: int, seat: Seat, count: int = 1)","path, body, query","plan, checks, documentation"], hub: [["fast","first-app"]] },
    { tag: "THEORY", n: "Three layers", h: "Who does what?", 
      p: ["At the bottom lies **Starlette**. It speaks ASGI, the language between server and application: it knows routes, middleware, requests, responses, websockets, background tasks. `FastAPI` is a subclass of `Starlette`, `APIRoute` a subclass of its `Route`. Whatever works in Starlette works in FastAPI too. Beside it stands **Pydantic**, which knows nothing of the web. It takes data and a type, and gives back checked objects or a list of errors.",
          "FastAPI itself is the thin layer between them. It reads signatures, asks Pydantic for a checker for each parameter, collects the values from the request, resolves dependencies, calls your function, and describes all that as OpenAPI. So look for help in the right place: middleware and streaming are explained by Starlette, validators and `Field` by Pydantic, `Depends` and parameters by FastAPI. And the server, for instance Uvicorn, is a fourth part, which knows only ASGI."],
      c: ["key","Starlette carries the web, Pydantic the data, and FastAPI connects both through your signature."], on: ["star"], o: {"mem":{"l":"Three layers","c":["issubclass(FastAPI, Starlette)","True","every Starlette middleware fits"],"hl":[2]}},
      f: [["star","mem","good","True"]], note: "server (Uvicorn) → Starlette → FastAPI → your function", m: ["issubclass(FastAPI, Starlette)","True","every Starlette middleware fits"] },
    { tag: "CONCEPT", n: "At import", h: "What happens before the first request?", 
      p: ["When Python reaches the line `@app.post(\"/shows/{show}/book\")`, an `APIRoute` is created. It turns the path into a regular expression with a group for `show`. It reads the function with `inspect.signature` and resolves the annotations. From this it makes a `Dependant`, a small plan with lists: `path_params`, `query_params`, `header_params`, `cookie_params`, `body_params`, `dependencies`. For each entry Pydantic builds a checker in Rust.",
          "That is why many mistakes appear **at the start** and not only with the first customer: a type Pydantic cannot check raises a `FastAPIError` at import. It is also why the start of large applications takes seconds, for thousands of models are compiled. And it is why nothing changes afterwards: if you alter a default value or a type while the app is running, the plan does not notice. Your function itself comes back from the decorator unchanged, so you can call and test it directly."],
      c: ["key","Path, plan and checkers are made at import. Many mistakes therefore show up at the start."], on: ["sig"], o: {"mem":{"l":"At import","c":["def np(x: SomeClass)","Pydantic has no checker for it","FastAPIError at import"],"hl":[2]}},
      f: [["sig","mem","good","Pydantic has no checker for it"]], note: "route.dependant.path_params, route.dependant.body_params", m: ["def np(x: SomeClass)","Pydantic has no checker for it","FastAPIError at import"] },
    { tag: "THEORY", n: "Where is it from?", h: "How does FastAPI choose the source?", 
      p: ["The rules are few, and they are asked in this order. Does the parameter carry a mark such as `Depends`, `Query`, `Header`, `Body`? Then that holds. Is it of a special type, such as `Request`, `Response`, `BackgroundTasks`? Then it gets the object itself. Does its name occur in the **path**? Then it comes from there. Is it a simple type, a number, text, date, enum? Then query. Everything else, such as a Pydantic model or a `dict`, comes from the body.",
          "Two surprises follow. `tags: list[str]` without a mark is no simple value and is expected in the **body**; for `?tags=a&tags=b` you write `Annotated[list[str], Query()]`. And with **one** model the whole body is this model, but with two of them the body becomes `{\"seat\": {…}, \"guest\": {…}}`, with the names as keys. A third parameter thus changes the form of the data for all clients. With `Body(embed=True)` you fix the form from the beginning."],
      c: ["key","Mark, special type, path, simple type → query, everything else → body."], on: ["sig"], o: {"mem":{"l":"Where is it from?","c":["tags: list[str]","not a simple type","body, not query"],"hl":[2]}},
      f: [["sig","mem","good","not a simple type"]], note: "tags: Annotated[list[str], Query()] = []", m: ["tags: list[str]","not a simple type","body, not query"] },
    { tag: "CONCEPT", n: "Annotated", h: "Why not in the default value?", 
      p: ["`Annotated[int, Query(ge=1, le=6)]` is an `int` for Python and for the type checker. The rest is a note that Python only keeps and that FastAPI reads. Formerly one wrote `count: int = Query(1, ge=1)`. Then the default value is not 1 but a `Query` object. If you call the function yourself, in a test or from another function, it receives this object instead of the number, and something strange breaks far away.",
          "With `Annotated` the real default stands where it belongs, after the equals sign. You can also give the whole thing a name and use it everywhere: `Seats = Annotated[int, Query(ge=1, le=6)]`, or `CurrentUser = Annotated[User, Depends(get_user)]`. The rule stands in one place, and the signatures stay short. A second use: notes of several libraries stand side by side, since each reads only its own. If a mark stands in both places, FastAPI refuses at import."],
      c: ["key","The type stays a type, the note stands beside it, the default is a real default."], on: ["sig"], o: {"mem":{"l":"Annotated","c":["count: int = Query(1), called directly","count is a Query object","TypeError far away"],"hl":[2]}},
      f: [["sig","mem","good","count is a Query object"]], note: "Seats = Annotated[int, Query(ge=1, le=6)]", m: ["count: int = Query(1), called directly","count is a Query object","TypeError far away"], hub: [["fast","type-hints"]] },
    { tag: "THEORY", n: "One request", h: "What does it pass through?", 
      p: ["The server calls the app with `scope`, `receive` and `send`. First comes the chain of middleware: right outside `ServerErrorMiddleware`, which turns unexpected exceptions into a 500, then your own, then `ExceptionMiddleware`, which turns an `HTTPException` into a response. Then the router tries the routes **in order**; the first match wins. So `/shows/next` must stand before `/shows/{show}`.",
          "Now the plan is carried out. The body is read and parsed as JSON, dependencies are resolved, all values are checked. Errors are **collected** and not reported one at a time: a wrong path, a wrong query and a missing field give one 422 with three entries. Only if everything fits is your function called, `async def` directly, `def` in a thread. The result is checked, turned into JSON, sent. After sending, the background tasks run. The chain of middleware is built once, with the first call; `add_middleware` after that raises a `RuntimeError`."],
      c: ["key","Middleware, route, body, dependencies, checks, your function, response. Input errors are collected."], on: ["star"], o: {"mem":{"l":"One request","c":["path “x”, count=9, body without n","one 422","three entries with loc"],"hl":[2]}},
      f: [["star","mem","good","one 422"]], note: "{\"type\": \"missing\", \"loc\": [\"body\", \"n\"], \"msg\": \"Field required\"}", m: ["path “x”, count=9, body without n","one 422","three entries with loc"], hub: [["fast","middleware"]] },
    { tag: "CONCEPT", n: "The way back", h: "What happens to your return value?", 
      p: ["If there is a `response_model` or a return annotation, the result is **checked and filtered**: only fields of the model go out. So `password_hash` stays inside, even if you return the whole object from the database. If the result does not fit the model, that is your mistake and not that of the client: a `ResponseValidationError`, thus a 500. Better a loud 500 than wrong data in the app of a customer.",
          "Without a model `jsonable_encoder` goes through the result and guesses how each value can become JSON. That is slower for large answers and promises nothing. If you return a `Response` yourself, FastAPI passes it on without checking, also when a model is stated. One exception worth knowing: an object that **already is** an instance of the model is not checked again. If it was made with `model_construct`, wrong values go out unnoticed."],
      c: ["key","The response model filters and checks. A mistake there is a 500. A `Response` of your own passes unchecked."], on: ["pyd"], o: {"mem":{"l":"The way back","c":["return {\"id\": \"x\"} for id: int","ResponseValidationError","500, not 422"],"hl":[2]}},
      f: [["pyd","mem","good","ResponseValidationError"]], note: "def show(pk: int) -> ShowOut: …", m: ["return {\"id\": \"x\"} for id: int","ResponseValidationError","500, not 422"] },
    { tag: "PROBLEM", n: "The slow response", h: "Why does it take longer than your function?", 
      p: ["The function is done after 20 milliseconds, but the answer arrives after 250. In between 5,000 rows were checked and turned into JSON. That happens after your `return`, so a time measured **inside** the function does not show it. And for an `async def` route it happens on the event loop: during this time no other request is served.",
          "What helps, in this order: send less, with pages of 50 rows. State a model, for then Pydantic writes the JSON directly in Rust, without a detour through dicts. Do not check twice: whoever builds `ShowOut` objects by hand and returns them has already paid once; rows from the database can be handed over as they are, with `from_attributes=True`. For very large answers, stream them, or return ready-made JSON from the database in a `Response`. Measure from the outside, in a middleware or with a load test."],
      c: ["warn","Checking and JSON come after your `return`. For large lists they cost more than the query."], bad: ["pyd"], o: {"mem":{"l":"The slow response","c":["5,000 rows, async def","230 ms of checking on the event loop","everybody else waits"],"hl":[2]}},
      f: [["pyd","mem","bad","230 ms of checking on the event loop"]], note: "async with a timer in a middleware, not around the query", m: ["5,000 rows, async def","230 ms of checking on the event loop","everybody else waits"], hub: [["fast","profiling-load"]] },
    { tag: "CONCEPT", n: "The schema", h: "Where does /docs come from?", 
      p: ["The plan contains all that OpenAPI wants to know: path, parameters with limits, body, responses. `app.openapi()` goes through all routes, asks Pydantic for the JSON Schema of each model, and builds one large dict. This happens with the **first** call of `/openapi.json` and is kept in `app.openapi_schema`. If routes are added later, new versions notice it and build the dict again; in older ones the route was missing until you set this value to `None`. So a schema you have changed by hand is replaced as well.",
          "`/docs` and `/redoc` are only two small HTML pages which load this file and draw it. So the schema is the actual product, and generators make clients from it. Look after it: `operation_id` gives the generated functions stable names, `responses={409: {\"model\": Problem}}` describes errors, `examples` in `Field` help readers. Models that differ for input and output appear twice, as `Show-Input` and `Show-Output`. And save the file in Git: then a review shows every change of your interface."],
      c: ["key","The schema is built from the same plan, once, and kept. `/docs` only draws it."], on: ["open"], o: {"mem":{"l":"The schema","c":["a field renamed in the model","openapi.json changes in the diff","noticed before the client breaks"],"hl":[2]}},
      f: [["open","mem","good","openapi.json changes in the diff"]], note: "schema = app.openapi()   # built once, the same dict until the routes change", m: ["a field renamed in the model","openapi.json changes in the diff","noticed before the client breaks"], hub: [["rest","openapi"]] },
    { tag: "PROBLEM", n: "It is always the order", h: "Why does the wrong function answer?", 
      p: ["`GET /shows/next` answers with 422, “Input should be a valid integer”. Nothing is wrong with the integer: `/shows/{show}` stands above it, its regular expression also fits `next`, and the router does not go on searching after the first match. The type `int` plays no part in it, since it is only checked **after** the choice. Put fixed paths before those with parameters. Or write the type into the path, `/shows/{show:int}`: then Starlette itself checks it, and `next` falls through to the next route.",
          "Similar puzzles have similar causes. A slash at the end: `/shows/` against `/shows` gives a 307, and some clients lose the login on the way. A body sent as `text/plain` is not read as JSON and gives a 422, although it looks right. And if two routes have the same path and method, the second one is never reached, but still stands in the documentation."],
      c: ["warn","The first fitting path wins. The types of your function are only checked after that."], bad: ["star"], o: {"mem":{"l":"It is always the order","c":["/shows/{show} above /shows/next","“next” fits the pattern","422 instead of the next show"],"hl":[2]}},
      f: [["star","mem","bad","“next” fits the pattern"]], note: "@app.get(\"/shows/{show:int}\")", m: ["/shows/{show} above /shows/next","“next” fits the pattern","422 instead of the next show"] },
    { tag: "CASE", n: "Own route classes", h: "Where can you intervene?", 
      p: ["Sometimes you want something that a middleware does too coarsely and a dependency too late: keep the raw body for a signature, measure the time of a single route, log each 422 with its input. For this you make a subclass of `APIRoute` and override `get_route_handler()`. It returns a function from request to response, and you put yours around it. With `APIRouter(route_class=TimedRoute)` it holds for all routes of this router.",
          "That is the most precise of four places. A **middleware** sees every request, also those without a route, but knows nothing of parameters. A **dependency** knows them, but does not see the finished response. An **exception handler** sees only errors. The route class sees both ends of one route. Take the simplest that is enough, usually the dependency. And do not change `app.router.routes` or private functions with an underscore: they alter from version to version, and FastAPI is still at 0.x."],
      c: ["key","Middleware for all, dependency for values, handler for errors, route class for both ends of one route."], on: ["sig"], o: {"mem":{"l":"Own route classes","c":["signature of a webhook","needs the raw bytes before parsing","route class or Request.body()"],"hl":[2]}},
      f: [["sig","mem","good","needs the raw bytes before parsing"]], note: "class TimedRoute(APIRoute): def get_route_handler(self): original = super().get_route_handler(); …", m: ["signature of a webhook","needs the raw bytes before parsing","route class or Request.body()"] },
    { tag: "TRADE-OFF", n: "What it costs", h: "When is Starlette alone enough?", 
      p: ["Reading, checking and describing are not free: for a tiny answer FastAPI takes a multiple of the time of plain Starlette. Expressed in numbers these are some ten microseconds up to a few hundred. If your route asks a database for five milliseconds, nobody notices. So comparisons with “Hello World” say next to nothing about your application; the database and the size of the answer decide.",
          "Without FastAPI it is right for things that need no types: a health check, a proxy that passes bytes through, a very hot websocket. You can mix: `app.mount(\"/raw\", starlette_app)` or `app.add_route(…)`. Such routes do not appear in the schema. The version deserves care too: FastAPI is at 0.x, and each middle number may break something. Pin the exact version, read the release notes, and let the saved `openapi.json` tell you whether your interface has changed."],
      c: ["key","The overhead is microseconds. Queries and large answers decide. Pin the version."], on: ["star"], o: {"mem":{"l":"What it costs","c":["0.1 ms FastAPI, 5 ms database","2 % of the time","look at the query first"],"hl":[2]}},
      f: [["star","mem","good","2 % of the time"]], note: "fastapi==0.168.5   # exactly, and upgrade on purpose", m: ["0.1 ms FastAPI, 5 ms database","2 % of the time","look at the query first"] },
    { tag: "RECAP", n: "The plan", h: "What do you take along?", 
      p: ["FastAPI is a thin layer between Starlette and Pydantic. At import it reads the signature and builds a plan: path, sources, checkers, dependencies. For each request it carries out the plan: middleware, first fitting route, body, dependencies, checks, your function, check of the response, JSON. The documentation arises from the same plan, so it cannot lie about parameters.",
          "Whenever something surprises you, ask at which of these stations it happens. 422 comes before your function, 500 with `ResponseValidationError` after it, 404 already in the router. A slow answer with a fast function is the way back. A wrong documentation is a wrong signature. You have skipped one station here, the largest of them all: how dependencies are resolved, cached and cleaned up. That is the next lesson."],
      c: ["key","Ask at which station it happens: router, checks, function, response or schema."], on: ["sig"], o: {"mem":{"l":"The plan","c":["404 · 422 · 500 · slow · wrong docs","router · checks · way back · way back · signature","you know where to look"],"hl":[2]}},
      f: [["sig","mem","good","router · checks · way back · way back · signature"]], note: "import: signature → plan · request: values → checks → function → response", m: ["404 · 422 · 500 · slow · wrong docs","router · checks · way back · way back · signature","you know where to look"],
      table: [["Station","When","Typical sign"],["build the plan","import","FastAPIError at the start"],["middleware","each request, outside","also sees 404"],["router","in order of the routes","404, 405, wrong function"],["values and checks","before your function","422 with loc"],["function","async directly, def in a thread","your own errors"],["response","after your return","ResponseValidationError, slow"],["schema","first call, then kept","names in generated clients"]] },
  ],
  code: { title: 'PYTHON', name: "plan.py", lib: "FastAPI 0.168", src: `# Read the plan of a real route, follow a request, and look at the way back
import warnings; warnings.simplefilter("ignore")
from typing import Annotated
from fastapi import APIRouter, FastAPI, Header, Query, Request, Response
from fastapi.routing import APIRoute
from fastapi.testclient import TestClient
from pydantic import BaseModel
from starlette.applications import Starlette

class Seat(BaseModel): row: str; n: int
class BookingOut(BaseModel): id: int; seat: Seat
log = []
class Loud(APIRoute):                                                 # sees both ends of one route
    def get_route_handler(self):
        original = super().get_route_handler()
        async def handler(request: Request) -> Response:
            log.append(f"in {request.url.path}"); response = await original(request); log.append(f"out {response.status_code}"); return response
        return handler
app, loud = FastAPI(title="Lantern"), APIRouter(route_class=Loud)

@app.post("/shows/{show}/book", status_code=201)
def book(show: int, seat: Seat, count: Annotated[int, Query(ge=1, le=6)] = 1, tags: list[str] = [], x_trace: Annotated[str | None, Header()] = None) -> BookingOut:
    return {"id": show, "seat": seat, "password_hash": "secret"}      # a dict: checked and filtered
@app.get("/wrong")
def wrong() -> BookingOut: return {"id": "x"}
@app.get("/unchecked")
def unchecked() -> Seat: return Seat.model_construct(row="C", n="four")
@app.get("/shows/{show}")
def one(show: int): return show
@app.get("/shows/next")
def next_show(): return "Hamlet"
@app.get("/v2/shows/{show:int}")
def one2(show: int): return show
@app.get("/v2/shows/next")
def next2(): return "Hamlet"
@loud.get("/timed")
def timed(): log.append("function"); return "ok"
app.include_router(loud)

route = next(r for r in app.routes if r.path == "/shows/{show}/book"); plan = route.dependant
print("layers:", issubclass(FastAPI, Starlette), [c.__name__ for c in type(route).__mro__[:2]], "|", route.path_regex.pattern)
for kind in ("path", "query", "header", "body"): print(f"   {kind}:", [p.name for p in getattr(plan, f"{kind}_params")])
print("function unchanged:", book(3, Seat(row="C", n=4))["id"], "| schema so far:", app.openapi_schema)

client = TestClient(app)
r = client.post("/shows/3/book?count=2", json={"seat": {"row": "C", "n": "4"}, "tags": ["x"]}); print(r.status_code, r.json())
r = client.post("/shows/x/book?count=9", json={"seat": {"row": "C"}}); print(r.status_code, [(e["type"], e["loc"]) for e in r.json()["detail"]])
print("order:", client.get("/shows/next").status_code, client.get("/v2/shows/next").json(), "| text/plain:", client.post("/shows/3/book", content='{"seat": {"row": "C", "n": 4}}', headers={"content-type": "text/plain"}).status_code)
try: client.get("/wrong")
except Exception as e: print("way back:", type(e).__name__, [x["loc"] for x in e.errors()])
print("instance of the model, not checked again:", client.get("/unchecked").json())
client.get("/timed"); print("route class:", log)
schema = app.openapi(); print("schema:", schema["openapi"], sorted(schema["components"]["schemas"])[:3], "| kept:", app.openapi() is schema)
try: app.add_middleware(object)
except RuntimeError as e: print("too late:", e)`, out: `layers: True ['APIRoute', 'Route'] | ^/shows/(?P<show>[^/]+)/book\\Z
   path: ['show']
   query: ['count']
   header: ['x_trace']
   body: ['seat', 'tags']
function unchanged: 3 | schema so far: None
201 {'id': 3, 'seat': {'row': 'C', 'n': 4}}
422 [('int_parsing', ['path', 'show']), ('less_than_equal', ['query', 'count']), ('missing', ['body', 'seat', 'n'])]
order: 422 Hamlet | text/plain: 422
way back: ResponseValidationError [('response', 'id'), ('response', 'seat')]
instance of the model, not checked again: {'row': 'C', 'n': 'four'}
route class: ['in /timed', 'function', 'out 200']
schema: 3.1.0 ['Body_book_shows__show__book_post', 'BookingOut', 'HTTPValidationError'] | kept: True
too late: Cannot add middleware after an application has started
` },
  codes: [{ title: 'PYTHON', name: "mini_fastapi.py", src: `# FastAPI in 60 lines: signature → plan → request → response → schema (standard library)
import inspect, json, re
from dataclasses import MISSING, asdict, dataclass, fields, is_dataclass
from typing import Annotated, get_args, get_origin, get_type_hints
class Invalid(Exception): pass
@dataclass
class Query: ge: float = float("-inf"); le: float = float("inf")
SIMPLE = {int: "integer", float: "number", str: "string", bool: "boolean"}

def convert(kind, value, loc, errors, rule=None):                     # the part that Pydantic does
    if is_dataclass(kind):
        if not isinstance(value, dict): errors.append((loc, "object expected")); return None
        got = {}
        for f in fields(kind):
            if f.name in value: got[f.name] = convert(f.type, value[f.name], (*loc, f.name), errors)
            elif f.default is MISSING: errors.append(((*loc, f.name), "missing"))
        return None if errors else kind(**got)
    try: out = kind(value)
    except ValueError: errors.append((loc, f"not {kind.__name__}")); return None
    if rule and not rule.ge <= out <= rule.le: errors.append((loc, f"not in {rule.ge}–{rule.le}"))
    return out

class App:
    def __init__(self): self.routes = []
    def route(self, method, path):
        def deco(f):
            hints, plan = get_type_hints(f, include_extras=True), []
            for name, p in inspect.signature(f).parameters.items():   # read once
                kind, rule = hints[name], None
                if get_origin(kind) is Annotated: kind, rule = get_args(kind)
                source = "path" if "{" + name + "}" in path else "query" if rule or kind in SIMPLE else "body"
                plan.append((name, kind, rule, source, p.default))
            pattern = re.compile("^" + re.sub(r"{(\\w+)}", r"(?P<\\1>[^/]+)", path) + "$")
            self.routes.append((method, path, pattern, plan, f, hints.get("return"))); return f
        return deco
    def __call__(self, method, path, query=None, body=None):
        for m, _, pattern, plan, f, out in self.routes:
            if m == method and (found := pattern.match(path)): break  # the first one wins
        else: return 404, "not found"
        sources, values, errors = {"path": found.groupdict(), "query": query or {}}, {}, []
        for name, kind, rule, source, default in plan:
            if source == "body": values[name] = convert(kind, body, ("body",), errors)
            elif name in sources[source]: values[name] = convert(kind, sources[source][name], (source, name), errors, rule)
            elif default is inspect.Parameter.empty: errors.append(((source, name), "missing"))
        if errors: return 422, errors                                 # all together
        result = f(**values)
        if out and is_dataclass(out): 
            result = result if isinstance(result, dict) else asdict(result); problems = []
            result = convert(out, {k: v for k, v in result.items() if k in {x.name for x in fields(out)}}, ("response",), problems)
            if problems: return 500, problems
            result = asdict(result)
        return 200, json.dumps(result)
    def schema(self): return {f"{m} {path}": {name: (source, SIMPLE.get(kind, kind.__name__)) for name, kind, _, source, _ in plan} for m, path, _, plan, _, _ in self.routes}

app = App()
@dataclass
class Seat: row: str; n: int
@dataclass
class Out: id: int; row: str
@app.route("POST", "/shows/{show}/book")
def book(show: int, seat: Seat, count: Annotated[int, Query(1, 6)] = 1) -> Out: return {"id": show, "row": seat.row * count, "secret": 1}
@app.route("GET", "/bad")
def bad() -> Out: return {"id": 1}
print(app("POST", "/shows/3/book", {"count": "2"}, {"row": "C", "n": "4"}))
print(app("POST", "/shows/x/book", {"count": "9"}, {"row": "C"}))
print(app("GET", "/bad"), app("GET", "/nix"))
print(app.schema())`, out: `(200, '{"id": 3, "row": "CC"}')
(422, [(('path', 'show'), 'not int'), (('body', 'n'), 'missing'), (('query', 'count'), 'not in 1–6')])
(500, [(('response', 'row'), 'missing')]) (404, 'not found')
{'POST /shows/{show}/book': {'show': ('path', 'integer'), 'seat': ('body', 'Seat'), 'count': ('query', 'integer')}, 'GET /bad': {}}
` }, { title: 'PYTHON', name: "interface.py", norun: true, src: `# Stable names, described errors, saved schema
from typing import Annotated
from fastapi import APIRouter, FastAPI, Path, Query, status

def operation_name(route: APIRoute) -> str:                           # clients: shows_book instead of book_shows__show__book_post
    return f"{route.tags[0]}_{route.name}"

app = FastAPI(title="Lantern Theatre", version="2.3.0", generate_unique_id_function=operation_name)
shows = APIRouter(prefix="/shows", tags=["shows"])

ShowId = Annotated[int, Path(gt=0, description="Number of the show")]
Seats = Annotated[int, Query(ge=1, le=6)]

@shows.get("/next")                                                   # fixed paths first
async def next_show() -> ShowOut: ...

@shows.post("/{show}/book", status_code=status.HTTP_201_CREATED, responses={409: {"model": Problem, "description": "Seat taken"}})
async def book(show: ShowId, seat: SeatIn, count: Seats = 1) -> BookingOut: ...

app.include_router(shows)

# tests/test_schema.py: every change of the interface is visible in a review
def test_schema_is_saved():
    saved = json.loads(Path("openapi.json").read_text())
    assert app.openapi() == saved, "run: python -m scripts.save_schema"` }],
  quiz: [["GET /shows/next gives a 422 about an integer. Why?",["The parameter has a wrong type","/shows/{show} stands before it and fits too","The query is missing"],1,"The first fitting path wins. Types are only checked afterwards."],["Your function returns data that does not fit the response model. What does the client get?",["422","500","200 with the wrong data"],1,"A ResponseValidationError is the mistake of the server, not of the client."],["tags: list[str] = [] without a mark. Where does FastAPI look for it?",["In the query","In the body","In the headers"],1,"Only simple types come from the query. For a list you need Annotated[list[str], Query()]."]],
  cheat: ["Starlette = web (ASGI, routes, middleware), Pydantic = data, FastAPI = signature → plan.","At import: path as a pattern, `Dependant` with path, query, header, cookie, body, dependencies; checkers in Rust.","Source: mark → special type → name in the path → simple type: query → rest: body. Two models: keys in the body.","`Annotated[int, Query(ge=1)] = 1`: real type, real default, reusable as a name.","Request: middleware → first route → body → dependencies → checks (all errors together, 422) → function → response.","Response model filters and checks; mistake = 500. Own `Response`: unchecked. An instance of the model is not checked again.","`app.openapi()` is built once and kept; `openapi.json` in Git shows changes.","Fixed paths before `{…}`, or `{show:int}`. Route class: `get_route_handler()`. Pin the version, 0.x."],
}),
/* == end fastapi-internals == */
/* == dependency-injection-deep == */
'dependency-injection-deep': lesson({
  min: 36,
  learn: ["Draw the tree of a route and say in which order it is resolved","Explain what the cache within a request uses as its key","Say what runs before and after the response with yield","Handle exceptions in a dependency without swallowing them","Choose between the scopes function, request and lifespan","Build a small container yourself and judge when you need one"],
  met: ["Input", "Operation", "Result"],
  boxes: [["tree","Tree","layers","what needs what"],["cache","Cache","database","once per request"],["yield","yield","refresh","open, hand over, close"],["repl","Exchange","split","tests and variants"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Who makes the session?", h: "Why does the function not simply build what it needs?", 
      p: ["Ada's route needs a database session, the current user and a mail sender. If it builds them itself, three things go wrong. A test cannot give it another database. Nobody closes the session when an exception flies. And every route repeats the same ten lines. **Dependency injection** turns this round: the function only says **what** it needs, and somebody else brings it. In FastAPI you say it with `Depends`.",
          "The word sounds larger than the matter. It is an ordinary argument, only that the framework passes it. The FastAPI course has shown how to write such dependencies. Now we look at what happens in between: in which order they are called, why the session is opened only once although three functions want it, what exactly runs after the response, and where an exception goes. Those are the places where real applications lose connections."],
      c: ["key","A function says what it needs. Somebody else makes it, hands it over and clears it away."], on: ["tree"], o: {"mem":{"l":"Who makes the session?","c":["session, user, mail sender","parameters instead of calls inside","exchangeable, closed for certain"],"hl":[2]}},
      f: [["tree","mem","good","parameters instead of calls inside"]], note: "def book(show: int, db: Db, user: CurrentUser): …", m: ["session, user, mail sender","parameters instead of calls inside","exchangeable, closed for certain"], hub: [["fast","depends-basics"]] },
    { tag: "THEORY", n: "A tree", h: "What does FastAPI read at import?", 
      p: ["A dependency is anything that can be called: a function, a class, an object with `__call__`. FastAPI reads its signature just as that of a route. If it has a `Depends` in it as well, it goes on reading there. The result is a **tree**, or more exactly a graph: `book` needs `current_user` and `session`; `current_user` needs `token` and again `session`. All parameters of the tree, such as headers and queries, appear in the documentation of the route.",
          "With each request the tree is resolved **from the leaves**: first what needs nothing, then what builds on it, last your function. Among neighbours the order of the parameters counts, one after the other and never at the same time. Two dependencies that each wait 100 milliseconds for a service thus take 200. If you want both at once, write one dependency with `asyncio.gather` in it."],
      c: ["key","The tree is read at import and resolved from the leaves for each request, one after the other."], on: ["tree"], o: {"mem":{"l":"A tree","c":["a: 100 ms, b: 100 ms","in turn, not side by side","200 ms before your function"],"hl":[2]}},
      f: [["tree","mem","good","in turn, not side by side"]], note: "book ← current_user ← token, session · book ← session", m: ["a: 100 ms, b: 100 ms","in turn, not side by side","200 ms before your function"] },
    { tag: "CONCEPT", n: "Once per request", h: "Why is there only one session?", 
      p: ["`session` stands in the tree twice, but is called only once. FastAPI keeps a dict for each request: key is the **function object**, value is the result. At the second place the result is taken from there. So the user and the booking come from the same session and lie in the same transaction. After the request the dict is gone; it is no cache between requests.",
          "The key explains some riddles. Two lambdas with the same text are two objects and thus two calls. `Depends(Role(\"admin\"))` written in two places creates two objects and checks twice; keep the object in a variable. OAuth scopes and the lifetime belong to the key too. With `use_cache=False` you ask for a call of your own, for example for a second session that writes a log even if the first one is rolled back."],
      c: ["key","The key is the function object. The same function gives the same result within one request."], on: ["cache"], o: {"mem":{"l":"Once per request","c":["Depends(session) three times","one call, one object","one transaction"],"hl":[2]}},
      f: [["cache","mem","good","one call, one object"]], note: "Depends(session, use_cache=False)   # a session of its own", m: ["Depends(session) three times","one call, one object","one transaction"] },
    { tag: "THEORY", n: "yield", h: "What stands before, what after?", 
      p: ["With `yield` a dependency has two halves. The first runs before your function, the second afterwards. Inside, FastAPI makes a context manager of it and puts it on a stack. Whatever was opened last is closed first, so a transaction ends before its connection goes back. That holds also when an exception flies: the second half runs, if it stands in a `finally` or `with`.",
          "**When** exactly is the second half run? Normally after the response has been sent and after the background tasks. That is good for streaming: the generator can still read from the database. But the connection also stays in use as long as a slow client is loading. And the client already has its answer: if your `commit()` stands after the `yield` and fails, it has read “201 Created” for a booking that does not exist. So commit in the function or in the service, never after the `yield`."],
      c: ["key","The half after `yield` runs after the response. It clears up. It must not decide anything any more."], on: ["yield"], o: {"mem":{"l":"yield","c":["commit() after yield fails","the client has long read 201","commit before the response"],"hl":[2]}},
      f: [["yield","mem","good","the client has long read 201"]], note: "def session(): with Session(engine) as s: yield s", m: ["commit() after yield fails","the client has long read 201","commit before the response"], hub: [["fast","yield-dependencies"]] },
    { tag: "CONCEPT", n: "How long does it live?", h: "Which of the three lifetimes?", 
      p: ["`Depends(session)` lives for the whole **request**, until the response has been sent. `Depends(session, scope=\"function\")` ends as soon as your function has returned and **before** the response goes out. The connection is free earlier, and an error on closing still becomes a 500. For that the response must not read from it any more, so no streaming from the database. New versions also know `scope=\"lifespan\"`: made once at the start, shared by all requests, cleared away at the end. That fits a connection pool or an HTTP client.",
          "There is one law, the same as in every container: **a longer life must not depend on a shorter one.** If a pool for the whole application held on to the session of one request, it would later use a closed session. FastAPI checks that at import and raises a `DependencyScopeError`. Without such a scope you use the `lifespan` function and `request.state`, as older applications do."],
      c: ["key","function < request < lifespan. What lives longer must not need what lives shorter."], on: ["yield"], o: {"mem":{"l":"How long does it live?","c":["pool (lifespan) ← session (request) ← handler","arrows only towards the longer life","otherwise DependencyScopeError"],"hl":[2]}},
      f: [["yield","mem","good","arrows only towards the longer life"]], note: "Pool = Annotated[Engine, Depends(make_pool, scope=\"lifespan\")]", m: ["pool (lifespan) ← session (request) ← handler","arrows only towards the longer life","otherwise DependencyScopeError"], hub: [["fast","lifespan-events"]] },
    { tag: "PROBLEM", n: "Exceptions", h: "What does a dependency see of your error?", 
      p: ["If your function raises an exception, FastAPI throws it into the dependency at the `yield`. So `except` there sees it, also an `HTTPException` and also a validation error of another parameter. You can roll back, count, translate one error into another. But you must **raise it again**. If you only write a log entry and let it go, FastAPI has neither a response nor an exception. It then raises a `FastAPIError` itself, and the real reason is nowhere to be found.",
          "After the response nothing can be changed any more. An `HTTPException` in the second half after a normal run comes too late: the client keeps its 200, and only the log shows the error. The safest form therefore has no `except` at all: `with Session(engine) as s: yield s`. The context manager rolls back and closes by itself. Turn errors into responses in an exception handler, not in dependencies."],
      c: ["warn","`except` without `raise` swallows the error. The client sees a 500 without a reason."], bad: ["yield"], o: {"mem":{"l":"Exceptions","c":["except Exception: log(e)","no response, no exception","a second, unrelated error"],"hl":[2]}},
      f: [["yield","mem","bad","no response, no exception"]], note: "try: yield s / except Exception: s.rollback(); raise", m: ["except Exception: log(e)","no response, no exception","a second, unrelated error"] },
    { tag: "CASE", n: "Permissions", h: "How do dependencies become building blocks?", 
      p: ["Often you do not need a value, but a condition: only staff may cancel a show. Such a dependency returns nothing and raises 403. It stands in `dependencies=[Depends(require_staff)]` of the route, the router or the whole app. If the rule needs a setting, write a function that returns a function, or a class with `__call__`: `require(\"shows.cancel\")`. The object is made at import, with each request it is only called.",
          "The best building blocks rest on each other. `token` reads the header, `current_user` finds the user, `active_user` refuses blocked ones, `require(...)` checks a right. Each knows only the one below it. The route asks for the topmost it needs, and thanks to the cache the user is loaded only once. The same goes for objects: `ShowById` loads the show or raises 404, and five routes begin with a finished `show`. But keep an eye on it: one parameter may hide three queries."],
      c: ["key","Small dependencies resting on each other. The route asks only for the topmost."], on: ["tree"], o: {"mem":{"l":"Permissions","c":["token → current_user → active_user → require(\"cancel\")","each knows only the one below","one query for the user"],"hl":[2]}},
      f: [["tree","mem","good","each knows only the one below"]], note: "Staff = Annotated[User, Depends(require(\"shows.cancel\"))]", m: ["token → current_user → active_user → require(\"cancel\")","each knows only the one below","one query for the user"], hub: [["fast","class-dependencies"]] },
    { tag: "CONCEPT", n: "Exchange", h: "How do tests get another database?", 
      p: ["`app.dependency_overrides[session] = fake_session`: before each call FastAPI looks into this dict and takes the replacement if there is one. The key is again the function object, so you must import exactly the one that the route uses. The replacement has a signature of its own, which is read anew; it may have dependencies itself. Everything that rests on it gets the replacement too, without knowing.",
          "The dict belongs to the app and stays until you clear it. A forgotten entry changes tests that run later, and the result depends on the order. So set it in a fixture and clear it after the `yield`. And do not exchange too much: whoever overrides `current_user` in every test never checks the login. Exchange the edges, such as the mail service and the payment, and let your own code run with a real test database."],
      c: ["key","Exchange at the edge of the application, by the function object, and clear up afterwards."], on: ["repl"], o: {"mem":{"l":"Exchange","c":["overrides[get_mailer] = lambda: outbox","all routes get the outbox","no mail goes out"],"hl":[2]}},
      f: [["repl","mem","good","all routes get the outbox"]], note: "app.dependency_overrides.clear()", m: ["overrides[get_mailer] = lambda: outbox","all routes get the outbox","no mail goes out"], hub: [["fast","dependency-overrides"]] },
    { tag: "PROBLEM", n: "Threads and pools", h: "Where do connections go?", 
      p: ["Every `def` dependency runs in the thread pool, and that takes some ten microseconds more than an `async def`. For something that only reads a value, write `async def`; for everything that really waits without `await`, stay with `def`. With `yield` in a `def` the first and the second half may run in **different threads**. A lock that must be released by its own thread, or a SQLite connection with its thread check, breaks there.",
          "The second trap is the size of the pool. Forty threads may want a session at once, the connection pool often has fifteen. If each request keeps its connection until a slow client has read everything, 15 slow clients are enough to stop the application. What helps: `scope=\"function\"`, short transactions, and a limit. New versions know `Depends(session, max_concurrency=10)`: the eleventh waits without occupying a thread. The limit belongs to the `Depends` object, so share it by an `Annotated` name."],
      c: ["warn","A connection held until the client has read everything is a connection too long."], bad: ["yield"], o: {"mem":{"l":"Threads and pools","c":["40 threads, 15 connections, slow clients","all connections waiting for the network","timeouts in the pool"],"hl":[2]}},
      f: [["yield","mem","bad","all connections waiting for the network"]], note: "Db = Annotated[Session, Depends(session, scope=\"function\")]", m: ["40 threads, 15 connections, slow clients","all connections waiting for the network","timeouts in the pool"], hub: [["fast","async-pitfalls"]] },
    { tag: "CONCEPT", n: "Without FastAPI", h: "Who brings the session to a worker?", 
      p: ["`Depends` works only where FastAPI calls. A background worker, a command line program or a scheduled job has no request, and there `Depends(session)` is nothing but a strange default value. So the inner code must not know `Depends`. Write services as ordinary functions or classes that take what they need: `book(session, mailer, show, seat)`. The route is then the thin layer that asks for the parts and hands them on.",
          "At the start of every program there is one place that puts the parts together, the **composition root**. For the web this is a file of small dependencies, for the worker a function with three `with` lines. This also makes tests easier: most of them call the service directly with a test session and need neither the app nor overrides. Whoever writes `Depends` in the service has tied it to the web for ever."],
      c: ["key","`Depends` belongs in the outermost layer. Services take ordinary arguments."], on: ["repl"], o: {"mem":{"l":"Without FastAPI","c":["route, worker, command line","the same book(session, mailer, …)","three ways of putting it together"],"hl":[2]}},
      f: [["repl","mem","good","the same book(session, mailer, …)"]], note: "with Session(engine) as s: book(s, SmtpMailer(), show=3, seat=\"C4\")", m: ["route, worker, command line","the same book(session, mailer, …)","three ways of putting it together"] },
    { tag: "TRADE-OFF", n: "A container?", h: "When do you need a library of your own?", 
      p: ["A **container** is a register: for the type `Mailer` it knows how to make one, and how long it lives. You ask it for a `BookingService`, it reads the constructor, builds all parts and hands over the finished object. In Java and C# this is everyday life. Python has libraries for it, such as `dependency-injector`, `dishka` or `punq`. The advantage: the same register for the web, workers and commands, and lifetimes in one place.",
          "The price is indirection. “Go to definition” ends at the register, errors in the wiring appear at run time, new people have to learn a second system. With two or three services you need none: `Depends` in the web and a function in the worker are enough. If there are thirty services with several variants and three entry points, a container pays for itself. You can write a small one in 40 lines, as the second program shows; so you know what you would be buying."],
      c: ["key","First `Depends` and ordinary arguments. A container only with many services and several entry points."], on: ["repl"], o: {"mem":{"l":"A container?","c":["3 services: a function · 30 services, 3 programs: a container","grow into it","do not begin with it"],"hl":[2]}},
      f: [["repl","mem","good","grow into it"]], note: "container.register(Mailer, SmtpMailer, life=\"app\")", m: ["3 services: a function · 30 services, 3 programs: a container","grow into it","do not begin with it"] },
    { tag: "PROBLEM", n: "Hidden work", h: "What has become too much?", 
      p: ["Dependencies are convenient, and that is why they grow. After a year the simplest route has a tree of 25 nodes: tenant, settings, feature flags, limits, user, rights, audit. Each does “only a small query”. Nobody sees it, for in the route there stands one parameter. Measure it: print the tree with `route.dependant`, count queries per request, and keep the way to `/health` empty.",
          "A second danger is logic in the wrong place. A dependency that books, sends a mail or changes the state surprises everybody who only wanted a value. Dependencies should **obtain** and **check**, not act. And for things that concern every request, also those with a 404, a middleware is right. Global dependencies on the app run for every route, also for the ones added next year, and that is good for safety and bad for speed."],
      c: ["warn","One parameter may hide ten queries. Look at the tree now and then."], bad: ["tree"], o: {"mem":{"l":"Hidden work","c":["25 nodes, 9 queries","for a route that returns one name","make the tree visible"],"hl":[2]}},
      f: [["tree","mem","bad","for a route that returns one name"]], note: "def show(d, n=0): print(\"  \" * n + d.call.__name__); [show(x, n + 1) for x in d.dependencies]", m: ["25 nodes, 9 queries","for a route that returns one name","make the tree visible"], hub: [["fast","global-dependencies"]] },
    { tag: "RECAP", n: "From the leaves", h: "What do you take along?", 
      p: ["At import FastAPI reads a tree of everything callable. For each request it resolves it from the leaves, in order, and keeps each result under the function object. Halves after `yield` run in reverse order, normally after the response. An exception comes in at the `yield` and must go out again. Lifetimes nest: function within request within lifespan.",
          "For the interview remember two sentences. “Dependency injection means that a function gets its parts instead of making them; this makes it testable and gives the parts one owner.” And: “`Depends` is the outer layer, my services take ordinary arguments.” With that you can also answer when somebody asks for a container. The next lesson turns to the other half of FastAPI: how Pydantic builds a checker from a class, and how to make it strict, fast and your own."],
      c: ["key","Resolve from the leaves, keep once per request, clear up in reverse, raise errors again."], on: ["tree"], o: {"mem":{"l":"From the leaves","c":["obtain, check, clear up","not book, not decide","short trees"],"hl":[2]}},
      f: [["tree","mem","good","not book, not decide"]], note: "function < request < lifespan", m: ["obtain, check, clear up","not book, not decide","short trees"],
      table: [["Question","Answer","Trap"],["Order?","leaves first, in turn","two services are not asked at once"],["How often?","once per request and function","two lambdas are two keys"],["After yield?","after the response","commit comes too late"],["Error?","thrown in at yield","except without raise"],["How long?","function, request, lifespan","longer needs shorter"],["In tests?","dependency_overrides","not cleared"],["In a worker?","ordinary arguments","Depends in the service"]] },
  ],
  code: { title: 'PYTHON', name: "order.py", lib: "FastAPI 0.168", src: `# Order, cache, exceptions and lifetimes, seen in a log
import warnings; warnings.simplefilter("ignore")
from typing import Annotated
from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Query
from fastapi.responses import StreamingResponse
from fastapi.testclient import TestClient

app, log = FastAPI(), []
def pool():
    log.append("pool open"); yield "pool"; log.append("pool closed")
Pool = Annotated[str, Depends(pool, scope="lifespan")]
def session(p: Pool):
    log.append("session")
    try: yield "session"
    except Exception as e: log.append(f"rollback:{type(e).__name__}"); raise       # and raise again!
    finally: log.append("closed")
Db = Annotated[str, Depends(session)]
def user(db: Db): log.append("user"); return "Ada"
def rights(db: Db, who: Annotated[str, Depends(user)]): log.append("rights"); return who
Staff = Annotated[str, Depends(rights)]

@app.get("/book")
def book(who: Staff, db: Db, later: BackgroundTasks): later.add_task(log.append, "mail"); log.append("function"); return who
@app.get("/taken")
def taken(db: Db): raise HTTPException(409, "seat taken")
@app.get("/checked")
def checked(db: Db, seats: Annotated[int, Query(le=6)]): log.append("function")
@app.get("/twice")
def twice(a: Db, b: Annotated[str, Depends(session, use_cache=False)]): return 1
def quiet():
    try: yield
    except Exception: log.append("swallowed")
@app.get("/quiet", dependencies=[Depends(quiet)])
def swallowed(): raise ValueError("the real reason")
def short(): log.append("short+"); yield; log.append("short-")
@app.get("/stream", dependencies=[Depends(short, scope="function")])
def stream(db: Db):
    def rows(): log.append("rows"); yield "C4"
    return StreamingResponse(rows())

def tree(d, depth=0):
    if d.call: print("   " + "  " * depth + d.call.__name__)
    for x in d.dependencies: tree(x, depth + 1)
print("the tree of /book:"); tree(next(r for r in app.routes if r.path == "/book").dependant)

with TestClient(app, raise_server_exceptions=False) as client:
    print("start:", log)
    for path in ("/book", "/taken", "/checked?seats=9", "/twice", "/quiet", "/stream"):
        log.clear(); code = client.get(path).status_code; print(f"{path:17} {code} {log}")
    app.dependency_overrides[session] = lambda: "test session"
    log.clear(); client.get("/book"); print("exchanged:       ", log); app.dependency_overrides.clear(); log.clear()
print("end:", log)
def long(x: Annotated[None, Depends(short, scope="function")]): yield
try: app.get("/wrong", dependencies=[Depends(long, scope="request")])(lambda: 1)
except Exception as e: print(type(e).__name__, "longer needs shorter")`, out: `the tree of /book:
   book
     rights
       session
         pool
       user
         session
           pool
     session
       pool
start: ['pool open']
/book             200 ['session', 'user', 'rights', 'function', 'mail', 'closed']
/taken            409 ['session', 'rollback:HTTPException', 'closed']
/checked?seats=9  422 ['session', 'rollback:RequestValidationError', 'closed']
/twice            200 ['session', 'session', 'closed', 'closed']
/quiet            500 ['swallowed']
/stream           200 ['short+', 'session', 'short-', 'rows', 'closed']
exchanged:        ['user', 'rights', 'function', 'mail']
end: ['pool closed']
DependencyScopeError longer needs shorter
` },
  codes: [{ title: 'PYTHON', name: "container.py", src: `# A container with lifetimes, cache and clearing up (standard library)
import inspect
from contextlib import contextmanager
from typing import get_type_hints

class WiringError(Exception): pass
ORDER = {"call": 0, "request": 1, "app": 2}

class Container:
    def __init__(self): self.recipes, self.app_scope = {}, Scope(self, None, "app")
    def register(self, kind, recipe=None, life="call"): self.recipes[kind] = (recipe or kind, life); return self
    def check(self):                                                  # find errors at the start, not at three in the morning
        def visit(kind, path):
            if kind in path: raise WiringError("circle: " + " → ".join(k.__name__ for k in (*path, kind)))
            if kind not in self.recipes: raise WiringError(f"nobody makes {kind.__name__}")
            recipe, life = self.recipes[kind]
            for need in needs(recipe).values():
                visit(need, (*path, kind))
                if ORDER[self.recipes[need][1]] < ORDER[life] and self.recipes[need][1] != "call": raise WiringError(f"{kind.__name__} ({life}) needs {need.__name__} ({self.recipes[need][1]})")
        for kind in self.recipes: visit(kind, ())
        return self
    @contextmanager
    def request(self):
        scope = Scope(self, self.app_scope, "request")
        try: yield scope
        except BaseException as e: scope.close(e); raise
        else: scope.close()

def needs(recipe):
    f = recipe.__init__ if inspect.isclass(recipe) else recipe
    return {n: t for n, t in get_type_hints(f).items() if n != "return"} if inspect.isfunction(f) else {}

class Scope:
    def __init__(self, container, parent, life): self.c, self.parent, self.life, self.made, self.open = container, parent, life, {}, []
    def get(self, kind):
        recipe, life = self.c.recipes[kind]
        if life == "app" and self.parent: return self.parent.get(kind)
        if kind in self.made: return self.made[kind]
        parts = {name: self.get(t) for name, t in needs(recipe).items()}          # leaves first
        thing = recipe(**parts)
        if inspect.isgenerator(thing): self.open.append(thing); thing = next(thing)
        if life == self.life: self.made[kind] = thing
        return thing
    def close(self, error=None):
        while self.open:                                              # the last one opened closes first
            g = self.open.pop()
            try: g.throw(error) if error else next(g)
            except StopIteration: pass
            except BaseException as e:
                if e is not error: raise

log = []
class Pool: pass
class Session: pass
class Mailer: pass
def make_pool(): log.append("pool+"); yield Pool(); log.append("pool-")
def make_session(pool: Pool):
    log.append("session+")
    try: yield Session()
    except Exception as e: log.append(f"rollback {e}"); raise
    finally: log.append("session-")
class Booking:
    def __init__(self, db: Session, mail: Mailer): self.db = db
class Report:
    def __init__(self, db: Session, booking: Booking): self.db, self.booking = db, booking

c = Container().register(Pool, make_pool, "app").register(Session, make_session, "request").register(Mailer).register(Booking).register(Report).check()
with c.request() as r: report = r.get(Report); print("one session:", report.db is report.booking.db)
try:
    with c.request() as r: print("another request, another one:", r.get(Session) is not report.db); raise ValueError("taken")
except ValueError as e: print("the error comes out:", e)
c.app_scope.close(); print(log)
class A:
    def __init__(self, b: "B"): ...
class B:
    def __init__(self, a: A): ...
class Cache:
    def __init__(self, db: Session): ...
for wrong in (lambda: Container().register(A).register(B).check(), lambda: Container().register(Booking).check(), lambda: Container().register(Pool, make_pool, "app").register(Session, make_session, "request").register(Cache, life="app").check()):
    try: wrong()
    except WiringError as e: print("found at the start:", e)`, out: `one session: True
another request, another one: True
the error comes out: taken
['pool+', 'session+', 'session-', 'session+', 'rollback taken', 'session-', 'pool-']
found at the start: circle: A → B → A
found at the start: nobody makes Session
found at the start: Cache (app) needs Session (request)
` }, { title: 'PYTHON', name: "layers.py", norun: true, src: `# web/deps.py: the only file that knows Depends
def make_engine():
    engine = create_engine(settings.database_url, pool_size=15)
    yield engine
    engine.dispose()
Engine_ = Annotated[Engine, Depends(make_engine, scope="lifespan")]

def session(engine: Engine_):
    with Session(engine) as s:                                        # rolls back and closes by itself
        yield s
Db = Annotated[Session, Depends(session, scope="function", max_concurrency=15)]

def require(right: str):
    async def check(user: CurrentUser) -> User:
        if right not in user.rights: raise HTTPException(403)
        return user
    return Depends(check)
CancelShows = Annotated[User, require("shows.cancel")]                # one object, shared

# web/bookings.py: thin
@router.post("/shows/{show_id}/bookings", status_code=201)
def create(show_id: int, data: BookingIn, db: Db, user: CurrentUser, mailer: Mail) -> BookingOut:
    return services.book(db, mailer, show_id=show_id, seat=data.seat, by=user)

# worker.py: the same service without a request
def expire_reservations() -> None:
    with Session(engine) as db:
        services.expire(db, SmtpMailer(settings), older_than=timedelta(minutes=10))` }],
  quiz: [["Three functions in the tree want Depends(session). How often is session called per request?",["Three times","Once","Once for the whole application"],1,"The result is kept for this request under the function object."],["commit() stands after the yield and fails. What has the client got?",["A 500","The success response, for it has already gone out","Nothing"],1,"The second half normally runs after the response."],["A dependency catches an exception at yield and only logs it. What happens?",["The client gets a 200","FastAPI has neither response nor exception and raises an error of its own","The function is called again"],1,"Always raise again, otherwise the real reason disappears."]],
  cheat: ["At import a tree of everything callable; per request resolved from the leaves, in turn, not side by side.","Cache per request, key: function object (+ OAuth scopes, lifetime). `use_cache=False` = a call of its own.","`yield`: last opened, first closed; second half after response and background tasks. Commit before!","Errors come in at `yield` (also HTTPException, 422): clear up, then `raise`.","Lifetimes: `scope=\"function\"` < `\"request\"` (normal) < `\"lifespan\"`. Longer must not need shorter.","`def` dependencies use threads; the halves may run in different ones. `max_concurrency=` limits.","Tests: `app.dependency_overrides[f] = g`, then `.clear()`. Exchange only the edges.","Services take ordinary arguments; `Depends` stays in the web layer. Container only with many services and entry points."],
}),
/* == end dependency-injection-deep == */
};
