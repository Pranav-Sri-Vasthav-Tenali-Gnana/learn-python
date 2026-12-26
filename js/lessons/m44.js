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
/* == fastapi-large-apps == */
'fastapi-large-apps': lesson({
  min: 36,
  learn: ["Divide an application by topic instead of by kind of file","Keep the direction of imports and resolve circles","Build the app in a factory without side effects at import","Check settings at the start and keep secrets out of logs","Translate errors of the domain in one single place","Bring in a second version of the interface without a second application"],
  met: ["Input", "Operation", "Result"],
  boxes: [["pack","Packages","layers","by topic, with a door"],["layer","Layers","split","route, service, data"],["start","Start","server","factory, settings"],["change","Change","refresh","events, versions"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "main.py, line 4,000", h: "When does a small application become a problem?", 
      p: ["It began with one file and ten routes, and that was right. Three years later `main.py` has 4,000 lines, two hundred routes, SQL in between, and an `if` for a customer who has long left. Whoever changes a price has to read bookings too. Two teams change the same file every day. The tests need a database, a mail server and four minutes. Nobody has done anything wrong; there was only never a day on which somebody drew a line.",
          "FastAPI does not help here, for it prescribes nothing: no apps as in Django, no folders, no settings. That is freedom and a task. This lesson gives an order that has proved itself: packages by topic, layers within them, a function that builds the app, settings that are checked at the start, one place for errors, events between topics, versions at the edge. You need not have everything from the first day. But you should know which line comes next."],
      c: ["key","FastAPI prescribes no structure. You have to draw the lines yourself, and before it hurts."], on: ["pack"], o: {"mem":{"l":"main.py, line 4,000","c":["200 routes in one file","every change touches everything","two teams, one file"],"hl":[2]}},
      f: [["pack","mem","good","every change touches everything"]], note: "app/{shows,bookings,payments}/ + app/main.py", m: ["200 routes in one file","every change touches everything","two teams, one file"], hub: [["rest","project-structure"]] },
    { tag: "THEORY", n: "By topic", h: "Folders by kind or by topic?", 
      p: ["Many begin **by kind**: a folder `routers`, a folder `models`, a folder `services`, and `schemas`. With five topics it looks tidy. With thirty, every change goes through four folders, and nobody can see what belongs together. Better **by topic**: `bookings/` contains its routes, its rules, its tables, its models for input and output. Whoever changes bookings stays in one folder, and whoever deletes the topic deletes a folder.",
          "Each package gets a **door**: what others may use stands in `bookings/__init__.py` or in `bookings/api.py`; everything else is private to it. Payments call `bookings.mark_paid(id)`, but never read the table of bookings themselves. This way you can rebuild the inside without asking anybody. What really belongs to all, such as the session, settings and base classes, goes into a small `core/`. Watch over it: a `utils.py` grows by itself and in the end knows everything."],
      c: ["key","What changes together lies together. Each topic has a door, and behind it everything is private."], on: ["pack"], o: {"mem":{"l":"By topic","c":["change to bookings","by kind: 4 folders · by topic: 1","payments use only the door"],"hl":[2]}},
      f: [["pack","mem","good","by kind: 4 folders · by topic: 1"]], note: "from app.bookings import mark_paid   # not: from app.bookings.tables import BookingRow", m: ["change to bookings","by kind: 4 folders · by topic: 1","payments use only the door"] },
    { tag: "PROBLEM", n: "Which way?", h: "How do circles come about, and how do you get rid of them?", 
      p: ["Within a package there are three layers. The **route** knows HTTP: it takes values, calls, answers. The **service** knows the rules: who may book, what does it cost. The **data layer** knows SQL. Imports go only downwards: route → service → data. So the service may contain neither `HTTPException` nor `Request`, and the data layer no rules. A small package may well do without the third layer if the queries are short.",
          "Between packages there must be no circles. If `bookings` imports `payments` and `payments` imports `bookings`, Python answers with “partially initialized module”. An import within a function hides that, but the knot remains: neither of the two can be understood or tested alone. There are three real ways out. Move the common part into a third package. Hand over what is needed as an argument. Or let one side announce an event to which the other listens."],
      c: ["warn","A circle is not an import problem but a question: who may know whom?"], bad: ["layer"], o: {"mem":{"l":"Which way?","c":["bookings ⇄ payments","payments → bookings, back only by event","each side testable alone"],"hl":[2]}},
      f: [["layer","mem","bad","payments → bookings, back only by event"]], note: "route → service → data, never upwards", m: ["bookings ⇄ payments","payments → bookings, back only by event","each side testable alone"] },
    { tag: "CONCEPT", n: "A factory", h: "Who builds the app?", 
      p: ["`app = FastAPI()` at the top of a module, and below it `engine = create_engine(…)`, a connection to Redis, a log file: everything happens at **import**. A test that needs one function opens a database connection. Two tests with different settings are not possible. So make a function of it: `create_app(settings)` builds the app, hangs on routers, middleware and handlers, and returns it. Opening connections is done by `lifespan`, thus only when it really starts.",
          "In the tests you call `create_app(Settings(database_url=\"sqlite://\"))` and get a fresh app for each test, without traces of the last one. Uvicorn can use the function directly: `uvicorn app.main:create_app --factory`. And in this function you see in thirty lines what the application consists of. Register everything **before** the first request: FastAPI builds its chain once, and a handler added later is silently ignored, a middleware raises an error."],
      c: ["key","`create_app(settings)` puts everything together, `lifespan` opens and closes. Nothing happens at import."], on: ["start"], o: {"mem":{"l":"A factory","c":["import app.main","no connection, no file","the test decides"],"hl":[2]}},
      f: [["start","mem","good","no connection, no file"]], note: "uvicorn app.main:create_app --factory", m: ["import app.main","no connection, no file","the test decides"], hub: [["fast","lifespan-events"]] },
    { tag: "THEORY", n: "Routers", h: "How do two hundred routes come together?", 
      p: ["Each topic has an `APIRouter` with `prefix`, `tags` and what holds for all its routes, such as `dependencies=[Depends(current_user)]`. `create_app` hangs them on with `include_router`. Three levels of dependencies add up, from outside in: those of the app, of `include_router`, of the router, then those of the route. So you can say in one place “everything below `/admin` needs staff”, and a new route there is protected without anyone thinking of it.",
          "`app.mount(\"/admin\", admin_app)` is something else: a complete application of its own, with its own middleware, its own handlers and its own documentation. That fits an interface for partners or an old application in WSGI. But errors and dependencies of the outer app do not hold inside. Take routers in the normal case. And look after `operationId`: with `generate_unique_id_function` the generated clients get names such as `bookings_create` instead of `create_v1_bookings__post`."],
      c: ["key","Routers for topics, dependencies add up from outside in. `mount` is for a foreign application."], on: ["pack"], o: {"mem":{"l":"Routers","c":["app → include → router → route","four levels, in this order","protected by default"],"hl":[2]}},
      f: [["pack","mem","good","four levels, in this order"]], note: "app.include_router(admin.router, prefix=\"/admin\", dependencies=[Depends(require_staff)])", m: ["app → include → router → route","four levels, in this order","protected by default"], hub: [["fast","global-dependencies"]] },
    { tag: "CONCEPT", n: "Settings", h: "When do you notice a missing variable?", 
      p: ["`os.environ[\"SMTP_HOST\"]` in the middle of a function fails when the first mail goes out, at night, with a `KeyError`. A settings class with `pydantic-settings` reads everything **at the start**, converts it and reports all mistakes at once: the container does not start, and the old version goes on running. That is the best moment for an error. The code then takes `settings.smtp_host` with a type, and nobody else reads the environment.",
          "Three rules belong to it. Secrets are `SecretStr`: they appear as `**********` in logs and errors, and only `.get_secret_value()` shows them. Defaults only for what is harmless: `debug: bool = False`, but no default for the database, or one day the production writes to `localhost`. And no `if settings.env == \"production\"` in the code: ask for the property, `settings.send_mails`, not for the name of the environment. Otherwise a new environment finds twenty places that do not know it."],
      c: ["key","Read and check everything at the start. Ask for properties, never for the name of the environment."], on: ["start"], o: {"mem":{"l":"Settings","c":["PORT=abc, DB missing","two errors at the start","the old version goes on running"],"hl":[2]}},
      f: [["start","mem","good","two errors at the start"]], note: "class Settings(BaseSettings): database_url: PostgresDsn; api_key: SecretStr; send_mails: bool = False", m: ["PORT=abc, DB missing","two errors at the start","the old version goes on running"], hub: [["fast","settings-environments"]] },
    { tag: "CONCEPT", n: "Errors", h: "Where does SeatTaken become a 409?", 
      p: ["The service raises errors in the language of the theatre: `SeatTaken`, `ShowIsOver`, `NotYours`. It knows nothing of 409, since it also runs in a worker. All inherit from one class, `DomainError`, with a `code` and values. **One** exception handler at the edge turns them into a response: it looks up the status, writes the common format, and gives it the request number. A new error needs one line in the table and no `try` in the routes.",
          "Without this each route has its own `try`/`except`, and the same situation gives a 400 here, a 409 there and somewhere a 500. Clients cannot rely on anything. Also add a handler for `RequestValidationError`, so that 422 has the same format. For everything unexpected let the 500 stand, log it with the request number, and tell the client only this number. `except Exception` in a service is nearly always wrong: it hides mistakes that you should see."],
      c: ["key","Services raise errors of the domain. One handler at the edge knows the status and the format."], on: ["layer"], o: {"mem":{"l":"Errors","c":["raise SeatTaken(seat=\"C4\")","handler: 409, code seat_taken","route without try"],"hl":[2]}},
      f: [["layer","mem","good","handler: 409, code seat_taken"]], note: "@app.exception_handler(DomainError)", m: ["raise SeatTaken(seat=\"C4\")","handler: 409, code seat_taken","route without try"], hub: [["rest","error-format"]] },
    { tag: "CONCEPT", n: "One transaction", h: "Who may commit?", 
      p: ["If every function of the data layer commits for itself, “take the seat, write the invoice, mark the voucher” falls into three transactions. If the second fails, the seat is gone and nobody pays. So the lower layers never commit. One place spans the transaction round the **whole** action: the service function that stands for one action of the user, or the route. `with session.begin():` says exactly that, and an exception rolls everything back.",
          "This place is sometimes called a **unit of work**. Calls to foreign services do not belong inside: whoever waits three seconds for the payment service with an open transaction holds locks that long. Write first, commit, then call, or note the call in a table that a worker empties. And reading routes need no commit at all. If a service calls another one, both work in the same session; which one commits must be clear from the name or the layer."],
      c: ["key","One action, one transaction, one place that commits. Nothing foreign inside."], on: ["layer"], o: {"mem":{"l":"One transaction","c":["seat + invoice + voucher","all or nothing","lower layers only flush()"],"hl":[2]}},
      f: [["layer","mem","good","all or nothing"]], note: "with session.begin(): book(session, …); charge_voucher(session, …)", m: ["seat + invoice + voucher","all or nothing","lower layers only flush()"], hub: [["sql","acid"]] },
    { tag: "THEORY", n: "Events", h: "How do topics talk without knowing each other?", 
      p: ["After a booking a mail goes out, statistics count, points are credited. If `bookings` calls all three, it knows half of the application, and each new wish changes the heart of it. Turned round: `bookings` announces `Booked(id=7)`, and who is interested has registered. A small dict from type to functions is enough for that. `create_app` connects the two sides, so the dependency is visible in one place.",
          "The decisive question is **when**. If the listeners run within the transaction, an error in the statistics makes the booking fail. If they run after it, they may get lost when the process dies in between. For unimportant things that is all right. For important ones, such as an invoice, write the event into a table within the same transaction, the **outbox**, and let a worker deliver it. It may then come twice, so listeners must cope with that. And do not overdo it: a call is easier to read than an event."],
      c: ["key","Events turn the direction round. Important ones go through an outbox table, not only through memory."], on: ["change"], o: {"mem":{"l":"Events","c":["bookings → Booked → mail, points, statistics","bookings knows none of them","a new listener: one line"],"hl":[2]}},
      f: [["change","mem","good","bookings knows none of them"]], note: "events.on(Booked, send_ticket)", m: ["bookings → Booked → mail, points, statistics","bookings knows none of them","a new listener: one line"], hub: [["rest","webhooks"]] },
    { tag: "CASE", n: "Versions", h: "How does v2 come without a second application?", 
      p: ["Add fields, add routes, add optional parameters: that is allowed at any time and needs no version. A new version is needed if something disappears or gets another meaning. Then only the **outermost** layer is doubled: `bookings/v1.py` and `bookings/v2.py` with their own models, and both call the same service. If the services were doubled too, you would have to repair every mistake twice.",
          "The old version is a translation: v1 takes the old form, calls the service of today, and turns the result back into the old form. Announce the end early: `deprecated=True` in the documentation, the headers `Deprecation` and `Sunset` in each answer, and a counter of who still uses it. Without the counter you will never dare to switch it off. A test keeps a saved `openapi.json` for v1, which must not change any more. More than two versions at the same time are a sign that nobody switches off."],
      c: ["key","Double only the edge: routes and models. The services exist once, in the state of today."], on: ["change"], o: {"mem":{"l":"Versions","c":["v1.py and v2.py","same service, two translations","counter + Sunset, then away"],"hl":[2]}},
      f: [["change","mem","good","same service, two translations"]], note: "app.include_router(v1.router, prefix=\"/v1\", deprecated=True)", m: ["v1.py and v2.py","same service, two translations","counter + Sunset, then away"], hub: [["fast","versioning-docs"]] },
    { tag: "CASE", n: "Guarded lines", h: "Who sees to it that the order lasts?", 
      p: ["An order that stands only in the wiki lasts three months. So write tests for it. A small one reads all files with `ast` and checks the imports: no `fastapi` in services, nobody imports the inside of another package, no circles. The second program shows it in forty lines; `import-linter` does the same with a configuration file. When it turns red, the message explains the rule, and nobody has to say it in the review.",
          "Three other tests pay off as well. `create_app` with test settings must work without network. Every route either has a login or stands on a short list of public ones, checked over `app.routes`. And `openapi.json` in Git equals the current one. All run in milliseconds. For an old application begin with a list of the exceptions of today which may only get shorter: so you do not have to repair everything before the first rule holds."],
      c: ["key","A rule that no test checks does not exist. For old code: a list of exceptions that only shrinks."], on: ["pack"], o: {"mem":{"l":"Guarded lines","c":["import fastapi in bookings/service.py","test red, with a reason","not a discussion in the review"],"hl":[2]}},
      f: [["pack","mem","good","test red, with a reason"]], note: "assert violations(source) <= KNOWN_EXCEPTIONS", m: ["import fastapi in bookings/service.py","test red, with a reason","not a discussion in the review"] },
    { tag: "TRADE-OFF", n: "One or many?", h: "When do you split into several services?", 
      p: ["An application with clear packages, one database and one deployment is called a **modular monolith**. A call between topics is a function call: fast, within a transaction, found by the editor. If each topic becomes a service of its own, the call becomes a request that can fail, take long or arrive twice; the transaction is gone, and for each feature two deployments must fit together. Whoever does this without clear lines has a **distributed** knot instead of a local one.",
          "There are good reasons nevertheless: a part needs a completely different size, such as video; another language; a team of its own that wants to deliver without asking; a stricter protection, for instance for card data. Then packages with a door are the best preparation, for the cut already exists. With three people and two hundred routes a monolith is nearly always right. Say it in the interview as well: first the lines, then, perhaps, the network."],
      c: ["key","First clear packages in one application. Split only for a reason that you can name."], on: ["change"], o: {"mem":{"l":"One or many?","c":["function call","request: slow, may fail, no common transaction","reason: size, team, protection"],"hl":[2]}},
      f: [["change","mem","good","request: slow, may fail, no common transaction"]], note: "modular monolith → one service taken out → …", m: ["function call","request: slow, may fail, no common transaction","reason: size, team, protection"] },
    { tag: "RECAP", n: "Lines", h: "What do you take along?", 
      p: ["Packages by topic with a door. In them route, service, data, imports only downwards. `create_app(settings)` builds everything, and at import nothing happens. Settings are checked at the start. Services raise errors of the domain, one handler translates them. One action, one transaction. Topics talk by calls in one direction and by events in the other. Versions double only the edge. Tests guard the lines.",
          "Begin small: one file up to ten routes, then packages, then the factory as soon as tests hurt. Do not begin with all of it, for empty layers are a burden too. If you are asked in an interview how you would build a large FastAPI application, tell this order together with the pain that each line takes away. The last lesson of this module looks beyond the fence: which other frameworks there are, and by which criteria one chooses."],
      c: ["key","Each line answers a pain. Draw it when the pain begins, not years later."], on: ["pack"], o: {"mem":{"l":"Lines","c":["topic, layer, factory, settings, errors, events, versions","seven lines","tests guard them"],"hl":[2]}},
      f: [["pack","mem","good","seven lines"]], note: "small: main.py → packages → factory → rules as tests", m: ["topic, layer, factory, settings, errors, events, versions","seven lines","tests guard them"],
      table: [["Pain","Line","Place"],["change touches everything","package by topic","bookings/"],["cannot be tested","factory, services without HTTP","create_app(settings)"],["KeyError at night","settings at the start","core/settings.py"],["400 here, 409 there","domain errors + one handler","core/errors.py"],["half bookings","one transaction","service or route"],["heart knows everybody","events, outbox","core/events.py"],["old clients","double the edge","v1.py, v2.py"]] },
  ],
  code: { title: 'PYTHON', name: "theatre.py", lib: "FastAPI 0.168", src: `# A whole application in small: factory, topics, errors, events, versions
import warnings; warnings.simplefilter("ignore")
from collections import defaultdict
from contextlib import asynccontextmanager
from dataclasses import dataclass, field
from typing import Annotated
from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient
from pydantic import BaseModel

# ── core ──
class DomainError(Exception):
    code, status_hint = "error", "conflict"
    def __init__(self, **values): self.values = values
class Events:
    def __init__(self): self.listeners = defaultdict(list)
    def on(self, kind, f): self.listeners[kind].append(f)
    def publish(self, event):
        for f in self.listeners[type(event)]: f(event)
@dataclass(frozen=True)
class Settings: send_mails: bool = False; seats: int = 3

# ── bookings/service.py: no FastAPI in here ──
class SeatTaken(DomainError): code = "seat_taken"
class NoSuchSeat(DomainError): code, status_hint = "no_such_seat", "missing"
@dataclass(frozen=True)
class Booked: seat: int; by: str
@dataclass
class Bookings:
    settings: Settings; events: Events; seats: dict = field(default_factory=dict)
    def book(self, seat, by):
        if not 1 <= seat <= self.settings.seats: raise NoSuchSeat(seat=seat)
        if seat in self.seats: raise SeatTaken(seat=seat)
        self.seats[seat] = by; self.events.publish(Booked(seat, by)); return Booked(seat, by)

# ── bookings/routes: v1 and v2 translate, the service exists once ──
def bookings(request: Request) -> Bookings: return request.app.state.bookings
Service = Annotated[Bookings, Depends(bookings)]
def user(x_user: Annotated[str | None, Header()] = None):
    if not x_user: raise HTTPException(401)
    return x_user
User = Annotated[str, Depends(user)]
class InV1(BaseModel): seat_no: int
class InV2(BaseModel): seat: int
v1, v2 = (APIRouter(prefix="/bookings", tags=["bookings"], dependencies=[Depends(user)]) for _ in range(2))
@v1.post("")
def create_v1(data: InV1, service: Service, who: User): return {"seat_no": service.book(data.seat_no, who).seat, "status": "OK"}
@v2.post("", status_code=201)
def create(data: InV2, service: Service, who: User): return service.book(data.seat, who)

# ── main.py ──
STATUS = {"conflict": 409, "missing": 404}
def create_app(settings: Settings) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app): app.state.log.append("open"); yield; app.state.log.append("close")
    app = FastAPI(lifespan=lifespan, generate_unique_id_function=lambda r: f"{r.tags[0] if r.tags else 'app'}_{r.name}")
    app.state.log, events = [], Events(); app.state.bookings = Bookings(settings, events)
    events.on(Booked, lambda e: app.state.log.append(f"points for {e.by}"))
    if settings.send_mails: events.on(Booked, lambda e: app.state.log.append(f"mail to {e.by}"))
    @app.exception_handler(DomainError)
    def domain(request, e): return JSONResponse({"code": e.code, "values": e.values}, STATUS[e.status_hint])
    @app.exception_handler(RequestValidationError)
    def invalid(request, e): return JSONResponse({"code": "invalid", "values": {".".join(map(str, x["loc"])): x["type"] for x in e.errors()}}, 422)
    app.include_router(v1, prefix="/v1", deprecated=True); app.include_router(v2, prefix="/v2")
    return app

app = create_app(Settings(send_mails=True)); print("after import and factory:", app.state.log)
with TestClient(app, headers={"x-user": "Ada"}) as c:
    for path, data in (("/v2/bookings", {"seat": 1}), ("/v1/bookings", {"seat_no": 1}), ("/v1/bookings", {"seat_no": 2}), ("/v2/bookings", {"seat": 9}), ("/v2/bookings", {"sea": 1})):
        r = c.post(path, json=data); print(path, data, "→", r.status_code, r.json())
    print("without login:", c.post("/v2/bookings", json={"seat": 3}, headers={"x-user": ""}).status_code)
print("log:", app.state.log)
other = create_app(Settings(seats=1)); print("a fresh app for the next test:", other.state.bookings.seats, other.state.log)
for path, methods in app.openapi()["paths"].items(): print("  ", path, [(m["operationId"], m.get("deprecated", False)) for m in methods.values()])`, out: `after import and factory: []
/v2/bookings {'seat': 1} → 201 {'seat': 1, 'by': 'Ada'}
/v1/bookings {'seat_no': 1} → 409 {'code': 'seat_taken', 'values': {'seat': 1}}
/v1/bookings {'seat_no': 2} → 200 {'seat_no': 2, 'status': 'OK'}
/v2/bookings {'seat': 9} → 404 {'code': 'no_such_seat', 'values': {'seat': 9}}
/v2/bookings {'sea': 1} → 422 {'code': 'invalid', 'values': {'body.seat': 'missing'}}
without login: 401
log: ['open', 'points for Ada', 'mail to Ada', 'points for Ada', 'mail to Ada', 'close']
a fresh app for the next test: {} []
   /v1/bookings [('bookings_create_v1', True)]
   /v2/bookings [('bookings_create', False)]
` },
  codes: [{ title: 'PYTHON', name: "guard.py", src: `# Two guards: imports between packages, and settings at the start (standard library)
import ast, re, types
from typing import Union, get_args, get_origin, get_type_hints

FILES = {                                                             # in reality: Path("app").rglob("*.py")
    "app.bookings":          "from app.bookings.service import book",
    "app.bookings.routes":   "from fastapi import APIRouter\\nfrom app.bookings.service import book",
    "app.bookings.service":  "from fastapi import HTTPException\\nfrom app.bookings.tables import Row\\nfrom app.core.events import publish\\nfrom app.payments import charge",
    "app.bookings.tables":   "import sqlalchemy",
    "app.payments":          "from app.payments.service import charge",
    "app.payments.service":  "def charge():\\n    from app.bookings.tables import Row",
    "app.core.events":       "import app.shows",
    "app.shows":             ""}
LAYER = {"routes": 3, "service": 2, "tables": 1}

def imports(source):
    for node in ast.walk(ast.parse(source)):                          # finds those hidden in functions as well
        if isinstance(node, ast.Import): yield from (a.name for a in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module: yield node.module
def topic(module): return ".".join(module.split(".")[:2])
def layer(module): return LAYER.get(module.split(".")[-1])

def violations(files):
    knows = {}
    for module, source in files.items():
        for target in imports(source):
            if layer(module) in (1, 2) and target.split(".")[0] == "fastapi": yield f"{module}: a service knows no HTTP ({target})"
            if not target.startswith("app."): continue
            if topic(target) == topic(module):
                if layer(module) and layer(target) and layer(target) > layer(module): yield f"{module}: upwards to {target}"
                continue
            knows.setdefault(topic(module), set()).add(topic(target))
            if topic(module) == "app.core": yield f"{module}: core must not know a topic ({target})"
            elif topic(target) != "app.core" and target != topic(target): yield f"{module}: past the door ({target})"
    def circles(at, path):
        for to in sorted(knows.get(at, ())):
            if to == path[0]: yield "circle: " + " → ".join((*path, to))
            elif to not in path and to > path[0]: yield from circles(to, (*path, to))
    for start in sorted(knows): yield from circles(start, (start,))
for v in violations(FILES): print(v)

class Secret(str):
    def __repr__(self): return "'***'"
    __str__ = __repr__
class SettingsError(Exception): pass
def load(cls, env):                                                   # what pydantic-settings does, in small
    values, errors = {}, []
    for name, kind in get_type_hints(cls).items():
        if get_origin(kind) in (Union, types.UnionType): kind = get_args(kind)[0]
        raw = env.get(name.upper())
        if raw is None:
            if hasattr(cls, name): values[name] = getattr(cls, name)
            else: errors.append(f"{name.upper()} is missing")
        elif kind is bool:
            if raw.lower() in ("1", "true", "yes", "0", "false", "no"): values[name] = raw.lower() in ("1", "true", "yes")
            else: errors.append(f"{name.upper()} is not a bool")
        else:
            try: values[name] = kind(raw)
            except ValueError: errors.append(f"{name.upper()} is not {kind.__name__}")
    if errors: raise SettingsError("; ".join(errors))                 # all at once, without the values
    s = cls(); s.__dict__.update(values); return s
class Settings: database_url: str; api_key: Secret; pool: int = 15; send_mails: bool = False; sentry: str | None = None
s = load(Settings, {"DATABASE_URL": "postgresql://db", "API_KEY": "s3cret", "SEND_MAILS": "yes"}); print(vars(s))
try: load(Settings, {"POOL": "many", "API_KEY": "x", "SEND_MAILS": "maybe"})
except SettingsError as e: print("does not start:", e)`, out: `app.bookings.service: a service knows no HTTP (fastapi)
app.payments.service: past the door (app.bookings.tables)
app.core.events: core must not know a topic (app.shows)
circle: app.bookings → app.payments → app.bookings
{'database_url': 'postgresql://db', 'api_key': '***', 'pool': 15, 'send_mails': True, 'sentry': None}
does not start: DATABASE_URL is missing; POOL is not int; SEND_MAILS is not a bool
` }, { title: 'PYTHON', name: "layout.py", norun: true, src: `# app/
#   main.py                 create_app(settings)
#   core/                   settings.py  db.py  errors.py  events.py
#   shows/                  __init__.py (the door)  routes.py  service.py  tables.py  schemas.py
#   bookings/               __init__.py  v1.py  v2.py  service.py  tables.py  events.py
#   payments/               __init__.py  routes.py  service.py  client.py
# tests/
#   test_structure.py       test_openapi.py  bookings/test_service.py  bookings/test_routes.py

# app/core/settings.py
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="THEATRE_", env_file=".env", secrets_dir="/run/secrets")
    database_url: PostgresDsn                                         # no default: without it nothing starts
    payment_key: SecretStr
    pool_size: Annotated[int, Field(gt=0, le=50)] = 15
    send_mails: bool = False                                          # a property, not the name of the environment

# app/main.py
def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings()
    app = FastAPI(title="Lantern Theatre", lifespan=make_lifespan(settings), generate_unique_id_function=operation_name)
    app.add_middleware(RequestIdMiddleware)
    install_error_handlers(app)
    app.include_router(shows.router)
    app.include_router(bookings_v1.router, prefix="/v1", deprecated=True, dependencies=[Depends(count_old_clients)])
    app.include_router(bookings_v2.router, prefix="/v2")
    app.include_router(admin.router, prefix="/admin", dependencies=[Depends(require_staff)])
    events.on(Booked, mails.send_ticket); events.on(Booked, points.credit)
    return app
# uvicorn app.main:create_app --factory --workers 4

# app/bookings/service.py
def book(session: Session, *, show_id: int, seat: str, by: User) -> Booking:
    with session.begin():                                             # one action, one transaction
        booking = tables.take_seat(session, show_id, seat, by.id)     # raises SeatTaken
        outbox.add(session, Booked(booking.id))                       # in the same transaction
    return booking` }],
  quiz: [["A service must report that a seat is taken. What does it raise?",["HTTPException(409)","SeatTaken, an error of the domain","A RequestValidationError"],1,"The service also runs without HTTP. One handler at the edge turns the error into 409."],["bookings imports payments and payments imports bookings. What really helps?",["Move one import into a function","Turn one direction round, by an event or an argument","Put both into one file"],1,"An import within a function only hides the knot."],["What is doubled for version 2 of the interface?",["The whole application","Services and tables","Only routes and models at the edge"],2,"Both versions call the same service of today."]],
  cheat: ["Packages by topic (`bookings/`), not by kind (`routers/`, `models/`). Door: `__init__.py`; the rest is private.","Imports only downwards: route → service → data. No HTTP in the service. No circles: third package, argument or event.","`create_app(settings)` + `lifespan`; `uvicorn app.main:create_app --factory`. Register everything before the first request.","Dependencies: app → include_router → router → route. `mount` = foreign application.","Settings checked at the start, all errors at once, `SecretStr`, properties instead of the name of the environment.","`DomainError` with a code → one exception handler. One action, one transaction, one place that commits.","Events turn the direction round; important ones through an outbox table. Versions double only the edge.","Guard lines by tests: imports, login on each route, saved `openapi.json`. First a modular monolith."],
}),
/* == end fastapi-large-apps == */
/* == pydantic-core-deep == */
'pydantic-core-deep': lesson({
  min: 36,
  learn: ["Explain how a class becomes a checker in Rust","Predict what lax and strict mode accept","Put before, after and wrap validators in the right order","Choose the right union and get readable errors","Control what goes out with serialisers","Find what really costs time and avoid it"],
  met: ["Input", "Operation", "Result"],
  boxes: [["schema","Core schema","file","the building plan"],["valid","Validator","shield","from raw to checked"],["ser","Serialiser","send","from object to JSON"],["speed","Speed","gauge","Rust, reuse, JSON"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A class, two machines", h: "What does Pydantic make of six lines?", 
      p: ["`class Seat(BaseModel)` with `row: str` and `n: int`. You write a description, and afterwards `Seat(row=\"C\", n=\"4\")` turns the text into a number, and wrong data gives an exact error. Between the two lies a compiler. Pydantic reads the annotations when the class is made, writes a building plan from them, the **core schema**, and gives it to `pydantic-core`, a library in Rust. That builds two machines from it: a **validator** for the way in and a **serialiser** for the way out.",
          "In the FastAPI course you have used models, fields and validators. Now it is about the questions that come later. Why does `\"5\"` become 5, but `5.5` an error? In which order do four validators run? Why does a field of a subclass vanish in the answer? And why does a trick that everybody recommends for speed make things slower? Whoever knows the plan can answer all of them."],
      c: ["key","Annotations → core schema → a validator and a serialiser in Rust. All once, when the class is made."], on: ["schema"], o: {"mem":{"l":"A class, two machines","c":["class Seat: row: str, n: int","plan as a dict","two machines"],"hl":[2]}},
      f: [["schema","mem","good","plan as a dict"]], note: "Seat.__pydantic_core_schema__[\"type\"]   # 'model'", m: ["class Seat: row: str, n: int","plan as a dict","two machines"], hub: [["fast","pydantic-models"]] },
    { tag: "THEORY", n: "The plan", h: "What does a core schema look like?", 
      p: ["It is an ordinary nested dict: `{\"type\": \"model\", \"schema\": {\"type\": \"model-fields\", \"fields\": {\"n\": {\"type\": \"int\", \"gt\": 0}, …}}}`. Every type has its node, `list[int]` is a `list` node around an `int` node, `Field(gt=0)` is an entry in the node. Your own functions appear as nodes too, wrapped round others. Rust turns the tree into a tree of small checkers and no longer needs Python for it, except where a function of yours stands.",
          "From this follow three practical things. Making a class is expensive, checking is cheap. So never build models or a `TypeAdapter` within a function that runs often. Second: what Rust can say, you should say in Rust: `Field(gt=0)` is faster than a function with `if v <= 0`. Third: a model that refers to a class not yet defined has an incomplete plan. Pydantic completes it with the first use, or you call `model_rebuild()`."],
      c: ["key","The plan is a tree of nodes. Rust carries it out, and only your own functions lead back to Python."], on: ["schema"], o: {"mem":{"l":"The plan","c":["Annotated[int, Field(gt=0)]","{\"type\": \"int\", \"gt\": 0}","no Python call while checking"],"hl":[2]}},
      f: [["schema","mem","good","{\"type\": \"int\", \"gt\": 0}"]], note: "ADAPTER = TypeAdapter(list[Seat])   # once, at the top of the module", m: ["Annotated[int, Field(gt=0)]","{\"type\": \"int\", \"gt\": 0}","no Python call while checking"] },
    { tag: "CONCEPT", n: "Lax and strict", h: "Why does \"5\" pass and 5.5 not?", 
      p: ["In the normal, **lax** mode Pydantic converts when nothing is lost. `\"5\"`, `5.0` and even `True` become the integer 5 or 1. `5.5` is refused, since half a seat would vanish. The other way round it is severe: a number does not become a text, for `str` wants a `str`. That suits the web, where a query and a form consist only of texts. **Strict** mode accepts only the type itself.",
          "Strict is right where the other side can send real types: JSON from another service, messages in a queue, sums of money. There `\"5\"` is a sign that somebody has made a mistake. You can switch it on for a call, a model or a single field. With JSON, strict mode knows that this format has few types: a date may be a text there, since JSON has no date, but the same text from Python is refused. `bool` as a number is the trap most often found by strict mode."],
      c: ["key","Lax converts as long as nothing is lost. Strict accepts only the type itself."], on: ["valid"], o: {"mem":{"l":"Lax and strict","c":["\"5\" → 5, True → 1, 5.5 → error","strict: all three errors","lax for forms, strict for machines"],"hl":[2]}},
      f: [["valid","mem","good","strict: all three errors"]], note: "n: Annotated[int, Field(strict=True)]", m: ["\"5\" → 5, True → 1, 5.5 → error","strict: all three errors","lax for forms, strict for machines"] },
    { tag: "THEORY", n: "Validators", h: "In which order do they run?", 
      p: ["A **before** validator gets the raw value, before the type is checked: cut off spaces, turn `\"\"` into `None`. An **after** validator gets the finished value: `v` is really an `int` and you can calculate. A **wrap** validator gets the value and a function `handler`, and decides itself when the normal check runs, or whether at all. A **plain** one replaces the check entirely. Prefer after: it is the safest, because the type is certain.",
          "With `Annotated` the order looks strange, but follows from the building: each entry is put **around** the ones before. So before validators run from right to left, after validators from left to right. For the whole model there is `model_validator`: with `mode=\"after\"` you see all fields and can compare them, for instance `start < end`. Raise a `ValueError`, not a `ValidationError`; Pydantic packs it into the list with the place. An `assert` works as well, but vanishes with `python -O`."],
      c: ["key","Before gets raw data, after gets the finished type. In `Annotated` they lie around each other like the layers of an onion."], on: ["valid"], o: {"mem":{"l":"Validators","c":["Annotated[int, B1, B2, A1, A2]","B2, B1, int, A1, A2","from outside in and out again"],"hl":[2]}},
      f: [["valid","mem","good","B2, B1, int, A1, A2"]], note: "Row = Annotated[str, BeforeValidator(str.strip), AfterValidator(str.upper)]", m: ["Annotated[int, B1, B2, A1, A2]","B2, B1, int, A1, A2","from outside in and out again"], hub: [["fast","pydantic-advanced"]] },
    { tag: "CONCEPT", n: "Rules as types", h: "Where do you write a rule only once?", 
      p: ["A `field_validator` in a class holds for this class. The same rule in four models means four copies. Better is a type: `SeatCode = Annotated[str, AfterValidator(check_seat)]`. It can be used in models, in the signature of a route, in a `TypeAdapter`, and inside a `list`. With it goes the documentation: `Field(description=…, examples=[…])` in the same `Annotated` appears in the JSON Schema everywhere.",
          "For a class of your own that is no model, such as `Money`, there is `__get_pydantic_core_schema__`. There you say with a few nodes how it is built from raw data and how it goes out. That sounds more than it is: usually three lines are enough. If the class belongs to somebody else, write the same as an annotation beside it. Do not use `arbitrary_types_allowed=True` as the first way out: then Pydantic only checks with `isinstance` and can neither read nor write JSON."],
      c: ["key","Write a rule as a named type. Then it holds in models, routes and lists."], on: ["valid"], o: {"mem":{"l":"Rules as types","c":["four models with the same validator","one type SeatCode","one place to change"],"hl":[2]}},
      f: [["valid","mem","good","one type SeatCode"]], note: "SeatCode = Annotated[str, AfterValidator(check_seat), Field(examples=[\"C4\"])]", m: ["four models with the same validator","one type SeatCode","one place to change"] },
    { tag: "PROBLEM", n: "Unions", h: "Which type wins?", 
      p: ["With `int | str` Pydantic tries all members and takes the **best** match, not the first: `\"5\"` stays a text, `5` stays a number. That is called smart mode. It is pleasant with simple types, and unpleasant with models. For `Cat | Dog | …` with twelve members each error is reported for **all** twelve: forty lines, of which one is meant. And every check costs twelve attempts.",
          "Therefore tell Pydantic how to distinguish them. With `Field(discriminator=\"kind\")` it reads one field first, goes directly to the right model, and reports only its errors. In the OpenAPI schema the same information appears, and generated clients can use it. The field must be a `Literal` with a fixed value in each model. If there is no such field, `Discriminator(function)` with `Tag` helps. An unknown value gives one clear error that lists the permitted ones."],
      c: ["warn","Without a discriminator an error is reported for every member of the union."], bad: ["valid"], o: {"mem":{"l":"Unions","c":["12 models, one wrong field","40 messages, 12 attempts","with a discriminator: 1 message, 1 attempt"],"hl":[2]}},
      f: [["valid","mem","bad","40 messages, 12 attempts"]], note: "Event = Annotated[Booked | Cancelled, Field(discriminator=\"kind\")]", m: ["12 models, one wrong field","40 messages, 12 attempts","with a discriminator: 1 message, 1 attempt"] },
    { tag: "CONCEPT", n: "Nothing sent, or null?", h: "How do you change only one field?", 
      p: ["For a PATCH it makes a difference whether the client sent `note: null` or left out `note`. Both give `None` if the default is `None`. A model remembers it: `model_fields_set` contains the names that were really there, and `model_dump(exclude_unset=True)` gives only those. That is the usual way for partial changes: dump only what was set and write it to the row. Calculated fields come along in it, so a model for changes should have none.",
          "Two notes on defaults. Pydantic **copies** changeable defaults such as `[]` for each object, so the old trap of functions does not exist here. And a default is **not checked**: `n: int = \"x\"` goes unnoticed until somebody uses it, except with `validate_default=True`. Assignments later, `seat.n = \"x\"`, are not checked either, unless `validate_assignment=True` is set. Whoever wants certainty makes objects unchangeable with `frozen=True`."],
      c: ["key","`exclude_unset=True` gives only what was sent. Defaults and assignments are not checked by themselves."], on: ["valid"], o: {"mem":{"l":"Nothing sent, or null?","c":["{\"note\": null} · {}","{\"note\": None} · {}","delete or leave alone"],"hl":[2]}},
      f: [["valid","mem","good","{\"note\": None} · {}"]], note: "changes = data.model_dump(exclude_unset=True)", m: ["{\"note\": null} · {}","{\"note\": None} · {}","delete or leave alone"] },
    { tag: "THEORY", n: "The way out", h: "Who decides what the JSON looks like?", 
      p: ["`model_dump()` gives a dict with Python objects, `model_dump(mode=\"json\")` one with only JSON types, `model_dump_json()` writes the text directly in Rust. A `Decimal` becomes a text, so that no cent is lost; a `datetime` becomes ISO text. With `field_serializer` you change one field, with `model_serializer` the whole, with `computed_field` you add something calculated. `when_used=\"json\"` leaves the Python dict as it is.",
          "There is a surprise with subclasses. If a field is declared as `Person` and contains a `Staff` object, only the fields of `Person` go out. That is intended: the **declared** type decides, so that a field `salary` does not slip into an answer. If you want all, say so with `SerializeAsAny[Person]`. Names are a separate matter: `alias` counts on the way in and, with `by_alias=True`, on the way out. FastAPI sets that by itself."],
      c: ["key","The declared type decides what goes out, not the actual object. That protects secrets."], on: ["ser"], o: {"mem":{"l":"The way out","c":["field: Person, object: Staff(salary=…)","only the fields of Person","SerializeAsAny for all"],"hl":[2]}},
      f: [["ser","mem","good","only the fields of Person"]], note: "model_config = ConfigDict(alias_generator=to_camel, validate_by_name=True)", m: ["field: Person, object: Staff(salary=…)","only the fields of Person","SerializeAsAny for all"] },
    { tag: "PROBLEM", n: "The fast trick", h: "Why is model_construct slower?", 
      p: ["It stands in many tips: `model_construct()` leaves out the check, so it must be faster. Measure it: 1,000 seats from JSON take 0.7 milliseconds with `validate_json`, and 2.4 with `model_construct`. The check runs in Rust, but `model_construct` is a Python function that goes through the fields one after the other. So you get unchecked data and pay three times as much for it. It has its place in tests which need broken objects on purpose.",
          "What really helps: `validate_json(text)` rather than `json.loads` and then checking; one `TypeAdapter(list[Seat])` for the whole list instead of a loop in Python; the adapter at the top of the module; `dump_json` instead of `json.dumps(model_dump())`, about three times as fast. And as few functions of your own as possible in fields that occur a hundred thousand times, because each one leads from Rust to Python and back."],
      c: ["warn","`model_construct` is unchecked **and** slower. The check in Rust is not your problem."], bad: ["speed"], o: {"mem":{"l":"The fast trick","c":["validate_json 0.7 ms · construct 2.4 ms","1,000 small models","measure before you believe tips"],"hl":[2]}},
      f: [["speed","mem","bad","1,000 small models"]], note: "SEATS = TypeAdapter(list[Seat]); SEATS.validate_json(raw)", m: ["validate_json 0.7 ms · construct 2.4 ms","1,000 small models","measure before you believe tips"], hub: [["fast","profiling-load"]] },
    { tag: "CONCEPT", n: "Errors for people", h: "How does an error reach the form?", 
      p: ["A `ValidationError` contains a list, and each entry has five parts: `type` for the program, `loc` for the place, `msg` for people, `input` for the search, `ctx` with the limits. Clients should decide by `type`, never by `msg`: the wording changes between versions, and it is English. If you translate, do it with `type` and `ctx`. For your own rules raise `PydanticCustomError(\"seat_taken\", \"Seat {seat} is taken\", {\"seat\": \"C4\"})`; then they have a type too.",
          "Take care with `input`: it contains what was sent, thus perhaps a password. In logs and answers `e.errors(include_input=False)` keeps it out, and `hide_input_in_errors=True` in the configuration also for the text of the exception. And do not use Pydantic for rules that need a database. Whether a seat is free may have changed one moment later; that belongs in the service, within a transaction."],
      c: ["key","Clients decide by `type`, people read `msg`. The input may be a secret."], on: ["valid"], o: {"mem":{"l":"Errors for people","c":["{\"type\": \"greater_than\", \"loc\": [\"n\"], \"ctx\": {\"gt\": 0}}","translate from type and ctx","not from msg"],"hl":[2]}},
      f: [["valid","mem","good","translate from type and ctx"]], note: "e.errors(include_input=False, include_url=False)", m: ["{\"type\": \"greater_than\", \"loc\": [\"n\"], \"ctx\": {\"gt\": 0}}","translate from type and ctx","not from msg"] },
    { tag: "CASE", n: "Models for borders", h: "Where do Pydantic models belong?", 
      p: ["Pydantic checks what comes **from outside**: requests, files, answers of other services, settings, messages. Inside, where your own code makes the objects, a `dataclass` is lighter and has the same clarity, since nothing has to be checked twice. A model as input, a second one as output, and a row of the database in between: three classes, because they change for different reasons. One class for all leads to a `password_hash` in the answer.",
          "What they have in common goes into a small base class, `ShowBase`, from which `ShowIn` and `ShowOut` inherit. `from_attributes=True` reads the values from an object of the ORM; mind that a relation is loaded there too, one query for each row, if it was not loaded before. The base class of the project is also the place for settings: `extra=\"forbid\"` for input, so that a typing mistake is noticed, and the names in camelCase."],
      c: ["key","Check at the border, plain classes inside. Input, output and row are three things."], on: ["schema"], o: {"mem":{"l":"Models for borders","c":["ShowIn → services.create(...) → Show (row) → ShowOut","each changes for its own reason","no secret goes out"],"hl":[2]}},
      f: [["schema","mem","good","each changes for its own reason"]], note: "class ShowOut(ShowBase): model_config = ConfigDict(from_attributes=True)", m: ["ShowIn → services.create(...) → Show (row) → ShowOut","each changes for its own reason","no secret goes out"], hub: [["fast","settings-environments"]] },
    { tag: "TRADE-OFF", n: "Alternatives", h: "When is something else better?", 
      p: ["**msgspec** is smaller and often several times faster for JSON, but has fewer converters, no `before` or `wrap`, and FastAPI does not use it for its models. It is right for a service that does little else than read messages. **attrs** with `cattrs` separates the class from the conversion: good for inner models, more to write for the web. **dataclasses** need no package and check nothing. `TypedDict` with a `TypeAdapter` gives checked dicts without making objects, and that saves much time for large lists.",
          "For most applications the question does not arise: Pydantic brings documentation, FastAPI, settings and editors along. If a profile really shows it at the top, first look at the amount of data, then at validators of your own, then at `TypedDict` for this one route. Keep the version in mind: minor versions change messages and corners, V1 is at its end, and the version of `pydantic-core` belongs exactly to that of `pydantic`."],
      c: ["key","Stay with Pydantic until a profile says otherwise. Then change the one place."], on: ["speed"], o: {"mem":{"l":"Alternatives","c":["100,000 rows per answer","TypedDict or less data","not another framework"],"hl":[2]}},
      f: [["speed","mem","good","TypedDict or less data"]], note: "class SeatRow(TypedDict): row: str; n: int", m: ["100,000 rows per answer","TypedDict or less data","not another framework"] },
    { tag: "RECAP", n: "Plan and machines", h: "What do you take along?", 
      p: ["A class is translated once into a core schema, and Rust builds a validator and a serialiser from it. Lax converts without loss, strict accepts only the type itself. Before validators see raw data, after validators finished values, and around each other they lie like onion layers. Unions need a discriminator, partial changes need `exclude_unset`. On the way out the declared type decides.",
          "For speed only a few sentences count: build once, hand over JSON as text, whole lists at once, rules as `Field` rather than as functions, and measure before you use a trick. And the architecture: models stand at the borders, inside there are ordinary classes. The next lesson leaves the data and goes to time: what happens if you write `def`, what if you write `async def`, and why a single wrong line can stop all requests."],
      c: ["key","Build once, check at the border, let Rust do the work, and let the declared type decide."], on: ["schema"], o: {"mem":{"l":"Plan and machines","c":["raw → validator → object → serialiser → JSON","one plan for both ways","made when the class is made"],"hl":[2]}},
      f: [["schema","mem","good","one plan for both ways"]], note: "annotations → core schema → SchemaValidator + SchemaSerializer", m: ["raw → validator → object → serialiser → JSON","one plan for both ways","made when the class is made"],
      table: [["Task","Tool","Trap"],["convert or refuse","lax, strict","True becomes 1"],["a rule for a value","Annotated + AfterValidator","before gets raw data"],["several fields","model_validator(mode=\"after\")","order of the fields"],["several models","discriminator","errors of all members"],["partial change","exclude_unset=True","null is not “missing”"],["output","declared type, serialisers","fields of a subclass vanish"],["speed","validate_json, TypeAdapter once","model_construct is slower"]] },
  ],
  code: { title: 'PYTHON', name: "inside.py", lib: "Pydantic 2.14", src: `# The plan, both modes, the order of validators, unions and the way out
import json, timeit
from decimal import Decimal
from typing import Annotated, Literal
from pydantic import (AfterValidator, BaseModel, BeforeValidator, ConfigDict, Field, SerializeAsAny, TypeAdapter,
                      ValidationError, WrapValidator, computed_field, field_serializer, model_validator)
from pydantic_core import PydanticCustomError, core_schema

class Seat(BaseModel): row: Annotated[str, Field(max_length=2)]; n: Annotated[int, Field(gt=0)] = 1
plan = Seat.__pydantic_core_schema__
print("plan:", plan["type"], "→", {k: v["schema"] for k, v in plan["schema"]["fields"].items()})
print("machines:", type(Seat.__pydantic_validator__).__name__, type(Seat.__pydantic_serializer__).__name__)

def attempt(f, *a, **k):
    try: return f(*a, **k)
    except ValidationError as e: return [(x["type"], ".".join(map(str, x["loc"]))) for x in e.errors()]
number = TypeAdapter(int)
for v in ("5", 5.0, True, 5.5): print(f"   {v!r:5} lax {attempt(number.validate_python, v)}  strict {attempt(number.validate_python, v, strict=True)}")

log = []
def see(name):
    def f(v): log.append(f"{name}={v!r}"); return v
    return f
def around(v, handler): log.append("wrap("); out = handler(v); log.append(")"); return out
TypeAdapter(Annotated[int, BeforeValidator(see("B1")), BeforeValidator(see("B2")), AfterValidator(see("A1")), WrapValidator(around), AfterValidator(see("A2"))]).validate_python("5")
print("order:", *log)

class Booked(BaseModel): kind: Literal["booked"]; seat: str; price: int
class Cancelled(BaseModel): kind: Literal["cancelled"]; reason: str
wrong = {"kind": "cancelled"}
print("plain union:  ", attempt(TypeAdapter(Booked | Cancelled).validate_python, wrong))
print("discriminator:", attempt(TypeAdapter(Annotated[Booked | Cancelled, Field(discriminator="kind")]).validate_python, wrong))

class Person(BaseModel): name: str
class Staff(Person): salary: int
class Show(BaseModel):
    model_config = ConfigDict(extra="forbid", validate_assignment=True)
    title: str; price: Decimal = Decimal("12.50"); note: str | None = None; tags: list[str] = []
    lead: Person | None = None; anyone: SerializeAsAny[Person] | None = None
    @computed_field
    @property
    def long(self) -> bool: return len(self.title) > 10
    @field_serializer("title", when_used="json")
    def loud(self, v): return v.upper()
    @model_validator(mode="after")
    def free_needs_a_note(self):
        if self.price == 0 and not self.note: raise PydanticCustomError("free_without_note", "{title} is free, say why", {"title": self.title})
        return self
ada = Staff(name="Ada", salary=5); s = Show(title="Hamlet", lead=ada, anyone=ada)
print("python:", s.model_dump(include={"title", "price", "lead"})); print("json:  ", s.model_dump_json(exclude={"tags", "note"}))
print("PATCH:", Show(title="X", note=None).model_dump(exclude_unset=True), Show(title="X").model_dump(exclude_unset=True), "| own lists:", Show(title="a").tags is not Show(title="b").tags)
print("errors:", attempt(Show, title="X", prise=3), attempt(setattr, s, "price", "x"), attempt(Show, title="X", price=0))

class Money:
    def __init__(self, cents): self.cents = cents
    @classmethod
    def __get_pydantic_core_schema__(cls, source, handler):
        return core_schema.no_info_after_validator_function(cls, core_schema.int_schema(ge=0), serialization=core_schema.plain_serializer_function_ser_schema(lambda m: m.cents))
m = TypeAdapter(Money); print("own class:", m.validate_json("1250").cents, m.dump_json(Money(5)), attempt(m.validate_python, -1))

data = [{"row": "C", "n": i + 1} for i in range(1000)]; raw = json.dumps(data); seats = TypeAdapter(list[Seat]); objects = seats.validate_json(raw)
ms = lambda f: min(timeit.repeat(f, number=5, repeat=7)) / 5 * 1000
print("model_construct slower than the check:", ms(lambda: [Seat.model_construct(**d) for d in data]) > 1.3 * ms(lambda: seats.validate_json(raw)))
print("dump_json faster than json.dumps:", ms(lambda: json.dumps(seats.dump_python(objects))) > 1.3 * ms(lambda: seats.dump_json(objects)))`, out: `plan: model → {'row': {'type': 'str', 'max_length': 2}, 'n': {'type': 'default', 'schema': {'type': 'int', 'gt': 0}, 'default': 1}}
machines: SchemaValidator SchemaSerializer
   '5'   lax 5  strict [('int_type', '')]
   5.0   lax 5  strict [('int_type', '')]
   True  lax 1  strict [('int_type', '')]
   5.5   lax [('int_from_float', '')]  strict [('int_type', '')]
order: wrap( B2='5' B1='5' A1=5 ) A2=5
plain union:   [('literal_error', 'Booked.kind'), ('missing', 'Booked.seat'), ('missing', 'Booked.price'), ('missing', 'Cancelled.reason')]
discriminator: [('missing', 'cancelled.reason')]
python: {'title': 'Hamlet', 'price': Decimal('12.50'), 'lead': {'name': 'Ada'}}
json:   {"title":"HAMLET","price":"12.50","lead":{"name":"Ada"},"anyone":{"name":"Ada","salary":5},"long":false}
PATCH: {'title': 'X', 'note': None, 'long': False} {'title': 'X', 'long': False} | own lists: True
errors: [('extra_forbidden', 'prise')] [('decimal_parsing', 'price')] [('free_without_note', '')]
own class: 1250 b'5' [('greater_than_equal', '')]
model_construct slower than the check: True
dump_json faster than json.dumps: True
` },
  codes: [{ title: 'PYTHON', name: "mini_core.py", src: `# Annotations → plan → checker, in 60 lines (standard library)
import types
from dataclasses import dataclass
from typing import Annotated, Literal, Union, get_args, get_origin, get_type_hints
class Invalid(ValueError):
    def __init__(self, errors): self.errors = errors; super().__init__(errors)
@dataclass(frozen=True)
class Gt: limit: int
@dataclass(frozen=True)
class Before: f: object
@dataclass(frozen=True)
class After: f: object

def plan(kind):                                                       # 1: description → dict
    origin, args = get_origin(kind), get_args(kind)
    if origin is Annotated:
        node = plan(args[0])
        for note in args[1:]:                                         # each one goes AROUND the previous
            if isinstance(note, Gt): node = {**node, "gt": note.limit}
            elif isinstance(note, Before): node = {"type": "before", "f": note.f, "inner": node}
            elif isinstance(note, After): node = {"type": "after", "f": note.f, "inner": node}
        return node
    if origin is list: return {"type": "list", "items": plan(args[0])}
    if origin is Literal: return {"type": "literal", "values": args}
    if origin in (Union, types.UnionType): return {"type": "union", "members": [plan(a) for a in args]}
    if kind in (int, str): return {"type": kind.__name__}
    return {"type": "model", "cls": kind, "fields": {n: (plan(t), n in vars(kind)) for n, t in get_type_hints(kind, include_extras=True).items()}}

def build(node):                                                      # 2: dict → function check(value, loc)
    match node:
        case {"type": "before", "f": f, "inner": inner}: run = build(inner); return lambda v, loc: run(f(v), loc)
        case {"type": "after", "f": f, "inner": inner}:
            run = build(inner)
            def after(v, loc):
                out = run(v, loc)
                try: return f(out)
                except ValueError as e: raise Invalid([(loc, str(e))]) from None
            return after
        case {"type": "int"}:
            def integer(v, loc):
                if isinstance(v, float) and v % 1: raise Invalid([(loc, "loses something")])
                try: out = int(v)
                except (TypeError, ValueError): raise Invalid([(loc, "not an int")]) from None
                if out <= node.get("gt", float("-inf")): raise Invalid([(loc, f"not > {node['gt']}")])
                return out
            return integer
        case {"type": "str"}: return lambda v, loc: v if isinstance(v, str) else fail(loc, "not a str")
        case {"type": "literal", "values": values}: return lambda v, loc: v if v in values else fail(loc, f"not in {values}")
        case {"type": "list", "items": items}: run = build(items); return lambda v, loc: collect(((i, run, x) for i, x in enumerate(v)), loc, lambda r: list(r.values()))
        case {"type": "union", "members": members}:
            runs = [build(m) for m in members]
            def union(v, loc):
                errors = []
                for r in runs:
                    try: return r(v, loc)
                    except Invalid as e: errors += e.errors
                raise Invalid(errors)
            return union
        case {"type": "model", "cls": cls, "fields": fields}:
            runs = {n: (build(f), has) for n, (f, has) in fields.items()}
            def make(r): o = object.__new__(cls); o.__dict__.update(r); return o
            missing = lambda v, loc: fail(loc, "missing")
            return lambda v, loc: collect([(n, r if n in v else missing, v.get(n)) for n, (r, has) in runs.items() if n in v or not has], loc, make)
def fail(loc, text): raise Invalid([(loc, text)])
def collect(parts, loc, make):                                        # all errors, not only the first
    good, errors = {}, []
    for name, run, value in parts:
        try: good[name] = run(value, (*loc, name))
        except Invalid as e: errors += e.errors
    if errors: raise Invalid(errors)
    return make(good)

class Seat: row: Annotated[str, Before(str.strip), After(str.upper)]; n: Annotated[int, Gt(0)] = 1
class Booking: kind: Literal["booked"]; seats: list[Seat]
print(plan(Annotated[int, Gt(0), Before(abs)]) == {"type": "before", "f": abs, "inner": {"type": "int", "gt": 0}}, plan(Seat)["fields"]["n"])
check = build(plan(Booking))
b = check({"kind": "booked", "seats": [{"row": " c ", "n": "4"}, {"row": "d"}]}, ()); print([(s.row, s.n) for s in b.seats])
for wrong in ({"kind": "x", "seats": [{"row": "a", "n": 0}, {"n": 2.5}]}, {}):
    try: check(wrong, ())
    except Invalid as e: print(e.errors)`, out: `True ({'type': 'int', 'gt': 0}, True)
[('C', 4), ('D', 1)]
[(('kind',), "not in ('booked',)"), (('seats', 0, 'n'), 'not > 0'), (('seats', 1, 'row'), 'missing'), (('seats', 1, 'n'), 'loses something')]
[(('kind',), 'missing'), (('seats',), 'missing')]
` }, { title: 'PYTHON', name: "models.py", norun: true, src: `# schemas/base.py: settings and types of the whole project
class ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, validate_by_name=True, from_attributes=True)
class ApiInput(ApiModel):
    model_config = ConfigDict(extra="forbid", hide_input_in_errors=True)          # is merged with that of the parent

SeatCode = Annotated[str, AfterValidator(check_seat), Field(examples=["C4"], description="Row and number")]
Cents = Annotated[int, Field(ge=0, strict=True)]

# schemas/shows.py: input, change and output are three things
class ShowIn(ApiInput): title: Annotated[str, Field(min_length=1, max_length=120)]; price: Cents
class ShowChange(ApiInput): title: str | None = None; note: str | None = None
class ShowOut(ApiModel): id: int; title: str; price: Cents; sold_out: bool

@router.patch("/shows/{show_id}")
def change(show_id: int, data: ShowChange, db: Db) -> ShowOut:
    show = get_or_404(db, Show, show_id)
    for name, value in data.model_dump(exclude_unset=True).items():               # only what was sent
        setattr(show, name, value)
    db.commit()
    return show

# messages.py: read directly from bytes, with one clear error for each message
Event = Annotated[Booked | Cancelled, Field(discriminator="kind")]
EVENTS = TypeAdapter(list[Event])                                                  # once
def read(raw: bytes) -> list[Event]: return EVENTS.validate_json(raw, strict=True)` }],
  quiz: [["In which order do Annotated[int, Before1, Before2, After1] run?",["Before1, Before2, int, After1","Before2, Before1, int, After1","After1, int, Before2, Before1"],1,"Each entry is put around the ones before, so the last before validator is the outermost."],["A field is declared as Person and holds a Staff object with salary. What does model_dump() give?",["All fields of Staff","Only the fields of Person","An error"],1,"The declared type decides. SerializeAsAny asks for all."],["What is usually the fastest way from JSON text to 1,000 checked objects?",["json.loads and model_construct","validate_json of a TypeAdapter made once","A loop with Model(**d)"],1,"Reading and checking happen in Rust, without a detour through Python dicts."]],
  cheat: ["Class → `__pydantic_core_schema__` (dict) → `SchemaValidator` + `SchemaSerializer` in Rust. Build once.","Lax converts without loss (`\"5\"`, `5.0`, `True`), strict only the type itself; JSON strict still allows dates as text.","`Annotated[T, B1, B2, A1, A2]`: B2, B1, T, A1, A2. Raise `ValueError` or `PydanticCustomError`.","Rule = named type: `SeatCode = Annotated[str, AfterValidator(f), Field(…)]`.","Union of models: `Field(discriminator=\"kind\")` with `Literal`. PATCH: `model_dump(exclude_unset=True)`.","Out: the declared type decides; `SerializeAsAny`, `field_serializer`, `computed_field`, `mode=\"json\"`.","Defaults and assignments are not checked by themselves. `extra=\"forbid\"` for input.","Speed: `validate_json`, `dump_json`, `TypeAdapter(list[M])` at the top, `Field` instead of functions; `model_construct` is slower."],
}),
/* == end pydantic-core-deep == */
/* == litestar-robyn-others == */
'litestar-robyn-others': lesson({
  min: 32,
  learn: ["Name criteria for a framework before comparing names","Describe Litestar and what it does differently from FastAPI","Judge what a Rust server such as Robyn really brings","Read benchmarks without being taken in","Keep your own code so free that a change stays possible","Give a reasoned recommendation in an interview"],
  met: ["Input", "Operation", "Result"],
  boxes: [["crit","Criteria","list","first what, then who"],["full","Ready-made","package","Django, Litestar"],["thin","Thin","layers","Starlette, Flask, FastAPI"],["num","Numbers","gauge","what benchmarks say"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "“Which framework is best?”", h: "Why is that the wrong question?", 
      p: ["Every few months a table goes round in which a new framework is ten times as fast as FastAPI. In the team somebody asks whether you should change. In the interview somebody asks why you took FastAPI. Whoever answers with taste, “it is modern”, loses in both cases. Whoever can name **criteria** and weigh them wins, even if the other person would have decided differently.",
          "So this lesson is no list of ten names. It looks at Litestar, Robyn and a few others, because by comparison you see what a framework really decides: how data are checked, how parts come together, how much is included, what it runs on. For the programs one remark: Litestar and Robyn are not installed in this course. You see their form as code to read, and small versions of your own show the idea behind them. Versions are of December 2026; look them up before you decide."],
      c: ["key","First criteria and weights, then names. A decision without a reason cannot be defended."], on: ["crit"], o: {"mem":{"l":"“Which framework is best?”","c":["“ten times as fast”","fast at what?","the question before the answer"],"hl":[2]}},
      f: [["crit","mem","good","fast at what?"]], note: "criterion → weight → evidence → decision", m: ["“ten times as fast”","fast at what?","the question before the answer"], hub: [["fast","first-app"]] },
    { tag: "THEORY", n: "Seven criteria", h: "What does a framework really decide?", 
      p: ["**What is included**: login, admin pages, ORM, tasks, or only routes? **Data**: which library checks them, and does documentation arise from it? **Structure**: does it prescribe one? **Running**: ASGI or WSGI, or a server of its own? These four are technical, and you can try them out in an afternoon. The other three decide more often, and are forgotten more often.",
          "**People**: does the team know it, do you find colleagues who know it, how many answers are there? **Life**: how many maintainers, how often a release, how are security holes dealt with, what happened with the last large version? **Way back**: how much of your code knows the framework, and what would leaving cost? Give each criterion a weight from your project before you look at the candidates. Afterwards you would, without noticing, choose the weights so that your favourite wins."],
      c: ["key","Included, data, structure, running, people, life, way back. Weigh them before you look at names."], on: ["crit"], o: {"mem":{"l":"Seven criteria","c":["weights after the choice","the favourite always wins","so write them down first"],"hl":[2]}},
      f: [["crit","mem","good","the favourite always wins"]], note: "score = sum(weight * points)", m: ["weights after the choice","the favourite always wins","so write them down first"] },
    { tag: "CONCEPT", n: "Litestar", h: "What does it do differently from FastAPI?", 
      p: ["Litestar stands closest to FastAPI: ASGI, type hints, OpenAPI from the signature. Formerly it was called Starlite and rested on Starlette; today it has a base of its own. It brings **more along**: controllers as classes, guards for permissions, stores for caches and sessions, response caching, plugins for SQLAlchemy. Settings such as dependencies, guards or headers can be given on **layers**, app, router, controller, handler, and the innermost wins.",
          "For data it relies on `msgspec`, which reads and writes JSON very fast, and also accepts Pydantic, attrs and dataclasses. Its **DTOs** derive an input or output form from a model: “everything but the id”. With that you save classes. Two things surprise people coming from FastAPI: a handler must say whether it is sync, and whether it should go into a thread (`sync_to_thread`); and dependencies are given by **name** in a dict instead of with `Depends` in the signature."],
      c: ["key","Litestar: like FastAPI, but with more included, layers for settings, DTOs and msgspec."], on: ["full"], o: {"mem":{"l":"Litestar","c":["dependencies={\"db\": provide_db}","parameter db in the handler","bound by name"],"hl":[2]}},
      f: [["full","mem","good","parameter db in the handler"]], note: "@get(\"/{show_id:int}\", guards=[staff], sync_to_thread=False)", m: ["dependencies={\"db\": provide_db}","parameter db in the handler","bound by name"] },
    { tag: "THEORY", n: "Bound by name", h: "How do the two ways of injecting differ?", 
      p: ["In FastAPI the function itself says who makes a part: `db: Annotated[Session, Depends(session)]`. You see the source at once, and the editor jumps to it. But the handler knows the factory, and a change for one area only is possible through overrides or a second function. In Litestar the handler only says `db: Session`, and **somewhere outside**, on the router or on the app, it stands who provides `db`. One area can thus have another `db` without changing any handler.",
          "The price is the search: where does `db` come from? You have to look through the layers, and a spelling mistake is found only at the start or even later. pytest has the same idea with its fixtures, and the same strengths and complaints. There is no winner. Explicit is easier to read, by name is easier to exchange. The second program contains both in a few lines so that you can compare them."],
      c: ["key","`Depends` names the source in the function. By name the layer outside decides. Readable against exchangeable."], on: ["full"], o: {"mem":{"l":"Bound by name","c":["db on the app · db on the /reports router","the inner layer wins","handlers stay the same"],"hl":[2]}},
      f: [["full","mem","good","the inner layer wins"]], note: "Router(path=\"/reports\", dependencies={\"db\": replica})", m: ["db on the app · db on the /reports router","the inner layer wins","handlers stay the same"], hub: [["fast","depends-basics"]] },
    { tag: "CONCEPT", n: "Robyn", h: "What does a server in Rust bring?", 
      p: ["Robyn has no Uvicorn below it. The server, the router and the HTTP part are written in Rust and run in several threads; Python is called only for your function. For very small answers this is clearly faster in tables, since there nearly everything is server work. The interface resembles Flask: `@app.get(\"/\")`, a `request`, a return value. It is a young project with 0.x versions, and its own server also means: no ASGI middleware, no Starlette ecosystem.",
          "Think of what happens in a real route. The server needs 0.05 milliseconds, your Python and Pydantic 0.5, the database 5. If the server becomes ten times as fast, the request becomes 0.8 percent faster. And as soon as your function runs, the GIL is the same as everywhere. It is worth looking at for proxies, counters or very many tiny answers. By the way, you can also have Rust below FastAPI: Granian is an ASGI server in Rust, and changing to it is a change of the start command."],
      c: ["key","A server in Rust makes the server part faster. If the time lies in Python and the database, you do not notice."], on: ["thin"], o: {"mem":{"l":"Robyn","c":["0.05 + 0.5 + 5 ms","server ×10","5.55 → 5.505 ms"],"hl":[2]}},
      f: [["thin","mem","good","server ×10"]], note: "granian --interface asgi app.main:app", m: ["0.05 + 0.5 + 5 ms","server ×10","5.55 → 5.505 ms"] },
    { tag: "THEORY", n: "The common floor", h: "What do they all stand on?", 
      p: ["Between server and application there is an agreement, so that not every framework needs a server of its own. The old one is **WSGI**: a function that gets one request and returns one response, a thread for each. The newer one is **ASGI**: an `async` function with `scope`, `receive` and `send`, which also permits websockets and long streams. FastAPI, Starlette, Litestar, Quart and modern Django speak ASGI; Flask and classic Django speak WSGI.",
          "Whoever stays on this floor can exchange parts: Uvicorn, Hypercorn or Granian below, middleware for compression or tracing in between, a foreign application mounted at a path. A FastAPI app can carry an old Flask one under `/old` by an adapter, and both run in one process. Robyn, Sanic with its own server and aiohttp have left this floor or never stood on it. That is no mistake, but a price: whatever you need must exist in their own world."],
      c: ["key","ASGI is the common floor: servers, middleware and applications can be exchanged. Own servers give that up."], on: ["thin"], o: {"mem":{"l":"The common floor","c":["async def app(scope, receive, send)","Uvicorn, Granian, Hypercorn","the same application"],"hl":[2]}},
      f: [["thin","mem","good","Uvicorn, Granian, Hypercorn"]], note: "app.mount(\"/old\", WSGIMiddleware(flask_app))", m: ["async def app(scope, receive, send)","Uvicorn, Granian, Hypercorn","the same application"] },
    { tag: "CASE", n: "The others in one sentence", h: "Who else is there?", 
      p: ["**Django** with DRF or Django Ninja: everything included, admin pages, migrations, login; Ninja gives it type hints and OpenAPI. **Flask**: small, old, everywhere; by habit WSGI, thousands of extensions, no types. **Quart** is Flask for async. **Starlette**: the base of FastAPI, without checks and documentation; good for gateways and libraries. **aiohttp**: server and client, older than ASGI, good for long connections.",
          "**Falcon** and **BlackSheep**: small and fast, with few helpers. **Sanic**: a server of its own and async early on. **gRPC**: no web framework, but the right question when two services of your own speak to each other; there a schema in a file comes first, and a browser does not count. And sometimes the best answer is no framework: a function at a cloud provider, or a tool that makes an API directly from the tables. Remember one sentence for each, not a table of features."],
      c: ["key","One sentence for each: Django has everything, Flask is small and old, Starlette is the base, Falcon is lean."], on: ["thin"], o: {"mem":{"l":"The others in one sentence","c":["admin pages and forms needed?","Django","not FastAPI plus ten packages"],"hl":[2]}},
      f: [["thin","mem","good","Django"]], note: "Django Ninja: @api.get(\"/shows/{show_id}\", response=ShowOut)", m: ["admin pages and forms needed?","Django","not FastAPI plus ten packages"] },
    { tag: "PROBLEM", n: "Benchmarks", h: "What does the table not say?", 
      p: ["“Hello World: 5,000 against 50,000 requests per second.” Four questions take the air out of it. **What is measured?** An answer without a database measures only the server and the router. **How many workers and which settings?** Often one candidate runs with eight processes and the other with one. **Is the work the same?** One checks the input and documents it, the other does neither. **Which number?** Average and maximum throughput say nothing about p99 at normal load, and that is what your users feel.",
          "Reckon with Amdahl: if a part makes up the share p of the time and becomes s times as fast, the whole becomes `1 / ((1 − p) + p / s)` times as fast. With one percent for the framework even infinitely fast gives 1.01. So measure your own route first: where does the time go? In nine of ten cases it is a query, a missing index, too large an answer. A morning with the profiler brings more than a change of framework in a quarter."],
      c: ["warn","Hello World measures what you do not have. Reckon the share of the framework in your own route."], bad: ["num"], o: {"mem":{"l":"Benchmarks","c":["share 1 %, 10 times as fast","total 1.009 times","index: 20 times"],"hl":[2]}},
      f: [["num","mem","bad","total 1.009 times"]], note: "1 / ((1 - p) + p / s)", m: ["share 1 %, 10 times as fast","total 1.009 times","index: 20 times"], hub: [["fast","profiling-load"]] },
    { tag: "CONCEPT", n: "Life expectancy", h: "How do you see whether a project will last?", 
      p: ["Your application lives five to ten years, longer than many frameworks have existed. So look at it as you would at a supplier. How many people have released something in the last year, one or ten? How often do releases come, and are security holes fixed within days? How was the last break, with a guide and an overlap or not? Is there a foundation or company behind it, or one person in the evening? Who uses it that would have to look after it if need be?",
          "FastAPI has very many users, much learning material and a company around its author, but still a 0.x version. Litestar has several maintainers and clear rules for versions, but far fewer users; its third version was announced for 2026. Robyn is small and moves fast. Django has a foundation, a calendar for releases and long support. None of it is a reason against a choice; you should only know it beforehand, and note it with the decision."],
      c: ["key","Maintainers, releases, security, last break, users. Your application will live longer than the fashion."], on: ["crit"], o: {"mem":{"l":"Life expectancy","c":["one maintainer, 0.x","possible, but known and written down","with a way back"],"hl":[2]}},
      f: [["crit","mem","good","possible, but known and written down"]], note: "pip index versions litestar   # how often, how recent?", m: ["one maintainer, 0.x","possible, but known and written down","with a way back"] },
    { tag: "PROBLEM", n: "The way back", h: "What makes a change expensive?", 
      p: ["Not the routes. Two hundred route functions of three lines are rewritten in a week. Expensive is everything that has eaten its way inwards: `HTTPException` in services, `Depends` in the logic, `Request` as an argument in five layers, ORM objects as the format of the interface. Whoever builds as in the last lesson, with services that take ordinary arguments and raise their own errors, can change the outermost layer without touching the core.",
          "Test it with a question: would your rules run in a command line program? If yes, you are free. So you need no “framework-independent framework”, no layer of your own around FastAPI for the sake of a change that never comes. That costs every day and leaks in the end. And if you do change, then route by route: a proxy in front sends one path after the other to the new application, and both run side by side. This is called the **strangler** pattern."],
      c: ["warn","What is expensive is not the framework at the edge but the framework in the core."], bad: ["crit"], o: {"mem":{"l":"The way back","c":["services without HTTP","exchange 200 thin routes","one path after the other through the proxy"],"hl":[2]}},
      f: [["crit","mem","bad","exchange 200 thin routes"]], note: "def book(session, *, show_id, seat, by) -> Booking   # knows no framework", m: ["services without HTTP","exchange 200 thin routes","one path after the other through the proxy"] },
    { tag: "CASE", n: "Five projects", h: "What would you take?", 
      p: ["A box office with forms, admin pages for five employees, and an API for the app: **Django**, with Ninja or DRF. Whoever takes FastAPI here builds login, admin pages and migrations by hand. An API for a web app and mobile apps, a team that likes types, much calling of other services: **FastAPI**. The same, but the team wants more included, clearer rules and msgspec: **Litestar** is a serious candidate.",
          "A gateway that checks tokens and passes on bytes: **Starlette**, or no Python at all but the proxy itself. A model for predictions that calculates for 300 milliseconds: the framework does not matter, take the one the team knows, and think about batches and processes. An old Flask application that earns money: **stay**, tidy up, add types. The most frequent right answer to “should we change?” is no; the second most frequent is “for the new part, yes”."],
      c: ["key","Forms and admin: Django. Typed API: FastAPI or Litestar. Gateway: Starlette. Old and running: stay."], on: ["full"], o: {"mem":{"l":"Five projects","c":["“should we change?”","what hurts today?","usually another remedy"],"hl":[2]}},
      f: [["full","mem","good","what hurts today?"]], note: "decision, reasons, what we give up, when we look again", m: ["“should we change?”","what hurts today?","usually another remedy"] },
    { tag: "TRADE-OFF", n: "Write it down", h: "How does a team decide?", 
      p: ["Write a page, an **architecture decision record**: the situation, the weighted criteria, two or three candidates, the choice, what you give up by it, and when you look at it again. That takes two hours, and in three years it saves the question “who came up with that?”. Then build one real, difficult piece with the two best, not a Hello World: a route with login, transaction, file and test. After two days you know more than after two weeks of reading.",
          "Do not let the table decide alone. If the sum says A and everybody feels bad about it, a criterion is missing; look for it. If two are close together, take the more boring one, thus the more widespread. New things cost learning time and surprises, and a team can bear only a few of them at once. Spend that budget where your product differs from others, and that is rarely the web framework."],
      c: ["key","A page with reasons, a real trial piece, and in case of doubt the more boring one."], on: ["crit"], o: {"mem":{"l":"Write it down","c":["A 3.9, B 3.8","no difference","take what the team knows"],"hl":[2]}},
      f: [["crit","mem","good","no difference"]], note: "docs/adr/0007-web-framework.md", m: ["A 3.9, B 3.8","no difference","take what the team knows"] },
    { tag: "RECAP", n: "The end of the module", h: "What do you take along?", 
      p: ["Frameworks differ in seven things: what is included, data, structure, running, people, life and the way back. Litestar is FastAPI's closest relative, with more included and binding by name. Robyn moves the server to Rust, and you notice that only if the server was the bottleneck. Benchmarks measure what they measure. And whoever keeps the framework at the edge can change his mind.",
          "With this the module on FastAPI from the inside is complete. You have seen how a plan arises from a signature, how the tree of dependencies is resolved, how Pydantic checks in Rust, where functions run, how a large application keeps its order, and how one chooses. For the interview take this sentence along: “I chose it because of these three criteria, I gave up this for it, and I would change it if that happened.” It fits every tool, not only this one."],
      c: ["key","Name the criteria, name the price, name the condition under which you would change."], on: ["crit"], o: {"mem":{"l":"The end of the module","c":["because of … · gave up … · would change if …","three parts of an answer","for every tool"],"hl":[2]}},
      f: [["crit","mem","good","three parts of an answer"]], note: "criteria → trial piece → page → look again", m: ["because of … · gave up … · would change if …","three parts of an answer","for every tool"],
      table: [["Framework","Strength","Price"],["Django (+ Ninja, DRF)","everything included, long support","heavy for a small API"],["FastAPI","types, documentation, many users","no structure, 0.x"],["Litestar","more included, layers, msgspec","fewer users"],["Starlette","small base, ASGI","no checks, no documentation"],["Flask","known everywhere, extensions","WSGI, no types"],["Robyn","server in Rust","young, own world"],["none","proxy, function, gRPC","think about it first"]] },
  ],
  code: { title: 'PYTHON', name: "compare.py", src: `# Weigh, reckon, decide: criteria with weights, and Amdahl against the benchmark table
POINTS = {                                                            # 1–5, from your own trial piece, not from a blog
    "Django":    dict(included=5, types=3, speed=3, people=5, life=5, async_=3),
    "FastAPI":   dict(included=3, types=5, speed=4, people=5, life=4, async_=5),
    "Litestar":  dict(included=4, types=5, speed=5, people=2, life=3, async_=5),
    "Starlette": dict(included=1, types=2, speed=5, people=3, life=4, async_=5),
    "Robyn":     dict(included=2, types=3, speed=5, people=1, life=2, async_=4)}
PROJECTS = {
    "box office with admin pages": dict(included=5, people=3, life=4, types=1),
    "API for app and partners":    dict(types=5, people=4, life=3, async_=3, included=2),
    "gateway, only passes on":     dict(speed=5, async_=5, life=3)}
MUST = {"box office with admin pages": {"included": 4}}               # knock-out criteria come first

def rank(weights, must=()):
    fit = {n: p for n, p in POINTS.items() if all(p[k] >= v for k, v in dict(must).items())}
    return sorted(((round(sum(p[k] * w for k, w in weights.items()) / sum(weights.values()), 2), n) for n, p in fit.items()), reverse=True)

def stable(weights, must=()):                                         # does the winner stay if one weight changes by 1?
    winner = rank(weights, must)[0][1]
    return all(rank({**weights, k: max(0, w + d)}, must)[0][1] == winner for k, w in weights.items() for d in (-1, 1))

for name, weights in PROJECTS.items():
    order = rank(weights, MUST.get(name, {}))
    print(f"{name:29}", ", ".join(f"{n} {s}" for s, n in order[:3]), "| stable" if stable(weights, MUST.get(name, {})) else "| shaky: try both")

def amdahl(share, factor): return 1 / ((1 - share) + share / factor)
parts = {"server": 0.05, "framework": 0.10, "Pydantic": 0.35, "your code": 0.5, "queries": 9.0}; total = sum(parts.values())
print(f"\\none request: {total:.1f} ms")
for part, factor, what in (("server", 10, "server in Rust"), ("framework", 5, "other framework"), ("Pydantic", 4, "msgspec"), ("queries", 6, "one index")):
    print(f"   {what:16} {factor:2} × on {parts[part] / total:5.1%} → whole request {amdahl(parts[part] / total, factor):.2f} ×")
hello = {k: v for k, v in parts.items() if k in ("server", "framework")}; share = hello["server"] / sum(hello.values())
print(f"   the same server in Hello World: {amdahl(share, 10):.2f} ×")`, out: `box office with admin pages   Django 4.85, Litestar 3.31 | stable
API for app and partners      FastAPI 4.59, Django 4.06, Litestar 3.82 | stable
gateway, only passes on       Starlette 4.77, Litestar 4.54, FastAPI 4.38 | stable

one request: 10.0 ms
   server in Rust   10 × on  0.5% → whole request 1.00 ×
   other framework   5 × on  1.0% → whole request 1.01 ×
   msgspec           4 × on  3.5% → whole request 1.03 ×
   one index         6 × on 90.0% → whole request 4.00 ×
   the same server in Hello World: 1.43 ×
` },
  codes: [{ title: 'PYTHON', name: "two_ways.py", src: `# Two ways of injecting: named in the function (FastAPI) and by name through layers (Litestar), standard library
import inspect
from typing import Annotated, get_args, get_origin, get_type_hints

class Depends:
    def __init__(self, f): self.f = f
def explicit(f, overrides={}):                                        # the function says who makes it
    values = {}
    for name, hint in get_type_hints(f, include_extras=True).items():
        if get_origin(hint) is Annotated and isinstance(d := get_args(hint)[1], Depends): values[name] = explicit(overrides.get(d.f, d.f), overrides)
    return f(**values)

class Layer:                                                          # app → router → handler: the innermost wins
    def __init__(self, parent=None, dependencies=(), guards=()): self.parent, self.own, self.guards = parent, dict(dependencies), list(guards)
    def chain(self): return (self.parent.chain() if self.parent else []) + [self]
    def provider(self, name):
        for depth, layer in reversed(list(enumerate(self.chain()))):
            if name in layer.own: return layer.own[name], depth
        raise LookupError(f"nobody provides {name!r}")
    def handler(self, f):
        self.check(f); return lambda: self.call(f)
    def check(self, f, path=()):                                      # at the start: does everything have a source?
        for name in inspect.signature(f).parameters:
            if name in path: raise LookupError(f"circle at {name!r}")
            self.check(self.provider(name)[0], (*path, name))
    def call(self, f, cache=None):
        cache = {} if cache is None else cache
        if not cache:
            for layer in self.chain():
                for guard in layer.guards: guard()                    # guards add up, from outside in
        for name in inspect.signature(f).parameters:
            if name not in cache: cache[name] = self.call(self.provider(name)[0], cache | {"": 0})
        return f(**{n: cache[n] for n in inspect.signature(f).parameters})

def primary(): return "primary"
def replica(): return "replica"
def report_a(db: Annotated[str, Depends(primary)]): return f"report from {db}"
print("explicit:", explicit(report_a), "| for one area only by an override:", explicit(report_a, {primary: replica}))

log = []
def repo(db): return f"repo({db})"
def report(repo): return f"report from {repo}"
app = Layer(dependencies={"db": primary, "repo": repo}, guards=[lambda: log.append("login")])
reports = Layer(app, {"db": replica}, [lambda: log.append("staff")])
print("by name, app:   ", app.handler(report)(), log); log.clear()
print("by name, router:", reports.handler(report)(), log)
print("where from?", {n: f"{reports.provider(n)[0].__name__}, layer {reports.provider(n)[1]}" for n in ("db", "repo")})
for wrong in (lambda repoo: 1,):
    try: reports.handler(wrong)
    except LookupError as e: print("found at the start:", e)`, out: `explicit: report from primary | for one area only by an override: report from replica
by name, app:    report from repo(primary) ['login']
by name, router: report from repo(replica) ['login', 'staff']
where from? {'db': 'replica, layer 1', 'repo': 'repo, layer 0'}
found at the start: nobody provides 'repoo'
` }, { title: 'PYTHON', name: "same_route.py", norun: true, src: `# The same route four times. Look at what repeats: the call of the service.

# FastAPI
@router.post("/shows/{show_id}/bookings", status_code=201)
def create(show_id: int, data: BookingIn, db: Db, user: CurrentUser) -> BookingOut:
    return services.book(db, show_id=show_id, seat=data.seat, by=user)

# Litestar 2: a controller, dependencies by name, guards, a DTO instead of a second class
class BookingController(Controller):
    path = "/shows/{show_id:int}/bookings"
    dependencies = {"db": Provide(provide_session, sync_to_thread=False)}
    guards = [logged_in]
    return_dto = BookingReadDTO
    @post(sync_to_thread=True)
    def create(self, show_id: int, data: BookingIn, db: Session, request: Request) -> Booking:
        return services.book(db, show_id=show_id, seat=data.seat, by=request.user)
app = Litestar([BookingController], plugins=[SQLAlchemyPlugin(config)])

# Django Ninja: Django below, types above
@api.post("/shows/{show_id}/bookings", response={201: BookingOut}, auth=django_auth)
def create(request, show_id: int, data: BookingIn):
    return 201, services.book(show_id=show_id, seat=data.seat, by=request.user)

# Starlette: everything by hand, nothing hidden
async def create(request: Request) -> Response:
    data = BookingIn.model_validate_json(await request.body())
    booking = await run_in_threadpool(services.book_with_session, show_id=request.path_params["show_id"], seat=data.seat, by=request.user)
    return Response(BookingOut.model_validate(booking).model_dump_json(), 201, media_type="application/json")` }],
  quiz: [["The framework makes up 1 % of the time of your route. Another one is ten times as fast. What do you gain?",["Ten times the speed","About 1 %","About 10 %"],1,"Amdahl: 1 / (0.99 + 0.001) = 1.009."],["Where is it written in Litestar who provides the parameter db?",["In the signature, with Depends","In a dict on the handler or a layer around it, by name","In an environment variable"],1,"The innermost layer that knows the name wins."],["What makes changing a framework expensive?",["The number of routes","Framework objects within the services","The version of Python"],1,"Thin routes are quickly rewritten. HTTPException in the core is not."]],
  cheat: ["First weights, then names: included, data, structure, running, people, life, way back.","Litestar: ASGI, controllers, guards, DTOs, stores, msgspec; dependencies by name in layers, the innermost wins; `sync_to_thread`.","`Depends`: source in the function (readable). By name: source outside (exchangeable), search in the layers.","Robyn: server and router in Rust, own world without ASGI, 0.x. Rust below FastAPI: Granian.","Django: everything included. Flask: small, WSGI. Starlette: base. Ninja: Django with types.","Benchmarks: what, how many workers, the same work, which number? Amdahl: `1 / ((1-p) + p/s)`.","Way back: services know no framework; change path by path through a proxy (strangler).","Answer: because of … , gave up … , would change if … . One page (ADR). In doubt the more boring one."],
}),
/* == end litestar-robyn-others == */
/* == sync-async-threadpool == */
'sync-async-threadpool': lesson({
  min: 34,
  learn: ["Say in which thread def and async def routes run","Recognise a blocked event loop and prove it by measuring","Reckon with the 40 threads and the connection pool","Choose def, async def, a thread or a process for a task","Explain why a timeout does not stop a thread","Set limits so that one slow service does not stop everything"],
  met: ["Input", "Operation", "Result"],
  boxes: [["loop","Event loop","refresh","one thread for all"],["pool","Thread pool","layers","40 places"],["block","Blocked","lock","one waits, all wait"],["meas","Measure","gauge","delay, waiting, limits"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One wrong word", h: "Why does the whole application stop?", 
      p: ["A route asks the payment service with `requests.get(…)`. It says `async def`, since that is supposed to be faster. In the test all is well. On Friday evening the payment service takes five seconds, and suddenly **nothing** answers any more: not the list of shows, not `/health`. The load balancer takes the server for dead and restarts it. If the route said `def`, only the payments would have been slow. One word, `async`, has made the difference.",
          "This lesson explains why, and gives rules that you can apply without thinking. The FastAPI course has shown `async` and `await`. Here we look at the two places in which your code can run, the event loop and the thread pool, at how many places there are, and at how you prove by measuring what is happening. This is also one of the most popular questions in interviews about FastAPI."],
      c: ["key","`async def` with a blocking call stops all requests. `def` would only have made this one slow."], bad: ["block"], o: {"mem":{"l":"One wrong word","c":["async def + requests.get, 5 s","event loop stands still","/health dead, restart"],"hl":[2]}},
      f: [["block","mem","bad","event loop stands still"]], note: "async def pay(): requests.get(URL)   # never", m: ["async def + requests.get, 5 s","event loop stands still","/health dead, restart"], hub: [["fast","async-pitfalls"]] },
    { tag: "THEORY", n: "Two places", h: "Where does your function run?", 
      p: ["A Uvicorn process has **one** event loop in **one** thread. It accepts connections, reads requests, calls your code, sends answers. FastAPI looks at your function once: is it `async def`, it is called directly **on the loop**. Is it `def`, FastAPI sends it to a **thread pool** and awaits the result, while the loop serves others. The same holds for dependencies, for background tasks, and for exception handlers.",
          "So `def` is not old-fashioned and not slow. It is the safe choice for everything that waits without `await`: SQLAlchemy without async, `requests`, `boto3`, reading files. The way through the thread costs some ten to a few hundred microseconds, nothing against a query. And `async def` is a promise: “I never hold up the loop, I only wait with `await`.” Nobody checks this promise. If you break it, you get no error, only a server that sometimes stops."],
      c: ["key","`async def` runs on the loop, `def` in a thread. `async def` is a promise never to block."], on: ["loop"], o: {"mem":{"l":"Two places","c":["def → thread pool · async def → event loop","the same for dependencies","decided once, by the form of the function"],"hl":[2]}},
      f: [["loop","mem","good","the same for dependencies"]], note: "if is_coroutine: await call(**values) else: await run_in_threadpool(call, **values)", m: ["def → thread pool · async def → event loop","the same for dependencies","decided once, by the form of the function"] },
    { tag: "CONCEPT", n: "How the loop works", h: "What does await actually do?", 
      p: ["The loop has a list of tasks that are ready. It takes one and lets it run until it comes to an `await` that really has to wait: for the network, a timer, a lock. There the task hands back control, and the loop takes the next. One thread can thus look after thousands of connections, because nearly all of them are waiting at any moment. It is called **cooperative**: nobody is interrupted, everybody has to give up voluntarily.",
          "So the time between two `await`s is what counts. A step of 50 microseconds is fine. A step of 200 milliseconds, for a password hash, a large JSON or a loop over a hundred thousand rows, holds up everybody for 200 milliseconds. An `await` in front does not help if nothing behind it really waits: `await` of a coroutine that only calculates does not give up control at all. Whoever has to calculate for long in small pieces can write `await asyncio.sleep(0)` in between."],
      c: ["key","The loop changes tasks only at an `await` that really waits. Everything in between holds up all others."], on: ["loop"], o: {"mem":{"l":"How the loop works","c":["200 ms of calculating without await","all requests +200 ms","also the short ones"],"hl":[2]}},
      f: [["loop","mem","good","all requests +200 ms"]], note: "async def f(): return sum(range(10**7))   # await f() blocks all the same", m: ["200 ms of calculating without await","all requests +200 ms","also the short ones"], hub: [["fast","async-await"]] },
    { tag: "THEORY", n: "Forty places", h: "How large is the pool?", 
      p: ["Threads come from AnyIO, and there are **40** at the same time for each process, no matter how many processors it has. All `def` routes, all `def` dependencies, file responses and uploads share them. If each request takes 100 milliseconds, the pool manages 400 per second. If a service takes five seconds, it manages eight. The forty-first request waits in a queue without an error or a log entry; you only see that everything takes longer.",
          "You can alter the number at the start: `to_thread.current_default_thread_limiter().total_tokens = 80`. But reckon first: 80 threads that all want a connection are of no use if the connection pool has 15. The smallest number in the chain decides. More threads also mean more memory and more change of the GIL. Usually it is better to make the slow part faster, or to give it a limit of its own."],
      c: ["key","40 threads per process, shared by all. Throughput = 40 / duration. The smallest pool decides."], on: ["pool"], o: {"mem":{"l":"Forty places","c":["40 threads, 5 s per call","8 requests per second","the rest waits silently"],"hl":[2]}},
      f: [["pool","mem","good","8 requests per second"]], note: "anyio.to_thread.current_default_thread_limiter().total_tokens", m: ["40 threads, 5 s per call","8 requests per second","the rest waits silently"] },
    { tag: "PROBLEM", n: "Hidden blockers", h: "What blocks without looking like it?", 
      p: ["Everybody recognises `time.sleep`. More dangerous are calls that are usually fast. A DNS query within a library. `open()` on a network drive. A `logging` handler that writes to a slow server. `redis` without `asyncio`. Lazy loading in an ORM: `show.play.title` looks like an attribute and is a query. A regular expression that takes seconds for a certain text. `json.loads` of 20 megabytes. And your own check and serialisation in Pydantic for thousands of rows.",
          "You find them in three ways. In development, `PYTHONASYNCIODEBUG=1` reports each step that holds the loop for more than 100 milliseconds. In operation a small task measures the **delay of the loop**: it sleeps 100 milliseconds and looks how much later it woke up. And `py-spy dump` shows at a moment of standstill in which line the main thread is. Without such a measurement you only see that “everything is sometimes slow”."],
      c: ["warn","Lazy loading, DNS, logging and large JSON block just like `time.sleep`."], bad: ["block"], o: {"mem":{"l":"Hidden blockers","c":["asyncio.sleep(0.1) took 0.6 s","500 ms delay of the loop","somebody is blocking"],"hl":[2]}},
      f: [["block","mem","bad","500 ms delay of the loop"]], note: "loop.slow_callback_duration = 0.05   # with debug on", m: ["asyncio.sleep(0.1) took 0.6 s","500 ms delay of the loop","somebody is blocking"] },
    { tag: "CASE", n: "Four kinds of work", h: "What goes where?", 
      p: ["Ask what the function **waits for**. Does it wait for the network and is there an async library? Then `async def` with `httpx.AsyncClient` or an async driver. Does it wait, but the library knows no async? Then `def`. Does it calculate for more than some milliseconds? Then neither helps: in a thread the GIL makes it share the time with the loop. Take a process pool or a worker. Does it do almost nothing? Then `async def`, for that saves the way through a thread.",
          "What if both occur in one function? Then `async def`, and the blocking part goes into a thread on purpose: `await run_in_threadpool(old_sdk.send, data)` or `await asyncio.to_thread(…)`. Look at the whole path: an async route with a sync database is worse than a sync route with a sync database. And you gain nothing by halves: a dependency with `def` in an async route still takes a thread."],
      c: ["key","Waits with async: `async def`. Waits without: `def`. Calculates: a process or worker. Does nothing: `async def`."], on: ["pool"], o: {"mem":{"l":"Four kinds of work","c":["old SDK in an async route","await run_in_threadpool(sdk.send, x)","the loop stays free"],"hl":[2]}},
      f: [["pool","mem","good","await run_in_threadpool(sdk.send, x)"]], note: "result = await run_in_threadpool(render_pdf, ticket)", m: ["old SDK in an async route","await run_in_threadpool(sdk.send, x)","the loop stays free"], hub: [["rest","background-jobs"]] },
    { tag: "CONCEPT", n: "Several at once", h: "How do you gain from async?", 
      p: ["Async does not make a single request faster. It makes **waiting** cheap. If a route needs three answers from the network, you can start them together: with `asyncio.TaskGroup` it takes as long as the slowest of them and not the sum. If one fails, the group cancels the others and waits until they have finished; nothing goes on running in the background without an owner. That is where async really shows its value.",
          "Two limits belong to it. A single request must not start 500 calls at once, so put a `Semaphore` around them. And one `AsyncSession` of SQLAlchemy may not be used by several tasks at the same time, since it is one connection with one conversation. Three queries at once therefore need three sessions, and for that they take three connections from the pool. For queries it is usually better to write one good query."],
      c: ["key","`TaskGroup` turns a sum into a maximum. But one session belongs to one task."], on: ["loop"], o: {"mem":{"l":"Several at once","c":["120 + 80 + 200 ms","together 200 ms instead of 400","needs three connections"],"hl":[2]}},
      f: [["loop","mem","good","together 200 ms instead of 400"]], note: "async with asyncio.TaskGroup() as tg: a = tg.create_task(show()); b = tg.create_task(price())", m: ["120 + 80 + 200 ms","together 200 ms instead of 400","needs three connections"] },
    { tag: "PROBLEM", n: "Timeouts", h: "Why does the thread go on running?", 
      p: ["`async with asyncio.timeout(2)` cancels at the next `await`. The loop throws a `CancelledError` into the task, and the task ends. A **thread** cannot be interrupted like that. If you wait for a function in a thread and the time is up, the thread goes on until its call returns. In FastAPI's pool the cancelled waiter even stays until then, so the timeout seems not to work. The place in the pool remains taken in any case.",
          "That is why a timeout belongs **into the call itself**: `requests.get(url, timeout=(3, 5))`, `statement_timeout` in the database, a time limit in the SDK. `requests` has none by default and waits for ever! The same goes for clients that leave: an async route is not automatically cancelled when the browser is closed, and a `def` never. So long work belongs in a job with a number that the client can ask for."],
      c: ["warn","A timeout outside does not stop a thread. The limit must stand in the call itself."], bad: ["pool"], o: {"mem":{"l":"Timeouts","c":["timeout(2) around a thread with a 30 s call","the thread runs for 30 s","40 of them, and the pool is full"],"hl":[2]}},
      f: [["pool","mem","bad","the thread runs for 30 s"]], note: "httpx.AsyncClient(timeout=httpx.Timeout(5, connect=2))", m: ["timeout(2) around a thread with a 30 s call","the thread runs for 30 s","40 of them, and the pool is full"] },
    { tag: "TRADE-OFF", n: "One slow service", h: "How do you keep the rest alive?", 
      p: ["Payments, search and mails share forty threads. If the payment service hangs, after a few seconds all forty stand there, and the list of shows cannot be served although it has nothing to do with it. On ships there are **bulkheads** for this: walls between compartments, so that one leak does not sink the ship. Here a wall is a limit of its own: at most ten threads for payments. The eleventh waits or gets an immediate 503.",
          "With AnyIO: `limiter = CapacityLimiter(10)` and `to_thread.run_sync(pay, limiter=limiter)`; in new versions of FastAPI `Depends(…, max_concurrency=10)`; in async code a `Semaphore`. Add a short waiting time after which you give up. An error after half a second is kinder than an answer after thirty, because the client has long tried again and the queue has grown. Together with a circuit breaker the slow service is then left in peace for a while."],
      c: ["key","Give each slow neighbour a limit of its own. Better a quick no than a queue without end."], on: ["meas"], o: {"mem":{"l":"One slow service","c":["10 of 40 for payments","payments hang, 30 threads are free","the shows go on being served"],"hl":[2]}},
      f: [["meas","mem","good","payments hang, 30 threads are free"]], note: "await to_thread.run_sync(pay, order, limiter=PAYMENTS)", m: ["10 of 40 for payments","payments hang, 30 threads are free","the shows go on being served"], hub: [["rest","rate-limit-algorithms"]] },
    { tag: "CONCEPT", n: "Threads and data", h: "What must threads not share?", 
      p: ["With `def` two requests really run at the same time. A global dict used as a counter, `stats[\"n\"] += 1`, can lose steps, for between reading and writing another thread can come. On the loop that is safe as long as there is no `await` in between. So for shared data in threads take a `Lock`, or better, share nothing and let the database count. A session, a cursor, an SDK client: look up whether it is **thread-safe**, or make one per request.",
          "`ContextVar`, for instance for the request number in the log, is copied into the thread. You can read there what was set before. What the thread sets, however, stays in its copy and is not seen outside; `threading.local` on the other hand shows you the remains of a stranger, since threads are reused. In the free-threaded build of Python all this gets stricter: there threads also calculate at the same time."],
      c: ["key","In threads: locks, or share nothing. `ContextVar` goes in as a copy, changes do not come back."], on: ["pool"], o: {"mem":{"l":"Threads and data","c":["stats[\"n\"] += 1 in def routes","read, add, write","steps get lost"],"hl":[2]}},
      f: [["pool","mem","good","read, add, write"]], note: "request_id: ContextVar[str]   # readable in the thread, not settable from there", m: ["stats[\"n\"] += 1 in def routes","read, add, write","steps get lost"] },
    { tag: "CONCEPT", n: "More processes", h: "What do workers multiply?", 
      p: ["One loop uses at most one processor. So in operation several **workers** run, each a process of its own with its own loop, its own 40 threads and its own memory. A blocked loop then stops only one of them, which hides the mistake but does not repair it: with four workers every fourth request is slow, and nobody understands why. As a starting point take one worker for each processor core, or in Kubernetes one per container and more containers.",
          "Everything that exists per process is multiplied. Four workers with a connection pool of 15 want up to 60 connections, five containers of them 300, and PostgreSQL allows 100 by default. A dict as a cache exists four times and has four different contents; a limit of ten payments becomes forty. What must be common to all belongs outside, into Redis or the database. And a background task in the `lifespan` starts once per worker, so the reminder goes out four times."],
      c: ["key","Each worker has its own loop, threads, connections and memory. Reckon every limit times the number of workers."], on: ["loop"], o: {"mem":{"l":"More processes","c":["5 containers × 4 workers × 15","300 connections","the database allows 100"],"hl":[2]}},
      f: [["loop","mem","good","300 connections"]], note: "uvicorn app.main:app --workers 4", m: ["5 containers × 4 workers × 15","300 connections","the database allows 100"], hub: [["fast","uvicorn-workers"]] },
    { tag: "CASE", n: "Measuring", h: "How do you prove it?", 
      p: ["Three numbers are enough. The **delay of the loop**: if it rises, something blocks on the loop. The **waiting time for a thread**: `limiter.statistics()` tells how many are borrowed and how many tasks wait. And the **waiting time for a connection** from the pool of the database. Each of them points to another cause, though the user sees the same thing: “slow”. Put them next to the duration of requests in your monitoring.",
          "In a load test compare not the average but p95 and p99, and send a second, harmless route along, such as `/health`. If its time rises together with the slow one, they share something: the loop, the threads or the processor. That is the simplest experiment for a blocked loop, and you can write it as a test in ten lines: five slow requests and one short one at the same time, and the short one must be done first."],
      c: ["key","Delay of the loop, waiting for a thread, waiting for a connection. Three numbers, three causes."], on: ["meas"], o: {"mem":{"l":"Measuring","c":["/health takes 500 ms while /report runs","shared loop","something blocks there"],"hl":[2]}},
      f: [["meas","mem","good","shared loop"]], note: "limiter.statistics().tasks_waiting", m: ["/health takes 500 ms while /report runs","shared loop","something blocks there"], hub: [["fast","health-observability"]] },
    { tag: "RECAP", n: "Rules without thinking", h: "What do you take along?", 
      p: ["`def` runs in one of 40 threads, `async def` on the only loop. Whoever writes `async def` promises to wait only with `await`. The time between two `await`s holds up everybody. In doubt take `def`: it is slower by microseconds and forgives mistakes. Take async when there is an async library for the whole path, or when many wait at once: websockets, streaming, calls to several services.",
          "Three limits to remember: the pool of threads, the pool of connections, the patience of the client. Timeouts belong into the call, slow neighbours behind a bulkhead, calculations into a process or worker. And if the interviewer asks “is async faster?”, the answer is: “Not a single request. But one process can wait for many more at once, as long as nobody blocks.” The next lesson puts all this into order: how to build a FastAPI application that still can be understood with two hundred routes."],
      c: ["key","In doubt `def`. Async only if the whole path is async."], on: ["loop"], o: {"mem":{"l":"Rules without thinking","c":["wait with await → async · wait without → def · calculate → process","limits at every slow neighbour","measure the delay of the loop"],"hl":[2]}},
      f: [["loop","mem","good","limits at every slow neighbour"]], note: "async def = “I never block”", m: ["wait with await → async · wait without → def · calculate → process","limits at every slow neighbour","measure the delay of the loop"],
      table: [["Work","Place","Trap"],["async HTTP, async DB","async def","one sync call in it"],["sync DB, SDK, files","def","40 threads, 15 connections"],["hash, PDF, pictures","process or worker","GIL in the thread"],["both","async def + run_in_threadpool","forgotten in one place"],["several calls","TaskGroup + limit","one session for all"],["slow neighbour","limit of its own","timeout only outside"],["nothing but return","async def","thread for nothing"]] },
  ],
  code: { title: 'PYTHON', name: "blocked.py", lib: "FastAPI 0.168", src: `# Prove it: loop, pool, delay, limits, timeouts (measured with wide margins)
import asyncio, contextvars, threading, time
import anyio, httpx
from anyio import to_thread
from fastapi import FastAPI
from starlette.concurrency import run_in_threadpool

app, WAIT = FastAPI(), 0.1
@app.get("/blocks")
async def blocks(): time.sleep(WAIT)                                  # broken promise
@app.get("/waits")
async def waits(): await asyncio.sleep(WAIT)
@app.get("/thread")
def thread(): time.sleep(WAIT)
@app.get("/repaired")
async def repaired(): await run_in_threadpool(time.sleep, WAIT)
@app.get("/health")
async def health(): return threading.current_thread() is threading.main_thread()
@app.get("/health-def")
def health_def(): return threading.current_thread() is threading.main_thread()

async def timed(work): t = time.perf_counter(); await work; return time.perf_counter() - t
async def delay_of_loop(work):                                        # sleeps 5 ms and looks how late it wakes up
    worst, task = 0, asyncio.ensure_future(work)
    while not task.done(): worst = max(worst, await timed(asyncio.sleep(0.005)) - 0.005)
    return worst

async def main():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://test") as client:
        many = lambda path, n: asyncio.gather(*[client.get(path) for _ in range(n)])
        print("on the loop:", (await client.get("/health")).json(), (await client.get("/health-def")).json())
        for path, n in (("/blocks", 5), ("/waits", 50), ("/thread", 40), ("/thread", 80), ("/repaired", 40)):
            t = await timed(many(path, n)); print(f"{path:10} {n:3} at once:", "one after the other" if t > n * WAIT * 0.8 else "side by side", "| in at least two waves" if n > 40 and path == "/thread" and t > 2 * WAIT else "")
        for path in ("/blocks", "/thread"):
            worst = await delay_of_loop(many(path, 5)); print(f"{path:10} holds up the loop: {worst > 0.2}")

        pool = to_thread.current_default_thread_limiter(); task = asyncio.ensure_future(many("/thread", 60)); await asyncio.sleep(0.06)
        s = pool.statistics(); print("pool:", s.borrowed_tokens, "of", int(s.total_tokens), "busy, waiting:", s.tasks_waiting); await task

        payments = anyio.CapacityLimiter(2)                           # a wall of its own
        slow = [asyncio.create_task(to_thread.run_sync(time.sleep, 0.2, limiter=payments)) for _ in range(6)]; await asyncio.sleep(0.02)
        print("bulkhead: payments", payments.borrowed_tokens, "| the shows still answer:", await timed(client.get("/thread")) < 0.35); await asyncio.gather(*slow)

        async def limited(): 
            with anyio.move_on_after(0.05): await to_thread.run_sync(time.sleep, 0.3)
        async def limited_async():
            with anyio.move_on_after(0.05): await asyncio.sleep(0.3)
        print("timeout 50 ms: async stops", await timed(limited_async()) < 0.2, "| thread stops", await timed(limited()) < 0.2)

        number = contextvars.ContextVar("number", default="-"); number.set("r1")
        def inside(): seen = number.get(); number.set("changed"); return seen
        print("ContextVar in the thread:", await run_in_threadpool(inside), "| outside afterwards:", number.get())
asyncio.run(main())`, out: `on the loop: True False
/blocks      5 at once: one after the other 
/waits      50 at once: side by side 
/thread     40 at once: side by side 
/thread     80 at once: side by side | in at least two waves
/repaired   40 at once: side by side 
/blocks    holds up the loop: True
/thread    holds up the loop: False
pool: 40 of 40 busy, waiting: 20
bulkhead: payments 2 | the shows still answer: True
timeout 50 ms: async stops True | thread stops False
ContextVar in the thread: r1 | outside afterwards: r1
` },
  codes: [{ title: 'PYTHON', name: "simulate.py", src: `# Loop, pool and connections as a simulation: which limit decides? (standard library)
import heapq

def loop_only(requests):                                              # steps on one loop: (arrival, name, [("cpu"|"wait", ms), …])
    ready, order, now, done = [], 0, 0, {}
    for at, name, steps in requests: heapq.heappush(ready, (at, order, name, at, list(steps))); order += 1
    while ready:
        at, _, name, came, steps = heapq.heappop(ready); now = max(now, at)
        while steps and steps[0][0] == "cpu": now += steps.pop(0)[1]   # nobody else runs meanwhile
        if steps: heapq.heappush(ready, (now + steps.pop(0)[1], order, name, came, steps)); order += 1
        else: done[name] = now - came
    return done

def through_pools(arrivals, stages):                                  # stages: (places, ms); a place is kept to the end
    free = [[0] * places for places, _ in stages]; result = []
    for at in arrivals:
        now, taken = at, []
        for i, (_, ms) in enumerate(stages): now = max(now, heapq.heappop(free[i])); taken.append(i); now += ms
        for i in taken: heapq.heappush(free[i], now)
        result.append(now - at)
    return result

good = [("cpu", 1), ("wait", 200), ("cpu", 1)]; bad = [("cpu", 200)]; health = [("cpu", 1)]
print("async waits: ", loop_only([(0, "a", good), (0, "b", good), (5, "health", health)]))
print("async blocks:", loop_only([(0, "a", bad), (0, "b", bad), (5, "health", health)]))

show = lambda times: f"first {min(times)}, last {max(times)} ms"
burst = [0] * 80
print("80 at once, 100 ms each")
print("   40 threads, 40 connections:", show(through_pools(burst, [(40, 0), (40, 100)])))
print("   80 threads, 15 connections:", show(through_pools(burst, [(80, 0), (15, 100)])))
print("   80 threads, 80 connections:", show(through_pools(burst, [(80, 0), (80, 100)])))
print("per second with 40 threads:", {ms: 40 * 1000 // ms for ms in (50, 100, 1000, 5000)})

def shared(limit):                                                    # payments hang for 5 s, shows need 50 ms
    pool, payments, shows = [0] * 40, [0] * limit, []
    heapq.heapify(pool)
    for t in range(0, 2000, 20):
        if payments[0] <= t: start = heapq.heappop(pool); end = max(t, start) + 5000; heapq.heappush(pool, end); heapq.heapreplace(payments, end)
        start = max(t, heapq.heappop(pool)); heapq.heappush(pool, start + 50); shows.append(start + 50 - t)
    return max(shows)
print("slowest show without a wall:", shared(40), "ms · with at most 10 for payments:", shared(10), "ms")`, out: `async waits:  {'health': 1, 'a': 202, 'b': 203}
async blocks: {'a': 200, 'b': 400, 'health': 396}
80 at once, 100 ms each
   40 threads, 40 connections: first 100, last 200 ms
   80 threads, 15 connections: first 100, last 600 ms
   80 threads, 80 connections: first 100, last 100 ms
per second with 40 threads: {50: 800, 100: 400, 1000: 40, 5000: 8}
slowest show without a wall: 4270 ms · with at most 10 for payments: 50 ms
` }, { title: 'PYTHON', name: "service.py", norun: true, src: `# main.py: the loop watches itself, slow neighbours get a wall
PAYMENTS = anyio.CapacityLimiter(10)

async def watch_loop():
    while True:
        t = time.perf_counter(); await asyncio.sleep(0.1)
        LOOP_DELAY.observe(time.perf_counter() - t - 0.1)
        THREADS_WAITING.set(to_thread.current_default_thread_limiter().statistics().tasks_waiting)

@asynccontextmanager
async def lifespan(app):
    async with httpx.AsyncClient(timeout=httpx.Timeout(5, connect=2)) as http, asyncio.TaskGroup() as tg:
        watcher = tg.create_task(watch_loop())
        yield {"http": http}
        watcher.cancel()

@router.get("/shows/{show_id}")                                       # sync driver → def
def show(show_id: int, db: Db) -> ShowOut: return services.get_show(db, show_id)

@router.get("/shows/{show_id}/page")                                  # three async services → together
async def page(show_id: int, request: Request) -> PageOut:
    http = request.state.http
    async with asyncio.TaskGroup() as tg:
        info = tg.create_task(fetch_show(http, show_id)); stars = tg.create_task(fetch_reviews(http, show_id))
    return PageOut(show=info.result(), reviews=stars.result())

@router.post("/orders/{order_id}/pay")                                # old SDK → its own few threads, with a limit in the call
async def pay(order_id: int) -> PaymentOut:
    place = object()
    try:
        with anyio.fail_after(0.5): await PAYMENTS.acquire_on_behalf_of(place)
    except TimeoutError: raise HTTPException(503, "payments are busy", headers={"Retry-After": "5"})
    try: return await run_in_threadpool(sdk.charge, order_id, timeout=5)
    finally: PAYMENTS.release_on_behalf_of(place)

@router.get("/tickets/{code}.pdf")                                    # calculates → another process
async def ticket(code: str) -> Response:
    pdf = await asyncio.get_running_loop().run_in_executor(PROCESSES, render_pdf, code)
    return Response(pdf, media_type="application/pdf")` }],
  quiz: [["An async def route calls requests.get, which takes 5 seconds. What happens to /health?",["It answers normally","It waits too, for the event loop stands still","It runs in another thread"],1,"async def runs on the only loop. A blocking call holds up everybody."],["40 threads, each def route takes 2 seconds. How many requests per second at most?",["20","40","80"],0,"40 places / 2 seconds = 20 per second and process."],["A timeout of 2 seconds lies around a function in a thread. What happens to the thread?",["It is stopped after 2 seconds","It goes on until its call returns","It is moved to the loop"],1,"Threads cannot be interrupted from outside. The limit belongs in the call itself."]],
  cheat: ["`async def` → event loop (one thread). `def` → thread pool (AnyIO, 40 per process). Same for dependencies.","Between two `await`s everybody waits. `await` only helps if something behind it really waits.","Waits with async lib: `async def`. Without: `def`. Calculates: process/worker. Mixed: `await run_in_threadpool(f, x)`.","Throughput of the pool = places / duration. The smallest pool (threads, connections) decides.","Hidden blockers: lazy loading, DNS, logging, large JSON, hashes, regular expressions.","Timeout into the call itself; a thread cannot be stopped. `requests` has no timeout by default.","Bulkhead: `CapacityLimiter(10)`, `max_concurrency=`, `Semaphore`. Better a quick 503.","Measure: delay of the loop, `limiter.statistics()`, waiting for a connection; `PYTHONASYNCIODEBUG=1`, `py-spy dump`."],
}),
/* == end sync-async-threadpool == */
};
