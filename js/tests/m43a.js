export default {
/* == django-architecture == */
'django-architecture': [
  ["m", "What does `INSTALLED_APPS` decide?", ["Which packages take part: models, migrations, templates, commands, `ready()`","Which packages pip installs","Which users may open the admin","In which order views are called"], 0, "A package that is missing there does not exist for Django, even if Python can import it."],
  ["m", "You wrote a model, and `makemigrations` says “No changes detected”. What do you check first?", ["Whether the database is running","Whether the app stands in `INSTALLED_APPS`","Whether the model has a `__str__`","Whether DEBUG is on"], 1, "Only registered apps are searched for models."],
  ["m", "When does Django read your settings module?", ["When you import `django.conf.settings`","At every request anew","At the first access to a value","When the server receives a signal"], 2, "`settings` is a lazy object. The import alone reads nothing."],
  ["m", "Where does `settings.X` come from if your module does not define a standard setting `X`?", ["It is `None`","From the environment variables","From the file `settings_default.py` of the project","From `django.conf.global_settings`"], 3, "There stand about 150 default values, for example `DEBUG = False`."],
  ["m", "In which order does `django.setup()` work?", ["App configs, then models, then `ready()`","Models, then app configs, then `ready()`","`ready()`, then models, then URLs","URLs, then middleware, then models"], 0, "That is why a model must not be imported in `apps.py` at the top."],
  ["m", "What is `AppConfig.ready()` the right place for?", ["Creating missing rows in the database","Connecting signals and registering checks","Reading the settings file","Starting the web server"], 1, "Queries there also run for `migrate`, when the tables may not exist yet."],
  ["m", "A script fails with `AppRegistryNotReady`. What is missing?", ["A migration","An entry in `urlpatterns`","`django.setup()` before the import of the models","A `__main__` block"], 2, "`manage.py` does it for you, a script of your own does not."],
  ["m", "How do you refer to the user model in a foreign key?", ["`get_user_model()` in the class body of any module, at any time","`User`, imported from `django.contrib.auth.models`","With the number of the table","With the text `settings.AUTH_USER_MODEL`"], 3, "While models are being loaded the class may not exist yet. The text is resolved later."],
  ["m", "`MIDDLEWARE = [A, B, C]`. Who sees the response first?", ["A","B","C","All at the same time"], 2, "The response travels from the inside to the outside, so the last one in the list comes first."],
  ["m", "A middleware returns a response without calling `get_response`. What happens?", ["The layers below and the view are skipped, those above see the response","Django calls the view all the same","All middleware is skipped, also those above","It is an error at the start"], 0, "That is how a maintenance page or a block list works."],
  ["m", "How often does `__init__` of a middleware run?", ["Once per request","Once per process, when the handler builds the chain","Once per user","Never, only `__call__` is used"], 1, "So nothing about a single request may be stored on `self`."],
  ["m", "Two patterns fit the same path. Which one is taken?", ["The longer one","The one with fewer converters","The one that stands further up","Both, one after the other"], 2, "The first match wins. Put `plays/new/` above `plays/<slug:name>/`."],
  ["m", "What does `<int:pk>` do besides checking?", ["It loads the object from the database","It writes the number into the session","It makes the parameter optional","It hands an `int` to the view, not a text"], 3, "A converter has `to_python` for the way in and `to_url` for `reverse`."],
  ["m", "Does the resolver look at GET or POST?", ["Yes, each method has its own list","No, the view decides about the method","Only for `re_path`","Only with `CommonMiddleware`"], 1, "`require_POST` or a class-based view separate the methods."],
  ["m", "A view raises `PermissionDenied`. What does the browser get?", ["401","404","500","403"], 3, "`Http404` becomes 404, `SuspiciousOperation` 400, everything unknown 500."],
  ["m", "Why does `try: response = self.get_response(request)` in a middleware catch no `Http404`?", ["Because exceptions have already been turned into responses at the next layer","Because `Http404` is not an exception","Because middleware runs in another thread","Because DEBUG is off"], 0, "Look at `response.status_code`, or define `process_exception`."],
  ["m", "What is the view in Django called in classic MVC?", ["The view","The model","The controller","The router"], 2, "The template is the view there. Django says MTV."],
  ["m", "Where does the action “book two seats, take the price, send a mail” belong?", ["Into the template","Into a function of its own that view, admin and command can call","Into a middleware","Into the URL list"], 1, "In a view it could be used only by this one page."],
  ["m", "What is dangerous about `DEBUG = True` on the internet?", ["Pages load without CSS","Migrations run by themselves","Passwords are stored in plain text","Every error shows code, paths and settings to every visitor"], 3, "And all SQL queries are kept in memory, up to 9,000 per connection."],
  ["m", "For which project is Django the most natural choice?", ["Forty tables, users with rights and a back office","One endpoint that forwards a webhook","50,000 open WebSockets","A command line program without a database"], 0, "Models plus the admin give a usable back office on the first day."],
  ["o", `log = []
def layer(name):
    def factory(get_response):
        def middleware(request):
            log.append(name + "+")
            response = get_response(request)
            log.append(name + "-")
            return response
        return middleware
    return factory

handler = lambda request: log.append("view") or 200
for factory in reversed([layer("A"), layer("B")]):
    handler = factory(handler)
handler("GET /")
print(*log)`, ["A+ A- B+ B- view","A+ B+ view B- A-","B+ A+ view A- B-","A+ B+ view A- B-"], 1, "The list is built from the end, so A becomes the outermost skin."],
  ["o", `log = []
def outer(get_response):
    def middleware(request):
        response = get_response(request); log.append(f"outer sees {response}"); return response
    return middleware
def maintenance(get_response):
    return lambda request: 503
def view(request):
    log.append("view"); return 200

handler = outer(maintenance(view))
print(handler("GET /"), log)`, ["200 ['view', 'outer sees 200']","503 []","503 ['outer sees 503']","503 ['view', 'outer sees 503']"], 2, "The middle layer never calls get_response: the view is skipped, the layer above is not."],
  ["o", `import re
patterns = [("plays/<slug>/", r"plays/(?P<slug>[^/]+)/"), ("plays/new/", r"plays/new/")]
def resolve(path):
    for route, regex in patterns:
        if m := re.fullmatch(regex, path):
            return route, m.groupdict()
    return "404", {}

print(resolve("plays/new/"), resolve("plays/new"))`, ["('plays/<slug>/', {'slug': 'new'}) ('404', {})","('plays/new/', {}) ('404', {})","('plays/new/', {}) ('plays/new/', {})","('plays/<slug>/', {'slug': 'new'}) ('plays/new/', {})"], 0, "The first match wins, so “new” is taken for a name. And without the slash nothing fits."],
  ["o", `class LazySettings:
    def __init__(self, load): self._load, self._values = load, None
    def __getattr__(self, name):
        if self._values is None:
            print("reading", end=" ")
            self._values = self._load()
        return self._values[name]

settings = LazySettings(lambda: {"DEBUG": False, "LANGUAGE_CODE": "de"})
print("start", end=" ")
print(settings.DEBUG, end=" ")
print(settings.LANGUAGE_CODE)`, ["reading start False de","start reading False reading de","start False de","start reading False de"], 3, "Creating the object reads nothing. The first access loads, the second finds the values."],
  ["o", `registry, waiting = {}, []
def model(name, to=None):
    registry[name] = {"to": to}
    if to: waiting.append(name)

model("Show", to="Play")
early = registry.get("Play")
model("Play")
for name in waiting:
    registry[name]["to"] = registry[registry[name]["to"]]
print(early, registry["Show"]["to"] is registry["Play"])`, ["{'to': None} True","None True","None False","KeyError: 'Play'"], 1, "A name as text can be resolved after everything has been loaded, so the order of the classes does not matter."],
  ["o", `from django.conf import settings
settings.configure(TIME_ZONE="Europe/Berlin")
print(settings.TIME_ZONE, settings.DEBUG, settings.is_overridden("DEBUG"))`, ["Europe/Berlin True False","UTC False False","Europe/Berlin False False","Europe/Berlin False True"], 2, "Your own value first, otherwise the default. `is_overridden` tells whether you set it.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure(DEBUG=True)
try:
    settings.configure(DEBUG=False)
except RuntimeError as e:
    print(type(e).__name__, settings.DEBUG)`, ["RuntimeError True","RuntimeError False","ImproperlyConfigured True","RuntimeError None"], 0, "The settings can be configured only once per process.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure(INSTALLED_APPS=["django.contrib.contenttypes"])
from django.apps import apps
before = apps.ready
import django
django.setup()
print(before, apps.ready, [c.label for c in apps.get_app_configs()])`, ["True True ['contenttypes']","False True ['django.contrib.contenttypes']","False False []","False True ['contenttypes']"], 3, "The registry is filled only by setup(). The label is the last part of the name.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
from django.http import HttpResponse
from django.urls import path, resolve, reverse
urlpatterns = [path("shows/<int:pk>/", lambda request, pk: HttpResponse("ok"), name="show")]
settings.configure(ROOT_URLCONF=__name__)
print(resolve("/shows/007/").kwargs, reverse("show", args=[7]))`, ["{'pk': '007'} /shows/7/","{'pk': 7} /shows/7/","{'pk': 7} /shows/007/","{'pk': '007'} /shows/007/"], 1, "The converter makes an int of the text, and `reverse` writes the number without zeros.", {"lib":"Django 6.1"}],
  ["o", `import django, logging
from django.conf import settings
from django.http import Http404
from django.test import Client
from django.urls import path
def view(request): raise Http404
seen = []
def spy(get_response):
    def middleware(request):
        try: response = get_response(request)
        except Http404: seen.append("exception"); raise
        seen.append(response.status_code); return response
    return middleware
urlpatterns = [path("", view)]
settings.configure(ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], MIDDLEWARE=[f"{__name__}.spy"])
django.setup(); logging.disable()
print(Client().get("/").status_code, seen)`, ["404 ['exception']","500 ['exception']","404 [404]","404 []"], 2, "The exception is translated at the layer below, so the middleware gets an ordinary response.", {"lib":"Django 6.1"}],
  ["o", `import django, logging
from django.conf import settings
from django.http import HttpResponse
from django.test import Client
from django.urls import path
def view(request):
    if request.method == "POST":
        return HttpResponse("saved")
urlpatterns = [path("", view)]
settings.configure(ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], MIDDLEWARE=[])
django.setup(); logging.disable()
client = Client(raise_request_exception=False)
print(client.post("/").status_code, client.get("/").status_code)`, ["200 500","200 200","200 405","200 404"], 0, "For GET the view returns None, and Django raises a ValueError for it.", {"lib":"Django 6.1"}],
  ["o", `import django, logging
from django.conf import settings
from django.http import HttpResponse
from django.test import Client
from django.urls import path
urlpatterns = [path("plays/", lambda r: HttpResponse("ok"))]
settings.configure(ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], MIDDLEWARE=["django.middleware.common.CommonMiddleware"])
django.setup(); logging.disable()
answer = Client().get("/plays")
print(answer.status_code, answer["Location"])`, ["404 /plays","200 /plays/","302 /plays","301 /plays/"], 3, "CommonMiddleware with APPEND_SLASH redirects if the address with the slash exists.", {"lib":"Django 6.1"}],
  ["t", "Describe the way of a request through Django, from the server to the view and back.", "The server calls the WSGI or ASGI application. The handler makes an HttpRequest and sends it through the chain of middleware, from top to bottom of the list. After the last one the URL resolver takes the first pattern that fits and gives its converted values to the view. The view asks models, renders a template and returns an HttpResponse. It travels back through the middleware from bottom to top. Exceptions are turned into responses at every layer."],
  ["t", "What happens in `django.setup()`, and which rules follow from the order?", "It configures logging and fills the app registry: first it imports all packages of INSTALLED_APPS and creates their AppConfig, then it imports the models modules, and at last it calls ready() of each config. So `__init__.py` and `apps.py` must not import models at the top, foreign keys may name other models as text, and signals are connected in ready(). Queries do not belong there, because the tables may not exist yet when migrate runs."],
  ["t", "Explain `AppRegistryNotReady`: typical causes and how you find the culprit.", "A model was imported before the registry was filled. Causes: a script without django.setup(), an `__init__.py` or `apps.py` that imports from models, or a settings file that imports code of an app. I read the traceback from the bottom and look for the first file of my own. Remedies are calling setup() first, moving the import into ready() or a function, and using settings.AUTH_USER_MODEL as text in foreign keys."],
  ["t", "Why does the order of `MIDDLEWARE` matter? Give two examples.", "Each middleware wraps the ones below, so it can use only what those above have prepared, and it changes only what comes out from below. AuthenticationMiddleware reads the session and must stand below SessionMiddleware. A middleware that needs request.user must stand below both. SecurityMiddleware stands at the top, so that its redirect to HTTPS happens before any other work. A maintenance page near the top saves the session query too."],
  ["t", "What is the difference between a project and an app? How do you decide where to cut?", "The project is one website: settings, root URLs and the entry points for servers. An app is a package for one topic with models, views, templates and migrations, and it is switched on in INSTALLED_APPS. I cut by topic: if I can say in one sentence what an app takes care of, the cut is right. If two apps constantly import each other’s models, they should be one; too many tiny apps lead to circular imports and tangled migrations."],
  ["t", "Where do you put business logic in a Django project, and why not into the view?", "Rules that always hold for one object belong to the model, for example constraints and small methods. Actions that touch several objects, such as booking seats, go into plain functions with a clear name, often in services.py. View, admin action, command and API then call the same function. In a view the logic is tied to HTTP and to one page, can be tested only by requests, and is soon copied. Overriding save() hides it in places where nobody expects it."],
  ["t", "How do you organise settings for development, tests and production?", "Either a common base module and one small module per environment, chosen by DJANGO_SETTINGS_MODULE, or one module that reads the differences from environment variables. Secrets never stand in the repository, and a missing one must stop the start, so I read it with os.environ[\"…\"]. DEBUG is off by default and switched on only locally. The pipeline runs `check --deploy` with the production settings, so that they are tested before the release."],
  ["t", "Why is `settings` lazy, and what does this mean for tests?", "Many modules import settings, some of them before the configuration is known. The object therefore loads the module only at the first access. After that the values are fixed, and parts such as the URL resolver or the template engines keep things they derived from them. In tests I use override_settings instead of assigning: it restores the old value and sends the signal setting_changed, on which these parts drop their copies."],
  ["t", "A colleague says “Django is slow and heavy, let us take FastAPI”. How do you answer?", "I ask what the project has too much of. Django brings ORM, migrations, admin, forms, users and protection against common attacks, which save weeks if there are many tables and a back office. FastAPI is lighter for a small typed API and natural for many simultaneous waiting connections, but accounts, admin and migrations have to be chosen and connected. Most requests spend their time in the database, not in the framework, so speed alone rarely decides."],
  ["t", "What is the difference between WSGI and ASGI for a Django project?", "WSGI is one synchronous call per request: the server gives environ, and a worker is busy until the answer is there. ASGI is asynchronous and passes messages, so one worker can hold many open connections, and WebSockets become possible with additional packages. Django has an entry point for each. Under ASGI synchronous views and middleware are run in a thread, so mixing them costs switches; the gain comes only when the views really wait asynchronously."],
  ["c", "The middleware chain", "Write `build(middleware, view)`. `middleware` is a list of factories in the order of the setting: the first is the outermost. A factory takes `get_response` and returns a callable that takes a request. A factory may return `None`: then it is skipped, as with Django’s `MiddlewareNotUsed`. Exceptions of the view or of any layer must arrive at the next layer further out as the tuple `(500, \"TypeName\")`, never as an exception, and also `build(...)` itself returns this tuple instead of raising.", `def build(middleware, view):
    handler = view
    for factory in middleware:
        handler = factory(handler)
    return handler`, `log = []
def layer(name, fail=False):
    def factory(get_response):
        def run(request):
            log.append(name + "+")
            if fail: raise KeyError(name)
            response = get_response(request)
            log.append(f"{name}-{response[0]}")
            return response
        return run
    return factory
h = build([layer("A"), layer("B")], lambda request: (200, request))
assert h("x") == (200, "x") and log == ["A+", "B+", "B-200", "A-200"], log
log.clear()
h = build([layer("A"), lambda g: None, layer("B")], lambda request: 1 / 0)
assert h("x") == (500, "ZeroDivisionError") and log == ["A+", "B+", "B-500", "A-500"], log
log.clear()
h = build([layer("A"), layer("B", fail=True)], lambda request: (200, "never"))
assert h("x") == (500, "KeyError") and log == ["A+", "B+", "A-500"], log
assert build([], lambda request: 1 / 0)("x") == (500, "ZeroDivisionError")
assert build([layer("C", fail=True)], lambda request: (200, ""))("x") == (500, "KeyError"), "the outermost layer too"`, `def translate(get_response):
    def inner(request):
        try:
            return get_response(request)
        except Exception as e:
            return 500, type(e).__name__
    return inner

def build(middleware, view):
    handler = translate(view)
    for factory in reversed(middleware):
        layer = factory(handler)
        if layer is not None:
            handler = translate(layer)
    return handler`],
  ["c", "A small URL resolver", "Write the class `Router`. `add(route, name)` registers a route such as `\"plays/<int:pk>/\"`; the converters are `int` (digits, gives an `int`), `slug` (letters, digits, `-`, `_`) and `str` (anything except `/`), and `<name>` alone means `str`. `resolve(path)` returns `(name, kwargs)` of the first route that fits the whole path, otherwise `None`; the path begins with `/`. `reverse(name, **kwargs)` returns the path with `/` in front, or raises `LookupError` if the name is unknown or the arguments do not fit exactly.", `import re

class Router:
    def __init__(self): self.routes = []
    def add(self, route, name): self.routes.append((route, name))
    def resolve(self, path):
        for route, name in self.routes:
            if "/" + route == path: return name, {}
    def reverse(self, name, **kwargs): return "/" + dict((n, r) for r, n in self.routes)[name]`, `r = Router()
r.add("", "home"); r.add("plays/new/", "new"); r.add("plays/<int:pk>/", "play")
r.add("plays/<slug:slug>/", "by-slug"); r.add("shows/<int:year>/<month>/", "month"); r.add("a.b/", "dot")
assert r.resolve("/") == ("home", {})
assert r.resolve("/plays/7/") == ("play", {"pk": 7}) and r.resolve("/plays/new/") == ("new", {})
assert r.resolve("/plays/faust-2/") == ("by-slug", {"slug": "faust-2"})
assert r.resolve("/shows/2026/dec/") == ("month", {"year": 2026, "month": "dec"})
assert r.resolve("/plays/7") is None and r.resolve("/plays/a b/") is None and r.resolve("/plays/7/x/") is None
assert r.resolve("/axb/") is None, "the dot is only a dot"
assert r.reverse("play", pk=7) == "/plays/7/" and r.reverse("month", year=2026, month="dec") == "/shows/2026/dec/"
for name, kw in [("nobody", {}), ("play", {}), ("play", {"pk": 7, "x": 1}), ("play", {"pk": "seven"})]:
    try: r.reverse(name, **kw)
    except LookupError: pass
    else: raise AssertionError((name, kw))`, `import re

KINDS = {"int": ("[0-9]+", int), "slug": ("[-a-zA-Z0-9_]+", str), "str": ("[^/]+", str)}
HOLE = re.compile(r"<(?:(\\w+):)?(\\w+)>")

class Router:
    def __init__(self):
        self.routes = []

    def add(self, route, name):
        regex, kinds, end = "", {}, 0
        for m in HOLE.finditer(route):
            kind = m[1] or "str"
            regex += re.escape(route[end:m.start()]) + f"(?P<{m[2]}>{KINDS[kind][0]})"
            kinds[m[2]], end = kind, m.end()
        self.routes.append((re.compile(regex + re.escape(route[end:])), kinds, route, name))

    def resolve(self, path):
        for regex, kinds, _, name in self.routes:
            if m := regex.fullmatch(path[1:]):
                return name, {k: KINDS[kinds[k]][1](v) for k, v in m.groupdict().items()}
        return None

    def reverse(self, name, **kwargs):
        for _, kinds, route, known in self.routes:
            if known == name and kinds.keys() == kwargs.keys() and all(
                    re.fullmatch(KINDS[kinds[k]][0], str(v)) for k, v in kwargs.items()):
                return "/" + HOLE.sub(lambda m: str(kwargs[m[2]]), route)
        raise LookupError(name)`],
  ["c", "The app registry", "Write the class `Apps`. `setup(configs)` gets a list of `(label, load_models, ready)`; the two functions take the registry. It works in three phases, each for all apps in order: register the label, call `load_models(apps)`, call `ready(apps)`. A label that appears twice raises `ValueError`. `register(label, name, cls)` stores a model, and `get_model(\"label.Name\")` returns it, but only when phase two is finished for **all** apps; before that it raises `NotReady`. An unknown model raises `LookupError`. A second call of `setup` does nothing.", `class NotReady(Exception): pass

class Apps:
    def __init__(self): self.models = {}
    def setup(self, configs):
        for label, load, ready in configs:
            load(self); ready(self)
    def register(self, label, name, cls): self.models[f"{label}.{name}"] = cls
    def get_model(self, name): return self.models[name]`, `log = []
def early(apps):
    try: apps.get_model("a.Play")
    except NotReady: log.append("too early")
class Play: pass
class Show: pass
def load_a(apps): log.append("models a"); apps.register("a", "Play", Play)
def load_b(apps): log.append("models b"); early(apps); apps.register("b", "Show", Show)
def ready_a(apps): log.append("ready a"); assert apps.get_model("b.Show") is Show, "all models are there"
def ready_b(apps): log.append("ready b")
apps = Apps(); early(apps)
configs = [("a", load_a, ready_a), ("b", load_b, ready_b)]
apps.setup(configs)
assert log == ["too early", "models a", "models b", "too early", "ready a", "ready b"], log
apps.setup(configs)
assert len(log) == 6, "the second setup does nothing"
assert apps.get_model("a.Play") is Play
try: apps.get_model("a.Nobody")
except LookupError: pass
else: raise AssertionError("unknown model")
loaded = []
try: Apps().setup([("x", loaded.append, print), ("x", loaded.append, print)])
except ValueError: pass
else: raise AssertionError("same label twice")
assert loaded == [], "labels are checked before any model is loaded"`, `class NotReady(Exception): pass

class Apps:
    def __init__(self):
        self.labels, self.models = [], {}
        self.models_ready = self.done = False

    def setup(self, configs):
        if self.done:
            return
        for label, _, _ in configs:
            if label in self.labels:
                raise ValueError(f"label {label} is not unique")
            self.labels.append(label)
        for _, load, _ in configs:
            load(self)
        self.models_ready = True
        for _, _, ready in configs:
            ready(self)
        self.done = True

    def register(self, label, name, cls):
        self.models[f"{label}.{name}"] = cls

    def get_model(self, name):
        if not self.models_ready:
            raise NotReady("Models aren't loaded yet.")
        if name not in self.models:
            raise LookupError(name)
        return self.models[name]`],
],
/* == end django-architecture == */
};
