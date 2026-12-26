export default {
/* == flask-app-context == */
'flask-app-context': [
  ["m", "What is `flask.request`?", ["The Request object of the newest visitor","A proxy that finds the current Request at each access","A copy that Flask makes for every module","A thread lock"], 1, "`type(request)` is LocalProxy. The real object lies in a context variable."],
  ["m", "Two threads read `request.path` at the same time. Why do they get different values?", ["Each thread has its own value of the context variable behind the proxy","Flask locks the variable during a view","Each thread imports `flask` again","The path is stored in a dict under the user name"], 0, "Context variables are separate for each thread and each asyncio task."],
  ["m", "Which pair belongs to the application context?", ["`request` and `session`","`request` and `g`","`current_app` and `g`","`session` and `current_app`"], 2, "`request` and `session` need a visitor, the other two only the app."],
  ["m", "What does “Working outside of application context” mean?", ["The app has crashed","The route does not exist","Flask is not installed in this environment","Code asked for `current_app` or `g`, but no app context has been pushed"], 3, "Mostly in scripts, threads and at import time."],
  ["m", "A script needs `current_app.config`. What is the right repair?", ["`with app.app_context():` around the call","`with app.test_request_context():` around the call","`import request` at the top","Replace `current_app` by `g`"], 0, "There is an app but no visitor, so only the app context is needed."],
  ["m", "A nightly job calls a function that reads `request.args[\"user\"]`. What is the clean repair?", ["Push a test request context with an invented address","Give the function a parameter `user` and read `request` only in the view","Catch the RuntimeError","Store the user in a global variable"], 1, "A function that reads `request` can be used only where there is a visitor."],
  ["m", "In which order do `after_request` functions run?", ["In the order of registration","At random","In reverse order of registration","In alphabetical order"], 2, "Like layers: what was put on last is taken off first."],
  ["m", "A `before_request` function returns a string. What happens?", ["The string is ignored","An error 500","The string is put in front of the answer","It is the answer, and the view is not called"], 3, "None means “go on”. Everything else is a response."],
  ["m", "What do teardown functions receive?", ["The exception that was raised, or None","The response","The request","The name of the view"], 0, "They always run, but they can no longer change the answer."],
  ["m", "Where do you give back a database connection reliably?", ["At the end of each view","In a function with `@app.teardown_appcontext`","In `before_request` of the next request","In `__del__` of the connection"], 1, "It also runs when the view raised an exception."],
  ["m", "How long does `g.user` live?", ["Until the user logs out","Until the process ends","Until the end of the application context, so mostly one request","31 days"], 2, "`g` is new for every request. For longer use the session or a cache."],
  ["m", "Why `g.pop(\"db\", None)` and not `g.pop(\"db\")` in teardown?", ["It is faster","The connection is then closed twice","`g` has no `pop` with one argument","Perhaps this request never opened a connection"], 3, "The connection is opened lazily, only when somebody asks for it."],
  ["m", "What is the main benefit of `create_app()`?", ["Each test and each server can build an app with its own configuration","Views become faster","Flask then needs no routes","It replaces blueprints"], 0, "Besides, nothing happens at import, and circular imports disappear."],
  ["m", "Where does an extension store what belongs to one app?", ["On itself, in `self.app`","In `app.extensions`","In `g`","In an environment variable"], 1, "One extension object may serve several apps, for example in tests."],
  ["m", "What does `db.init_app(app)` do in the usual pattern?", ["It creates all tables","It starts the server","It binds an extension object that was created without an app to this app","It copies the app"], 2, "So `db` can be imported everywhere before there is an app."],
  ["m", "How does a thread get the configuration of the app?", ["Pass `current_app`","Use `request.app`","Nothing to do, threads inherit everything","Pass `current_app._get_current_object()` and open `app.app_context()` in the thread"], 3, "The proxy would be looked up in the thread, and there it finds nothing."],
  ["m", "What do you give a thread that has to send a mail after the request?", ["The plain values: address and name of the tool","The proxy `request`","The open database connection of the request","`g`"], 0, "When the thread runs, the request may be over."],
  ["m", "What does `flask --app tools remind` do before it calls your function?", ["It sends a request to `/remind`","It builds the app and pushes the application context","It starts a worker","It logs in an administrator"], 1, "So `current_app` works, but `request` does not."],
  ["m", "What is `with client:` around test calls good for?", ["It starts a real server","It makes the calls parallel","The context of the last request stays open, so `session` and `g` can be checked","It deletes the cookies"], 2, "Without it the context is gone when the call returns."],
  ["m", "Flask 3.1: a fixture keeps `app.app_context()` open during the whole test. What is the danger?", ["The client raises an exception","Routes are registered twice","The configuration is lost","All the requests of the test share one `g`"], 3, "An app context that is already there is reused. Data of the first request appear in the second."],
  ["o", `from flask import Flask, request
app = Flask("a")
with app.test_request_context("/tools?q=drill"):
    print(type(request).__name__, request.args["q"], type(request._get_current_object()).__name__)`, ["Request drill Request","LocalProxy drill Request","LocalProxy drill LocalProxy","LocalProxy None Request"], 1, "The proxy passes everything on, only `type()` shows what it is.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, current_app
app = Flask("tools")
try:
    print(current_app.name)
except RuntimeError as e:
    print(str(e).splitlines()[0])`, ["tools","None","Working outside of request context.","Working outside of application context."], 3, "Creating an app does not push its context.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, g
app = Flask("a")
seen = []
with app.app_context():
    g.x = 1
    with app.app_context():
        seen.append("x" in g)
    seen.append("x" in g)
print(seen)`, ["[False, True]","[True, True]","[False, False]","[True, False]"], 0, "Every pushed app context has a `g` of its own. After the pop the outer one is back.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask
app, log = Flask("a"), []
@app.after_request
def one(r): log.append(1); return r
@app.after_request
def two(r): log.append(2); return r
@app.before_request
def three(): log.append(3)
@app.before_request
def four(): log.append(4)
@app.get("/")
def home(): log.append("view"); return "ok"
app.test_client().get("/")
print(log)`, ["[3, 4, 'view', 1, 2]","[3, 4, 'view', 2, 1]","[4, 3, 'view', 2, 1]","[1, 2, 'view', 3, 4]"], 1, "before in order, after in reverse order.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask
app, log = Flask("a"), []
@app.before_request
def gate(): return "closed", 503
@app.after_request
def after(r): log.append(r.status_code); return r
@app.get("/")
def home(): log.append("view"); return "open"
r = app.test_client().get("/")
print(r.text, log)`, ["open ['view', 200]","closed ['view', 503]","closed [503]","closed []"], 2, "The answer of `before_request` replaces the view, but `after_request` still sees it.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, g
app = Flask("a")
@app.get("/")
def home():
    g.n = g.get("n", 0) + 1
    return str(g.n)
c = app.test_client()
print(c.get("/").text, c.get("/").text, end=" ")
with app.app_context():
    print(c.get("/").text, c.get("/").text)`, ["1 2 3 4","1 1 1 1","1 2 1 2","1 1 1 2"], 3, "Normally each request has a new `g`. With an open app context Flask 3.1 reuses it.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, has_app_context, has_request_context
app = Flask("a")
def where(): return has_app_context(), has_request_context()
with app.app_context(): a = where()
with app.test_request_context(): b = where()
print(where(), a, b)`, ["(False, False) (True, False) (True, True)","(False, False) (True, True) (True, True)","(True, False) (True, False) (True, True)","(False, False) (True, False) (False, True)"], 0, "A request context always brings an app context along.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, current_app
def create_app(days): app = Flask("t"); app.config["DAYS"] = days; return app
a, b = create_app(3), create_app(14)
def days(): return current_app.config["DAYS"]
with a.app_context():
    x = days()
    with b.app_context(): y = days()
    z = days()
print(x, y, z)`, ["3 3 3","3 14 3","3 14 14","14 14 14"], 1, "The same function asks another app each time: the one whose context is on top.", {"lib":"Flask 3.1"}],
  ["o", `from contextvars import ContextVar, copy_context
user = ContextVar("user", default="nobody")
def work(name):
    user.set(name)
    return user.get()
ctx = copy_context()
print(ctx.run(work, "Mia"), user.get(), ctx[user])`, ["Mia Mia Mia","Mia nobody nobody","Mia nobody Mia","nobody nobody Mia"], 2, "What is set inside `run` stays in that context. This is how one thread or task does not disturb another."],
  ["o", `class Proxy:
    def __init__(self, find): self.__dict__["find"] = find
    def __getattr__(self, name): return getattr(self.find(), name)
stack = []
p = Proxy(lambda: stack[-1])
stack.append("drill"); a = p.upper()
stack.append("saw"); b = p.upper()
stack.pop()
print(a, b, p.upper())`, ["DRILL DRILL DRILL","DRILL SAW SAW","DRILL SAW IndexError","DRILL SAW DRILL"], 3, "The proxy looks up the object at each access, so it always shows the current one."],
  ["o", `g, opened = {}, []
def get_db():
    if "db" not in g:
        opened.append("connection")
        g["db"] = len(opened)
    return g["db"]
def request(times):
    r = [get_db() for _ in range(times)]
    g.pop("db", None)
    return r
print(request(3), request(0), request(2), len(opened))`, ["[1, 1, 1] [] [2, 2] 2","[1, 2, 3] [] [4, 5] 5","[1, 1, 1] [] [1, 1] 1","[1, 1, 1] [] [3, 3] 3"], 0, "One connection per request, and none if nobody asks."],
  ["o", `from flask import Flask, request
app = Flask("a")
with app.test_request_context("/drill"):
    kept, real = request, request._get_current_object()
try: a = kept.path
except RuntimeError: a = "RuntimeError"
print(a, real.path)`, ["/drill /drill","RuntimeError /drill","/drill None","RuntimeError RuntimeError"], 1, "Who keeps the proxy has nothing after the context. The real object goes on living.", {"lib":"Flask 3.1"}],
  ["t", "How can `request` be global in Flask and still be right for each request?", "It is a proxy, an instance of LocalProxy from Werkzeug, and not the request itself. At every access it looks up the current object in a context variable and passes the access on. Threads and asyncio tasks have their own values of context variables, so two views at the same time reach two different objects. Before the view Flask pushes the request context, that is, it sets the variable, and afterwards it resets it. That is why the proxy fails with RuntimeError when no request is running. Whoever keeps it, for example for a thread, keeps only the deputy; `_get_current_object()` gives the real one."],
  ["t", "What is the difference between the application context and the request context?", "The application context tells which app is at work, it contains `current_app` and `g`. The request context belongs to a visitor and contains `request` and `session`. For a request Flask pushes both, and pops both at the end. In a script, a command or a worker there is an app but no visitor, so only the first one is pushed, with `app.app_context()` or automatically by `flask <command>`. A function that needs only the configuration or the database therefore works everywhere, one that reads `request` only in a view. In Flask 3.2 both are to be merged into one object, while the four names remain."],
  ["t", "Describe the path of a request through Flask, with all the hooks.", "The server calls the app with environ and start_response. Flask creates the contexts and pushes them, and the address is matched to a route. Then the `before_request` functions run in order; if one returns a value, the view is skipped. The view returns a value that is turned into a response. An exception goes to a matching error handler or becomes a 500. The `after_request` functions get the response in reverse order and return it. The answer goes to the server, and at the end the teardown functions run with the exception or None. They also run after errors, so resources are released there."],
  ["t", "What is `g` for, and what is it not for?", "`g` is an empty object that belongs to one application context, so practically to one request. I put there what several functions of the same request need: the database connection, the logged-in user, a request id. Usually it is filled lazily, `if \"db\" not in g`, and cleaned up in `teardown_appcontext` with `g.pop(\"db\", None)`. It is no cache, because the next request gets a new one, and no session, because nothing goes to the visitor. In a thread it is empty. In tests with a context that is kept open, several requests can share one `g` in Flask 3.1, which hides mistakes."],
  ["t", "Why do you use an application factory?", "A function `create_app(config)` builds the app instead of creating it while a module is imported. So every test can have an app of its own with another database, and several configurations can live in one process. Circular imports disappear, because models and views no longer import the app but use `current_app` and blueprints. Extensions are created without an app and bound with `init_app`. The servers can handle it: `flask --app tools run` finds `create_app` by itself, and gunicorn calls `\"tools:create_app()\"`. The order in the factory is: configuration, extensions, blueprints, error handlers, commands."],
  ["t", "How does the `init_app` pattern of extensions work?", "The extension is created at the top of a module without an app, so every module can import it. In the factory `init_app(app)` binds it: it sets default values with `app.config.setdefault`, registers hooks such as a teardown function, and stores its state for this app in `app.extensions`. It must not keep the app on itself, because one object may serve several apps, for example one per test. When it is used, it finds the right state through `current_app`. That is why a call like `db.create_all()` needs an application context outside of a request."],
  ["t", "A colleague starts a thread in a view and gets “Working outside of request context”. What do you advise?", "A new thread has empty context variables, so the proxy finds no request there. And the request may be over before the thread gets to work. I would read the needed values in the view and pass them as arguments. If the thread needs the configuration or the database, it gets the real app from `current_app._get_current_object()` and opens an application context of its own. `copy_current_request_context` exists, but then two threads share one request object, so I avoid it. And if the work must not get lost, such as a mail or a payment, I use a queue with a worker, because a thread dies together with the process."],
  ["t", "Is the global `request` a good design?", "It has two sides. Views and helpers stay short, and nothing has to be passed through five layers; decorators can check the user without changing signatures. On the other hand dependencies become invisible: a function that reads `request` somewhere inside cannot be used in a job, tests need a context, and a type checker does not notice anything. My rule is to read the proxies only at the edge, in views, decorators and hooks. The functions below receive plain values. FastAPI and Django pass the request explicitly, which is clearer, but in return needs parameters or dependency injection everywhere."],
  ["t", "How do you test code that needs a context?", "For most tests I use `app.test_client()`, because it sends a request through routing, hooks and view, and the contexts come by themselves. If I want to look at `session` or `g` afterwards, I put `with client:` around it, since this keeps the last context open. For a helper that reads `request` I use `app.test_request_context(\"/tools?q=drill\")`. For database code without a request `app.app_context()` is enough. I open contexts only around the lines that need them. If a fixture holds one open during the whole test, requests share `g` in Flask 3.1, and errors such as a missing login check stay hidden."],
  ["t", "How do you write a nightly job for a Flask application?", "As a command: a function with `@app.cli.command(\"remind\")`, started by cron or a scheduler as `flask --app tools remind`. Flask builds the app with the factory and pushes the application context, so configuration, database and extensions work as in a view. There is no `request`, therefore the functions it calls take their values as parameters. For long jobs I open a new context for each portion, so that connections and sessions are released in between. The command logs what it did, ends with an exit code other than 0 after errors, and can safely be started twice."],
  ["c", "A context of your own", "Write the class `Local` with `push(**values)` (a context manager) and the proxy `current`. Inside `with local.push(member=\"Mia\"):` the attribute `local.current.member` gives \"Mia\". Contexts can be nested; the inner one hides the outer one completely, and afterwards the outer one is back, also after an exception. Outside of every context an access raises `RuntimeError(\"outside of context\")`. Setting `local.current.x = 1` writes into the current context. An attribute that is missing raises AttributeError. Use a `ContextVar`, so that two contexts from `copy_context()` do not disturb each other.", `from contextlib import contextmanager
from types import SimpleNamespace

class Local:
    def __init__(self):
        self.current = SimpleNamespace()
    @contextmanager
    def push(self, **values):
        self.current = SimpleNamespace(**values)
        yield`, `from contextvars import copy_context
local = Local()
def outside(f):
    try: f()
    except RuntimeError as e: return str(e) == "outside of context"
    return False
assert outside(lambda: local.current.member), "nothing is pushed"
kept = local.current
with local.push(member="Mia", tool="drill"):
    assert local.current.member == "Mia" and kept.tool == "drill", "the proxy looks up anew"
    local.current.days = 3
    assert kept.days == 3
    with local.push(member="Ben"):
        assert kept.member == "Ben" and not hasattr(kept, "tool")
    assert kept.member == "Mia" and kept.days == 3
assert outside(lambda: kept.member)
try:
    with local.push(member="Zoe"): 1 / 0
except ZeroDivisionError: pass
assert outside(lambda: kept.member), "popped after an exception as well"
def view(name):
    with local.push(member=name):
        yield kept.member
        yield kept.member
a, b, ca, cb = view("A"), view("B"), copy_context(), copy_context()
assert [ca.run(next, a), cb.run(next, b), ca.run(next, a), cb.run(next, b)] == ["A", "B", "A", "B"]
ca.run(a.close); cb.run(b.close)`, `from contextlib import contextmanager
from contextvars import ContextVar
from types import SimpleNamespace

class Proxy:
    def __init__(self, var):
        object.__setattr__(self, "_var", var)

    def _find(self):
        try:
            return object.__getattribute__(self, "_var").get()
        except LookupError:
            raise RuntimeError("outside of context") from None

    def __getattr__(self, name):
        return getattr(self._find(), name)

    def __setattr__(self, name, value):
        setattr(self._find(), name, value)

class Local:
    def __init__(self):
        self._var = ContextVar("current")
        self.current = Proxy(self._var)

    @contextmanager
    def push(self, **values):
        token = self._var.set(SimpleNamespace(**values))
        try:
            yield self.current
        finally:
            self._var.reset(token)`],
  ["c", "The hooks of a request", "Write the class `App` with the decorators `before`, `after`, `teardown` and the method `handle(view)`. Order: `before` functions in order of registration (without arguments; if one returns something other than None, this is the answer, and neither the others nor the view run), then `view()`, then the `after` functions in reverse order (each gets the answer and returns the new one), then **all** `teardown` functions in reverse order with the exception or None. If a `before` function or the view raises an exception, the answer is \"500\", and the `after` functions still run. `handle` returns the answer. The decorators return the function unchanged.", `class App:
    def __init__(self):
        self.hooks = {"before": [], "after": [], "teardown": []}
    def before(self, f): self.hooks["before"].append(f); return f
    def after(self, f): self.hooks["after"].append(f); return f
    def teardown(self, f): self.hooks["teardown"].append(f); return f
    def handle(self, view):
        return view()`, `app, log = App(), []
gate = {"answer": None}
@app.before
def b1(): log.append("b1")
@app.before
def b2(): log.append("b2"); return gate["answer"]
@app.before
def b3(): log.append("b3")
@app.after
def a1(r): log.append("a1"); return r + "!"
@app.after
def a2(r): log.append("a2"); return r + "?"
@app.teardown
def t1(e): log.append(("t1", type(e).__name__))
@app.teardown
def t2(e): log.append(("t2", type(e).__name__))
assert b1.__name__ == "b1", "the decorator returns the function"
def view(): log.append("view"); return "ok"
assert app.handle(view) == "ok?!"
assert log == ["b1", "b2", "b3", "view", "a2", "a1", ("t2", "NoneType"), ("t1", "NoneType")], log
log.clear()
assert app.handle(lambda: 1 / 0) == "500?!"
assert log[-2:] == [("t2", "ZeroDivisionError"), ("t1", "ZeroDivisionError")] and "a1" in log
log.clear(); gate["answer"] = "closed"
assert app.handle(view) == "closed?!"
assert log == ["b1", "b2", "a2", "a1", ("t2", "NoneType"), ("t1", "NoneType")], log
gate["answer"] = ""
assert app.handle(view) == "?!", "an empty text is an answer too"`, `class App:
    def __init__(self):
        self.hooks = {"before": [], "after": [], "teardown": []}

    def before(self, f): self.hooks["before"].append(f); return f
    def after(self, f): self.hooks["after"].append(f); return f
    def teardown(self, f): self.hooks["teardown"].append(f); return f

    def _dispatch(self, view):
        for f in self.hooks["before"]:
            answer = f()
            if answer is not None:
                return answer
        return view()

    def handle(self, view):
        error = None
        try:
            try:
                answer = self._dispatch(view)
            except Exception as e:
                error, answer = e, "500"
            for f in reversed(self.hooks["after"]):
                answer = f(answer)
            return answer
        finally:
            for f in reversed(self.hooks["teardown"]):
                f(error)`],
  ["c", "An extension for several apps", "Apps are simple objects with the dicts `config` and `extensions`. Write the extension `Stock(app=None)`. `init_app(app)` sets the default `STOCK_LIMIT = 2` in the configuration if it is missing, and puts a new state into `app.extensions[\"stock\"]`. `add(tool)` and `tools()` work on the state of the app that `current_app()` returns at that moment; `tools()` returns a list. When the limit of this app is reached, `add` raises `ValueError`. If the extension was never bound to the current app, both raise `RuntimeError`. The extension must not store any app or tool on itself.", `class FakeApp:
    def __init__(self, **config): self.config, self.extensions = config, {}

_app = []
def current_app(): return _app[-1]

class Stock:
    def __init__(self, app=None):
        self.items = []
    def init_app(self, app):
        self.app = app
    def add(self, tool):
        self.items.append(tool)
    def tools(self):
        return self.items`, `a, b, c = FakeApp(), FakeApp(STOCK_LIMIT=3), FakeApp()
stock = Stock(); stock.init_app(a); stock.init_app(b)
assert a.config["STOCK_LIMIT"] == 2 and b.config["STOCK_LIMIT"] == 3, "a default never overwrites"
assert "stock" in a.extensions and a.extensions["stock"] is not b.extensions["stock"]
_app.append(a); stock.add("drill")
_app.append(b); assert stock.tools() == [], "the other app has its own stock"
for t in ("saw", "ladder", "hammer"): stock.add(t)
def error(f, *args):
    try: f(*args)
    except Exception as e: return type(e).__name__
assert error(stock.add, "axe") == "ValueError" and len(stock.tools()) == 3
_app.pop(); assert stock.tools() == ["drill"]
stock.add("tape"); assert error(stock.add, "axe") == "ValueError"
_app.append(c); assert error(stock.tools) == "RuntimeError" and error(stock.add, "x") == "RuntimeError"
assert not any(v for v in vars(stock).values()), "nothing on the extension itself"
Stock(c); assert stock.tools() == [], "Stock(app) binds at once"`, `class FakeApp:
    def __init__(self, **config): self.config, self.extensions = config, {}

_app = []
def current_app(): return _app[-1]

class Stock:
    def __init__(self, app=None):
        if app is not None:
            self.init_app(app)

    def init_app(self, app):
        app.config.setdefault("STOCK_LIMIT", 2)
        app.extensions["stock"] = []

    def _state(self):
        app = current_app()
        if "stock" not in app.extensions:
            raise RuntimeError("Stock is not bound to this app: call init_app(app)")
        return app, app.extensions["stock"]

    def add(self, tool):
        app, items = self._state()
        if len(items) >= app.config["STOCK_LIMIT"]:
            raise ValueError("the shelf is full")
        items.append(tool)

    def tools(self):
        return list(self._state()[1])`],
],
/* == end flask-app-context == */
/* == flask-routing-blueprints == */
'flask-routing-blueprints': [
  ["m", "What is an endpoint in Flask?", ["The last part of the address","The name under which a rule finds its view function","The IP address of the server","The end of a request"], 1, "If you say nothing, it is the name of the function, with the name of the blueprint in front."],
  ["m", "The rule is `/tools/<int:id>` and somebody asks for `/tools/abc`. What happens?", ["404, and the view is not called","500, because `int(\"abc\")` fails","The view gets `id=None`","400 Bad Request"], 0, "The converter decides whether the rule fits at all."],
  ["m", "Which rule answers `/tools/new`?", ["The one registered first","`/tools/<slug>`","`/tools/new`, whatever the order","`/tools/<path:p>`"], 2, "Werkzeug puts fixed text before placeholders."],
  ["m", "Which converter also accepts slashes?", ["string","any","uuid","path"], 3, "It is meant for files in folders and is therefore asked last."],
  ["m", "The rule is `/members/`. What does `GET /members` give?", ["A redirect 308 to `/members/`","404","The page at once","405"], 0, "A rule with a slash at the end is like a folder."],
  ["m", "The rule is `/hours`. What does `GET /hours/` give?", ["A redirect to `/hours`","404","The page at once","500"], 1, "A redirect exists only in the other direction."],
  ["m", "Only GET is registered, and a DELETE comes. What is the answer?", ["404","501","405 with the header `Allow`","200 without a body"], 2, "The address exists, but not with this method."],
  ["m", "Why `url_for(\"tool\", id=7)` and not `\"/tools/7\"`?", ["It is faster","Browsers cannot read typed addresses","It encrypts the number","If the rule changes, all the links change too, and a wrong name fails loudly"], 3, "Besides, values are escaped and a prefix of the app is considered."],
  ["m", "What does `url_for(\"tools\", q=\"drill\")` do with `q`, if the rule has no placeholder `q`?", ["It puts it behind the question mark","It raises BuildError","It ignores it","It adds a rule"], 0, "The result is `/tools?q=drill`. Only placeholders of the rule are filled into the path."],
  ["m", "`@login_required` stands above `@app.get(\"/admin\")`. What is the result?", ["A SyntaxError","The page is not protected","The check runs twice","405"], 1, "The route registers what lies below it, and that is the function without the check."],
  ["m", "All views have a decorator without `functools.wraps`. What does Flask say?", ["Nothing","404 for all pages","“View function mapping is overwriting an existing endpoint function”","ImportError"], 2, "All of them are then called `wrapper`, so the endpoints collide."],
  ["m", "What happens at `@bp.get(\"/x\")` before the blueprint is registered?", ["The route is active at once","A request is sent","An error, because there is no app","It is only remembered"], 3, "`register_blueprint` unpacks the parcel. That is why the module needs no app."],
  ["m", "Blueprint `loans`, function `show`. What is the endpoint?", ["`loans.show`","`show`","`/loans/show`","`show.loans`"], 0, "So `tools.show` and `loans.show` can live side by side."],
  ["m", "What does `url_for(\".show\", id=4)` mean?", ["The start page","`show` in the blueprint of the current request","A hidden file","`show` of the app"], 1, "The dot stands for the current blueprint."],
  ["m", "How do you protect all pages of an admin blueprint reliably?", ["A comment in the file","`url_prefix=\"/secret\"`","A login check in `@bp.before_request`","`robots.txt`"], 2, "One place for the whole area, so no page can be forgotten."],
  ["m", "Which 404 is not caught by `@bp.errorhandler(404)`?", ["`abort(404)` in a view of the blueprint","`abort(404)` in a function called by the view","`get_or_404` in the view","An address below the prefix for which there is no rule"], 3, "Without a rule the blueprint is unknown, so the handler of the app answers."],
  ["m", "What belongs into `to_python` of a converter?", ["Turning text into a value, for example T-0042 into 42","The query for the object in the database","The check of the login","The HTML of the page"], 0, "Queries there would run before the login check, during the search for the rule."],
  ["m", "Which import closes a circle?", ["The factory imports a blueprint","A blueprint imports the factory or a global `app`","A blueprint imports `db` from `extensions`","A test imports the factory"], 1, "The arrows go only: factory → packages → extensions."],
  ["m", "Two blueprints each have a template `show.html` in their own template folder. What happens?", ["Flask chooses the one of the current blueprint","An error at start-up","The first one found wins, for both","They are joined"], 2, "Templates share one namespace. Put them into subfolders: `loans/show.html`."],
  ["m", "Where do you see all the rules of an app?", ["`pip list`","`flask --app tools shell` only","In the log of the browser","`flask --app tools routes`"], 3, "It shows endpoint, methods and rule. A forgotten blueprint is missing there."],
  ["o", `from flask import Flask
app = Flask("a")
@app.get("/t/<x>")
def a(x): return f"a{x!r}"
@app.get("/t/<int:x>")
def b(x): return f"b{x!r}"
c = app.test_client()
print(c.get("/t/7").text, c.get("/t/-7").text, c.get("/t/007").text)`, ["b7 a'-7' b7","a'7' a'-7' a'007'","b7 b-7 b7","b7 a'-7' a'007'"], 0, "int is asked before string. It takes only digits, and 007 becomes 7.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask
app = Flask("a")
@app.get("/a/")
def a(): return "a"
@app.get("/b")
def b(): return "b"
c = app.test_client()
print([c.get(p).status_code for p in ("/a/", "/a", "/b", "/b/")])`, ["[200, 200, 200, 200]","[200, 404, 200, 404]","[200, 308, 200, 404]","[200, 308, 200, 308]"], 2, "With a slash in the rule: redirect. Without: 404.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, url_for
app = Flask("a")
@app.get("/tools/<int:id>")
def tool(id): return ""
with app.test_request_context():
    print(url_for("tool", id=7, tab="big photos"))`, ["/tools/7/big photos","/tools/7?tab=big+photos","/tools/7","/tools/<int:id>?id=7&tab=big+photos"], 1, "What is no placeholder goes behind the question mark, escaped.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, Blueprint, url_for
bp = Blueprint("loans", __name__, url_prefix="/loans")
@bp.get("/<int:id>")
def show(id): return ""
app = Flask("a")
app.register_blueprint(bp)
app.register_blueprint(bp, url_prefix="/old", name="old")
with app.test_request_context():
    print(url_for("loans.show", id=1), url_for("old.show", id=1))`, ["/loans/1 /loans/1","/old/1 /old/1","/loans/1 /old/loans/1","/loans/1 /old/1"], 3, "Registered twice, with another prefix and another name.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask
app = Flask("a")
def deco(f):
    def wrapper(): return f()
    return wrapper
try:
    @app.get("/a")
    @deco
    def a(): return "a"
    @app.get("/b")
    @deco
    def b(): return "b"
    print("fine")
except AssertionError as e: print(str(e)[-8:])`, ["wrapper","fine","a","function"], 0, "Both endpoints are called `wrapper`. `functools.wraps` keeps the real name.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask
app = Flask("a")
def closed(f): return lambda: "closed"
@closed
@app.get("/a")
def a(): return "open"
@app.get("/b")
@closed
def b(): return "open"
c = app.test_client()
print(c.get("/a").text, c.get("/b").text)`, ["closed closed","open open","open closed","closed open"], 2, "`@app.get` registers what lies below it. At /a that is the unprotected function.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, Blueprint, abort
bp = Blueprint("x", __name__, url_prefix="/x")
@bp.get("/<int:id>")
def show(id): abort(404)
@bp.errorhandler(404)
def e1(e): return "bp", 404
app = Flask("a")
app.register_blueprint(bp)
@app.errorhandler(404)
def e2(e): return "app", 404
c = app.test_client()
print(c.get("/x/1").text, c.get("/x/y").text)`, ["bp bp","bp app","app app","app bp"], 1, "/x/y fits no rule, so no blueprint is known.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask
app = Flask("a")
@app.get("/t")
def show(): return "list"
@app.post("/t")
def create(): return "new", 201
c = app.test_client()
print(c.get("/t").text, c.post("/t").status_code, c.put("/t").status_code, sorted(c.put("/t").allow))`, ["list 201 404 []","list 201 405 ['GET', 'POST']","list 200 405 ['GET', 'HEAD', 'OPTIONS', 'POST']","list 201 405 ['GET', 'HEAD', 'OPTIONS', 'POST']"], 3, "Two functions share one address. HEAD and OPTIONS come by themselves.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, Blueprint, request
inner = Blueprint("loans", __name__, url_prefix="/loans")
@inner.get("/")
def show(): return request.endpoint
outer = Blueprint("admin", __name__, url_prefix="/admin")
outer.register_blueprint(inner)
app = Flask("a")
app.register_blueprint(outer)
print(app.test_client().get("/admin/loans/").text)`, ["admin.loans.show","loans.show","admin.show","show"], 0, "Nested blueprints join both the prefixes and the names.", {"lib":"Flask 3.1"}],
  ["o", `import re
rule = re.compile(r"/tools/(?P<id>\\d+)")
print([bool(rule.fullmatch(p)) for p in ("/tools/7", "/tools/7/", "/tools/x", "/tools/")])`, ["[True, True, False, False]","[True, False, False, False]","[True, False, True, False]","[True, True, False, True]"], 1, "The whole address has to fit, and the slash at the end is a character like any other."],
  ["o", `rules = [("/tools/<path>", 200), ("/tools/<slug>", 100), ("/tools/<int>", 50), ("/tools/new", 0)]
def match(path):
    tail = path.removeprefix("/tools/")
    fits = {"/tools/new": tail == "new", "/tools/<int>": tail.isdigit(), "/tools/<slug>": "/" not in tail, "/tools/<path>": True}
    return next(r for r, w in sorted(rules, key=lambda r: r[1]) if fits[r])
print(match("/tools/new"), match("/tools/a/b"), match("/tools/12"))`, ["/tools/<path> /tools/<path> /tools/<path>","/tools/new /tools/<slug> /tools/<int>","/tools/new /tools/<path> /tools/<int>","/tools/<slug> /tools/<path> /tools/<slug>"], 2, "Sorted by weight: narrow first. Only path takes the slash."],
  ["o", `class Blueprint:
    def __init__(self, name, prefix): self.name, self.prefix, self.later = name, prefix, []
    def get(self, rule):
        def deco(f): self.later.append((rule, f)); return f
        return deco
    def register(self, app):
        for rule, f in self.later: app[self.prefix + rule] = f"{self.name}.{f.__name__}"
app, bp = {}, Blueprint("loans", "/loans")
@bp.get("/new")
def form(): ...
before = len(app)
bp.register(app)
print(before, app)`, ["1 {'/loans/new': 'loans.form'}","0 {'/new': 'form'}","0 {'/loans/new': 'form'}","0 {'/loans/new': 'loans.form'}"], 3, "The decorator only remembers. The registration adds prefix and name."],
  ["t", "What happens between `@app.route(\"/tools/<int:id>\")` and the call of the function?", "At import the decorator calls `add_url_rule`: the pattern with its methods and the endpoint goes into the URL map, the function into `view_functions` under the same name. When a request comes, Werkzeug compares path and method with the rules. Fixed parts win over placeholders, and narrow converters over wide ones. The converter turns the text into a value. The result is an endpoint and a dict of arguments. If nothing fits, there is a 404; if only the method is wrong, a 405 with the allowed methods. Then the hooks run, and Flask calls `view_functions[endpoint](**arguments)`."],
  ["t", "How does Flask decide when several rules fit an address, and how do Django and Starlette do it?", "Werkzeug gives the parts of a rule a weight. Fixed text comes before placeholders, `int` before `string`, and `path` last. So `/tools/new` always wins over `/tools/<slug>`, no matter in which file it stands or in which order the blueprints are registered. Django and Starlette walk through a list from top to bottom and take the first rule that fits, so there the special one has to stand above the general one. Two identical patterns are not reported by Flask; the one registered first wins, so I look at `flask routes` when I am in doubt."],
  ["t", "Explain the trap with the slash at the end of an address.", "In Flask the slash belongs to the rule. If the rule ends with one, the address is like a folder, and a request without a slash is redirected with 308. If the rule ends without one, a request with a slash gives 404. Problems come with clients that follow no redirects or change the method: a POST then seems to vanish. I decide on one form per project, for APIs mostly without a slash, and test it. `strict_slashes=False` accepts both, but then a page has two addresses, which is bad for caches and search engines. In templates `url_for` always writes the right form."],
  ["t", "What is a blueprint, and which problems does it solve?", "It is an object that collects routes, hooks, error handlers, templates and static files without an app being there. Only `app.register_blueprint(bp)` in the factory carries out what was collected, with a prefix for the addresses and the name in front of the endpoints. This solves three problems: a large site can be divided into areas that are read and tested on their own; circular imports disappear, since the modules no longer need the app; and names do not collide, as `loans.show` and `tools.show` are different. Hooks such as a login check hold for the whole area. One blueprint can also be registered several times."],
  ["t", "How do you lay out a Flask project with 40 routes?", "By topic: a package per area, such as loans, members, admin and api, each with its blueprint, its service functions and its templates in a subfolder with the same name. The views are thin; they read the request, call a service function and choose the answer. The services do not import Flask and can be tested without it. `extensions.py` contains the extensions without an app, and the factory in `__init__.py` binds the extensions and registers the blueprints. Imports go only from the factory to the packages and from there to the extensions. The tests follow the same structure, and `flask routes` serves as an overview."],
  ["t", "When do you write a converter of your own, and what do you leave out of it?", "When the same form of value occurs in many addresses and each view would check and convert it, for example a label such as T-0042, a date or a list of numbers. The class has `regex` for the form, `to_python` for the way in and `to_url` for `url_for`. If a value has the right form but is invalid, I raise `ValidationError`, so the rule does not fit. I do not query the database in it, because the converter runs during routing, before the login check and the hooks, and because `url_for` would need whole objects. Loading belongs in the view or a small helper such as `get_or_404`."],
  ["t", "Why is the order of decorators important in Flask?", "Decorators are applied from the bottom to the top. `@app.get(...)` registers exactly the object that it receives, and returns it. If `@login_required` stands below it, the wrapped function is registered, and the check runs. If it stands above, the route already knows the bare function, and the check is never called, although the code looks right. That is a security hole that only a test without a login finds. Besides, own decorators need `functools.wraps`, or else all views are called `wrapper` and the endpoints collide. For whole areas I prefer a hook of the blueprint."],
  ["t", "How do you give an API JSON errors while the pages keep HTML errors?", "Errors raised in views of the API blueprint can be handled by `@api.errorhandler`. But this does not catch addresses that fit no rule, since the blueprint is unknown then, nor a 405. So I register the handler on the app, for `HTTPException`, and decide by the path, for example `request.path.startswith(\"/api/\")`: then I return problem details as JSON, otherwise the HTML page. The Accept header is less reliable, because many clients send `*/*`. Unexpected exceptions get a general 500 without details, and the traceback goes to the log. A test for an unknown address, a wrong method and an exception secures this."],
  ["t", "What are the advantages of `url_for`, and when does it fail?", "It writes the address from the endpoint and the values, so a change of the rule changes all links, values are escaped, and a prefix such as `/lib` in front of the app is included. A misspelt endpoint or a missing value raises BuildError, which a test finds. With `_external=True` it creates the whole address for mails. Outside of a request it fails, unless `SERVER_NAME` is set, because nobody knows the host. Behind a proxy it writes http or the internal name if `ProxyFix` is missing. In JavaScript I pass the finished addresses in data attributes instead of joining strings there."],
  ["t", "`MethodView` or functions: what do you choose?", "Mostly functions, because each view can be read on its own, and `@bp.get` and `@bp.post` say at once what happens. `MethodView` groups the methods of one address in a class with `get`, `put` and `delete`, and pays off when there are many similar resources: a base class contains list, create and delete, and the subclasses name only the model. The decorators for all methods stand in the attribute `decorators`. By default Flask creates an instance per request, so attributes are safe; with `init_every_request = False` it is one for all, which is a bit faster, but then nothing about a request may be stored on self."],
  ["c", "A router", "Write the class `Router`. `add(method, pattern, endpoint)` accepts patterns with `<name>`, `<int:name>` and `<path:name>`. `match(method, path)` returns `(endpoint, values)`. The rules for the winner, part by part from the left: fixed text before `int` before a plain placeholder before `path`, independent of the order of adding. `int` fits only digits and gives an int; a plain placeholder fits one or more characters without a slash; `path` one or more characters of any kind. If only the method is wrong, raise `NotAllowed` with the sorted list of allowed methods as its argument; if nothing fits, `NotFound`. All patterns begin with a slash, and a placeholder always fills a whole part between slashes; `path` stands only at the end.", `import re

class NotFound(Exception): pass
class NotAllowed(Exception): pass

class Router:
    def __init__(self):
        self.rules = []
    def add(self, method, pattern, endpoint):
        self.rules.append((method, pattern, endpoint))
    def match(self, method, path):
        for m, pattern, endpoint in self.rules:
            if m == method and pattern == path:
                return endpoint, {}
        raise NotFound(path)`, `r = Router()
r.add("GET", "/files/<path:p>", "file")
r.add("GET", "/tools/<path:rest>", "rest")
r.add("GET", "/tools/<slug>", "name")
r.add("GET", "/tools/<int:id>", "id")
r.add("GET", "/tools/new", "new")
r.add("PUT", "/tools/<int:id>", "put")
r.add("GET", "/<area>/new/help", "help")
r.add("GET", "/", "home")
assert r.match("GET", "/") == ("home", {})
assert r.match("GET", "/tools/new") == ("new", {}), "fixed text wins"
assert r.match("GET", "/tools/7") == ("id", {"id": 7}) and r.match("GET", "/tools/-7") == ("name", {"slug": "-7"})
assert r.match("GET", "/tools/a/b") == ("rest", {"rest": "a/b"})
assert r.match("GET", "/files/2026/x.jpg") == ("file", {"p": "2026/x.jpg"})
assert r.match("PUT", "/tools/7") == ("put", {"id": 7})
assert r.match("GET", "/loans/new/help") == ("help", {"area": "loans"})
assert r.match("GET", "/tools/new/help") == ("rest", {"rest": "new/help"}), "fixed “tools” wins at the first part"
def error(m, p):
    try: r.match(m, p)
    except (NotFound, NotAllowed) as e: return type(e).__name__, e.args[0]
assert error("DELETE", "/tools/7") == ("NotAllowed", ["GET", "PUT"])
assert error("GET", "/nothing")[0] == "NotFound" and error("GET", "/tools/")[0] == "NotFound"
r.add("GET", "/a.b", "dot"); assert error("GET", "/aXb")[0] == "NotFound", "a dot is a dot"`, `import re

class NotFound(Exception): pass
class NotAllowed(Exception): pass

KINDS = {"int": (1, r"\\d+", int), "": (2, r"[^/]+", str), "path": (3, r".+", str)}

class Router:
    def __init__(self):
        self.rules = []

    def add(self, method, pattern, endpoint):
        weight, regex, convert = [], [], {}
        for part in pattern.split("/"):
            if part.startswith("<"):
                kind, _, name = part[1:-1].rpartition(":")
                w, expression, to = KINDS[kind]
                weight.append(w)
                regex.append(f"(?P<{name}>{expression})")
                convert[name] = to
            else:
                weight.append(0)
                regex.append(re.escape(part))
        self.rules.append((weight, re.compile("/".join(regex)), method, endpoint, convert))
        self.rules.sort(key=lambda rule: rule[0])

    def match(self, method, path):
        allowed = set()
        for _, regex, m, endpoint, convert in self.rules:
            found = regex.fullmatch(path)
            if not found:
                continue
            if m == method:
                return endpoint, {k: convert[k](v) for k, v in found.groupdict().items()}
            allowed.add(m)
        if allowed:
            raise NotAllowed(sorted(allowed))
        raise NotFound(path)`],
  ["c", "Write addresses", "Write `url_for(rules, endpoint, **values)`. `rules` is a dict from endpoint to pattern, such as `{\"loans.show\": \"/loans/<int:id>\"}` with `<name>`, `<int:name>` or `<path:name>`. Placeholders are filled with the escaped value (a slash is escaped as `%2F`, except for `path`); what is left over goes behind `?` in the given order, encoded with `urlencode`, and values that are None are left out. `_anchor=\"x\"` is added at the very end as `#x`. An unknown endpoint or a missing value raises `BuildError`; so does a value for `int` that is not an int. An endpoint with a dot in front belongs to the blueprint given as `_blueprint`.", `import re
from urllib.parse import quote, urlencode

class BuildError(Exception): pass

def url_for(rules, endpoint, **values):
    return rules[endpoint]`, `rules = {"tools.show": "/tools/<int:id>", "tools.list": "/tools", "loans.show": "/loans/<int:id>",
         "by_name": "/tools/<slug>", "photo": "/photos/<path:p>", "two": "/<int:a>/x/<b>"}
assert url_for(rules, "tools.show", id=7) == "/tools/7"
assert url_for(rules, "tools.show", id=7, tab="big photos", page=2) == "/tools/7?tab=big+photos&page=2"
assert url_for(rules, "tools.list", q=None) == "/tools" and url_for(rules, "tools.list", q="") == "/tools?q="
assert url_for(rules, "by_name", slug="a/b c") == "/tools/a%2Fb%20c"
assert url_for(rules, "photo", p="2026/ä.jpg") == "/photos/2026/%C3%A4.jpg"
assert url_for(rules, "two", a=1, b=2) == "/1/x/2"
assert url_for(rules, "tools.show", id=7, _anchor="photos", tab=1) == "/tools/7?tab=1#photos"
assert url_for(rules, ".show", id=1, _blueprint="loans") == "/loans/1"
def bad(*a, **k):
    try: url_for(rules, *a, **k)
    except BuildError: return True
assert bad("nope") and bad("tools.show") and bad("tools.show", id="abc") and bad("tools.show", idd=3)
assert bad(".show", id=1) and bad(".nope", id=1, _blueprint="loans")`, `import re
from urllib.parse import quote, urlencode

class BuildError(Exception): pass

def url_for(rules, endpoint, _anchor=None, _blueprint=None, **values):
    if endpoint.startswith("."):
        endpoint = f"{_blueprint}{endpoint}"
    if endpoint not in rules:
        raise BuildError(f"no endpoint {endpoint!r}")

    def fill(match):
        kind, name = match[1], match[2]
        if values.get(name) is None:
            raise BuildError(f"value for {name!r} is missing")
        value = values.pop(name)
        if kind == "int" and not isinstance(value, int):
            raise BuildError(f"{name!r} must be an int")
        return quote(str(value), safe="/" if kind == "path" else "")

    url = re.sub(r"<(?:(\\w+):)?(\\w+)>", fill, rules[endpoint])
    rest = {k: v for k, v in values.items() if v is not None}
    if rest:
        url += "?" + urlencode(rest)
    if _anchor is not None:
        url += "#" + quote(str(_anchor))
    return url`],
  ["c", "Blueprints", "Write `Blueprint(name, prefix=\"\")` and `App`. `bp.route(rule)` and `app.route(rule)` are decorators that return the function unchanged. `bp.before(f)` remembers a check for this blueprint, and `bp.register(other, prefix=None)` nests another blueprint. `app.register(bp, prefix=None)` carries everything out; a given prefix replaces that of the blueprint. `app.rules` is a dict from address to endpoint (`\"admin.loans.show\"`). `app.handle(path)` runs the checks from the outside to the inside, then the view; the first result that is not None is the answer. An unknown address gives `\"404\"`. A name that is registered twice at the same place raises `ValueError`. What is added to a blueprint after its registration has no effect.", `class Blueprint:
    def __init__(self, name, prefix=""):
        self.name, self.prefix, self.routes, self.checks, self.children = name, prefix, [], [], []
    def route(self, rule):
        def deco(f): self.routes.append((rule, f)); return f
        return deco
    def before(self, f): self.checks.append(f); return f
    def register(self, other, prefix=None): self.children.append((other, prefix))

class App:
    def __init__(self):
        self.rules, self.views = {}, {}
    def route(self, rule):
        def deco(f): self.rules[rule] = f.__name__; self.views[rule] = ([], f); return f
        return deco
    def register(self, bp, prefix=None):
        pass
    def handle(self, path):
        return self.views[path][1]() if path in self.views else "404"`, `log, staff = [], {"ok": False}
loans, admin, app = Blueprint("loans", "/loans"), Blueprint("admin", "/admin"), App()
@loans.route("/show")
def show(): return "loan"
@loans.before
def c1(): log.append("loans")
@admin.route("/show")
def show2(): return "numbers"
@admin.before
def c2():
    log.append("admin")
    if not staff["ok"]: return "403"
@app.route("/")
def home(): return "home"
assert show() == "loan" and app.rules == {"/": "home"}
admin.register(loans)
app.register(loans); app.register(admin)
assert app.rules == {"/": "home", "/loans/show": "loans.show", "/admin/show": "admin.show2", "/admin/loans/show": "admin.loans.show"}, app.rules
assert app.handle("/loans/show") == "loan" and log == ["loans"]
log.clear(); assert app.handle("/admin/loans/show") == "403" and log == ["admin"], "the outer check stops it"
staff["ok"] = True; log.clear()
assert app.handle("/admin/loans/show") == "loan" and log == ["admin", "loans"]
assert app.handle("/") == "home" and app.handle("/loans/x") == "404" and len(log) == 2
try: app.register(loans, "/v2"); raise SystemExit("same name twice")
except ValueError: pass
v2 = App(); v2.register(loans, "/v2/loans"); assert v2.rules == {"/v2/loans/show": "loans.show"}
@loans.route("/late")
def late(): return "late"
assert v2.handle("/v2/loans/late") == "404", "registered is registered"`, `class Blueprint:
    def __init__(self, name, prefix=""):
        self.name, self.prefix, self.routes, self.checks, self.children = name, prefix, [], [], []

    def route(self, rule):
        def deco(f):
            self.routes.append((rule, f))
            return f
        return deco

    def before(self, f):
        self.checks.append(f)
        return f

    def register(self, other, prefix=None):
        self.children.append((other, prefix))

class App:
    def __init__(self):
        self.rules, self.views, self.names = {}, {}, set()

    def route(self, rule):
        def deco(f):
            self._add(rule, f.__name__, [], f)
            return f
        return deco

    def _add(self, rule, endpoint, checks, f):
        self.rules[rule] = endpoint
        self.views[rule] = (checks, f)

    def register(self, bp, prefix=None):
        self._unpack(bp, prefix, "", "", [])

    def _unpack(self, bp, prefix, base, outer, checks):
        name = f"{outer}{bp.name}"
        if name in self.names:
            raise ValueError(f"the name {name!r} is already registered")
        self.names.add(name)
        base += bp.prefix if prefix is None else prefix
        checks = checks + bp.checks
        for rule, f in bp.routes:
            self._add(base + rule, f"{name}.{f.__name__}", checks, f)
        for child, child_prefix in bp.children:
            self._unpack(child, child_prefix, base, name + ".", checks)

    def handle(self, path):
        if path not in self.views:
            return "404"
        checks, view = self.views[path]
        for check in checks:
            answer = check()
            if answer is not None:
                return answer
        return view()`],
],
/* == end flask-routing-blueprints == */
};
