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
};
