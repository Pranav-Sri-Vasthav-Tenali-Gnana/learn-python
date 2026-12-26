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
/* == django-models == */
'django-models': [
  ["m", "What is the table of the model `Show` in the app `box_office` called by default?", ["show","box_office_show","shows","BoxOffice.Show"], 1, "App label plus class name in small letters. `db_table` in `Meta` changes it."],
  ["m", "Which type does the automatic `id` have in a new project with Django 6?", ["A 32-bit `AutoField`","A UUID","A 64-bit `BigAutoField`","A text"], 2, "Since 6.0 it is the default value of `DEFAULT_AUTO_FIELD`."],
  ["m", "`play.minutes = \"abc\"`. When does Django complain?", ["Not at the assignment, only when it is validated or written","At once, with a TypeError","Never, the text is converted to 0","When the module is imported"], 0, "Attributes of an instance are ordinary Python values."],
  ["m", "What does `blank=True` say?", ["The column may hold NULL","The field is not shown in the admin","The default is the empty text","The validation accepts an empty value"], 3, "`null` is about the database, `blank` about `full_clean()` and forms."],
  ["m", "A text field may be left empty. What do you usually write?", ["`null=True`","`blank=True`","`null=True, blank=True`","`default=None`"], 1, "Otherwise there are two kinds of empty, `\"\"` and NULL."],
  ["m", "Which of these calls checks `choices`?", ["`play.save()`","`Play.objects.create(…)`","`play.full_clean()`","`Play.objects.bulk_create(…)`"], 2, "Forms and the admin call `full_clean()`. Saving alone does not."],
  ["m", "Which field do you take for a ticket price?", ["`DecimalField(max_digits=6, decimal_places=2)`","`FloatField()`","`CharField(max_length=10)`","`JSONField()`"], 0, "Binary floats cannot hold most cent values exactly."],
  ["m", "Why does Django reject `JSONField(default={})` in its check?", ["`{}` is not valid JSON","JSON fields cannot have a default","The default must be a text","All instances would share the same dict"], 3, "Write `default=dict`: the function makes a new one each time."],
  ["m", "What does `show.play_id` cost?", ["No query, the number stands in the row of the show","One query","A JOIN","Two queries"], 0, "Only `show.play` has to fetch the other row."],
  ["m", "What does `on_delete=models.PROTECT` do?", ["It deletes the dependent rows first","It refuses to delete as long as rows refer to it","It forbids changes to the row","It asks the user in the admin only"], 1, "Django raises `ProtectedError`."],
  ["m", "Who carries out `on_delete=models.CASCADE`?", ["The database, by `ON DELETE CASCADE`","A trigger that `migrate` creates","Django: it finds the dependent rows and deletes them itself","The admin"], 2, "In the database stands an ordinary foreign key. Only the `DB_…` variants of 6.1 write the rule there."],
  ["m", "What do you lose with `DB_CASCADE` compared to `CASCADE`?", ["The index on the foreign key","The atomic deletion","The possibility to delete by SQL","The signals `pre_delete` and `post_delete` of the dependent rows"], 3, "The database deletes them, and Python never hears of it."],
  ["m", "Why can a check in Python not prevent overselling for certain?", ["Between the question and the write another process can be quicker","Python calculates too slowly","Because of the GIL","`if` does not work with models"], 0, "The constraint is checked at the moment of writing, for all writers."],
  ["m", "When does a `UniqueConstraint` with `condition=Q(state=\"open\")` apply?", ["For all rows, but only at night","Only among rows that fulfil the condition","Only in forms","Only for rows that do not fulfil the condition"], 1, "For example one open booking per person, while cancelled ones do not count."],
  ["m", "What is the difference between `default` and `db_default`?", ["None, only the spelling","`db_default` is only for numbers","`default` is filled in by Python, `db_default` stands in the table itself","`default` stands in the table, `db_default` in Python"], 2, "Other programs, and older versions of your code, profit from `db_default`."],
  ["m", "Which columns may the expression of a `GeneratedField` use?", ["All columns of all tables","Only the primary key","Those of related models too","Only columns of the same row"], 3, "The database calculates it from the row itself."],
  ["m", "Why should the first manager of a model not hide any rows?", ["It is the default manager, and Django and the admin use it for their own work","The first one is slower","Only the first one can create objects","Migrations need it to be empty"], 0, "Give the filtered one a second name."],
  ["m", "Which inheritance creates no additional table and no additional column?", ["Multi-table","Proxy","Abstract","All of them create one"], 1, "A proxy changes only the Python side. An abstract base copies its columns into the children."],
  ["m", "What does reading `Actor.objects.get()` cost if `Actor` inherits from the ordinary model `Person`?", ["Two separate databases","Nothing more than usual","A JOIN over two tables","A full copy of the table"], 2, "Multi-table inheritance connects parent and child by a hidden OneToOneField."],
  ["m", "What does `show.save()` write after you changed only `starts`?", ["Only `starts`","Only the changed columns, Django notices them","Nothing until `commit()`","All columns of the object"], 3, "So it can write back old values. `update_fields=[\"starts\"]` names the ones you mean."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE show (seats INTEGER, sold INTEGER, free INTEGER GENERATED ALWAYS AS (seats - sold) STORED)")
db.execute("INSERT INTO show (seats, sold) VALUES (100, 0)")
db.execute("UPDATE show SET sold = sold + 30")
print(db.execute("SELECT sold, free FROM show").fetchone())`, ["(30, 100)","(0, 100)","(30, 70)","(30, None)"], 2, "This is what a GeneratedField becomes: the table keeps the value right at each change."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE show (seats INTEGER, sold INTEGER, CHECK (sold <= seats))")
db.execute("INSERT INTO show VALUES (100, 99)")
try:
    db.execute("UPDATE show SET sold = sold + 2")
except sqlite3.IntegrityError as e:
    print(type(e).__name__, end=" ")
print(db.execute("SELECT sold FROM show").fetchone()[0])`, ["IntegrityError 99","IntegrityError 101","101","IntegrityError 100"], 0, "The statement fails as a whole, and the row stays as it was."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE play (code TEXT UNIQUE)")
stored = 0
for code in (None, None, "", ""):
    try:
        db.execute("INSERT INTO play VALUES (?)", (code,)); stored += 1
    except sqlite3.IntegrityError:
        pass
print(stored)`, ["4","2","1","3"], 3, "NULL is never equal to NULL, so two of them pass. The empty text is a value like any other and passes only once."],
  ["o", `class Play:
    def __init__(self, tags=[]): self.tags = tags
class Better:
    def __init__(self, tags=None): self.tags = list() if tags is None else tags

a, b = Play(), Play()
a.tags.append("new")
c, d = Better(), Better()
c.tags.append("new")
print(b.tags, d.tags)`, ["[] []","['new'] []","['new'] ['new']","[] ['new']"], 1, "One shared list for all: that is why Django wants `default=list`, a function."],
  ["o", `class Row:
    db = {"title": "Hamlet", "sold": 50}
    def __init__(self): self.__dict__.update(self.db)
    def save(self, update_fields=None):
        for name in update_fields or list(self.__dict__):
            Row.db[name] = getattr(self, name)

form, till = Row(), Row()
till.sold = 52; till.save()
form.title = "Faust"; form.save()
first = dict(Row.db)
form, till = Row(), Row()
till.sold = 60; till.save()
form.title = "Medea"; form.save(update_fields=["title"])
print(first, Row.db)`, ["{'title': 'Faust', 'sold': 52} {'title': 'Medea', 'sold': 60}","{'title': 'Faust', 'sold': 50} {'title': 'Medea', 'sold': 60}","{'title': 'Faust', 'sold': 50} {'title': 'Medea', 'sold': 50}","{'title': 'Hamlet', 'sold': 52} {'title': 'Medea', 'sold': 60}"], 1, "A full save writes the old number back. With update_fields only the title is written."],
  ["o", `class QuerySet:
    def __init__(self, rows): self.rows = rows
    def filter(self, test): return type(self)([r for r in self.rows if test(r)])
class ShowQuerySet(QuerySet):
    def available(self): return self.filter(lambda r: r["sold"] < r["seats"])
    def big(self): return self.filter(lambda r: r["seats"] >= 100)

shows = ShowQuerySet([{"seats": 100, "sold": 100}, {"seats": 40, "sold": 3}, {"seats": 200, "sold": 7}])
print(len(shows.available().rows), len(shows.available().big().rows), type(shows.big()).__name__)`, ["2 2 QuerySet","3 1 ShowQuerySet","2 1 ShowQuerySet","1 1 list"], 2, "filter() returns the own class again, and so the named filters can be chained."],
  ["o", `from enum import StrEnum
class State(StrEnum):
    OPEN = "open"
    PAID = "paid"
print(State.OPEN == "open", State("paid") is State.PAID, f"{State.OPEN}", "x" in [s.value for s in State])`, ["True True open False","False True State.OPEN False","True False open False","True True State.OPEN False"], 0, "TextChoices works like this too: a member is a text, and comparing it with the value from the table is fine."],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
class Play(models.Model):
    title = models.CharField(max_length=80)
class Show(models.Model):
    play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="shows")
print(Show._meta.db_table, [f.column for f in Show._meta.concrete_fields], hasattr(Play, "shows"), hasattr(Play, "show_set"))`, ["show ['id', 'play'] True True","box_show ['play_id'] True False","box_show ['id', 'play'] False True","box_show ['id', 'play_id'] True False"], 3, "The column has the suffix `_id`, and `related_name` replaces the name `show_set`.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.core.exceptions import ValidationError
class Play(models.Model):
    title = models.CharField(max_length=5)
    minutes = models.PositiveIntegerField(null=True)
try:
    Play(title="Hamlet").full_clean()
except ValidationError as e:
    print(sorted(e.message_dict))`, ["['title']","['minutes', 'title']","['minutes']","['id', 'minutes', 'title']"], 1, "The title is too long. And `null=True` alone does not allow an empty value in the validation: for that it needs `blank=True`.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
class Play(models.Model): title = models.CharField(max_length=80)
class Show(models.Model): play = models.ForeignKey(Play, on_delete=models.SET_NULL, null=True)
class Poster(models.Model): play = models.ForeignKey(Play, on_delete=models.CASCADE)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
p = Play.objects.create(title="Hamlet")
Show.objects.create(play=p); Poster.objects.create(play=p); Poster.objects.create(play=p)
print(p.delete()[0], Show.objects.count(), Show.objects.get().play, Poster.objects.count())`, ["3 1 None 0","4 0 None 0","1 1 None 2","3 1 Hamlet 0"], 0, "One play and two posters are deleted. The show stays, with an empty reference.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models.signals import post_delete
class Show(models.Model): name = models.CharField(max_length=9)
class Seat(models.Model): show = models.ForeignKey(Show, on_delete=models.DB_CASCADE)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
heard = []
post_delete.connect(lambda sender, **kw: heard.append(sender.__name__), weak=False)
s = Show.objects.create(name="Hamlet")
Seat.objects.create(show=s); Seat.objects.create(show=s)
print(s.delete()[0], Seat.objects.count(), heard)`, ["3 0 ['Seat', 'Seat', 'Show']","1 2 ['Show']","1 0 ['Show']","3 0 ['Show']"], 2, "The database removes the seats. Django counts and reports only what it deleted itself.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
class Person(models.Model): name = models.CharField(max_length=9)
class Actor(Person): role = models.CharField(max_length=9)
class Guest(Person):
    class Meta: proxy = True
class Stamp(models.Model):
    class Meta: abstract = True
class Prop(Stamp): pass
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
Actor.objects.create(name="Ada", role="Ophelia")
print(Person.objects.count(), Guest.objects.count(), Guest._meta.db_table, len(connection.introspection.table_names()))`, ["0 0 box_guest 4","1 1 box_person 3","1 0 box_person 4","1 1 box_guest 5"], 1, "The actor is also a person, the proxy reads the same table, and the abstract class has none: person, actor, prop.", {"lib":"Django 6.1"}],
  ["t", "Explain the difference between `null` and `blank`, and what you use for texts, numbers and dates.", "null concerns the database: the column may hold NULL. blank concerns validation: forms and full_clean accept an empty value. For numbers and dates that may be missing I set both. For texts I set only blank=True, so that empty is always the empty string and queries need not ask for two kinds of empty. An exception is an optional text that is unique, because several rows may hold NULL but only one the empty string."],
  ["t", "Why does `save()` not validate, and how do you still make sure that no nonsense gets in?", "save() is also used for imports, fixtures and partially valid objects, so for reasons of history and speed Django leaves validation to full_clean(), which forms and the admin call. In services I call full_clean() myself where input comes from outside. What must never happen I write as a constraint: CheckConstraint or UniqueConstraint. It holds for update(), bulk_create, SQL by hand and parallel processes too, and full_clean() also explains it in a friendly way."],
  ["t", "Compare CASCADE, PROTECT, RESTRICT and SET_NULL and give an example for each.", "CASCADE deletes dependent rows too, right for parts without a life of their own, such as lines of an order. PROTECT raises ProtectedError as long as rows refer to it, right for invoices or contracts. RESTRICT refuses as well, but allows it if the referring rows are deleted in the same operation by another cascade. SET_NULL keeps the row and empties the reference, for example the author of a comment, and needs null=True."],
  ["t", "What changed with the database-level delete options in Django 6.1, and when do you use them?", "DB_CASCADE, DB_SET_NULL and DB_SET_DEFAULT put the rule into the foreign key itself, so Django sends one DELETE and neither searches nor loads dependent rows. That pays with very many dependents such as log entries, and deletions by plain SQL follow the same rule. The price: no pre_delete or post_delete signals for those rows, the returned count does not contain them, and Python and database variants must not be mixed in one chain; the check fields.E323 reports it."],
  ["t", "When do you choose a constraint in the database, when a check in Python?", "A check in Python gives friendly messages and can look at other tables or services, but between checking and writing another process can intervene, and update() or SQL go around it. A constraint is checked at the moment of writing for every writer. So everything that must never happen, such as overselling or double bookings, becomes a constraint, and the form explains it before. Since Django 4.1 full_clean() validates the constraints too, so one definition serves both."],
  ["t", "What are `db_default` and `GeneratedField` good for? Name an advantage at deployment.", "default is filled in by Python, db_default stands in the table definition, so other programs get it too. During a deployment without a break the old code does not know a new NOT NULL column; with db_default its INSERTs still work. A GeneratedField is computed by the database from columns of the same row, for example free seats. It cannot be written, never gets out of step, and can be filtered and indexed."],
  ["t", "What is the difference between a manager and a queryset, and how do you add named filters?", "A manager hangs on the class and is the entrance to queries, `Show.objects`. A queryset describes one query and can be chained. I write named filters as methods of a QuerySet subclass that return self.filter(…), and create the manager with as_manager(), so that the names work on the class, after each other, and on related sets. The first manager is the default manager and must not hide rows, because Django and the admin use it."],
  ["t", "Describe the three kinds of model inheritance and when you would use each.", "Abstract: the base has no table, its fields are copied into each child; good for shared columns such as created and changed. Proxy: the same table with other Python behaviour, ordering or a second admin entry. Multi-table: parent and child each have a table joined by a hidden OneToOneField; every read is a JOIN and each save two statements, and querying the parent does not tell the kind. I avoid the last one and prefer a foreign key or a kind column."],
  ["t", "A team puts all its business rules into overridden `save()` methods. What do you say?", "save() is not called by QuerySet.update(), bulk_create(), bulk_update(), and in cascades delete() is not called either, so rules there are not guarantees. Calls to the outside such as mail are then also triggered by tests, imports and the admin. I keep save() for small conveniences, put guarantees into constraints and generated fields, and actions into functions with a clear name that view, command and admin use."],
  ["t", "Two people edit the same show, and a number of sold tickets disappears. What happened, and what are the remedies?", "Both loaded the object. The till changed sold and saved. The form then changed only the title, but save() writes all columns, so the old value of sold came back: a lost update. Remedies: save(update_fields=[\"title\"]), changing counters by update(sold=F(\"sold\") + 2) so that the database calculates, a version column that must still match, or a row lock with select_for_update when a decision depends on the value. A constraint alone would not notice it."],
  ["c", "Fields that know their column", "Write the descriptor-like class `Field(sql, null=False, unique=False, db_default=None, check=None)` and the function `create_table(cls)`. `create_table` returns the SQL text `CREATE TABLE <class name in small letters> (id INTEGER PRIMARY KEY, …)` with one column per `Field` attribute, in the order of the class body, those of base classes first (outermost base first). A column is written as `name SQL [NOT NULL] [UNIQUE] [DEFAULT value] [CHECK (check)]`, the parts in this order; `NOT NULL` appears unless `null` is true. A text as `db_default` stands in single quotes, with `'` doubled. A child may switch a field of its base off with `name = None`.", `class Field:
    def __init__(self, sql, null=False, unique=False, db_default=None, check=None):
        self.sql = sql

def create_table(cls):
    columns = [f"{n} {f.sql}" for n, f in vars(cls).items() if isinstance(f, Field)]
    return f"CREATE TABLE {cls.__name__} ({', '.join(columns)})"`, `import sqlite3
class Stamped:
    note = Field("TEXT", db_default="it's new")
    created = Field("TEXT", null=True)
class Show(Stamped):
    title = Field("TEXT", unique=True)
    seats = Field("INTEGER", db_default=100, check="seats > 0")
    helper = 7
class Quiet(Show):
    note = None
    colour = Field("TEXT", null=True)
sql = create_table(Show)
assert sql == "CREATE TABLE show (id INTEGER PRIMARY KEY, note TEXT NOT NULL DEFAULT 'it''s new', created TEXT, title TEXT NOT NULL UNIQUE, seats INTEGER NOT NULL DEFAULT 100 CHECK (seats > 0))", sql
db = sqlite3.connect(":memory:"); db.execute(sql)
db.execute("INSERT INTO show (title) VALUES ('Hamlet')")
assert db.execute("SELECT * FROM show").fetchone() == (1, "it's new", None, "Hamlet", 100)
try: db.execute("INSERT INTO show (title, seats) VALUES ('Faust', 0)")
except sqlite3.IntegrityError: pass
else: raise AssertionError("the check is missing")
q = create_table(Quiet)
assert "note" not in q and q.endswith("colour TEXT)"), q
class Zero:
    n = Field("INTEGER", db_default=0)
assert create_table(Zero) == "CREATE TABLE zero (id INTEGER PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)", "0 is a default too"`, `class Field:
    def __init__(self, sql, null=False, unique=False, db_default=None, check=None):
        self.sql, self.null, self.unique, self.db_default, self.check = sql, null, unique, db_default, check

    def column(self, name):
        parts = [name, self.sql]
        if not self.null:
            parts.append("NOT NULL")
        if self.unique:
            parts.append("UNIQUE")
        if self.db_default is not None:
            value = self.db_default
            if isinstance(value, str):
                value = "'" + value.replace("'", "''") + "'"
            parts.append(f"DEFAULT {value}")
        if self.check:
            parts.append(f"CHECK ({self.check})")
        return " ".join(parts)

def create_table(cls):
    fields = {}
    for base in reversed(cls.__mro__):
        for name, value in vars(base).items():
            if isinstance(value, Field):
                fields[name] = value
            elif name in fields:
                del fields[name]
    columns = ["id INTEGER PRIMARY KEY", *(f.column(n) for n, f in fields.items())]
    return f"CREATE TABLE {cls.__name__.lower()} ({', '.join(columns)})"`],
  ["c", "Delete with rules", "`db` is a dict `{table: {id: row}}`, `rules` a list of `(child table, column, parent table, rule)` with the rules `\"CASCADE\"`, `\"PROTECT\"` and `\"SET_NULL\"`. Write `delete(db, rules, table, id)`. It works like Django: first it collects everything that has to go, then it changes something. If a protected row refers to anything that is to be deleted, it raises `Protected` and **nothing** is changed, unless this row itself is deleted by a cascade in the same call (like RESTRICT). References with `SET_NULL` become `None`. It returns a dict `{table: number of deleted rows}`. Rows may refer to each other in a circle.", `class Protected(Exception): pass

def delete(db, rules, table, id):
    del db[table][id]
    for child, column, parent, rule in rules:
        if parent == table and rule == "CASCADE":
            for key in [k for k, row in db[child].items() if row[column] == id]:
                delete(db, rules, child, key)
    return {table: 1}`, `import copy
rules = [("show", "play", "play", "CASCADE"), ("booking", "show", "show", "CASCADE"), ("invoice", "booking", "booking", "PROTECT"),
         ("invoice", "play", "play", "CASCADE"), ("poster", "play", "play", "SET_NULL"), ("person", "boss", "person", "CASCADE")]
base = {"play": {1: {}, 2: {}}, "show": {1: {"play": 1}, 2: {"play": 1}, 3: {"play": 2}}, "booking": {1: {"show": 1}, 2: {"show": 1}, 3: {"show": 3}},
        "invoice": {1: {"booking": 3, "play": None}}, "poster": {1: {"play": 1}, 2: {"play": 2}}, "person": {1: {"boss": 2}, 2: {"boss": 1}, 3: {"boss": 3}}}
db = copy.deepcopy(base)
assert delete(db, rules, "play", 1) == {"play": 1, "show": 2, "booking": 2}
assert list(db["show"]) == [3] and list(db["booking"]) == [3] and db["poster"] == {1: {"play": None}, 2: {"play": 2}}
before = copy.deepcopy(db)
try: delete(db, rules, "play", 2)
except Protected: pass
else: raise AssertionError("the invoice protects booking 3")
assert db == before, "nothing may be changed after Protected"
db["invoice"][1]["play"] = 2
assert delete(db, rules, "play", 2) == {"play": 1, "show": 1, "booking": 1, "invoice": 1}, "the invoice goes itself"
assert delete(db, rules, "person", 1) == {"person": 2} and list(db["person"]) == [3], "a circle"
assert delete(db, rules, "person", 3) == {"person": 1}`, `from collections import Counter

class Protected(Exception): pass

def delete(db, rules, table, id):
    going, todo = {(table, id)}, [(table, id)]
    protected, empty = [], []
    while todo:
        parent_table, parent_id = todo.pop()
        for child, column, parent, rule in rules:
            if parent != parent_table:
                continue
            for key, row in db[child].items():
                if row[column] != parent_id:
                    continue
                if rule == "CASCADE":
                    if (child, key) not in going:
                        going.add((child, key))
                        todo.append((child, key))
                elif rule == "PROTECT":
                    protected.append((child, key))
                else:
                    empty.append((child, key, column))
    if any(p not in going for p in protected):
        raise Protected
    for child, key, column in empty:
        db[child][key][column] = None
    for t, key in going:
        del db[t][key]
    return dict(Counter(t for t, _ in going))`],
  ["c", "Validation with friendly messages", "Write `full_clean(row, fields, constraints=())`. `fields` maps a name to a dict with the optional keys `null`, `blank`, `max_length`, `choices` (list of values). Rules per field: `None` gives the error `\"cannot be null\"` unless `null`; an empty value (`None` if `null` is set, or `\"\"`) gives `\"cannot be blank\"` unless `blank`, and an empty value is not checked further; a text longer than `max_length` gives `\"at most N characters\"`; a value outside `choices` gives `\"not a valid choice\"`. A field missing in the row counts as `None`. `constraints` are pairs `(function, message)`; a constraint is only checked if **no field** has an error, and is violated only if the function returns `False` (`None` counts as passed, as in SQL). Collect all errors and raise `Invalid` with `errors`: a dict name → list of messages, those of constraints under `\"__all__\"`. Without errors return `None`.", `class Invalid(Exception):
    def __init__(self, errors): self.errors = errors

def full_clean(row, fields, constraints=()):
    for name, rules in fields.items():
        if row.get(name) is None: raise Invalid({name: ["cannot be null"]})`, `F = {"title": {"max_length": 6}, "genre": {"choices": ["drama", "comedy"], "blank": True}, "minutes": {"null": True, "blank": True}, "sold": {"null": True}}
def errors(row, *c):
    try: full_clean(row, F, c)
    except Invalid as e: return e.errors
    return None
ok = {"title": "Hamlet", "genre": "drama", "minutes": None, "sold": 0}
assert errors(ok) is None, "0 is not empty"
assert errors({**ok, "genre": ""}) is None
assert errors({**ok, "title": ""}) == {"title": ["cannot be blank"]}
assert errors({**ok, "title": "Macbeth 2", "genre": "opera"}) == {"title": ["at most 6 characters"], "genre": ["not a valid choice"]}
assert errors({"genre": "drama"}) == {"title": ["cannot be null"], "sold": ["cannot be blank"]}, errors({"genre": "drama"})
C1 = (lambda r: r["sold"] <= 100, "too few seats"); C2 = (lambda r: None, "unknown passes"); C3 = (lambda r: False, "never")
assert errors({**ok, "sold": 101}, C1, C2, C3) == {"__all__": ["too few seats", "never"]}
assert errors({**ok, "title": "", "sold": 101}, C1) == {"title": ["cannot be blank"]}, "constraints only after clean fields"`, `class Invalid(Exception):
    def __init__(self, errors):
        super().__init__(errors)
        self.errors = errors

def check(value, rules):
    if value is None and not rules.get("null"):
        return ["cannot be null"]
    if value is None or value == "":
        return [] if rules.get("blank") else ["cannot be blank"]
    found = []
    if "max_length" in rules and len(value) > rules["max_length"]:
        found.append(f"at most {rules['max_length']} characters")
    if "choices" in rules and value not in rules["choices"]:
        found.append("not a valid choice")
    return found

def full_clean(row, fields, constraints=()):
    errors = {}
    for name, rules in fields.items():
        if found := check(row.get(name), rules):
            errors[name] = found
    if not errors:
        violated = [message for test, message in constraints if test(row) is False]
        if violated:
            errors["__all__"] = violated
    if errors:
        raise Invalid(errors)`],
],
/* == end django-models == */
};
