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
/* == django-migrations == */
'django-migrations': [
  ["m", "With what does `makemigrations` compare your model classes?", ["With the state that results from all migration files","With the tables in the database","With the last Git commit","With the table `django_migrations`"], 0, "It plays the files through in memory. A change by hand in the database goes unnoticed."],
  ["m", "How does `migrate` know what it has to do?", ["It compares the columns of all tables","It looks which names are missing in the table `django_migrations`","It runs all files every time","It reads the date of the files"], 1, "It trusts the table. The columns themselves are not checked."],
  ["m", "What belongs into the pipeline to notice a forgotten migration?", ["`migrate --fake`","`showmigrations`","`makemigrations --check`","`squashmigrations`"], 2, "It ends with exit code 1 if classes and files differ."],
  ["m", "You change only `choices` of a field. What does `makemigrations` do?", ["Nothing","It writes an `ALTER TABLE`","It asks for a default","It writes an `AlterField` that needs no SQL"], 3, "The state has changed, the table has not."],
  ["m", "You renamed a field and answered the question with Enter. What stands in the file?", ["`RemoveField` and `AddField`: the data would be lost","`RenameField`","`AlterField`","Nothing"], 0, "The default answer is no. Read every generated file."],
  ["m", "What shows the SQL of a migration without running it?", ["`migrate --plan`","`sqlmigrate box_office 0008`","`inspectdb`","`makemigrations --dry-run`"], 1, "`migrate --plan` shows only which operations would come."],
  ["m", "Why does a data migration take the model from `apps.get_model()`?", ["Because imports are forbidden in migrations","Because it is faster","Because it must match the tables of that moment and not today’s class","Because the function runs in another process"], 2, "Today’s class may name columns that are added only by a later migration."],
  ["m", "What does the model from `apps.get_model()` lack?", ["The relations","The primary key","`Meta.db_table`","Your own methods and an overridden `save()`"], 3, "It is rebuilt from the state, and the state knows only fields and options."],
  ["m", "What does `migrations.RunPython.noop` as second argument do?", ["Going back is possible, and nothing happens to the data","The migration is skipped","The function runs in the background","The migration is marked as optional"], 0, "Without a second function going back raises `IrreversibleError`."],
  ["m", "A migration of four operations fails at the third one on PostgreSQL. What is the state?", ["The first two are done and recorded","Everything is rolled back and nothing is recorded","The first two are done, not recorded","The database is locked"], 1, "One migration is one transaction. On MySQL the first two would remain."],
  ["m", "Why does `AddIndexConcurrently` need `atomic = False`?", ["Because it is written in C","Because indexes need no lock","Because PostgreSQL does not allow it inside a transaction","Because it changes the state only"], 2, "In return the writers do not have to wait."],
  ["m", "An `ALTER TABLE` waits for a long report. What happens to a simple SELECT that comes afterwards?", ["It is answered at once","It fails","It cancels the report","It waits behind the `ALTER TABLE`"], 3, "The queue is the danger. `lock_timeout` limits it."],
  ["m", "Which new column does the **old** code bear, which still writes rows?", ["One that may be NULL or has a `db_default`","One with `default=` in Python and NOT NULL","One that is unique and NOT NULL","None at all"], 0, "The old INSERT does not name the column, so the table must know a value."],
  ["m", "In which order do you rename a column without a break?", ["Rename, deploy","New column, write both, fill up, read the new one, drop the old one","Drop the old one, create the new one, deploy","Deploy, rename, deploy again"], 1, "Expand and contract: each step fits the code before and after it."],
  ["m", "“Conflicting migrations detected; multiple leaf nodes”. What happened?", ["A file was deleted","Two apps have the same name","Two branches have each added a migration after the same predecessor","The database is locked"], 2, "`makemigrations --merge`, or delete your own and generate it again."],
  ["m", "Why must you not change a migration that has already run on the server?", ["The file is write-protected","Django checks a hash","It would run a second time","The server will not run it again, and the databases differ from then on"], 3, "Write a new one that puts it right."],
  ["m", "What is the list `replaces` in a squashed migration for?", ["A database that has seen all the old ones counts it as done","It names tables that are replaced","It names the author of the old files","It deletes the old files"], 0, "An empty database runs only the new file."],
  ["m", "What does `elidable=True` in `RunPython` mean?", ["It can be undone","It may be left out when squashing","It runs in parallel","It is run only in tests"], 1, "Most data migrations are pointless on empty tables."],
  ["m", "What does `migrate --fake box_office 0012` do?", ["It simulates the SQL","It runs it in a transaction and rolls back","It records the name without running anything","It creates test data"], 2, "Right if the table is already as the file wants it, for example after work by hand."],
  ["m", "You take a field out of the model. Why is the column not dropped in the same release?", ["Dropping needs admin rights","The backup would be too large","Django forbids it","The old processes name the column in every SELECT"], 3, "First out of the model, one release later out of the table."],
  ["o", `def detect(before, after):
    gone, new = [f for f in before if f not in after], [f for f in after if f not in before]
    return [f"Remove {f}" for f in gone] + [f"Add {f}" for f in new]

print(detect(["id", "name"], ["id", "customer"]), detect(["id"], ["id"]))`, ["['Rename name customer'] []","['Remove name', 'Add customer'] []","['Add customer'] []","['Remove name', 'Add customer'] ['Add id']"], 1, "From two states alone a renaming cannot be recognised. That is why Django asks."],
  ["o", `from graphlib import TopologicalSorter
deps = {"box.0002": ["box.0001"], "box.0001": ["auth.0001"], "auth.0001": []}
done = {"auth.0001"}
print([n for n in TopologicalSorter(deps).static_order() if n not in done])`, ["['box.0001', 'box.0002']","['box.0002', 'box.0001']","['auth.0001', 'box.0001', 'box.0002']","['box.0002']"], 0, "The order comes from the dependencies, and what is recorded is skipped."],
  ["o", `def leaves(graph):
    used = {d for deps in graph.values() for d in deps}
    return sorted(n for n in graph if n not in used)

graph = {"0006": [], "0007": ["0006"], "0008_paid": ["0007"], "0008_index": ["0007"]}
print(leaves(graph), leaves(graph | {"0009_merge": ["0008_paid", "0008_index"]}))`, ["['0007'] ['0009_merge']","['0008_index', '0008_paid'] ['0008_index', '0008_paid', '0009_merge']","['0006'] ['0006']","['0008_index', '0008_paid'] ['0009_merge']"], 3, "Two files after the same predecessor are two ends. The merge file joins them."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE booking (id INTEGER PRIMARY KEY)")
db.execute("BEGIN")
try:
    db.execute("ALTER TABLE booking ADD COLUMN paid INTEGER")
    db.execute("ALTER TABLE nothing ADD COLUMN x")
except sqlite3.OperationalError:
    db.execute("ROLLBACK")
print([row[1] for row in db.execute("PRAGMA table_info(booking)")])`, ["['id', 'paid']","['id', 'paid', 'x']","['id']","[]"], 2, "SQLite, like PostgreSQL, takes schema changes back too. MySQL does not."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE booking (name TEXT)")
db.execute("INSERT INTO booking VALUES ('Ada')")
db.execute("ALTER TABLE booking ADD COLUMN paid INTEGER NOT NULL DEFAULT 0")
db.execute("INSERT INTO booking (name) VALUES ('Ben')")
print(db.execute("SELECT * FROM booking").fetchall())`, ["[('Ada', None), ('Ben', 0)]","[('Ada', 0), ('Ben', 0)]","IntegrityError: NOT NULL constraint failed: booking.paid","[('Ada', 0), ('Ben', None)]"], 1, "With a default in the table the old rows and the old INSERT both work."],
  ["o", `rows = [{"text": "Ada, 3", "seats": 0}, {"text": "Ben", "seats": 2}, {"text": "Cem, 1", "seats": 0}]
def split(limit):
    count = 0
    for row in [r for r in rows if r["seats"] == 0][:limit]:
        row["text"], n = row["text"].split(", "); row["seats"] = int(n); count += 1
    return count

print(split(1), split(1), split(1), [r["seats"] for r in rows])`, ["1 1 1 [3, 2, 1]","1 0 0 [3, 2, 0]","1 1 0 [3, 2, 1]","2 0 0 [3, 2, 1]"], 2, "The filter finds only what is not done, so the work can be interrupted and repeated."],
  ["o", `def squash(operations):
    fields = {}
    for op, name in operations:
        if op == "add": fields[name] = True
        elif op == "remove": del fields[name]
        elif op == "rename": old, new = name; fields = {new if f == old else f: True for f in fields}
    return list(fields)

print(squash([("add", "id"), ("add", "name"), ("add", "note"), ("rename", ("name", "customer")), ("remove", "note")]))`, ["['id', 'customer']","['id', 'name', 'note']","['id', 'note', 'customer']","['id', 'customer', 'note']"], 0, "What was added and removed disappears, and a renaming is already in the first CREATE TABLE."],
  ["o", `import django
from django.conf import settings
settings.configure(DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import migrations, models
from django.db.migrations.state import ProjectState
state = ProjectState()
migrations.CreateModel("Show", [("id", models.BigAutoField(primary_key=True)), ("title", models.TextField())]).state_forwards("box", state)
migrations.RenameField("show", "title", "name").state_forwards("box", state)
print(list(state.models["box", "show"].fields))`, ["['id', 'title']","['id', 'title', 'name']","['name']","['id', 'name']"], 3, "The state is calculated in memory. No table was created here.", {"lib":"Django 6.1"}],
  ["o", `from django.db import migrations
from django.db.migrations.exceptions import IrreversibleError
def forwards(apps, schema_editor): pass
a = migrations.RunPython(forwards)
b = migrations.RunPython(forwards, migrations.RunPython.noop)
c = migrations.RunSQL("UPDATE x SET y = 1")
print(a.reversible, b.reversible, c.reversible)`, ["True True True","False True False","False False False","False True True"], 1, "RunPython and RunSQL can go back only if you say how.", {"lib":"Django 6.1"}],
  ["o", `from django.db import migrations, models
from django.db.migrations.optimizer import MigrationOptimizer
ops = [migrations.CreateModel("Show", [("id", models.BigAutoField(primary_key=True))]),
       migrations.AddField("show", "title", models.TextField()),
       migrations.AddField("show", "note", models.TextField()),
       migrations.RemoveField("show", "note")]
short = MigrationOptimizer().optimize(ops, "box")
print(len(short), type(short[0]).__name__, [name for name, _ in short[0].fields])`, ["4 CreateModel ['id']","2 CreateModel ['id', 'title']","1 CreateModel ['id', 'title']","1 CreateModel ['id', 'title', 'note']"], 2, "The optimiser behind squashmigrations merges all four into one operation.", {"lib":"Django 6.1"}],
  ["o", `from django.db import migrations, models
ops = [migrations.AddField("booking", "paid", models.BooleanField(default=False)),
       migrations.RenameField("booking", "name", "customer"),
       migrations.RunPython(lambda apps, editor: None)]
print([op.migration_name_fragment for op in ops])`, ["['booking_paid', 'rename_name_booking_customer', None]","['add_paid', 'rename_name', 'run_python']","['booking_paid', 'booking_customer', 'auto']","['0001', '0002', '0003']"], 0, "From these pieces the file name is made. RunPython has none, so give it one with `-n`.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.conf import settings
settings.configure(DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, migrations, models
from django.db.migrations.state import ProjectState
s0 = ProjectState()
migrations.CreateModel("Play", [("id", models.BigAutoField(primary_key=True)), ("genre", models.TextField())]).state_forwards("box", s0)
s1 = s0.clone()
op = migrations.AlterField("play", "genre", models.TextField(choices=[("d", "Drama")], verbose_name="Kind"))
op.state_forwards("box", s1)
with connection.schema_editor(collect_sql=True, atomic=False) as editor:
    op.database_forwards("box", editor, s0, s1)
print(editor.collected_sql, s1.models["box", "play"].fields["genre"].verbose_name)`, ["['ALTER TABLE \"box_play\" ALTER COLUMN \"genre\"'] Kind","[] genre","['COMMENT ON COLUMN \"genre\"'] genre","[] Kind"], 3, "choices and verbose_name change the state only, so there is no SQL.", {"lib":"Django 6.1"}],
  ["t", "Explain what `makemigrations` and `migrate` compare, and what nobody checks.", "makemigrations plays all migration files through in memory, gets the state they describe, and compares it with the model classes; it needs no database. migrate looks into the table django_migrations and carries out the files whose names are missing there. Neither looks at the real columns. If somebody changes a table by hand, files and database disagree, and you notice it only when an operation fails, for example with a duplicate column."],
  ["t", "Why should a data migration never import the model class from the app?", "A migration must work for ever, also on an empty database in two years. The class of today may contain fields that are added only by later migrations, so its SELECT names columns that do not exist yet at that point. apps.get_model() builds the class from the state of that moment. It lacks own methods, an overridden save() and most managers, so logic that is needed is copied into the migration, where it documents how things were at the time."],
  ["t", "How do you rename a column in a system that must not stop?", "In steps, each of which fits the code before and after it. First add the new column, nullable or with db_default. Then deploy code that writes both and reads the old one. Then fill the old rows in packages. Then deploy code that reads the new one. After the last old process has gone, remove the old field from the model, and one release later drop the column. RenameField in one step would break every process that still runs the old code."],
  ["t", "Which operations are dangerous on a large PostgreSQL table, and what do you do instead?", "Everything that rewrites or checks all rows under a strong lock: changing a type, creating an index normally, adding a constraint that is verified at once. Instead I create indexes with AddIndexConcurrently and atomic = False, add constraints with AddConstraintNotValid and validate them in a second migration, and add columns that are nullable or have a constant database default. I also set lock_timeout, because even a short ALTER TABLE that waits blocks all queries behind it."],
  ["t", "What does `atomic = False` change, and what do you have to look after then?", "Normally each migration runs in one transaction on databases that can roll back schema changes. With atomic = False there is none, which concurrent indexes require and which is useful for data migrations over many rows, because long transactions hold locks and may lose an hour of work. If it stops in the middle, part of it is done but not recorded. So the function has to be repeatable: it selects only rows that are not done, and each package is committed by itself."],
  ["t", "Two developers have each created a migration 0008. What happens and how do you solve it?", "Git reports no conflict because the file names differ, but the graph has two leaf nodes, and migrate refuses to run. If the changes are independent, makemigrations --merge creates a migration that depends on both. If they touch the same model, or if a clean history matters, the later developer deletes their own unpublished file, updates the branch and generates it again. A check in the pipeline finds the problem before the merge."],
  ["t", "What does squashing do, and what gets in its way?", "squashmigrations combines many files into one and optimises the operations, for example CreateModel plus AddField into one CreateModel. The attribute replaces makes databases that have applied all old files treat it as applied, while empty ones run only the new one. RunPython and RunSQL are barriers for the optimiser unless they are elidable. After all databases have passed, the old files and replaces are removed. It mainly makes tests and new installations faster."],
  ["t", "What are `--fake` and `SeparateDatabaseAndState` for? Why are they dangerous?", "--fake records a migration as applied without running it, for instance if the table was already changed by hand. SeparateDatabaseAndState contains one list of operations for the state and one for the database, for example to move a model to another app without copying the table, or to take a field out of the model before dropping the column. Both can make the state claim something that is not true, and nobody checks it, so I try them on a copy of the real database first."],
  ["t", "You review a generated migration. What do you look at?", "Whether it does what was meant: RenameField rather than RemoveField plus AddField, no accidental extra changes, a good name. Then the SQL with sqlmigrate: does it rewrite or lock a large table? Does it fit the code that is still running during deployment? For data migrations: historical models, packages, repeatable, a reverse function. Schema and data should be in separate files, and there should be only one leaf in the graph."],
  ["t", "A colleague edited a migration that is already applied in production. What follows, and what would have been right?", "Production has recorded the name and will never run the changed file, while new databases, such as tests and laptops, get the changed version. From then on the schemas differ without any message, and a later migration may fail in one place only. The right way is a new migration that corrects the matter. An applied file may only be changed in ways that do not alter its effect, for example making a slow function elidable or adding a missing reverse function."],
  ["c", "Compare two states", "Write `detect(before, after, was_renamed=lambda old, new: False)`. A state is a dict `{model: {field: definition}}`. Return a list of tuples in this order: `(\"CreateModel\", model, {fields})` for new models, `(\"DeleteModel\", model)` for missing ones, and then per model that exists in both: first `(\"RenameField\", model, old, new)`, then `(\"RemoveField\", model, field)`, `(\"AddField\", model, field, definition)`, `(\"AlterField\", model, field, definition)`. A renaming is possible only if the definition is the same; then `was_renamed(old, new)` is asked, and each old or new field takes part in at most one renaming. Models and fields are treated in alphabetical order.", `def detect(before, after, was_renamed=lambda old, new: False):
    found = []
    for model in sorted(after):
        for field in sorted(after[model]):
            if field not in before.get(model, {}):
                found.append(("AddField", model, field, after[model][field]))
    return found`, `A = {"play": {"id": "pk", "title": "text80"}, "old": {"id": "pk"}}
B = {"play": {"id": "pk", "title": "text100", "minutes": "int"}, "show": {"id": "pk"}}
assert detect(A, B) == [("CreateModel", "show", {"id": "pk"}), ("DeleteModel", "old"),
    ("AddField", "play", "minutes", "int"), ("AlterField", "play", "title", "text100")], detect(A, B)
assert detect(B, B) == []
C, D = {"b": {"id": "pk", "name": "text"}}, {"b": {"id": "pk", "customer": "text"}}
assert detect(C, D) == [("RemoveField", "b", "name"), ("AddField", "b", "customer", "text")], "the default answer is no"
assert detect(C, D, lambda old, new: True) == [("RenameField", "b", "name", "customer")]
asked = []
def ask(old, new): asked.append((old, new)); return True
assert detect({"b": {"x": "int"}}, {"b": {"y": "text"}}, ask) == [("RemoveField", "b", "x"), ("AddField", "b", "y", "text")]
assert asked == [], "another type is no renaming"
got = detect({"b": {"p": "int", "q": "int"}}, {"b": {"r": "int"}}, ask)
assert got == [("RenameField", "b", "p", "r"), ("RemoveField", "b", "q")], got`, `def detect(before, after, was_renamed=lambda old, new: False):
    found = [("CreateModel", m, after[m]) for m in sorted(after.keys() - before.keys())]
    found += [("DeleteModel", m) for m in sorted(before.keys() - after.keys())]
    for model in sorted(before.keys() & after.keys()):
        old, new = before[model], after[model]
        gone, fresh = sorted(old.keys() - new.keys()), sorted(new.keys() - old.keys())
        for o in list(gone):
            for n in fresh:
                if old[o] == new[n] and was_renamed(o, n):
                    found.append(("RenameField", model, o, n))
                    gone.remove(o)
                    fresh.remove(n)
                    break
        found += [("RemoveField", model, f) for f in gone]
        found += [("AddField", model, f, new[f]) for f in fresh]
        found += [("AlterField", model, f, new[f]) for f in sorted(old.keys() & new.keys()) if old[f] != new[f]]
    return found`],
  ["c", "The order of the migrations", "Write `plan(graph, applied, target=None)`. `graph` maps names such as `\"box.0002\"` to the list of their dependencies; `applied` is the list of recorded names in the order of execution. Without `target` return the list of `(\"forwards\", name)` for everything missing, dependencies first; with several possibilities the alphabetically smallest comes first. If an app (the part before the dot) has more than one leaf, i.e. files on which no other file **of the same app** depends, raise `Conflict`. With `target` (an applied name) return `(\"backwards\", name)` for everything applied that depends on it directly or indirectly, the last executed first. An unknown target raises `KeyError`.", `class Conflict(Exception): pass

def plan(graph, applied, target=None):
    return [("forwards", n) for n in sorted(graph) if n not in applied]`, `G = {"auth.0001": [], "box.0001": ["auth.0001"], "box.0002": ["box.0001", "zoo.0001"], "zoo.0001": ["auth.0001"], "abc.0001": ["box.0001"]}
f = lambda *names: [("forwards", n) for n in names]
assert plan(G, []) == f("auth.0001", "box.0001", "abc.0001", "zoo.0001", "box.0002"), plan(G, [])
assert plan(G, ["auth.0001", "box.0001"]) == f("abc.0001", "zoo.0001", "box.0002")
assert plan(G, list(G)) == []
ran = ["auth.0001", "box.0001", "zoo.0001", "box.0002", "abc.0001"]
assert plan(G, ran, "box.0001") == [("backwards", "abc.0001"), ("backwards", "box.0002")], plan(G, ran, "box.0001")
assert plan(G, ran, "auth.0001") == [("backwards", n) for n in ("abc.0001", "box.0002", "zoo.0001", "box.0001")]
assert plan(G, ran, "abc.0001") == []
try: plan(G | {"box.0002b": ["box.0001"]}, [])
except Conflict: pass
else: raise AssertionError("two leaves in box")
try: plan(G, ran, "box.0099")
except KeyError: pass
else: raise AssertionError("unknown target")`, `class Conflict(Exception): pass

def app(name):
    return name.split(".")[0]

def plan(graph, applied, target=None):
    if target is not None:
        hit = {target: graph[target]}.keys() | set()
        grew = True
        while grew:
            more = {n for n, deps in graph.items() if n not in hit and any(d in hit for d in deps)}
            hit, grew = hit | more, bool(more)
        return [("backwards", n) for n in reversed(applied) if n in hit and n != target]
    used = {d for n, deps in graph.items() for d in deps if app(d) == app(n)}
    ends = [app(n) for n in graph if n not in used]
    if len(ends) != len(set(ends)):
        raise Conflict(sorted(ends))
    done, steps = set(applied), []
    while len(done) < len(graph):
        ready = min(n for n, deps in graph.items() if n not in done and all(d in done for d in deps))
        done.add(ready)
        steps.append(("forwards", ready))
    return steps`],
  ["c", "Fill up in packages", "The table `booking (id INTEGER PRIMARY KEY, old TEXT, customer TEXT, seats INTEGER)` contains texts such as `\"Ada, 3 seats\"` in `old`; `customer` is still NULL there. Write `fill(db, size, stop=lambda: False)`: it splits the rows in packages of at most `size`, in the order of the ids, one transaction (`with db:`) per package. Before each package it asks `stop()` and ends if it is true. A text without the form “name, number …” is stored completely as `customer` with `seats = 1`. Rows with a `customer` are never touched, and rows where `old` is NULL are left out. Return the number of rows changed. After an interruption a second call must finish the rest.", `def fill(db, size, stop=lambda: False):
    rows = db.execute("SELECT id, old FROM booking").fetchall()
    for id, old in rows:
        name, number = old.split(", ")
        db.execute("UPDATE booking SET customer = ?, seats = ? WHERE id = ?", (name, int(number.split()[0]), id))
    return len(rows)`, `import sqlite3
def fresh():
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE booking (id INTEGER PRIMARY KEY, old TEXT, customer TEXT, seats INTEGER)")
    db.executemany("INSERT INTO booking (old, customer, seats) VALUES (?, ?, ?)", [("Ada, 3 seats", None, None), ("Ben", None, None),
        ("Eva, 9 seats", "Eva B.", 2), ("Cem, 1 seat", None, None), (None, None, None), ("Smith, John", None, None), ("Lee, Ann, 4 seats", None, None)])
    db.commit()
    return db
def result(db): return db.execute("SELECT id, customer, seats FROM booking ORDER BY id").fetchall()
want = [(1, "Ada", 3), (2, "Ben", 1), (3, "Eva B.", 2), (4, "Cem", 1), (5, None, None), (6, "Smith, John", 1), (7, "Lee, Ann", 4)]
db = fresh()
assert fill(db, 2) == 5 and result(db) == want, result(db)
assert fill(db, 2) == 0, "nothing left to do"
db = fresh(); asked = []
def stop(): asked.append(db.in_transaction); return len(asked) == 3
assert fill(db, 2, stop) == 4 and asked == [False] * 3, "each package is committed before the next question"
db.rollback()
assert [c for _, c, _ in result(db)] == ["Ada", "Ben", "Eva B.", "Cem", None, "Smith, John", None]
assert fill(db, 2) == 1 and result(db) == want`, `import re

def split(old):
    if m := re.fullmatch(r"(.+), (\\d+)\\b.*", old):
        return m[1], int(m[2])
    return old, 1

def fill(db, size, stop=lambda: False):
    changed = 0
    while not stop():
        rows = db.execute("SELECT id, old FROM booking WHERE customer IS NULL AND old IS NOT NULL ORDER BY id LIMIT ?", (size,)).fetchall()
        if not rows:
            break
        with db:
            db.executemany("UPDATE booking SET customer = ?, seats = ? WHERE id = ?", [(*split(old), id) for id, old in rows])
        changed += len(rows)
    return changed`],
],
/* == end django-migrations == */
/* == django-orm-queries == */
'django-orm-queries': [
  ["m", "Which of these lines sends a query?", ["`qs = Booking.objects.filter(paid=True)`","`qs = qs.order_by(\"name\")`","`names = [b.name for b in qs]`","`page = qs[:20]`"], 2, "Only reading the rows asks the database. A slice is still lazy."],
  ["m", "`qs.filter(paid=True)` stands alone in a line. What does it change?", ["Nothing: it returns a new queryset that is thrown away","`qs` now contains only paid bookings","The rows in the database","It clears the cache of `qs`"], 0, "Querysets are not changed, every method returns a copy."],
  ["m", "`list(qs)` has run. What does `qs.count()` cost now?", ["One `SELECT COUNT(*)`","One full SELECT","It raises an exception","Nothing, it counts the rows in the cache"], 3, "After a complete reading `len`, `count`, `exists` and indexes answer from memory."],
  ["m", "You need the rows anyway and want to know whether there are any. What is best?", ["`if qs.exists():` and then the loop","`if qs:` and then the loop","`if qs.count():` and then the loop","`if len(list(qs.all())):` and then the loop"], 1, "`if qs` reads and keeps the rows, so the loop costs nothing."],
  ["m", "What does `filter(show__play__title=\"Hamlet\")` do on `Booking`?", ["It loads all shows first and compares in Python","It works only after `select_related`","It joins the tables show and play and compares the title","It raises, because only one `__` is allowed"], 2, "The underscores follow the relations, in one query."],
  ["m", "Why does a play appear three times in `Play.objects.filter(shows__bookings__seats__gte=1)`?", ["The JOIN gives one row per matching booking","The play is stored three times","The cache was read three times","`filter` without `order_by` doubles rows"], 0, "Use `Exists(…)`, or `distinct()`."],
  ["m", "How do you write “paid or at least ten seats”?", ["`filter(paid=True, seats__gte=10)`","`filter(paid=True).filter(seats__gte=10)`","`filter(paid=True or seats__gte=10)`","`filter(Q(paid=True) | Q(seats__gte=10))`"], 3, "Keywords and chained filters mean AND."],
  ["m", "What does `F(\"seats\")` stand for?", ["For the Python attribute of the object","For the column of the same row, evaluated by the database","For a form field","For a text “seats”"], 1, "So columns can be compared with each other and counters changed safely."],
  ["m", "Why `update(sold=F(\"sold\") + 2)` and not `show.sold += 2; show.save()`?", ["It is shorter","`save()` cannot write numbers","The database reads and writes in one step, so no other sale is lost","`F` locks the table"], 2, "Between reading and saving in Python somebody else may have changed the value."],
  ["m", "What does `Booking.objects.none().aggregate(Sum(\"seats\"))` give for the sum?", ["`None`","`0`","An empty dict","`DoesNotExist`"], 0, "SUM over no rows is NULL. `Sum(\"seats\", default=0)` gives 0."],
  ["m", "How do you group by name?", ["`annotate(total=Sum(\"seats\")).values(\"name\")`","`order_by(\"name\").aggregate(Sum(\"seats\"))`","`distinct(\"name\").count()`","`values(\"name\").annotate(total=Sum(\"seats\"))`"], 3, "`values` before `annotate` names the columns of the GROUP BY."],
  ["m", "A `filter` **after** `annotate` that uses the annotation becomes …", ["WHERE","HAVING","ORDER BY","LIMIT"], 1, "Before `annotate` it chooses the rows that are counted, afterwards the groups."],
  ["m", "Hamlet has 3 bookings with 9 seats in total and 2 reviews. What does `Sum(\"shows__bookings__seats\")` give beside `Count(\"reviews\")` in one annotate?", ["9","11","18","27"], 2, "Each booking is combined with each review: 9 × 2."],
  ["m", "What repairs a multiplied `Sum`?", ["A `Subquery` with `OuterRef`","`Sum(…, distinct=True)` in every case","`order_by()`","A second `annotate` after it"], 0, "`distinct` would drop different bookings with the same number of seats."],
  ["m", "What does `OuterRef(\"pk\")` mean?", ["The primary key of the inner query","The number of the first row","The key of the last saved object","The value of `pk` in the row of the outer query"], 3, "It connects the subquery with the row for which it is calculated."],
  ["m", "What happens with `Play.objects.get(genre=\"drama\")` if there are five dramas?", ["It returns the first one","`Play.MultipleObjectsReturned`","It returns a list","`Play.DoesNotExist`"], 1, "`get` wants exactly one row."],
  ["m", "When is `get_or_create` safe against a second process?", ["Always","Only with `DEBUG = False`","If a unique rule in the database forbids the double row","Never, it is not allowed in production"], 2, "Then one INSERT fails, and Django fetches the row of the other."],
  ["m", "Why should the order for pages end with the primary key?", ["It makes the query quicker","Otherwise `count()` is wrong","SQLite demands it","Otherwise equal rows have no fixed order, and one can appear on two pages"], 3, "`qs.totally_ordered` (6.1) tells whether the order is unambiguous."],
  ["m", "What does `filter(pk=7, state=\"open\").update(state=\"paid\")` return if somebody else has already paid?", ["0","1","`None`","It raises `IntegrityError`"], 0, "No row fits any more. So you know that you were not the one."],
  ["m", "What happens with `Play.objects.get(pk=7)` directly in an async view?", ["It works, only more slowly","`SynchronousOnlyOperation`","It returns a coroutine","The query is sent twice"], 1, "Use `await Play.objects.aget(pk=7)`."],
  ["o", `class QuerySet:
    def __init__(self, rows, test=lambda r: True): self.rows, self.test, self.asked = rows, test, 0
    def filter(self, test): return QuerySet(self.rows, lambda r: self.test(r) and test(r))
    def __iter__(self): self.asked += 1; return (r for r in self.rows if self.test(r))

rows = [1, 2, 3]
qs = QuerySet(rows).filter(lambda r: r > 1)
rows.append(4)
print(list(qs), qs.asked)`, ["[2, 3] 1","[2, 3, 4] 1","[2, 3, 4] 0","[1, 2, 3, 4] 1"], 1, "The question is asked only at the loop, and then the new row is there too."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE booking (play TEXT, seats INTEGER); CREATE TABLE review (play TEXT, stars INTEGER);
INSERT INTO booking VALUES ('H', 2), ('H', 3); INSERT INTO review VALUES ('H', 5), ('H', 4), ('H', 1);""")
sql = "SELECT sum(b.seats), count(r.stars) FROM booking b JOIN review r ON r.play = b.play"
print(db.execute(sql).fetchone())`, ["(5, 3)","(15, 3)","(15, 6)","(5, 6)"], 2, "2 bookings times 3 reviews are 6 rows. The 5 seats are counted three times."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE b (name TEXT, seats INTEGER); INSERT INTO b VALUES ('Ada', 2), ('Ben', 3), ('Ada', 4), ('Cem', 1);")
print(db.execute("SELECT name, sum(seats) FROM b WHERE seats > 1 GROUP BY name HAVING sum(seats) > 3").fetchall())`, ["[('Ada', 6), ('Ben', 3)]","[('Ada', 6)]","[('Ada', 7)]","[]"], 1, "WHERE chooses rows (Cem is out), HAVING chooses groups (Ben is out)."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE b (id INTEGER PRIMARY KEY, state TEXT); INSERT INTO b VALUES (7, 'open');")
pay = lambda: db.execute("UPDATE b SET state = 'paid' WHERE id = 7 AND state = 'open'").rowcount
print(pay(), pay(), db.execute("SELECT state FROM b").fetchone()[0])`, ["1 1 paid","0 0 open","1 0 open","1 0 paid"], 3, "The second one finds no open booking any more. That is what update() returns."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE b (id INTEGER PRIMARY KEY, seats INTEGER); INSERT INTO b (seats) VALUES (2), (3), (4), (1);")
print([r for r, in db.execute("SELECT sum(seats) OVER (ORDER BY id) FROM b")], db.execute("SELECT sum(seats) FROM b").fetchone())`, ["[2, 5, 9, 10] (10,)","[10, 10, 10, 10] (10,)","[2, 3, 4, 1] (10,)","[10] (10,)"], 0, "A window function calculates per row and keeps all rows, a plain sum joins them into one."],
  ["o", `def paid_or_big(b): return b["paid"] or b["seats"] >= 10
bookings = [{"paid": True, "seats": 2}, {"paid": False, "seats": 12}, {"paid": False, "seats": 1}]
either = [b["seats"] for b in bookings if paid_or_big(b)]
both = [b["seats"] for b in bookings if b["paid"] and b["seats"] >= 10]
neither = [b["seats"] for b in bookings if not paid_or_big(b)]
print(either, both, neither)`, ["[2] [] [12, 1]","[2, 12] [2] [1]","[2, 12] [] [1]","[2, 12, 1] [] []"], 2, "Like `Q | Q`, `filter(a, b)` and `~(Q | Q)`."],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models import F, Q
class Booking(models.Model):
    name = models.CharField(max_length=9); seats = models.IntegerField()
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
Booking.objects.bulk_create([Booking(name="Ada", seats=2), Booking(name="Ben", seats=3)])
qs = Booking.objects.all()
qs.filter(name="Ada")
Booking.objects.filter(name="Ben").update(seats=F("seats") * 2)
print(len(qs), [b.seats for b in qs.order_by("name")])`, ["1 [2]","2 [2, 6]","2 [2, 3]","1 [2, 6]"], 1, "The filter without assignment has no effect, and the update is calculated by the database.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.test.utils import CaptureQueriesContext
class Play(models.Model): title = models.CharField(max_length=9)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
Play.objects.create(title="Hamlet"); Play.objects.create(title="Faust")
qs = Play.objects.order_by("pk")
with CaptureQueriesContext(connection) as sent:
    first = qs[0]; second = qs[1]
    before = len(sent)
    rows = list(qs); third = qs[0]; n = qs.count()
print(before, len(sent))`, ["1 1","2 5","0 1","2 3"], 3, "Without a cache each index is a query. After list() everything comes from memory.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models import Count
class Play(models.Model): title = models.CharField(max_length=9)
class Show(models.Model): play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="shows")
class Review(models.Model): play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="reviews")
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
p = Play.objects.create(title="Hamlet")
for _ in range(2): Show.objects.create(play=p)
for _ in range(3): Review.objects.create(play=p)
q = Play.objects.annotate(s=Count("shows"), r=Count("reviews"), d=Count("shows", distinct=True)).get()
print(q.s, q.r, q.d)`, ["2 3 2","5 5 2","6 6 2","6 6 6"], 2, "Two shows times three reviews. With distinct the shows are counted by their key.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models import Sum, Q
class Booking(models.Model): seats = models.IntegerField(); paid = models.BooleanField()
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
Booking.objects.bulk_create([Booking(seats=2, paid=True), Booking(seats=5, paid=False)])
print(Booking.objects.aggregate(a=Sum("seats"), p=Sum("seats", filter=Q(paid=True)), n=Sum("seats", filter=Q(seats=99)), z=Sum("seats", filter=Q(seats=99), default=0)))`, ["{'a': 7, 'p': 2, 'n': None, 'z': 0}","{'a': 7, 'p': 2, 'n': 0, 'z': 0}","{'a': 2, 'p': 2, 'n': None, 'z': 0}","{'a': 7, 'p': 2, 'n': None, 'z': None}"], 0, "One query for four numbers. A sum over no rows is None unless a default is given.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models import Exists, OuterRef
class Play(models.Model): title = models.CharField(max_length=9)
class Show(models.Model): play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="shows")
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
h, f = Play.objects.create(title="Hamlet"), Play.objects.create(title="Faust")
for _ in range(3): Show.objects.create(play=h)
shown = Show.objects.filter(play=OuterRef("pk"))
print(Play.objects.filter(shows__isnull=False).count(), Play.objects.filter(Exists(shown)).count(), Play.objects.get(~Exists(shown)).title)`, ["1 1 Faust","3 1 Faust","3 3 Faust","3 1 Hamlet"], 1, "The JOIN counts Hamlet once per show, Exists once.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
class Booking(models.Model): name = models.CharField(max_length=9); seats = models.IntegerField(default=1)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
for n in ("Ada", "Ada", "Ben"): Booking.objects.create(name=n)
result = []
for name in ("Ada", "Ben", "Cem"):
    try: result.append(Booking.objects.get(name=name).name)
    except Booking.DoesNotExist: result.append("none")
    except Booking.MultipleObjectsReturned: result.append("many")
print(result, Booking.objects.filter(name="Cem").first())`, ["['Ada', 'Ben', 'none'] None","['many', 'Ben', 'none'] []","['many', 'Ben', 'none'] None","['many', 'Ben', None] None"], 2, "get wants exactly one, first is content with None.", {"lib":"Django 6.1"}],
  ["t", "What does “querysets are lazy” mean, and which operations evaluate them?", "A queryset only describes a query. filter, exclude, order_by, annotate and slicing return new descriptions without touching the database, so a query can be assembled in several functions and goes out once. It is evaluated when rows are needed: iteration, list(), len(), bool(), indexing with a number, repr() and pickling. count(), exists(), first(), get() and aggregate() also send a query at once. That is why a queryset printed in a debugger causes queries."],
  ["t", "Explain the cache of a queryset and two mistakes connected with it.", "After complete iteration the queryset object keeps its rows, and later loops, len, indexes, count and exists use them. The cache belongs to this one object: another .filter() or a new .all() asks again. First mistake: calling exists() or count() and then looping over the rows, which is two queries where `if qs` needs one. Second mistake: qs[0], qs[1] on a queryset that has not been read, one query per index. The cache also does not notice later changes."],
  ["t", "Why can a sum be wrong when you use two annotations, and how do you repair it?", "Both many-relations are joined in the same query, so the database combines every booking of a play with every review of that play. Each booking is counted as often as there are reviews. Count can be repaired with distinct=True because it counts keys, but Sum cannot, since different rows may have equal values. I calculate each number in its own Subquery with OuterRef, or in separate queries, and check one row by hand."],
  ["t", "What is the difference between `filter(a, b)` and `filter(a).filter(b)` across a many-relation?", "Conditions within one filter() call refer to the same related row: a play with a booking that is by Ada and unpaid. In two chained filter() calls each one gets its own JOIN, so the conditions may be fulfilled by different rows: a play with a booking by Ada and with some unpaid booking, perhaps of somebody else. For fields of the model itself, or along foreign keys, there is no difference. I choose deliberately and look at the SQL."],
  ["t", "When do you use `F` expressions?", "Whenever a value of the row itself takes part. In filters they compare two columns, for example sold less than seats. In updates they let the database calculate, `sold = sold + 2`, so that a simultaneous sale is not overwritten, and no row has to be loaded. In annotations they give calculated values such as seats times price. After saving an instance with an F expression, Django 6 refreshes the attribute; older versions needed refresh_from_db()."],
  ["t", "Explain `aggregate`, `annotate` and grouping with `values`.", "aggregate reduces the whole queryset to one dict and ends the chain. annotate adds a calculated value to every row, for example the sum of seats of every show, and can be filtered and sorted. If values(\"name\") stands before annotate, the rows are grouped by name. A filter before annotate becomes WHERE and restricts what is counted, one after it that uses the annotation becomes HAVING. A remaining order_by on another column enters the GROUP BY, so I set the order explicitly."],
  ["t", "How do you find all plays without a booking? Compare the possibilities.", "`filter(~Exists(Booking.objects.filter(show__play=OuterRef(\"pk\"))))` asks per play whether there is one, stops at the first and never doubles rows. `filter(shows__bookings__isnull=True)` uses an outer join; it also returns a play with one booked and one unbooked show, and doubles rows. exclude with a condition across the relation builds a subquery and is easy to misread. I prefer Exists, because it says what is meant."],
  ["t", "How does `update()` differ from a loop with `save()`?", "update() sends one UPDATE statement for all rows of the queryset and returns how many were changed. It calls neither save() nor the signals and does not set auto_now fields. A loop with save() sends one statement per object and writes all columns, including old values. Together with a condition in the filter, update() is also a safe state change: only one of several processes gets the number 1, because the question and the change are the same statement."],
  ["t", "When do you leave the ORM and write SQL? What do you look after?", "When the finished SQL is clear and the queryset would be a puzzle, for example reports with several levels of grouping, recursive queries, or special functions of the database. I put it into raw(), a cursor, or a view with an unmanaged model, always with parameters instead of formatted strings because of injection, and I test it, since renamed columns are not followed. For everything that is assembled from filters, rights and pages the ORM is better."],
  ["t", "What do you have to know about the ORM in async views?", "Normal queries raise SynchronousOnlyOperation there. Every evaluating method has a twin with the prefix a, such as aget, acount, acreate, asave, and iteration works with async for. Methods that only refine, such as filter, are unchanged. Behind it the drivers still run in a thread, so a single query gets no quicker. There is no asynchronous atomic(), therefore transactions go into a synchronous function that is called with sync_to_async."],
  ["c", "A lazy queryset", "Write the class `QuerySet(fetch)`. `fetch(filters, limit)` stands for the database: it gets a tuple of functions and a limit (or `None`) and returns a list. Methods: `filter(test)` returns a new queryset; `qs[a]` with a number and `qs[:n]`, a new lazy queryset with that limit (other slices raise `TypeError`); `filter` on a limited one raises `TypeError`; iteration, `len`, `bool`; `first()` returns the first row or `None`. A complete reading is cached, and then numbers, `len`, `bool` and `first` come from the cache. Without a cache `qs[i]` fetches with the limit `i + 1` and `first()` with the limit 1, and neither fills the cache. An index beyond the end raises `IndexError`.", `class QuerySet:
    def __init__(self, fetch): self.fetch, self.rows = fetch, fetch((), None)
    def filter(self, test): self.rows = [r for r in self.rows if test(r)]; return self
    def __iter__(self): return iter(self.rows)
    def __len__(self): return len(self.rows)
    def __getitem__(self, i): return self.rows[i]
    def first(self): return self.rows[0]`, `calls = []
def fetch(filters, limit):
    calls.append((len(filters), limit))
    return [r for r in range(10) if all(f(r) for f in filters)][:limit]
all_rows = QuerySet(fetch)
even = all_rows.filter(lambda r: r % 2 == 0)
big = even.filter(lambda r: r > 3)
page = big[:2]
assert calls == [], "nothing may be asked yet"
assert list(page) == [4, 6] and list(page) == [4, 6] and calls == [(2, 2)], calls
assert big[1] == 6 and big[1] == 6 and big.first() == 4 and calls[1:] == [(2, 2), (2, 2), (2, 1)], calls
del calls[:]
assert bool(even) and len(even) == 5 and even[4] == 8 and even.first() == 0 and list(even[:2]) == [0, 2]
assert calls[0] == (1, None) and len(calls) <= 2, calls
assert len(all_rows) == 10, "filter must not change the original"
nobody = all_rows.filter(lambda r: r > 99)
assert nobody.first() is None and not nobody
for bad in (lambda: page.filter(bool), lambda: big[1:3]):
    try: bad()
    except TypeError: pass
    else: raise AssertionError("TypeError expected")
try: big[7]
except IndexError: pass
else: raise AssertionError("IndexError expected")`, `class QuerySet:
    def __init__(self, fetch, filters=(), limit=None):
        self.fetch, self.filters, self.limit, self.cache = fetch, filters, limit, None

    def _rows(self):
        if self.cache is None:
            self.cache = self.fetch(self.filters, self.limit)
        return self.cache

    def filter(self, test):
        if self.limit is not None:
            raise TypeError("Cannot filter a query once a slice has been taken.")
        return QuerySet(self.fetch, (*self.filters, test))

    def __iter__(self):
        return iter(self._rows())

    def __len__(self):
        return len(self._rows())

    def __getitem__(self, i):
        if isinstance(i, slice):
            if i.start is not None or i.step is not None or i.stop is None:
                raise TypeError("only [:n]")
            limit = i.stop if self.limit is None else min(i.stop, self.limit)
            return QuerySet(self.fetch, self.filters, limit)
        if self.cache is not None:
            return self.cache[i]
        limit = i + 1 if self.limit is None else min(i + 1, self.limit)
        return self.fetch(self.filters, limit)[i]

    def first(self):
        try:
            return self[0]
        except IndexError:
            return None`],
  ["c", "Q objects", "Write the class `Q`. `Q(**conditions)` joins the conditions by AND; keys are `name` or `name__lookup` with the lookups `exact`, `gte`, `lt`, `in`, `icontains`, `isnull`. `|`, `&` and `~` make new objects and leave the old ones unchanged. An empty `Q()` is neutral: `Q() | a` and `Q() & a` behave like `a`. `matches(row)` tests a dict. As in SQL, a comparison with `None` is never fulfilled, except with `isnull`; for simplicity `~` turns the result of `matches` round. An unknown lookup raises `ValueError` when the object is created. Names may contain single underscores.", `class Q:
    def __init__(self, **conditions): self.conditions = conditions
    def __and__(self, other): return Q(**self.conditions, **other.conditions)
    def __or__(self, other): self.conditions.update(other.conditions); return self
    def matches(self, row): return all(row[k] == v for k, v in self.conditions.items())`, `rows = [{"name": "Ada L.", "seats": 2, "paid_at": None}, {"name": "Ben", "seats": 12, "paid_at": 5}, {"name": "Cem", "seats": None, "paid_at": 9}]
names = lambda q: [r["name"][0] for r in rows if q.matches(r)]
assert names(Q(seats=2)) == ["A"] and names(Q(seats__gte=2)) == ["A", "B"] and names(Q(seats__lt=99)) == ["A", "B"]
assert names(Q(name__icontains="ada")) == ["A"] and names(Q(seats__in=[2, 12])) == ["A", "B"]
assert names(Q(paid_at__isnull=True)) == ["A"] and names(Q(paid_at__isnull=False)) == ["B", "C"]
a, b = Q(paid_at__isnull=True), Q(seats__gte=10)
assert names(a | b) == ["A", "B"] and names(a & b) == [] and names(a) == ["A"] and names(b) == ["B"]
assert names(~(a | b)) == ["C"] and names(~a & ~b) == ["C"]
assert names(Q()) == ["A", "B", "C"] and names(Q() | b) == ["B"] and names(b | Q()) == ["B"] and names(Q() & b) == ["B"]
query = Q()
for word in ("ada", "cem"): query |= Q(name__icontains=word)
assert names(query) == ["A", "C"]
assert names(Q(seats=None)) == [], "NULL is not equal to NULL"
try: Q(seats__around=3)
except ValueError: pass
else: raise AssertionError("unknown lookup")`, `TESTS = {
    "exact": lambda a, b: b is not None and a == b,
    "gte": lambda a, b: a >= b,
    "lt": lambda a, b: a < b,
    "in": lambda a, b: a in b,
    "icontains": lambda a, b: b.lower() in a.lower(),
}

class Q:
    def __init__(self, **conditions):
        tests = []
        for key, value in conditions.items():
            name, _, lookup = key.partition("__")
            lookup = lookup or "exact"
            if lookup == "isnull":
                tests.append(lambda row, n=name, v=value: (row[n] is None) == v)
            elif lookup in TESTS:
                tests.append(lambda row, n=name, v=value, t=TESTS[lookup]: row[n] is not None and t(row[n], v))
            else:
                raise ValueError(f"unknown lookup {lookup}")
        self.test = (lambda row: all(t(row) for t in tests)) if tests else None

    @classmethod
    def _make(cls, test):
        q = cls()
        q.test = test
        return q

    def matches(self, row):
        return self.test is None or self.test(row)

    def __and__(self, other):
        if self.test is None or other.test is None:
            return self._make(self.test or other.test)
        return self._make(lambda row: self.matches(row) and other.matches(row))

    def __or__(self, other):
        if self.test is None or other.test is None:
            return self._make(self.test or other.test)
        return self._make(lambda row: self.matches(row) or other.matches(row))

    def __invert__(self):
        return self._make(lambda row: not self.matches(row))`],
  ["c", "The report without multiplied sums", "The `sqlite3` database has the tables `play (id, title)`, `show (id, play_id)`, `booking (show_id, seats, paid)` and `review (play_id, stars)`. Write `report(db)`: a list of tuples `(title, seats, paid_seats, reviews, average)` for **all** plays, sorted by seats downwards and then by title. `seats` is the sum of all booked seats, `paid_seats` that of the paid ones (`paid = 1`), `reviews` the number and `average` the average of stars rounded to one digit, `None` without reviews. Sums without bookings are 0. Use exactly one SELECT statement at the outside (subqueries are allowed).", `def report(db):
    return db.execute("""SELECT p.title, sum(b.seats), sum(b.seats * b.paid), count(r.stars), round(avg(r.stars), 1)
        FROM play p JOIN show s ON s.play_id = p.id JOIN booking b ON b.show_id = s.id JOIN review r ON r.play_id = p.id
        GROUP BY p.id""").fetchall()`, `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE play (id INTEGER PRIMARY KEY, title TEXT); CREATE TABLE show (id INTEGER PRIMARY KEY, play_id INTEGER);
CREATE TABLE booking (show_id INTEGER, seats INTEGER, paid INTEGER); CREATE TABLE review (play_id INTEGER, stars INTEGER);
INSERT INTO play VALUES (1, 'Hamlet'), (2, 'Faust'), (3, 'Medea'), (4, 'Antigone');
INSERT INTO show VALUES (1, 1), (2, 1), (3, 2), (4, 4);
INSERT INTO booking VALUES (1, 2, 1), (1, 2, 0), (2, 5, 1), (3, 1, 0);
INSERT INTO review VALUES (1, 5), (1, 4), (1, 4), (3, 2);""")
sent = []
db.set_trace_callback(sent.append)
got = report(db)
db.set_trace_callback(None)
assert got == [("Hamlet", 9, 7, 3, 4.3), ("Faust", 1, 0, 0, None), ("Antigone", 0, 0, 0, None), ("Medea", 0, 0, 1, 2.0)], got
assert len([s for s in sent if not s.startswith("--")]) == 1, "one statement"`, `def report(db):
    return db.execute("""
        WITH sold AS (
            SELECT s.play_id, sum(b.seats) AS seats, sum(b.seats * b.paid) AS paid
            FROM show s JOIN booking b ON b.show_id = s.id GROUP BY s.play_id
        ), stars AS (
            SELECT play_id, count(*) AS n, round(avg(stars), 1) AS average FROM review GROUP BY play_id
        )
        SELECT p.title, coalesce(sold.seats, 0) AS seats, coalesce(sold.paid, 0), coalesce(stars.n, 0), stars.average
        FROM play p LEFT JOIN sold ON sold.play_id = p.id LEFT JOIN stars ON stars.play_id = p.id
        ORDER BY seats DESC, p.title""").fetchall()`],
],
/* == end django-orm-queries == */
/* == django-transactions == */
'django-transactions': [
  ["m", "When does `transaction.atomic()` send a ROLLBACK?", ["When a `save()` returns `None`","When an exception leaves the block","When an exception is raised and caught within the block","At every nested block"], 1, "Django sees only the exceptions that get out. So `try` belongs outside."],
  ["m", "What is **not** undone by a rollback?", ["Rows created in the block","Changes by `update()`","Deleted rows","The new values in your Python objects"], 3, "`show.sold` in memory stays as it was set. Load it again with `refresh_from_db()`."],
  ["m", "What does Django do without any `atomic`?", ["Each query is committed at once","Each view is one transaction","Nothing is stored before `commit()`","Each model has its own transaction"], 0, "That is autocommit. Only `ATOMIC_REQUESTS` would wrap each view."],
  ["m", "What is an `atomic` block within another one?", ["A second, independent transaction","An error","A savepoint in the same transaction","Without any effect"], 2, "If it fails and the exception is caught outside of it, the outer transaction goes on."],
  ["m", "The inner block has ended well, then the outer one fails. What is stored?", ["The work of the inner block","Nothing","Everything up to the exception","Only the savepoints"], 1, "Only the outermost block commits."],
  ["m", "What does `atomic(durable=True)` guarantee?", ["That the data survive a loss of power","That no savepoints are made","That nobody else can write","That the block is the outermost one, otherwise there is a `RuntimeError`"], 3, "So at the end of the block the work is really committed."],
  ["m", "Why does a mail not belong directly into the block?", ["The block can still be rolled back, and the mail cannot","Mails need a transaction of their own","`send_mail` closes the connection","Django forbids it"], 0, "`on_commit` waits until the booking is certain."],
  ["m", "A Celery task starts within the block and reports `DoesNotExist`. Why?", ["The task has too few rights","The number is wrong","The worker is faster than the COMMIT and does not see the row yet","Celery needs `select_for_update`"], 2, "Start it by `transaction.on_commit(partial(task.delay, pk))`."],
  ["m", "What happens to `on_commit` functions after a rollback?", ["They are called with an error","They are thrown away","They wait for the next transaction","They are called anyway"], 1, "They were tied to this commit, and it never came."],
  ["m", "Ada and Ben both run `get`, `sold += 1`, `save` in an `atomic` of their own. What can happen?", ["One of them gets an `IntegrityError`","The second one waits at `get`","Nothing, `atomic` protects them","The counter goes up by only one"], 3, "The lost update: both calculated with the same old value."],
  ["m", "What does `select_for_update()` do?", ["It locks the rows read until the end of the transaction","It locks the whole table for reading","It writes the row immediately","It checks a version number"], 0, "Whoever asks for the same row in the same way waits and then sees the new value."],
  ["m", "`select_for_update()` is evaluated without `atomic` on PostgreSQL. What happens?", ["The lock holds until the end of the request","It is ignored","`TransactionManagementError`","The row stays locked for ever"], 2, "In autocommit the lock would be gone at once, so Django refuses."],
  ["m", "What does `filter(pk=7, sold__lt=F(\"seats\")).update(sold=F(\"sold\") + 1)` return if the show is sold out?", ["`None`","`0`","`False`","An `IntegrityError`"], 1, "The number of rows changed. Whoever ignores it sells too much."],
  ["m", "What does `skip_locked=True` give you?", ["Rows without any lock","An error instead of waiting","Faster writing","Only rows that nobody else is holding, good for a job queue"], 3, "Each worker then takes a different row."],
  ["m", "How do you avoid deadlocks between several rows?", ["Everybody locks them in the same order, for example by primary key","With a longer timeout","With `durable=True`","By more savepoints"], 0, "Then nobody can hold what the other needs first."],
  ["m", "Why should no HTTP request run within `atomic`?", ["It would be rolled back","`requests` is not thread-safe","Locks and the connection are held as long as the other server takes","Django closes the block after a second"], 2, "One slow payment service could block the whole booking."],
  ["m", "`ATOMIC_REQUESTS` is on. A view catches its exception and returns status 400. What about the writes before?", ["They are rolled back because of the 400","They are committed","They wait for the next request","They cause a `RuntimeError`"], 1, "Django looks at exceptions and not at the status code."],
  ["m", "Where does a `post_save` receiver run?", ["In a background thread","After the COMMIT","In a Celery worker","In the middle of `save()`, in the same thread and transaction"], 3, "If it is slow or fails, `save()` is slow or fails."],
  ["m", "Which of these sends `post_save`?", ["`Booking.objects.create(…)`","`Booking.objects.bulk_create(…)`","`Booking.objects.filter(…).update(…)`","`Booking.objects.bulk_update(…)`"], 0, "`create` calls `save()`. The others go to the database directly."],
  ["m", "How do you use a transaction in an async view with Django 6.1?", ["`async with transaction.atomic():`","`await transaction.aatomic()`","The whole block in a synchronous function, called by `sync_to_async`","Not at all"], 2, "A block must run on one connection in one thread, and there is no async form of it."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE t (n INTEGER)")
db.execute("BEGIN"); db.execute("INSERT INTO t VALUES (1)")
db.execute("SAVEPOINT a"); db.execute("INSERT INTO t VALUES (2)")
db.execute("ROLLBACK TO a"); db.execute("INSERT INTO t VALUES (3)")
db.execute("COMMIT")
print([n for n, in db.execute("SELECT n FROM t")])`, ["[1, 2, 3]","[1, 3]","[3]","[1]"], 1, "Only what came after the savepoint was undone."],
  ["o", `stock = {"sold": 0}
ada = dict(stock)
ben = dict(stock)
for person in (ada, ben):
    person["sold"] += 1
    stock.update(person)
print(stock["sold"])`, ["0","1","2","3"], 1, "Both started from a copy with 0. That is what happens with `get` and `save`."],
  ["o", `waiting = []
for name in ("Ada", "Ben"):
    waiting.append(lambda: name)
print([f() for f in waiting])`, ["['Ada', 'Ben']","['Ada', 'Ada']","['Ben', 'Ben']","NameError"], 2, "The lambda looks the name up only when it is called, after the loop. For on_commit take partial."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE show (sold INTEGER, seats INTEGER)")
db.execute("INSERT INTO show VALUES (1, 2)")
take = lambda: db.execute("UPDATE show SET sold = sold + 1 WHERE sold < seats").rowcount
print(take(), take(), db.execute("SELECT sold FROM show").fetchone()[0])`, ["1 1 3","1 1 2","1 0 2","2 2 2"], 2, "The second UPDATE finds no row any more. Zero rows means sold out."],
  ["o", `from contextlib import contextmanager
log = []
@contextmanager
def atomic():
    log.append("BEGIN")
    try: yield
    except BaseException: log.append("ROLLBACK"); raise
    else: log.append("COMMIT")

with atomic():
    try: 1 / 0
    except ZeroDivisionError: pass
try:
    with atomic(): 1 / 0
except ZeroDivisionError: pass
print(log)`, ["['BEGIN', 'COMMIT', 'BEGIN', 'ROLLBACK']","['BEGIN', 'ROLLBACK', 'BEGIN', 'ROLLBACK']","['BEGIN', 'ROLLBACK', 'BEGIN', 'COMMIT']","['BEGIN', 'COMMIT', 'BEGIN', 'COMMIT']"], 0, "An exception caught inside is invisible to the block, so it commits."],
  ["o", `rows = {7: {"title": "Hamlet", "version": 3}}
def save(pk, version, title):
    row = rows[pk]
    if row["version"] != version: return 0
    row.update(title=title, version=version + 1)
    return 1

print(save(7, 3, "Faust"), save(7, 3, "Medea"), rows[7]["title"])`, ["1 1 Medea","1 0 Faust","0 1 Medea","1 0 Hamlet"], 1, "Optimistic locking: the second one still had version 3 and must look again."],
  ["o", `receivers = []
def save(name, log):
    log.append(f"save {name}")
    for r in receivers: r(name, log)
    log.append("done")

receivers.append(lambda name, log: log.append(f"mail {name}"))
log = []
save("Ada", log)
print(log)`, ["['save Ada', 'done', 'mail Ada']","['mail Ada', 'save Ada', 'done']","['save Ada', 'mail Ada', 'done']","['save Ada', 'done']"], 2, "A signal is only a list of functions that are called in the middle of save."],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db import transaction
class Booking(models.Model): name = models.CharField(max_length=9)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
def show(x): print(x, end=" ")
with transaction.atomic():
    transaction.on_commit(lambda: show("mail"))
    with transaction.atomic(): transaction.on_commit(lambda: show("task"))
    show("end")
transaction.on_commit(lambda: show("now"))`, ["mail task end now","end mail task now","task end mail now","end mail task"], 1, "Everything waits for the outermost commit, in order. Without a transaction the function runs at once.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db import transaction
class Show(models.Model): sold = models.IntegerField(default=0)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
show = Show.objects.create()
try:
    with transaction.atomic():
        show.sold = 5; show.save(); raise ValueError
except ValueError: pass
print(show.sold, end=" ")
show.refresh_from_db()
print(show.sold)`, ["0 0","5 5","5 0","0 5"], 2, "The database went back, the object did not.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models.signals import post_save
class Booking(models.Model): name = models.CharField(max_length=9)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
heard = []
def listen(instance, created, **kw): heard.append(created)
post_save.connect(listen, sender=Booking)
b = Booking.objects.create(name="Ada")
b.save()
Booking.objects.bulk_create([Booking(name="Ben")])
Booking.objects.update(name="Cem")
print(heard)`, ["[True, True, True]","[True, False, True, False]","[True, False]","[True]"], 2, "create and save send the signal, bulk_create and update do not.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db import IntegrityError, transaction
class Booking(models.Model): name = models.CharField(max_length=9, unique=True)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
with transaction.atomic():
    for name in ("Ada", "Ada", "Ben"):
        try:
            with transaction.atomic(): Booking.objects.create(name=name)
        except IntegrityError: print("double", end=" ")
print(Booking.objects.count())`, ["double 0","double 1","double 2","double 3"], 2, "The inner block is a savepoint, so only the double is undone.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models import F
class Show(models.Model): sold = models.IntegerField(default=0); seats = models.IntegerField(default=2)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
show = Show.objects.create()
free = Show.objects.filter(pk=show.pk, sold__lt=F("seats"))
print([free.update(sold=F("sold") + 1) for _ in range(4)], show.sold)`, ["[1, 2, 0, 0] 2","[1, 1, 0, 0] 0","[1, 1, 0, 0] 2","[1, 1, 1, 1] 4"], 1, "The queryset may be used again, update always asks the database. The object in memory still has 0.", {"lib":"Django 6.1"}],
  ["t", "What does `transaction.atomic()` do, and what should you pay attention to?", "It opens a transaction, commits at a normal end and rolls back if an exception leaves the block. Nested blocks become savepoints, and only the outermost one commits. I catch exceptions outside the block, because an error caught inside either leaves a broken transaction or commits half of the work. Python objects keep their changed values after a rollback. Mails, tasks and webhooks go into on_commit, and I keep the block short, since locks are held until its end."],
  ["t", "Two users buy the last ticket at the same moment. How do you prevent overselling?", "atomic alone is not enough, since both can read the old value. Either I lock the row with select_for_update inside atomic, check in Python and write; the second user waits and then sees the new number. Or I let the database decide with one conditional UPDATE, filter with sold less than seats and update with F, and check the number of changed rows. In addition I set a CheckConstraint, so that no other place in the code can oversell. I test it with two threads on the real database."],
  ["t", "What is `on_commit` for, and what are its limits?", "It registers a function that Django calls after the outermost transaction was committed; after a rollback it is dropped. So a mail or a Celery task never refers to a row that does not exist or is not visible yet. The limits: the function runs outside of the transaction, so if it fails, the data stay stored. If the process dies between commit and call, the call is lost. For messages that must arrive I write them into an outbox table in the same transaction and let a worker send them."],
  ["t", "Compare pessimistic and optimistic locking in Django.", "Pessimistic means select_for_update: I hold the row while I check and write, others wait. It fits short transactions with much competition, such as selling seats. Optimistic means a version column and an update with filter on pk and the old version; zero rows means that somebody else was quicker, and I report a conflict or try again. It fits forms that are open for minutes and rows with little competition, since no lock is held while a human being thinks."],
  ["t", "How do deadlocks arise, and what do you do against them?", "Two transactions each hold a lock that the other one needs, for instance because they lock the same two rows in a different order. The database recognises it and aborts one of them with an error. I prevent it by locking in a fixed order, usually by primary key, by locking as few rows as possible and by keeping transactions short. Since it can still happen, I repeat the whole transaction a few times with a small pause, which requires that nothing outside has been done yet."],
  ["t", "Is `ATOMIC_REQUESTS` a good idea?", "It is simple and prevents half-finished work in small projects. But each request then has a transaction, also the reading ones, and locks are held until the view is finished, including slow calls to other services. A view that catches an exception and answers with an error status commits nevertheless. It does not work with async views. I prefer atomic in the service function, because there it is clear which writes belong together, and it also holds for commands and tasks."],
  ["t", "When would you use Django signals, and when not?", "I use them to react to models that I cannot change, such as those of a foreign package, or if a reusable app wants to offer a hook. Within my own project I avoid them, because the flow becomes invisible: a create triggers mails and counters elsewhere. They run synchronously in the same transaction, they are not sent by update, bulk_create and bulk_update, and tests have side effects. An explicit service function shows all steps in one place."],
  ["t", "How do you test code with `on_commit`?", "TestCase wraps each test in a transaction that is rolled back, so the commit never happens and the functions are not called. With self.captureOnCommitCallbacks(execute=True) I collect them and let them run at the end of the with block, and I can also check how many there were. TransactionTestCase really commits and empties the tables afterwards; it is slower and I need it only for real concurrency with threads or for testing locks."],
  ["t", "How do you handle transactions in async Django code?", "Up to 6.1 there is no asynchronous atomic. The async methods of the ORM such as acreate run each on its own in autocommit. So I put everything that belongs together into a synchronous function with atomic and call it as a whole with sync_to_async, which runs it in one thread on one connection. Splitting the block over several awaits would not work, since a transaction is tied to the connection of its thread. The service layer makes this easy."],
  ["t", "A payment service must be called at a booking. How do you arrange this with transactions?", "I do not call it within the block, because locks would be held during the call, and a payment cannot be rolled back. First transaction: reserve the seat with the state pending and a time limit. Then call the service outside, with an idempotency key, so that a repetition does not charge twice. Second transaction: set the state to paid, or release the seat. A regular job looks for reservations that have stayed pending and asks the service for their state."],
  ["c", "A transaction for a dictionary", "Write the class `Store` with `data` (a dict), `on_commit(func)` and `atomic(durable=False)`, a context manager. A block that is left by an exception restores the state at its beginning (**deep**, nested lists too) and passes the exception on; `data` stays the **same** dict object. Nested blocks work like savepoints. Functions of `on_commit` run after the end of the outermost block, in order; those registered in a failed block are dropped. Outside of any block they run at once. If one of them raises, the exception is passed on, the rest is dropped, and the data stay stored. A function may itself open a new block. `durable=True` within another block raises `RuntimeError` before anything is changed.", `from contextlib import contextmanager

class Store:
    def __init__(self): self.data = {}
    def on_commit(self, func): func()
    @contextmanager
    def atomic(self, durable=False):
        old = self.data
        try: yield
        except Exception: self.data = old`, `s, log = Store(), []
same = s.data
with s.atomic():
    s.data["a"] = [1]; s.on_commit(lambda: log.append("A"))
    try:
        with s.atomic():
            s.data["a"].append(2); s.data["b"] = 1; s.on_commit(lambda: log.append("lost")); raise KeyError
    except KeyError: pass
    assert s.data == {"a": [1]} and log == [], s.data
    with s.atomic(): s.on_commit(lambda: log.append("B"))
    assert log == []
assert log == ["A", "B"] and s.data is same
try:
    with s.atomic(): s.data.clear(); s.on_commit(lambda: log.append("no")); raise ValueError
except ValueError: pass
else: raise AssertionError("the exception must get out")
assert s.data == {"a": [1]} and s.data is same and log == ["A", "B"]
s.on_commit(lambda: log.append("now")); assert log[-1] == "now"
try:
    with s.atomic():
        with s.atomic(durable=True): pass
except RuntimeError: pass
else: raise AssertionError("durable")
def again():
    with s.atomic(durable=True): s.data["c"] = 3; s.on_commit(lambda: log.append("inner"))
    log.append("outer")
with s.atomic(): s.on_commit(again)
assert s.data["c"] == 3 and log[-2:] == ["inner", "outer"], log
def bad(): raise OSError
try:
    with s.atomic(): s.data["d"] = 4; s.on_commit(bad); s.on_commit(lambda: log.append("never"))
except OSError: pass
else: raise AssertionError("must be passed on")
assert s.data["d"] == 4 and "never" not in log
with s.atomic(): pass
assert "never" not in log`, `from contextlib import contextmanager
from copy import deepcopy

class Store:
    def __init__(self): self.data, self._depth, self._waiting = {}, 0, []

    def on_commit(self, func):
        if self._depth: self._waiting.append(func)
        else: func()

    @contextmanager
    def atomic(self, durable=False):
        if durable and self._depth:
            raise RuntimeError("a durable block must be the outermost one")
        old, mark = deepcopy(self.data), len(self._waiting)
        self._depth += 1
        try:
            yield
        except BaseException:
            self._depth -= 1
            self.data.clear(); self.data.update(old)
            del self._waiting[mark:]
            raise
        self._depth -= 1
        if not self._depth:
            ready, self._waiting = self._waiting, []
            for func in ready: func()`],
  ["c", "The last seats", "Write `book(db, show_id, name, seats=1)` for an `sqlite3` connection in autocommit mode (`isolation_level=None`). Tables: `show(id, seats, sold)` and `booking(show_id, name, n)`, with a unique pair `(show_id, name)`. It takes `seats` places at once or none, and enters the booking. Results: `\"booked\"`, `\"sold out\"`, `\"double\"` (this person already has a booking there; then nothing changes) or `\"unknown\"` (no such show). A person who already has a booking gets `\"double\"` even if the show is sold out. `seats` below 1 raises `ValueError`. Decide with a conditional UPDATE, so that nothing read earlier is trusted. After each call no transaction may be open, not even after an unexpected exception, which is passed on.", `def book(db, show_id, name, seats=1):
    total, sold = db.execute("SELECT seats, sold FROM show WHERE id = ?", (show_id,)).fetchone()
    if sold + seats > total: return "sold out"
    db.execute("INSERT INTO booking VALUES (?, ?, ?)", (show_id, name, seats))
    db.execute("UPDATE show SET sold = ? WHERE id = ?", (sold + seats, show_id))
    return "booked"`, `import sqlite3
def new():
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.executescript("CREATE TABLE show (id INTEGER PRIMARY KEY, seats INTEGER, sold INTEGER); CREATE TABLE booking (show_id INTEGER, name TEXT, n INTEGER, UNIQUE (show_id, name)); INSERT INTO show VALUES (1, 4, 0), (2, 1, 0);")
    return db
db = new()
sold = lambda i=1: db.execute("SELECT sold FROM show WHERE id = ?", (i,)).fetchone()[0]
assert book(db, 1, "Ada", 3) == "booked" and sold() == 3
assert book(db, 1, "Ben", 2) == "sold out" and sold() == 3
assert book(db, 1, "Ada") == "double" and sold() == 3 and not db.in_transaction
assert book(db, 1, "Ben") == "booked" and sold() == 4
assert book(db, 1, "Ada") == "double", "double comes before sold out"
assert book(db, 1, "Cem") == "sold out" and book(db, 9, "Ada") == "unknown"
assert book(db, 2, "Ada") == "booked" and sold(2) == 1
assert db.execute("SELECT show_id, name, n FROM booking ORDER BY 1, 2").fetchall() == [(1, "Ada", 3), (1, "Ben", 1), (2, "Ada", 1)]
assert not db.in_transaction
for n in (0, -1):
    try: book(db, 1, "Eva", n)
    except ValueError: pass
    else: raise AssertionError(n)
db = new(); db.executescript("CREATE TRIGGER t BEFORE INSERT ON booking BEGIN SELECT RAISE(ABORT, 'disk full'); END;")
try: book(db, 1, "Ada")
except sqlite3.Error: pass
else: raise AssertionError("an unexpected error must be passed on")
assert sold() == 0 and not db.in_transaction, "rolled back"`, `def book(db, show_id, name, seats=1):
    if seats < 1:
        raise ValueError("at least one seat")
    db.execute("BEGIN IMMEDIATE")
    result = None
    try:
        if db.execute("SELECT 1 FROM booking WHERE show_id = ? AND name = ?", (show_id, name)).fetchone():
            result = "double"
        elif db.execute("UPDATE show SET sold = sold + ? WHERE id = ? AND sold + ? <= seats", (seats, show_id, seats)).rowcount:
            db.execute("INSERT INTO booking VALUES (?, ?, ?)", (show_id, name, seats))
            result = "booked"
        else:
            known = db.execute("SELECT 1 FROM show WHERE id = ?", (show_id,)).fetchone()
            result = "sold out" if known else "unknown"
    finally:
        db.execute("COMMIT" if result == "booked" else "ROLLBACK")
    return result`],
  ["c", "Who waits for whom?", "Write `deadlock(steps)`. `steps` is a list of `(who, action, row)` in the order of time: `(\"Ada\", \"lock\", 3)` or `(\"Ada\", \"commit\", None)`. A lock on a free row is granted at once; the owner may ask again for his own row. Otherwise the person waits; when the row becomes free by a commit, it goes to the one who has waited longest. Steps of a person who is waiting are postponed and carried out in order as soon as the lock is granted. Return the list of the persons in the circle as soon as a circle of waiting arises: begin with the one whose request closed it, then the one he waits for, and so on. Return `None` if no circle arises.", `def deadlock(steps):
    owner = {}
    for who, action, row in steps:
        if action == "lock":
            if owner.get(row, who) != who: return [who, owner[row]]
            owner[row] = who
        else:
            owner = {r: w for r, w in owner.items() if w != who}
    return None`, `L = lambda who, row: (who, "lock", row)
C = lambda who: (who, "commit", None)
assert deadlock([L("Ada", 3), L("Ben", 7), L("Ada", 7), L("Ben", 3)]) == ["Ben", "Ada"]
assert deadlock([L("Ada", 3), L("Ben", 3), L("Ada", 7), C("Ada"), L("Ben", 7), C("Ben")]) is None, "waiting alone is no deadlock"
assert deadlock([L("a", 1), L("b", 2), L("c", 3), L("a", 2), L("b", 3), L("c", 1)]) == ["c", "a", "b"]
assert deadlock([L("a", 1), L("a", 1), C("a"), L("b", 1)]) is None and deadlock([]) is None
assert deadlock([L("a", 1), L("b", 1), L("b", 2), L("c", 2), L("c", 1), C("a")]) is not None, "b gets 1 first, then waits for 2 of c, who waits for 1"
assert deadlock([L("a", 1), L("b", 1), L("b", 2), L("c", 2), L("c", 1), C("a")]) == ["b", "c"]
assert deadlock([L("a", 1), L("b", 1), C("b"), L("c", 1), C("a"), L("a", 1)]) is None`, `from collections import defaultdict, deque

def deadlock(steps):
    owner, queue, wants, later = {}, defaultdict(deque), {}, defaultdict(deque)
    todo = deque(steps)
    while todo:
        who, action, row = todo.popleft()
        if who in wants:
            later[who].append((who, action, row))
        elif action == "lock":
            if owner.setdefault(row, who) == who:
                continue
            queue[row].append(who); wants[who] = row
            circle, at = [who], owner[row]
            while at != who and at in wants:
                circle.append(at); at = owner[wants[at]]
            if at == who:
                return circle
        else:
            woken = []
            for r in [r for r, w in owner.items() if w == who]:
                del owner[r]
                if queue[r]:
                    nxt = queue[r].popleft()
                    owner[r] = nxt; del wants[nxt]
                    woken.extend(later.pop(nxt, ()))
            todo.extendleft(reversed(woken))
    return None`],
],
/* == end django-transactions == */
/* == django-views-urls == */
'django-views-urls': [
  ["m", "Two patterns fit an address. Which view is called?", ["The one with the longer pattern","The one that stands first in the list","Both, one after the other","None, Django raises an error at the start"], 1, "So special patterns such as `shows/new/` come before general ones."],
  ["m", "What does `<int:pk>` in a pattern do?", ["It accepts only digits and hands an `int` to the view","It fetches the object with this number","It converts every text into a number","It checks whether the number is in the database"], 0, "With `/shows/abc/` the pattern does not fit, and the answer is 404."],
  ["m", "Why should you use `reverse(\"show-detail\", args=[7])` and not write `/shows/7/`?", ["It is faster","Otherwise CSRF does not work","If the address changes, you change only the pattern","`redirect` accepts no texts"], 2, "And a wrong name is noticed at once by `NoReverseMatch`."],
  ["m", "Where do you need `reverse_lazy`?", ["In every template","In async views","For addresses with parameters","In attributes of a class, which are read while the URLs are still being loaded"], 3, "For example `success_url` of a CreateView."],
  ["m", "What does a view return?", ["An `HttpResponse`, or an object of a class derived from it","A dictionary","The name of a template","Nothing, it writes to the socket"], 0, "`render`, `redirect` and `JsonResponse` create such objects."],
  ["m", "Why do you redirect after a successful POST?", ["Since a POST may contain no HTML","So that F5 repeats only a GET and not the booking","Because of the CSRF token","It saves a query"], 1, "POST, redirect, GET."],
  ["m", "What does `@require_POST` answer to a GET?", ["400","403","404","405, with the header `Allow: POST`"], 3, "The address exists, only the method is not allowed."],
  ["m", "What does `get_object_or_404(Show, pk=99)` do if there is no such show?", ["It returns `None`","It returns a 404 response","It raises `Http404`, and Django makes a 404 page out of it","It creates the show"], 2, "So the lines behind it may rely on the object."],
  ["m", "`request.GET[\"page\"]` contains which type?", ["Always `str`","`int`, if it consists of digits","`list`","`bytes`"], 0, "`int(\"abc\")` would be a 500. Check input, best with a form."],
  ["m", "What does `ShowView.as_view()` return?", ["An object of the class","A response","A function that creates a new object for each request","The class itself"], 2, "The URL pattern expects a function."],
  ["m", "A view class contains `seen = []` as a class attribute, and `get` appends to it. What is the consequence?", ["The list is empty at each request","All visitors share the list","An error at `as_view()`","Each visitor has a list of their own"], 1, "The objects are new per request, but the class is there only once per process."],
  ["m", "Which method of a class-based view chooses between `get` and `post`?", ["`setup`","`as_view`","`render_to_response`","`dispatch`"], 3, "If the method is missing, `dispatch` answers 405."],
  ["m", "A `ListView` should show only the bookings of the visitor. What do you override?", ["`get_queryset`","`get`","`get_context_data`","`template_name`"], 0, "There you filter by `self.request.user`."],
  ["m", "Where does the additional data for the template go in a generic view?", ["Into `form_valid`","Into `get_queryset`","Into `get_context_data`, with `super()`","Into `as_view`"], 2, "Without `super()` `object_list` and `page_obj` would be missing."],
  ["m", "In which order do you write mixins?", ["The order does not matter","The view first, then the mixins","Alphabetically","The mixins on the left, the view on the right"], 3, "Python asks from left to right, and the login must be checked first."],
  ["m", "What does `LoginRequiredMiddleware` (since Django 5.1) change?", ["All views demand a login, unless they are marked `@login_not_required`","It logs visitors in automatically","It replaces the password by a token","It checks permissions per object"], 0, "So a forgotten mixin no longer opens a page."],
  ["m", "When does an `async def` view pay off?", ["Whenever the page shows data from the database","When it waits for several other services, or streams an answer","For long calculations","Always, it is faster"], 1, "While waiting the process serves others."],
  ["m", "What happens with `Show.objects.get(pk=1)` in an async view?", ["It works, but slowly","It returns a coroutine","It is moved to a thread automatically","`SynchronousOnlyOperation` is raised"], 3, "Write `await Show.objects.aget(pk=1)`."],
  ["m", "What does `time.sleep(1)` do in an async view?", ["It stops the whole loop, all other visitors wait along","Only this one visitor waits","It raises `SynchronousOnlyOperation`","Nothing, it is ignored"], 0, "Use `await asyncio.sleep(1)`."],
  ["m", "You have overridden five methods of a `CreateView`. What is advisable?", ["Add another mixin","Write a metaclass","Write the view as a function or a plain `View`","Override `as_view` too"], 2, "Generic views are good for the ordinary cases only."],
  ["o", `import re
patterns = [("search", r"shows/(?P<name>[-\\w]+)/"), ("new", r"shows/new/"), ("detail", r"shows/(?P<pk>\\d+)/")]
def find(url): return next((n for n, p in patterns if re.fullmatch(p, url)), None)
print(find("shows/new/"), find("shows/7/"), find("shows/"))`, ["new detail None","search search None","new detail search","search detail None"], 1, "The general pattern stands first and swallows everything."],
  ["o", `class View:
    seen = []
    def __init__(self): self.own = []
    def get(self, who): self.seen.append(who); self.own.append(who); return len(self.seen), len(self.own)

def view(who): return View().get(who)
print(view("Ada"), view("Ben"))`, ["(1, 1) (1, 1)","(1, 1) (2, 2)","(1, 1) (2, 1)","(2, 1) (2, 1)"], 2, "The class attribute is shared, the attribute of the object is new for every request."],
  ["o", `class View:
    def dispatch(self): return "page"
class Login:
    def dispatch(self): return "login"
class A(Login, View): pass
class B(View, Login): pass
print(A().dispatch(), B().dispatch())`, ["login page","login login","page login","page page"], 0, "The class on the left is asked first. In B the login is never asked."],
  ["o", `class View:
    def dispatch(self, user): return f"page for {user}"
class Login:
    def dispatch(self, user): return super().dispatch(user) if user else "302"
class Staff:
    def dispatch(self, user): return super().dispatch(user) if user == "Ada" else "403"
class Report(Login, Staff, View): pass
print([Report().dispatch(u) for u in (None, "Ben", "Ada")])`, ["['403', '403', 'page for Ada']","['302', 'page for Ben', 'page for Ada']","['302', '403', 'page for Ada']","['302', '302', 'page for Ada']"], 2, "One after the other: login, then rights, then the view."],
  ["o", `class View:
    def dispatch(self, method):
        handler = getattr(self, method.lower(), None)
        return handler() if handler else 405
class Show(View):
    def get(self): return 200

print(Show().dispatch("GET"), Show().dispatch("POST"))`, ["200 404","200 405","200 None","200 200"], 1, "A missing method gives “method not allowed”, not “not found”."],
  ["o", `import asyncio
order = []
async def ask(name, seconds):
    await asyncio.sleep(seconds); order.append(name); return name

async def view(): return await asyncio.gather(ask("weather", .02), ask("trains", .01))
print(asyncio.run(view()), order)`, ["['trains', 'weather'] ['trains', 'weather']","['weather', 'trains'] ['weather', 'trains']","['weather', 'trains'] ['trains', 'weather']","['trains', 'weather'] ['weather', 'trains']"], 2, "gather keeps the order of its arguments, whoever is ready first."],
  ["o", `from urllib.parse import parse_qs
q = parse_qs("tag=drama&page=2&tag=new")
print(q["tag"], q["page"][0] + "1")`, ["['drama', 'new'] 21","['drama', 'new'] 3","new 21","['new'] 3"], 0, "Everything behind the question mark is text, and a name may occur several times."],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, ROOT_URLCONF=__name__)
django.setup()
from django.db import connection, models
from django.urls import path, reverse
def v(request): pass
urlpatterns = [path("shows/<int:pk>/", v, name="detail"), path("shows/", v, name="list")]
print(reverse("detail", args=[7]), reverse("list", query={"q": "a b"}))`, ["shows/7/ shows/?q=a b","/shows/7/ /shows/?q=a+b","/shows/<int:pk>/ /shows/","/shows/7/ /shows/?q=a b"], 1, "`reverse` starts with a slash, and `query` encodes the values.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, ROOT_URLCONF=__name__)
django.setup()
from django.db import connection, models
from django.urls import Resolver404, path, resolve
def v(request, **kw): pass
urlpatterns = [path("<slug:name>/", v, name="search"), path("<int:pk>/", v, name="detail")]
def find(url):
    try: m = resolve(url); return m.url_name, m.kwargs
    except Resolver404: return "404"
print(find("/7/"), find("/a b/"))`, ["('detail', {'pk': 7}) 404","('search', {'name': 7}) 404","('search', {'name': '7'}) 404","('search', {'name': '7'}) ('search', {'name': 'a b'})"], 2, "A slug may consist of digits too, and it stands first. A blank fits neither.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.http import HttpResponse
from django.test import RequestFactory
from django.views import View
class Show(View):
    greeting = "Hello"
    def get(self, request, pk): return HttpResponse(f"{self.greeting} {pk}")
view = Show.as_view(greeting="Good evening")
r = RequestFactory()
print(view(r.get("/"), pk=7).content.decode(), view(r.options("/")).headers["Allow"])`, ["Hello 7 GET","Good evening 7 GET, POST","Good evening 7 GET, HEAD, OPTIONS","Hello 7 GET, HEAD, OPTIONS"], 2, "If there is a get, HEAD works too, and OPTIONS names what is allowed.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.http import Http404
from django.shortcuts import get_object_or_404
class Show(models.Model): title = models.CharField(max_length=9); public = models.BooleanField(default=True)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
Show.objects.create(title="Hamlet", public=False)
for source in (Show, Show.objects.filter(public=True)):
    try: print(get_object_or_404(source, pk=1).title, end=" ")
    except Http404 as e: print(e)`, ["Hamlet Hamlet","No Show matches the given query. No Show matches the given query.","Hamlet None","Hamlet No Show matches the given query."], 3, "A queryset may be handed over too, and then only its rows count.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
import json
from django.http import JsonResponse
print(json.loads(JsonResponse({"a": 1}).content), end=" ")
try: JsonResponse([1, 2])
except TypeError as e: print("TypeError", end=" ")
print(JsonResponse([1, 2], safe=False).content.decode())`, ["{'a': 1} [1, 2]","{'a': 1} TypeError [1, 2]","{\"a\": 1} TypeError [1, 2]","{'a': 1} TypeError TypeError"], 1, "For anything other than a dictionary `safe=False` is needed.", {"lib":"Django 6.1"}],
  ["t", "Describe the way of a request in Django from the address to the answer.", "The server hands the request to the handler, it goes through the middleware from top to bottom, for example sessions, CSRF and authentication. Then Django compares the path with urlpatterns from top to bottom; the first match gives the view and the converted values. The view checks method and rights, fetches data or calls a service and returns a response, often from a template. The response goes back through the middleware in the opposite order. If nothing matches, or Http404 is raised, a 404 comes out; an unexpected exception gives a 500."],
  ["t", "Function-based or class-based views: what do you prefer and why?", "Functions are my default, because the whole flow can be read from top to bottom and decorators are visible. For standard cases, lists with pages, detail pages and simple forms, generic class-based views save real work, and their hooks are known to everybody. If I had to override more than two or three methods, I return to a function, since the flow is then spread over many parent classes. What matters more: the view stays thin, the rules stand in services, and the team uses one style."],
  ["t", "What exactly happens at `View.as_view()`, and why is that important?", "as_view returns a function that the URL pattern can call. For each request this function creates a new object, sets request, args and kwargs, and calls dispatch, which chooses get, post and so on, or answers 405. The new object means that attributes on self belong to one request and are safe. Attributes of the class are shared by all requests in the process, so mutable ones such as lists are a mistake there. Arguments of as_view override only existing class attributes."],
  ["t", "Why does the order of mixins matter?", "Python looks for a method along the MRO, from left to right. LoginRequiredMixin has its own dispatch, checks the user and then calls super. If it stands on the left of the view, it is asked first. If it stands on the right, the dispatch of the view answers and never calls super, so the check never happens and the page is public without any error message. That is why I test each protected page without a login, and use LoginRequiredMiddleware in internal projects."],
  ["t", "How do you prevent a user from opening the data of others by changing the number in the address?", "I never fetch an object by its number alone. The queryset is limited to what the user may see, in get_queryset of a class-based view or by get_object_or_404 with a filtered queryset, for instance Booking.objects.filter(customer=request.user). A foreign number then gives 404, which does not even reveal that it exists. Hiding links or long random numbers is no protection. A test with a second user belongs to each such page. This hole is called IDOR, or broken object level authorisation."],
  ["t", "When do you write an async view in Django, and what do you have to watch out for?", "When the view mostly waits for things outside the database: several HTTP calls at once by gather, streaming from a language model, server-sent events. It needs an ASGI server and async middleware, otherwise Django switches to threads. In the view nothing may block: no requests, no time.sleep, no synchronous ORM calls, not even lazy relations, those raise SynchronousOnlyOperation. Transactions go as a whole into sync_to_async. For ordinary pages with database queries a synchronous view is simpler and just as fast."],
  ["t", "Which generic view methods do you override for which purpose?", "get_queryset decides which rows exist for this request; there I filter by user and add select_related. get_object is for unusual ways to find one object. get_context_data adds things for the template, always with super. In forms get_form_kwargs hands additional values such as the user to the form, form_valid does the work, where I call a service, and get_success_url says where to go. I rarely touch get, post or dispatch, since then most of the generic behaviour is lost."],
  ["t", "What is POST, redirect, GET, and which problem does it solve?", "After a successful POST the view answers with a redirect, status 302, to a page that is fetched by GET. If the user then reloads or goes back, the browser repeats only the harmless GET. If the view answered directly with a page, a reload would send the form again and create a second booking. If the form has errors, the page is shown directly with the messages, since nothing was changed. It does not protect against double clicks; for that a unique constraint or an idempotency key is needed."],
  ["t", "How do you test views?", "With the test client of Django, because it goes through URLs, middleware, view and template without a server. I use reverse for the address, check the status, assertContains for important content, assertRedirects after a POST and that the database has changed. For protected pages I test at least anonymous, wrong user and right user. assertNumQueries holds the number of queries for lists. The business rules themselves are tested at the service, directly and faster. For async views there is AsyncClient."],
  ["t", "What belongs into a view and what does not?", "Into the view belongs the translation between HTTP and the application: method, rights, reading the input through a form, choosing the status, template or redirect, messages. Business rules, calculations, transactions and sending of mails belong into services or model methods, queries with a name into querysets. Then a command, a task or an API can use the same rules, and I can test them without a request. A view that is longer than a screen is a sign that something has slipped in."],
  ["c", "A small router", "Write the class `Router` with `add(route, view, name=None)`, `resolve(path)` and `reverse(name, /, **kwargs)` (a parameter of a route may be called `name` too). Routes such as `\"shows/<int:pk>/\"` stand without a slash at the front, paths with one. Converters: `int` (only the digits 0–9, gives `int`), `str` (anything without a slash, at least one character, also the default for `<name>`), `slug` (letters a–z and A–Z, digits, `-`, `_`) and `path` (anything, at least one character). All other characters of a route are meant literally. `resolve` returns `(view, kwargs)` of the first fitting route, otherwise `None`. `reverse` builds the path; among several routes with this name the **last** one counts whose names are exactly those handed over and whose values fit the converters. Otherwise it raises `LookupError`.", `import re

class Router:
    def __init__(self): self.routes = []
    def add(self, route, view, name=None):
        self.routes.append((re.sub(r"<int:(\\w+)>", r"(?P<\\1>\\\\d+)", route), view, name, route))
    def resolve(self, path):
        for regex, view, *_ in self.routes:
            if m := re.match(regex, path[1:]): return view, m.groupdict()
    def reverse(self, name, /, **kwargs):
        for *_, n, route in self.routes:
            if n == name: return "/" + route`, `r = Router()
r.add("shows/new/", "new"); r.add("shows/<int:pk>/", "detail", "detail"); r.add("shows/<slug:name>/", "search", "search")
r.add("files/<path:rest>", "file", "file"); r.add("a.b/<x>/", "dot", "dot"); r.add("shows/<int:pk>/<slug:part>/", "part", "detail")
assert r.resolve("/shows/new/") == ("new", {}) and r.resolve("/shows/7/") == ("detail", {"pk": 7})
assert r.resolve("/shows/007/") == ("detail", {"pk": 7}) and r.resolve("/shows/hamlet-2/") == ("search", {"name": "hamlet-2"})
assert r.resolve("/shows/7") is None and r.resolve("/shows/7/x/y/") is None and r.resolve("/shows/7/\\n") is None
assert r.resolve("/shows/٣/") is None, "only the digits 0 to 9"
assert r.resolve("/files/a/b.txt") == ("file", {"rest": "a/b.txt"}) and r.resolve("/files/") is None
assert r.resolve("/a.b/c d/") == ("dot", {"x": "c d"}) and r.resolve("/axb/c/") is None
assert r.reverse("detail", pk=7) == "/shows/7/" and r.reverse("detail", pk=7, part="seats") == "/shows/7/seats/"
assert r.reverse("file", rest="a/b") == "/files/a/b"
for name, kw in (("nix", {}), ("detail", {}), ("detail", {"pk": "x"}), ("detail", {"pk": 1, "q": 2}), ("search", {"name": "a b"}), ("dot", {"x": "a/b"})):
    try: r.reverse(name, **kw)
    except LookupError: pass
    else: raise AssertionError((name, kw))
r.add("evenings/<int:pk>/", "detail", "detail"); assert r.reverse("detail", pk=7) == "/evenings/7/", "the last one counts"`, `import re

KINDS = {"int": ("[0-9]+", int), "str": ("[^/]+", str), "slug": ("[-a-zA-Z0-9_]+", str), "path": ("(?s:.+)", str)}

class Router:
    def __init__(self): self.routes = []

    def add(self, route, view, name=None):
        parts, regex = [], ""
        for i, piece in enumerate(re.split(r"<([^>]+)>", route)):
            if i % 2:
                kind, _, key = piece.rpartition(":")
                kind = kind or "str"
                parts.append((key, kind)); regex += f"(?P<{key}>{KINDS[kind][0]})"
            else:
                parts.append(piece); regex += re.escape(piece)
        self.routes.append((re.compile(regex), parts, view, name))

    def resolve(self, path):
        for regex, parts, view, _ in self.routes:
            if path.startswith("/") and (m := regex.fullmatch(path[1:])):
                kinds = dict(p for p in parts if isinstance(p, tuple))
                return view, {k: KINDS[kinds[k]][1](v) for k, v in m.groupdict().items()}
        return None

    def reverse(self, name, /, **kwargs):
        for _, parts, _, own in reversed(self.routes):
            kinds = dict(p for p in parts if isinstance(p, tuple))
            if own == name and kinds.keys() == kwargs.keys() and all(re.fullmatch(KINDS[k][0], str(kwargs[n])) for n, k in kinds.items()):
                return "/" + "".join(p if isinstance(p, str) else str(kwargs[p[0]]) for p in parts)
        raise LookupError(name)`],
  ["c", "Class-based views", "Write the class `View`. A subclass defines methods `get`, `post`, `put` or `delete` with `(self, request, **kwargs)`; `request` is a dict with `\"method\"`. `as_view(**options)` returns a function `view(request, **kwargs)` that creates a new object for each request, sets the options, `self.request` and `self.kwargs` on it and calls `self.dispatch(request, **kwargs)`. Options must already exist as attributes of the class and may not be names of HTTP methods, otherwise `TypeError`, already at `as_view`. `dispatch` calls the method that fits. `HEAD` uses `get`, if there is no `head`, but gives back an empty body. `OPTIONS` gives `(204, allowed)`. If a method is missing, or not one of the six known ones, the result is `(405, allowed)`. `allowed` is the sorted list of the possible methods in capitals, with `HEAD` if there is a `get`, and always with `OPTIONS`. Handlers return `(status, body)`. The function has the attribute `view_class`.", `class View:
    @classmethod
    def as_view(cls, **options):
        self = cls()
        self.__dict__.update(options)
        def view(request, **kwargs):
            return getattr(self, request["method"].lower())(request, **kwargs)
        return view`, `class Show(View):
    title, count = "Hamlet", 0
    def get(self, request, pk=0):
        self.count += 1
        return 200, f"{self.title} {pk} {self.count} {self.kwargs} {self.request is request}"
    def post(self, request, **kw): return 302, "/"
    def secret(self, request): return 200, "secret"
R = lambda m: {"method": m}
v = Show.as_view(title="Faust")
assert v(R("GET"), pk=7) == (200, "Faust 7 1 {'pk': 7} True") and v(R("GET"), pk=8)[1].startswith("Faust 8 1"), "a new object each time"
assert Show.as_view()(R("GET"))[1].startswith("Hamlet 0 1") and Show.title == "Hamlet"
assert v(R("POST")) == (302, "/") and v(R("HEAD"), pk=1) == (200, "")
allowed = ["GET", "HEAD", "OPTIONS", "POST"]
assert v(R("DELETE")) == (405, allowed) and v(R("OPTIONS")) == (204, allowed) and v(R("SECRET")) == (405, allowed), v(R("SECRET"))
assert v.view_class is Show
for bad in ({"titel": 1}, {"get": 1}, {"put": 1}):
    try: Show.as_view(**bad)
    except TypeError: pass
    else: raise AssertionError(bad)
class Login:
    def dispatch(self, request, **kw): return super().dispatch(request, **kw) if request.get("user") else (302, "/login/")
class Mine(Login, View):
    def get(self, request): return 200, request["user"]
assert Mine.as_view()(R("GET")) == (302, "/login/") and Mine.as_view()({"method": "GET", "user": "Ada"}) == (200, "Ada")
class Only(View):
    def delete(self, request): return 204, None
assert Only.as_view()(R("HEAD")) == (405, ["DELETE", "OPTIONS"])`, `class View:
    METHODS = ("get", "post", "put", "delete", "head", "options")

    @classmethod
    def as_view(cls, **options):
        for key in options:
            if key in cls.METHODS or not hasattr(cls, key):
                raise TypeError(f"{cls.__name__}: invalid option {key!r}")
        def view(request, **kwargs):
            self = cls()
            for key, value in options.items():
                setattr(self, key, value)
            self.request, self.kwargs = request, kwargs
            return self.dispatch(request, **kwargs)
        view.view_class = cls
        return view

    def allowed(self):
        names = {m.upper() for m in self.METHODS if hasattr(self, m)} | {"OPTIONS"}
        return sorted(names | ({"HEAD"} if hasattr(self, "get") else set()))

    def dispatch(self, request, **kwargs):
        name = request["method"].lower()
        handler = getattr(self, name, None) if name in self.METHODS else None
        if handler:
            return handler(request, **kwargs)
        if name == "head" and hasattr(self, "get"):
            return self.get(request, **kwargs)[0], ""
        return (204 if name == "options" else 405), self.allowed()`],
  ["c", "Pages", "Write `page(items, number, size, orphans=0)`. `number` comes from the address: a text, `None` or an `int`. Return a dict with `items`, `number`, `pages`, `previous`, `next`, `first` and `last` (position of the first and last item, counted from 1; both 0 if there are no items). A number that is missing, no whole number or below 1 gives page 1, a number that is too large gives the last page; `\"last\"` means the last one. If at most `orphans` items would stand on the last page, they are added to the page before. An empty list has one empty page. `previous` and `next` are numbers or `None`. `size` below 1 raises `ValueError`. Texts such as `\" 2 \"` count as 2, but `\"2.0\"` and `\"²\"` do not.", `def page(items, number, size, orphans=0):
    number = int(number)
    pages = len(items) // size + 1
    part = items[(number - 1) * size:number * size]
    return {"items": part, "number": number, "pages": pages, "previous": number - 1, "next": number + 1, "first": 1, "last": len(part)}`, `i = list(range(1, 11))
def nums(*a, **k): p = page(*a, **k); return p["items"], p["number"], p["pages"], p["previous"], p["next"], p["first"], p["last"]
assert nums(i, "1", 4) == ([1, 2, 3, 4], 1, 3, None, 2, 1, 4) and nums(i, "3", 4) == ([9, 10], 3, 3, 2, None, 9, 10)
assert nums(i, "2", 5) == ([6, 7, 8, 9, 10], 2, 2, 1, None, 6, 10), "no empty page at the end"
for n in (None, "", "abc", "0", "-3", "2.0", "²", 0): assert page(i, n, 4)["number"] == 1, n
assert page(i, "99", 4)["number"] == 3 and page(i, "last", 4)["number"] == 3 and page(i, " 2 ", 4)["number"] == 2 and page(i, 2, 4)["number"] == 2
assert nums(i, "2", 4, orphans=2) == ([5, 6, 7, 8, 9, 10], 2, 2, 1, None, 5, 10) and page(i, "3", 4, orphans=1)["items"] == [9, 10]
assert nums([], "5", 4) == ([], 1, 1, None, None, 0, 0) and nums([1], None, 4, orphans=3) == ([1], 1, 1, None, None, 1, 1)
try: page(i, 1, 0)
except ValueError: pass
else: raise AssertionError("size")`, `def page(items, number, size, orphans=0):
    if size < 1:
        raise ValueError("size must be at least 1")
    total = len(items)
    pages = max(1, -(-max(0, total - orphans) // size))
    if number == "last":
        n = pages
    else:
        try: n = int(number)
        except (TypeError, ValueError): n = 1
        n = min(max(n, 1), pages)
    start = (n - 1) * size
    part = items[start:] if n == pages else items[start:start + size]
    return {"items": part, "number": n, "pages": pages, "previous": n - 1 if n > 1 else None, "next": n + 1 if n < pages else None,
            "first": start + 1 if part else 0, "last": start + len(part)}`],
],
/* == end django-views-urls == */
/* == django-forms-templates == */
'django-forms-templates': [
  ["m", "What are the three tasks of a form?", ["Store, sort, show","Check the input, convert it, and report errors","Lock, write, send","Style, translate, print"], 1, "What comes out is `cleaned_data` with real Python values."],
  ["m", "When is a form “bound”?", ["When it belongs to a model","When it was rendered","When it was given data, for example `F(request.POST)`","After `save()`"], 2, "Only a bound form can be valid. An empty one always gives `False`."],
  ["m", "`is_valid()` returned `False`. What does the view do?", ["Raise `Http404`","Redirect to the same page","Create an empty form","Render the same form again"], 3, "It holds the messages and the input. After a redirect both would be gone."],
  ["m", "From where do the values for your service come?", ["`form.cleaned_data`","`request.POST`","`form.data`","`form.fields`"], 0, "Only there are they checked and converted."],
  ["m", "A checkbox “newsletter” is not ticked, and the form reports an error. Why?", ["Checkboxes need a widget","A `BooleanField` is compulsory without `required=False`, and the browser does not send an empty box","`False` is not a valid value","The CSRF token is missing"], 1, "Compulsory means here: must be ticked. That fits only for “I accept the terms”."],
  ["m", "Why is `fields = \"__all__\"` dangerous in a ModelForm?", ["The form gets slow","Django does not allow it","The order of the fields is lost","A visitor may then set any column, also those that are added later"], 3, "An additional `is_staff=on` in the request is enough. List the fields by name."],
  ["m", "A request contains `paid=on`, but `paid` is not in `Meta.fields`. What happens?", ["`is_valid()` returns `False`","`paid` is set to `True`","It is ignored","A `KeyError`"], 2, "The form only looks at its own fields."],
  ["m", "What is `save(commit=False)` good for?", ["You get the object and can set values that do not come from the visitor before saving","It checks without saving","It saves without a transaction","It suppresses signals"], 0, "For example `booking.customer = request.user`. Then `save()` and, if needed, `form.save_m2m()`."],
  ["m", "What must `clean_title()` return?", ["`True` or `False`","The (perhaps changed) value","Nothing","A list of errors"], 1, "If you forget it, the title becomes `None`."],
  ["m", "A rule compares beginning and end. Where does it belong in the form?", ["Into `clean_starts`","Into the widget","Into `clean()`","Into `__init__`"], 2, "There all fields are available. Read them by `.get()`, since one may have failed."],
  ["m", "Why does “is a seat still free?” not belong only into the form?", ["Forms may not ask the database","Since the visitor does not see it","`cleaned_data` contains no numbers","Between check and booking somebody else can be quicker"], 3, "The service decides, with a lock or a conditional UPDATE."],
  ["m", "What does Django do with `{{ name }}` if the name contains `<script>`?", ["It writes `&lt;script&gt;`, and the browser shows the text","It removes the tag","It raises an error","It runs the script in a sandbox"], 0, "Auto-escaping. Only `safe` and `mark_safe` turn it off."],
  ["m", "Where may `|safe` be used?", ["On comments of visitors","On everything that comes from the database","Only on HTML that you have produced yourself or cleaned","On values in `<script>`"], 2, "Data for scripts go through `json_script`."],
  ["m", "What happens with `{{ show.tilte }}`, a typing error?", ["`VariableDoesNotExist`","The page gets status 500","“None” is shown","An empty text is shown"], 3, "That is why tests should look for the content."],
  ["m", "What does `{% extends \"base.html\" %}` do?", ["The page takes the frame of `base.html` and fills its blocks","It copies `base.html` to this place","It loads the filters of `base.html`","It hands the context to `base.html` and ends"], 0, "It must be the first tag of the template."],
  ["m", "What does `render(request, \"show.html#seats\", ctx)` do in Django 6?", ["It jumps to the anchor `seats` in the browser","It renders only the partial `seats` of this template","It renders the page without `seats`","It looks for the file `show.html#seats`"], 1, "Page and piece use the same lines, ideal for htmx."],
  ["m", "What does `inline` in `{% partialdef seats inline %}` mean?", ["The CSS is written into the tag","The piece may be used only once","The piece is also shown at the place where it is defined","It is cached"], 2, "Without `inline` it only gets a name there."],
  ["m", "A POST gives 403 “CSRF verification failed”. What is probably missing?", ["A login","`enctype`","`request.FILES`","`{% csrf_token %}` in the form"], 3, "It proves that the form came from your own page."],
  ["m", "You arrange the fields by hand. An error from `clean()` is not shown. What have you forgotten?", ["`{{ form.non_field_errors }}`","`{{ form.media }}`","`{% csrf_token %}`","`as_field_group`"], 0, "Errors that belong to no field stand there."],
  ["m", "What is a good place for the rule “may this user change the booking?”", ["An `{% if %}` in each template","A filter with `safe`","A method in Python with a name, whose result the template asks for","JavaScript"], 2, "Then it is tested once and is the same everywhere."],
  ["o", `from html import escape
name = '<b>"Ada" & Ben</b>'
print(escape(name, quote=False))`, ["<b>\"Ada\" & Ben</b>","&lt;b&gt;\"Ada\" &amp; Ben&lt;/b&gt;","&lt;b&gt;\"Ada\" & Ben&lt;/b&gt;","\"Ada\" & Ben"], 1, "Nothing is removed, the special characters are only written differently."],
  ["o", `def clean(data):
    cleaned, errors = {}, {}
    for key, kind in {"name": str, "seats": int}.items():
        try: cleaned[key] = kind(data[key].strip())
        except ValueError: errors[key] = "wrong"
    return cleaned, errors

print(clean({"name": " Ada ", "seats": "2.5", "paid": "on"}))`, ["({'name': ' Ada '}, {'seats': 'wrong'})","({'name': 'Ada', 'seats': 2}, {})","({'name': 'Ada'}, {'seats': 'wrong', 'paid': 'wrong'})","({'name': 'Ada'}, {'seats': 'wrong'})"], 3, "What is not expected (`paid`) is ignored, and one wrong field does not stop the others."],
  ["o", `class Show:
    title = "Hamlet"
    def free(self): return 3

def look(obj, path):
    for part in path.split("."):
        obj = obj.get(part, "") if isinstance(obj, dict) else getattr(obj, part, "")
        if callable(obj): obj = obj()
    return obj

print([look({"s": Show()}, p) for p in ("s.title", "s.free", "s.tilte", "x.y.z")])`, ["['Hamlet', 3, '', '']","['Hamlet', 3, None, None]","['Hamlet', '', '', '']","AttributeError"], 0, "Methods are called, and missing names are silently empty: that is how the template language behaves."],
  ["o", `import re
base = "<h1>{% block t %}Lantern{% endblock %}</h1>{% block c %}{% endblock %}"
page = {"c": "Hamlet"}
print(re.sub(r"{% block (\\w+) %}(.*?){% endblock %}", lambda m: page.get(m[1], m[2]), base))`, ["<h1></h1>Hamlet","<h1>Hamlet</h1>Hamlet","<h1>Lantern</h1>Hamlet","<h1>Lantern</h1>"], 2, "A block that the page does not fill keeps the content of the frame."],
  ["o", `from urllib.parse import parse_qs
body = "name=Ada+B&seats=&newsletter_off="
print(parse_qs(body), "newsletter" in parse_qs(body))`, ["{'name': ['Ada+B'], 'seats': ['']} False","{'name': ['Ada B']} False","{'name': ['Ada B'], 'seats': [''], 'newsletter_off': ['']} False","{'name': 'Ada B'} True"], 1, "Without `keep_blank_values` empty fields are left out, and a box that is not ticked is not sent at all."],
  ["o", `class Row:
    def __init__(self): self.title, self.secret = "", False
def save(data, fields):
    row = Row()
    for f in fields: setattr(row, f, data.get(f, getattr(row, f)))
    return row

data = {"title": "Hamlet", "secret": True}
print(save(data, ["title"]).secret, save(data, vars(Row())).secret)`, ["True True","False False","False True","True False"], 2, "With all columns the visitor also sets those that were not meant for them."],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django import forms
class F(forms.Form):
    seats = forms.IntegerField(min_value=1)
    news = forms.BooleanField(required=False)
for form in (F(), F({}), F({"seats": "3"})): print(form.is_valid(), dict(form.errors) and "error", end="; ")`, ["False error; False error; True {};","True {}; False error; True {};","False {}; False error; True {};","False {}; False {}; True {};"], 2, "An unbound form is not valid, but has no errors either. With an empty dict it is bound and checked.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django import forms
class F(forms.Form):
    title = forms.CharField(max_length=6)
    def clean_title(self): self.cleaned_data["title"].upper()
f = F({"title": " Faust "})
print(f.is_valid(), f.cleaned_data)`, ["True {'title': 'FAUST'}","True {'title': None}","False {}","True {'title': 'Faust'}"], 1, "`clean_title` returns nothing, so the value is None. The blanks do not count for max_length, they are cut off first.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django import forms
class Show(models.Model): title = models.CharField(max_length=9); paid = models.BooleanField(default=False)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
class F(forms.ModelForm):
    class Meta: model, fields = Show, ["title"]
f = F({"title": "Hamlet", "paid": "on"})
show = f.save(commit=False)
print(show.title, show.paid, show.pk, Show.objects.count())`, ["Hamlet True 1 1","Hamlet False 1 1","Hamlet True None 0","Hamlet False None 0"], 3, "`paid` is not in the list. And with commit=False nothing has been written yet.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates"}])
django.setup()
from django.db import connection, models
from django.template import Context, Template
t = Template("{% for s in shows %}{{ forloop.counter }}{{ s.title|lower }} {% empty %}none{% endfor %}")
print(t.render(Context({"shows": [{"title": "Hamlet"}, {"tilte": "Faust"}]})) + t.render(Context({})))`, ["1hamlet 2 none","1hamlet none","0hamlet 1 none","1hamlet 2None none"], 0, "The second title is empty because of the typing error, and a missing list is an empty one.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates"}])
django.setup()
from django.db import connection, models
from django.template import Context, Template
from django.utils.html import format_html
def r(text, **v): return Template(text).render(Context(v))
print(r("{{ a }}{{ a|safe }}", a="<i>"), r("{{ a }}", a=format_html("<b>{}</b>", "<i>")))`, ["<i><i> <b><i></b>","&lt;i&gt;<i> &lt;b&gt;&lt;i&gt;&lt;/b&gt;","&lt;i&gt;<i> <b>&lt;i&gt;</b>","&lt;i&gt;&lt;i&gt; <b>&lt;i&gt;</b>"], 2, "`format_html` marks its result as safe, but has escaped the value in it.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates"}])
django.setup()
from django.db import connection, models
from django.template import Context, Template
t = Template("{% partialdef row %}[{{ s }}]{% endpartialdef %}{% for s in all %}{% partial row %}{% endfor %}")
print(t.render(Context({"all": "ab", "s": "x"})))`, ["[x][a][b]","[a][b]","[x][x]","[][a][b]"], 1, "Without `inline` nothing is shown at the definition. The partial uses the values at the place of use.", {"lib":"Django 6.1"}],
  ["t", "Explain the way of a form in a Django view, from GET to redirect.", "With GET the view creates an empty form and renders it. With POST it creates the form with request.POST and, if needed, request.FILES. is_valid runs the checks of each field, then clean_field and clean, for ModelForms also the validation of the model and its constraints. If it is valid, I hand cleaned_data to a service and redirect, so that a reload does not send it again. If not, I render the same bound form with status 200, and it shows the messages and the previous input."],
  ["t", "Where do you put validation rules in a Django project?", "Rules about one value belong into the field or clean_field, rules about several fields into clean. What must always hold, no matter who writes, goes into the model as a constraint, since bulk_create, update and scripts do not see a form. Rules that depend on the current state, such as free seats, are decided in the service within a transaction, and the view puts the exception into the form by add_error. The browser attributes are only comfort and can be bypassed by anybody."],
  ["t", "What is mass assignment, and how do you avoid it in Django?", "Mass assignment means that a client sets fields it should not set, because the program takes over all values of the request. With a ModelForm it arises from fields set to __all__ or from exclude, which does not know columns that are added later. I list the allowed fields explicitly, use different forms for visitors and staff, and set values such as owner or price in the view or service after save with commit False. A test sends an additional field and checks that it was ignored."],
  ["t", "How does Django protect against XSS, and where does the protection end?", "Templates escape each value by default, so a script typed by a visitor is shown as text. The protection ends with the filter safe, mark_safe, autoescape off, with attributes without quotation marks, with values written straight into script blocks and with javascript links in href. For HTML built in Python I use format_html, for data in scripts json_script. If visitors may write HTML, I clean it with a library that has a list of allowed tags. A Content Security Policy is the second wall, built in since Django 6.0."],
  ["t", "Why does the template language allow so little, and what are the consequences?", "It is to keep logic out of the page: no calls with arguments, no assignments, no arbitrary Python. Designers can work with it, and rules stay in tested code. The consequences: I prepare data in the view or the queryset, give rules a name as methods, and write filters or tags for formatting. A disadvantage is that missing names are silently empty, so I test for content. If that is too narrow, Django can also use Jinja2, but the admin and many packages need the built-in language."],
  ["t", "What are template partials, and what do you use them for?", "Since Django 6.0 partialdef gives a piece of a template a name, partial shows it, and page.html#name in render renders only this piece. I use them for pages in which parts are exchanged without a reload, for example with htmx: the full page and the fragment come from the same lines, so they cannot drift apart, and I need no additional files. Within a page they replace small includes that are used only there. For pieces that several pages share include remains the better choice."],
  ["t", "How do you handle a service exception such as SoldOut in a form view?", "The form has checked the types and ranges, then the view calls the service in a try block. If the service raises SoldOut, I call form.add_error with None or with the field, and render the same form again. So the visitor sees the message in the same place as every other error, and the input is kept. The check itself stays in the service, because only there it happens in the same transaction as the booking. I catch only the exceptions I know, all others lead to a 500 and to the log."],
  ["t", "When do you choose server-side templates and when a JavaScript front end?", "Server-side templates fit pages that mostly show data and have some forms: one project, fast first view, simple login, little JavaScript. With htmx and partials many interactions work without a reload. A front end in React or Vue pays off if the page is an application with a lot of state in the browser, such as an editor or a seating plan, or if other clients need the API anyway. The price is a second build, duplicated validation and an API to maintain. Both can be mixed page by page."],
  ["t", "How do you test forms and templates?", "A form can be tested without a request: I create it with a dictionary and check is_valid, errors and cleaned_data, including empty values, limits and additional fields that must be ignored. Pages I test with the client: assertContains for the important text, assertFormError for messages, and an empty list as well as a full one, since missing names in templates do not raise errors. I add one test with HTML in a name to make sure that it is escaped. Filters are ordinary functions and get their own small tests."],
  ["t", "What does a ModelForm do in `is_valid()` and `save()`, and what not?", "is_valid checks the form fields, then puts the values onto the instance and calls the validation of the model: clean_fields, clean, uniqueness and constraints, but only for the fields that are part of the form. save writes the instance and then the many-to-many relations; with commit False both are left to me. It does not open a transaction around my further steps, does not lock anything and does not know who the user is. So for actions with rules I use the form only for checking and let a service write."],
  ["c", "A form class", "Write the class `Form`. Subclasses list `fields = {name: func}`; `func(text)` converts a text or raises `ValueError(message)`. `Form(data)` with `data=None` is unbound. `is_valid()` is `False` for an unbound form, without errors. Otherwise for each field in order: the text (missing = `\"\"`) is stripped; if it is empty and the name is not in `optional` (a set, empty by default), the error is `\"required\"`; if it is empty and optional, the value is `None` without calling `func`. Then `clean_<name>(value)` runs, if there is one, also for `None`, and its result counts. At the end, always, `clean(cleaned)` runs, which does nothing by default and may call `self.add_error(name_or_None, message)`. `errors` is a dict name → list of messages; `add_error` removes the value from `cleaned_data`. `ValueError` from `clean` counts as an error with the key `None`. Several calls of `is_valid` check only once.", `class Form:
    fields, optional = {}, set()
    def __init__(self, data=None):
        self.data, self.errors, self.cleaned_data = data, {}, {}
    def is_valid(self):
        for name, func in self.fields.items():
            self.cleaned_data[name] = func(self.data[name])
        return True`, `def whole(t):
    try: return int(t)
    except ValueError: raise ValueError("no number") from None
class Swap(Form):
    fields = {"name": str, "low": whole, "high": whole, "note": str}
    optional = {"note"}
    runs = 0
    def clean_name(self, v):
        if v == "Macbeth": raise ValueError("bad luck")
        return v.title()
    def clean_note(self, v): return v or "–"
    def clean(self, c):
        self.runs += 1
        if c.get("low", 0) > c.get("high", 99): self.add_error("high", "too small")
        if c.get("name") == "X": raise ValueError("no X")
f = Swap(); assert f.is_valid() is False and f.errors == {} and f.runs == 0
f = Swap({"name": " ada ", "low": "1", "high": " 5", "more": "x"})
assert f.is_valid() is True and f.is_valid() and f.runs == 1
assert f.cleaned_data == {"name": "Ada", "low": 1, "high": 5, "note": "–"}, f.cleaned_data
f = Swap({"name": "  ", "low": "x"}); assert not f.is_valid()
assert f.errors == {"name": ["required"], "low": ["no number"], "high": ["required"]} and f.cleaned_data == {"note": "–"}, f.errors
f = Swap({"name": "Macbeth", "low": "7", "high": "3"}); assert not f.is_valid() and not f.is_valid()
assert f.errors == {"name": ["bad luck"], "high": ["too small"]} and f.cleaned_data == {"low": 7, "note": "–"}, f.errors
f = Swap({"name": "x", "low": "1", "high": "3"}); assert not f.is_valid() and f.errors == {None: ["no X"]}
f.add_error(None, "second"); assert f.errors[None] == ["no X", "second"] and not f.is_valid()
g = Swap({"name": "a", "low": "1", "high": "3"}); assert g.is_valid(); g.add_error(None, "sold out"); assert not g.is_valid()
assert not Swap({}).is_valid() and Swap({}).errors == {}`, `class Form:
    fields, optional = {}, set()

    def __init__(self, data=None):
        self.data, self.errors, self.cleaned_data, self._checked = data, {}, {}, False

    def add_error(self, name, message):
        self.errors.setdefault(name, []).append(message)
        self.cleaned_data.pop(name, None)

    def is_valid(self):
        if self.data is None:
            return False
        if not self._checked:
            self._checked = True
            for name, func in self.fields.items():
                self._clean_field(name, func)
            try:
                self.clean(self.cleaned_data)
            except ValueError as e:
                self.add_error(None, str(e))
        return not self.errors

    def _clean_field(self, name, func):
        text = (self.data.get(name) or "").strip()
        try:
            if not text and name not in self.optional:
                raise ValueError("required")
            value = func(text) if text else None
            check = getattr(self, f"clean_{name}", None)
            self.cleaned_data[name] = check(value) if check else value
        except ValueError as e:
            self.add_error(name, str(e))

    def clean(self, cleaned):
        pass`],
  ["c", "A small template engine", "Write `render(text, values)`. It knows `{{ path }}`, `{{ path|filter }}` with the filters `upper`, `length` and `safe` (several one after the other), `{% if path %}…{% else %}…{% endif %}` (`else` may be missing) and `{% for x in path %}…{% empty %}…{% endfor %}` (`empty` may be missing). Blocks may be nested. A path such as `show.title` tries at each point: key of a dictionary, attribute, position in a list (`rows.0`); a callable is called without arguments. If something is missing, the value is `\"\"`. Output is escaped by `html.escape`, unless `safe` was among the filters. In a loop `x` hides an outer name, and only there. In tags there is exactly one blank on each side. An unknown filter, unknown tag or a missing end raises `SyntaxError`.", `import re
from html import escape

def render(text, values):
    return re.sub(r"{{ (\\w+) }}", lambda m: escape(str(values[m[1]])), text)`, `class Show:
    title = "Hamlet & Co"
    def free(self): return 2
v = {"show": Show(), "names": ["Ada", "<Ben>"], "d": {"a": {"b": 1}}, "none": [], "x": "outer", "yes": True}
assert render("{{ show.title }}|{{ show.free }}|{{ names.1 }}|{{ d.a.b }}|{{ nix.a }}|{{ show.tilte }}|{{ names.7 }}|", v) == "Hamlet &amp; Co|2|&lt;Ben&gt;|1||||"
assert render("{{ names.1|safe }}{{ names.1|upper }}{{ names.1|safe|upper }}{{ names|length }}", v) == "<Ben>&lt;BEN&gt;<BEN>2"
assert render("{% for x in names %}[{{ x }}]{% endfor %}{{ x }}", v) == "[Ada][&lt;Ben&gt;]outer"
assert render("{% for x in none %}a{% empty %}no {{ x }}{% endfor %}{% for x in nix %}a{% endfor %}", v) == "no outer"
assert render("{% if yes %}{% if nix %}1{% else %}2{% endif %}{% else %}3{% endif %}{% if none %}4{% endif %}", v) == "2"
assert render("{% for r in rows %}{% for c in r %}{{ c }}{% empty %}-{% endfor %};{% endfor %}", {"rows": [[1, 2], [], [3]]}) == "12;-;3;"
assert render("{% for r in rows %}{% if r %}{{ r }}{% else %}0{% endif %}{% empty %}e{% endfor %}", {"rows": [1, 0]}) == "10"
assert render("a { b } {{x}} %}", v) == "a { b } {{x}} %}" and render("", {}) == ""
for bad in ("{{ x|nix }}", "{% if yes %}a", "{% endfor %}", "{% nix %}", "{% if yes %}a{% endfor %}", "{% else %}"):
    try: render(bad, v)
    except SyntaxError: pass
    else: raise AssertionError(bad)`, `import re
from html import escape

TOKEN = re.compile(r"({{ .+? }}|{% .+? %})", re.S)
FILTERS = {"upper": lambda v: str(v).upper(), "length": len, "safe": lambda v: v}

def look_up(path, values):
    for i, part in enumerate(path.split(".")):
        if isinstance(values, dict) and part in values: values = values[part]
        elif i and hasattr(values, part): values = getattr(values, part)
        else:
            try: values = values[int(part)]
            except (ValueError, TypeError, LookupError): return ""
        if callable(values): values = values()
    return values

def output(expression, values):
    path, *names = expression.split("|")
    value = look_up(path, values)
    for name in names:
        if name not in FILTERS: raise SyntaxError(f"unknown filter {name}")
        value = FILTERS[name](value)
    return str(value) if "safe" in names else escape(str(value))

def parse(tokens, ends=()):
    nodes = []
    while tokens:
        token = tokens.pop(0)
        if token.startswith("{{ ") and token.endswith(" }}"): nodes.append(("out", token[3:-3]))
        elif token.startswith("{% ") and token.endswith(" %}"):
            tag = token[3:-3]
            if tag in ends: return nodes, tag
            if m := re.fullmatch(r"if (\\S+)", tag): middle, end, head = "else", "endif", ("if", m[1])
            elif m := re.fullmatch(r"for (\\w+) in (\\S+)", tag): middle, end, head = "empty", "endfor", ("for", m[2], m[1])
            else: raise SyntaxError(f"unexpected tag {tag}")
            body, stop = parse(tokens, (middle, end))
            other = parse(tokens, (end,))[0] if stop == middle else []
            nodes.append((*head, body, other))
        else: nodes.append(("text", token))
    if ends: raise SyntaxError(f"{ends[-1]} is missing")
    return nodes, None

def run(nodes, values):
    out = []
    for kind, what, *rest in nodes:
        if kind == "text": out.append(what)
        elif kind == "out": out.append(output(what, values))
        elif kind == "if": out.append(run(rest[0] if look_up(what, values) else rest[1], values))
        else:
            name, body, other = rest
            items = list(look_up(what, values))
            out.extend(run(body, {**values, name: item}) for item in items)
            if not items: out.append(run(other, values))
    return "".join(out)

def render(text, values):
    return run(parse(TOKEN.split(text))[0], values)`],
  ["c", "Only the allowed fields", "Write `apply(row, data, fields)`. `row` is a dict with the current values of a row, `data` the texts of a request (dict), `fields` a dict of the fields that this visitor may set, name → type (`str`, `int` or `bool`). Return `(changes, ignored, errors)` and leave `row` and `data` unchanged. `changes`: only values that differ from the row. `ignored`: sorted names in `data` that are not allowed. `errors`: name → `\"no number\"`. Rules: a `bool` field is `True` if the name occurs in `data` with a text other than `\"false\"` and `\"0\"`, and `False` if it is missing, for a box without a tick is not sent. A missing `str` or `int` field stays as it is. Texts are stripped. An empty text gives `None` for `int` and `\"\"` for `str`. A field that is allowed but does not exist in `row` raises `KeyError`, whatever the data contain.", `def apply(row, data, fields):
    row.update(data)
    return data, [], {}`, `row = {"title": "Hamlet", "seats": 100, "public": True, "paid": False, "note": ""}
old = dict(row)
F = {"title": str, "seats": int, "public": bool}
data = {"title": " Faust ", "seats": "100", "public": "on", "paid": "on", "x": "1"}
assert apply(row, data, F) == ({"title": "Faust"}, ["paid", "x"], {}) and row == old and data["title"] == " Faust "
assert apply(row, {"title": "Hamlet"}, F) == ({"public": False}, [], {}), "no tick means False"
assert apply(row, {"public": "false", "seats": "two"}, F) == ({"public": False}, [], {"seats": "no number"})
assert apply(row, {"public": "", "seats": "", "title": ""}, F) == ({"seats": None, "title": ""}, [], {})
assert apply(row, {"seats": " 7 "}, {"seats": int}) == ({"seats": 7}, [], {}) and apply(row, {}, {}) == ({}, [], {})
assert apply(row, {"public": "0"}, {}) == ({}, ["public"], {})
got = apply({"n": 1, "b": 1}, {"n": "1", "b": "on"}, {"n": int, "b": bool})
assert got[0].get("n") is None and got == ({}, [], {}), "1 == True is not a change"
try: apply(row, {}, {"nix": str})
except KeyError: pass
else: raise AssertionError("a field that does not exist is an error of the program")`, `def apply(row, data, fields):
    if missing := fields.keys() - row.keys():
        raise KeyError(*sorted(missing))
    changes, errors = {}, {}
    for name, kind in fields.items():
        if kind is bool:
            value = name in data and data[name].strip() not in ("false", "0")
        elif name not in data:
            continue
        else:
            value = data[name].strip()
            if kind is int:
                try:
                    value = int(value) if value else None
                except ValueError:
                    errors[name] = "no number"
                    continue
        if value != row[name]:
            changes[name] = value
    return changes, sorted(data.keys() - fields.keys()), errors`],
],
/* == end django-forms-templates == */
/* == django-orm-performance == */
'django-orm-performance': [
  ["m", "What does “N+1” describe?", ["A query that returns one row too many","One query for a list and one more for each of its rows","An index with one column too many","A list that counts from 1"], 1, "It grows with the number of rows, and the result is right, so nobody notices."],
  ["m", "The page shows 20 shows with play and room, both loaded lazily. How many queries are that?", ["1","3","21","41"], 3, "One for the list, and two for each of the 20 rows."],
  ["m", "For which relation is `select_related` made?", ["`ForeignKey` and `OneToOneField`: one row at the other end","`ManyToManyField`","The way back from a play to its shows","Every relation"], 0, "It writes a JOIN. With many rows at the other end the JOIN would double the list."],
  ["m", "What does `prefetch_related(\"bookings\")` send?", ["One query with a JOIN","One query per show","One further query: `… WHERE show_id IN (…)`","Nothing, it only creates an index"], 2, "Django then sorts the bookings to their shows in Python."],
  ["m", "You prefetched `bookings`. Which expression sends a query again?", ["`len(show.bookings.all())`","`show.bookings.filter(paid=True)`","`for b in show.bookings.all()`","`show.bookings.count()`"], 1, "The prefetched rows answer only the question `.all()`, not a new filter."],
  ["m", "How do you prefetch only the paid bookings?", ["`prefetch_related(\"bookings__paid\")`","`prefetch_related(\"bookings\").filter(paid=True)`","`select_related(\"paid_bookings\")`","`Prefetch(\"bookings\", queryset=Booking.objects.filter(paid=True), to_attr=\"paid\")`"], 3, "With `to_attr` the list gets its own name, and `bookings.all()` stays complete."],
  ["m", "You need only the **number** of bookings per show. What fits?", ["`annotate(n=Count(\"bookings\"))`","`prefetch_related(\"bookings\")` and `len`","`select_related(\"bookings\")`","`iterator()`"], 0, "Then the database counts, and no booking is loaded."],
  ["m", "What does `fetch_mode(FETCH_PEERS)` do at the first access to `show.play`?", ["It fetches the play of this one show","It fetches the plays of all shows that came from the same queryset","It raises an exception","It fetches all plays of the table"], 1, "So 21 queries become 2, without naming the relation beforehand."],
  ["m", "What do the fetch modes of Django 6.1 **not** cover?", ["Foreign keys","Columns left out by `defer`","Managers of the other direction such as `show.bookings.all()`","`OneToOneField`"], 2, "There you still need `prefetch_related`."],
  ["m", "What happens with `fetch_mode(FETCH_RAISE)` when the template asks for a relation that was not loaded?", ["It is empty","A warning appears in the log","The query is sent, but only once","`FieldFetchBlocked` is raised"], 3, "So a new N+1 fails in the first test."],
  ["m", "`show.play_id` with `FETCH_RAISE`: what happens?", ["Nothing special, the number is in the own row","`FieldFetchBlocked`","One query","`None`"], 0, "Only the object behind the key would have to be fetched."],
  ["m", "A test for the number of queries has only one row in the table. What is wrong?", ["`assertNumQueries` needs ten rows","With one row N+1 is hardly to be told from the good way","The test is too slow","Nothing"], 1, "Take at least two or three rows."],
  ["m", "When is `defer(\"text\")` worthwhile?", ["Always, it costs nothing","For numbers","For wide columns that the page does not show","For primary keys"], 2, "With small columns there is no difference, and touching the column costs a query per object."],
  ["m", "What does `iterator(chunk_size=2000)` change?", ["It sends 2,000 queries","It sorts by the primary key","It loads only 2,000 rows in total","Rows come in packages and are not kept in the cache"], 3, "So a million rows fit through a small memory."],
  ["m", "Why is `OFFSET 100000` slow?", ["The database reads the first 100,000 rows and throws them away","The number is too large for an integer","Django loads them all into Python","Because of the network"], 0, "Better continue at the last key: `filter(pk__gt=last)`."],
  ["m", "What do you see in `print(qs.explain())`?", ["The Python code of the queryset","How the database will proceed, for example which index it uses","The time of the last run","The number of queries of the page"], 1, "`explain(analyze=True)` on PostgreSQL also runs the query."],
  ["m", "Which filter can hardly use an ordinary index?", ["`starts__gte=…`","`room_id=3`","`title__icontains=\"ham\"`","`pk__in=[1, 2]`"], 2, "It begins with a wildcard. PostgreSQL has trigram indexes for it."],
  ["m", "Why is a cache in front of an N+1 page only half a solution?", ["Caches cannot hold HTML","The cache doubles the queries","Django forbids it","When the cache is empty, all visitors wait for the slow page at once"], 3, "Repair the queries first, then cache if it is still needed."],
  ["m", "A dropdown of a form lists 300 shows, and `__str__` uses `self.play.title`. What do you do?", ["`select_related(\"play\")` in the queryset of the form field","Remove `__str__`","Raise `list_per_page`","Use `iterator()`"], 0, "Otherwise each line asks for its play."],
  ["m", "`Play.objects.prefetch_related(\"shows__bookings\")`: how many queries for 50 plays?", ["1","3","51","101"], 1, "One per level: plays, shows, bookings."],
  ["o", `count = 0
plays = {1: "Hamlet", 2: "Faust"}
shows = [1, 2, 1, 1, 2]
def ask(ids):
    global count; count += 1
    return {i: plays[i] for i in ids}

for play_id in shows: ask([play_id])
one_by_one = count
count = 0
found = ask(set(shows))
titles = [found[i] for i in shows]
print(one_by_one, count, len(titles))`, ["5 2 5","5 1 5","2 1 2","5 5 5"], 1, "Collect the keys, ask once with IN, and distribute the answers: that is a prefetch."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE show (id INTEGER, title TEXT); CREATE TABLE booking (show_id INTEGER, name TEXT);
INSERT INTO show VALUES (1, 'Hamlet'), (2, 'Faust'), (3, 'Medea');
INSERT INTO booking VALUES (1, 'Ada'), (1, 'Ben'), (2, 'Cem');""")
rows = db.execute("SELECT s.title FROM show s JOIN booking b ON b.show_id = s.id ORDER BY s.id").fetchall()
print([t for t, in rows])`, ["['Hamlet', 'Faust', 'Medea']","['Hamlet', 'Faust']","['Hamlet', 'Hamlet', 'Faust']","['Hamlet', 'Hamlet', 'Faust', 'Medea']"], 2, "With many at the other end a JOIN doubles rows and loses the empty ones. So select_related refuses such relations."],
  ["o", `from collections import defaultdict
shows = [1, 2, 3]
bookings = [(2, "Ada"), (1, "Ben"), (2, "Cem")]
by_show = defaultdict(list)
for show, name in bookings: by_show[show].append(name)
print([by_show[s] for s in shows])`, ["[['Ben'], ['Ada', 'Cem'], []]","[['Ada'], ['Ben'], ['Cem']]","[['Ben'], ['Ada', 'Cem']]","[['Ada', 'Cem'], ['Ben'], []]"], 0, "The second half of a prefetch in Python. A show without bookings gets an empty list and no query."],
  ["o", `def packages(keys, size):
    last, result = 0, []
    while rows := [k for k in keys if k > last][:size]:
        result.append(rows); last = rows[-1]
    return result

print(packages([2, 3, 5, 8, 13], 2))`, ["[[2, 3], [5, 8]]","[[2, 3], [3, 5], [5, 8], [8, 13]]","[[2, 3, 5, 8, 13]]","[[2, 3], [5, 8], [13]]"], 3, "Each package begins behind the last key. Gaps in the numbers do no harm."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE booking (id INTEGER PRIMARY KEY, evening INTEGER)")
plan = lambda: db.execute("EXPLAIN QUERY PLAN SELECT * FROM booking WHERE evening = 3").fetchone()[3].split()[0]
before = plan()
db.execute("CREATE INDEX e ON booking (evening)")
print(before, plan())`, ["SEARCH SEARCH","SCAN SEARCH","SCAN SCAN","SEARCH SCAN"], 1, "Without an index the whole table is read, with it the matching rows are looked up."],
  ["o", `class Show:
    asked = 0
    def __init__(self, title): self._title = title
    @property
    def title(self):
        Show.asked += 1
        return self._title
    def __str__(self): return f"«{self.title}»"

shows = [Show("Hamlet"), Show("Faust")]
text = ", ".join(str(s) for s in shows) + f" ({len(shows)})"
print(text, Show.asked)`, ["«Hamlet», «Faust» (2) 0","«Hamlet», «Faust» (2) 1","«Hamlet», «Faust» (2) 2","«Hamlet», «Faust» (2) 4"], 2, "A property that asks is called once for every line, although nobody sees it in the loop."],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.test.utils import CaptureQueriesContext
class Play(models.Model): title = models.CharField(max_length=9)
class Show(models.Model): play = models.ForeignKey(Play, on_delete=models.CASCADE)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
p = Play.objects.create(title="Hamlet")
for _ in range(4): Show.objects.create(play=p)
def count(qs):
    with CaptureQueriesContext(connection) as sent: [s.play.title for s in qs]
    return len(sent)
print(count(Show.objects.all()), count(Show.objects.select_related("play")), count(Show.objects.prefetch_related("play")))`, ["4 1 2","5 1 2","2 1 2","5 1 5"], 1, "Even though it is four times the same play, lazy loading asks four times.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models import FETCH_PEERS
from django.test.utils import CaptureQueriesContext
class Play(models.Model): title = models.CharField(max_length=9)
class Show(models.Model): play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="shows")
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
for t in ("Hamlet", "Faust", "Medea"): Show.objects.create(play=Play.objects.create(title=t))
with CaptureQueriesContext(connection) as a: [s.play.title for s in Show.objects.fetch_mode(FETCH_PEERS)]
with CaptureQueriesContext(connection) as b: [len(p.shows.all()) for p in Play.objects.fetch_mode(FETCH_PEERS)]
print(len(a), len(b))`, ["2 2","4 4","2 4","1 2"], 2, "FETCH_PEERS works for the foreign key, but not for the manager of the other direction.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.core.exceptions import FieldFetchBlocked
from django.db.models import FETCH_RAISE
class Play(models.Model): title = models.CharField(max_length=9)
class Show(models.Model): play = models.ForeignKey(Play, on_delete=models.CASCADE)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
Show.objects.create(play=Play.objects.create(title="Hamlet"))
show = Show.objects.fetch_mode(FETCH_RAISE).get()
print(show.play_id, end=" ")
try: print(show.play.title)
except FieldFetchBlocked as e: print(e)`, ["1 Fetching of Show.play blocked.","1 Hamlet","Fetching of Show.play_id blocked.","1 None"], 0, "The key stands in the own row. The object behind it was not loaded.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models import Prefetch
class Show(models.Model): title = models.CharField(max_length=9)
class Booking(models.Model):
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name="bookings"); paid = models.BooleanField()
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
s = Show.objects.create(title="Hamlet")
for paid in (True, False, False): Booking.objects.create(show=s, paid=paid)
paid = Booking.objects.filter(paid=True)
a = Show.objects.prefetch_related(Prefetch("bookings", paid)).get()
b = Show.objects.prefetch_related(Prefetch("bookings", paid, to_attr="paid")).get()
print(len(a.bookings.all()), len(b.bookings.all()), len(b.paid))`, ["3 3 1","1 1 1","1 3 1","3 1 1"], 2, "Without to_attr `bookings.all()` suddenly contains only the paid ones. That is a trap for the next reader.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.test.utils import CaptureQueriesContext
class Play(models.Model): title = models.CharField(max_length=9); text = models.TextField(default="long")
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
for t in ("Hamlet", "Faust"): Play.objects.create(title=t)
with CaptureQueriesContext(connection) as a: [p.title for p in Play.objects.defer("text")]
with CaptureQueriesContext(connection) as b: [p.text for p in Play.objects.defer("text")]
print(len(a), len(b), list(Play.objects.order_by("pk").values_list("title", flat=True)))`, ["1 1 ['Hamlet', 'Faust']","1 3 ['Hamlet', 'Faust']","1 2 [('Hamlet',), ('Faust',)]","3 3 ['Hamlet', 'Faust']"], 1, "Whoever touches a deferred column pays one query per object.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
class Show(models.Model): title = models.CharField(max_length=9)
class Booking(models.Model): show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name="bookings")
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
from django.core.exceptions import FieldError
Show.objects.create(title="Hamlet")
try: print(len(Show.objects.select_related("bookings")))
except FieldError as e: print(type(e).__name__, end=" ")
print(len(Show.objects.prefetch_related("bookings")))`, ["1 1","0 1","FieldError 0","FieldError 1"], 3, "select_related takes only relations with one row at the other end.", {"lib":"Django 6.1"}],
  ["t", "What is the N+1 problem, why is it so frequent in Django, and how do you find it?", "A list is loaded with one query, and then each row causes further queries, because relations are loaded lazily on access. In Django `show.play.title` looks like an attribute, and it often stands in a template, a serializer or __str__, far away from the query. The result is right, so no functional test fails. I find it by counting: Debug Toolbar while developing, assertNumQueries with several rows in tests, traces with many short database spans in production."],
  ["t", "Compare `select_related` and `prefetch_related`.", "select_related writes a JOIN into the same query and builds the related objects from it. It works for foreign keys and one-to-one relations, where there is one row at the other end. prefetch_related sends one more query per relation with an IN list and joins in Python. It works for all relations, also many-to-many and backwards. A JOIN repeats wide rows; a prefetch loads all related rows into memory. Both can be combined along a path."],
  ["t", "You use `prefetch_related`, and still there is one query per row. What are the possible reasons?", "The prefetched rows are used only for `.all()`. A filter, order_by, first or values on the manager is a new queryset and asks again. The remedy is filtering in Python, or a Prefetch object with its own queryset and to_attr. Other reasons: a different relation than the prefetched one is touched, a further level such as booking.customer was forgotten, or the objects were loaded again by another query, for example in a property or a permission check."],
  ["t", "Explain the three fetch modes of Django 6.1 and when you use each.", "FETCH_ONE is the default: accessing a relation that is not loaded fetches it for this one object. FETCH_PEERS fetches it for all objects that came from the same queryset, so N+1 becomes one extra query without naming the relation; good as a default for a model or for generic code. FETCH_RAISE raises FieldFetchBlocked; good for lists, exports and hot endpoints where everything must be loaded on purpose. They cover foreign keys, one-to-one and deferred fields, not reverse managers."],
  ["t", "How do you prevent a page from becoming slow again after you have repaired it?", "I put loading, ordering and annotations into one named queryset method and set FETCH_RAISE there, so that an access to something not loaded fails. Beside it stands a test with assertNumQueries and at least three rows, because with one row N+1 is invisible. In production I watch the number of queries per request by tracing. If a template needs a new relation, the test fails, and there is exactly one place to change."],
  ["t", "How do you process ten million rows in a management command?", "Not with a plain loop, since the queryset keeps every object. Either iterator with a chunk_size, which streams the rows, or better for long jobs packages along the primary key: filter(pk__gt=last), order by pk, slice. Each package is a short transaction, holds no cursor open and can be continued after an interruption by remembering the last key. I write with bulk_update or update, load only the columns I need, and log the progress."],
  ["t", "When do `only()` and `defer()` help, and what is the danger?", "They leave out columns, which pays if a column is really wide: long texts, JSON or binary data in a list that does not show them. With small columns it is not measurable. The danger is that some code, perhaps a method or __str__, touches the deferred column, and then there is one query per object, a new N+1. FETCH_PEERS reduces that to one, FETCH_RAISE makes it visible. If no objects are needed, values_list is simpler and cheaper."],
  ["t", "A single query takes two seconds. How do you go about it?", "I take its SQL and run explain with analyze on a database with realistic amounts of data. I look for sequential scans over large tables, wrong estimates and sorts. Then I check the conditions: functions on a column or a leading wildcard cannot use a plain index. I add an index that begins with the filtered columns, perhaps a partial one, and measure again. If it is an aggregation over everything, I consider a prepared table or materialised view instead."],
  ["t", "Why not simply put `select_related` for everything into the default manager?", "Then every query of the project, also exists checks, small lookups and updates that load an object, joins tables it does not need. Rows get wider, plans get more complicated, and nobody sees at the call site what is loaded. Which relations are needed depends on the page, so loading belongs into named queryset methods or into the view. A general default that is harmless is rather the fetch mode FETCH_PEERS, because it costs something only when a relation is used."],
  ["t", "In which order do you optimise a slow page?", "First I count the queries; many similar ones mean N+1, repaired with select_related, prefetch_related or annotate. Next I look at the slowest single query and its plan, and at indexes. Then at Python: too many objects, a heavy serializer or template, where values or pagination help. A cache comes last, because it hides the problem only until it is empty, and brings questions of invalidation. After every step I measure, so that I know what has helped."],
  ["c", "Prefetch by hand", "Write `prefetch(parents, fetch, key, to_attr, limit=None)`. `parents` is a list of objects with `id`. `fetch(ids)` stands for the query: it gets a sorted list of ids **without doubles** and returns dicts; `key` is the name of the entry that contains the id of the parent. Set on every parent the attribute `to_attr` with the list of its rows, in the order of `fetch`, at most `limit` per parent; parents without rows get an empty list of their own. The same id may occur several times among the parents (different objects). `fetch` is called at most once per 500 ids, and not at all without parents. Return the number of calls.", `def prefetch(parents, fetch, key, to_attr, limit=None):
    for p in parents:
        setattr(p, to_attr, fetch([p.id])[:limit])
    return len(parents)`, `class Obj:
    def __init__(self, id): self.id = id
calls = []
data = [{"show": s, "n": n} for n, s in enumerate([1, 2, 1, 3, 1, 99])]
def fetch(ids):
    calls.append(ids); return [d for d in data if d["show"] in ids]
a, b, c, d = Obj(1), Obj(4), Obj(2), Obj(1)
assert prefetch([a, b, c, d], fetch, "show", "bookings") == 1 and calls == [[1, 2, 4]], calls
assert [r["n"] for r in a.bookings] == [0, 2, 4] and [r["n"] for r in d.bookings] == [0, 2, 4] and [r["n"] for r in c.bookings] == [1]
assert b.bookings == []
prefetch([a, b], fetch, "show", "two", limit=2)
assert [r["n"] for r in a.two] == [0, 2] and b.two == []
b.two.append(1); assert b.bookings == [], "own lists"
a.bookings.clear(); assert len(d.bookings) == 3, "two objects with the same id must not share a list"
del calls[:]
assert prefetch([], fetch, "show", "x") == 0 and calls == []
many = [Obj(i) for i in range(1100, 0, -1)]
assert prefetch(many, fetch, "show", "x") == 3 and [len(c) for c in calls] == [500, 500, 100] and calls[0][0] == 1`, `from collections import defaultdict

def prefetch(parents, fetch, key, to_attr, limit=None):
    ids = sorted({p.id for p in parents})
    groups, calls = defaultdict(list), 0
    for start in range(0, len(ids), 500):
        calls += 1
        for row in fetch(ids[start:start + 500]):
            groups[row[key]].append(row)
    for p in parents:
        rows = groups[p.id]
        setattr(p, to_attr, list(rows if limit is None else rows[:limit]))
    return calls`],
  ["c", "Lazy relations with three modes", "Write `load(rows, fetch, mode=\"one\")`. `rows` are dicts with `id` and `play_id` (may be `None`). Return a list of objects with `id`, `play_id` and the attribute `play`, which is fetched only at the first access and then kept. `fetch(ids)` gets a sorted list without doubles and returns a dict id → play. Modes: `\"one\"` fetches only for this object; `\"peers\"` for all objects of this list that still exist and have not fetched their play yet; `\"raise\"` raises `Blocked` with the text `play blocked`. A `play_id` of `None` gives `None` in every mode without fetching. If the play is missing in the answer of `fetch`, the access raises `LookupError`, but the peers that were found are kept. The list must not keep objects alive that nobody uses any more.", `class Blocked(Exception): pass

class Show:
    def __init__(self, row, fetch):
        self.id, self.play_id = row["id"], row["play_id"]
        self.play = fetch([self.play_id])[self.play_id]

def load(rows, fetch, mode="one"):
    return [Show(r, fetch) for r in rows]`, `import gc
calls, plays = [], {1: "Hamlet", 2: "Faust"}
def fetch(ids): calls.append(ids); return {i: plays[i] for i in ids if i in plays}
rows = [{"id": i, "play_id": p} for i, p in enumerate([1, 2, 1, None, 9])]
one = load(rows, fetch)
assert calls == [], "nothing at loading"
assert one[0].play == "Hamlet" and one[0].play == "Hamlet" and one[2].play == "Hamlet" and calls == [[1], [1]], calls
del calls[:]
peers = load(rows, fetch, "peers")
assert peers[3].play is None and calls == []
assert peers[1].play == "Faust" and peers[0].play == "Hamlet" and calls == [[1, 2, 9]], calls
try: peers[4].play
except LookupError: pass
else: raise AssertionError("play 9 does not exist")
del calls[:]
some = load(rows, fetch, "peers")
del some[1]; gc.collect()
assert some[0].play == "Hamlet" and calls == [[1, 9]], calls
strict = load(rows, fetch, "raise")
assert strict[0].play_id == 1 and strict[3].play is None
try: strict[0].play
except Blocked as e: assert str(e) == "play blocked"
else: raise AssertionError("must be blocked")`, `import weakref

class Blocked(Exception): pass
MISSING = object()

class Show:
    def __init__(self, row, fetch, mode, peers):
        self.id, self.play_id = row["id"], row["play_id"]
        self._fetch, self._mode, self._peers, self._play = fetch, mode, peers, MISSING

    @property
    def play(self):
        if self.play_id is None:
            return None
        if self._play is MISSING:
            if self._mode == "raise":
                raise Blocked("play blocked")
            group = [self]
            if self._mode == "peers":
                group = [p for ref in self._peers if (p := ref()) is not None and p.play_id is not None and p._play is MISSING]
            found = self._fetch(sorted({s.play_id for s in group}))
            for s in group:
                if s.play_id in found:
                    s._play = found[s.play_id]
            if self._play is MISSING:
                raise LookupError(self.play_id)
        return self._play

def load(rows, fetch, mode="one"):
    peers = []
    shows = [Show(r, fetch, mode, peers) for r in rows]
    peers.extend(weakref.ref(s) for s in shows)
    return shows`],
  ["c", "A detector for N+1", "Write `suspects(queries, limit=3)`. `queries` is a list of SQL texts in the order in which they were sent. Two queries are of the same shape if they differ only in values: replace texts in single quotes (`''` inside is a doubled quote), whole and decimal numbers that stand alone (not digits within names such as `t1`) and complete `IN (…)` lists by `?`, and treat several blanks and line breaks as one blank. Return a list of `(count, shape)` for shapes that occur at least `limit` times, the most frequent first, equal ones in the order of their first appearance. An IN list becomes `IN (?)`, whatever its length. Only statements that begin with `SELECT` count (any case).", `from collections import Counter

def suspects(queries, limit=3):
    return [(n, q) for q, n in Counter(queries).most_common() if n >= limit]`, `q = ["SELECT * FROM show ORDER BY id LIMIT 20"]
for i in range(4): q += [f"SELECT t1.title  FROM play t1\\n WHERE t1.id = {i}", f"SELECT * FROM room WHERE name = 'It''s {i}'"]
q += [f"UPDATE show SET sold = {i}" for i in range(9)] + ["SELECT * FROM b WHERE id IN (1, 2)", "select 1.5", "SELECT * FROM b WHERE id IN (7)", "SELECT * FROM b WHERE id IN (3, 4, 5)", "SELECT * FROM b WHERE id IN ('a', 'b)')"]
got = suspects(q)
assert got == [(4, "SELECT t1.title FROM play t1 WHERE t1.id = ?"), (4, "SELECT * FROM room WHERE name = ?"), (4, "SELECT * FROM b WHERE id IN (?)")], got
assert suspects(q, 5) == [] and suspects([]) == []
assert suspects(["select 1.5", "select 22"], 2) == [(2, "select ?")]
assert suspects(["SELECT a FROM t WHERE x = 1 AND y = 'b 2'"] * 2, 2) == [(2, "SELECT a FROM t WHERE x = ? AND y = ?")]`, `import re
from collections import Counter

def shape(sql):
    sql = re.sub(r"'(?:[^']|'')*'", "?", sql)
    sql = re.sub(r"(?<![\\w.])\\d+(?:\\.\\d+)?(?!\\w)", "?", sql)
    sql = re.sub(r"\\bIN \\(\\?(?:\\s*,\\s*\\?)*\\)", "IN (?)", sql, flags=re.I)
    return " ".join(sql.split())

def suspects(queries, limit=3):
    count = Counter(shape(q) for q in queries if q.lstrip()[:6].upper() == "SELECT")
    return [(n, s) for s, n in count.most_common() if n >= limit]`],
],
/* == end django-orm-performance == */
/* == django-admin == */
'django-admin': [
  ["m", "For whom is the Django admin made?", ["For all visitors of a website","For trusted staff who maintain data","Only for developers with access to the shell","For customers with limited rights"], 1, "It is a back office. Visitors get pages of your own."],
  ["m", "What does `admin.site.register(Play)` give you?", ["Only an entry in the menu","A REST interface","List, forms for adding and changing, deletion, and a history","A table in the database"], 2, "All of it is built from the description of the model."],
  ["m", "The dropdown shows “Show object (17)”. What is missing?", ["A `__str__` in the model","`list_display`","A `verbose_name`","The permission to view"], 0, "This text is used in lists, dropdowns, messages and in the history."],
  ["m", "How do you add a calculated column that can be sorted?", ["With `list_editable`","With `readonly_fields`","That is impossible","With a method and `@admin.display(ordering=\"…\")`"], 3, "`ordering` names the field or annotation by which the database sorts."],
  ["m", "`search_fields = [\"name\"]` is slow on a million rows. Why?", ["The admin loads all rows into Python","It searches by `icontains`, and an ordinary index does not help there","Searches are never cached","`name` is no primary key"], 1, "`\"=code\"` or `\"^name\"` limit the search and can use an index."],
  ["m", "What does `\"=code\"` mean in `search_fields`?", ["The column is compulsory","Search at the beginning of the word","Search for the exact value","Sort by `code`"], 2, "`^` stands for the beginning."],
  ["m", "The list of bookings sends one query per line, although `show` stands in `list_display`. Why?", ["`Show.__str__` follows a further relation, which was not loaded","The admin never uses JOINs","`list_per_page` is too large","The history is loaded per line"], 0, "`list_select_related = [\"show__play\"]` helps."],
  ["m", "Which value for `list_select_related` is deprecated since Django 6.1?", ["`False`","A list","A tuple","`True`"], 3, "It follows all relations blindly. Name those you need."],
  ["m", "A `ForeignKey` has 5,000 possible targets. What do you use in the form?", ["`list_filter`","`autocomplete_fields`","`radio_fields`","`filter_vertical`"], 1, "It searches while typing. The admin of the target needs `search_fields`."],
  ["m", "Which fields should be in `readonly_fields`?", ["All compulsory fields","Fields with an index","Those that a service or the database manages, such as a counter","Foreign keys"], 2, "A counter changed by hand no longer fits its rows."],
  ["m", "What is an inline?", ["A field within the list that can be edited","A piece of JavaScript","A short form of `fieldsets`","The form for related rows on the page of the parent"], 3, "`TabularInline` as a table, `StackedInline` one below the other."],
  ["m", "A show has 800 bookings as an inline, and saving gives 400. What is the reason?", ["The request has more than 1,000 fields","The transaction lasts too long","Inlines are limited to 100 rows","The CSRF token has expired"], 0, "`DATA_UPLOAD_MAX_NUMBER_FIELDS`. Better a link to the filtered list."],
  ["m", "What does an action get as arguments besides `self`?", ["The object and the form","The request and a queryset of the chosen rows","A list of numbers","Only the request"], 1, "Usually it calls a service for each object and then `message_user`."],
  ["m", "An action does `queryset.update(cancelled=True)`. What is dangerous about it?", ["It is not atomic","It is too slow","`save()`, signals and your service are skipped","It changes all rows of the table"], 2, "Nobody is refunded, nobody is informed."],
  ["m", "What does `permissions=[\"change\"]` do in `@admin.action`?", ["It gives the right to the user","It checks each single object","It asks once more before running","The action is offered only to those who have this right for the model"], 3, "Without it, everybody who may see the list could run it."],
  ["m", "Somebody has `is_staff` but no permission. What happens at `/admin/box/show/`?", ["403","404","The list without buttons","A redirect to the login"], 0, "`is_staff` only opens the door."],
  ["m", "How do you make sure that staff see only the shows of their own house?", ["With a group for each house","With `list_filter`","`get_queryset(request)` filters by the house of the user","With `readonly_fields`"], 2, "Permissions hold for the table, not for rows. Think of the dropdowns as well."],
  ["m", "A booking created in the admin has no ticket. Why?", ["`on_commit` does not work in the admin","The admin saves the model and does not call `services.book()`","The mail goes to the superuser","Inlines suppress signals"], 1, "Constraints, read-only models or `save_model` close this gap."],
  ["m", "What is **not** in the history of the admin (`LogEntry`)?", ["Adding by the form","Changes by the form","Deleting by the form","Changes made by your own code or by `queryset.update()` in an action"], 3, "Log them yourself, for instance with `log_change`."],
  ["m", "When is a page of your own better than the admin?", ["When a task goes over several tables and has steps and a preview","For master data","For looking up a single booking","As soon as there are more than ten models"], 0, "If you override more and more of the admin, you are working against it."],
  ["o", `class Admin:
    list_display = ("__str__",)
    def columns(self, row): return [str(row) if n == "__str__" else getattr(row, n) for n in self.list_display]
class ShowAdmin(Admin): list_display = ("title", "seats")
class Show:
    title, seats = "Hamlet", 100
    def __str__(self): return "a show"
print(Admin().columns(Show()), ShowAdmin().columns(Show()))`, ["['Hamlet', 100] ['Hamlet', 100]","['a show'] ['title', 'seats']","['a show'] ['Hamlet', 100]","['__str__'] ['Hamlet', 100]"], 2, "That is how the attributes of a class describe a page. The default shows only `__str__`."],
  ["o", `rows = [{"name": "Ada Lovelace", "play": "Hamlet"}, {"name": "Ben Hamlin", "play": "Faust"}, {"name": "Cem", "play": "Hamlet"}]
def search(q): return [r["name"] for r in rows if all(any(w in v.lower() for v in r.values()) for w in q.lower().split())]
print(search("ham"), search("ada ham"))`, ["['Ada Lovelace', 'Ben Hamlin', 'Cem'] ['Ada Lovelace']","['Cem', 'Ada Lovelace'] ['Ada Lovelace', 'Ben Hamlin', 'Cem']","['Ben Hamlin'] []","['Ada Lovelace', 'Ben Hamlin', 'Cem'] []"], 0, "Each word must occur, but it may be in any of the search fields."],
  ["o", `rights = {"box office": {"view_show", "change_booking"}, "direction": {"view_show", "change_show"}}
def may(user, right): return user.get("super", False) or any(right in rights[g] for g in user["groups"])
ada = {"groups": ["box office", "direction"]}
ben = {"groups": ["box office"]}
print(may(ada, "change_show"), may(ben, "change_show"), may({"super": True}, "anything"))`, ["True True True","False False True","True False True","True False False"], 2, "The rights of all groups add up, and a superuser skips the check."],
  ["o", `log = []
class Row:
    def __init__(self, n): self.n, self.open = n, True
    def save(self): log.append(self.n)
rows = [Row(1), Row(2)]
def update(rows, **kw):
    for r in rows: r.__dict__.update(kw)
update(rows, open=False)
rows[0].save()
print([r.open for r in rows], log)`, ["[False, False] [1, 2]","[False, True] [1]","[False, False] []","[False, False] [1]"], 3, "`update` changes all, but calls no `save`. What hangs on `save` does not happen."],
  ["o", `shows = [("Hamlet", "north"), ("Faust", "south")]
class Admin:
    def get_queryset(self, user): return list(shows)
    def get_object(self, user, title): return next((s for s in self.get_queryset(user) if s[0] == title), 404)
class HouseAdmin(Admin):
    def get_queryset(self, user): return [s for s in super().get_queryset(user) if s[1] == user]
print(Admin().get_object("south", "Hamlet"), HouseAdmin().get_object("south", "Hamlet"))`, ["('Hamlet', 'north') ('Hamlet', 'north')","('Hamlet', 'north') 404","404 404","('Hamlet', 'north') None"], 1, "The page of a single object goes through get_queryset as well, so the address does not help either."],
  ["o", `fields_per_row, limit = 4, 1000
def save(rows, extra=3): return 400 if (rows + extra) * fields_per_row > limit else 200
print(save(200), save(248), save(250, extra=0))`, ["200 200 400","200 200 200","200 400 200","400 400 200"], 2, "(248 + 3) × 4 = 1004 is too much, 250 × 4 = 1000 is just allowed."],
  ["o", `class Permission:
    def __init__(self, *rights): self.rights = set(rights)
class Admin:
    actions = {"close": "change", "export": "view"}
    def get_actions(self, user): return [a for a, r in self.actions.items() if r in user.rights]
print(Admin().get_actions(Permission("view")), Admin().get_actions(Permission("change", "view")))`, ["['close', 'export'] ['close', 'export']","[] ['close']","['export'] ['export', 'close']","['export'] ['close', 'export']"], 3, "An action is only offered to those who have its right."],
  ["o", `children = {("play", 1): [("show", 5), ("show", 6)], ("show", 5): [("booking", 1), ("booking", 2)], ("show", 6): []}
def cascade(node):
    result = [node]
    for child in children.get(node, []): result += cascade(child)
    return result
found = cascade(("play", 1))
print(len(found), [n for t, n in found if t == "booking"])`, ["3 []","4 [1, 2]","5 [5, 6]","5 [1, 2]"], 3, "That is what the page before deleting counts: one play, two shows, two bookings."],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=["django.contrib.contenttypes", "django.contrib.auth", f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.contrib.auth.models import Group, Permission, User
from django.contrib.contenttypes.models import ContentType
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
right = Permission.objects.create(codename="change_show", name="x", content_type=ContentType.objects.create(app_label="box", model="show"))
group = Group.objects.create(name="direction"); group.permissions.add(right)
ada = User.objects.create_user("ada"); ada.groups.add(group)
boss = User.objects.create_superuser("boss")
print(ada.has_perm("box.change_show"), ada.has_perm("change_show"), boss.has_perm("box.nix"), ada.is_staff)`, ["True True True False","True False True False","True False False True","False False True False"], 1, "The right is called with the label of the app. A superuser has even rights that do not exist. The group does not open the admin.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
class Show(models.Model):
    title = models.CharField(max_length=9); free = models.IntegerField(default=1)
class Good(models.Model):
    title = models.CharField(max_length=9)
    def __str__(self): return self.title
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
print(Show.objects.create(title="Hamlet"), "|", Good.objects.create(title="Hamlet"), "|", Good._meta.verbose_name_plural)`, ["Show object (1) | Hamlet | goods","Hamlet | Hamlet | goods","Show object (1) | Hamlet | Goods","<Show: 1> | Hamlet | good"], 0, "Without `__str__` nobody recognises the row. The plural is formed by adding an s.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=["django.contrib.contenttypes", "django.contrib.auth", f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.contrib.admin import ModelAdmin, action
@action(description="Close shows", permissions=["change"])
def close(admin, request, queryset): pass
print(close.short_description, close.allowed_permissions, ModelAdmin.list_per_page, ModelAdmin.list_display)`, ["close ['change'] 100 ()","Close shows ['change'] 25 ('__str__',)","Close shows change 100 ('id',)","Close shows ['change'] 100 ('__str__',)"], 3, "The decorator only hangs attributes on the function. A list has 100 rows per page by default.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models import Count, F
class Show(models.Model): seats = models.IntegerField()
class Booking(models.Model): show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name="bookings")
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
a, b = Show.objects.create(seats=5), Show.objects.create(seats=2)
for _ in range(4): Booking.objects.create(show=a)
qs = Show.objects.annotate(free=F("seats") - Count("bookings"))
print([(s.pk, s.free) for s in qs.order_by("-free")])`, ["[(1, 5), (2, 2)]","[(1, 1), (2, 2)]","[(2, 2), (1, 1)]","[(2, 2)]"], 2, "Such an annotation in `get_queryset` gives a column that can be sorted by `ordering=\"free\"`.", {"lib":"Django 6.1"}],
  ["t", "What do you use the Django admin for, and what not?", "For staff who maintain data: master data, corrections, support, looking something up, and in the early phase of a project also for tasks that will get pages of their own later. It thinks in tables and rows. I do not use it for visitors or customers, not for processes over several tables with steps and previews, and not where the page must look in a special way. As soon as I override templates and forms again and again, a view with a form is simpler and easier to test."],
  ["t", "The changelist of a model is slow. How do you proceed?", "First I count the queries with the Debug Toolbar. Many similar ones come from a __str__ or a column that follows relations: list_select_related with an explicit list, or prefetch and annotate in get_queryset. If the search is slow, I limit search_fields and use the exact or prefix form that fits an index. For very large tables I switch off show_full_result_count, use a smaller list_per_page and avoid filters with many values. Then I pin the number of queries in a test."],
  ["t", "How do permissions work in the admin?", "is_staff allows somebody to enter, is_superuser skips all checks. For each model there are view, add, change and delete, given preferably to groups. The ModelAdmin asks has_view_permission and its relatives, which I can override, also for a single object. Permissions hold for the table; which rows somebody sees is decided by get_queryset, and choices in dropdowns by formfield_for_foreignkey. Actions name the permissions they need. I test it with a user who has only a few rights."],
  ["t", "Why is it a problem that the admin saves models directly, and what do you do about it?", "The admin calls the ModelForm and save, not my service functions. So everything that stands only in the service is missing: counters, mails, checks under a lock. I put rules that must always hold into constraints. Models that only a service may write are read-only in the admin, without add and delete, and I offer the process as an action which calls the service. For small additions I override save_model and call the service there. For larger processes I write a page of my own."],
  ["t", "How do you write a good admin action?", "It gets the request and a queryset. I give it a clear description and the permissions it needs. In it I call the service for each object, in a sensible transaction, and collect errors instead of stopping at the first one, then report with message_user how many worked. I avoid queryset.update when save or the service matter. For dangerous actions I show a page that asks for confirmation. Long work goes to a background task. Since Django 6.1 location lets the same action appear on the page of one object as well."],
  ["t", "How do you secure the admin in production?", "It should not be open to the public internet, but behind a VPN or an access proxy. In addition a second factor, or the login of the company, HTTPS and short sessions. Only few superusers, everybody else gets rights through groups. Login attempts are limited and watched. A different address only keeps simple robots away. Updates of Django are installed quickly. And I remove rights when people leave, and check that the DEBUG setting is off, since error pages reveal a lot."],
  ["t", "What are inlines good for, and where are their limits?", "An inline shows related rows on the page of the parent, for instance the prices of a show, and saves everything together in one transaction. It is good for few rows that belong together. With hundreds of rows the page becomes slow, each foreign key builds a dropdown per row, and the number of fields per request is limited to 1,000 by default. Then I use a link to the filtered list, or a read-only inline that shows the last few. I set extra to 0 so that no empty rows appear."],
  ["t", "Is the history in the admin an audit log?", "Only partly. LogEntry records who added, changed or deleted an object through the forms of the admin, with the names of the changed fields, but not the old values. Changes by actions with update, by services, commands or raw SQL are not in it, unless I log them. Superusers could delete entries. If traceability is required, I write my own table of events in the service, append only, or use a package or triggers in the database that record each change together with the old values."],
  ["t", "How do you test your admin configuration?", "The system checks run at the start and find unknown field names. In addition I have a test that loops over all registered models, logs in as superuser and fetches the changelist, the add page and one change page, expecting 200; it finds columns that fail with empty values. Each action of my own is called with the client, and I check its effect and that a user without the right does not see it. For the most used list I fix the number of queries with assertNumQueries."],
  ["t", "Somebody wants a customer portal “simply with the admin and few rights”. What do you say?", "I advise against it. The admin assumes that its users are trusted: permissions hold for whole tables, so each list, each dropdown, each autocomplete and each search would have to be limited to the rows of the customer, and one forgotten place shows foreign data. The pages also speak the language of tables and not of tasks. A small portal with login, two lists and a form is built quickly with generic views, whose queryset is limited to the user in one place, and it can be tested and designed freely."],
  ["c", "A list as in the admin", "Write `changelist(rows, display, search=(), q=\"\", order=None, page=1, per_page=100)`. `rows` are dicts. `display` is a list of names or functions `f(row)`. Return `(head, lines, total)`: `head` are the names, for functions their attribute `description` if there is one, otherwise `__name__` with blanks instead of `_`; `lines` is a list of lists of texts: `None` and `\"\"` become `\"-\"`, `True` and `False` become `\"✔\"` and `\"✘\"`. `q` is divided into words; each must occur in at least one field of `search`, without regard to case; a field with `\"=\"` in front must be equal to the word (without regard to case), one with `\"^\"` must begin with it. Without `search`, `q` is ignored. `order` is the index of a column, or `None`; negative numbers as in `\"-1\"` do not exist, but `order=(1, True)` sorts column 1 in descending order. Functions can be sorted only if they have the attribute `ordering`, the name of a field; otherwise `ValueError`. Rows with `None` come last, always; equal ones keep their order. `total` is the number of rows found.", `def changelist(rows, display, search=(), q="", order=None, page=1, per_page=100):
    found = [r for r in rows if not q or any(q in str(r[f]) for f in search)]
    return list(display), [[str(r[d]) for d in display] for r in found], len(found)`, `R = [{"t": "Hamlet", "n": 92, "open": True, "c": "A1"}, {"t": "Faust", "n": None, "open": False, "c": "B2"}, {"t": "Hamlet for Kids", "n": 3, "open": True, "c": "A12"}, {"t": "", "n": 92, "open": True, "c": "C3"}]
def free_seats(r): return 100 - (r["n"] or 0)
def sold(r): return r["n"]
sold.description, sold.ordering = "tickets", "n"
head, lines, total = changelist(R, ["t", "n", "open", free_seats, sold])
assert head == ["t", "n", "open", "free seats", "tickets"] and total == 4
assert lines[0] == ["Hamlet", "92", "✔", "8", "92"] and lines[1] == ["Faust", "-", "✘", "100", "-"] and lines[3][0] == "-"
T = lambda **k: [l[0] for l in changelist(R, ["t", "n", sold, free_seats], **k)[1]]
assert T(search=["t", "c"], q="ham") == ["Hamlet", "Hamlet for Kids"] and T(search=["t", "c"], q="KIDS a1") == ["Hamlet for Kids"]
assert T(search=["=c"], q="a1") == ["Hamlet"] and T(search=["^t"], q="for") == [] and T(search=["^t"], q="FAU") == ["Faust"] and len(T(q="nix")) == 4
assert T(order=1) == ["Hamlet for Kids", "Hamlet", "-", "Faust"] and T(order=(1, True)) == ["Hamlet", "-", "Hamlet for Kids", "Faust"], T(order=(1, True))
assert T(order=2) == T(order=1)
try: T(order=3)
except ValueError: pass
else: raise AssertionError("free_seats has no ordering")
h, l, n = changelist(R, ["t"], page=2, per_page=3); assert (l, n) == ([["-"]], 4)
assert changelist([{"n": 0}], ["n"])[1] == [["0"]] and changelist([], ["n"]) == (["n"], [], 0)`, `def changelist(rows, display, search=(), q="", order=None, page=1, per_page=100):
    def fits(row, field, word):
        text = lambda name: str("" if row[name] is None else row[name]).lower()
        if field[0] == "=": return text(field[1:]) == word
        if field[0] == "^": return text(field[1:]).startswith(word)
        return word in text(field)

    def show(value):
        if value is None or value == "": return "-"
        if value is True: return "✔"
        if value is False: return "✘"
        return str(value)

    found = list(rows)
    if search:
        for word in q.lower().split():
            found = [r for r in found if any(fits(r, f, word) for f in search)]
    if order is not None:
        index, down = order if isinstance(order, tuple) else (order, False)
        column = display[index]
        field = getattr(column, "ordering", None) if callable(column) else column
        if field is None:
            raise ValueError("this column cannot be sorted")
        filled = sorted((r for r in found if r[field] is not None), key=lambda r: r[field], reverse=down)
        found = filled + [r for r in found if r[field] is None]
    head = [getattr(d, "description", d.__name__.replace("_", " ")) if callable(d) else d for d in display]
    part = found[(page - 1) * per_page:page * per_page]
    return head, [[show(d(r) if callable(d) else r[d]) for d in display] for r in part], len(found)`],
  ["c", "Who may do what", "Write the class `Rights`. `Rights(groups)` gets a dict group → set of rights such as `\"change_show\"`. A user is a dict with `staff`, `super`, `active` (`True` if missing; the others `False` if missing), `groups` (list) and `rights` (set), all of them optional. `may(user, action, model)` with the actions `view`, `add`, `change`, `delete`: whoever is not active or not staff may do nothing, not even a superuser. `super` may do everything. Whoever may change may also view; `add` and `delete` do not include it. Unknown groups are ignored, an unknown action raises `ValueError`, whoever asks. `menu(user, models)` returns a dict model → list of allowed actions in the order above, without models for which there is none. `actions(user, model, actions)` gets a dict name → required action or `None` and returns the names that may be used; `None` means that everybody who may view the model can use it.", `class Rights:
    def __init__(self, groups): self.groups = groups
    def may(self, user, action, model):
        return user["super"] or any(f"{action}_{model}" in self.groups[g] for g in user["groups"])`, `r = Rights({"box office": {"view_show", "change_booking"}, "direction": {"add_show", "delete_play"}})
boss = {"staff": True, "super": True}
ada = {"staff": True, "groups": ["box office", "nix"], "rights": {"delete_show"}}
assert r.may(boss, "delete", "x") and not r.may({**boss, "staff": False}, "view", "x") and not r.may({**boss, "active": False}, "view", "x")
assert r.may(ada, "view", "show") and not r.may(ada, "change", "show") and r.may(ada, "delete", "show")
assert r.may(ada, "change", "booking") and r.may(ada, "view", "booking"), "change includes view"
eva = {"staff": True, "groups": ["direction"]}
assert r.may(eva, "add", "show") and not r.may(eva, "view", "show")
assert not r.may({}, "view", "show") and r.may(ada, "view", "show") is True
for user in (boss, {}, ada):
    try: r.may(user, "publish", "show")
    except ValueError: pass
    else: raise AssertionError("unknown action")
assert r.menu(ada, ["play", "show", "booking"]) == {"show": ["view", "delete"], "booking": ["view", "change"]}
assert r.menu(boss, ["play"]) == {"play": ["view", "add", "change", "delete"]} and r.menu({}, ["play"]) == {}
A = {"close": "change", "export": None, "delete": "delete"}
assert r.actions(ada, "show", A) == ["export", "delete"] and r.actions(eva, "show", A) == [] and r.actions(boss, "show", A) == list(A)
assert r.actions(ada, "booking", A) == ["close", "export"]`, `class Rights:
    ACTIONS = ("view", "add", "change", "delete")

    def __init__(self, groups): self.groups = groups

    def may(self, user, action, model):
        if action not in self.ACTIONS:
            raise ValueError(f"unknown action {action!r}")
        if not user.get("active", True) or not user.get("staff", False):
            return False
        if user.get("super", False):
            return True
        own = set(user.get("rights", ()))
        for group in user.get("groups", ()):
            own |= self.groups.get(group, set())
        wanted = {f"{action}_{model}"} | ({f"change_{model}"} if action == "view" else set())
        return bool(own & wanted)

    def menu(self, user, models):
        result = {m: [a for a in self.ACTIONS if self.may(user, a, m)] for m in models}
        return {m: allowed for m, allowed in result.items() if allowed}

    def actions(self, user, model, actions):
        return [name for name, needed in actions.items() if self.may(user, needed or "view", model)]`],
  ["c", "What goes along when deleting?", "Write `deletion(db, relations, table, pk)`. `db` is a dict table → list of rows (dicts with `id`). `relations` is a list of `(child, column, parent, rule)` with the rules `\"cascade\"`, `\"protect\"` and `\"null\"`. Return `(delete, clear, protected)`: `delete` is a dict table → sorted list of ids that would be deleted, `clear` a sorted list of `(child, id, column)` that would be set to `None`, `protected` a sorted list of `(child, id)` that forbid the deletion. As in Django a row does **not** protect if it is itself deleted by a cascade on another way. A row that is deleted does not appear in `clear`. Relations may form circles, also of a table with itself. If `pk` does not exist, all three are empty. Nothing in `db` is changed.", `def deletion(db, relations, table, pk):
    delete, clear, protected = {table: [pk]}, [], []
    for child, column, parent, rule in relations:
        for row in db[child]:
            if parent == table and row[column] == pk:
                if rule == "cascade": delete.setdefault(child, []).append(row["id"])
                elif rule == "null": clear.append((child, row["id"], column))
                else: protected.append((child, row["id"]))
    return delete, clear, protected`, `db = {"play": [{"id": 1}, {"id": 2}], "show": [{"id": 5, "play": 1}, {"id": 4, "play": 1}, {"id": 6, "play": 2}],
      "booking": [{"id": 1, "show": 4, "by": 1}, {"id": 2, "show": 6, "by": 1}, {"id": 3, "show": 5, "by": None}], "customer": [{"id": 1, "friend": 2}, {"id": 2, "friend": 1}]}
import copy; old = copy.deepcopy(db)
C = [("show", "play", "play", "cascade"), ("booking", "show", "show", "cascade"), ("booking", "by", "customer", "null"), ("customer", "friend", "customer", "cascade")]
assert deletion(db, C, "play", 1) == ({"play": [1], "show": [4, 5], "booking": [1, 3]}, [], []), deletion(db, C, "play", 1)
assert deletion(db, C, "customer", 1) == ({"customer": [1, 2]}, [("booking", 1, "by"), ("booking", 2, "by")], [])
P = [("show", "play", "play", "cascade"), ("booking", "show", "show", "protect")]
assert deletion(db, P, "play", 1) == ({"play": [1], "show": [4, 5]}, [], [("booking", 1), ("booking", 3)])
assert deletion(db, P, "booking", 1) == ({"booking": [1]}, [], []) and deletion(db, P, "play", 9) == ({}, [], [])
db2 = {"house": [{"id": 1}], "room": [{"id": 1, "house": 1}], "chair": [{"id": 1, "room": 1, "house": 1}, {"id": 2, "room": 1, "house": None}]}
both = [("room", "house", "house", "cascade"), ("chair", "room", "room", "protect"), ("chair", "house", "house", "cascade")]
assert deletion(db2, both, "house", 1) == ({"house": [1], "room": [1], "chair": [1]}, [], [("chair", 2)])
n = [("room", "house", "house", "cascade"), ("chair", "room", "room", "null"), ("chair", "house", "house", "cascade")]
assert deletion(db2, n, "house", 1) == ({"house": [1], "room": [1], "chair": [1]}, [("chair", 2, "room")], [])
assert db == old`, `def deletion(db, relations, table, pk):
    if all(row["id"] != pk for row in db[table]):
        return {}, [], []
    gone, todo = {(table, pk)}, [(table, pk)]
    clear, protected = set(), set()
    while todo:
        parent, key = todo.pop()
        for child, column, target, rule in relations:
            if target != parent:
                continue
            for row in db[child]:
                if row[column] != key:
                    continue
                me = (child, row["id"])
                if rule == "cascade":
                    if me not in gone:
                        gone.add(me); todo.append(me)
                elif rule == "null":
                    clear.add((*me, column))
                else:
                    protected.add(me)
    delete = {}
    for name, key in gone:
        delete.setdefault(name, []).append(key)
    return ({name: sorted(keys) for name, keys in delete.items()},
            sorted(c for c in clear if c[:2] not in gone), sorted(protected - gone))`],
],
/* == end django-admin == */
};
