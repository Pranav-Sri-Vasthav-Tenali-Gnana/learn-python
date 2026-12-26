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
/* == flask-templates-forms == */
'flask-templates-forms': [
  ["m", "When does Flask escape `{{ name }}` by itself?", ["In templates whose file name ends with .html, .htm, .xml, .xhtml or .svg","In every template, whatever its name","Only with the filter `|e`","Only if DEBUG is on"], 0, "And for `render_template_string`. A file `mail.html.j2` is not escaped."],
  ["m", "What does `|safe` do?", ["It cleans dangerous HTML","It switches escaping off for this value","It checks the value for scripts","It encrypts the value"], 1, "You vouch for the text. For foreign HTML use a cleaner such as nh3."],
  ["m", "What is XSS?", ["A second session of the same user","Too many requests","Foreign script code that runs in the browser of your visitors","A wrong password"], 2, "It happens when input gets into a page as markup."],
  ["m", "What is wrong with `render_template_string(\"Hello \" + name)`?", ["It is too slow","It needs a file","Nothing, everything is escaped","The input becomes part of the template, so `{{ config }}` is carried out"], 3, "That is template injection. Pass the name as a value."],
  ["m", "How do you put data into a script in a template?", ["`const t = {{ tool|tojson }};`","`const t = \"{{ tool }}\";`","`const t = {{ tool|safe }};`","`const t = {{ tool|e }};`"], 0, "tojson writes valid JSON and replaces `<`, so that the tag cannot be closed."],
  ["m", "Why does an attribute need quotes, `title=\"{{ x }}\"`?", ["Jinja demands it","Without them a blank in the value begins a new attribute, such as onclick","Because of umlauts","For the screen reader"], 1, "A blank is not escaped."],
  ["m", "What happens to text outside of a block in a template with `{% extends %}`?", ["It is put at the top","An error is raised","It is not shown","It is put at the end"], 2, "The parent only takes the blocks."],
  ["m", "What does `{{ super() }}` do in a block?", ["It calls the view","It loads the template again","It ends the block","It inserts the content of the block in the parent template"], 3, "So you add something without replacing the rest."],
  ["m", "What is the difference between a macro and an include?", ["A macro gets arguments, an include sees the variables of its place","A macro is only for CSS","An include can take arguments, a macro cannot","There is none"], 0, "That is why macros can be reused without surprises."],
  ["m", "A checkbox is not ticked. What does the browser send?", ["`insured=false`","Nothing at all for this field","`insured=`","`insured=off`"], 1, "So test `\"insured\" in request.form`."],
  ["m", "What does `request.form.get(\"days\", type=int)` give for `days=five`?", ["ValueError","0","None","\"five\""], 2, "If the conversion fails, you get the default value."],
  ["m", "Why check on the server if the HTML says `required`?", ["Old browsers cannot read HTML","For the statistics","It is not necessary","Anybody can send requests without your page"], 3, "Checks in the browser are comfort, not protection."],
  ["m", "What does a view answer to a form with mistakes?", ["The same form with the typed values and messages, status 422 or 400","A redirect to the start page","500","An empty form with status 200"], 0, "The visitor should only have to correct what was wrong."],
  ["m", "Why a redirect after a successful POST?", ["It is faster","So that a reload repeats only a GET and not the POST","Because POST may not return HTML","For the CSRF token"], 1, "Post, Redirect, Get. Status 303 says it most clearly."],
  ["m", "What does `flash(\"Added\")` do?", ["It shows a pop-up window","It writes into the log","It puts a message into the session, to be shown once on the next page","It sends a mail"], 2, "Needed because after the redirect there is a new request."],
  ["m", "WTForms: why `InputRequired` for a deposit that may be 0?", ["It converts to int","`DataRequired` does not exist","It is shorter","`DataRequired` treats 0 as empty"], 3, "It tests the converted value for truth."],
  ["m", "What makes CSRF possible?", ["The browser attaches cookies to requests that a foreign page starts","A weak password","Missing HTTPS","An old version of Python"], 0, "The server then sees a logged-in user."],
  ["m", "Why does the token stop the attack?", ["It is encrypted","The foreign page cannot read your page, so it does not know the value","It expires after a second","It replaces the cookie"], 1, "It may send, but not read: that is the rule of browsers for foreign origins."],
  ["m", "Which interface needs no CSRF token?", ["A form for changing the password","A DELETE by JavaScript with the session cookie","An API with a token in the header `Authorization`, without cookies","The logout button"], 2, "No browser attaches this header by itself."],
  ["m", "What is the default of `SESSION_COOKIE_SAMESITE` in Flask 3.1?", ["Lax","Strict","Secure","None: the attribute is not set"], 3, "So set it to \"Lax\" yourself."],
  ["o", `from flask import Flask, render_template_string as t
app = Flask("a")
with app.app_context():
    print(t("{{ x }} {{ x|safe }} {{ x|upper }}", x="<b>"))`, ["<b> <b> <B>","&lt;b&gt; <b> &lt;B&gt;","&lt;b&gt; &lt;b&gt; &lt;B&gt;","&lt;b&gt; <b> <B>"], 1, "A filter such as upper gives plain text again, and that is escaped.", {"lib":"Flask 3.1"}],
  ["o", `from markupsafe import Markup
a = Markup("<b>%s</b>") % "<i>"
b = Markup("<b>") + "<i>"
c = f"{Markup('<b>')}<i>"
print(a, b, c)`, ["<b><i></b> <b><i> <b><i>","<b>&lt;i&gt;</b> <b>&lt;i&gt; <b>&lt;i&gt;","<b>&lt;i&gt;</b> <b>&lt;i&gt; <b><i>","&lt;b&gt;&lt;i&gt; <b><i> <b><i>"], 2, "An f-string knows nothing about Markup: it joins plain text.", {"lib":"Flask 3.1"}],
  ["o", `from jinja2 import Environment
x = "<b>"
print(Environment().from_string("{{ x }}").render(x=x), Environment(autoescape=True).from_string("{{ x }}").render(x=x))`, ["<b> &lt;b&gt;","&lt;b&gt; &lt;b&gt;","<b> <b>","&lt;b&gt; <b>"], 0, "Pure Jinja escapes only if you ask for it.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, render_template_string as t
app = Flask("a")
with app.app_context():
    print(t("{% for x in xs if x > 1 %}{{ loop.index }}:{{ x }}{{ ', ' if not loop.last }}{% else %}none{% endfor %}", xs=[1, 2, 3]))`, ["2:2, 3:3","1:1, 2:2, 3:3","none","1:2, 2:3"], 3, "The condition belongs to the loop, so loop.index counts only what gets through.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, render_template_string as t
app = Flask("a")
with app.app_context():
    print(t("{% set n = 0 %}{% for x in [1, 2, 3] %}{% set n = n + x %}{% endfor %}{{ n }}"))`, ["6","0","3","UndefinedError"], 1, "A loop has its own scope: `set` inside does not change the name outside. Use `|sum`.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, request
app = Flask("a")
@app.post("/")
def f(): return [request.form["d"], request.form.getlist("d"), request.form.get("n", 0, type=int), "c" in request.form]
print(app.test_client().post("/", data={"d": ["mo", "tu"], "n": "x"}).json)`, ["['tu', ['mo', 'tu'], 0, False]","[['mo', 'tu'], ['mo', 'tu'], 0, False]","['mo', ['mo', 'tu'], 0, False]","['mo', ['mo'], None, False]"], 2, "The first value counts, getlist gives all, and what does not fit gives the default.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, flash, get_flashed_messages
app = Flask("a"); app.secret_key = "x"
@app.get("/put")
def put(): flash("saved"); return ""
@app.get("/show")
def show(): return str(get_flashed_messages())
c = app.test_client()
c.get("/put")
print(c.get("/show").text, c.get("/show").text)`, ["['saved'] []","['saved'] ['saved']","[] ['saved']","[] []"], 0, "The message is taken out of the session when it is read.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, request
app = Flask("a")
@app.post("/")
def f(): return request.form["name"]
c = app.test_client()
print(c.post("/", data={"name": ""}).status_code, c.post("/", data={}).status_code)`, ["400 400","200 500","200 200","200 400"], 3, "An empty field is there. A missing one gives 400, not a KeyError with 500.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, render_template
from jinja2 import DictLoader
app = Flask("a")
app.jinja_loader = DictLoader({"a.html": "{{ x }}", "a.txt": "{{ x }}", "a.html.j2": "{{ x }}"})
with app.app_context():
    print([render_template(n, x="<") for n in ("a.html", "a.txt", "a.html.j2")])`, ["['&lt;', '&lt;', '&lt;']","['&lt;', '<', '<']","['&lt;', '<', '&lt;']","['<', '<', '<']"], 1, "Only the end of the name counts.", {"lib":"Flask 3.1"}],
  ["o", `from html import escape
name = 'x" onclick="evil()'
print(f'<a title="{escape(name)}">', escape("a onclick=b") == "a onclick=b")`, ["<a title=\"x\" onclick=\"evil()\"> True","<a title=\"x&quot; onclick=&quot;evil()\"> False","<a title=\"x&quot; onclick=&quot;evil()\"> True","<a title=\"x\\\" onclick=\\\"evil()\"> True"], 2, "With quotes the value stays inside. Without them nothing helps, since a blank is not escaped."],
  ["o", `import json
text = json.dumps({"name": "</script>"}).replace("<", "\\\\u003c")
print(text, json.loads(text)["name"])`, ["{\"name\": \"\\u003c/script>\"} </script>","{\"name\": \"</script>\"} </script>","{\"name\": \"&lt;/script>\"} &lt;/script>","{\"name\": \"\\u003c/script>\"} \\u003c/script>"], 0, "For JSON it is the same value, but the browser no longer sees the end of the script."],
  ["o", `import hmac
def allowed(method, session, form):
    if method == "GET": return True
    return hmac.compare_digest(form.get("t", ""), session.get("t", "-"))
s = {"t": "k3"}
print(allowed("GET", s, {}), allowed("POST", s, {}), allowed("POST", s, {"t": "k3"}), allowed("POST", {}, {}))`, ["True True True True","False False True False","True False True True","True False True False"], 3, "Without a token in the session nothing may fit, not even an empty field."],
  ["t", "How does autoescaping in Jinja work, and where does it not help?", "Every value that is printed with `{{ }}` has `<`, `>`, `&` and both quotes replaced, unless it is of the type Markup. So text from a visitor stays text. Flask switches this on by the end of the file name, for .html, .xml and .svg among others; in .txt or .j2 files it is off. It does not help in attributes without quotes, since a blank begins a new attribute, nor in links with `javascript:`, nor in script tags, where I use `tojson`. And `|safe` switches it off. If input is made part of the template itself, that is template injection, which no escaping prevents."],
  ["t", "What is the difference between XSS, CSRF and SSTI?", "With XSS foreign script code gets into my page and runs in the browser of my visitors, because text was printed as markup; escaping and a content security policy help. With CSRF a foreign page makes the browser send a request to my site, and the cookie is attached; a token, SameSite cookies and GET without side effects help. With SSTI input becomes part of a template and is carried out on the server, where it can read the configuration or run commands; the only remedy is to pass input as a value. A hole for XSS also breaks the CSRF protection, since the script can read the token."],
  ["t", "Explain Post, Redirect, Get.", "After a successful POST the server does not return a page but a redirect, best with 303, to an address that shows the result. The browser fetches it with GET. If the user reloads or goes back, only the GET is repeated and not the POST, so nothing is stored twice, and the page has an address that can be shared. The message about the success is kept in the session by `flash` and shown once. If the form had mistakes, there is no redirect: the form is shown again at once with the input and messages. Against double clicks a unique key in the database is needed in addition."],
  ["t", "How do you build a form view in Flask, from GET to storing?", "One address with two methods. GET shows the empty form. POST reads the fields, checks them on the server, and collects one message per field. If there are mistakes, I render the same template with the typed values and the messages, status 422. If all is right, I call a service function that stores in a transaction, put a flash message into the session and redirect with 303. The CSRF token is checked before that for the whole app. For more than two or three fields I use Flask-WTF, where `validate_on_submit` does the checks and the template prints the fields with a macro."],
  ["t", "Is `SameSite=Lax` enough against CSRF?", "It stops the classic case, since the browser does not send the cookie with a POST from a foreign site. But there are gaps. Requests with GET by a link still carry it, so a GET that changes something is open to attack. Subdomains count as the same site, so a hole in the blog endangers the shop. Not every browser uses Lax if nothing is said, and Flask does not set the attribute by default. And sometimes one needs `None`, for example for embedded pages. So I set Lax and additionally use the token of Flask-WTF for everything that changes something; two layers cost little."],
  ["t", "When do you use extends, include and macro?", "`extends` is for the frame: base.html contains head, menu and foot with blocks, and each page fills the blocks. `include` inserts a piece that needs the variables of its surroundings, such as a card for a tool in a list; the same file can be returned alone for HTMX. A macro is a function with parameters, for example for a form field with label and message; it does not see the variables around it, so it can be used everywhere, and it is imported from a file. I avoid deep inheritance over more than two levels, because then nobody knows where a block is filled."],
  ["t", "What do you have to know about the data in `request.form`?", "Everything is text, even numbers and dates. A key can be missing, and `form[\"x\"]` then gives a 400. A key can occur several times, `getlist` returns all values. A checkbox that is not ticked is not sent. `get` with `type=int` converts and returns the default if it fails, which can hide a mistake, so I distinguish missing and wrong in the message. Files are in `request.files`, and their names must not be trusted. Limits such as MAX_CONTENT_LENGTH protect the memory. And hidden fields can be changed by the visitor, so a price or a user id never belongs in there."],
  ["t", "What does Flask-WTF do for you, and what does it not do?", "It joins WTForms with Flask: the form reads `request.form` and files by itself, `validate_on_submit` checks method, fields and CSRF token, messages are in `form.errors`, and fields are printed again with the input. `CSRFProtect` protects all views, also those without a form class. It does not decide who may do something, does not store anything, and does not prevent duplicates; a check such as “name already exists” can be overtaken by a second request, so the database needs a unique constraint. For JSON interfaces it does not fit well; there I take Pydantic or marshmallow."],
  ["t", "How do you allow visitors to write formatted comments without XSS?", "I do not take HTML with `|safe`. Either the visitors write Markdown, which I turn into HTML on the server, and then clean, or they write in an editor that sends HTML, which I clean as well. Cleaning means a list of allowed tags and attributes with a maintained library such as nh3; Bleach is no longer developed. Own regular expressions always have gaps. Only the cleaned result is marked as Markup. I store the original as well, so that I can clean again when the rules change. In addition a content security policy without inline scripts limits the damage if something slips through."],
  ["t", "Server-side templates or a JavaScript frontend: how do you decide?", "I ask how the page behaves. Forms, lists, content and admin areas are quicker to build with templates: one project, no API to keep stable, complete pages that work without JavaScript and are found by search engines. Single parts can be renewed with HTMX, which fetches small pieces of HTML from the same templates. A frontend of its own is right when the page works like a program, with much state in the browser, or if a phone app needs the API anyway. The price is two projects, state on both sides and a versioned interface. Mixed forms are fine."],
  ["c", "Escaping and Markup", "Write `escape(value)` and the class `Markup(str)`. `escape` returns a `Markup`: for a `Markup` the same text, otherwise `str(value)` with `&`, `<`, `>`, `\"`, `'` replaced by `&amp;`, `&lt;`, `&gt;`, `&#34;`, `&#39;`. With `Markup` these things escape the other part: `m + text`, `text + m`, `m % value` (one value or a tuple), `m.format(...)`, `m.join([...])`; the result is always a `Markup`. Numbers in `%d` have to work. `render(template, **values)` replaces `{{ name }}` by the escaped value.", `import re

class Markup(str): pass

def escape(value):
    return str(value)

def render(template, **values):
    return re.sub(r"\\{\\{ (\\w+) \\}\\}", lambda m: str(values[m[1]]), template)`, `E = "&lt;i&gt;"
assert escape("<i>") == E and isinstance(escape("x"), Markup)
assert escape("a&lt;") == "a&amp;lt;" and escape(escape("<i>")) == E, "never twice"
assert escape('"' + "'") == "&#34;&#39;" and escape(7) == "7"
b = Markup("<b>")
assert b + "<i>" == "<b>" + E and isinstance(b + "x", Markup)
assert "<i>" + b == E + "<b>" and isinstance("x" + b, Markup)
assert b + b == "<b><b>"
assert Markup("<b>%s</b>") % "<i>" == f"<b>{E}</b>" and Markup("%s,%s") % ("<i>", b) == f"{E},<b>"
assert Markup("%d%s") % (3, "<") == "3&lt;"
assert Markup("<b>{}{x}</b>").format("<i>", x=b) == f"<b>{E}<b></b>"
assert Markup("<br>").join(["<i>", b]) == f"{E}<br><b>" and isinstance(Markup("").join(["a"]), Markup)
assert render("<p>{{ a }} {{ b }}</p>", a="<i>", b=b) == f"<p>{E} <b></p>"
assert render("{{ a }}", a="{{ b }}", b="secret") == "{{ b }}", "input is never a template"`, `import re

class Markup(str):
    def __add__(self, other):
        return Markup(str.__add__(self, escape(other)))

    def __radd__(self, other):
        return Markup(str.__add__(escape(other), self))

    def __mod__(self, args):
        if isinstance(args, tuple):
            args = tuple(self._part(a) for a in args)
        else:
            args = self._part(args)
        return Markup(str.__mod__(self, args))

    @staticmethod
    def _part(a):
        return a if isinstance(a, (int, float)) else escape(a)

    def format(self, *args, **kwargs):
        return Markup(str.format(self, *[escape(a) for a in args], **{k: escape(v) for k, v in kwargs.items()}))

    def join(self, parts):
        return Markup(str.join(self, [escape(p) for p in parts]))

TABLE = str.maketrans({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&#34;", "'": "&#39;"})

def escape(value):
    if isinstance(value, Markup):
        return value
    return Markup(str(value).translate(TABLE))

def render(template, **values):
    return Markup(re.sub(r"\\{\\{ (\\w+) \\}\\}", lambda m: str(escape(values[m[1]])), template))`],
  ["c", "A small WTForms", "Write `Field(convert=str, required=True, checks=())` and the base class `Form`. A form class lists its fields as class attributes. `form = ToolForm(data)` takes a dict of texts. `form.validate()` returns True or False and fills `form.values` (converted values) and `form.errors` (name → first message). Spaces at both ends are removed. An empty or missing field gives `\"required\"`, or the value None if `required=False` (then nothing more is checked). If `convert` raises ValueError the message is `\"invalid\"`. `checks` is a list of functions that raise `ValueError(message)`. A method `check_<name>(self, value)` on the form is called last, in the same way. Fields are inherited by subclasses.", `class Field:
    def __init__(self, convert=str, required=True, checks=()):
        self.convert, self.required, self.checks = convert, required, checks

class Form:
    def __init__(self, data):
        self.data, self.values, self.errors = data, {}, {}
    def validate(self):
        self.values = dict(self.data)
        return True`, `def between(a, b):
    def check(v):
        if not a <= v <= b: raise ValueError(f"between {a} and {b}")
    return check
class Tool(Form):
    name = Field()
    deposit = Field(int, checks=[between(0, 200)])
    note = Field(required=False)
    def check_name(self, value):
        if value == "Saw": raise ValueError("exists")
class Big(Tool):
    weight = Field(float, checks=[between(1, 9), between(2, 9)])
def run(cls, **d):
    f = cls(d); ok = f.validate(); return ok, f.values if ok else f.errors
assert run(Tool, name=" Drill ", deposit="0") == (True, {"name": "Drill", "deposit": 0, "note": None}), "0 is a value"
assert run(Tool, name="  ", deposit="five") == (False, {"name": "required", "deposit": "invalid"})
assert run(Tool, name="Saw", deposit="201") == (False, {"name": "exists", "deposit": "between 0 and 200"})
assert run(Tool, deposit="1") == (False, {"name": "required"})
assert run(Tool, name="x", deposit="1", note=" old ")[1]["note"] == "old"
assert run(Big, name="x", deposit="1", weight="0.5") == (False, {"weight": "between 1 and 9"}), "only the first message"
assert run(Big, name="x", deposit="1", weight="3")[1]["weight"] == 3.0
f = Tool({"name": "", "deposit": "1"}); f.validate(); f.data["name"] = "ok"; assert f.validate() and f.errors == {}
assert run(Tool, name="x", deposit="1", admin="yes") == (True, {"name": "x", "deposit": 1, "note": None}), "unknown fields never get through"`, `class Field:
    def __init__(self, convert=str, required=True, checks=()):
        self.convert, self.required, self.checks = convert, required, checks

class Form:
    def __init__(self, data):
        self.data, self.values, self.errors = data, {}, {}

    @classmethod
    def fields(cls):
        found = {}
        for c in reversed(cls.__mro__):
            found.update({k: v for k, v in vars(c).items() if isinstance(v, Field)})
        return found

    def _one(self, name, field):
        text = self.data.get(name, "").strip()
        if not text:
            if field.required:
                raise ValueError("required")
            return None
        try:
            value = field.convert(text)
        except ValueError:
            raise ValueError("invalid") from None
        for check in field.checks:
            check(value)
        own = getattr(self, f"check_{name}", None)
        if own:
            own(value)
        return value

    def validate(self):
        self.values, self.errors = {}, {}
        for name, field in self.fields().items():
            try:
                self.values[name] = self._one(name, field)
            except ValueError as why:
                self.errors[name] = str(why)
        return not self.errors`],
  ["c", "CSRF protection", "Write the class `Csrf`. `token(session)` creates a random token in the dict `session[\"csrf\"]` if there is none, and returns it. `check(method, session, form, headers)` returns None if everything is right, or the text `\"400\"`. GET, HEAD and OPTIONS are never checked. For the other methods the token must stand in `form[\"csrf_token\"]` or in the header `X-CSRFToken` (names of headers in any case), and be equal to that of the session; a session without a token always refuses. Requests with a header `Authorization` that begins with `Bearer ` need no token, unless the session contains `\"user\"`. Compare with `hmac.compare_digest`; values that are not ASCII must not lead to an exception.", `import hmac, secrets

class Csrf:
    def token(self, session):
        return "token"
    def check(self, method, session, form, headers):
        return None`, `c, s, other = Csrf(), {}, {}
t = c.token(s)
assert len(t) >= 16 and c.token(s) == t and s["csrf"] == t and c.token(other) != t
assert all(c.check(m, {}, {}, {}) is None for m in ("GET", "HEAD", "OPTIONS"))
assert c.check("POST", s, {"csrf_token": t}, {}) is None
assert c.check("DELETE", s, {}, {"x-csrftoken": t}) is None and c.check("PUT", s, {}, {"X-CSRFToken": t}) is None
assert c.check("POST", s, {}, {}) == "400" and c.check("POST", s, {"csrf_token": other["csrf"]}, {}) == "400"
assert c.check("POST", {}, {"csrf_token": ""}, {}) == "400" and c.check("POST", {}, {}, {}) == "400"
assert c.check("PATCH", s, {"csrf_token": "é"}, {}) == "400"
b = {"authorization": "Bearer abc"}
assert c.check("POST", {}, {}, b) is None and c.check("POST", {"user": 1}, {}, b) == "400"
assert c.check("POST", {}, {}, {"Authorization": "Basic abc"}) == "400"`, `import hmac, secrets

class Csrf:
    SAFE = {"GET", "HEAD", "OPTIONS"}

    def token(self, session):
        return session.setdefault("csrf", secrets.token_urlsafe(24))

    def check(self, method, session, form, headers):
        if method in self.SAFE:
            return None
        headers = {k.lower(): v for k, v in headers.items()}
        if headers.get("authorization", "").startswith("Bearer ") and "user" not in session:
            return None
        expected = session.get("csrf")
        sent = form.get("csrf_token") or headers.get("x-csrftoken") or ""
        if not expected or not hmac.compare_digest(expected.encode(), sent.encode()):
            return "400"
        return None`],
],
/* == end flask-templates-forms == */
/* == flask-rest-apis == */
'flask-rest-apis': [
  ["m", "What does Flask do if a view returns a dict?", ["It sends JSON with `Content-Type: application/json`","It raises a TypeError","It fills a template","It sends `str(dict)` as HTML"], 0, "The same holds for lists. `jsonify` is needed only for single values."],
  ["m", "A client sends valid JSON without the JSON header. What does `request.get_json()` cause?", ["The data are read all the same","415 Unsupported Media Type","404","500"], 1, "The header decides. This is the most frequent beginner’s question."],
  ["m", "Which status fits broken JSON?", ["404","500","400","204"], 2, "The server cannot understand the request."],
  ["m", "What is the advantage of a model over single `if` checks?", ["It runs without Python","It needs no types","It replaces the database","All mistakes come at once, with types converted and unknown fields kept out"], 3, "And the same class can produce the documentation."],
  ["m", "What is mass assignment?", ["Input is written into an object as a whole, including fields the client must not set","Many requests at the same time","An INSERT with many rows","Assigning several variables in one line"], 0, "For example `setattr` for each key or `Member(**data)`."],
  ["m", "Mia asks for loan 42, which belongs to Ben. What is the best answer?", ["200, since she is logged in","404, because the query contains the owner","500","301"], 1, "403 would be possible too, but it reveals that loan 42 exists."],
  ["m", "By what should a client decide how to react to an error?", ["By the text in `detail`","By the length of the answer","By `status` and `type`","By the title of the HTML page"], 2, "Texts are corrected and translated."],
  ["m", "What does not belong into the answer of a 500?", ["A request id","The status","A general sentence","The traceback"], 3, "It shows an attacker your inside. It belongs into the log."],
  ["m", "Which handler catches a 404 from Flask?", ["`@app.errorhandler(HTTPException)`","`@app.after_request` only","`@app.errorhandler(KeyError)`","`@app.before_request`"], 0, "All the HTTP errors inherit from HTTPException."],
  ["m", "There are handlers for `HTTPException` and `Exception`. Who gets a 404?", ["Both","`HTTPException`, the more special one","`Exception`, because it is more general","The one registered last"], 1, "Flask goes along the inheritance, from the special to the general."],
  ["m", "How does Flask write a `datetime` in JSON?", ["As ISO 8601","As seconds since 1970","In the format of HTTP headers, “Sat, 26 Dec 2026 01:00:00 GMT”","It raises a TypeError"], 2, "So convert it yourself, or let the output model do it."],
  ["m", "How do you send money in an API?", ["As a float","As a text with the euro sign","In words","As whole cents or as a string"], 3, "Floats cannot represent most cent amounts exactly."],
  ["m", "Which change breaks old clients?", ["Renaming a field in the answer","A new optional input field","A new address","A new field in the answer"], 0, "Removing, renaming and changing types need a new version or a time with both."],
  ["m", "How do `/api/v1` and `/api/v2` live side by side in Flask?", ["Two copies of the project","Two blueprints with their own models over the same core","One view with 40 `if version == 2`","Two databases"], 1, "Versions differ in what goes in and out, not in the rules."],
  ["m", "The drill is already lent. Which status?", ["400","401","409","503"], 2, "The request is right, but it does not fit the present state."],
  ["m", "What does `extra=\"forbid\"` do in a Pydantic model?", ["It forbids inheritance","It forbids empty fields","It makes the object unchangeable","It refuses fields that the model does not know"], 3, "So typing errors of the client are noticed."],
  ["m", "PATCH: how do you tell “not mentioned” from “set to null”?", ["`model_dump(exclude_unset=True)`","`if value is None`","`data == {}`","By the length of the body"], 0, "Only the fields that were really sent are left."],
  ["m", "What is the benefit of generating OpenAPI from the models?", ["The API becomes faster","Check and documentation cannot drift apart","No tests are needed","The clients need no internet"], 1, "There is one truth instead of two."],
  ["m", "Which status belongs to a newly created object?", ["200 with `{\"created\": true}`","204 with a body","201 with the header `Location`","302"], 2, "Location tells where the new thing can be found."],
  ["m", "Why should the core not import Flask?", ["Flask is slow","Imports are expensive","It is forbidden","It can be tested without HTTP and used by commands, workers and other frameworks"], 3, "It raises its own errors, and a handler maps them to a status."],
  ["o", `from flask import Flask
app = Flask("a")
@app.get("/d")
def d(): return {"b": 1, "a": 2}
@app.get("/l")
def l(): return [1, 2], 201
@app.get("/s")
def s(): return "x"
c = app.test_client()
print([(r.status_code, r.mimetype) for r in map(c.get, ("/d", "/l", "/s"))])`, ["[(200, 'application/json'), (201, 'application/json'), (200, 'text/html')]","[(200, 'application/json'), (500, 'text/html'), (200, 'text/html')]","[(200, 'text/html'), (201, 'text/html'), (200, 'text/html')]","[(200, 'application/json'), (201, 'application/json'), (200, 'application/json')]"], 0, "dict and list become JSON, a string becomes HTML.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, request
app = Flask("a")
@app.post("/")
def f(): return {"got": request.get_json()}
c, J = app.test_client(), "application/json"
print([c.post("/", data=d, content_type=t).status_code for d, t in (("{}", J), ("{", J), ("{}", "text/plain"), ("null", J))])`, ["[200, 400, 200, 400]","[200, 500, 415, 500]","[200, 400, 415, 200]","[200, 400, 400, 200]"], 2, "Broken: 400. Wrong header: 415. And null is valid JSON.", {"lib":"Flask 3.1"}],
  ["o", `from datetime import datetime, UTC
from flask import Flask
app = Flask("a")
@app.get("/")
def f(): return {"d": datetime(2026, 12, 26, tzinfo=UTC)}
print(app.test_client().get("/").json["d"])`, ["2026-12-26T00:00:00+00:00","Sat, 26 Dec 2026 00:00:00 GMT","2026-12-26 00:00:00+00:00","1798243200"], 1, "The default encoder uses the format of HTTP dates.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, abort
from werkzeug.exceptions import HTTPException
app = Flask("a")
@app.errorhandler(Exception)
def a(e): return "general", 500
@app.errorhandler(HTTPException)
def b(e): return f"http {e.code}", e.code
@app.errorhandler(409)
def c(e): return "conflict", 409
@app.get("/<int:n>")
def f(n): abort(n)
@app.get("/x")
def x(): return 1 / 0
t = app.test_client()
print([t.get(p).text for p in ("/409", "/403", "/nothing", "/x")])`, ["['general', 'general', 'general', 'general']","['http 409', 'http 403', 'http 404', 'http 500']","['conflict', 'http 403', 'general', 'general']","['conflict', 'http 403', 'http 404', 'general']"], 3, "First the code, then the more special class.", {"lib":"Flask 3.1"}],
  ["o", `from pydantic import BaseModel, Field, ValidationError
class ToolIn(BaseModel):
    name: str = Field(min_length=1)
    deposit: int = Field(ge=0, le=200)
try: ToolIn.model_validate({"name": "", "deposit": "300", "x": 1})
except ValidationError as e: print([x["loc"][0] for x in e.errors()])`, ["['name', 'deposit']","['name']","['name', 'deposit', 'x']","['x']"], 0, "All mistakes are collected. Unknown fields are ignored unless you forbid them.", {"lib":"Pydantic 2"}],
  ["o", `from pydantic import BaseModel
class Patch(BaseModel):
    name: str | None = None
    note: str | None = None
p = Patch.model_validate({"note": None})
print(p.model_dump(), p.model_dump(exclude_unset=True))`, ["{'name': None, 'note': None} {}","{'note': None} {'note': None}","{'name': None, 'note': None} {'note': None}","{} {'note': None}"], 2, "note was sent as null, name was not mentioned at all.", {"lib":"Pydantic 2"}],
  ["o", `class Member:
    def __init__(self): self.phone, self.role = "1", "guest"
m, n = Member(), Member()
data = {"phone": "2", "role": "staff"}
for k, v in data.items(): setattr(m, k, v)
for k in {"phone", "name"} & data.keys(): setattr(n, k, data[k])
print(m.role, n.role, n.phone)`, ["guest guest 2","staff guest 2","staff staff 2","staff guest 1"], 1, "The list of allowed fields keeps the role out."],
  ["o", `import json
print(json.loads("null"), json.loads("7"), type(json.loads('[{"a": 1}]')).__name__, json.dumps({"p": 0.1 + 0.2}))`, ["{} 7 dict {\"p\": 0.3}","None '7' list {\"p\": 0.3}","null 7 list {\"p\": 0.30000000000000004}","None 7 list {\"p\": 0.30000000000000004}"], 3, "Valid JSON need not be an object. And floats are a bad idea for money."],
  ["o", `class AlreadyLent(Exception): pass
class Gone(AlreadyLent): pass
HANDLERS = {Exception: 500, AlreadyLent: 409}
def status(error):
    return next(HANDLERS[c] for c in type(error).__mro__ if c in HANDLERS)
print(status(Gone()), status(KeyError("x")), status(AlreadyLent()))`, ["409 500 409","500 500 409","409 409 409","500 500 500"], 0, "The search goes along the inheritance, from the special class to the general one."],
  ["o", `V1 = {"id": "id", "name": "name"}
V2 = {"id": "id", "title": "name"}
def out(tool, fields): return {k: tool[v] for k, v in fields.items()}
tool = {"id": 7, "name": "Drill", "bought_for": 129}
print(out(tool, V1), out(tool, V2))`, ["{'id': 7, 'name': 'Drill', 'bought_for': 129} {'id': 7, 'title': 'Drill'}","{'id': 7, 'name': 'Drill'} {'id': 7, 'name': 'Drill'}","{'id': 7, 'name': 'Drill'} {'id': 7, 'title': 'Drill'}","{'id': 7, 'name': 'Drill'} {'id': 7, 'title': 'name'}"], 2, "Two views of the same object. What is not mentioned stays inside."],
  ["o", `from flask import Flask
app = Flask("a")
app.logger.disabled = True
@app.get("/n")
def n(): return None
@app.get("/e")
def e(): return "", 204
@app.get("/z")
def z(): return {}
c = app.test_client()
print([c.get(p).status_code for p in ("/n", "/e", "/z")])`, ["[204, 204, 200]","[500, 204, 200]","[200, 204, 200]","[500, 204, 404]"], 1, "None is no valid answer. An empty dict is.", {"lib":"Flask 3.1"}],
  ["o", `answers = {}
def create(key, name, stock):
    if key in answers: return answers[key]
    stock.append(name)
    answers[key] = (201, len(stock))
    return answers[key]
stock = []
print(create("k1", "Saw", stock), create("k1", "Saw", stock), create("k2", "Saw", stock), len(stock))`, ["(201, 1) (201, 2) (201, 3) 3","(201, 1) (409, 1) (201, 2) 2","(201, 1) (201, 1) (201, 1) 1","(201, 1) (201, 1) (201, 2) 2"], 3, "With the same Idempotency-Key the stored answer comes back, and nothing is created twice."],
  ["t", "How do you validate input in a Flask API?", "At the edge, before any logic. `request.get_json()` already checks header and syntax, giving 415 or 400. Then I pass the value to a Pydantic model with types and limits, `extra=\"forbid\"` so that unknown fields are noticed, and I get either an object with right types or a ValidationError with all mistakes. A central error handler turns it into a 422 with a list of fields and messages. There are different models for creating, changing and the answer. Rules that need the database, such as “the name is already taken”, belong to the core, and a unique constraint in the database secures them."],
  ["t", "How do you give all errors of an API the same form?", "With handlers on the app and not with try blocks in views. One handler for `HTTPException` covers 404, 405, 415 and everything from `abort`. One for ValidationError makes a 422 with a list of the fields. The core raises exceptions of its own such as AlreadyLent, which handlers map to 409. One for `Exception` logs the traceback and answers with a general 500. The format is problem details from RFC 9457 with type, title, status and detail, plus a request id that also stands in the log. If the same app serves HTML pages, the handler looks at the path."],
  ["t", "What is mass assignment, and which other mistake is often found next to it?", "With mass assignment the server takes over all the fields that the client sends, for example with `setattr` in a loop or `Model(**data)`. An attacker then adds `role` or `price`. The remedy is an input model that names the allowed fields. Next to it one often finds missing checks of ownership: the user is logged in, but `/loans/42` belongs to somebody else. OWASP calls this broken object level authorization, number one in its list for APIs. I put the owner into the query, so foreign objects are simply not found, and I write a test with two users for every address."],
  ["t", "How do you change an API that is used by old phone apps?", "Adding is allowed: new addresses, optional input fields, new fields in the answer, as long as clients ignore what they do not know. Removing, renaming, other types and stricter input break old apps. For a rename I send both fields for a while and count who still uses the old version. If that is not enough, there is `/api/v2` as a second blueprint with its own models, while the core stays common. I announce the end of version 1 with the headers Deprecation and Sunset. A comparison of the OpenAPI file in the pipeline reports breaking changes before they are merged."],
  ["t", "When 400, when 422, when 409?", "400 if the request cannot be understood at all, for example broken JSON. 422 if the form is right but the content breaks a rule, such as a deposit of minus 5. Many APIs use 400 for both, which is acceptable if it is the same everywhere and documented. 409 if the request itself is right but does not fit the present state, such as a drill that is already lent or a version that is out of date. The difference helps the client: with 400 there is a programming error, with 422 the user corrects a field, with 409 the app loads the current state and asks again."],
  ["t", "Why do you not return the database object directly as JSON?", "Because then the table is the contract. Every new column, such as the purchase price or a password hash, goes out by itself, and renaming a column breaks the clients. Lazy relations would also start queries during serialization or run in circles. I use an output model that names the fields, writes dates in ISO 8601 and money in cents, and hides what is internal. The same model produces the OpenAPI description. It costs a few lines, but the inside can change without the outside noticing, and several versions of the API can be filled from one object."],
  ["t", "Which options are there for OpenAPI in Flask?", "Flask itself has none. APIFlask is a layer over Flask with decorators for input and output. flask-smorest adds blueprints with marshmallow schemas and pagination. SpecTree adds validation with Pydantic to an existing app and generates the document. Which one I take depends on the models that are already there. It is important that the description comes from the same classes that check the input, or else it is soon wrong. I store the generated file in the repository, so that each change is visible in the review, and generate clients and contract tests from it."],
  ["t", "Would you start a new JSON API with Flask or with FastAPI?", "If it is new and only JSON, mostly FastAPI, since validation, OpenAPI, dependency injection and async are included and need no extensions. If there is a Flask application with login, models and pages, I add the API as a blueprint with Pydantic models; that is much cheaper than a second service. The speed of the framework is rarely decisive, because databases and networks take most of the time. In both cases I keep the core free of the framework, so a later move is possible step by step. And what the team knows counts for more than small differences."],
  ["t", "How do you make a POST safe to repeat?", "The client creates a random key per intended action and sends it in the header Idempotency-Key. The server stores the key together with the answer in the same transaction as the change. If the same key comes again, for example after a timeout, it returns the stored answer and does nothing. If the content differs, it refuses with 422. Two requests at the same time are separated by a unique constraint on the key; the second one gets a 409 or waits. The keys are deleted after a day or so. For PUT and DELETE it is not necessary, as they are idempotent by definition."],
  ["t", "What do you pay attention to with dates, numbers and names in JSON?", "JSON has no type for dates, and Flask writes datetimes as HTTP dates, so I send ISO 8601 in UTC and let the client convert to local time. Money goes out as whole cents or as a string, because floats are inexact. Large ids above 2 to the power of 53 lose digits in JavaScript, so they should be strings. A field keeps its type for ever, and an empty list stays a list and does not become null. Names follow one style, snake_case or camelCase, everywhere. All of this is easiest if one output model per resource does it and a test compares the JSON."],
  ["c", "Check the input", "Write `validate(rules, data)`. `rules` is a dict such as `{\"name\": (str, True, {\"min\": 1, \"max\": 80}), \"deposit\": (int, True, {\"min\": 0, \"max\": 200}), \"note\": (str, False, {})}`: type, required, limits. For texts min and max mean the length, for numbers the value. The result is `(values, errors)`. `errors` is a list of dicts `{\"field\", \"message\"}`, first in the order of the rules, then the unknown fields in the order of the data. Messages: \"missing\", \"wrong type\", \"too small\", \"too large\", \"unknown\". A bool is no int. Null counts as the wrong type for a required field and is allowed (value None) for the others. Fields that were not sent do not appear in `values`. If data is no dict: `(None, [{\"field\": \"\", \"message\": \"wrong type\"}])`; `values` is None if there are errors.", `def validate(rules, data):
    return data, []`, `R = {"name": (str, True, {"min": 1, "max": 5}), "deposit": (int, True, {"min": 0, "max": 200}), "note": (str, False, {})}
def e(data): v, errors = validate(R, data); assert (v is None) == bool(errors); return [(x["field"], x["message"]) for x in errors]
assert validate(R, {"name": "Drill", "deposit": 0}) == ({"name": "Drill", "deposit": 0}, [])
assert validate(R, {"name": "Saw", "deposit": 5, "note": None})[0] == {"name": "Saw", "deposit": 5, "note": None}
assert e({"name": "", "deposit": 201}) == [("name", "too small"), ("deposit", "too large")], "all at once"
assert e({"deposit": "5"}) == [("name", "missing"), ("deposit", "wrong type")]
assert e({"name": "Hammer", "deposit": True}) == [("name", "too large"), ("deposit", "wrong type")]
assert e({"role": "staff", "name": "a", "deposit": 1, "x": 1}) == [("role", "unknown"), ("x", "unknown")]
assert e({"name": None, "deposit": 1}) == [("name", "wrong type")]
assert e([]) == e(None) == e("x") == [("", "wrong type")]`, `def validate(rules, data):
    if not isinstance(data, dict):
        return None, [{"field": "", "message": "wrong type"}]
    values, errors = {}, []

    def problem(kind, value, limits):
        if type(value) is not kind:
            return "wrong type"
        size = len(value) if kind is str else value
        if "min" in limits and size < limits["min"]:
            return "too small"
        if "max" in limits and size > limits["max"]:
            return "too large"

    for name, (kind, required, limits) in rules.items():
        if name not in data:
            if required:
                errors.append({"field": name, "message": "missing"})
            continue
        value = data[name]
        if value is None and not required:
            values[name] = None
        elif message := problem(kind, value, limits):
            errors.append({"field": name, "message": message})
        else:
            values[name] = value
    errors += [{"field": name, "message": "unknown"} for name in data if name not in rules]
    return (None, errors) if errors else (values, [])`],
  ["c", "Error handlers", "Write the class `Errors`. `handler(key)` is a decorator that registers a function for a class of exception or for a status code (int). `run(view)` calls the view and returns `(body, status)`. If it raises, the most special handler is called with the exception: for an `HTTPError` first the one for its `code`, then along the inheritance of its class. A handler returns `(body, status)`. If a handler raises an exception itself, or if there is none, the answer is `({\"title\": \"Internal error\", \"status\": 500}, 500)`. Views may return a body only (then status 200) or a tuple. `KeyboardInterrupt` is never caught.", `class HTTPError(Exception):
    def __init__(self, code): super().__init__(code); self.code = code

class Errors:
    def __init__(self):
        self.handlers = {}
    def handler(self, key):
        def deco(f): self.handlers[key] = f; return f
        return deco
    def run(self, view):
        return view(), 200`, `app = Errors()
class Lent(Exception): pass
class LentToday(Lent): pass
@app.handler(HTTPError)
def http(e): return {"status": e.code}, e.code
@app.handler(409)
def conflict(e): return {"special": True}, 409
@app.handler(Lent)
def lent(e): return {"detail": str(e)}, 409
def fail(e):
    def view(): raise e
    return view
OUR = ({"title": "Internal error", "status": 500}, 500)
assert app.run(lambda: {"a": 1}) == ({"a": 1}, 200) and app.run(lambda: ({"a": 1}, 201)) == ({"a": 1}, 201)
assert app.run(fail(HTTPError(404))) == ({"status": 404}, 404)
assert app.run(fail(HTTPError(409))) == ({"special": True}, 409), "the code comes first"
assert app.run(fail(LentToday("Sunday"))) == ({"detail": "Sunday"}, 409), "handlers hold for subclasses"
assert app.run(fail(KeyError("x"))) == OUR
@app.handler(KeyError)
def bad(e): return 1 / 0
assert app.run(fail(KeyError("x"))) == OUR, "a broken handler"
@app.handler(Exception)
def net(e): return {"net": True}, 500
assert app.run(fail(ValueError())) == ({"net": True}, 500) and app.run(fail(HTTPError(400)))[1] == 400
try: app.run(fail(KeyboardInterrupt())); raise SystemExit("caught")
except KeyboardInterrupt: pass
assert lent("x") == ({"detail": "x"}, 409), "the decorator returns the function"`, `class HTTPError(Exception):
    def __init__(self, code): super().__init__(code); self.code = code

class Errors:
    def __init__(self):
        self.handlers = {}

    def handler(self, key):
        def deco(f):
            self.handlers[key] = f
            return f
        return deco

    def _find(self, error):
        if isinstance(error, HTTPError) and error.code in self.handlers:
            return self.handlers[error.code]
        for cls in type(error).__mro__:
            if cls in self.handlers:
                return self.handlers[cls]

    def run(self, view):
        try:
            result = view()
        except Exception as error:
            handler = self._find(error)
            try:
                if handler:
                    return handler(error)
            except Exception:
                pass
            return {"title": "Internal error", "status": 500}, 500
        return result if isinstance(result, tuple) else (result, 200)`],
  ["c", "Which change breaks clients?", "Write `breaking(old, new)`. Both describe an API: `{\"GET /tools/7\": {\"in\": {field: [type, required]}, \"out\": {field: type}}}`. Return the sorted list of texts for changes that break old clients: `\"GET /x: removed\"`, `\"GET /x in f: now required\"` (a new required field, or an optional one that became required), `\"GET /x in f: type\"` (another type), `\"GET /x in f: removed\"` (old clients still send it), `\"GET /x out f: removed\"`, `\"GET /x out f: type\"`. New addresses, new optional input fields, new output fields and required fields that become optional are fine. An input field with another type is reported only once, as `type`.", `def breaking(old, new):
    return []`, `old = {"GET /t": {"in": {}, "out": {"id": "int", "name": "str"}},
       "POST /t": {"in": {"name": ["str", True], "note": ["str", False]}, "out": {"id": "int"}}}
def with_(**k): return {"GET /t": k.get("g", old["GET /t"]), "POST /t": k.get("p", old["POST /t"])}
assert breaking(old, old) == []
assert breaking(old, with_(g={"in": {}, "out": {"id": "int", "name": "str", "title": "str"}}) | {"GET /n": {"in": {}, "out": {}}}) == []
assert breaking(old, with_(g={"in": {}, "out": {"id": "str", "title": "str"}})) == ["GET /t out id: type", "GET /t out name: removed"]
assert breaking(old, {"GET /t": old["GET /t"]}) == ["POST /t: removed"]
P = lambda **f: with_(p={"in": f, "out": {"id": "int"}})
assert breaking(old, P(name=["str", False], note=["str", False], x=["int", False])) == []
assert breaking(old, P(name=["str", True], note=["str", True], x=["int", True])) == ["POST /t in note: now required", "POST /t in x: now required"]
assert breaking(old, P(name=["int", True], note=["int", True])) == ["POST /t in name: type", "POST /t in note: type"]
assert breaking(old, P(name=["str", True])) == ["POST /t in note: removed"]`, `def breaking(old, new):
    found = []
    for address, before in old.items():
        if address not in new:
            found.append(f"{address}: removed")
            continue
        after = new[address]
        for field, (kind, required) in after["in"].items():
            was = before["in"].get(field)
            if was and was[0] != kind:
                found.append(f"{address} in {field}: type")
            elif required and not (was and was[1]):
                found.append(f"{address} in {field}: now required")
        found += [f"{address} in {f}: removed" for f in before["in"] if f not in after["in"]]
        for field, kind in before["out"].items():
            if field not in after["out"]:
                found.append(f"{address} out {field}: removed")
            elif after["out"][field] != kind:
                found.append(f"{address} out {field}: type")
    return sorted(found)`],
],
/* == end flask-rest-apis == */
/* == flask-sqlalchemy == */
'flask-sqlalchemy': [
  ["m", "How long should a database session live in a web application?", ["As long as the process","As long as one request","As long as the user is logged in","One session per query"], 1, "All functions of a request share it, and it is closed at the end."],
  ["m", "How many engines does an app need for one database?", ["One per request","One per table","One per process","One per user"], 2, "The engine holds the pool of connections."],
  ["m", "What happens to changes that were not committed when the session is closed?", ["They are rolled back","They are saved","They go to the next request","They stay in the pool"], 0, "So an exception in a view needs no special treatment."],
  ["m", "Why is a commit in the teardown a bad idea?", ["It is forbidden by Flask","It is too fast","The session is None there","The answer has already been decided, so a failure is not noticed by the visitor"], 3, "The visitor would read “saved” although nothing was saved."],
  ["m", "A service function needs the id of a new row. What does it call?", ["`commit()`","`flush()`","`close()`","`refresh()` before `add`"], 1, "flush sends the INSERT, but the transaction stays open."],
  ["m", "What is the N+1 problem in a template?", ["A page has one row too many","The loop begins at 1","For every row of a list a further query loads a related object","Two templates include each other"], 2, "`loan.member.name` in the loop is a query each time."],
  ["m", "Which option loads the members of all loans with one second query?", ["`lazy=\"select\"`","`limit(1)`","`expire_on_commit=False`","`selectinload(Loan.member)`"], 3, "It asks for all needed ids with one `IN (…)`."],
  ["m", "What does `lazy=\"raise\"` on a relationship do?", ["Touching an attribute that was not loaded raises an error","It loads immediately","It raises the limit of the pool","It forbids writing"], 0, "So a forgotten loading option is found in the test."],
  ["m", "Why does a paginated query need `ORDER BY name, id` and not only `name`?", ["Otherwise LIMIT is a syntax error","Rows with the same name could change places between two pages","The id makes it faster","Because of umlauts"], 1, "The order must be unique, or else rows appear twice or never."],
  ["m", "Why is `OFFSET 100000` slow?", ["The number is too large for an int","The database sorts backwards","The database reads 100,000 rows and throws them away","The connection is opened anew"], 2, "A cursor begins behind the last row by means of the index."],
  ["m", "What can pages by cursor NOT do?", ["Go to the next page","Cope with new rows","Use an index","Jump directly to page 37"], 3, "There are no numbers, only “continue behind this row”."],
  ["m", "How do you find out without `count(*)` whether there is another page?", ["Fetch one row more than you show","Guess","Ask for the last id","Look into the cache"], 0, "51 fetched, 50 shown: the 51st says “there is more”."],
  ["m", "What does `db.create_all()` do with a table that already exists but lacks a column?", ["It adds the column","Nothing","It deletes and creates it anew","It raises an error"], 1, "Changes are the job of migrations."],
  ["m", "When does `flask db upgrade` run in a deployment?", ["In `create_app()`","After the first error","Once, as a step before the new version starts","In every worker"], 2, "In the factory it would run several times at once."],
  ["m", "You rename a column in the model. What does autogenerate write?", ["A renaming","Nothing","An error","Dropping the old column and adding a new one"], 3, "The data would be gone. So read each file and use `alter_column`."],
  ["m", "“QueuePool limit of size 5 overflow 10 reached”: what is the usual cause?", ["Connections are held too long or never returned","The hard disk is full","Too many tables","A wrong password"], 0, "For example a slow foreign call between query and commit."],
  ["m", "What does `pool_pre_ping=True` do?", ["It opens all connections at the start","It tests a connection before it is used","It measures queries","It keeps the session open"], 1, "Connections that the database closed overnight are replaced."],
  ["m", "SQLite in memory shows empty tables in the test. Why?", ["SQLite cannot create tables in memory","The commit is missing","A second connection sees a database of its own","The test is too fast"], 2, "`StaticPool` uses one connection for all."],
  ["m", "Two requests want the last drill at the same time. What is reliable?", ["`if tool.free:` in Python","A global variable","A short `sleep`","A unique constraint or `UPDATE … WHERE lent = false` with a look at `rowcount`"], 3, "The database decides, not a look into the past."],
  ["m", "When should the confirmation mail be sent?", ["After the commit","Before the commit","During the flush","In the constructor of the model"], 0, "Otherwise a mail may go out for a loan that was rolled back."],
  ["o", `from sqlalchemy import create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
from sqlalchemy.pool import StaticPool
class Base(DeclarativeBase): pass
class Tool(Base):
    __tablename__ = "tool"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
e = create_engine("sqlite://", poolclass=StaticPool)
Base.metadata.create_all(e)
with Session(e) as s:
    s.add(t := Tool(name="Drill")); s.flush(); n = t.id
with Session(e) as s: print(n, s.scalars(select(Tool)).all())`, ["1 []","None []","1 ['Drill']","1 [None]"], 0, "flush gives the id, but without commit closing rolls everything back.", {"lib":"SQLAlchemy 2"}],
  ["o", `from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
class Base(DeclarativeBase): pass
class Tool(Base):
    __tablename__ = "tool"
    id: Mapped[int] = mapped_column(primary_key=True)
e = create_engine("sqlite://")
Base.metadata.create_all(e)
s = Session(e)
s.add(Tool(id=1)); s.commit(); s.expunge_all()
n = []
event.listen(e, "before_cursor_execute", lambda *a: n.append(1))
a, b = s.get(Tool, 1), s.get(Tool, 1)
print(len(n), a is b)`, ["2 True","2 False","1 True","0 True"], 2, "The session knows the object already. That is why all functions of a request should share it.", {"lib":"SQLAlchemy 2"}],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE tool (id INTEGER PRIMARY KEY, lent INTEGER DEFAULT 0)")
db.execute("INSERT INTO tool (id) VALUES (7)")
def take(id): return db.execute("UPDATE tool SET lent = 1 WHERE id = ? AND lent = 0", (id,)).rowcount
print(take(7), take(7), take(8))`, ["1 1 0","1 0 0","1 0 -1","0 1 0"], 1, "rowcount says who was faster. The second one finds no free tool any more."],
  ["o", `rows = [(1, "Axe"), (2, "Drill"), (3, "Drill"), (4, "Saw")]
def after(last): return [r[0] for r in sorted(rows, key=lambda r: (r[1], r[0])) if (r[1], r[0]) > last][:2]
print(after(("", 0)), after(("Drill", 2)), after(("Saw", 4)))`, ["[1, 2] [4] []","[1, 2] [2, 3] [4]","[1, 2] [3, 4] [4]","[1, 2] [3, 4] []"], 3, "The pair of name and id is unique, so no drill is lost."],
  ["o", `def pages(total, per_page): return -(-total // per_page)
def offset(page, per_page): return (page - 1) * per_page
print(pages(3000, 50), pages(3001, 50), pages(0, 50), offset(1, 50), offset(3, 50))`, ["60 61 0 0 100","60 60 1 50 150","60 61 1 0 100","60 60 0 0 100"], 0, "-(-a // b) rounds up. Page 1 begins at row 0."],
  ["o", `data = list("ABCDEF")
first = data[0:3]
data.insert(0, "Z")
second = data[3:6]
print(first, second)`, ["['A', 'B', 'C'] ['D', 'E', 'F']","['A', 'B', 'C'] ['C', 'D', 'E']","['Z', 'A', 'B'] ['C', 'D', 'E']","['A', 'B', 'C'] ['E', 'F']"], 1, "With OFFSET a new row at the front moves everything: C comes twice."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE loan (tool INTEGER, returned TEXT)")
db.execute("CREATE UNIQUE INDEX open_loan ON loan (tool) WHERE returned IS NULL")
log = []
for returned in (None, "2026-12-01", None, "2026-12-02"):
    try: db.execute("INSERT INTO loan VALUES (7, ?)", (returned,)); log.append("ok")
    except sqlite3.IntegrityError: log.append("409")
print(log)`, ["['ok', '409', '409', '409']","['ok', 'ok', 'ok', 'ok']","['ok', 'ok', '409', 'ok']","['ok', '409', '409', 'ok']"], 2, "Only open loans must be unique per tool. Finished ones may occur as often as they like."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE t (what TEXT)")
def action(crash):
    db.execute("BEGIN")
    try:
        db.execute("INSERT INTO t VALUES ('lend')")
        if crash: raise RuntimeError
        db.execute("INSERT INTO t VALUES ('book')")
        db.execute("COMMIT")
    except RuntimeError: db.execute("ROLLBACK")
action(True); action(False)
print([w for w, in db.execute("SELECT what FROM t")])`, ["['lend', 'lend', 'book']","['lend']","[]","['lend', 'book']"], 3, "One transaction: both or none. The first attempt leaves nothing behind."],
  ["o", `queries = []
members = {1: "Mia", 2: "Ben"}
loans = [(1, 1), (2, 2), (3, 1)]
def one(id): queries.append("one"); return members[id]
def many(ids): queries.append("many"); return {i: members[i] for i in ids}
a = [one(m) for _, m in loans]; n = len(queries); queries.clear()
found = many({m for _, m in loans}); b = [found[m] for _, m in loans]
print(a == b, n, len(queries))`, ["True 3 1","True 3 3","True 2 1","False 3 1"], 0, "The same result with one query for all ids. This is what selectinload does."],
  ["o", `from flask import Flask, g
app, log = Flask("a"), []
app.logger.disabled = True
def session():
    if "s" not in g: g.s = "session"; log.append("open")
    return g.s
@app.teardown_appcontext
def close(e):
    if g.pop("s", None): log.append("close")
@app.get("/a")
def a(): session(); session(); return ""
@app.get("/b")
def b(): return ""
@app.get("/c")
def c(): session(); raise ValueError
for p in "abc": app.test_client().get("/" + p)
print(log)`, ["['open', 'close', 'open']","['open', 'open', 'close', 'open', 'close']","['open', 'close', 'open', 'close']","['open', 'close', 'open', 'close', 'open', 'close']"], 2, "/b needs none, and /c closes although it failed.", {"lib":"Flask 3.1"}],
  ["o", `import base64, json
def enc(v): return base64.urlsafe_b64encode(json.dumps(v).encode()).decode()
def dec(t): return json.loads(base64.urlsafe_b64decode(t))
c = enc(["Drill", 7])
print(dec(c), type(dec(c)).__name__, "Drill" in c)`, ["('Drill', 7) tuple False","['Drill', 7] list False","['Drill', 7] list True","['Drill', '7'] list False"], 1, "A cursor hides nothing really, but it signals: do not look inside. JSON makes lists of tuples."],
  ["o", `SIZE, OVERFLOW = 5, 10
workers, servers, allowed = 4, 3, 100
print((SIZE + OVERFLOW) * workers * servers, SIZE * workers * servers <= allowed, (SIZE + OVERFLOW) * workers * servers <= allowed)`, ["60 True True","15 True True","180 False False","180 True False"], 3, "Each worker process has a pool of its own. At peak load the database would refuse."],
  ["t", "How do you tie a SQLAlchemy session to a Flask request?", "The engine is created once per process in the factory. A function returns the session from `g` and creates it if there is none yet, so a request without a query opens nothing. In `teardown_appcontext` I take it out with `g.pop` and close it. Closing rolls back what was not committed and returns the connection to the pool, also after an exception. Everything within a request thus works with the same objects. Flask-SQLAlchemy does exactly this with `db.session`, bound to the application context. In workers and scripts I use `with Session(engine) as session` for each piece of work."],
  ["t", "Where do you commit, and why?", "In the view, once, after all the work is done and before the answer is built. So an action of the user is one transaction: either lent and booked, or neither. Service functions only call flush if they need an id, because otherwise they could not be combined. A commit in the teardown would be too late, since the visitor has already read “saved” when it fails. An IntegrityError at the commit is caught in the view, rolled back and answered with 409. Mails and jobs start after the commit; if they must never be lost, I write them into an outbox table in the same transaction."],
  ["t", "What is the N+1 problem, how do you find it, and how do you solve it?", "A query fetches n rows, and for each row a further query fetches a related object, because the attribute is loaded only when it is touched, often in the template or while writing JSON. With 50 rows there are 51 queries. I find it with the log of SQL, the debug toolbar or a tracing tool, and in tests by counting the queries with an event listener. The solution is to load in the view: `selectinload` for collections, `joinedload` for single objects. To prevent it in future I set `lazy=\"raise\"` on relationships, so a forgotten option fails immediately."],
  ["t", "Compare pages by OFFSET with pages by cursor.", "With OFFSET one can jump to any page and show “page 3 of 60”, and it is easy to build. But the database reads all the skipped rows, so late pages are slow, and if rows are added or removed, some appear twice or not at all. A cursor remembers the values of the last row and continues with `WHERE (name, id) > (…)`. With an index on these columns it is equally fast everywhere and stable. In return there is no jump and no total. I take numbers for admin tables with few pages, cursors for endless lists and interfaces. In both cases the order must be unique and the size limited."],
  ["t", "How do you bring a change of the tables into operation without downtime?", "In steps that old and new code can both live with, because for a while both run. To rename a column I add the new one, may be empty, and deploy code that writes both. Then I copy the old values in portions, switch reading to the new column, and remove the old one in a later deployment. `flask db migrate` writes the file, but I read and correct it, since a renaming looks like delete and add. `flask db upgrade` runs once as a step before the start and not in the factory. On large PostgreSQL tables I create indexes concurrently and set a lock timeout."],
  ["t", "The site reports that the pool limit is reached. What do you do?", "First I look for who holds connections. A session occupies one from the first query to commit, rollback or close. Typical causes are sessions in threads or scripts that are never closed, slow queries, and calls of foreign services in the middle of a transaction. I move such calls before the first query or after the commit and set time limits. In PostgreSQL `pg_stat_activity` shows connections that are “idle in transaction”. Only then do I think about the size: pool plus overflow, times processes, times servers, must stay below the limit of the database. With very many processes a pooler such as PgBouncer helps."],
  ["t", "Do you use Flask-SQLAlchemy or plain SQLAlchemy?", "Both work, and the extension is mainly comfort: session per context, configuration, `get_or_404`, `paginate`, and Flask-Migrate builds on it. Its disadvantage is that models and queries become attached to Flask, which bothers workers and other services. It is also developed slowly. My compromise: models with a plain DeclarativeBase in a package without Flask, given to the extension by `model_class`, and service functions that receive the session as an argument. Then only the views know `db.session`. In a small app I use the extension without hesitation; with several programs on the same models I write the few lines myself."],
  ["t", "How do you test views that work with the database?", "The factory gets the address of a test database. For quick tests that is SQLite in memory with StaticPool, so that all sessions see the same database. For everything that depends on constraints, locks or special SQL I use PostgreSQL in a container and roll back each test. The tables are created in an application context that ends before the client is used, otherwise requests share `g`. After a POST I check with a new session, because the old one shows objects that were never committed. In addition one test counts the queries of important lists."],
  ["t", "Two people book the last tool at the same time. How do you prevent a double loan?", "Not with a check in Python, because both requests read “free” before one of them writes. The database has to decide. Either a partial unique index allows only one open loan per tool, and the second INSERT ends in an IntegrityError that I turn into 409. Or I use a conditional UPDATE, `SET lent = true WHERE id = 7 AND lent = false`, and look at rowcount. Or I lock the row with `SELECT … FOR UPDATE`, when several checks depend on it. The index is the most reliable, since it holds for every program. For long forms I use a version column, so nobody overwrites the changes of others."],
  ["t", "Why should a template not start any queries?", "Because nobody sees it. An attribute such as `loan.member.name` looks harmless, but loads from the database, once per row. The number of queries then depends on the design of the page. Errors of the database appear in the middle of rendering, and the connection is held longer. In addition the template can no longer be tested with simple objects. So the view loads everything the page needs, with suitable loading options, and passes finished objects or dicts. `lazy=\"raise\"` enforces this. If a count is needed, it is calculated in the query and not with `loans|length` over a loaded collection."],
  ["c", "One session per request", "Write the class `Requests(factory)`. `factory()` creates a session with `commit()`, `rollback()` and `close()`. `get()` returns the session of the current request, created at the first call; outside of a request it raises `RuntimeError`. `handle(view)` runs a request: it calls `view()`; if it returns normally and a session was opened, `commit()` is called and then the result returned. If the view or the commit raises, `rollback()` is called and the exception goes on. In every case an opened session is closed at the end, exactly once. Requests in different threads or contexts must not share a session: use a `ContextVar`. Requests may be nested; the inner one has its own session.", `class Requests:
    def __init__(self, factory):
        self.factory, self.session = factory, None
    def get(self):
        self.session = self.session or self.factory()
        return self.session
    def handle(self, view):
        return view()`, `log = []
class S:
    n = 0; fail = False
    def __init__(self): S.n += 1; self.id = S.n; log.append(f"open{self.id}")
    def commit(self):
        if S.fail: raise ValueError("conflict")
        log.append(f"commit{self.id}")
    def rollback(self): log.append(f"rollback{self.id}")
    def close(self): log.append(f"close{self.id}")
def flush(): x = log[:]; log.clear(); return x
r = Requests(S)
try: r.get(); raise SystemExit("outside")
except RuntimeError: pass
assert r.handle(lambda: "static") == "static" and flush() == [], "no session, no commit"
assert r.handle(lambda: r.get() is r.get()) is True and flush() == ["open1", "commit1", "close1"]
def bad(): r.get(); raise KeyError("x")
try: r.handle(bad); raise SystemExit("swallowed")
except KeyError: pass
assert flush() == ["open2", "rollback2", "close2"]
S.fail = True
try: r.handle(lambda: r.get() and "saved"); raise SystemExit("said saved")
except ValueError: pass
assert flush() == ["open3", "rollback3", "close3"]
S.fail = False
def outer(): a = r.get(); b = r.handle(lambda: r.get().id); return a.id, b, r.get().id
assert r.handle(outer) == (4, 5, 4) and flush() == ["open4", "open5", "commit5", "close5", "commit4", "close4"]
try: r.get(); raise SystemExit("left over")
except RuntimeError: pass`, `from contextvars import ContextVar

class Requests:
    def __init__(self, factory):
        self.factory = factory
        self.current = ContextVar("current", default=None)

    def get(self):
        box = self.current.get()
        if box is None:
            raise RuntimeError("outside of a request")
        if not box:
            box.append(self.factory())
        return box[0]

    def handle(self, view):
        box = []
        token = self.current.set(box)
        try:
            result = view()
            if box:
                box[0].commit()
            return result
        except BaseException:
            if box:
                box[0].rollback()
            raise
        finally:
            self.current.reset(token)
            if box:
                box[0].close()`],
  ["c", "Pages with a cursor", "Write `page(db, limit, cursor=None)` for the table `tool (id, name)` of an `sqlite3` connection. It returns `{\"items\": [(id, name), …], \"next\": cursor or None}`, sorted by name and then id. `limit` is brought into the range 1 to 100. The cursor is an opaque text (base64 of JSON) with the values of the last row shown. `next` is None if nothing follows: do not deliver an empty last page. A damaged cursor raises `ValueError`. Use SQL for the comparison, and never read more than `limit + 1` rows. Rows that are added in between must not cause doubles.", `import base64, json, sqlite3

def page(db, limit, cursor=None):
    rows = db.execute("SELECT id, name FROM tool ORDER BY name LIMIT ?", (limit,)).fetchall()
    return {"items": rows, "next": None}`, `db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE tool (id INTEGER PRIMARY KEY, name TEXT)")
db.executemany("INSERT INTO tool VALUES (?, ?)", [(1, "Saw"), (2, "Drill"), (3, "Drill"), (4, "Axe"), (5, "Drill"), (6, "Ünimog")])
def walk(limit):
    out, c, n = [], None, 0
    while True:
        p = page(db, limit, c); n += 1; out += [i for i, _ in p["items"]]; c = p["next"]
        if c is None: return out, n
assert walk(2) == ([4, 2, 3, 5, 1, 6], 3), "no empty page at the end"
assert walk(4) == ([4, 2, 3, 5, 1, 6], 2) and walk(100)[1] == 1 and walk(6)[1] == 1
p = page(db, 2); assert p["items"] == [(4, "Axe"), (2, "Drill")] and isinstance(p["next"], str) and "Drill" not in p["next"]
db.execute("INSERT INTO tool VALUES (7, 'Aaa')")
assert [i for i, _ in page(db, 2, p["next"])["items"]] == [3, 5], "a new row in front moves nothing"
assert len(page(db, 0)["items"]) == 1 and len(page(db, -5)["items"]) == 1
db.executemany("INSERT INTO tool (name) VALUES (?)", [("Z",)] * 200)
assert len(page(db, 10**9)["items"]) == 100
for bad in ("%%%", "abc", base64.urlsafe_b64encode(b"[1]").decode(), base64.urlsafe_b64encode(b"{}").decode()):
    try: page(db, 2, bad); raise SystemExit(f"accepted {bad}")
    except ValueError: pass`, `import base64, json, sqlite3

def encode(id, name):
    return base64.urlsafe_b64encode(json.dumps([name, id]).encode()).decode()

def decode(cursor):
    try:
        name, id = json.loads(base64.urlsafe_b64decode(cursor.encode()))
    except Exception:
        raise ValueError("damaged cursor") from None
    if type(name) is not str or type(id) is not int:
        raise ValueError("damaged cursor")
    return name, id

def page(db, limit, cursor=None):
    limit = max(1, min(limit, 100))
    where, values = "", ()
    if cursor is not None:
        where, values = "WHERE (name, id) > (?, ?)", decode(cursor)
    rows = db.execute(f"SELECT id, name FROM tool {where} ORDER BY name, id LIMIT ?", (*values, limit + 1)).fetchall()
    items = rows[:limit]
    return {"items": items, "next": encode(*items[-1]) if len(rows) > limit else None}`],
  ["c", "Load without N+1", "The class `Db` counts its queries. Write `loans_with_names(db)`: it returns a list of dicts `{\"id\", \"tool\", \"member\"}` for all loans, in the order of `db.loans()`, with the names. `db.loans()` returns tuples `(id, tool_id, member_id)`; `db.tools(ids)` and `db.members(ids)` return a dict id → name for a set of ids. At most three queries are allowed, and none for an empty list of ids. `member_id` can be None (then the name is None), and a member who was deleted is missing in the result (then `\"unknown\"`). At most 100 ids may be asked per call; with more of them the ids are divided into as few calls as possible.", `def loans_with_names(db):
    return [{"id": i, "tool": db.tools({t})[t], "member": db.members({m})[m]} for i, t, m in db.loans()]`, `class Db:
    def __init__(self, loans, tools, members): self.d, self.t, self.m, self.n, self.sizes = loans, tools, members, 0, []
    def loans(self): self.n += 1; return list(self.d)
    def _ask(self, table, ids):
        assert ids, "a query without ids"
        assert len(ids) <= 100, "too many ids"
        self.n += 1; self.sizes.append(len(ids)); return {i: table[i] for i in ids if i in table}
    def tools(self, ids): return self._ask(self.t, set(ids))
    def members(self, ids): return self._ask(self.m, set(ids))
db = Db([(1, 7, 5), (2, 8, 5), (3, 7, None), (4, 7, 99)], {7: "Drill", 8: "Saw"}, {5: "Mia"})
assert loans_with_names(db) == [{"id": 1, "tool": "Drill", "member": "Mia"}, {"id": 2, "tool": "Saw", "member": "Mia"},
                                {"id": 3, "tool": "Drill", "member": None}, {"id": 4, "tool": "Drill", "member": "unknown"}]
assert db.n == 3, f"{db.n} queries"
db = Db([], {}, {}); assert loans_with_names(db) == [] and db.n == 1
db = Db([(1, 7, None)], {7: "Drill"}, {}); loans_with_names(db); assert db.n == 2, "nobody to ask for"
db = Db([(i, 1, i) for i in range(1, 251)], {1: "Drill"}, {i: f"m{i}" for i in range(1, 251)})
r = loans_with_names(db); assert r[249]["member"] == "m250" and db.n == 1 + 1 + 3 and sorted(db.sizes) == [1, 50, 100, 100]`, `from itertools import batched

def load(ask, ids):
    found = {}
    for part in batched(sorted(ids), 100):
        found |= ask(set(part))
    return found

def loans_with_names(db):
    loans = db.loans()
    tools = load(db.tools, {t for _, t, _ in loans if t is not None})
    members = load(db.members, {m for _, _, m in loans if m is not None})

    def name(table, id):
        return None if id is None else table.get(id, "unknown")

    return [{"id": i, "tool": name(tools, t), "member": name(members, m)} for i, t, m in loans]`],
],
/* == end flask-sqlalchemy == */
/* == flask-auth == */
'flask-auth': [
  ["m", "Where is the content of Flask’s default session stored?", ["In the memory of the worker","In a table of the database","In a signed cookie in the browser","In a file on the server"], 2, "On the server nothing is stored, only the key."],
  ["m", "What does the signature of the cookie prevent?", ["That somebody changes the content","That somebody reads the content","That somebody copies the cookie","That the cookie ends"], 0, "The content is only encoded in base64, everybody can read it."],
  ["m", "`session[\"basket\"].append(\"saw\")` has no effect. What helps?", ["`session.permanent = True`","`session.commit()`","A larger cookie","`session.modified = True`, or assigning the list anew"], 3, "Flask notices only assignments to the session itself."],
  ["m", "After the logout somebody uses a copy of the old session cookie. What happens in standard Flask?", ["401, the server remembers the logout","It is still valid, because the signature is right","The cookie deletes itself","An error 500"], 1, "The server stores nothing. For a real logout something must lie on the server."],
  ["m", "How large can the content of the cookie session be?", ["Unlimited","About 1 MB","About 4 KB","255 characters"], 2, "Browsers throw larger cookies away."],
  ["m", "What belongs into the session at login?", ["Only the number of the member","The whole object of the member","The password hash","Name, role and all rights"], 0, "Everything else is loaded anew each time, so that a block takes effect at once."],
  ["m", "Why calculate a hash even if the name is unknown?", ["To warm up the processor","Because scrypt demands it","To create the account","So that the time does not reveal which names exist"], 3, "The message has to be the same as well."],
  ["m", "Why `session.clear()` directly before the login?", ["To save memory","So that nothing of the time before remains, such as a planted value","Otherwise the redirect fails","To delete the CSRF token for ever"], 1, "This also protects against session fixation."],
  ["m", "Mia is logged in, but not staff, and opens `/admin`. Which status?", ["401","404 by necessity","403","302 to the login page"], 2, "401 means “who are you?”, 403 “I know you, but no”."],
  ["m", "What is the advantage of “closed by default”?", ["A forgotten decorator locks people out instead of letting them in","Fewer queries","No session is needed","Views become shorter"], 0, "The mistake is noticed immediately and does no damage."],
  ["m", "Which cookie setting is already switched on in Flask?", ["Secure","SameSite=Lax","SameSite=Strict","HttpOnly"], 3, "Secure and SameSite you have to set yourself."],
  ["m", "`SESSION_COOKIE_SECURE = True`, and the page is opened over http. What do you notice?", ["Nothing","The browser does not send the cookie, the login seems not to work","The page is redirected to https","Flask raises an exception"], 1, "It belongs into the configuration for production."],
  ["m", "What can somebody do who knows the `SECRET_KEY`?", ["Read the database","Only read cookies","Sign any session, for example that of the administrator","Nothing without a password"], 2, "So the key is random and never stands in the repository."],
  ["m", "`app.secret_key = os.urandom(32)` in the code: what happens with four workers?", ["Maximum security","Nothing special","The start fails","Each worker has another key, and members are logged out seemingly at random"], 3, "And each restart makes all sessions invalid."],
  ["m", "What is `SECRET_KEY_FALLBACKS` for?", ["Accepting old keys for a while after a change","A key for tests","Keys for different users","Encrypting the session"], 0, "New sessions are signed with the new key. Use at least Flask 3.1.1."],
  ["m", "What does Flask-Login NOT do?", ["Offer `current_user`","Check passwords and limit attempts","Redirect to the login page","Provide “remember me”"], 1, "It only manages who is logged in."],
  ["m", "Nobody is logged in. What is `current_user` in Flask-Login?", ["None","An empty string","An anonymous object with `is_authenticated == False`","An exception"], 2, "So `if current_user:` is the wrong question."],
  ["m", "Which `next` address is dangerous although it begins with a slash?", ["`/loans?page=2`","`/`","`/loans#top`","`//evil.example/login`"], 3, "Two slashes begin a foreign host."],
  ["m", "How do you store a random token of the phone app on the server?", ["As its SHA-256 value, with owner and end","In plain text","In the session","Not at all"], 0, "If the table is stolen, the tokens are worthless. A slow hash is not needed, since the token is random."],
  ["m", "When does a JWT pay off compared with a random token in a table?", ["Always","When several services have to check it without asking a central place","When it must be possible to call it back at once","When the content is secret"], 1, "For one server with one database the table is simpler and can be called back."],
  ["o", `from flask import Flask, session
app = Flask("a"); app.secret_key = "x"
@app.get("/a")
def a(): session["b"] = ["drill"]; return ""
@app.get("/b")
def b(): session["b"].append("saw"); return str(session["b"])
@app.get("/c")
def c(): return str(session["b"])
t = app.test_client()
t.get("/a")
print(t.get("/b").text, t.get("/c").text)`, ["['drill', 'saw'] ['drill', 'saw']","['drill'] ['drill']","['drill', 'saw'] ['drill']","['drill'] ['drill', 'saw']"], 2, "Within the request the list is changed, but no new cookie is sent.", {"lib":"Flask 3.1"}],
  ["o", `import base64
from flask import Flask, session
app = Flask("a"); app.secret_key = "very secret"
@app.get("/")
def a(): session["limit"] = 200; return ""
t = app.test_client(); t.get("/")
print(base64.urlsafe_b64decode(t.get_cookie("session").value.split(".")[0] + "=="))`, ["b'{\"limit\":200}'","b'very secret'","b'\\x00\\x8f\\x1a'","b''"], 0, "Nobody needs the key for reading.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, session
app = Flask("a"); app.secret_key = "k1"
@app.get("/in")
def i(): session["u"] = 5; return ""
@app.get("/me")
def me(): return str(session.get("u"))
t = app.test_client(); t.get("/in")
a = t.get("/me").text
app.secret_key = "k2"; b = t.get("/me").text
app.config["SECRET_KEY_FALLBACKS"] = ["k1"]; c = t.get("/me").text
print(a, b, c)`, ["5 5 5","5 None 5","5 None None","5 BadSignature 5"], 1, "With a wrong signature there is an empty session and no exception.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, session
app = Flask("a"); app.secret_key = "k"
@app.get("/")
def f():
    old = dict(session)
    session["d"] = {7: "drill"}; session["t"] = (1, 2)
    return str(old)
t = app.test_client(); t.get("/")
print(t.get("/").text)`, ["{'d': {7: 'drill'}, 't': (1, 2)}","{'d': {'7': 'drill'}, 't': [1, 2]}","{'d': {7: 'drill'}, 't': [1, 2]}","{'d': {'7': 'drill'}, 't': (1, 2)}"], 3, "JSON turns keys into texts. Flask’s own tags save the tuple.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, session
app = Flask("a")
app.logger.disabled = True
@app.get("/r")
def r(): return str(session.get("x"))
@app.get("/w")
def w(): session["x"] = 1; return "ok"
t = app.test_client()
print(t.get("/r").text, t.get("/w").status_code)`, ["None 500","500 500","None 200","RuntimeError RuntimeError"], 0, "Without a secret key the session can be read as empty, but not written.", {"lib":"Flask 3.1"}],
  ["o", `def safe(target):
    ok = target.startswith("/") and not target.startswith(("//", "/\\\\"))
    return target if ok else "/"
print(safe("/loans"), safe("https://evil.example"), safe("//evil.example"), safe(""))`, ["/loans https://evil.example //evil.example /","/loans / //evil.example /","/loans / / /","/loans / / None"], 2, "Only a path on your own site gets through."],
  ["o", `import hashlib, hmac
def sign(text, key): return text + "." + hmac.new(key, text.encode(), hashlib.sha256).hexdigest()[:6]
def check(cookie, key):
    text, _, s = cookie.rpartition(".")
    return text if hmac.compare_digest(sign(text, key), cookie) else None
c = sign("user=5", b"k")
print(check(c, b"k"), check(c.replace("5.", "1."), b"k"), check(sign("user=1", b"k"), b"k"))`, ["user=5 user=1 user=1","user=5 None None","None None user=1","user=5 None user=1"], 3, "Changing does not work, but whoever has the key can sign anything."],
  ["o", `members = {5: {"active": True, "role": "member"}}
cookie = {"user": 5, "role": "member"}
members[5]["active"] = False; members[5]["role"] = "guest"
def current(c):
    m = members.get(c.get("user"))
    return m["role"] if m and m["active"] else None
print(cookie["role"], current(cookie), current({"user": 9}), current({}))`, ["member None None None","member guest None None","guest None None None","member None KeyError None"], 0, "The cookie knows only the past. The database decides, also for members who no longer exist."],
  ["o", `from functools import wraps
user = {"now": None}
def role(*allowed):
    def deco(f):
        @wraps(f)
        def inner(*a):
            if user["now"] is None: return 401
            return f(*a) if user["now"] in allowed else 403
        return inner
    return deco
@role("staff", "admin")
def numbers(): return 200
out = []
for u in (None, "member", "staff"): user["now"] = u; out.append(numbers())
print(out, numbers.__name__)`, ["[403, 403, 200] inner","[401, 401, 200] numbers","[401, 403, 200] numbers","[401, 403, 200] inner"], 2, "First who, then what. wraps keeps the name."],
  ["o", `import hashlib
tokens = {hashlib.sha256(b"abc").hexdigest(): 5}
def who(header):
    kind, _, token = header.partition(" ")
    return tokens.get(hashlib.sha256(token.encode()).hexdigest()) if kind == "Bearer" else None
print(who("Bearer abc"), who("bearer abc"), who("Bearer"), who("Basic abc"), "abc" in tokens)`, ["5 5 None None True","5 None None None False","5 None 5 None False","5 None None 5 True"], 1, "The table contains only the hash, so stealing it gives no token."],
  ["o", `from werkzeug.security import check_password_hash, generate_password_hash
a, b = generate_password_hash("drill"), generate_password_hash("drill")
print(a == b, check_password_hash(a, "drill"), check_password_hash(a, "Drill"), a.split(":")[0])`, ["True True False sha256","False True True scrypt","True True False scrypt","False True False scrypt"], 3, "A random salt makes both hashes different, and still both fit.", {"lib":"Flask 3.1"}],
  ["o", `tries = {}
def allowed(key, now, limit=3, window=60):
    times = [t for t in tries.get(key, []) if now - t < window]
    if len(times) >= limit: return False
    tries[key] = times + [now]
    return True
print([allowed("mia", t) for t in (0, 10, 20, 30, 61)], allowed("ben", 30))`, ["[True, True, True, False, True] True","[True, True, True, False, False] True","[True, True, True, True, True] True","[True, True, True, False, True] False"], 0, "At 61 the first attempt has left the window. Each account counts for itself."],
  ["t", "What is stored in the session cookie of Flask, and what follows from that?", "The content of the session as JSON in base64, a time and a signature made with the SECRET_KEY. The server stores nothing. It follows that everybody who has the cookie can read it, so nothing secret belongs in it. Nobody can change it without the key. It is limited to about 4 KB. It cannot be called back: a copy is still valid after the logout, until it ends or the key changes. And two requests at the same time can overwrite each other’s changes. So I store only the number of the user and small things, and load everything else from the database."],
  ["t", "Describe a complete and secure login in Flask.", "The form is protected by a CSRF token and by limits per account and address. I look for the member, and check the password with a slow hash, also with a dummy if the name is unknown; the message is always the same. After success I clear the session, store the number of the member and redirect with 303, to `next` only if it is a path on my own site. At each request a hook loads the member anew and checks whether they are active. The cookie is Secure, HttpOnly and SameSite Lax, and the key comes from the environment. For important actions I ask for the password again."],
  ["t", "How do you log out a user on all devices?", "With Flask’s signed cookie alone it does not work, because the server remembers nothing. So something must be compared on the server. The simplest way is a random stamp in the row of the user which also stands in the session. In each request both are compared, and if I change the stamp, all the old cookies are worthless. Flask-Login supports this by returning the stamp in `get_id`. If single devices are to be ended, I need a table of sessions with a number per login, device and last use. Flask-Session with Redis is the third possibility: the content lies on the server and can be deleted."],
  ["t", "Session cookie or token: what do you choose for what?", "For a website in the browser the session cookie: the browser sends it by itself, HttpOnly protects it from scripts, and the logout is simple; in return I need CSRF protection. For a phone app or scripts a token in the Authorization header, which knows no CSRF. For one server I take a random token whose hash stands in a table, because it can be called back at any time. JWTs I use when several services must check without a common database; then short lives and a stored refresh token. I do not put tokens into localStorage, because any foreign script can read them there."],
  ["t", "What do you have to know about the SECRET_KEY?", "It signs sessions, flash messages, CSRF tokens and often reset links, so whoever knows it can be anybody. It must be long and random, comes from the environment or a secret store, and must be the same in all workers. If it is generated at the start, sessions break with each restart and jump between workers. A default value such as “dev” in the code is dangerous, since lists of such keys are tried out offline; I let the app stop if it is missing. For a planned change there is SECRET_KEY_FALLBACKS since Flask 3.1. After a leak I change it without a fallback, and everybody logs in again."],
  ["t", "What is the difference between 401, 403 and 404 for protected things?", "401 means that I do not know who is asking, so a login could help; for browsers I redirect to the login page instead, for an API I return JSON. 403 means that I know the user, but they do not have this right, so logging in again changes nothing. 404 I use when even the existence should not be revealed, for example for the loan of another member: the query contains the owner and finds nothing. It is important that the check takes place at the object and not only at the page. A decorator for roles cannot know to whom a loan belongs."],
  ["t", "Why should protected be the default, and how do you build that in Flask?", "If every view has to be protected separately, one will be forgotten sooner or later, and nobody notices that a page is open. If everything is closed, a forgotten mark leads to a complaint on the first day. In Flask I write a `before_request` for the app that finds the view function for the endpoint, looks for a mark such as `public`, and otherwise demands a user. Static files and the login page get the mark. A test goes through `app.url_map` and calls each address without a login; only addresses in a short list may answer with 200. So the list is reviewed with every change."],
  ["t", "What is an open redirect, and why is it dangerous at the login?", "After the login the site forwards to the address in the parameter `next`. If it is not checked, an attacker sends a link to the genuine login page with a foreign target. The user sees the right address, logs in, and lands on a copied page that says the password was wrong and asks again. So I accept only paths on my own site: one slash at the beginning, not two, no backslash and no host. Or I store the target in the session instead of in the address. The same holds for logout pages and for the return address in OAuth, where only registered addresses are allowed."],
  ["t", "How do you protect a login against automated guessing?", "With limits on several levels: few attempts per minute and account, a higher limit per address, and growing pauses. The counters lie in Redis so that all workers share them. I do not lock accounts permanently, because that could be misused against others. Passwords that appear in known leaks are refused when they are set. A second factor or passkeys make stolen passwords useless. I log failed attempts without the password and raise an alarm if there are unusually many. The message is the same for unknown names and wrong passwords, as are the times, and the same care applies to the page for resetting."],
  ["t", "When do you store sessions on the server, and what does it cost?", "When I have to end them from outside, show a list of devices, store more than a few kilobytes, or when the content must not be readable. The cookie then contains only a random number. Flask-Session does this with Redis or a database without changing the code of the views. It costs a look into the store per request, and a new dependency: if Redis fails, nobody is logged in, so it needs to be available and must not throw away entries when memory is short. The number is created anew at the login against session fixation. For many sites a signed cookie plus a stamp in the user table is enough."],
  ["c", "A signed cookie", "Write `dumps(data, key, now)` and `loads(cookie, keys, now, max_age)`. The cookie is `content.time.signature`: content is compact JSON in URL-safe base64 without `=`, time the whole seconds as decimal digits, signature the HMAC-SHA256 over `content.time` in URL-safe base64 without `=`. `key` and `keys` are bytes; `loads` accepts a signature by any of the `keys`. It returns the data, or `{}` if anything is wrong: damaged, changed, signed with an unknown key, older than `max_age` seconds, or from the future. Compare with `hmac.compare_digest`, and check the signature before you decode the content.", `import base64, hashlib, hmac, json

def dumps(data, key, now):
    return json.dumps(data)

def loads(cookie, keys, now, max_age):
    return json.loads(cookie)`, `c = dumps({"user": 5}, b"k1", 1000)
content, t, s = c.split(".")
assert t == "1000" and "=" not in c and base64.urlsafe_b64decode(content + "==") == b'{"user":5}'
assert loads(c, [b"k1"], 1000, 60) == {"user": 5} == loads(c, [b"k1"], 1060, 60)
assert loads(c, [b"k1"], 1061, 60) == {} and loads(c, [b"k1"], 999, 60) == {}
assert loads(c, [b"k2", b"k1"], 1000, 60) == {"user": 5} and loads(c, [b"k2"], 1000, 60) == {} and loads(c, [], 1000, 60) == {}
evil = base64.urlsafe_b64encode(b'{"user":1}').decode().rstrip("=")
assert loads(f"{evil}.{t}.{s}", [b"k1"], 1000, 60) == {}
assert loads(f"{content}.2000.{s}", [b"k1"], 2000, 60) == {}, "the time is signed too"
for bad in ("", "a", "a.b", "a.b.c", "..", c + "x", c + ".x", "é.1.é", f"{content}.x.{s}"): assert loads(bad, [b"k1"], 1000, 60) == {}, bad
big = {"b": ["ä", 1, None], "x": {"y": True}}; assert loads(dumps(big, b"k", 5), [b"k"], 5, 0) == big
seen = []; real = json.loads
json.loads = lambda x: seen.append(1) or real(x)
loads(f"{evil}.{t}.{s}", [b"k1"], 1000, 60); json.loads = real; assert not seen, "first the signature, then the parser"`, `import base64, hashlib, hmac, json

def b64(raw):
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")

def signature(text, key):
    return b64(hmac.new(key, text.encode(), hashlib.sha256).digest())

def dumps(data, key, now):
    text = f"{b64(json.dumps(data, separators=(',', ':')).encode())}.{int(now)}"
    return f"{text}.{signature(text, key)}"

def loads(cookie, keys, now, max_age):
    text, _, sent = cookie.rpartition(".")
    if not any(hmac.compare_digest(signature(text, k).encode(), sent.encode()) for k in keys):
        return {}
    try:
        content, time = text.split(".")
        if not 0 <= now - int(time) <= max_age:
            return {}
        return json.loads(base64.urlsafe_b64decode(content + "=" * (-len(content) % 4)))
    except ValueError:
        return {}`],
  ["c", "Closed by default", "Write the class `Gate(load)`; `load(id)` returns a dict `{\"name\", \"role\", \"active\"}` or None. `view(path, public=False, role=None)` is a decorator that registers a function `f(user)` and returns it unchanged. `handle(path, session)` returns `(status, body)`: 404 (body None) for an unknown path, for everybody. A public view is called with the user or None. Otherwise without a valid user: for paths that begin with `/api/` `(401, None)`, for others `(302, \"/login?next=\" + path)`. A user is valid if `session.get(\"user\")` leads to a member with `active` true; loaded anew in every request, at most once, and not at all without a number in the session. A wrong role gives `(403, None)`; the role \"admin\" may do everything. Otherwise `(200, f(user))`.", `class Gate:
    def __init__(self, load):
        self.load, self.views = load, {}
    def view(self, path, public=False, role=None):
        def deco(f): self.views[path] = f; return f
        return deco
    def handle(self, path, session):
        return 200, self.views[path](self.load(session.get("user")))`, `M, calls = {5: {"name": "mia", "role": "member", "active": True}, 1: {"name": "zoe", "role": "admin", "active": True}}, []
def load(id): calls.append(id); return M.get(id)
g = Gate(load)
@g.view("/", public=True)
def home(u): return "hello " + (u["name"] if u else "stranger")
@g.view("/loans")
def loans(u): return "loans of " + u["name"]
@g.view("/api/loans")
def api(u): return u["name"]
@g.view("/admin", role="staff")
def admin(u): return "numbers"
assert home(None) == "hello stranger", "the function stays as it is"
assert g.handle("/", {}) == (200, "hello stranger") and calls == [], "nobody to load"
assert g.handle("/", {"user": 5}) == (200, "hello mia") and calls == [5]
assert g.handle("/loans", {}) == (302, "/login?next=/loans") and g.handle("/api/loans", {}) == (401, None)
assert g.handle("/loans", {"user": 5}) == (200, "loans of mia") and g.handle("/admin", {"user": 5}) == (403, None)
assert g.handle("/admin", {"user": 1}) == (200, "numbers") and g.handle("/admin", {}) == (302, "/login?next=/admin")
assert g.handle("/nothing", {"user": 5}) == (404, None) == g.handle("/nothing", {})
assert g.handle("/loans", {"user": 99})[0] == 302, "a deleted member with an old cookie"
M[5]["active"] = False
assert g.handle("/api/loans", {"user": 5}) == (401, None) and g.handle("/", {"user": 5}) == (200, "hello stranger")
calls.clear(); g.handle("/admin", {"user": 1}); assert calls == [1], "one query per request"`, `class Gate:
    def __init__(self, load):
        self.load, self.views = load, {}

    def view(self, path, public=False, role=None):
        def deco(f):
            self.views[path] = (f, public, role)
            return f
        return deco

    def _user(self, session):
        id = session.get("user")
        user = self.load(id) if id is not None else None
        return user if user and user["active"] else None

    def handle(self, path, session):
        if path not in self.views:
            return 404, None
        f, public, role = self.views[path]
        user = self._user(session)
        if not public:
            if user is None:
                return (401, None) if path.startswith("/api/") else (302, "/login?next=" + path)
            if role is not None and user["role"] not in (role, "admin"):
                return 403, None
        return 200, f(user)`],
  ["c", "Tokens for the app", "Write the class `Tokens(clock)`; `clock()` returns seconds. `create(member, days, scopes)` returns a new random token of at least 32 characters; in `self.rows` (a dict) only its SHA-256 value as hex may occur, never the token itself. `check(header, scope)` takes the content of the header `Authorization` (or None) and returns the member; it raises `Denied(401)` if the header is missing, does not begin with `Bearer ` (upper and lower case do not matter), the token is unknown or has ended, and `Denied(403)` if the scope is missing. `revoke(token)` and `revoke_all(member)` take effect at once and return how many were deleted. A token ends exactly when its time is over (`now >= end`).", `import hashlib, secrets

class Denied(Exception): pass

class Tokens:
    def __init__(self, clock):
        self.clock, self.rows = clock, {}
    def create(self, member, days, scopes):
        self.rows["token"] = member
        return "token"
    def check(self, header, scope):
        return self.rows[header.split()[1]]
    def revoke(self, token): return 0
    def revoke_all(self, member): return 0`, `now = [0]
t = Tokens(lambda: now[0])
a = t.create("mia", 1, ["read"]); b = t.create("mia", 30, ["read", "lend"]); c = t.create("ben", 30, ["read"])
assert len({a, b, c}) == 3 and min(map(len, (a, b, c))) >= 32
assert a not in str(t.rows) and hashlib.sha256(a.encode()).hexdigest() in t.rows
def status(header, scope="read"):
    try: return t.check(header, scope)
    except Denied as e: return e.args[0]
assert status(f"Bearer {a}") == "mia" and status(f"bearer {c}") == "ben" and status(f"Bearer {b}", "lend") == "mia"
assert status(f"Bearer {a}", "lend") == 403
assert [status(h) for h in (None, "", "Bearer", "Bearer ", f"Basic {a}", a, "Bearer x")] == [401] * 7
now[0] = 86399; assert status(f"Bearer {a}") == "mia"
now[0] = 86400; assert status(f"Bearer {a}") == 401 and status(f"Bearer {a}", "lend") == 401 and status(f"Bearer {b}") == "mia"
assert t.revoke(c) == 1 and t.revoke(c) == 0 and status(f"Bearer {c}") == 401
d = t.create("mia", 1, []); assert status(f"Bearer {d}") == 403
assert t.revoke_all("mia") >= 2 and status(f"Bearer {b}") == 401 and t.revoke_all("mia") == 0`, `import hashlib, secrets

class Denied(Exception): pass

class Tokens:
    def __init__(self, clock):
        self.clock, self.rows = clock, {}

    @staticmethod
    def _hash(token):
        return hashlib.sha256(token.encode()).hexdigest()

    def create(self, member, days, scopes):
        token = secrets.token_urlsafe(32)
        self.rows[self._hash(token)] = (member, self.clock() + days * 86400, frozenset(scopes))
        return token

    def check(self, header, scope):
        kind, _, token = (header or "").partition(" ")
        row = self.rows.get(self._hash(token)) if kind.lower() == "bearer" else None
        if row is None or self.clock() >= row[1]:
            raise Denied(401)
        if scope not in row[2]:
            raise Denied(403)
        return row[0]

    def revoke(self, token):
        return 1 if self.rows.pop(self._hash(token), None) else 0

    def revoke_all(self, member):
        mine = [h for h, row in self.rows.items() if row[0] == member]
        for h in mine:
            del self.rows[h]
        return len(mine)`],
],
/* == end flask-auth == */
/* == flask-testing-deploy == */
'flask-testing-deploy': [
  ["m", "Why must `flask run --debug` never run on a public server?", ["It is only a little slower","The debugger on an error page can execute Python code","It cannot deliver HTML","It needs a licence"], 1, "A PIN is all that protects it. Use Gunicorn without debug."],
  ["m", "What does `app.test_client()` need?", ["A running server","A free port","Nothing of the kind, it calls the app directly","A browser"], 2, "So one request takes only about a millisecond."],
  ["m", "How do you log somebody in quickly in a test?", ["With `client.session_transaction()`, writing the session directly","With the real form in each test","By switching off all checks","With a fixed password in the code"], 0, "The password hash is slow on purpose. One test of the form is enough."],
  ["m", "What does `client.get(\"/old\")` return if the view redirects?", ["Always the target page","An exception","None","The redirect itself, unless you say `follow_redirects=True`"], 3, "Check the status and `location`."],
  ["m", "What is the danger of one app context open around a whole test?", ["The test becomes slower","`g` survives from one request to the next","The routes are missing","The cookie is lost"], 1, "In production `g` is new for each request, so the test shows something else."],
  ["m", "How do you find views without a login check reliably?", ["By reading the code twice a year","With a comment in each view","With a test over `app.url_map` that calls each address anonymously","With the debug mode"], 2, "Only addresses in a short list may answer with 200."],
  ["m", "`TOOLS_MAX_LOANS=5` and `from_prefixed_env(\"TOOLS\")`. What is in the config?", ["`MAX_LOANS` with the number 5","`TOOLS_MAX_LOANS` with the text \"5\"","`max_loans` with 5.0","Nothing"], 0, "The prefix is cut off, and the value is read as JSON."],
  ["m", "`TOOLS_SECRET_KEY=123456` with `from_prefixed_env`. What happens?", ["Nothing special","The key is encrypted","Flask makes a new one","The key becomes a number, and signing fails"], 3, "So check type and length at the start."],
  ["m", "Which order of settings in the factory is right?", ["Test, environment, defaults","Defaults, environment, test","Environment, defaults, test","Any order"], 1, "The later one overwrites the earlier one."],
  ["m", "`gunicorn -w 4 --threads 8`: how many requests can run at the same time?", ["4","8","32","12"], 2, "Four processes with eight threads each. They may need just as many database connections."],
  ["m", "Why does a proxy stand in front of Gunicorn?", ["It does HTTPS, delivers static files and holds slow clients off","Gunicorn cannot speak HTTP","Flask demands it","It runs the tests"], 0, "One slow client would otherwise occupy a worker."],
  ["m", "Behind a proxy, what is in `request.remote_addr` without ProxyFix?", ["The address of the member","None","An empty text","The address of the proxy"], 3, "A limit per address would then hold for all members together."],
  ["m", "Why is `x_for=5` with only one proxy a mistake?", ["It is slower","The visitor can then make up the address","Flask raises an error","HTTPS no longer works"], 1, "Only the values appended by your own proxies are reliable."],
  ["m", "What do you pass on to a Celery task?", ["The object from the session","The whole request","The id, and the task loads the current state itself","The database connection"], 2, "Objects belong to a session, and until the task runs they may be out of date."],
  ["m", "A task finds no loan 4, although the view has just created it. Why?", ["`delay` was called before the commit","Redis is full","Celery sorts the tasks","The number is too small"], 0, "The worker was quicker than the database."],
  ["m", "Celery tasks can run twice. What follows?", ["Never use Celery","A task must be very long","Only one worker is allowed","Build them so that the second run does no harm"], 3, "Note for example in the database that the reminder has gone out."],
  ["m", "An `async def` view in Flask waits two seconds for a service. What about the worker?", ["It serves other requests meanwhile","It stays occupied for these two seconds","It is ended","It becomes an ASGI server"], 1, "Flask starts a loop for this one request and waits for it."],
  ["m", "When is Quart the better choice than Flask?", ["For every small website","When you have no database","When very many connections stay open for a long time","When you do not know `await`"], 2, "For example chat, live data, or long answers of a language model."],
  ["m", "What does `/ready` check in contrast to `/live`?", ["Whether the database and other necessary things can be reached","Whether the process exists","Whether the user is logged in","Whether the tests are green"], 0, "With 503 on /ready no requests come. A failing /live restarts the process."],
  ["m", "When does the database migration run at a release?", ["In each worker at the start","At the first request","After the old version has been deleted","Once, before the new version, and so that the old one still runs"], 3, "Then you can go back to the old image as well."],
  ["o", `from flask import Flask
app = Flask("a")
app.logger.disabled = True
@app.get("/")
def f(): return 1 / 0
c = app.test_client()
out = [c.get("/").status_code]
app.config["TESTING"] = True
try: out.append(c.get("/").status_code)
except ZeroDivisionError: out.append("flies through")
print(*out)`, ["500 flies through","500 500","flies through 500","500 200"], 0, "Without TESTING there is an error page, with it the exception reaches the test.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, session
app = Flask("a"); app.secret_key = "k"
@app.get("/")
def f(): session["n"] = session.get("n", 0) + 1; return str(session["n"])
a, b = app.test_client(), app.test_client()
with b.session_transaction() as s: s["n"] = 9
print(a.get("/").text, a.get("/").text, b.get("/").text)`, ["1 1 1","1 2 10","1 2 3","1 2 9"], 1, "Each client has its own cookies, and the session can be prepared.", {"lib":"Flask 3.1"}],
  ["o", `import os
from flask import Flask
os.environ.update(T_A="5", T_B="true", T_C="shed", T_D__X="[1, 2]", OTHER="1")
app = Flask("a"); app.config.from_prefixed_env("T")
print(app.config["A"] + 1, app.config["B"], app.config["C"], app.config["D"], "OTHER" in app.config)`, ["51 true shed {'X': '[1, 2]'} False","6 True shed [1, 2] True","6 True shed {'X': [1, 2]} False","6 True None {'X': [1, 2]} False"], 2, "Values are JSON if possible, otherwise text. Two underscores make a dict.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, request
from werkzeug.middleware.proxy_fix import ProxyFix
def ask(n):
    app = Flask("a")
    @app.get("/")
    def f(): return request.remote_addr
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=n)
    return app.test_client().get("/", headers={"X-Forwarded-For": "1.1.1.1, 2.2.2.2, 3.3.3.3"}).text
print(ask(1), ask(2), ask(4))`, ["1.1.1.1 2.2.2.2 3.3.3.3","3.3.3.3 2.2.2.2 1.1.1.1","1.1.1.1 1.1.1.1 127.0.0.1","3.3.3.3 2.2.2.2 127.0.0.1"], 3, "It counts from the end. If there are too few values, the header is not used.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask, redirect, url_for
app = Flask("a")
@app.post("/save")
def save(): return redirect(url_for("done"), 303)
@app.get("/done")
def done(): return "done"
c = app.test_client()
r = c.post("/save"); q = c.post("/save", follow_redirects=True)
print(r.status_code, r.location, q.status_code, q.text, len(q.history))`, ["303 /done 200 done 1","200 /done 200 done 0","303 http://localhost/done 303 done 1","303 /done 200 done 0"], 0, "The history contains the redirects on the way.", {"lib":"Flask 3.1"}],
  ["o", `import click
from flask import Flask
app = Flask("a")
@app.cli.command("due")
@click.argument("days", type=int)
def due(days): click.echo(f"due in {days}")
run = app.test_cli_runner()
print(run.invoke(args=["due", "3"]).output.strip(), run.invoke(args=["due", "x"]).exit_code)`, ["due in 3 0","due in 3 1","due in 3 2","due 3 2"], 2, "Click checks the type itself and ends with code 2.", {"lib":"Flask 3.1"}],
  ["o", `from flask import Flask
def create_app(config=None):
    app = Flask("a"); app.config["LIMIT"] = 5
    app.config.update(config or {}); seen = []
    @app.get("/")
    def f(): seen.append(1); return f"{len(seen)}/{app.config['LIMIT']}"
    return app
a, b = create_app(), create_app({"LIMIT": 1})
a.test_client().get("/")
print(a.test_client().get("/").text, b.test_client().get("/").text)`, ["1/5 1/1","2/5 1/1","2/5 3/1","2/1 1/1"], 1, "Two apps from the factory share nothing. That is what makes tests independent.", {"lib":"Flask 3.1"}],
  ["o", `import asyncio, time
async def fetch(): await asyncio.sleep(0.05)
async def view(): await asyncio.gather(fetch(), fetch(), fetch())
def flask_like(): asyncio.run(view())
t = time.perf_counter(); flask_like(); flask_like(); flask_like()
flask_time = time.perf_counter() - t
async def quart_like(): await asyncio.gather(view(), view(), view())
t = time.perf_counter(); asyncio.run(quart_like()); quart_time = time.perf_counter() - t
print(flask_time >= 0.14, quart_time < flask_time)`, ["False False","False True","True False","True True"], 3, "Within a request it is parallel in both. Several requests in one worker only in the second."],
  ["o", `db, committed, queue = {}, {}, []
def view(order):
    db[4] = "loan"
    if order == "early": worker(4)
    committed.update(db)
    if order == "late": worker(4)
def worker(id): queue.append(committed.get(id, "not found"))
view("early"); committed.clear(); view("late")
print(queue)`, ["['not found', 'loan']","['loan', 'loan']","['loan', 'not found']","['not found', 'not found']"], 0, "Other connections see only what has been committed."],
  ["o", `sent, done = [], set()
def careless(id): sent.append(id)
def careful(id):
    if id in done: return
    done.add(id); sent.append(id)
for task in (careless, careful):
    for id in (4, 4, 5): task(id)
print(sent)`, ["[4, 5, 4, 5]","[4, 4, 5, 4, 5]","[4, 4, 5, 4, 4, 5]","[4, 4, 5]"], 1, "The careful one may be called as often as you like."],
  ["o", `import signal
state = {"accept": True, "running": 2, "log": []}
def on_term(): state["accept"] = False; state["log"].append("term")
def request():
    if not state["accept"]: return "refused"
    state["running"] += 1; return "accepted"
def finish(): state["running"] -= 1; state["log"].append("exit") if not state["accept"] and not state["running"] else None
a = request(); on_term(); b = request()
for _ in range(3): finish()
print(a, b, state["log"])`, ["accepted accepted ['term', 'exit']","accepted refused ['term']","accepted refused ['term', 'exit']","refused refused ['exit']"], 2, "Accept nothing new, let running ones finish, then go."],
  ["o", `servers, processes, threads, allowed = 3, 4, 8, 100
need = servers * processes * threads
during_release = need * 2
print(need, need <= allowed, during_release <= allowed)`, ["32 True True","96 True True","96 False False","96 True False"], 3, "During a release old and new processes run side by side. That has to be included in the sum."],
  ["t", "How do you build the tests of a Flask application?", "The factory creates a fresh app for each test, with TESTING and its own settings. Most tests check the services without Flask. Through the test client I check for each address the normal case, without a login, with a foreign object and with wrong input. I set the login directly with `session_transaction`. The database is the same product as in production, and each test runs in a transaction that is rolled back. Mails and foreign services are parameters of the factory, which I replace by simple objects. A test over `url_map` calls all addresses anonymously, so a forgotten protection is noticed. I keep the number of queries in view too."],
  ["t", "What changes between the laptop and the server?", "Only the environment, not the code. On the laptop `flask run --debug` with a small database; on the server Gunicorn with several processes and threads behind a proxy that does HTTPS. The settings come from environment variables and are checked at the start; if something is missing, the app does not start. Debug is off, cookies are Secure, the secret key is random and the same for all workers. ProxyFix knows the number of proxies. Logs go to standard output with a number per request. Slow work goes to a worker of its own, and /live and /ready tell the system about the state."],
  ["t", "What does ProxyFix do, and what can go wrong with it?", "Behind a proxy Flask sees the address of the proxy and http instead of https. ProxyFix takes the real values from the X-Forwarded headers, so limits per address, external links and secure cookies are right again. But everybody can send such headers. So I state exactly how many proxies of my own stand in front; the values are counted from the end, where my proxies append them. Too high a number lets visitors make up their address and get round limits. Without a proxy it must not be used at all, and Gunicorn must not be reachable past the proxy."],
  ["t", "When do you put work into a queue, and what must you watch out for?", "When it takes longer than the visitor should wait or depends on a foreign service: mails, reports, pictures. The view stores the job, commits, sends the task with the id and answers at once, with 202 and an address for the state if necessary. The task loads the current data itself. It can run twice or late, so it checks if the work has been done already. Errors that pass are repeated with growing pauses and a limit. I watch the length of the queue and the age of the oldest task. If an event must never be lost, I write it to a table in the same transaction and send it from there."],
  ["t", "What does `async def` bring in Flask, and what does it not?", "Within one request it lets me wait for several things at once, such as three HTTP calls, which shortens this request. Flask starts an event loop for this and waits until the view is finished, so the worker is occupied as before; the number of requests at the same time does not rise. Background tasks end with the loop, and async clients cannot be shared between requests. It needs the extra `flask[async]`. For very many open connections I take an ASGI framework, such as Quart with the same interface, or FastAPI. For a few parallel calls a thread pool in normal Flask is just as good."],
  ["t", "How do you choose the number of workers and threads?", "I begin with about two processes per core and a few threads each, because a web application mostly waits for the database. Then I measure with real load: usage of the processor, waiting time, memory. Every process costs memory, and all threads together must not need more connections than the database allows, including the time of a release with old and new processes. For work that calculates a lot more threads bring little, only processes do. If I need far more connections than places, I put PgBouncer in front of PostgreSQL. And first I look for the slow query, because more workers only hide it."],
  ["t", "What is the difference between a liveness and a readiness check?", "Liveness answers whether the process still reacts at all; if it fails, the system restarts it. So it checks nothing else and answers at once. Readiness answers whether this process can do useful work right now, for example whether the database can be reached; if it fails, no more requests are sent there, but nothing is restarted. If I put the database into the liveness check, a short failure would restart all servers at the same time and make things worse. Both answer without a login, are not cached, reveal no details, and have a short time limit."],
  ["t", "How do you bring out a new version without interruption?", "The image that passed the tests goes to the server. First the migration runs once, and it only adds things, so that the old version still works. Then new processes start and are given requests only once /ready answers 200. Then the old ones get SIGTERM, accept nothing new, finish their requests and end within a limit. After that I watch the rate of errors and the times. If something is wrong, I go back to the previous image, which still fits the database. Old columns are removed only in a later version. Tasks in the queue must be understandable for both versions as well."],
  ["t", "A test is green alone, but red together with all the others. How do you look for the reason?", "Something survives between the tests. Typical are global variables and caches in modules, rows in the database without a rollback, a changed environment variable, an application created at import, an open application context or a frozen clock. I run the tests in the same order and halve the number until only the pair is left, then I look at what the first one leaves behind. The repair is not a fixed order but independence: a new app per test, transactions that are rolled back, `monkeypatch` for changes. A random order in the daily run finds such cases early."],
  ["t", "What do you log in a Flask application, and what not?", "Per request one line with time, number of the request, method, endpoint, status, duration and the id of the user. I hand the number on to other services and tasks and show it on the error page. Exceptions with traceback, plus events that matter for the business, such as a loan or a failed login. As JSON to standard output, since collecting is not the job of the app. Never passwords, tokens, cookies, whole bodies or more personal data than necessary. For statistics I use the rule and not the path, otherwise every number becomes an entry of its own. Health checks I leave out."],
  ["c", "Settings from the environment", "Write `settings(env, spec, prefix=\"TOOLS_\")`. `spec` maps names to `(type, default)`; the type is `int`, `bool`, `str` or `list`, and a default of `...` means required. Return a dict with all the names from `spec`. `env` maps texts to texts. bool: `1 true yes on` and `0 false no off`, upper and lower case do not matter. list: split at commas, strip spaces, leave out empty parts. str: unchanged, also if it looks like a number. An empty text counts as missing, except that it means `[]` for list. All mistakes together: `ValueError` whose text contains each wrong or missing full name (`TOOLS_PORT`), but **never a value**. Unknown variables with the prefix are a mistake as well (typing errors). Defaults that are lists must not be shared.", `def settings(env, spec, prefix="TOOLS_"):
    return {name: kind(env.get(prefix + name, default)) for name, (kind, default) in spec.items()}`, `spec = {"PORT": (int, 8000), "DEBUG": (bool, False), "KEY": (str, ...), "HOSTS": (list, ["localhost"])}
assert settings({"TOOLS_KEY": "123", "PATH": "x"}, spec) == {"PORT": 8000, "DEBUG": False, "KEY": "123", "HOSTS": ["localhost"]}
s = settings({"TOOLS_KEY": "a", "TOOLS_PORT": "90", "TOOLS_DEBUG": "Yes", "TOOLS_HOSTS": "a.example, b.example,,"}, spec)
assert s == {"PORT": 90, "DEBUG": True, "KEY": "a", "HOSTS": ["a.example", "b.example"]}
for text, v in {"1": True, "TRUE": True, "on": True, "0": False, "false": False, "No": False, "off": False}.items():
    assert settings({"TOOLS_KEY": "a", "TOOLS_DEBUG": text}, spec)["DEBUG"] is v
assert settings({"TOOLS_KEY": "a", "TOOLS_HOSTS": "", "TOOLS_PORT": ""}, spec)["HOSTS"] == []
assert settings({"TOOLS_KEY": "a", "TOOLS_PORT": ""}, spec)["PORT"] == 8000
try: settings({"TOOLS_PORT": "s3cret", "TOOLS_DEBUG": "maybe", "TOOLS_HOTS": "typo99"}, spec); assert False
except ValueError as e:
    text = str(e)
    assert all(n in text for n in ("TOOLS_PORT", "TOOLS_DEBUG", "TOOLS_KEY", "TOOLS_HOTS")), "all at once"
    assert not any(v in text for v in ("s3cret", "maybe", "typo99")), "values may be secret"
try: settings({"TOOLS_KEY": ""}, spec); assert False
except ValueError as e: assert "TOOLS_KEY" in str(e)
one = settings({"TOOLS_KEY": "a"}, spec); one["HOSTS"].append("x"); assert settings({"TOOLS_KEY": "a"}, spec)["HOSTS"] == ["localhost"]
assert settings({"APP_A": "1"}, {"A": (int, 0)}, prefix="APP_") == {"A": 1}`, `import copy

BOOLS = {"1": True, "true": True, "yes": True, "on": True, "0": False, "false": False, "no": False, "off": False}

def convert(kind, text):
    if kind is bool:
        return BOOLS[text.lower()]
    if kind is list:
        return [part.strip() for part in text.split(",") if part.strip()]
    return kind(text)

def settings(env, spec, prefix="TOOLS_"):
    result, problems = {}, []
    for name, (kind, default) in spec.items():
        full = prefix + name
        text = env.get(full)
        if text is None or (text == "" and kind is not list):
            if default is ...:
                problems.append(f"{full} is missing")
            else:
                result[name] = copy.deepcopy(default)
            continue
        try:
            result[name] = convert(kind, text)
        except (ValueError, KeyError):
            problems.append(f"{full} is not a valid {kind.__name__}")
    known = {prefix + name for name in spec}
    problems += [f"{full} is unknown" for full in env if full.startswith(prefix) and full not in known]
    if problems:
        raise ValueError("; ".join(problems))
    return result`],
  ["c", "The address behind the proxy", "Write `client(peer, headers, trusted)`. `peer` is the address of the direct connection, `headers` a dict with lower-case names, `trusted` the number of your own proxies. Return `(address, scheme)`. With `trusted == 0` the headers are ignored: `(peer, \"http\")`. Otherwise `x-forwarded-for` and `x-forwarded-proto` are lists separated by commas (with or without spaces), and the value that counts is the `trusted`-th **from the end**. If there are fewer values, or the value is empty, take `peer` or `\"http\"`. An address counts only if `ipaddress.ip_address` accepts it, otherwise `peer`; return it in its normal form (`str(ip)`). A scheme counts only if it is `http` or `https`, in any case, returned in lower case.", `def client(peer, headers, trusted):
    return headers.get("x-forwarded-for", peer).split(",")[0], headers.get("x-forwarded-proto", "http")`, `H = {"x-forwarded-for": "6.6.6.6, 9.9.9.9", "x-forwarded-proto": "https"}
assert client("10.0.0.1", H, 0) == ("10.0.0.1", "http")
assert client("10.0.0.1", H, 1) == ("9.9.9.9", "https"), "the last value comes from our proxy"
assert client("10.0.0.1", H, 2) == ("6.6.6.6", "http") and client("10.0.0.1", H, 3) == ("10.0.0.1", "http")
assert client("10.0.0.1", {}, 1) == ("10.0.0.1", "http")
assert client("p", {"x-forwarded-for": "1.1.1.1,2.2.2.2 ,3.3.3.3"}, 2)[0] == "2.2.2.2"
assert client("10.0.0.1", {"x-forwarded-for": "9.9.9.9, <script>"}, 1)[0] == "10.0.0.1"
assert client("10.0.0.1", {"x-forwarded-for": "9.9.9.9, "}, 1)[0] == "10.0.0.1"
assert client("10.0.0.1", {"x-forwarded-for": "2001:DB8:0:0::1"}, 1)[0] == "2001:db8::1"
assert client("p", {"x-forwarded-proto": "HTTPS"}, 1)[1] == "https" and client("p", {"x-forwarded-proto": "javascript"}, 1)[1] == "http"
assert client("p", {"x-forwarded-proto": "http, https"}, 1)[1] == "https" and client("p", {"x-forwarded-proto": "https, http"}, 2)[1] == "https"`, `import ipaddress

def pick(headers, name, trusted):
    values = [v.strip() for v in headers.get(name, "").split(",")]
    return values[-trusted] if 0 < trusted <= len(values) else ""

def client(peer, headers, trusted):
    scheme = pick(headers, "x-forwarded-proto", trusted).lower()
    try:
        address = str(ipaddress.ip_address(pick(headers, "x-forwarded-for", trusted)))
    except ValueError:
        address = peer
    return address, scheme if scheme in ("http", "https") else "http"`],
  ["c", "A small queue", "Write the class `Queue(clock)`, a table as a queue. `put(name, **args)` returns a running number from 1. `task(name, retries=3)` is a decorator that registers a function `f(**args)` and returns it unchanged. `work()` takes the job that is due and has the **earliest due time** (if equal, the smallest number), runs it, and returns its number; None if nothing is due. If the function raises an exception, the job is due again after 2, 4, 8 … seconds (counted from now); after `retries` repetitions, so `retries + 1` attempts, its state is `\"failed\"`. An unknown name fails at once. `state(number)` returns `\"waiting\"`, `\"done\"`, `\"failed\"`, or None if the number does not exist. The arguments are stored as JSON, so later changes to the objects have no effect and what is not JSON raises `TypeError` in `put`, without using up a number.", `class Queue:
    def __init__(self, clock): self.clock, self.jobs, self.tasks = clock, [], {}
    def task(self, name, retries=3):
        def deco(f): self.tasks[name] = f; return f
        return deco
    def put(self, name, **args): self.jobs.append((name, args)); return len(self.jobs)
    def work(self):
        name, args = self.jobs.pop(0); self.tasks[name](**args)
    def state(self, number): return "done"`, `now, log = [0], []
q = Queue(lambda: now[0])
@q.task("mail")
def mail(to): log.append(to)
@q.task("bad", retries=2)
def bad(): log.append(now[0]); raise OSError("no network")
assert q.work() is None and q.state(1) is None and mail(to="direct") is None and log == ["direct"]
log.clear(); who = ["mia"]
a = q.put("mail", to=who); who.append("ben"); b = q.put("bad"); c = q.put("nothing")
assert (a, b, c) == (1, 2, 3) and q.state(1) == "waiting"
try: q.put("mail", to={1, 2}); assert False
except TypeError: pass
assert q.work() == 1 and log == [["mia"]] and q.state(1) == "done"
log.clear(); assert q.work() == 2 and q.state(2) == "waiting" and q.work() == 3 and q.state(3) == "failed" and q.work() is None
d = q.put("mail", to="x"); assert d == 4
now[0] = 1; assert q.work() == 4 and q.work() is None
now[0] = 2; e = q.put("mail", to="late"); assert q.work() == 2, "due at 2 and with the smaller number"
assert q.work() == 5 and q.work() is None
now[0] = 5; assert q.work() is None
now[0] = 7; f = q.put("mail", to="y"); assert q.work() == 2 and q.state(2) == "failed", "due since 6, before number 6"
assert [x for x in log if isinstance(x, int)] == [0, 2, 7] and q.work() == 6 and q.work() is None`, `import json

class Queue:
    def __init__(self, clock):
        self.clock, self.jobs, self.tasks = clock, {}, {}

    def task(self, name, retries=3):
        def deco(f):
            self.tasks[name] = (f, retries)
            return f
        return deco

    def put(self, name, **args):
        text = json.dumps(args)
        number = len(self.jobs) + 1
        self.jobs[number] = {"name": name, "args": text, "due": self.clock(), "tries": 0, "state": "waiting"}
        return number

    def work(self):
        now = self.clock()
        due = [(j["due"], n) for n, j in self.jobs.items() if j["state"] == "waiting" and j["due"] <= now]
        if not due:
            return None
        number = min(due)[1]
        job = self.jobs[number]
        if job["name"] not in self.tasks:
            job["state"] = "failed"
            return number
        f, retries = self.tasks[job["name"]]
        job["tries"] += 1
        try:
            f(**json.loads(job["args"]))
            job["state"] = "done"
        except Exception:
            if job["tries"] > retries:
                job["state"] = "failed"
            else:
                job["due"] = now + 2 ** job["tries"]
        return number

    def state(self, number):
        return self.jobs[number]["state"] if number in self.jobs else None`],
],
/* == end flask-testing-deploy == */
};
