import { lesson } from '../mk.js';

export default {
/* == django-architecture == */
'django-architecture': lesson({
  min: 34,
  learn: ["Follow a request from the server to the view and back","Say what a project is, what an app is, and what INSTALLED_APPS does","Explain how settings are found and why they are lazy","Name the three phases of django.setup() and avoid code that runs too early","Separate model, template and view, and find the right place for business rules","Decide when Django fits and when a small framework is better"],
  met: ["Input", "Operation", "Result"],
  boxes: [["proj","The project","gear","settings and URLs"],["start","The start","bolt","django.setup()"],["chain","The chain","layers","handler and middleware"],["app","The app","box","models, views, templates"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One click", h: "What happens between the click and the page?", 
      p: ["The Lantern Theatre sells its tickets over a website. Somebody clicks on “Hamlet”, the browser asks for `/plays/7/`, and 40 milliseconds later there is a page with the title, the next evenings and the free seats. The code that the theatre wrote for this is about ten lines: a model, a view, a template and one line in a list of URLs. Everything else was done by Django: it read the request, checked it, found the view, spoke to the database, and built the answer.",
          "That is comfortable until something goes wrong. Why is there a 404 when the address looks right? Why does an import fail with “Apps aren’t loaded yet”? Why does the user not exist in one middleware, but in the next one? Whoever sees Django as magic can only guess. In fact it is a short chain of ordinary Python functions, and you can follow it with your finger. This lesson walks through it once, from the start of the process to the finished answer."],
      c: ["key","Django is a chain of ordinary functions: server, handler, middleware, URL resolver, view, and all the way back."], on: ["chain"], o: {"mem":{"l":"One click","c":["GET /plays/7/","handler → middleware → resolver → view","200 and an HTML page"],"hl":[2]}},
      f: [["chain","mem","good","handler → middleware → resolver → view"]], note: "response = handler(request)", m: ["GET /plays/7/","handler → middleware → resolver → view","200 and an HTML page"] },
    { tag: "CONCEPT", n: "Project and apps", h: "What do the two words mean?", 
      p: ["A **project** is one website: its settings, its list of URLs, and the entry points for the server. `django-admin startproject lantern` creates it: `manage.py` for the command line, and a package with `settings.py`, `urls.py`, `wsgi.py` and `asgi.py`. An **app** is a Python package for one topic, made by `manage.py startapp box_office`: models, views, templates, tests, its own migrations. A project has many apps, and an app may live in many projects: the admin and the user accounts of Django itself are nothing else.",
          "Which apps belong to the project is said by the list `INSTALLED_APPS`. An app that is not in it does not exist for Django: its tables are not created, its templates not found, its commands not known. Do not cut apps too small. If two apps import each other’s models all the time, they are one app. A good test is the sentence “This app takes care of …”: if it needs the word “and” three times, split it, and if five apps are needed for one sentence, join them."],
      c: ["key","A project is the website, an app is a package for one topic. Only what stands in INSTALLED_APPS takes part."], on: ["proj"], o: {"mem":{"l":"Project and apps","c":["a new app box_office, not in INSTALLED_APPS","manage.py makemigrations","“No changes detected”"],"hl":[2]}},
      f: [["proj","mem","good","manage.py makemigrations"]], note: "INSTALLED_APPS = [..., \"box_office\"]", m: ["a new app box_office, not in INSTALLED_APPS","manage.py makemigrations","“No changes detected”"] },
    { tag: "THEORY", n: "Settings", h: "Where do they come from?", 
      p: ["The settings are an ordinary Python module with names in capitals. Which one it is, the environment variable `DJANGO_SETTINGS_MODULE` says; `manage.py`, `wsgi.py` and `asgi.py` set it to `lantern.settings` if nobody else did. You never import that module yourself. You write `from django.conf import settings`, and this is a **lazy** object: it reads the module only when somebody asks for the first value. So the import is cheap, and it is allowed even before the settings are known.",
          "Names that your module does not define come from `django.conf.global_settings`, a file with about 150 default values. So `settings.DEBUG` is `False` if you say nothing. A single script without a project may call `settings.configure(DEBUG=True, …)` instead, once, before the first access; the programs of this module do that. Changing a setting while the program runs is not intended: many parts have read the value long ago and keep their copy. In tests there is `override_settings`, which also tells those parts."],
      c: ["key","`from django.conf import settings` is lazy: your module is read at the first access, the rest comes from the defaults."], on: ["proj"], o: {"mem":{"l":"Settings","c":["settings.DEBUG without any configuration","first access finds no module","ImproperlyConfigured"],"hl":[2]}},
      f: [["proj","mem","good","first access finds no module"]], note: "DJANGO_SETTINGS_MODULE=lantern.settings", m: ["settings.DEBUG without any configuration","first access finds no module","ImproperlyConfigured"] },
    { tag: "THEORY", n: "The start", h: "What does django.setup() do?", 
      p: ["Before the first request, `django.setup()` runs once per process. `manage.py` and `get_wsgi_application()` call it for you; a script of your own must do it itself. It sets up logging and then fills the **app registry** in three phases. First it imports every package in `INSTALLED_APPS` and creates its `AppConfig`. Then it imports the module `models` of each app, and each model class registers itself. At last it calls the method `ready()` of every config, in the order of the list.",
          "The order explains the rules. In phase one no model may be imported, so `__init__.py` and `apps.py` of an app must stay free of model imports at the top. In phase two models know each other only by name, and so a foreign key can be written as a text: `\"box_office.Play\"`. Only in `ready()` everything is there. This is the place for connecting signals and registering checks, and a wrong place for queries: `ready()` also runs for `migrate`, when the table does not exist yet."],
      c: ["key","Three phases: configs, models, ready(). Models are safe to use only after the second one."], on: ["start"], o: {"mem":{"l":"The start","c":["INSTALLED_APPS with 7 entries","configs → models → ready()","apps.ready is True"],"hl":[2]}},
      f: [["start","mem","good","configs → models → ready()"]], note: "class BoxOfficeConfig(AppConfig): def ready(self): from . import signals", m: ["INSTALLED_APPS with 7 entries","configs → models → ready()","apps.ready is True"] },
    { tag: "PROBLEM", n: "Too early", h: "Why are the apps not loaded yet?", 
      p: ["`AppRegistryNotReady: Apps aren't loaded yet.` It always means the same: a model was imported before phase two was finished. The three usual causes: a script that imports a model at the top without calling `django.setup()` first; an `__init__.py` or `apps.py` that imports from `models`; and a settings file that imports something from an app, which in turn imports models. The traceback shows the way. Read it from the bottom up, and look for the first line that belongs to you.",
          "The user model is a special case. `get_user_model()` needs a finished registry, and a models file is imported in the middle of phase two. In a foreign key write the text `settings.AUTH_USER_MODEL`, never the class. The second classic error is quieter: a query at the import of a module, for example `CHOICES = [(p.id, p.title) for p in Play.objects.all()]` in a form. It runs once at the start, so it shows old data for weeks, and on an empty database not even `migrate` works any more. Give Django a function instead, which it calls when needed."],
      c: ["warn","No model import before setup() is done, and no query while modules are being imported."], bad: ["start"], o: {"mem":{"l":"Too early","c":["from box_office.models import Play at the top of a script","no django.setup() before","AppRegistryNotReady"],"hl":[2]}},
      f: [["start","mem","bad","no django.setup() before"]], note: "import django; django.setup(); from box_office.models import Play", m: ["from box_office.models import Play at the top of a script","no django.setup() before","AppRegistryNotReady"] },
    { tag: "CONCEPT", n: "The handler", h: "Who calls Django at all?", 
      p: ["A web server such as Gunicorn accepts the connection and speaks **WSGI** with your program: it calls one function with a dictionary, `environ`, and wants a status, headers and a body. This function is `application` in `wsgi.py`, an object of the class `WSGIHandler`. It makes an `HttpRequest` out of the dictionary, sends it through the chain, and turns the `HttpResponse` back into what the server expects. For asynchronous servers such as Uvicorn there is a twin, `ASGIHandler` in `asgi.py`.",
          "The handler is created once per process, and at that moment it builds the chain of middleware. A request object, on the other hand, lives only for one request. It carries `method`, `path`, `headers`, `GET`, `POST`, `body`, and what middleware has hung onto it, such as `user` and `session`. There is no global “current request” in Django as there is in Flask: whoever needs it gets it as a parameter. That is more typing, and it makes functions easier to read and to test."],
      c: ["key","The server calls `application`. The handler lives as long as the process, the request object as long as one request."], on: ["chain"], o: {"mem":{"l":"The handler","c":["environ with PATH_INFO /plays/7/","WSGIHandler","HttpRequest, later HttpResponse"],"hl":[2]}},
      f: [["chain","mem","good","WSGIHandler"]], note: "application = get_wsgi_application()", m: ["environ with PATH_INFO /plays/7/","WSGIHandler","HttpRequest, later HttpResponse"] },
    { tag: "THEORY", n: "The onion", h: "How does middleware work?", 
      p: ["A middleware is a callable that gets the next one and wraps it. `__init__(self, get_response)` runs once at the start, `__call__(self, request)` for every request: something before, `response = self.get_response(request)`, something after. The list `MIDDLEWARE` is read from the top: the first entry is the outermost skin. A request goes in from top to bottom, and the response comes out from bottom to top. Django builds the chain from the inside, so the last one in the list is created first.",
          "So the order is not a matter of taste. `AuthenticationMiddleware` needs the session, and stands below `SessionMiddleware`; a middleware of yours that asks for `request.user` must stand below both. And whoever returns a response without calling `get_response` ends the journey: the layers below and the view never learn of the request, while the layers above still see the answer. That is how a maintenance page works. The lesson on middleware and security in the next module looks at each of the seven default ones."],
      c: ["key","In from top to bottom, out from bottom to top. Without calling get_response, everything below is skipped."], on: ["chain"], o: {"mem":{"l":"The onion","c":["MIDDLEWARE = [Clock, Guard]","Clock in, Guard in, view, Guard out, Clock out","the first one sees everything"],"hl":[2]}},
      f: [["chain","mem","good","Clock in, Guard in, view, Guard out, Clock out"]], note: "response = self.get_response(request)", m: ["MIDDLEWARE = [Clock, Guard]","Clock in, Guard in, view, Guard out, Clock out","the first one sees everything"], hub: [["fast","middleware"]] },
    { tag: "CONCEPT", n: "The resolver", h: "How is the view found?", 
      p: ["After the last middleware the handler takes the path and asks the **URL resolver**. It starts with `ROOT_URLCONF`, a module with the list `urlpatterns`, and tries the patterns from top to bottom. The first that fits wins, and the rest is never looked at. `path(\"plays/<int:pk>/\", play)` fits `/plays/7/`, and the converter turns the text into the number 7. `include()` hands the rest of the path to the list of another app. The method, GET or POST, plays no part: that is decided in the view.",
          "If nothing fits, `Http404` is raised, and with `DEBUG = True` you see a yellow page with all the patterns that were tried. Read it, for it answers most questions. A frequent case is the slash at the end: `/plays/7` does not fit. If `CommonMiddleware` is there and `APPEND_SLASH` is on, Django answers with a redirect to `/plays/7/`. Otherwise it stays at 404. For a POST a redirect would lose the data, so with DEBUG Django raises an error there instead."],
      c: ["key","From top to bottom, the first match wins. The pattern gives the view its arguments, already converted."], on: ["chain"], o: {"mem":{"l":"The resolver","c":["/plays/seven/ against plays/<int:pk>/","int does not accept letters","404, the view is never called"],"hl":[2]}},
      f: [["chain","mem","good","int does not accept letters"]], note: "resolve(\"/plays/7/\")  →  func=play, kwargs={\"pk\": 7}", m: ["/plays/seven/ against plays/<int:pk>/","int does not accept letters","404, the view is never called"] },
    { tag: "CONCEPT", n: "M, T and V", h: "What belongs where?", 
      p: ["Django speaks of **MTV**. The *model* describes the data and the rules that always hold. The *template* describes how it looks. The *view* takes a request, asks models, chooses a template and returns a response. If you know MVC from other languages: the view of Django is the controller there, the template is the view, and the part of the controller that finds the function is the URL list. There is no deeper secret in the names, but in an interview the question comes surely.",
          "What the picture leaves out: where does “a booking needs free seats, a price and a mail” go? In a view it can be used only by this one page, not by the admin, a command or the API. In `save()` of the model it runs in places where nobody expects it. Most teams put such actions into plain functions of a module, `services.py`, with a clear name: `book(show, name, seats)`. The view then reads the form, calls the function, and chooses the answer. A thin view is easy to test, because there is nothing in it."],
      c: ["key","Model: data and constant rules. Template: appearance. View: request in, response out. Actions: plain functions."], on: ["app"], o: {"mem":{"l":"M, T and V","c":["a booking from the page, the admin and a command","one function book()","the same rule in three places"],"hl":[2]}},
      f: [["app","mem","good","one function book()"]], note: "booking = book(show, name=form.cleaned_data[\"name\"], seats=2)", m: ["a booking from the page, the admin and a command","one function book()","the same rule in three places"] },
    { tag: "CONCEPT", n: "The way back", h: "What becomes of an exception?", 
      p: ["A view must return an `HttpResponse`. If it returns `None`, because a `return` was forgotten in one branch, Django raises a `ValueError` that names the view. A few exceptions are translated: `Http404` becomes 404, `PermissionDenied` 403, `SuspiciousOperation` and a broken request 400. Everything else becomes 500: it is logged under `django.request`, and with `DEBUG = False` the visitor sees only the template `500.html`. That is why `get_object_or_404(Play, pk=pk)` can end a view from any depth.",
          "The translation happens at **every** layer of the chain. So a middleware never sees an exception come out of `get_response`: it always gets a response, and a `try` around that call catches nothing. If a middleware wants the exception itself, it defines `process_exception(request, exception)`. Around everything Django sends two signals, `request_started` and `request_finished`. With the second one database connections that are too old are closed, and that explains why a long-running script does not get rid of them by itself."],
      c: ["key","Exceptions become responses at every layer: 404, 403, 400, otherwise 500 and an entry in the log."], on: ["chain"], o: {"mem":{"l":"The way back","c":["raise Http404 deep in a helper function","converted at the innermost layer","every middleware sees a 404 response"],"hl":[2]}},
      f: [["chain","mem","good","converted at the innermost layer"]], note: "play = get_object_or_404(Play, pk=pk)", m: ["raise Http404 deep in a helper function","converted at the innermost layer","every middleware sees a 404 response"] },
    { tag: "PROBLEM", n: "Two worlds", h: "What must differ in production?", 
      p: ["`startproject` writes a file for your own computer: `DEBUG = True`, an empty `ALLOWED_HOSTS`, SQLite, and a secret key in the text. With DEBUG on the internet, everybody who causes an error sees your code, your paths and many settings, and Django keeps every SQL query in memory, up to 9,000 per connection. `SECRET_KEY` signs sessions, password links and messages. Whoever knows it from your repository can forge them. So secrets come from the environment, and a missing one must stop the start: `os.environ[\"SECRET_KEY\"]` with square brackets.",
          "Many projects have `settings/base.py`, `dev.py` and `prod.py`, and each deployment names its own file in `DJANGO_SETTINGS_MODULE`. Others keep one file and read all differences from environment variables. Both work, as long as one thing holds: production is not a variant that you test for the first time on Friday evening. `manage.py check --deploy` looks for the typical errors, from the missing HTTPS redirect to an insecure cookie, and it belongs into the pipeline. In the next module there is a whole lesson on that list."],
      c: ["warn","DEBUG off, secrets from the environment, hosts named. `manage.py check --deploy` finds what you forget."], bad: ["proj"], o: {"mem":{"l":"Two worlds","c":["DEBUG = True on the server, an error in a view","page with code, paths and settings","open to every visitor"],"hl":[2]}},
      f: [["proj","mem","bad","page with code, paths and settings"]], note: "SECRET_KEY = os.environ[\"SECRET_KEY\"]", m: ["DEBUG = True on the server, an error in a view","page with code, paths and settings","open to every visitor"] },
    { tag: "TRADE-OFF", n: "Is it right for you?", h: "When Django, when something else?", 
      p: ["Django brings an ORM, migrations, an admin, forms, users, sessions and protection against the common attacks, all made for each other and maintained with a calendar: a new version about every eight months, and every third one is an **LTS** with three years of security fixes. In December 2026 that means 6.1 as the current one, 5.2 LTS until April 2028, and 6.2 LTS planned for April 2027. For shops, editorial systems, internal tools and everything with many tables and a back office it is hard to beat.",
          "The price is that you do it Django’s way. The ORM is tied to the project, so replacing it means losing the admin and the forms. Async views exist, but transactions and many libraries are still synchronous. For a small service with three JSON endpoints FastAPI is lighter: types, validation and OpenAPI come with it. Flask lies between the two and leaves every choice to you. A sentence for the interview: Django saves decisions, the small ones save weight. The question is which of the two your project has too much of."],
      c: ["key","Many tables, users and a back office: Django. A small typed API or thousands of open connections: FastAPI."], on: ["app"], o: {"mem":{"l":"Is it right for you?","c":["back office with 40 tables","models + ModelAdmin","usable on the first day"],"hl":[2]}},
      f: [["app","mem","good","models + ModelAdmin"]], note: "5.2 LTS until April 2028 · 6.1 current · 6.2 LTS planned for April 2027", m: ["back office with 40 tables","models + ModelAdmin","usable on the first day"] },
    { tag: "RECAP", n: "The whole way", h: "What do you take along?", 
      p: ["At the start the settings are found, the apps loaded, then the models, then `ready()`. The handler builds the chain of middleware once. For every request the server calls `application`, the request goes through the skins of the onion from top to bottom, the resolver takes the first pattern that fits, and the view asks models and a template and returns a response. It travels back from bottom to top. Exceptions become responses on the way. Nothing in it is magic, and each station can be called from a test.",
          "At the Lantern Theatre the click on “Hamlet” is now an open book. The address `/plays/seven/` gives a 404, because `int` does not take letters. The script for the monthly numbers calls `django.setup()` before it imports a model. The maintenance page is a middleware that stands at the top and does not call `get_response`. And the rule for bookings lives in one function that three places use. What is still missing is the heart of the matter: the plays, shows and bookings themselves. The next lesson builds the models."],
      c: ["key","settings → apps → models → ready(). Then per request: middleware, resolver, view, and back again."], on: ["chain"], o: {"mem":{"l":"The whole way","c":["click on “Hamlet”","six stations there, and back","200 in 40 ms"],"hl":[2]}},
      f: [["chain","mem","good","six stations there, and back"]], note: "server → handler → middleware → resolver → view → template", m: ["click on “Hamlet”","six stations there, and back","200 in 40 ms"],
      table: [["You see","It means"],["AppRegistryNotReady","a model was imported before setup() was done"],["ImproperlyConfigured","settings were read, but no module is named"],["404 on a correct address","another pattern came first, a converter refused, or the slash is missing"],["request has no attribute user","your middleware stands above AuthenticationMiddleware"],["view returned None","a branch without return"]] },
  ],
  code: { title: 'PYTHON', name: "request_path.py", lib: "Django 6.1", src: `import logging
import django
from django.conf import settings
from django.http import Http404, HttpResponse, JsonResponse
from django.test import Client
from django.urls import path, resolve, reverse

trace = []

class Clock:
    """The outermost skin: it sees every response, whatever happens further inside."""
    def __init__(self, get_response): self.get_response = get_response; trace.append("Clock built")
    def __call__(self, request):
        trace.append("Clock in")
        response = self.get_response(request)
        trace.append(f"Clock out ({response.status_code})")
        return response

class Guard:
    def __init__(self, get_response): self.get_response = get_response; trace.append("Guard built")
    def __call__(self, request):
        trace.append("Guard in")
        if "X-Banned" in request.headers:
            return HttpResponse("no", status=403)                     # get_response is never called
        response = self.get_response(request)
        trace.append("Guard out")
        return response

PLAYS = {7: "Hamlet", 8: "Faust"}

def play(request, pk):
    trace.append(f"view gets pk={pk!r}")
    if pk not in PLAYS: raise Http404
    return JsonResponse({"id": pk, "title": PLAYS[pk]})

urlpatterns = [path("plays/<int:pk>/", play, name="play")]

settings.configure(ROOT_URLCONF=__name__, ALLOWED_HOSTS=["testserver"], SECRET_KEY="only-for-this-demo",
                   MIDDLEWARE=[f"{__name__}.Clock", f"{__name__}.Guard"])
django.setup()
logging.disable()                                                     # no “Not Found” lines on the console

browser = Client()
def get(address, **headers):
    answer = browser.get(address, headers=headers)
    print(f"{address:15} {answer.status_code}  " + " > ".join(trace))
    trace.clear()

get("/plays/7/")
get("/plays/7/")
get("/plays/99/")
get("/plays/seven/")
get("/plays/7/", **{"X-Banned": "1"})
print(resolve("/plays/7/").func.__name__, resolve("/plays/7/").kwargs, reverse("play", args=[8]))`, out: `/plays/7/       200  Guard built > Clock built > Clock in > Guard in > view gets pk=7 > Guard out > Clock out (200)
/plays/7/       200  Clock in > Guard in > view gets pk=7 > Guard out > Clock out (200)
/plays/99/      404  Clock in > Guard in > view gets pk=99 > Guard out > Clock out (404)
/plays/seven/   404  Clock in > Guard in > Guard out > Clock out (404)
/plays/7/       403  Clock in > Guard in > Clock out (403)
play {'pk': 7} /plays/8/
` },
  codes: [{ title: 'PYTHON', name: "start_up.py", lib: "Django 6.1", src: `import sys, tempfile
from pathlib import Path
from django.apps import apps
from django.conf import settings
from django.core.exceptions import AppRegistryNotReady, ImproperlyConfigured

# A tiny app on the disk, so that Django can really load it
root = Path(tempfile.mkdtemp())
(root / "box_office").mkdir()
(root / "box_office/__init__.py").write_text("print('  phase 1: package box_office imported')\\n")
(root / "box_office/apps.py").write_text("""
from django.apps import AppConfig
class BoxOfficeConfig(AppConfig):
    name = "box_office"
    def ready(self):
        from .models import Play                 # allowed here
        print("  phase 3: ready(), the model is", Play._meta.label)
""")
(root / "box_office/models.py").write_text("""
from django.db import models
print("  phase 2: models imported")
class Play(models.Model):
    title = models.CharField(max_length=80)
""")
sys.path.insert(0, str(root))

try: settings.DEBUG
except ImproperlyConfigured: print("1. nobody has said which settings: ImproperlyConfigured")

settings.configure(INSTALLED_APPS=["box_office"], LANGUAGE_CODE="de")
print("2. own value:", settings.LANGUAGE_CODE, " default:", settings.DEBUG, settings.DEFAULT_AUTO_FIELD.rsplit(".")[-1])

try: from box_office.models import Play
except AppRegistryNotReady as why: print("3. too early:", why)
for name in [m for m in sys.modules if m.startswith("box_office")]: del sys.modules[name]

print("4. django.setup()")
import django
django.setup()
from box_office.models import Play
print("5. ready:", apps.ready, " registry:", [c.label for c in apps.get_app_configs()], " by name:", apps.get_model("box_office.Play") is Play)`, out: `1. nobody has said which settings: ImproperlyConfigured
2. own value: de  default: False BigAutoField
  phase 1: package box_office imported
  phase 2: models imported
3. too early: Apps aren't loaded yet.
4. django.setup()
  phase 1: package box_office imported
  phase 2: models imported
  phase 3: ready(), the model is box_office.Play
5. ready: True  registry: ['box_office']  by name: True
` }, { title: 'PYTHON', name: "mini_django.py", src: `# The same machine in 45 lines, without Django: chain, resolver, translated exceptions
import re

class Http404(Exception): pass
class PermissionDenied(Exception): pass

CONVERTERS = {"int": ("[0-9]+", int), "str": ("[^/]+", str)}

def path(route, view, name=None):
    converters = {}
    def group(m):
        kind, key = m[1] or "str", m[2]
        converters[key] = CONVERTERS[kind][1]
        return f"(?P<{key}>{CONVERTERS[kind][0]})"
    return re.compile(re.sub(r"<(?:(\\w+):)?(\\w+)>", group, route)), converters, view

def resolver(urlpatterns):
    def respond(request):
        for regex, converters, view in urlpatterns:                    # top to bottom, the first match wins
            if m := regex.fullmatch(request["path"].lstrip("/")):
                return view(request, **{k: converters[k](v) for k, v in m.groupdict().items()})
        raise Http404(request["path"])
    return respond

def translate(get_response):
    """Around every layer: nobody further out ever sees an exception."""
    def inner(request):
        try: return get_response(request)
        except Http404 as e: return 404, f"not found: {e}"
        except PermissionDenied: return 403, "forbidden"
        except Exception as e: return 500, f"server error ({type(e).__name__})"
    return inner

def build(middleware, urlpatterns):
    handler = translate(resolver(urlpatterns))
    for layer in reversed(middleware):                                 # from the inside to the outside
        handler = translate(layer(handler))
    return handler

def users(get_response):
    def middleware(request):
        request["user"] = request.get("cookie")
        return get_response(request)
    return middleware

def staff_only(get_response):
    def middleware(request):
        if request["path"].startswith("/office") and request["user"] != "ada": raise PermissionDenied
        return get_response(request)
    return middleware

urls = [path("plays/new/", lambda r: (200, "form")), path("plays/<int:pk>/", lambda r, pk: (200, f"play {pk + 0}")),
        path("plays/<slug>/", lambda r, slug: (200, f"play called {slug}")), path("office/", lambda r: (200, f"hello {r['user']}")),
        path("broken/", lambda r: 1 / 0)]
app = build([users, staff_only], urls)
for request in [{"path": "/plays/7/"}, {"path": "/plays/new/"}, {"path": "/plays/faust/"}, {"path": "/nothing/"},
                {"path": "/office/"}, {"path": "/office/", "cookie": "ada"}, {"path": "/broken/"}]:
    print(f"{request['path']:15}", *app(request))
wrong_order = build([staff_only, users], urls)
print("wrong order    ", *wrong_order({"path": "/office/", "cookie": "ada"}))`, out: `/plays/7/       200 play 7
/plays/new/     200 form
/plays/faust/   200 play called faust
/nothing/       404 not found: /nothing/
/office/        403 forbidden
/office/        200 hello ada
/broken/        500 server error (ZeroDivisionError)
wrong order     500 server error (KeyError)
` }, { title: 'PYTHON', name: "lantern_project.py", norun: true, src: `# lantern/settings.py  (what differs from the file that startproject writes)
import os
from pathlib import Path
BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = os.environ["SECRET_KEY"]                       # missing: the start fails, and that is right
DEBUG = os.environ.get("DEBUG") == "1"
ALLOWED_HOSTS = os.environ.get("ALLOWED_HOSTS", "").split(",")
INSTALLED_APPS = ["django.contrib.admin", "django.contrib.auth", "django.contrib.contenttypes",
                  "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles",
                  "box_office"]                              # and MIDDLEWARE, TEMPLATES, DATABASES …
ROOT_URLCONF = "lantern.urls"

# lantern/urls.py
from django.contrib import admin
from django.urls import include, path
urlpatterns = [path("admin/", admin.site.urls), path("", include("box_office.urls"))]

# box_office/apps.py
from django.apps import AppConfig
class BoxOfficeConfig(AppConfig):
    name = "box_office"
    def ready(self):
        from . import signals                                # noqa: F401  (connects the receivers)

# box_office/services.py: the action itself, without request and response
def book(show, *, name, seats): ...

# box_office/views.py: thin
def booking(request, pk):
    show = get_object_or_404(Show, pk=pk)
    form = BookingForm(request.POST or None)
    if form.is_valid():
        book(show, **form.cleaned_data)
        return redirect("show", pk=show.pk)
    return render(request, "box_office/booking.html", {"show": show, "form": form})

# monthly_numbers.py: a script outside of manage.py
import django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "lantern.settings")
django.setup()                                               # first this …
from box_office.models import Booking                        # … then the models` }],
  quiz: [["MIDDLEWARE = [A, B]. In which order do they see the response?",["A, then B","B, then A","Both at the same time"],1,"In from top to bottom, out from bottom to top: A is the outermost skin."],["When may a script import a model?",["Always","After django.setup()","Only in ready()"],1,"Before that the registry is empty: AppRegistryNotReady."],["A view raises Http404. What does a middleware further out see?",["The exception","Nothing","An ordinary response with status 404"],2,"Exceptions are turned into responses at every layer."]],
  cheat: ["Project = website (settings, URLs), app = package for one topic, listed in `INSTALLED_APPS`.","`from django.conf import settings`: lazy; your module first, then `global_settings`.","`django.setup()`: app configs → models → `ready()`. No model import before, no query during imports.","Middleware: in from top to bottom, out from bottom to top. No `get_response` = everything below is skipped.","Resolver: first match wins; converters such as `<int:pk>` give the view real numbers.","`Http404` → 404, `PermissionDenied` → 403, `SuspiciousOperation` → 400, everything else → 500 and log.","Model = data and rules, template = looks, view = request in, response out; actions in `services.py`.","Production: `DEBUG = False`, secrets from the environment, `ALLOWED_HOSTS`, `manage.py check --deploy`."],
}),
/* == end django-architecture == */
/* == django-models == */
'django-models': lesson({
  min: 38,
  learn: ["Read a model class as a table, and say what Django adds","Choose fields and their options, and keep null and blank apart","Connect models and choose on_delete deliberately, in Python or in the database","Put rules into the database with constraints, db_default and generated fields","Write querysets and managers of your own without breaking the default one","Tell abstract, multi-table and proxy inheritance apart"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cls","The class","code","class Show(models.Model)"],["field","The fields","layers","type and options"],["rel","The relations","graph","ForeignKey, on_delete"],["db","The table","db","columns, constraints"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The booking book", h: "How do plays and bookings get into the database?", 
      p: ["Until now the Lantern Theatre keeps its bookings in a thick book: on every page an evening, below it names and numbers of seats. Twice this year an evening was sold over 100 seats, once two plays stood on the same evening, and nobody knows what “Hamlet, 7” meant. A program should prevent all three. For that the theatre needs tables with rules: plays, shows (one evening of a play) and bookings.",
          "In Django you do not write the tables as SQL. You write Python classes that inherit from `models.Model`, and Django derives from them the table, the queries, the forms, the admin and the migrations. So the model file is the most important file of an app: a rule that stands here holds everywhere, a rule that is missing here has to be repeated everywhere. This lesson builds the three models step by step and asks at each point what Python checks and what the database checks."],
      c: ["key","One class per table. Rules that stand in the model hold for forms, admin, commands and API alike."], on: ["cls"], o: {"mem":{"l":"The booking book","c":["104 names on a page for 100 seats","a rule in the model","the 101st seat is refused"],"hl":[2]}},
      f: [["cls","mem","good","a rule in the model"]], note: "class Booking(models.Model): …", m: ["104 names on a page for 100 seats","a rule in the model","the 101st seat is refused"] },
    { tag: "CONCEPT", n: "Class and table", h: "What does Django make of a class?", 
      p: ["A model class has fields as class attributes. When the class is created, a metaclass collects them and puts a description into `Play._meta`: name of the table, list of fields, relations. The table is called `box_office_play`, app label plus class name, and it gets a column `id` that you did not write, because no field has `primary_key=True`. Since Django 6.0 this is a `BigAutoField` by default, 64 bits, so you never have to change it later on a large table.",
          "An instance is one row. `Play(title=\"Hamlet\")` exists only in memory, and `save()` writes it: INSERT if it has no key yet, UPDATE afterwards. `Play.objects.create(…)` does both at once. The attribute is an ordinary Python value and nothing checks its type when you assign it: `play.minutes = \"abc\"` is accepted, and only on the way into the database it fails. Always write `__str__`; the admin, the shell and every error message show it, and “Play object (7)” helps nobody."],
      c: ["key","Class = table, attribute = column, instance = row. The description lies in `_meta`, the key `id` comes by itself."], on: ["cls"], o: {"mem":{"l":"Class and table","c":["class Play in the app box_office","metaclass collects the fields","table box_office_play with id"],"hl":[2]}},
      f: [["cls","mem","good","metaclass collects the fields"]], note: "Play._meta.db_table, Play._meta.get_fields()", m: ["class Play in the app box_office","metaclass collects the fields","table box_office_play with id"] },
    { tag: "THEORY", n: "Fields and options", h: "Which field for which value?", 
      p: ["Take the type that forbids the most. `CharField(max_length=80)` for short texts, `TextField` for long ones, `PositiveIntegerField` for a number of seats, `DecimalField(max_digits=7, decimal_places=2)` for money and never a float, `DateTimeField` for a moment, `DateField` for a day. `JSONField` is for things whose form you do not control, not a way to save yourself tables. The options say more: `unique`, `db_index`, `default`, `editable`, `help_text`, `validators`.",
          "For a small fixed set there is `choices`. Write it as a class: `class Genre(models.TextChoices): DRAMA = \"drama\", \"Drama\"`. The first value lies in the database, the second is shown, and `play.get_genre_display()` delivers it. In the code you compare with `Play.Genre.DRAMA` and not with a text that somebody mistypes. A `default` may be a function; for a list or a dict it must be one, `default=list` without brackets, otherwise all rows share the same list. The system check finds that."],
      c: ["key","The strictest type that fits, `TextChoices` for fixed sets, functions for changeable defaults."], on: ["field"], o: {"mem":{"l":"Fields and options","c":["genre = \"drama\" in the table","get_genre_display()","“Drama” on the page"],"hl":[2]}},
      f: [["field","mem","good","get_genre_display()"]], note: "genre = models.CharField(max_length=10, choices=Genre, default=Genre.DRAMA)", m: ["genre = \"drama\" in the table","get_genre_display()","“Drama” on the page"] },
    { tag: "PROBLEM", n: "null and blank", h: "Why does save() accept nonsense?", 
      p: ["Two options sound alike and have nothing to do with each other. `null=True` concerns the **database**: the column may hold NULL. `blank=True` concerns the **validation**: a form may leave the field empty. For numbers and dates that may be missing you need both. For texts take only `blank=True`; the empty value is then `\"\"`. With `null=True` there would be two kinds of empty, and each query would have to ask for both. The exception is a text that is `unique`: several rows can hold NULL, but only one can hold `\"\"`.",
          "The bigger surprise: `save()` does not validate. `Play(title=\"Hamlet\", genre=\"nonsense\").save()` works, because choices, validators and `blank` are checked only by `full_clean()`, and that is called by forms and the admin, not by `save()`, `create()` or `bulk_create()`. So a script writes what it likes. Two consequences. Whoever creates objects in code calls `full_clean()` before, where it matters. And what must *never* happen belongs into the database, as a constraint."],
      c: ["warn","`null` is for the database, `blank` for forms. `save()` calls no validation."], bad: ["field"], o: {"mem":{"l":"null and blank","c":["Play(genre=\"nonsense\").save()","no check in Python, no rule in the database","the nonsense is stored"],"hl":[2]}},
      f: [["field","mem","bad","no check in Python, no rule in the database"]], note: "play.full_clean()   # ValidationError: not a valid choice", m: ["Play(genre=\"nonsense\").save()","no check in Python, no rule in the database","the nonsense is stored"] },
    { tag: "CONCEPT", n: "Relations", h: "How does a booking find its show?", 
      p: ["A show belongs to one play: `play = models.ForeignKey(Play, on_delete=models.PROTECT, related_name=\"shows\")`. In the table there is a column `play_id` with an index and a foreign key rule. In Python `show.play` is the object, fetched when you ask for it, and `show.play_id` is only the number, without a query. In the other direction `play.shows` appears, a manager with all shows of the play. Without `related_name` it would be called `play.show_set`. Choose names that read well, because you will write them in queries every day.",
          "`OneToOneField` is a foreign key that is also unique; use it for an extension such as a profile. `ManyToManyField` creates a third table with two foreign keys in the background. As soon as the connection has a property of its own, for example the *role* an actor plays, write this table yourself and name it with `through=`. Since you will almost always need such a property later, and changing over is tiresome, write the table from the beginning when in doubt."],
      c: ["key","`ForeignKey` on the side of the many, `related_name` for the way back, `through=` once the connection has data."], on: ["rel"], o: {"mem":{"l":"Relations","c":["show.play_id","number from the own row","no query; show.play needs one"],"hl":[2]}},
      f: [["rel","mem","good","number from the own row"]], note: "play.shows.filter(starts__gte=now)", m: ["show.play_id","number from the own row","no query; show.play needs one"], hub: [["sql","constraints-keys"]] },
    { tag: "THEORY", n: "on_delete", h: "What happens to the shows when a play goes?", 
      p: ["The question has no harmless answer, and so `on_delete` is compulsory. `CASCADE` deletes the shows too, and their bookings, and so on. `PROTECT` refuses with `ProtectedError` as long as there are shows. `RESTRICT` refuses too, except if the shows are deleted anyway by another way in the same call. `SET_NULL` empties the column and needs `null=True`. A rule of thumb: parts without a life of their own, such as the lines of an order, get CASCADE; things that a book-keeper asks for get PROTECT.",
          "All of these are carried out by **Django**, not by the database. It looks for the dependent rows, sends their signals, and deletes them with statements of its own. In the database stands only an ordinary foreign key. So a `DELETE` by hand in SQL behaves differently. And with a million bookings Django may have to load all of them, if signals or further relations hang on them. The method `delete()` of the dependent objects, by the way, is never called in a cascade."],
      c: ["key","CASCADE for parts, PROTECT for what has a value of its own, SET_NULL for loose references. Django does the work."], on: ["rel"], o: {"mem":{"l":"on_delete","c":["play.delete() with 3 shows, PROTECT","Django finds the shows first","ProtectedError, nothing deleted"],"hl":[2]}},
      f: [["rel","mem","good","Django finds the shows first"]], note: "show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name=\"bookings\")", m: ["play.delete() with 3 shows, PROTECT","Django finds the shows first","ProtectedError, nothing deleted"] },
    { tag: "VERSION", n: "In the database", h: "What is new with DB_CASCADE?", v: "Django 6.1", 
      p: ["Django 6.1 has three more values: `DB_CASCADE`, `DB_SET_NULL` and `DB_SET_DEFAULT`. They write the rule into the foreign key, `ON DELETE CASCADE`, and leave the work to the database. Django then sends one single `DELETE`, looks for nothing and loads nothing. For large tables of dependent rows, for example log entries or seats, that is a difference of minutes. And a deletion by hand in SQL now follows the same rule as one from Python.",
          "The price: nobody tells Python. There are no `pre_delete` and `post_delete` signals for the rows that disappear, so a file that belonged to them stays on the disk, and the return value of `delete()` counts only the rows that Django deleted itself. The two families cannot be mixed in one chain either: if a show refers to a play with `CASCADE`, a table that refers to the show may not use `DB_CASCADE`; the system check reports `fields.E323`. So decide per chain and not per field."],
      c: ["key","`DB_CASCADE` = one DELETE, done by the database. Quick, but without signals, and not mixed with Python rules."], on: ["db"], o: {"mem":{"l":"In the database","c":["show with 40,000 entries, DB_CASCADE","DELETE FROM show WHERE id = 1","one statement, the entries are gone"],"hl":[2]}},
      f: [["db","mem","good","DELETE FROM show WHERE id = 1"]], note: "show = models.ForeignKey(Show, on_delete=models.DB_CASCADE)", m: ["show with 40,000 entries, DB_CASCADE","DELETE FROM show WHERE id = 1","one statement, the entries are gone"] },
    { tag: "SOLUTION", n: "Constraints", h: "Which rules does the database keep itself?", 
      p: ["Now the three accidents of the booking book. In `class Meta` stands a list `constraints`. `CheckConstraint(condition=Q(sold__lte=F(\"seats\")), name=\"not_oversold\")` forbids an evening with more sold than existing seats. `UniqueConstraint(\"room\", \"starts\", name=\"one_show_per_room\")` forbids two shows in the same room at the same time. With `condition=` a unique rule holds only for a part of the rows, for example one active booking per seat, while cancelled ones do not count.",
          "The database checks this at every write, from Python, from SQL, from ten servers at once. No check in Python can do that: between your question “is there a seat?” and your INSERT somebody else may be quicker. A violation arrives as `IntegrityError`. Since Django 4.1 `full_clean()` knows the constraints as well and turns them into friendly messages in a form, with `violation_error_message`. So the same line serves twice: polite in the form, strict in the table."],
      c: ["key","What must never happen is a constraint. `full_clean()` explains it politely, the database enforces it."], on: ["db"], o: {"mem":{"l":"Constraints","c":["UPDATE sets sold = 101 of 100","CHECK (sold <= seats)","IntegrityError, the row stays"],"hl":[2]}},
      f: [["db","mem","good","CHECK (sold <= seats)"]], note: "models.UniqueConstraint(\"room\", \"starts\", name=\"one_show_per_room\")", m: ["UPDATE sets sold = 101 of 100","CHECK (sold <= seats)","IntegrityError, the row stays"] },
    { tag: "VERSION", n: "The database helps", h: "What are db_default and GeneratedField?", v: "Django 5.0", 
      p: ["`default=` is a matter of Python: Django fills in the value, and the table knows nothing of it. Another program that writes into the same table has to know the value itself. `db_default=` writes the default into the table: `created = models.DateTimeField(db_default=Now())`. The clock of the database counts then, and a new column with a `db_default` does not break an older version of your code that still writes rows without it. That is worth gold when you deploy without a break.",
          "A `GeneratedField` is calculated by the database: `free = GeneratedField(expression=F(\"seats\") - F(\"sold\"), output_field=models.IntegerField(), db_persist=True)`. You cannot write it, it can never be wrong, and it can be filtered and indexed. The expression may use only columns of the same row. After `save()` Django 6 has the new value in the object, on databases that support RETURNING. And since 5.2 `CompositePrimaryKey(\"show_id\", \"seat\")` exists for tables whose key consists of two columns; foreign keys to such a model and the admin do not work with it yet."],
      c: ["key","`db_default`: the table knows the default. `GeneratedField`: the table calculates, always correctly."], on: ["db"], o: {"mem":{"l":"The database helps","c":["seats 100, sold 0, then save()","the database calculates seats - sold","show.free is 100, never written by hand"],"hl":[2]}},
      f: [["db","mem","good","the database calculates seats - sold"]], note: "free = models.GeneratedField(expression=F(\"seats\") - F(\"sold\"), …)", m: ["seats 100, sold 0, then save()","the database calculates seats - sold","show.free is 100, never written by hand"] },
    { tag: "CONCEPT", n: "Your own vocabulary", h: "How do queries get names?", 
      p: ["“Shows from today on that are not sold out” is needed on the home page, in the newsletter and in the API. Instead of writing the filter three times, give it a name: `class ShowQuerySet(models.QuerySet): def upcoming(self): return self.filter(starts__gte=now())`, and `def available(self): return self.filter(sold__lt=F(\"seats\"))`. With `objects = ShowQuerySet.as_manager()` you write `Show.objects.upcoming().available()`, and it also works on `play.shows`. A **manager** is what hangs on the class and starts queries, a **queryset** what can be chained.",
          "One trap: a manager whose `get_queryset()` hides rows, such as cancelled shows, as `objects`. Then the admin does not see them either, `full_clean` misses doubles, and nobody finds the row that a constraint complains about. The *first* manager in the class is the default one, and Django uses it for its own work. So let the first one show everything, and give the filtered one a second name: `objects = Manager()`, `public = PublicManager()`."],
      c: ["key","Filters with names belong into a QuerySet class with `as_manager()`. The first manager hides nothing."], on: ["cls"], o: {"mem":{"l":"Your own vocabulary","c":["Show.objects.upcoming().available()","two named filters, chained","one SQL query, readable in three places"],"hl":[2]}},
      f: [["cls","mem","good","two named filters, chained"]], note: "objects = ShowQuerySet.as_manager()", m: ["Show.objects.upcoming().available()","two named filters, chained","one SQL query, readable in three places"] },
    { tag: "TRADE-OFF", n: "Inheritance", h: "One table or several?", 
      p: ["There are three kinds, and they mean different things. **Abstract**: `class Meta: abstract = True`. The base class has no table, its fields are copied into every child. That is right for `created` and `changed` in many models. **Proxy**: `proxy = True`. No new table, only other Python: other methods, another order, a second entry in the admin for the same rows. Both cost nothing at run time, and you may use them without a second thought.",
          "**Multi-table**: you inherit from an ordinary model. Then each class has its own table, and the child holds a hidden `OneToOneField` to the parent. Each access to the child is a JOIN, each save two statements, and `Person.objects.all()` gives you persons, not actors, without telling which is what. In most cases a foreign key or a field `kind` is easier to understand. In an interview the short answer is: abstract for shared columns, proxy for other behaviour, multi-table almost never."],
      c: ["key","Abstract copies columns, proxy changes only behaviour, multi-table joins two tables at every access."], on: ["db"], o: {"mem":{"l":"Inheritance","c":["Actor(Person) with a table of its own","INSERT person, INSERT actor","every read is a JOIN"],"hl":[2]}},
      f: [["db","mem","good","INSERT person, INSERT actor"]], note: "class Stamped(models.Model): …; class Meta: abstract = True", m: ["Actor(Person) with a table of its own","INSERT person, INSERT actor","every read is a JOIN"] },
    { tag: "PROBLEM", n: "save() and its gaps", h: "What does save() write, and who goes around it?", 
      p: ["`show.save()` writes **all** the columns of the object, also those you did not touch. If you loaded the show at 19:00 and somebody sold two seats at 19:01, your `save()` at 19:02 writes the old number back. So name what you changed: `show.save(update_fields=[\"starts\"])`, or let the database calculate: `Show.objects.filter(pk=7).update(sold=F(\"sold\") + 2)`. The lesson on transactions returns to this, because it is the most expensive error of all.",
          "Many put rules into an overridden `save()`: “always write the slug”, “always send a mail”. But `update()`, `bulk_create()`, `bulk_update()` and `F` expressions go around it, and they send no `pre_save` and `post_save` either. So a `save()` method is suitable for a convenience, never for a guarantee. Guarantees are constraints and generated fields. And calls to the outside, mail or HTTP, have no business there at all: a test, an import or a migration would send them too."],
      c: ["warn","`save()` writes all columns; `update()` and bulk operations go around `save()` and the signals."], bad: ["cls"], o: {"mem":{"l":"save() and its gaps","c":["two seats are sold while the form is open","show.save() writes all columns","sold goes back from 52 to 50"],"hl":[2]}},
      f: [["cls","mem","bad","show.save() writes all columns"]], note: "show.save(update_fields=[\"starts\"])", m: ["two seats are sold while the form is open","show.save() writes all columns","sold goes back from 52 to 50"] },
    { tag: "RECAP", n: "The three models", h: "What do you take along?", 
      p: ["Read a model from the bottom to the top. Which rules must never be broken? They stand as constraints in `Meta`. What happens when something is deleted? That is said by `on_delete`, in Python or in the database, one way per chain. Which values can be empty, and is that `\"\"` or NULL? Which types and choices limit the rest? Then come the names for the frequent queries, in a QuerySet class, and at last a few small methods and `__str__`. Forms and the admin follow from all this by themselves.",
          "The booking book of the Lantern Theatre is now three classes. The 101st seat fails at `not_oversold`, the second play on the same evening at `one_show_per_room`, and “Hamlet, 7” is a row with name, show and number of seats. The number of free seats is not written by anybody, the table calculates it. But so far these classes exist only in a Python file. How they become tables, and how the tables follow when the classes change, is the subject of the next lesson: migrations."],
      c: ["key","First the rules of the database, then deletion, then empty values, then types, then names for queries."], on: ["db"], o: {"mem":{"l":"The three models","c":["three accidents in the booking book","two constraints and clear columns","none of them is possible any more"],"hl":[2]}},
      f: [["db","mem","good","two constraints and clear columns"]], note: "Meta.constraints → on_delete → null and blank → types → QuerySet", m: ["three accidents in the booking book","two constraints and clear columns","none of them is possible any more"],
      table: [["You want","You write"],["never more sold than seats","CheckConstraint(condition=Q(sold__lte=F(\"seats\")), name=…)"],["only one per room and time","UniqueConstraint(\"room\", \"starts\", name=…)"],["may be empty, a text","blank=True, without null"],["may be empty, a number or a date","null=True, blank=True"],["a default for every program","db_default="],["shared columns in many models","an abstract base class"]] },
  ],
  code: { title: 'PYTHON', name: "box_office_models.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from datetime import UTC, datetime
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.db.models import F, Q

class Play(models.Model):
    class Genre(models.TextChoices):
        DRAMA = "drama", "Drama"
        COMEDY = "comedy", "Comedy"
    title = models.CharField(max_length=80, unique=True)
    genre = models.CharField(max_length=10, choices=Genre, default=Genre.DRAMA)
    minutes = models.PositiveIntegerField()
    def __str__(self): return self.title

class ShowQuerySet(models.QuerySet):
    def available(self): return self.filter(sold__lt=F("seats"))
    def after(self, moment): return self.filter(starts__gte=moment)

class Show(models.Model):
    play = models.ForeignKey(Play, on_delete=models.PROTECT, related_name="shows")
    starts = models.DateTimeField()
    seats = models.PositiveIntegerField(default=100)
    sold = models.PositiveIntegerField(db_default=0)
    free = models.GeneratedField(expression=F("seats") - F("sold"), output_field=models.IntegerField(), db_persist=True)
    objects = ShowQuerySet.as_manager()
    class Meta:
        ordering = ["starts"]
        constraints = [
            models.CheckConstraint(condition=Q(sold__lte=F("seats")), name="not_oversold", violation_error_message="Too few seats."),
            models.UniqueConstraint("starts", name="one_show_per_evening", violation_error_message="This evening is taken."),
        ]

with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)

hamlet = Play.objects.create(title="Hamlet", minutes=240)
print("table:", Play._meta.db_table, "| fields:", [f.name for f in Play._meta.concrete_fields], "|", hamlet.get_genre_display())

evening = datetime(2026, 12, 31, 19, tzinfo=UTC)
show = Show.objects.create(play=hamlet, starts=evening)
print("sold", show.sold, "of", show.seats, "-> free", show.free)

def attempt(what, action):
    try:
        with transaction.atomic(): action()
        print(f"{what}: stored")
    except IntegrityError as e: print(f"{what}: refused by the database ({e})")
    except ValidationError as e: print(f"{what}: refused politely {e.messages}")

attempt("genre nonsense, save()", Play(title="Faust", minutes=180, genre="nonsense").save)
attempt("genre nonsense, full_clean()", Play(title="Medea", minutes=90, genre="nonsense").full_clean)
attempt("101 of 100 seats", lambda: Show.objects.filter(pk=show.pk).update(sold=101))
attempt("second play that evening", lambda: Show.objects.create(play=hamlet, starts=evening))
attempt("the same in a form", Show(play=hamlet, starts=evening, sold=200).full_clean)
Show.objects.filter(pk=show.pk).update(sold=100)
print("available:", Show.objects.after(evening).available().count(), "| via the play:", hamlet.shows.count())`, out: `table: box_play | fields: ['id', 'title', 'genre', 'minutes'] | Drama
sold 0 of 100 -> free 100
genre nonsense, save(): stored
genre nonsense, full_clean(): refused politely ["Value 'nonsense' is not a valid choice."]
101 of 100 seats: refused by the database (CHECK constraint failed: not_oversold)
second play that evening: refused by the database (UNIQUE constraint failed: box_show.starts)
the same in a form: refused politely ['Too few seats.', 'This evening is taken.']
available: 0 | via the play: 1
` },
  codes: [{ title: 'PYTHON', name: "delete_and_inherit.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.core.checks import run_checks
from django.test.utils import CaptureQueriesContext

class Stamped(models.Model):                                        # abstract: no table, the column is copied
    note = models.CharField(max_length=20, blank=True)
    class Meta: abstract = True

class Play(Stamped): title = models.CharField(max_length=80)
class Show(Stamped): play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="shows")
class Booking(models.Model):
    show = models.ForeignKey(Show, on_delete=models.CASCADE)
    def delete(self, *args, **kwargs): print("never printed"); return super().delete(*args, **kwargs)
class Contract(models.Model): play = models.ForeignKey(Play, on_delete=models.PROTECT)

class Machine(models.Model): name = models.CharField(max_length=20)
class LogEntry(models.Model): machine = models.ForeignKey(Machine, on_delete=models.DB_CASCADE)

class Person(models.Model): name = models.CharField(max_length=20)
class Actor(Person): role = models.CharField(max_length=20)         # multi-table: a second table
class Guest(Person):                                                # proxy: no table, other behaviour
    class Meta: proxy = True
    def greet(self): return f"Good evening, {self.name}"

with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)

def show_sql(title, action):
    with CaptureQueriesContext(connection) as queries: result = action()
    print(title, "->", result)
    for q in queries:
        if q["sql"].split()[0] in ("SELECT", "INSERT", "DELETE"): print("   ", q["sql"][:88])

hamlet = Play.objects.create(title="Hamlet")
show = Show.objects.create(play=hamlet)
Booking.objects.bulk_create([Booking(show=show) for _ in range(3)])
contract = Contract.objects.create(play=hamlet)
try: hamlet.delete()
except models.ProtectedError as e: print("PROTECT:", len(e.protected_objects), "contract in the way, shows left:", Show.objects.count())
contract.delete()
show_sql("CASCADE in Python", hamlet.delete)

machine = Machine.objects.create(name="fog")
LogEntry.objects.bulk_create([LogEntry(machine=machine) for _ in range(1000)])
show_sql("DB_CASCADE", machine.delete)
print("log entries left:", LogEntry.objects.count())

show_sql("multi-table save", Actor(name="Ada", role="Ophelia").save)
show_sql("multi-table read", lambda: Actor.objects.get().role)
print("proxy:", Guest.objects.get().greet(), "| tables:", len(connection.introspection.table_names()))

class Ticket(models.Model): log = models.ForeignKey(LogEntry, on_delete=models.CASCADE, null=True)
print([(e.id, e.obj.name) for e in run_checks()])`, out: `PROTECT: 1 contract in the way, shows left: 1
CASCADE in Python -> (5, {'box.Booking': 3, 'box.Show': 1, 'box.Play': 1})
    SELECT "box_show"."id" FROM "box_show" WHERE "box_show"."play_id" IN (1)
    SELECT "box_contract"."id", "box_contract"."play_id" FROM "box_contract" WHERE "box_cont
    DELETE FROM "box_booking" WHERE "box_booking"."show_id" IN (1)
    DELETE FROM "box_show" WHERE "box_show"."id" IN (1)
    DELETE FROM "box_play" WHERE "box_play"."id" IN (1)
DB_CASCADE -> (1, {'box.Machine': 1})
    DELETE FROM "box_machine" WHERE "box_machine"."id" IN (1)
log entries left: 0
multi-table save -> None
    INSERT INTO "box_person" ("name") VALUES ('Ada') RETURNING "box_person"."id"
    INSERT INTO "box_actor" ("person_ptr_id", "role") VALUES (1, 'Ophelia')
multi-table read -> Ophelia
    SELECT "box_person"."id", "box_person"."name", "box_actor"."person_ptr_id", "box_actor".
proxy: Good evening, Ada | tables: 8
[('fields.E323', 'log')]
` }, { title: 'PYTHON', name: "mini_models.py", src: `# How a class becomes a table: 40 lines without Django (runs in the browser)
import sqlite3

class Field:
    def __init__(self, sql, *, null=False, default=None, check=None):
        self.sql, self.null, self.default, self.check = sql, null, default, check
    def __set_name__(self, owner, name): self.name = name
    def column(self):
        rule = f" CHECK ({self.check})" if self.check else ""
        return f"{self.name} {self.sql}{'' if self.null else ' NOT NULL'}{rule}"

class ModelMeta(type):
    def __new__(meta, name, bases, body):
        cls = super().__new__(meta, name, bases, body)
        cls._fields = [f for f in body.values() if isinstance(f, Field)]           # what Django keeps in _meta
        cls._table = "box_" + name.lower()
        return cls

class Model(metaclass=ModelMeta):
    id = None
    def __init__(self, **values):
        for f in self._fields: setattr(self, f.name, values.pop(f.name, f.default() if callable(f.default) else f.default))
        if values: raise TypeError(f"unknown: {sorted(values)}")
    @classmethod
    def create_table(cls):
        return f"CREATE TABLE {cls._table} (id INTEGER PRIMARY KEY, {', '.join(f.column() for f in cls._fields)})"
    def save(self):
        names = [f.name for f in self._fields]
        values = [getattr(self, n) for n in names]                                  # ALL columns, changed or not
        if self.id is None:
            marks = ", ".join("?" * len(names))
            self.id = db.execute(f"INSERT INTO {self._table} ({', '.join(names)}) VALUES ({marks})", values).lastrowid
        else:
            db.execute(f"UPDATE {self._table} SET {', '.join(n + ' = ?' for n in names)} WHERE id = ?", [*values, self.id])
    @classmethod
    def get(cls, id):
        names = [f.name for f in cls._fields]
        row = db.execute(f"SELECT {', '.join(names)} FROM {cls._table} WHERE id = ?", [id]).fetchone()
        obj = cls(**dict(zip(names, row))); obj.id = id
        return obj

class Show(Model):
    play = Field("TEXT")
    seats = Field("INTEGER", default=100)
    sold = Field("INTEGER", default=0, check="sold <= seats")

db = sqlite3.connect(":memory:")
print(Show.create_table())
db.execute(Show.create_table())
show = Show(play="Hamlet"); show.save()
form, till = Show.get(show.id), Show.get(show.id)                                    # two people load the same show
till.sold = 52; till.save()
form.play = "Hamlet (new cast)"; form.save()                                         # writes sold = 0 back
print("sold after both saves:", Show.get(show.id).sold)
till.sold = 101
try: till.save()
except sqlite3.IntegrityError as e: print("refused:", e)`, out: `CREATE TABLE box_show (id INTEGER PRIMARY KEY, play TEXT NOT NULL, seats INTEGER NOT NULL, sold INTEGER NOT NULL CHECK (sold <= seats))
sold after both saves: 0
refused: CHECK constraint failed: sold <= seats
` }, { title: 'PYTHON', name: "models.py", norun: true, src: `# box_office/models.py, as it stands in the project
from django.conf import settings
from django.db import models
from django.db.models import F, Q
from django.db.models.functions import Now
from django.utils import timezone

class Stamped(models.Model):
    created = models.DateTimeField(db_default=Now(), editable=False)
    class Meta: abstract = True

class Room(models.Model):
    name = models.CharField(max_length=40, unique=True)
    seats = models.PositiveIntegerField()

class ShowQuerySet(models.QuerySet):
    def upcoming(self): return self.filter(starts__gte=timezone.now())
    def available(self): return self.filter(sold__lt=F("seats"))

class Show(Stamped):
    play = models.ForeignKey("box_office.Play", on_delete=models.PROTECT, related_name="shows")
    room = models.ForeignKey(Room, on_delete=models.PROTECT, related_name="shows")
    starts = models.DateTimeField()
    price = models.DecimalField(max_digits=6, decimal_places=2)
    seats = models.PositiveIntegerField()
    sold = models.PositiveIntegerField(db_default=0, editable=False)
    objects = ShowQuerySet.as_manager()

    class Meta:
        ordering = ["starts"]
        indexes = [models.Index(fields=["starts", "room"])]
        constraints = [
            models.CheckConstraint(condition=Q(sold__lte=F("seats")), name="show_not_oversold"),
            models.UniqueConstraint("room", "starts", name="show_one_per_room"),
        ]
    def __str__(self): return f"{self.play} · {self.starts:%d.%m. %H:%M}"

class Booking(Stamped):
    class State(models.TextChoices):
        OPEN = "open", "Open"
        PAID = "paid", "Paid"
        CANCELLED = "cancelled", "Cancelled"
    show = models.ForeignKey(Show, on_delete=models.PROTECT, related_name="bookings")
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    email = models.EmailField()
    seats = models.PositiveSmallIntegerField()
    state = models.CharField(max_length=10, choices=State, default=State.OPEN)
    class Meta:
        constraints = [
            models.CheckConstraint(condition=Q(seats__gte=1, seats__lte=10), name="booking_1_to_10_seats"),
            models.UniqueConstraint("show", "email", condition=~Q(state="cancelled"), name="booking_one_per_mail"),
        ]` }],
  quiz: [["What does save() check before writing?",["choices, validators and blank","Nothing of that: only full_clean() does","Only choices"],1,"Forms and the admin call full_clean(). In code you do it yourself, and constraints hold in any case."],["A text field may be empty. What do you write?",["blank=True","null=True","null=True, blank=True"],0,"Then empty is always the empty text, and there are not two kinds of empty."],["What does DB_CASCADE cost you?",["Speed","The check of the foreign key","Signals for the rows that disappear"],2,"The database deletes them without telling Python."]],
  cheat: ["Class = table `app_model`, instance = row, `id` is added (BigAutoField), description in `_meta`.","`null` = database, `blank` = validation; texts only `blank=True`. `save()` does not call `full_clean()`.","`choices=Genre` with `TextChoices`; `default=list` without brackets.","`on_delete`: CASCADE parts, PROTECT values, SET_NULL loose. Django 6.1: `DB_CASCADE` & co. without signals, not mixed.","`CheckConstraint(condition=Q(…))`, `UniqueConstraint(…, condition=…)`: the database enforces, `full_clean()` explains.","`db_default` = default in the table; `GeneratedField` = calculated by the table.","`QuerySet.as_manager()` for named filters; the first manager must show all rows.","`save()` writes all columns: `update_fields=[…]`; `update()` and bulk go around `save()` and signals."],
}),
/* == end django-models == */
/* == django-migrations == */
'django-migrations': lesson({
  min: 36,
  learn: ["Explain how makemigrations finds a change without looking at the database","Read a migration, its SQL and its dependencies","Write data migrations with historical models and a way back","Change a large table without stopping the website","Deploy in small steps: expand, move, contract","Solve conflicts, squash long histories and repair a wrong state"],
  met: ["Input", "Operation", "Result"],
  boxes: [["model","The models","code","how it should be"],["file","The migrations","doc","step by step"],["state","The state","layers","calculated from the files"],["db","The database","db","tables and django_migrations"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A new column", h: "How does a table follow its class?", 
      p: ["The Lantern Theatre has been selling tickets with the new site for three months, and there are 60,000 bookings in the table. Now a booking should know whether it is paid. In the model that is one line, `paid = models.BooleanField(default=False)`. But the table on the server does not change because a Python file changed. If you deploy only the code, every page with bookings answers with “no such column: paid”. The column must also appear on the laptop of each colleague, in the test database and on the staging server.",
          "One could write `ALTER TABLE` by hand and pass it on by mail. Then after a year nobody knows which server has seen which mail. A **migration** is this step as a Python file: it stands in the repository beside the code, has a number, knows its predecessor, and each database remembers which ones it has already seen. `makemigrations` writes the file, `migrate` carries it out. This lesson shows what the two really do, and how you change a table that is being used while you change it."],
      c: ["key","A migration is one step of the schema as a file, in the repository, carried out once per database."], on: ["model"], o: {"mem":{"l":"A new column","c":["new field paid in the model only","the page asks for a column that is not there","OperationalError: no such column"],"hl":[2]}},
      f: [["model","mem","good","the page asks for a column that is not there"]], note: "manage.py makemigrations  →  manage.py migrate", m: ["new field paid in the model only","the page asks for a column that is not there","OperationalError: no such column"] },
    { tag: "THEORY", n: "Two commands", h: "What do makemigrations and migrate compare?", 
      p: ["Most people believe that `makemigrations` compares the models with the database. It does not. It reads all migration files, plays them through **in memory** and gets a *state*: “after 0001 to 0007 the models look like this”. This state it compares with your classes of today, and writes the difference as file 0008. No database is needed for it, and so it gives the same result on every computer. If somebody changed the table by hand, `makemigrations` notices nothing of it.",
          "`migrate` on the other hand looks into the database, but only into one small table: `django_migrations`. There it finds the names of all migrations that this database has seen. The missing ones it carries out, in the order of their dependencies, and writes each name into the table. It does not look whether the columns are really there either. So there are three things that should agree: classes, files and tables. The first two are compared by `makemigrations --check`, which belongs into every pipeline; the third is only believed."],
      c: ["key","`makemigrations` compares classes with files. `migrate` compares files with the table django_migrations. Nobody looks at the columns."], on: ["state"], o: {"mem":{"l":"Two commands","c":["a column added by hand in the database","makemigrations compares classes and files","it writes AddField, and migrate fails: duplicate column"],"hl":[2]}},
      f: [["state","mem","good","makemigrations compares classes and files"]], note: "manage.py makemigrations --check   # exit code 1 if a file is missing", m: ["a column added by hand in the database","makemigrations compares classes and files","it writes AddField, and migrate fails: duplicate column"] },
    { tag: "CONCEPT", n: "The file", h: "What stands in a migration?", 
      p: ["A class `Migration` with two lists. `dependencies` names what must have run before, usually the predecessor in the same app and sometimes a migration of another app, because a foreign key points there. All files together form a **graph**, not a row; the numbers are only names for people. `operations` contains the steps: `CreateModel`, `AddField`, `AlterField`, `RemoveField`, `RenameField`, `AddIndex`, `AddConstraint`, and for special cases `RunPython` and `RunSQL`.",
          "Each operation can do two things: change the state (`state_forwards`) and change the database (`database_forwards`), and most can do both backwards. Look at the SQL before you deploy: `manage.py sqlmigrate box_office 0008`. Some operations need no SQL at all, for example a new `verbose_name` or other `choices`, but they get a file all the same, because the state has changed. Give the files names that say something: `makemigrations -n booking_paid`. You may and should edit them before they are published, and never afterwards."],
      c: ["key","Dependencies and operations. Each operation changes the state and the database. `sqlmigrate` shows the SQL."], on: ["file"], o: {"mem":{"l":"The file","c":["choices changed in the model","AlterField in a new file","no SQL, only the state changes"],"hl":[2]}},
      f: [["file","mem","good","AlterField in a new file"]], note: "operations = [migrations.AddField(\"booking\", \"paid\", models.BooleanField(default=False))]", m: ["choices changed in the model","AlterField in a new file","no SQL, only the state changes"] },
    { tag: "PROBLEM", n: "Renamed or replaced?", h: "What can Django not know?", 
      p: ["You rename `name` to `customer`. Between the two states one field is missing and a new one is there. It might be a renaming, or somebody deleted one and added another. Django cannot know, so it asks: “Was booking.name renamed to booking.customer? [y/N]”. Whoever presses Enter gets `RemoveField` and `AddField`: the column with 60,000 names is thrown away and an empty one created. In the file this is visible at first glance. So read each generated file before you commit it. Renaming a model is asked in the same way.",
          "The second question comes with a new column that must not be empty: “provide a one-off default?” Django needs a value for the rows that exist already. The value you type stands in the migration only and is used once. If a value for all does not exist, for example a customer number, do it in three steps: add the column with `null=True`, fill it, and then forbid NULL. In a pipeline nobody can answer, so there `--no-input` belongs to it, and the file must be there already."],
      c: ["warn","Renaming looks like deleting and adding. Read the generated file: `RenameField` or data loss."], bad: ["file"], o: {"mem":{"l":"Renamed or replaced?","c":["name → customer, answered with Enter","RemoveField + AddField","60,000 names are gone"],"hl":[2]}},
      f: [["file","mem","bad","RemoveField + AddField"]], note: "migrations.RenameField(\"booking\", \"name\", \"customer\")", m: ["name → customer, answered with Enter","RemoveField + AddField","60,000 names are gone"] },
    { tag: "CONCEPT", n: "Data migrations", h: "How do you change the rows?", 
      p: ["In the old booking book somebody had written “Ada, 3 seats” into one field, and the import took it over. Now there are two columns, and the text has to be split. For this there is `RunPython`: `makemigrations box_office --empty -n split_names` creates the frame, and you write a function with the parameters `apps` and `schema_editor`. It runs once on every database, exactly between the step before it and the one after it, and is recorded like any other. A script on the server would have to be remembered.",
          "Write it so that it bears large tables: `iterator()` instead of loading everything, `bulk_update` in packages of 1,000, or best a single `UPDATE` with `F` and database functions. Give it a second function for the way back, or at least `migrations.RunPython.noop`, otherwise no one can go back behind this point: `IrreversibleError`. And keep schema and data in separate files. On PostgreSQL both in one transaction may fail with “pending trigger events”, and one half is easier to repeat."],
      c: ["key","`RunPython(forwards, backwards)` in a file of its own, in packages, with a way back or `noop`."], on: ["file"], o: {"mem":{"l":"Data migrations","c":["customer = “Ada, 3 seats”, seats = 0","split in Python, bulk_update","customer = “Ada”, seats = 3"],"hl":[2]}},
      f: [["file","mem","good","split in Python, bulk_update"]], note: "migrations.RunPython(split_text, migrations.RunPython.noop)", m: ["customer = “Ada, 3 seats”, seats = 0","split in Python, bulk_update","customer = “Ada”, seats = 3"] },
    { tag: "THEORY", n: "The old model", h: "Why apps.get_model and not import?", 
      p: ["The function gets `apps`, and from it you fetch the model: `Booking = apps.get_model(\"box_office\", \"Booking\")`. That is not your class, but one that Django rebuilds from the state **at this moment of the history**. If you import the real class instead, it works today. In a year the class has a field `discount` that comes only in migration 0031. A new colleague sets up a database, migration 0009 imports the class of today, asks for `discount`, and fails. A migration has to work for ever, so it must not depend on code that changes.",
          "The price: the historical model has only what the files know. Fields, relations and `Meta` are there, but none of your methods, no overridden `save()`, and no properties. Signal handlers that are connected with `sender=Booking` are not called either, because it is another class. Managers appear only if they have `use_in_migrations = True`. If you need logic from a method, copy it into the migration. Here copying is right, since the copy describes how it was *at that time*."],
      c: ["key","`apps.get_model()` gives the model of that moment: fields yes, own methods no. Never import the real class."], on: ["state"], o: {"mem":{"l":"The old model","c":["from box_office.models import Booking in 0009","the class of today knows a column from 0031","no such column on every new database"],"hl":[2]}},
      f: [["state","mem","good","the class of today knows a column from 0031"]], note: "Booking = apps.get_model(\"box_office\", \"Booking\")", m: ["from box_office.models import Booking in 0009","the class of today knows a column from 0031","no such column on every new database"] },
    { tag: "PROBLEM", n: "The large table", h: "Why does the site stand still?", 
      p: ["On your laptop `migrate` takes 20 milliseconds. On the server the table is used every second. `ALTER TABLE` needs a lock on the whole table for a moment. That is quick if only the description changes, as with a new column that may be NULL. It takes minutes when every row has to be rewritten or read: another type, a new index, a `CHECK` that must be verified. As long as it runs, all bookings wait, and after 30 seconds the visitors see errors.",
          "Worse still is the queue. If a long report is reading the table, `ALTER TABLE` waits for it, and **everything that comes after** waits behind the `ALTER TABLE`, even simple SELECTs. So set a limit: `SET lock_timeout = '2s'`, and try again if it fails. On PostgreSQL create an index with `AddIndexConcurrently` from `django.contrib.postgres.operations`, with `atomic = False` in the migration, because it cannot run in a transaction. A constraint you add with `AddConstraintNotValid` and check it later with `ValidateConstraint`, which does not block the writers."],
      c: ["warn","Rewriting and checking rows takes long, and a waiting ALTER TABLE blocks everybody behind it. Set lock_timeout."], bad: ["db"], o: {"mem":{"l":"The large table","c":["AddIndex on 40 million rows","every write waits until it is finished","with AddIndexConcurrently nobody waits"],"hl":[2]}},
      f: [["db","mem","bad","every write waits until it is finished"]], note: "class Migration(migrations.Migration): atomic = False", m: ["AddIndex on 40 million rows","every write waits until it is finished","with AddIndexConcurrently nobody waits"], hub: [["sql","locking-deadlocks"]] },
    { tag: "THEORY", n: "Transactions", h: "What if a migration breaks in the middle?", 
      p: ["On PostgreSQL and SQLite each migration runs in **one transaction**. If the third operation fails, the first two are undone, and the name is not written into `django_migrations`. You repair the file and start again. MySQL and Oracle cannot do that: there each `ALTER TABLE` commits by itself. If the third step fails, the first two stay, and the next attempt fails at step one, “column exists already”. So on MySQL: one operation per migration that could fail.",
          "`atomic = False` switches the transaction off, for operations that do not bear one, and for data migrations over millions of rows. One transaction over all rows holds locks and grows for an hour, and at the end everything may be rolled back. Without it you commit package by package. But then the function must be **repeatable**: at the second start it has to find what is not done yet, for example with `filter(seats=0)`, and must not do anything twice. Write it that way from the beginning; it costs one filter."],
      c: ["key","One migration, one transaction (not on MySQL). With `atomic = False` it must be repeatable."], on: ["db"], o: {"mem":{"l":"Transactions","c":["the third of four operations fails on PostgreSQL","ROLLBACK, nothing recorded","repair and run migrate again"],"hl":[2]}},
      f: [["db","mem","good","ROLLBACK, nothing recorded"]], note: "Booking.objects.filter(seats=0)[:1000]   # only what is not done yet", m: ["the third of four operations fails on PostgreSQL","ROLLBACK, nothing recorded","repair and run migrate again"] },
    { tag: "SOLUTION", n: "Without a break", h: "How do old and new code live together?", 
      p: ["When you deploy, old and new processes run side by side for some minutes, on the same database. If the migration runs first, the **old** code sees the new table. If it renames a column, the old code fails at once. If it adds a column that may not be empty, the old code fails at the next INSERT, since it does not name it. That is where `db_default` helps: the table itself fills in the value. So a change must always fit both the code before and the code after it.",
          "The recipe is called **expand and contract**. First expand: add the new column, harmless for old code. Then deploy code that writes both and still reads the old one. Then fill up the old rows. Then code that reads the new one. At the very end, one release later, remove the old column. Removing has a trap of its own: Django names every column in each SELECT. So first take the field out of the model with `SeparateDatabaseAndState`, deploy, and only then drop the column."],
      c: ["key","Expand, write both, fill up, switch over, contract. Each step fits the code before and after it."], on: ["db"], o: {"mem":{"l":"Without a break","c":["RenameField while old processes run","they ask for a column that is gone","errors until the last old process has ended"],"hl":[2]}},
      f: [["db","mem","good","they ask for a column that is gone"]], note: "1 add · 2 write both · 3 fill · 4 read new · 5 drop", m: ["RenameField while old processes run","they ask for a column that is gone","errors until the last old process has ended"] },
    { tag: "CONCEPT", n: "Two branches", h: "What if two people write number 0008?", 
      p: ["Ada adds a field in her branch, Ben an index in his. Both files are called 0008 and both depend on 0007. Git sees no conflict, since the names are different. But the graph now has two ends, and `migrate` refuses: “Conflicting migrations detected; multiple leaf nodes”. `makemigrations --merge` writes an empty file 0009 that depends on both. That is right if the two have nothing to do with each other. Otherwise the one who comes second deletes their own file, takes over main, and lets it be generated again.",
          "What must never happen: changing a file that has already run elsewhere. The other database has the name in its list and will not run it again, so the two are different from now on, and nobody sees it. Going back is possible with `migrate box_office 0007`: Django then carries out everything after 0007 backwards. On your laptop this is practical when you change branches. In production write a new migration instead that puts the thing right, because `RemoveField` backwards brings back the column but not its content."],
      c: ["key","Two ends: `--merge`, or generate your own again. Never change what has already run somewhere."], on: ["file"], o: {"mem":{"l":"Two branches","c":["0008_paid and 0008_index, both after 0007","two leaves in the graph","makemigrations --merge writes 0009"],"hl":[2]}},
      f: [["file","mem","good","two leaves in the graph"]], note: "manage.py migrate box_office 0007   # backwards", m: ["0008_paid and 0008_index, both after 0007","two leaves in the graph","makemigrations --merge writes 0009"] },
    { tag: "CONCEPT", n: "Squashing", h: "What do you do with 180 files?", 
      p: ["After some years an app has 180 migrations, and each run of the tests plays them all. `squashmigrations box_office 0180` joins them into one file and optimises: `CreateModel` followed by `AddField` becomes one `CreateModel`, and a field that was added and removed disappears altogether. The new file contains a list `replaces`. A database that has seen all the old ones counts it as done; an empty one runs only the new one. When every database is through, delete the old files and take out `replaces`.",
          "`RunPython` stands in the way of the optimiser, because it does not know what the function does. If a data migration is pointless on an empty table, and that holds for most, mark it with `elidable=True`; then it may be dropped when squashing. Since Django 6.0 a squashed migration can be squashed again before the old files are gone. For tests alone there is a quicker way: most runners can create the tables directly from the models, without migrations. Then one job in the pipeline must still run all of them."],
      c: ["key","`squashmigrations` joins, `replaces` tells old databases that it is done. `elidable=True` for data migrations."], on: ["file"], o: {"mem":{"l":"Squashing","c":["CreateModel, AddField, AddField, RemoveField","squashmigrations","one CreateModel with two fields"],"hl":[2]}},
      f: [["file","mem","good","squashmigrations"]], note: "migrations.RunPython(split_text, noop, elidable=True)", m: ["CreateModel, AddField, AddField, RemoveField","squashmigrations","one CreateModel with two fields"] },
    { tag: "TRADE-OFF", n: "Repairing", h: "What if state and table do not agree?", 
      p: ["Sometimes the three things get out of step: somebody changed a table by hand, or a project takes over an old database. `migrate --fake box_office 0008` writes only the name into `django_migrations`, without SQL. Use it when the table is already as the file wants it. `--fake-initial` does this for the first migration if its tables exist. `inspectdb` writes models for an old database, a good first draft. `showmigrations` shows what was seen; `migrate --plan` what would come.",
          "`SeparateDatabaseAndState` is the finer tool. It gets two lists, one for the state and one for the database. With it you move a model into another app without copying the table, or take over an index that somebody created at night by hand. All this is surgery: try it on a copy of the real database, and look at the result with `sqlmigrate`. Resetting everything, deleting files and starting again at 0001, is an option only as long as the project lives on your laptop alone."],
      c: ["key","`--fake` records without doing. `SeparateDatabaseAndState` changes only one side. Both on a copy first."], on: ["state"], o: {"mem":{"l":"Repairing","c":["the index was created by hand at night","migrate --fake box_office 0012","recorded, no second attempt"],"hl":[2]}},
      f: [["state","mem","good","migrate --fake box_office 0012"]], note: "migrations.SeparateDatabaseAndState(state_operations=[…], database_operations=[…])", m: ["the index was created by hand at night","migrate --fake box_office 0012","recorded, no second attempt"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Three things have to agree: classes, files and tables. `makemigrations` compares the first two, `migrate` works through the list, and nobody checks the third. Read each generated file and its SQL, above all when something was renamed. Data migrations use the model from `apps`, work in packages and can be repeated. On a large table ask of each step: does it only change the description, or does it touch every row? And each change must fit the code that is still running.",
          "The new column `paid` of the Lantern Theatre goes like this. Migration 0008 adds it with `db_default=False`: a moment, and the old code goes on selling. Then comes the new code. The text fields from the old book are split by 0009, in packages of 1,000 while the site runs, and the field `name` becomes `customer` over two releases. The pipeline calls `makemigrations --check`. Now the tables are there and stay in step. The next lesson asks them questions: querysets."],
      c: ["key","Read the file, look at the SQL, think of the old code that is still running."], on: ["db"], o: {"mem":{"l":"The rules","c":["60,000 bookings, a new column, no break","db_default, then code, then data","nobody noticed anything"],"hl":[2]}},
      f: [["db","mem","good","db_default, then code, then data"]], note: "makemigrations → read → sqlmigrate → migrate", m: ["60,000 bookings, a new column, no break","db_default, then code, then data","nobody noticed anything"],
      table: [["Change","Safe way"],["new column","null=True or db_default="],["rename a column","new column, write both, fill, switch, drop"],["remove a column","first out of the model, then out of the table"],["index on a large table","AddIndexConcurrently, atomic = False"],["new constraint","AddConstraintNotValid, then ValidateConstraint"]] },
  ],
  code: { title: 'PYTHON', name: "history.py", lib: "Django 6.1", src: `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=[], DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, migrations, models
from django.db.migrations import Migration
from django.db.migrations.autodetector import MigrationAutodetector
from django.db.migrations.exceptions import IrreversibleError
from django.db.migrations.graph import MigrationGraph
from django.db.migrations.questioner import MigrationQuestioner
from django.db.migrations.state import ModelState, ProjectState

def state(**fields):
    """What the models file would say at one moment."""
    project = ProjectState()
    project.add_model(ModelState("box", "Booking", [("id", models.BigAutoField(primary_key=True)), *fields.items()],
                                 options={"indexes": [], "constraints": []}))
    return project

def detect(before, after, **answers):
    """The heart of makemigrations: compares two states, not the database."""
    found = MigrationAutodetector(before.clone(), after.clone(), MigrationQuestioner({"ask_initial": True, **answers})).changes(graph=MigrationGraph())
    return found["box"][0].operations if found else []

text = lambda n=80, **more: models.CharField(max_length=n, **more)
v0 = ProjectState()
v1 = state(name=text(), seats=models.IntegerField())
v2 = state(customer=text(), seats=models.IntegerField())
v3 = state(customer=text(), seats=models.IntegerField(), paid=models.BooleanField(default=False), kind=text(10, null=True))

print("new model:      ", [o.describe() for o in detect(v0, v1)])
print("renamed, yes:   ", [o.describe() for o in detect(v1, v2, ask_rename=True)])
print("two new fields: ", [o.describe() for o in detect(v2, v3)])
print("nothing changed:", detect(v3, v3))

def run(name, operations, before, backwards=False):
    m = Migration(name, "box"); m.operations = operations
    with connection.schema_editor() as editor:
        if backwards: return m.unapply(before, editor)
        return m.apply(before, editor)

def columns():
    with connection.cursor() as c: return [d.name for d in connection.introspection.get_table_description(c, "box_booking")]

s1 = run("0001_initial", detect(v0, v1), v0.clone())
s1.apps.get_model("box", "Booking").objects.create(name="Ada, 3 seats", seats=0)
s2 = run("0002_rename", detect(v1, v2, ask_rename=True), s1.clone())

def split_text(apps, schema_editor):
    Booking = apps.get_model("box", "Booking")                        # the model of THIS moment, never an import
    print("   the model in the migration knows:", [f.name for f in Booking._meta.fields], "| own methods:", hasattr(Booking, "price"))
    for b in Booking.objects.filter(seats=0).iterator():
        b.customer, number, _ = b.customer.replace(",", "").split()
        b.seats = int(number)
        b.save(update_fields=["customer", "seats"])

data = [migrations.RunPython(split_text)]
s3 = run("0003_split", data, s2.clone())
print("after 0003:", list(s3.apps.get_model("box", "Booking").objects.values("customer", "seats")))
s4 = run("0004_paid", detect(v2, v3), s3.clone())
print("columns:", columns())
run("0004_paid", detect(v2, v3), s3.clone(), backwards=True)
print("0004 taken back:", columns())
try: run("0003_split", data, s2.clone(), backwards=True)
except IrreversibleError as e: print("0003 backwards:", type(e).__name__)`, out: `new model:       ['Create model Booking']
renamed, yes:    ['Rename field name on booking to customer']
two new fields:  ['Add field kind to booking', 'Add field paid to booking']
nothing changed: []
   the model in the migration knows: ['id', 'seats', 'customer'] | own methods: False
after 0003: [{'customer': 'Ada', 'seats': 3}]
columns: ['id', 'seats', 'customer', 'kind', 'paid']
0004 taken back: ['id', 'seats', 'customer']
0003 backwards: IrreversibleError
` },
  codes: [{ title: 'PYTHON', name: "rolling_deploy.py", src: `# Old and new code on the same table: which migrations bear it? (standard library)
import sqlite3

def old_code(db):
    db.execute("INSERT INTO booking (name, seats) VALUES ('Ada', 2)")
    return db.execute("SELECT name, seats FROM booking ORDER BY id DESC LIMIT 1").fetchone()

def new_code(db):
    db.execute("INSERT INTO booking (customer, seats) VALUES ('Ben', 3)")
    return db.execute("SELECT customer, seats FROM booking ORDER BY id DESC LIMIT 1").fetchone()

def writes_both(db):
    db.execute("INSERT INTO booking (name, customer, seats) VALUES ('Cem', 'Cem', 1)")
    return db.execute("SELECT name, seats FROM booking ORDER BY id DESC LIMIT 1").fetchone()

def attempt(code, db):
    try: return f"ok {code(db)}"
    except sqlite3.Error as e: return f"FAILS: {e}"

def fresh():
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE booking (id INTEGER PRIMARY KEY, name TEXT NOT NULL DEFAULT '', seats INTEGER NOT NULL)")
    db.executemany("INSERT INTO booking (name, seats) VALUES (?, 2)", [("Eva",), ("Finn",), ("Gül",)])
    return db

print("--- in one step: RENAME COLUMN")
db = fresh()
db.execute("ALTER TABLE booking RENAME COLUMN name TO customer")
print("old code", attempt(old_code, db)); print("new code", attempt(new_code, db))

print("--- expand and contract")
db = fresh()
db.execute("ALTER TABLE booking ADD COLUMN customer TEXT NOT NULL DEFAULT ''")
print("1 expand       old code", attempt(old_code, db))
print("2 write both   old code", attempt(old_code, db), "| new", attempt(writes_both, db))
packages = 0
while db.execute("UPDATE booking SET customer = name WHERE id IN (SELECT id FROM booking WHERE customer = '' AND name <> '' LIMIT 2)").rowcount:
    packages += 1                                                      # small, repeatable, the site goes on
print("3 fill up      packages:", packages, "| still empty:", db.execute("SELECT count(*) FROM booking WHERE customer = ''").fetchone()[0])
print("4 read new     both     ", attempt(writes_both, db), "| new", attempt(new_code, db))
db.execute("ALTER TABLE booking DROP COLUMN name")
print("5 contract     new code", attempt(new_code, db))
print("customers:", [c for c, in db.execute("SELECT customer FROM booking")])`, out: `--- in one step: RENAME COLUMN
old code FAILS: table booking has no column named name
new code ok ('Ben', 3)
--- expand and contract
1 expand       old code ok ('Ada', 2)
2 write both   old code ok ('Ada', 2) | new ok ('Cem', 1)
3 fill up      packages: 3 | still empty: 0
4 read new     both      ok ('Cem', 1) | new ok ('Ben', 3)
5 contract     new code ok ('Ben', 3)
customers: ['Eva', 'Finn', 'Gül', 'Ada', 'Ada', 'Cem', 'Cem', 'Ben', 'Ben']
` }, { title: 'PYTHON', name: "mini_migrate.py", src: `# What migrate does: a graph of steps and a table that remembers (standard library)
import sqlite3
from graphlib import TopologicalSorter

MIGRATIONS = {                                                         # name: (dependencies, forwards, backwards)
    "auth.0001": ([], ["CREATE TABLE user (id INTEGER PRIMARY KEY)"], ["DROP TABLE user"]),
    "box.0001": (["auth.0001"], ["CREATE TABLE booking (id INTEGER PRIMARY KEY, name TEXT)"], ["DROP TABLE booking"]),
    "box.0002_paid": (["box.0001"], ["ALTER TABLE booking ADD COLUMN paid INTEGER DEFAULT 0"], ["ALTER TABLE booking DROP COLUMN paid"]),
    "box.0003_broken": (["box.0002_paid"], ["ALTER TABLE booking ADD COLUMN code TEXT", "ALTER TABLE bookings ADD COLUMN x"], []),
}

def leaves(graph, app):
    used = {d for deps, *_ in graph.values() for d in deps}
    return [n for n in graph if n.startswith(app) and n not in used]

class Migrator:
    def __init__(self, graph):
        self.graph, self.db = graph, sqlite3.connect(":memory:", isolation_level=None)
        self.db.execute("CREATE TABLE django_migrations (name TEXT PRIMARY KEY)")
    def applied(self): return [n for n, in self.db.execute("SELECT name FROM django_migrations ORDER BY rowid")]
    def step(self, name, statements, record):
        self.db.execute("BEGIN")
        try:
            for sql in statements: self.db.execute(sql)
            self.db.execute(record, (name,))
        except sqlite3.Error as e:
            self.db.execute("ROLLBACK")                                # nothing of it stays, nothing is recorded
            return f"{name} FAILED ({e})"
        self.db.execute("COMMIT")
        return f"{name} OK"
    def migrate(self):
        done = set(self.applied())
        for name in TopologicalSorter({n: deps for n, (deps, *_) in self.graph.items()}).static_order():
            if name in done: continue
            result = self.step(name, self.graph[name][1], "INSERT INTO django_migrations VALUES (?)")
            print("  ", result)
            if "FAILED" in result: return
    def back_to(self, target):
        for name in reversed(self.applied()):
            if name == target: return
            print("  ", self.step(name, self.graph[name][2], "DELETE FROM django_migrations WHERE name = ?"), "backwards")
    def columns(self): return [row[1] for row in self.db.execute("PRAGMA table_info(booking)")]

m = Migrator(MIGRATIONS)
print("first run"); m.migrate()
print("columns", m.columns(), "(the column code was rolled back)")
MIGRATIONS["box.0003_broken"][1][1] = "ALTER TABLE booking ADD COLUMN x TEXT"
print("repaired, second run"); m.migrate()
print("third run"); m.migrate(); print("   nothing to do,", len(m.applied()), "recorded")
conflict = MIGRATIONS | {"box.0003_index": (["box.0002_paid"], [], [])}
print("leaves:", leaves(MIGRATIONS, "box"), "| with Ben’s branch:", leaves(conflict, "box"))`, out: `first run
   auth.0001 OK
   box.0001 OK
   box.0002_paid OK
   box.0003_broken FAILED (no such table: bookings)
columns ['id', 'name', 'paid'] (the column code was rolled back)
repaired, second run
   box.0003_broken OK
third run
   nothing to do, 4 recorded
leaves: ['box.0003_broken'] | with Ben’s branch: ['box.0003_broken', 'box.0003_index']
` }, { title: 'PYTHON', name: "big_tables.py", norun: true, src: `# 0008_booking_paid.py: a new column that the old code need not know
class Migration(migrations.Migration):
    dependencies = [("box_office", "0007_show_price")]
    operations = [migrations.AddField("booking", "paid", models.BooleanField(db_default=False))]

# 0009_split_names.py: 60,000 rows in packages, repeatable, without one long transaction
def forwards(apps, schema_editor):
    Booking = apps.get_model("box_office", "Booking")
    while rows := list(Booking.objects.filter(seats=0).order_by("pk")[:1000]):
        for b in rows: b.customer, b.seats = split(b.customer)          # split() stands in this file; seats is never 0 afterwards
        with transaction.atomic(using=schema_editor.connection.alias):
            Booking.objects.bulk_update(rows, ["customer", "seats"])

class Migration(migrations.Migration):
    atomic = False
    dependencies = [("box_office", "0008_booking_paid")]
    operations = [migrations.RunPython(forwards, migrations.RunPython.noop, elidable=True)]

# 0010_booking_index.py: PostgreSQL, nobody has to wait
from django.contrib.postgres.operations import AddIndexConcurrently
class Migration(migrations.Migration):
    atomic = False
    dependencies = [("box_office", "0009_split_names")]
    operations = [AddIndexConcurrently("booking", models.Index(fields=["email"], name="booking_email"))]

# 0011 and 0012: a constraint in two steps
from django.contrib.postgres.operations import AddConstraintNotValid, ValidateConstraint
operations = [AddConstraintNotValid("booking", models.CheckConstraint(condition=Q(seats__gte=1), name="seats_positive"))]
operations = [ValidateConstraint("booking", name="seats_positive")]     # in a file of its own

# 0013: the field leaves the model now, the column one release later
operations = [migrations.SeparateDatabaseAndState(state_operations=[migrations.RemoveField("booking", "old_note")])]
# 0014 (next release)
operations = [migrations.RunSQL("ALTER TABLE box_office_booking DROP COLUMN old_note", migrations.RunSQL.noop)]

# In the pipeline
#   python manage.py makemigrations --check --dry-run
#   python manage.py migrate --plan` }],
  quiz: [["What does makemigrations compare your classes with?",["With the tables in the database","With the state calculated from the migration files","With the last commit"],1,"It plays the files through in memory. The database is not asked."],["Why apps.get_model() in a data migration?",["It is faster","It gives the model as it was at this point of the history","It needs no database"],1,"The class of today may know columns that come only later."],["You rename a column while old processes still run. What happens?",["They fail, because their column is gone","Django redirects them","Nothing"],0,"So: new column, write both, fill up, switch over, drop later."]],
  cheat: ["`makemigrations` compares classes with files (no database), `migrate` files with `django_migrations`.","Read the file and `sqlmigrate app 0008`. Renaming: `RenameField`, not Remove + Add.","Data: `RunPython(forwards, backwards or noop)`, model from `apps.get_model()`, packages, repeatable.","One migration = one transaction (not on MySQL); `atomic = False` for concurrent indexes and long data runs.","Large table: `null=True` or `db_default`, `AddIndexConcurrently`, `AddConstraintNotValid` + `ValidateConstraint`, `lock_timeout`.","No break: expand → write both → fill → read new → contract.","Two leaves: `makemigrations --merge`. Never change a file that has already run elsewhere.","Pipeline: `makemigrations --check`. Repair: `--fake`, `SeparateDatabaseAndState`. Long history: `squashmigrations`."],
}),
/* == end django-migrations == */
/* == django-orm-queries == */
'django-orm-queries': lesson({
  min: 38,
  learn: ["Say exactly when a queryset asks the database, and when it uses its cache","Follow relations in filters and avoid doubled rows","Combine conditions with Q and calculate with F","Group with annotate and aggregate, and recognise the multiplied sum","Use Subquery, Exists and window functions","Choose between get, first, exists, count and in_bulk"],
  met: ["Input", "Operation", "Result"],
  boxes: [["qs","The queryset","search","a question, not an answer"],["cond","The conditions","filter","lookups, Q and F"],["sum","The sums","chart","annotate, aggregate"],["db","The database","db","one SELECT"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Monday morning", h: "Which questions does the theatre ask?", 
      p: ["On Monday the manager of the Lantern Theatre wants to know: which shows of this week still have seats? How many seats has each play sold? Who has booked twice, but not paid? Which plays were never booked? In SQL these are four queries with joins and groups. A beginner in Django often writes `for booking in Booking.objects.all():` and counts in Python. With 200 bookings that works. With 60,000 the page takes many seconds, and the server needs memory for 60,000 objects.",
          "The ORM of Django can put all these questions to the database in one query each. For that you have to know what a **queryset** is, and above all what it is not: it is not a list. It is a description of a question that is not yet asked. As long as you only refine it, nothing happens. This lesson shows when the question is really sent, how to put conditions and sums, and where two harmless lines together give a wrong number, without any error."],
      c: ["key","Let the database filter and count. A queryset describes the question; the answer comes later."], on: ["qs"], o: {"mem":{"l":"Monday morning","c":["60,000 bookings counted in Python","aggregate(Sum(\"seats\"))","one row instead of 60,000 objects"],"hl":[2]}},
      f: [["qs","mem","good","aggregate(Sum(\"seats\"))"]], note: "Booking.objects.aggregate(Sum(\"seats\"))", m: ["60,000 bookings counted in Python","aggregate(Sum(\"seats\"))","one row instead of 60,000 objects"] },
    { tag: "THEORY", n: "Lazy", h: "When is the database asked?", 
      p: ["`qs = Booking.objects.filter(paid=True)` sends nothing. `qs = qs.order_by(\"name\")` neither. Every method returns a **new** queryset and leaves the old one as it is; so `qs.filter(…)` alone in a line has no effect at all, a classic mistake. The question is asked when you need the rows: in a `for` loop, with `list()`, `len()`, `bool()` or `if qs`, with `repr()` in the shell, and with an index, `qs[0]`. A slice `qs[:20]` is still lazy and becomes `LIMIT 20`.",
          "That is what makes it possible to build a query over several functions: one adds the filter of the form, one the rights of the user, one the page. In the end a single SELECT goes out. Look at it with `print(qs.query)`; the text is meant for reading and not exactly what is sent, since the values travel separately. `connection.queries` shows all that were sent, if `DEBUG` is on. Do not print a queryset in the debugger without thought: the display itself asks the database for 21 rows."],
      c: ["key","Refining is free. Loops, list, len, bool, index and repr send the question."], on: ["qs"], o: {"mem":{"l":"Lazy","c":["filter, order_by, slice [:20]","nothing is sent","the for loop sends one SELECT … LIMIT 20"],"hl":[2]}},
      f: [["qs","mem","good","nothing is sent"]], note: "print(qs.query)", m: ["filter, order_by, slice [:20]","nothing is sent","the for loop sends one SELECT … LIMIT 20"] },
    { tag: "THEORY", n: "The cache", h: "Why does the same line sometimes ask twice?", 
      p: ["Once a queryset has been read completely, it keeps its rows. A second loop over **the same object** costs nothing, and `len(qs)`, `qs[0]`, `qs.count()` and `qs.exists()` then answer from the memory. But every new queryset has an empty cache: `qs.filter(paid=True)` asks again, although all rows are already there, and so does each new `Booking.objects.all()`. A queryset that was only touched, by `qs[0]` or `qs.exists()`, has cached nothing; `qs[0]` in a loop is a query each time.",
          "From this follow the usual rules. You need the rows anyway: use `if bookings:` and then the loop, one query. You only want to know whether there are any: `exists()`, which stops at the first one. Only the number: `count()`. Never `len(qs)` merely for the number, since it loads everything. The cache also gets old: if somebody books in the meantime, your object does not know. A fresh question is `qs.all()`, a new object with an empty cache."],
      c: ["key","The cache belongs to one object that was read completely. A further `.filter()` is a new question."], on: ["qs"], o: {"mem":{"l":"The cache","c":["list(qs), then len(qs), qs[0], qs.count()","all from the cache","one query in total"],"hl":[2]}},
      f: [["qs","mem","good","all from the cache"]], note: "if bookings: …   # and not: if bookings.exists() followed by the loop", m: ["list(qs), then len(qs), qs[0], qs.count()","all from the cache","one query in total"] },
    { tag: "CONCEPT", n: "Lookups", h: "How do you follow a relation?", 
      p: ["A condition is a keyword: field, two underscores, lookup. `seats__gte=2`, `name__icontains=\"ada\"`, `starts__date=today`, `state__in=[\"open\", \"paid\"]`, `email__isnull=True`; without a lookup it means `exact`. With the same underscores you walk along relations: `Booking.objects.filter(show__play__title=\"Hamlet\")` joins three tables. It works backwards too, by the `related_name`: `Play.objects.filter(shows__bookings__name=\"Ada\")` finds the plays that Ada has booked. Django reads the names from left to right and adds a JOIN at each relation, so you never write one yourself.",
          "Backwards lies a trap. A JOIN gives one row per **booking**, so Hamlet appears three times if three bookings fit. `distinct()` hides that, but the database first builds all rows and then sorts out. Better ask “is there one?” with `Exists`, further below. A second trap: `filter(a, b)` with two conditions on the same many-relation means *one* booking that fulfils both; `filter(a).filter(b)` means one that fulfils a, and perhaps another one that fulfils b. That is two JOINs and another question."],
      c: ["key","`__` walks along relations. Backwards rows multiply, and one filter() is not two filter()."], on: ["cond"], o: {"mem":{"l":"Lookups","c":["Play.filter(shows__bookings__seats__gte=1)","one row per booking","Hamlet, Hamlet, Hamlet, Faust"],"hl":[2]}},
      f: [["cond","mem","good","one row per booking"]], note: "Booking.objects.filter(show__play__title=\"Hamlet\")", m: ["Play.filter(shows__bookings__seats__gte=1)","one row per booking","Hamlet, Hamlet, Hamlet, Faust"] },
    { tag: "CONCEPT", n: "Q and F", h: "How do you say “or”, and “more than that column”?", 
      p: ["Several keywords are joined by AND. For OR and NOT there are **Q objects**: `filter(Q(paid=True) | Q(seats__gte=10))`, `filter(~Q(name=\"Ada\"))`. They are ordinary Python values, so you can collect them: start with `Q()`, which is neutral, and add for each field that was filled in a form `query &= Q(…)`. Mind the brackets, because `|` and `&` have their own precedence. In a call the Q objects stand before the keywords.",
          "An **F object** stands for a column instead of a value: `Show.objects.filter(sold__lt=F(\"seats\"))` compares two columns of the same row. In an update the database calculates: `update(sold=F(\"sold\") + 2)` becomes `SET sold = sold + 2`, and nobody else’s sale is lost between reading and writing. `F(\"show__seats\")` may follow relations in filters, but not in an update. If you set `show.sold = F(\"sold\") + 2` and save, Django 6 then reads the new number back; before that you had to call `refresh_from_db()`."],
      c: ["key","`Q` for or and not, `F` for the value of a column. With F the database calculates, not Python."], on: ["cond"], o: {"mem":{"l":"Q and F","c":["sold = 50, two tills add 2 and 3","UPDATE … SET sold = sold + ?","55, none is lost"],"hl":[2]}},
      f: [["cond","mem","good","UPDATE … SET sold = sold + ?"]], note: "Show.objects.filter(pk=7).update(sold=F(\"sold\") + 2)", m: ["sold = 50, two tills add 2 and 3","UPDATE … SET sold = sold + ?","55, none is lost"] },
    { tag: "CONCEPT", n: "Sums", h: "What do aggregate and annotate do?", 
      p: ["`aggregate()` ends the query and gives **one** dict for all rows: `Booking.objects.aggregate(total=Sum(\"seats\"))` is `{\"total\": 10}`. For an empty set `Sum` gives `None`, not 0; write `Sum(\"seats\", default=0)`. With `filter=` one query answers several questions: `Sum(\"seats\", filter=Q(paid=True))` beside the total. `annotate()` on the other hand adds a value to **each** row: `Show.objects.annotate(sold=Sum(\"bookings__seats\"))`, and `show.sold` is there. You can filter and sort by it.",
          "Grouping is done with `values()` **before** `annotate()`: `Booking.objects.values(\"name\").annotate(seats=Sum(\"seats\"))` gives one dict per name, that is `GROUP BY name`. The order of the words matters. A `filter` before `annotate` becomes WHERE and chooses the rows that are counted; a `filter` after it becomes HAVING and chooses the groups. And an `order_by(\"id\")` that is still there from before slips into the grouping, and then every row is its own group. End with `order_by(\"-seats\")` or an empty `order_by()`."],
      c: ["key","aggregate = one result, annotate = one per row, values before annotate = GROUP BY."], on: ["sum"], o: {"mem":{"l":"Sums","c":["values(\"name\").annotate(Sum(\"seats\"))","GROUP BY name","Ada 6, Ben 3, Cem 1"],"hl":[2]}},
      f: [["sum","mem","good","GROUP BY name"]], note: "Booking.objects.values(\"name\").annotate(total=Sum(\"seats\")).order_by(\"-total\")", m: ["values(\"name\").annotate(Sum(\"seats\"))","GROUP BY name","Ada 6, Ben 3, Cem 1"] },
    { tag: "PROBLEM", n: "The multiplied sum", h: "Why did Hamlet sell 27 seats?", 
      p: ["Hamlet has three bookings with 9 seats and three reviews. The manager wants both in one table: `Play.objects.annotate(seats=Sum(\"shows__bookings__seats\"), reviews=Count(\"reviews\"))`. The answer: 27 seats and 9 reviews. No error, no warning. Django joins both tables in one query, and the database combines **each** booking with **each** review: three times three rows. Every booking is counted three times. With one annotation alone the number is right, and so the bug comes only with the second one.",
          "`Count(\"reviews\", distinct=True)` repairs the counting, since the same reviews are recognised by their key. For `Sum` this does not help: two bookings with 2 seats each are different, but have the same number. Then it takes two separate queries, or a subquery per number, as in the next step. A rule that saves you: as soon as a query follows a **second** many-relation, calculate one row by hand. If the numbers of your report are too beautiful, this is the first suspect."],
      c: ["warn","Two many-relations in one annotate multiply each other. `distinct=True` helps Count, but not Sum."], bad: ["sum"], o: {"mem":{"l":"The multiplied sum","c":["3 bookings and 3 reviews in one query","3 × 3 = 9 rows","27 seats instead of 9"],"hl":[2]}},
      f: [["sum","mem","bad","3 × 3 = 9 rows"]], note: "Count(\"reviews\", distinct=True)", m: ["3 bookings and 3 reviews in one query","3 × 3 = 9 rows","27 seats instead of 9"] },
    { tag: "SOLUTION", n: "Subqueries", h: "How do you ask per row without a JOIN?", 
      p: ["A **subquery** is a query inside the query that is calculated for each row. `OuterRef(\"pk\")` stands for the value of the outer row. `Booking.objects.filter(show__play=OuterRef(\"pk\")).values(\"show__play\").annotate(s=Sum(\"seats\")).values(\"s\")` gives the seats of one play, and `Subquery(…)` puts it into the annotation. The rows of the outer query are not multiplied, and so any number of such values may stand side by side. The two `values()` are necessary: the first one groups, the second one chooses the one column.",
          "The most useful form is `Exists`: `Play.objects.filter(Exists(Booking.objects.filter(show__play=OuterRef(\"pk\"))))`. It asks only whether there is one, may stop at the first, and never gives a play twice. With `~Exists(…)` you find what is missing: plays without any booking. That is also the safe way for “not”, because `exclude(shows__bookings__paid=False)` is surprising to read: it means plays without a single unpaid booking, and includes plays that have no booking at all."],
      c: ["key","`Subquery` for a value per row, `Exists` for “is there one?”. Neither multiplies the rows."], on: ["sum"], o: {"mem":{"l":"Subqueries","c":["seats by Subquery, reviews by Count","no common JOIN","Hamlet 9 seats, 3 reviews"],"hl":[2]}},
      f: [["sum","mem","good","no common JOIN"]], note: "Play.objects.filter(~Exists(Booking.objects.filter(show__play=OuterRef(\"pk\"))))", m: ["seats by Subquery, reviews by Count","no common JOIN","Hamlet 9 seats, 3 reviews"], hub: [["sql","correlated-subqueries"]] },
    { tag: "CONCEPT", n: "One or none", h: "get, first or filter?", 
      p: ["`get()` wants exactly one row. None: `Play.DoesNotExist`. Several: `Play.MultipleObjectsReturned`. That is right for a key, for there both would be a mistake. `first()` gives the first or `None`, and sorts by the primary key if nothing else is said; with an ordering that is not unique, chance decides among equals. `get_or_create(defaults=…)` finds or creates, and is safe against a second process only if a **unique rule** stands in the table. The same holds for `update_or_create()`.",
          "For many keys at once: `in_bulk([3, 7, 9])` gives a dict from key to object, with one query instead of three. If you need only some columns, take `values()` for dicts, `values_list()` for tuples or `values_list(\"name\", flat=True)` for plain values; no model objects are built, and that is noticeably cheaper. New in 6.1: `qs.totally_ordered` says whether the order is unambiguous. If not, a page may show a row twice and another not at all. Always end with the key: `order_by(\"name\", \"pk\")`."],
      c: ["key","get for keys, first for “perhaps”, in_bulk for many. An order for pages ends with the primary key."], on: ["qs"], o: {"mem":{"l":"One or none","c":["order_by(\"name\") with two Adas","the order between them is open","row on page 1 and again on page 2"],"hl":[2]}},
      f: [["qs","mem","good","the order between them is open"]], note: "Booking.objects.order_by(\"name\", \"pk\")", m: ["order_by(\"name\") with two Adas","the order between them is open","row on page 1 and again on page 2"] },
    { tag: "CONCEPT", n: "Writing", h: "How do you change many rows?", 
      p: ["`qs.update(paid=True)` changes all rows of the queryset with one statement and returns their number. `qs.delete()` deletes them, with the rules of `on_delete`. `bulk_create(objs, batch_size=1000)` inserts many with few statements; with `update_conflicts=True`, `unique_fields` and `update_fields` it becomes an upsert, “insert or update”. `bulk_update(objs, [\"seats\"])` writes different values to many rows with one `CASE WHEN`. All of them go around `save()`, and all except `delete()` send no signals either.",
          "The number that `update()` returns is worth more than it seems. `Booking.objects.filter(pk=7, state=\"open\").update(state=\"paid\")` returns 1 if you were the one who paid it, and 0 if somebody was quicker. The question and the change are one statement, so nobody fits in between. That is the simplest protection against doing things twice, without a lock and without a transaction of your own. Write state changes this way by habit."],
      c: ["key","update, delete, bulk_create, bulk_update: one statement instead of thousands, without `save()`."], on: ["db"], o: {"mem":{"l":"Writing","c":["filter(pk=7, state=\"open\").update(state=\"paid\") by two processes","1 and 0","exactly one of them sends the ticket"],"hl":[2]}},
      f: [["db","mem","good","1 and 0"]], note: "changed = Booking.objects.filter(pk=7, state=\"open\").update(state=\"paid\")", m: ["filter(pk=7, state=\"open\").update(state=\"paid\") by two processes","1 and 0","exactly one of them sends the ticket"] },
    { tag: "CONCEPT", n: "In the database", h: "What else can it calculate?", 
      p: ["Many things that end up in a Python loop are functions of the database. `Case(When(sold__gte=F(\"seats\"), then=Value(\"full\")), default=Value(\"free\"))` makes a text out of a comparison. `Coalesce(a, b)` takes the first value that is not NULL. `TruncMonth(\"created\")` cuts a date down to the month, and then `values(\"month\").annotate(…)` groups by it. `Concat`, `Lower`, `Length` and `Now` are there too. They live in `django.db.models.functions`, and what is missing you add in three lines with `Func`.",
          "**Window functions** calculate over neighbouring rows without joining them into one: a running total is `Window(Sum(\"seats\"), order_by=\"id\")`, and the rank within each play is `Window(Rank(), partition_by=\"play\", order_by=F(\"sold\").desc())`. Since Django 4.2 you can filter by the result, so “the best three shows of each play” is one query. When a query becomes unreadable all the same, write SQL: `Booking.objects.raw(…)` or a cursor. Then pass values as parameters and never with an f-string."],
      c: ["key","Case, Coalesce, TruncMonth and Window replace Python loops. And raw SQL is allowed, with parameters."], on: ["db"], o: {"mem":{"l":"In the database","c":["bookings 2, 3, 4, 1","Window(Sum(\"seats\"), order_by=\"id\")","2, 5, 9, 10"],"hl":[2]}},
      f: [["db","mem","good","Window(Sum(\"seats\"), order_by=\"id\")"]], note: "Window(Rank(), partition_by=\"play\", order_by=F(\"sold\").desc())", m: ["bookings 2, 3, 4, 1","Window(Sum(\"seats\"), order_by=\"id\")","2, 5, 9, 10"], hub: [["sql","window-basics"]] },
    { tag: "TRADE-OFF", n: "Async and limits", h: "What about await, and when SQL?", 
      p: ["In an async view you may not call the ORM as usual; Django stops you with `SynchronousOnlyOperation`. Every method that asks has a twin with an *a*: `await Play.objects.aget(pk=7)`, `acount()`, `aexists()`, `acreate()`, `await play.asave()`. You loop with `async for show in play.shows.all()`. Lazy methods such as `filter` stay as they are. Today the drivers still work in a thread behind it, so this makes nothing quicker, and `atomic()` has no async form: such parts go into a function with `sync_to_async`.",
          "Where is the limit of the ORM? If you need more than ten minutes to turn a finished SQL query into a queryset, leave it as SQL, perhaps as a view in the database with a model on top (`managed = False`). Reports with four levels of grouping belong there. For the other 95 percent the queryset is better: it is put together from pieces, follows renamed columns, and escapes values by itself. And whoever reads it needs only one language."],
      c: ["key","Asking methods have an `a…` twin. The ORM for what is composed, SQL for the few large reports."], on: ["qs"], o: {"mem":{"l":"Async and limits","c":["Play.objects.get(pk=7) in an async view","refused","SynchronousOnlyOperation, use aget"],"hl":[2]}},
      f: [["qs","mem","good","refused"]], note: "play = await Play.objects.aget(pk=7)", m: ["Play.objects.get(pk=7) in an async view","refused","SynchronousOnlyOperation, use aget"] },
    { tag: "RECAP", n: "Four answers", h: "What do you take along?", 
      p: ["A queryset is a question. Refining costs nothing, reading costs one query, and only the same completely read object answers from its cache. Conditions follow relations with two underscores, Q brings “or” and “not”, F the value of a column. `aggregate` gives one result, `annotate` one per row, `values` before it groups. As soon as two many-relations meet, calculate by hand once, and take `Subquery` or `Exists`. Change rows with `update`, and read the number it returns.",
          "The four questions of Monday are four short querysets now. Seats free: `filter(sold__lt=F(\"seats\"))`. Seats per play: a `Subquery` beside the reviews, 9 and not 27. Booked twice and unpaid: `values(\"email\").annotate(n=Count(\"pk\")).filter(n__gte=2)`. Never booked: `~Exists`. Each is one statement, and the database is done in a moment. Yet the page that shows them still needs three seconds, because the template asks again for every row. How you find and stop that is the subject of the next lesson."],
      c: ["key","Refine for free, ask once, let the database calculate, and check the first sum by hand."], on: ["db"], o: {"mem":{"l":"Four answers","c":["four questions, 60,000 objects in Python","four querysets","four SELECTs with a few rows each"],"hl":[2]}},
      f: [["db","mem","good","four querysets"]], note: "filter · Q · F · annotate · Subquery · Exists", m: ["four questions, 60,000 objects in Python","four querysets","four SELECTs with a few rows each"],
      table: [["You want","You write"],["is there one at all","qs.exists(), or Exists(…) per row"],["only the number","qs.count()"],["one sum for all","aggregate(total=Sum(\"seats\", default=0))"],["a sum per group","values(\"name\").annotate(…).order_by()"],["a sum per row, with other relations beside it","Subquery with OuterRef"],["change it only if nobody was quicker","filter(state=\"open\").update(…) and look at the number"]] },
  ],
  code: { title: 'PYTHON', name: "monday.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db.models import Count, Exists, F, OuterRef, Q, Subquery, Sum, Window
from django.db.models.functions import Coalesce

class Play(models.Model):
    title = models.CharField(max_length=80)
    def __str__(self): return self.title
class Show(models.Model):
    play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="shows")
    evening = models.IntegerField()
    seats = models.IntegerField(default=100)
class Booking(models.Model):
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name="bookings")
    name = models.CharField(max_length=20)
    seats = models.IntegerField()
    paid = models.BooleanField(default=False)
class Review(models.Model):
    play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="reviews")
    stars = models.IntegerField()

with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)

hamlet, faust, medea = [Play.objects.create(title=t) for t in ("Hamlet", "Faust", "Medea")]
first, second = [Show.objects.create(play=hamlet, evening=e) for e in (1, 2)]
third = Show.objects.create(play=faust, evening=3, seats=1)
Booking.objects.bulk_create([Booking(show=first, name="Ada", seats=2, paid=True), Booking(show=first, name="Ben", seats=3),
                             Booking(show=second, name="Ada", seats=4), Booking(show=third, name="Cem", seats=1, paid=True)])
Review.objects.bulk_create([Review(play=hamlet, stars=s) for s in (5, 4, 3)])

shows = Show.objects.annotate(sold=Coalesce(Sum("bookings__seats"), 0))
print("free seats:   ", [(s.evening, s.seats - s.sold) for s in shows.filter(sold__lt=F("seats")).order_by("evening")])

print("JOIN, doubled:", [p.title for p in Play.objects.filter(shows__bookings__seats__gte=1).order_by("pk")])
booked = Booking.objects.filter(show__play=OuterRef("pk"))
print("Exists:       ", [p.title for p in Play.objects.filter(Exists(booked))], "| never booked:", [p.title for p in Play.objects.filter(~Exists(booked))])

wrong = Play.objects.annotate(sold=Sum("shows__bookings__seats"), n=Count("reviews")).get(title="Hamlet")
print("WRONG:        ", wrong.sold, "seats,", wrong.n, "reviews")
per_play = booked.values("show__play").annotate(s=Sum("seats")).values("s")
right = Play.objects.annotate(sold=Coalesce(Subquery(per_play), 0), n=Count("reviews"))
print("right:        ", list(right.order_by("pk").values_list("title", "sold", "n")))

print("per name:     ", list(Booking.objects.values("name").annotate(total=Sum("seats")).order_by("-total").values_list("name", "total")))
print("in one query: ", Booking.objects.aggregate(all=Sum("seats"), paid=Sum("seats", filter=Q(paid=True)), nobody=Sum("seats", filter=Q(seats__gt=99))))
print("running total:", list(Booking.objects.annotate(run=Window(Sum("seats"), order_by="id")).values_list("run", flat=True)))
one = Booking.objects.filter(Q(show__bookings__name="Ada") & Q(name="Ben"))
print("Ben sits with Ada:", one.count(), "| paid by the first, by the second:",
      *[Booking.objects.filter(name="Ben", paid=False).update(paid=True) for _ in range(2)])`, out: `free seats:    [(1, 95), (2, 96)]
JOIN, doubled: ['Hamlet', 'Hamlet', 'Hamlet', 'Faust']
Exists:        ['Hamlet', 'Faust'] | never booked: ['Medea']
WRONG:         27 seats, 9 reviews
right:         [('Hamlet', 9, 3), ('Faust', 1, 0), ('Medea', 0, 0)]
per name:      [('Ada', 6), ('Ben', 3), ('Cem', 1)]
in one query:  {'all': 10, 'paid': 3, 'nobody': None}
running total: [2, 5, 9, 10]
Ben sits with Ada: 1 | paid by the first, by the second: 1 0
` },
  codes: [{ title: 'PYTHON', name: "when_asked.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.test.utils import CaptureQueriesContext

class Booking(models.Model):
    name = models.CharField(max_length=20)
    seats = models.IntegerField()

with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
Booking.objects.bulk_create([Booking(name=n, seats=s) for n, s in [("Ada", 2), ("Ben", 3), ("Ada", 4)]])

def queries(what, action):
    with CaptureQueriesContext(connection) as sent: action()
    print(f"{len(sent)}  {what}")

qs = Booking.objects.all()
queries("filter, order_by, slice", lambda: Booking.objects.filter(seats__gte=2).order_by("name")[:2])
queries("qs[0] twice, nothing read yet", lambda: (qs[0], qs[0]))
queries("list(qs)", lambda: list(qs))
queries("again: list, len, qs[0], count, exists", lambda: (list(qs), len(qs), qs[0], qs.count(), qs.exists()))
queries("qs.filter(…), a new question", lambda: list(qs.filter(name="Ada")))
queries("exists() and then the loop", lambda: [b for q in [Booking.objects.all()] if q.exists() for b in q])
queries("if qs and then the loop", lambda: [b for q in [Booking.objects.all()] if q for b in q])
queries("repr(), as in the shell", lambda: repr(Booking.objects.all()))
queries("in_bulk of three keys", lambda: Booking.objects.in_bulk([1, 2, 3]))

qs.filter(name="Ada")
print("filter without assignment changed nothing:", len(qs))
print("ordered by name:", Booking.objects.order_by("name").totally_ordered, "| by name and pk:", Booking.objects.order_by("name", "pk").totally_ordered)
print(Booking.objects.filter(seats__gte=2).order_by("name", "pk")[:2].query)`, out: `0  filter, order_by, slice
2  qs[0] twice, nothing read yet
1  list(qs)
0  again: list, len, qs[0], count, exists
1  qs.filter(…), a new question
2  exists() and then the loop
1  if qs and then the loop
1  repr(), as in the shell
1  in_bulk of three keys
filter without assignment changed nothing: 3
ordered by name: False | by name and pk: True
SELECT "box_booking"."id", "box_booking"."name", "box_booking"."seats" FROM "box_booking" WHERE "box_booking"."seats" >= 2 ORDER BY "box_booking"."name" ASC, "box_booking"."id" ASC LIMIT 2
` }, { title: 'PYTHON', name: "mini_queryset.py", src: `# A lazy queryset in 45 lines (standard library, runs in the browser)
import sqlite3
from copy import copy

db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE booking (id INTEGER PRIMARY KEY, name TEXT, seats INTEGER, paid INTEGER);
    INSERT INTO booking (name, seats, paid) VALUES ('Ada', 2, 1), ('Ben', 3, 0), ('Ada', 4, 0), ('Cem', 1, 1);""")
sent = []

class Q:
    """A piece of a condition; | and & and ~ build larger ones."""
    LOOKUPS = {"exact": "=", "gte": ">=", "lt": "<"}
    def __init__(self, sql=None, args=(), **conditions):
        parts, values = ([sql], list(args)) if sql else ([], [])
        for key, value in conditions.items():
            name, _, lookup = key.partition("__")
            parts.append(f"{name} {self.LOOKUPS[lookup or 'exact']} ?"); values.append(value)
        self.sql, self.args = " AND ".join(parts) or "1", values
    def __and__(self, other): return Q(f"({self.sql} AND {other.sql})", self.args + other.args)
    def __or__(self, other): return Q(f"({self.sql} OR {other.sql})", self.args + other.args)
    def __invert__(self): return Q(f"NOT ({self.sql})", self.args)

class QuerySet:
    def __init__(self): self.where, self.order, self.limit, self._cache = Q("1"), "", "", None
    def _clone(self, **changes):                                        # every method: a copy with an empty cache
        new = copy(self); new._cache = None; vars(new).update(changes); return new
    def filter(self, *qs, **conditions):
        where = self.where
        for q in (*qs, *([Q(**conditions)] if conditions else [])): where = where & q
        return self._clone(where=where)
    def order_by(self, name): return self._clone(order=f" ORDER BY {name.lstrip('-')}{' DESC' if name[0] == '-' else ''}")
    def _sql(self, what="name, seats"): return f"SELECT {what} FROM booking WHERE {self.where.sql}{self.order}{self.limit}"
    def _fetch(self):
        if self._cache is None:
            sent.append(self._sql()); self._cache = db.execute(self._sql(), self.where.args).fetchall()
        return self._cache
    def __iter__(self): return iter(self._fetch())
    def __len__(self): return len(self._fetch())
    def __getitem__(self, i):
        if self._cache is not None: return self._cache[i]
        return self._clone(limit=f" LIMIT {i.stop}") if isinstance(i, slice) else list(self._clone(limit=f" LIMIT 1 OFFSET {i}"))[0]
    def count(self):
        if self._cache is not None: return len(self._cache)
        sent.append(self._sql("count(*)")); return db.execute(self._sql("count(*)"), self.where.args).fetchone()[0]

qs = QuerySet().filter(Q(paid=1) | Q(seats__gte=4)).order_by("-seats")
page = qs[:2]
print("built, sent so far:", len(sent))
print(list(page), list(page), "sent:", len(sent))
print(qs.count(), len(qs), qs.count(), "sent:", len(sent))
print(list(qs.filter(~Q(name="Ada"))), "sent:", len(sent))
print(*sent, sep="\\n")`, out: `built, sent so far: 0
[('Ada', 4), ('Ada', 2)] [('Ada', 4), ('Ada', 2)] sent: 1
3 3 3 sent: 3
[('Cem', 1)] sent: 4
SELECT name, seats FROM booking WHERE (1 AND (paid = ? OR seats >= ?)) ORDER BY seats DESC LIMIT 2
SELECT count(*) FROM booking WHERE (1 AND (paid = ? OR seats >= ?)) ORDER BY seats DESC
SELECT name, seats FROM booking WHERE (1 AND (paid = ? OR seats >= ?)) ORDER BY seats DESC
SELECT name, seats FROM booking WHERE ((1 AND (paid = ? OR seats >= ?)) AND NOT (name = ?)) ORDER BY seats DESC
` }, { title: 'PYTHON', name: "reports.py", norun: true, src: `# Pieces that are put together, one SELECT at the end
def search(user, form):
    query = Q()
    if form["text"]: query &= Q(play__title__icontains=form["text"]) | Q(play__author__icontains=form["text"])
    if form["from"]: query &= Q(starts__date__gte=form["from"])
    shows = Show.objects.filter(query)
    if not user.is_staff: shows = shows.filter(public=True)
    return shows.order_by("starts", "pk")                              # unambiguous: safe for pages

# The best three shows of each play (filtering a window function: Django 4.2)
ranked = Show.objects.annotate(place=Window(Rank(), partition_by="play", order_by=F("sold").desc()))
best = ranked.filter(place__lte=3)

# Income per month
(Booking.objects.filter(state="paid")
    .annotate(month=TruncMonth("created")).values("month")
    .annotate(income=Sum(F("seats") * F("show__price")), bookings=Count("pk"))
    .order_by("month"))

# Insert or update
Show.objects.bulk_create(shows, update_conflicts=True, unique_fields=["room", "starts"], update_fields=["seats", "price"])

# In an async view
async def play(request, pk):
    play = await Play.objects.aget(pk=pk)
    shows = [s async for s in play.shows.order_by("starts")[:20]]
    return render(request, "play.html", {"play": play, "shows": shows})` }],
  quiz: [["qs = Booking.objects.all(); qs.filter(paid=True); len(qs) counts …",["only paid bookings","all bookings","nothing, it raises"],1,"filter() returns a new queryset. Without an assignment it is lost."],["Sum over bookings and Count over reviews in one annotate. What do you get?",["Both numbers right","Both multiplied with each other’s rows","An error"],1,"Two many-relations are joined: three bookings times three reviews are nine rows."],["Only one of two processes may send the ticket. What is the simplest way?",["get(), check the state, save()","filter(pk=7, state='open').update(state='paid') and look at the number","count() before"],1,"Question and change are one statement: one gets 1, the other 0."]],
  cheat: ["Refining is free; `for`, `list`, `len`, `bool`, index and `repr` ask. Every method returns a new queryset.","Cache: only the same, completely read object. `exists()` / `count()` if you do not need the rows.","`show__play__title=…` follows relations; backwards rows are doubled → `Exists(… OuterRef(\"pk\"))`.","`Q(a) | Q(b)`, `~Q(a)`; `F(\"sold\") + 2` lets the database calculate.","`aggregate` = one dict (`Sum(…, default=0)`), `annotate` = per row, `values()` before it = GROUP BY.","Two many-relations multiply: `Count(distinct=True)`, for sums `Subquery`.","`get` exactly one, `first` or None, `in_bulk` many; order for pages ends with `pk`.","`filter(state=\"open\").update(…)` returns the number: 1 = you were the one."],
}),
/* == end django-orm-queries == */
/* == django-views-urls == */
'django-views-urls': lesson({
  min: 36,
  learn: ["Map addresses to views with path, converters and names","Write function views that check, call a service and answer","Read the flow of a class-based view: as_view, dispatch, get and post","Use the generic views, and override the right method","Combine mixins in the right order","Decide when an async view is worth it, and what it must not do"],
  met: ["Input", "Operation", "Result"],
  boxes: [["url","urls.py","layers","address to view"],["view","The view","code","request in, response out"],["mixin","The mixins","gear","login, rights, extras"],["resp","The response","send","page, redirect, error"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The way in", h: "How does a click reach your service?", 
      p: ["The Lantern Theatre can store plays, evenings and bookings, and `services.book()` never sells a seat twice. But a visitor does not call Python functions. The browser sends `POST /shows/7/book/`, a line of text over the network. Something has to recognise the address, take the 7 out of it, check who is asking, call the service and turn the result into an answer. In Django this is done by two parts: the **URL patterns** and the **view**.",
          "A view has the simplest contract in the whole framework: it gets a request and returns a response. That is all. It may be a function or a class, synchronous or asynchronous. A good view is short: it understands the request, calls one service, chooses the answer. If it is longer than a screen, it contains rules that belong somewhere else, and that you cannot test without HTTP or reuse in a command."],
      c: ["key","URL pattern → view → response. The view translates between HTTP and your services, no more."], on: ["url"], o: {"mem":{"l":"The way in","c":["POST /shows/7/book/","pattern \"shows/<int:pk>/book/\", view book_show","services.book(7, …)"],"hl":[2]}},
      f: [["url","mem","good","pattern \"shows/<int:pk>/book/\", view book_show"]], note: "def book_show(request, pk): … return redirect(\"show-detail\", pk)", m: ["POST /shows/7/book/","pattern \"shows/<int:pk>/book/\", view book_show","services.book(7, …)"], hub: [["fast","middleware"]] },
    { tag: "THEORY", n: "URL patterns", h: "How does Django find the view?", 
      p: ["`urlpatterns` is a list, and Django goes through it **from top to bottom**. The first pattern that fits wins, the rest is not even looked at. So the special ones come before the general ones: `shows/new/` before `shows/<slug:name>/`. In angle brackets stand converters: `<int:pk>` accepts only digits and hands over a real `int`, there are also `str`, `slug`, `uuid` and `path`. If no pattern fits, the answer is 404, without any view having run.",
          "Each app has its own `urls.py`, and the project includes it: `path(\"shows/\", include(\"box_office.urls\"))`. The part before it is cut off, and the app sees only the rest. By `app_name = \"box_office\"` its names get a namespace. All paths end with a slash in Django. If it is missing, `CommonMiddleware` redirects a GET to the address with the slash; a POST would lose its data in this way, so with `DEBUG` on Django raises an error and tells you."],
      c: ["key","The first pattern that fits wins. Converters check and convert: `<int:pk>`."], on: ["url"], o: {"mem":{"l":"URL patterns","c":["/shows/new/ with \"shows/<slug:name>/\" first","the slug fits “new”","the wrong view, 404 from the database"],"hl":[2]}},
      f: [["url","mem","good","the slug fits “new”"]], note: "path(\"shows/<int:pk>/\", views.show_detail, name=\"show-detail\")", m: ["/shows/new/ with \"shows/<slug:name>/\" first","the slug fits “new”","the wrong view, 404 from the database"], hub: [["rest","routing-handlers"]] },
    { tag: "CONCEPT", n: "Names", h: "Why do you never write an address by hand?", 
      p: ["Give each pattern a `name`. Then you ask Django for the address: `reverse(\"box_office:show-detail\", args=[7])` gives `/shows/7/`, in templates `{% url 'box_office:show-detail' show.pk %}`, and `redirect(\"box_office:show-detail\", pk=7)` does the same. If the address becomes `/evenings/7/` some day, you change one line. A wrong name raises `NoReverseMatch` at once, and that is good: better an error in the test than a dead link on the page.",
          "Since Django 5.2 `reverse` also takes `query={\"page\": 2}` and `fragment=\"seats\"`, so that nobody has to glue question marks together. For a model a method `get_absolute_url()` that returns `reverse(…)` is worth it: the admin shows a link to the page, and the generic views know where to go after saving. In code that runs while the URLs are still being loaded, such as an attribute of a class, take `reverse_lazy`, which waits until the address is needed."],
      c: ["key","`name` on each pattern, then `reverse`, `redirect`, `{% url %}`. Class attributes need `reverse_lazy`."], on: ["url"], o: {"mem":{"l":"Names","c":["the path changes to /evenings/7/","one line in urls.py","all links are right"],"hl":[2]}},
      f: [["url","mem","good","one line in urls.py"]], note: "reverse(\"box_office:show-detail\", args=[7], query={\"page\": 2})   # /shows/7/?page=2", m: ["the path changes to /evenings/7/","one line in urls.py","all links are right"] },
    { tag: "THEORY", n: "A function view", h: "What does a good view look like?", 
      p: ["Four steps. First limit the methods: `@require_POST` or `@require_http_methods([\"GET\", \"POST\"])` answers everything else with 405. Then fetch: `get_object_or_404(Show, pk=pk)` turns `DoesNotExist` into a clean 404. Then call the service and catch **its** exceptions, those that you know: `SoldOut` becomes a message or status 409. At last the answer: `render(request, \"…html\", context)`, `redirect(…)`, `JsonResponse({…})`. Everything else may fly on; Django makes a 500 of it, and your log gets the traceback.",
          "After a successful POST always send a redirect, not a page. Otherwise the browser repeats the booking when somebody presses F5. This is called **POST, redirect, GET**. And reading goes by GET: whoever deletes something behind a simple link will find that a search engine or a preview in a chat has followed it. Everything that changes data needs POST, and in the form `{% csrf_token %}`, otherwise the answer is 403."],
      c: ["key","Limit the method, fetch or 404, call the service, answer. After a POST a redirect."], on: ["view"], o: {"mem":{"l":"A function view","c":["POST, answer 200 with a page, then F5","the browser sends the POST again","a second booking; with a redirect only a GET"],"hl":[2]}},
      f: [["view","mem","good","the browser sends the POST again"]], note: "@require_POST … return redirect(\"box_office:show-detail\", pk=pk)", m: ["POST, answer 200 with a page, then F5","the browser sends the POST again","a second booking; with a redirect only a GET"], hub: [["rest","http-methods"]] },
    { tag: "CONCEPT", n: "Request and response", h: "What is in the two objects?", 
      p: ["From the request you need five things. `request.method`. `request.GET`, the parameters behind the question mark, which are always text, and `getlist(\"tag\")` if a name occurs several times. `request.POST`, the fields of a form, and `request.FILES`. `request.body` for JSON, which Django does not unpack by itself. And `request.user`, which a middleware has put there: a real user or an `AnonymousUser`, so ask for `is_authenticated`. Never trust any of these values; `int(request.GET[\"page\"])` with the text “abc” is a 500.",
          "Responses are objects with a status, headers and content. `HttpResponse` is the general one, `JsonResponse` for data, `FileResponse` for downloads, since it sends a file in pieces and closes it. `HttpResponseNotFound` is something you return, `Http404` something you **raise**, and only the second one works from deep within a function. In the same way `PermissionDenied` becomes 403. Large files are better handed over to the web server or to object storage than sent through Python."],
      c: ["key","`request.GET` and `POST` are text from outside. `raise Http404` and `raise PermissionDenied` work anywhere."], on: ["view"], o: {"mem":{"l":"Request and response","c":["?page=abc and int(request.GET[\"page\"])","ValueError","500 instead of 400: check input with a form"],"hl":[2]}},
      f: [["view","mem","good","ValueError"]], note: "raise Http404(\"no such show\")", m: ["?page=abc and int(request.GET[\"page\"])","ValueError","500 instead of 400: check input with a form"] },
    { tag: "THEORY", n: "Class-based views", h: "What does as_view() do?", 
      p: ["A class with one method for each HTTP method: `def get(self, request, pk)` and `def post(self, request, pk)`. In the URL pattern stands `ShowView.as_view()`. This call returns an ordinary function. For **each** request it creates a new object of the class, puts `self.request`, `self.args` and `self.kwargs` on it, and calls `dispatch()`. And `dispatch` looks for the method that fits, `get` or `post`. If there is none, it answers 405 by itself.",
          "So `self` belongs to one request, and you may keep something on it: `self.show = …` is not seen by anybody else. What stands as an attribute in the **class**, however, is shared by all requests: a list `seen = []` there fills up for all visitors. You can hand over settings in the pattern: `ShowView.as_view(template_name=\"vip.html\")`, but only for attributes that the class already has. What a decorator does for a function is done at a class by a mixin, or by `method_decorator`."],
      c: ["key","`as_view()` makes a function. One new object per request, `dispatch` chooses `get` or `post`."], on: ["view"], o: {"mem":{"l":"Class-based views","c":["seen = [] as a class attribute","one list for all requests","visitors see each other's data"],"hl":[2]}},
      f: [["view","mem","good","one list for all requests"]], note: "path(\"shows/<int:pk>/\", ShowView.as_view(), name=\"show-detail\")", m: ["seen = [] as a class attribute","one list for all requests","visitors see each other's data"] },
    { tag: "CONCEPT", n: "Generic views", h: "How is a list a class with three lines?", 
      p: ["Lists, single pages and forms are always built alike. `ListView` needs a `model` or a `queryset`, fetches the rows, divides them by `paginate_by` and renders `box_office/show_list.html` with `object_list` and `page_obj`. `DetailView` takes `pk` or `slug` from the address and answers 404 if nothing is there. `CreateView`, `UpdateView` and `DeleteView` do the whole game of a form: show it, check it, save it, redirect.",
          "You change them by overriding one method, and the question is always which. **Which rows?** `get_queryset()`. **Which object?** `get_object()`. **What else is for the template?** `get_context_data(**kwargs)`, and call `super()` in it. **What happens when the form is valid?** `form_valid(form)`. **Where to afterwards?** `get_success_url()`. The most important safety rule is there too: `get_queryset` returns only what this user may see. Then a foreign number gives 404 and not the booking of somebody else."],
      c: ["key","Override `get_queryset`, `get_context_data` or `form_valid`, not `get` and `post`."], on: ["view"], o: {"mem":{"l":"Generic views","c":["/bookings/18/ belongs to Ben, Ada asks","get_queryset filters by customer=request.user","404 instead of the booking of somebody else"],"hl":[2]}},
      f: [["view","mem","good","get_queryset filters by customer=request.user"]], note: "def get_queryset(self): return Booking.objects.filter(customer=self.request.user)", m: ["/bookings/18/ belongs to Ben, Ada asks","get_queryset filters by customer=request.user","404 instead of the booking of somebody else"] },
    { tag: "THEORY", n: "Mixins", h: "How does a class get a login?", 
      p: ["A mixin is a small class that adds one thing. `LoginRequiredMixin` has its own `dispatch`: is somebody logged in? If so, on to `super().dispatch()`, otherwise a redirect to the login page. That only works if it is asked **first**, and Python asks from left to right. So mixins stand on the left and the view on the right: `class MyBookings(LoginRequiredMixin, ListView)`. If you swap them, the `dispatch` of the view runs, never asks the mixin, and the page is open to everybody. No error tells you so.",
          "`PermissionRequiredMixin` checks `permission_required`, `UserPassesTestMixin` calls your `test_func()`. Those who are logged in and still may not get a 403. Several mixins of this kind work one after the other from left to right. Because forgetting is so easy, there is the other way round since Django 5.1: `LoginRequiredMiddleware` demands a login for **all** views, and public ones get `@login_not_required`. For an internal tool that is the safer default."],
      c: ["key","Mixins on the left, the view on the right. Swapped, the protection is silently missing."], on: ["mixin"], o: {"mem":{"l":"Mixins","c":["class MyBookings(ListView, LoginRequiredMixin)","dispatch of ListView runs, the mixin never","everybody sees the page"],"hl":[2]}},
      f: [["mixin","mem","good","dispatch of ListView runs, the mixin never"]], note: "class MyBookings(LoginRequiredMixin, ListView): …", m: ["class MyBookings(ListView, LoginRequiredMixin)","dispatch of ListView runs, the mixin never","everybody sees the page"] },
    { tag: "PROBLEM", n: "Too many layers", h: "Why does nobody understand this class?", 
      p: ["A `CreateView` inherits from nine classes. If you want to know why your view goes to the wrong page, you look for `get_success_url` in a stack of classes, and each of them calls `super()`. With three mixins of your own it gets worse: what happens first, what overwrites what? The number of lines is small, but only because the rest stands elsewhere. A look at `ShowCreate.__mro__` or at the site Classy Class-Based Views helps, and yet it is a sign.",
          "A rule of thumb: if you override more than two or three methods, write the view as a function, or as a simple `View` with `get` and `post`. A function with fifteen lines that you read from top to bottom is not worse than a class with six that you must know by heart. Generic views are good for the ordinary cases, for lists, detail pages, simple forms. As soon as two forms stand on one page or a wizard has steps, they cost more than they save."],
      c: ["warn","More than two or three methods overridden? Then a function that can be read from top to bottom is better."], bad: ["mixin"], o: {"mem":{"l":"Too many layers","c":["two forms on one page with CreateView","get_form, get_context_data and post overridden","a function of 20 lines is clearer"],"hl":[2]}},
      f: [["mixin","mem","bad","get_form, get_context_data and post overridden"]], note: "print([c.__name__ for c in ShowCreate.__mro__])", m: ["two forms on one page with CreateView","get_form, get_context_data and post overridden","a function of 20 lines is clearer"] },
    { tag: "VERSION", n: "Async views", h: "When is async def worth it?", v: "Django 6.1", 
      p: ["`async def` before a view is all that is needed. Django recognises it and awaits it. It is worth it if the view **waits** for something outside: three HTTP requests to other services at the same time by `asyncio.gather`, a stream of tokens from a language model, server-sent events. Three calls of 200 ms then take 200 ms and not 600, and meanwhile the same process serves other visitors. For that the server must speak ASGI, Uvicorn or Daphne. Under WSGI it works too, but each request gets a loop of its own, and the gain is small.",
          "If the view only asks its own database, it gains nothing. The ORM has methods with an `a` in front, `aget`, `acreate`, `async for`, but below them the queries still run in a thread. And one synchronous middleware in the chain forces Django to switch to threads for every request. So the usual advice holds: write ordinary views, and the few that wait long for others write as `async def`. Both kinds may live in the same project."],
      c: ["key","Async pays when the view waits for other services or streams, with ASGI. Not for database pages."], on: ["view"], o: {"mem":{"l":"Async views","c":["3 services with 200 ms each","asyncio.gather","about 200 ms instead of 600"],"hl":[2]}},
      f: [["view","mem","good","asyncio.gather"]], note: "async def overview(request): a, b = await asyncio.gather(weather(), trains())", m: ["3 services with 200 ms each","asyncio.gather","about 200 ms instead of 600"] },
    { tag: "PROBLEM", n: "Blocked loop", h: "What must an async view never do?", 
      p: ["Two mistakes. The first one is loud: `Show.objects.get(pk=7)` in an `async def` raises `SynchronousOnlyOperation: You cannot call this from an async context - use a thread or sync_to_async.` Write `await Show.objects.aget(pk=7)`. It also happens in secret: `show.play` fetches lazily, so a relation that is not loaded fails too. Load it by `select_related`. And a template rendered by `render` must not ask the database any more, so make a list first: `[s async for s in qs]`.",
          "The second one is silent: `requests.get(…)`, `time.sleep(1)` or a long calculation stops the **whole** loop. All other visitors on this process wait along, and nothing is reported. Use `httpx.AsyncClient`, `asyncio.sleep`, and for everything synchronous `await sync_to_async(func)(…)`, which runs in a thread. The same holds for your services with `atomic`. If a view consists only of `sync_to_async`, it is a synchronous view with detours: write it that way."],
      c: ["warn","No synchronous query and no blocking call in `async def`. One `time.sleep` stops everybody."], bad: ["view"], o: {"mem":{"l":"Blocked loop","c":["time.sleep(1) in an async view, 10 visitors","the loop stands still","the last one waits 10 seconds"],"hl":[2]}},
      f: [["view","mem","bad","the loop stands still"]], note: "show = await Show.objects.select_related(\"play\").aget(pk=pk)", m: ["time.sleep(1) in an async view, 10 visitors","the loop stands still","the last one waits 10 seconds"] },
    { tag: "TRADE-OFF", n: "Function or class?", h: "Which one do you take?", 
      p: ["Take a **function** as the default. It shows everything it does, decorators stand visibly above it, and every newcomer can read it. Take a **generic view** for the ordinary: a list with pages, a detail page, a form that creates one object. There you save real work, and everybody knows the names. Take a plain **`View`** if GET and POST share something but follow no pattern. Agree on it in the team; a project where each app does it differently is the worst solution.",
          "Whichever you choose, the view stays thin. Test it with the test client: `self.client.get(reverse(\"…\"))`, then `assertContains`, `assertRedirects`, `assertTemplateUsed`. That goes through URLs, middleware and template together, and needs no server. Test at least three things for each protected page: without login, with a foreign user, with the right one. The rules themselves you test at the service, without HTTP, which is faster and more exact."],
      c: ["key","Function as the default, generic views for lists and simple forms. Test without login, with a foreign user, with the right one."], on: ["resp"], o: {"mem":{"l":"Function or class?","c":["a page for my own bookings","3 tests: anonymous 302, Ben 404, Ada 200","the most frequent hole is closed"],"hl":[2]}},
      f: [["resp","mem","good","3 tests: anonymous 302, Ben 404, Ada 200"]], note: "self.assertRedirects(self.client.get(url), f\"{settings.LOGIN_URL}?next={url}\")", m: ["a page for my own bookings","3 tests: anonymous 302, Ben 404, Ada 200","the most frequent hole is closed"] },
    { tag: "RECAP", n: "From click to page", h: "What do you take along?", 
      p: ["The patterns are read from top to bottom, converters check the address, names replace addresses written by hand. A view limits the method, fetches or answers 404, calls a service, and redirects after a POST. A class-based view is a function made by `as_view()`: one object per request, `dispatch` chooses. In generic views you override `get_queryset`, `get_context_data` or `form_valid`. Mixins stand on the left. Async is for waiting, not for the database.",
          "Now the theatre can be reached: `/shows/` lists the evenings in pages, `/shows/7/` shows one, a POST to `/shows/7/book/` books and leads back. My bookings are behind a login, and a foreign number leads nowhere. What the visitor types, however, has so far been taken from `request.POST` without any check, and the HTML has fallen from the sky. Both are the topic of the next lesson: forms and templates."],
      c: ["key","Thin views, named URLs, mixins on the left, own rows only."], on: ["resp"], o: {"mem":{"l":"From click to page","c":["POST /shows/7/book/","login? → show 7 or 404 → services.book","302 to /shows/7/"],"hl":[2]}},
      f: [["resp","mem","good","login? → show 7 or 404 → services.book"]], note: "@login_required → @require_POST → get_object_or_404 → service → redirect", m: ["POST /shows/7/book/","login? → show 7 or 404 → services.book","302 to /shows/7/"],
      table: [["You need","Take","Pay attention"],["a list with pages","ListView, paginate_by","a fixed order_by"],["one object","DetailView","get_queryset limits to own rows"],["a simple form","CreateView, UpdateView","form_valid calls the service"],["something special","a function","require_http_methods"],["a login","LoginRequiredMixin, on the left","or the middleware for all"],["other services at once","async def, gather","ASGI, no blocking call"]] },
  ],
  code: { title: 'PYTHON', name: "front_desk.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], SECRET_KEY="x")
django.setup()
from django.db import connection, models
import logging
from django.http import HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, redirect
from django.test import Client
from django.urls import NoReverseMatch, path, resolve, reverse
from django.views import View
from django.views.decorators.http import require_POST
from django.views.generic import ListView
logging.disable()

class Show(models.Model):
    title = models.CharField(max_length=20)
    free = models.IntegerField(default=1)

with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
@require_POST
def book(request, pk):
    show = get_object_or_404(Show, pk=pk)
    if show.free == 0: return JsonResponse({"error": "sold out"}, status=409)
    show.free -= 1; show.save()                                       # in real life: services.book()
    return redirect("detail", pk=pk)

class Detail(View):
    greeting = "Welcome"
    created = 0
    def __init__(self, **kw): super().__init__(**kw); Detail.created += 1
    def get(self, request, pk):
        show = get_object_or_404(Show, pk=pk)
        return HttpResponse(f"{self.greeting}: {show.title}, {show.free} free")

class Programme(ListView):
    queryset = Show.objects.order_by("title")
    paginate_by = 2
    def render_to_response(self, context, **kw):                      # no template needed here
        page = context["page_obj"]
        return HttpResponse(f"page {page.number} of {page.paginator.num_pages}: {[s.title for s in page]}")

urlpatterns = [
    path("shows/", Programme.as_view(), name="programme"),
    path("shows/new/", lambda request: HttpResponse("a form for a new show"), name="new"),
    path("shows/<int:pk>/", Detail.as_view(greeting="Good evening"), name="detail"),
    path("shows/<int:pk>/book/", book, name="book"),
]

Show.objects.bulk_create([Show(title=t) for t in ("Hamlet", "Faust", "Medea")])
client = Client()
def go(method, url):
    r = getattr(client, method)(url)
    print(f"{method.upper():5}{url:19} {r.status_code}  {r.headers.get('Location') or r.headers.get('Allow') or r.content.decode()[:60]}")

go("get", "/shows/"); go("get", "/shows/?page=2"); go("get", "/shows/new/"); go("get", "/shows/1/")
go("get", "/shows/1/book/"); go("post", "/shows/1/book/"); go("post", "/shows/1/book/"); go("post", "/shows/1/")
for url in ("/shows/99/", "/shows/abc/"): print(f"GET  {url:19} {client.get(url).status_code}")
print("a new object for each request:", Detail.created)
print(reverse("detail", args=[7]), reverse("programme", query={"page": 2}, fragment="list"), resolve("/shows/7/").kwargs)
try: reverse("detial", args=[7])
except NoReverseMatch as e: print("NoReverseMatch:", str(e)[:36])`, out: `GET  /shows/             200  page 1 of 2: ['Faust', 'Hamlet']
GET  /shows/?page=2      200  page 2 of 2: ['Medea']
GET  /shows/new/         200  a form for a new show
GET  /shows/1/           200  Good evening: Hamlet, 1 free
GET  /shows/1/book/      405  POST
POST /shows/1/book/      302  /shows/1/
POST /shows/1/book/      409  {"error": "sold out"}
POST /shows/1/           405  GET, HEAD, OPTIONS
GET  /shows/99/          404
GET  /shows/abc/         404
a new object for each request: 3
/shows/7/ /shows/?page=2#list {'pk': 7}
NoReverseMatch: Reverse for 'detial' not found. 'det
` },
  codes: [{ title: 'PYTHON', name: "order_and_async.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=["django.contrib.contenttypes", "django.contrib.auth", f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], SECRET_KEY="x", LOGIN_URL="/login/")
django.setup()
from django.db import connection, models
import asyncio, logging, time
from django.contrib.auth.models import AnonymousUser
from django.contrib.auth.mixins import LoginRequiredMixin
from django.core.exceptions import SynchronousOnlyOperation
from django.http import HttpResponse, JsonResponse
from django.test import AsyncClient, RequestFactory
from django.urls import path
from django.views import View
logging.disable()

class Show(models.Model): title = models.CharField(max_length=20)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
Show.objects.create(title="Hamlet")

class Bookings(View):
    def get(self, request): return HttpResponse("your bookings")
class Safe(LoginRequiredMixin, Bookings): pass
class Open(Bookings, LoginRequiredMixin): pass                        # the wrong way round

async def service(name, seconds=.1): await asyncio.sleep(seconds); return name
async def polite(request):
    return JsonResponse({"all": await asyncio.gather(service("weather"), service("trains"), service("reviews"))})
async def rude(request): time.sleep(.1); return HttpResponse("done")   # stops the whole loop
async def wrong(request):
    try: return HttpResponse(Show.objects.get(pk=1).title)
    except SynchronousOnlyOperation as e: return HttpResponse(str(e))
urlpatterns = [path(f"{v.__name__}/", v) for v in (polite, rude, wrong)]

request = RequestFactory().get("/bookings/")
request.user = AnonymousUser()
for view in (Safe, Open):
    r = view.as_view()(request)
    print(f"{view.__name__:5} without login: {r.status_code} {r.headers.get('Location') or r.content.decode()}")

async def main():
    client = AsyncClient()
    async def timed(url, n):
        start = time.perf_counter()
        answers = await asyncio.gather(*(client.get(url) for _ in range(n)))
        return round((time.perf_counter() - start) * 10), answers[0].content.decode()
    tenths, answer = await timed("/polite/", 1)
    print("one page, three services of 0.1 s, together faster than 0.3 s:", tenths < 3, answer)
    print("8 visitors, polite view faster than 0.5 s:", (await timed("/polite/", 8))[0] < 5)
    print("8 visitors, rude view slower than 0.7 s:  ", (await timed("/rude/", 8))[0] > 7)
    print((await timed("/wrong/", 1))[1])
asyncio.run(main())`, out: `Safe  without login: 302 /login/?next=/bookings/
Open  without login: 200 your bookings
one page, three services of 0.1 s, together faster than 0.3 s: True {"all": ["weather", "trains", "reviews"]}
8 visitors, polite view faster than 0.5 s: True
8 visitors, rude view slower than 0.7 s:   True
You cannot call this from an async context - use a thread or sync_to_async.
` }, { title: 'PYTHON', name: "mini_views.py", src: `# URL patterns, as_view and dispatch by hand (standard library, runs in the browser)
import re
CONVERTERS = {"int": (r"[0-9]+", int), "str": (r"[^/]+", str), "slug": (r"[-a-zA-Z0-9_]+", str), "path": (r".+", str)}

def path(route, view, name=None):
    convert = {}
    def part(m):
        kind, key = m[1] or "str", m[2]
        convert[key] = CONVERTERS[kind][1]
        return f"(?P<{key}>{CONVERTERS[kind][0]})"
    regex = re.compile(re.sub(r"<(?:(\\w+):)?(\\w+)>", part, route) + r"\\Z")
    return {"route": route, "regex": regex, "convert": convert, "view": view, "name": name}

class View:
    def __init__(self, **options): self.__dict__.update(options)
    @classmethod
    def as_view(cls, **options):
        for key in options:
            if not hasattr(cls, key): raise TypeError(f"{cls.__name__}() received an invalid keyword {key!r}")
        def view(request, **kwargs):
            self = cls(**options)                                        # a new object for each request
            self.request, self.kwargs = request, kwargs
            return self.dispatch(request, **kwargs)
        return view
    def dispatch(self, request, **kwargs):
        handler = getattr(self, request["method"].lower(), None)
        return handler(request, **kwargs) if handler else (405, "method not allowed")

class LoginRequired:
    def dispatch(self, request, **kwargs):
        if not request.get("user"): return 302, "/login/?next=" + request["path"]
        return super().dispatch(request, **kwargs)

class Detail(View):
    greeting = "Welcome"
    def get(self, request, pk): return 200, f"{self.greeting} to show {pk!r}"
class Mine(LoginRequired, View):
    def get(self, request): return 200, f"bookings of {request['user']}"

urls = [path("shows/new/", lambda request: (200, "a form"), "new"), path("shows/<int:pk>/", Detail.as_view(greeting="Good evening"), "detail"),
        path("shows/<slug:name>/", lambda request, name: (200, f"search {name}"), "search"), path("mine/", Mine.as_view(), "mine")]

def handle(method, url, user=None):
    for p in urls:                                                       # the first that fits wins
        if m := p["regex"].match(url.lstrip("/")):
            return p["view"]({"method": method, "path": url, "user": user}, **{k: p["convert"][k](v) for k, v in m.groupdict().items()})
    return 404, "no pattern fits"
def reverse(name, **kwargs):
    route = next(p["route"] for p in urls if p["name"] == name)
    return "/" + re.sub(r"<(?:\\w+:)?(\\w+)>", lambda m: str(kwargs[m[1]]), route)

for call in (("GET", "/shows/new/"), ("GET", "/shows/7/"), ("GET", "/shows/hamlet/"), ("POST", "/shows/7/"), ("GET", "/mine/"), ("GET", "/mine/", "Ada"), ("GET", "/plays/")):
    print(*call[:2], call[2:] or "", "→", *handle(*call))
print(reverse("detail", pk=7))
try: Detail.as_view(greting="Hi")
except TypeError as e: print("TypeError:", e)`, out: `GET /shows/new/  → 200 a form
GET /shows/7/  → 200 Good evening to show 7
GET /shows/hamlet/  → 200 search hamlet
POST /shows/7/  → 405 method not allowed
GET /mine/  → 302 /login/?next=/mine/
GET /mine/ ('Ada',) → 200 bookings of Ada
GET /plays/  → 404 no pattern fits
/shows/7/
TypeError: Detail() received an invalid keyword 'greting'
` }, { title: 'PYTHON', name: "views.py", norun: true, src: `# box_office/urls.py
app_name = "box_office"
urlpatterns = [
    path("shows/", views.programme, name="programme"),
    path("shows/<int:pk>/", views.ShowDetail.as_view(), name="show-detail"),
    path("shows/<int:pk>/book/", views.book_show, name="book"),
    path("bookings/", views.MyBookings.as_view(), name="my-bookings"),
    path("bookings/<int:pk>/", views.BookingDetail.as_view(), name="booking-detail"),
]

# box_office/views.py
@login_required
@require_POST
def book_show(request, pk):
    show = get_object_or_404(Show.objects.upcoming(), pk=pk)
    try:
        booking = services.book(show.pk, customer=request.user)
    except SoldOut:
        messages.error(request, "This evening is sold out.")
        return redirect("box_office:show-detail", pk=pk)
    messages.success(request, f"Your ticket: {booking.code}")
    return redirect(booking)                                              # get_absolute_url()

class OwnBookings(LoginRequiredMixin):
    """In one place: each visitor sees only what is theirs."""
    def get_queryset(self):
        return Booking.objects.filter(customer=self.request.user).select_related("show__play").order_by("-pk")

class MyBookings(OwnBookings, ListView): paginate_by = 20
class BookingDetail(OwnBookings, DetailView): pass

async def overview(request):                                              # waits for others: async is worth it
    async with httpx.AsyncClient(timeout=3) as http:
        weather, trains = await asyncio.gather(http.get(WEATHER_URL), http.get(TRAINS_URL))
    shows = [s async for s in Show.objects.upcoming().select_related("play")[:5]]
    return render(request, "box_office/overview.html", {"shows": shows, "weather": weather.json(), "trains": trains.json()})

# box_office/tests.py
class BookingDetailTest(TestCase):
    def test_only_the_owner_sees_it(self):
        url = self.booking.get_absolute_url()
        self.assertRedirects(self.client.get(url), f"/login/?next={url}", fetch_redirect_response=False)
        self.client.force_login(self.ben); self.assertEqual(self.client.get(url).status_code, 404)
        self.client.force_login(self.ada); self.assertContains(self.client.get(url), "Hamlet")` }],
  quiz: [["class MyBookings(ListView, LoginRequiredMixin). What happens without a login?",["A redirect to the login","The page is shown to everybody","An error at the start"],1,"The dispatch of the view runs first and never asks the mixin. Mixins belong on the left."],["Ada opens /bookings/18/, which belongs to Ben. What is the best protection?",["The link is not shown to Ada","get_queryset returns only the rows of request.user","A long random number"],1,"Then the foreign booking does not exist for her: 404."],["What must an async view not contain?",["await asyncio.gather(…)","time.sleep(1)","await Show.objects.aget(pk=1)"],1,"It blocks the loop and with it all the other visitors."]],
  cheat: ["`path(\"shows/<int:pk>/\", view, name=\"show-detail\")`: first match wins, special patterns before general ones.","`reverse(\"app:name\", args=[…], query={…})`, `redirect(\"app:name\", pk=…)`, `{% url %}`; class attributes `reverse_lazy`.","View: `@require_POST`, `get_object_or_404`, service, `redirect`. After a POST always a redirect.","`raise Http404`, `raise PermissionDenied` work from anywhere. Input is text: check it.","`as_view()` = function; one object per request; `dispatch` → `get` / `post`; otherwise 405.","Generic: `get_queryset` (own rows only!), `get_context_data`, `form_valid`, `get_success_url`.","`class X(LoginRequiredMixin, ListView)`: mixins on the left. For everything: `LoginRequiredMiddleware`.","`async def` for waiting on others, with ASGI; `aget`, `async for`, `sync_to_async`; never `time.sleep` or `requests`."],
}),
/* == end django-views-urls == */
/* == django-orm-performance == */
'django-orm-performance': lesson({
  min: 36,
  learn: ["Find the N+1 problem by counting queries, not by guessing","Choose between select_related and prefetch_related","Use the fetch modes of Django 6.1 and know what they do not cover","Shape prefetched rows with Prefetch, and avoid the filter that asks again","Load fewer columns, and millions of rows in packages","Pin the number of queries in a test, and read a query plan"],
  met: ["Input", "Operation", "Result"],
  boxes: [["page","The page","doc","a loop over 20 shows"],["load","The loading","layers","JOIN or second query"],["mode","The fetch mode","gear","one, peers, raise"],["db","The database","db","1 query or 21"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A slow list", h: "Why does a page with 20 lines need so long?", 
      p: ["The programme page of the Lantern Theatre shows 20 evenings, each with the title of the play, the room and the number of bookings. On the laptop it appears at once. On the server, where the database stands on another machine, it takes most of a second. Nobody sees a slow query in the log of the database: the longest one takes one millisecond. The problem is not a slow query. There are 61 of them, one after the other, and each one travels through the network and back.",
          "The view is one line, `shows = Show.objects.order_by(\"starts\")[:20]`, one query. The other 60 are sent by the template: `{{ show.play.title }}` fetches a play, `{{ show.room.name }}` a room, `{{ show.bookings.count }}` counts, and all that 20 times. This is called **N+1**: one query for the list and N for its rows. It is the most frequent reason for slow Django pages, it grows with the data, and no test finds it, because the result is right."],
      c: ["key","Many tiny queries are slower than one large one. Count them before you optimise anything."], on: ["page"], o: {"mem":{"l":"A slow list","c":["20 rows, 3 relations in the template","1 + 20 × 3 queries","61 journeys to the database"],"hl":[2]}},
      f: [["page","mem","good","1 + 20 × 3 queries"]], note: "{{ show.play.title }}   ← a query in the template", m: ["20 rows, 3 relations in the template","1 + 20 × 3 queries","61 journeys to the database"] },
    { tag: "CONCEPT", n: "Counting", h: "How do you see the queries?", 
      p: ["You cannot see N+1 in the code, for `show.play` looks like an attribute. So measure. While developing, the **Django Debug Toolbar** shows the number and the text of all queries beside the page, and marks similar ones. In the shell, and in any program, `with CaptureQueriesContext(connection) as sent:` collects them; `len(sent)` is the number. `connection.queries` contains them too, but only if `DEBUG` is on. Pay attention to the *number* first, and to the time of a single one only afterwards.",
          "Then hold on to the number. `with self.assertNumQueries(3):` in a test fails as soon as somebody adds a field to the template that brings a query with it, and it lists all the queries that were sent. Test with several rows, at least two or three: with one row a page with N+1 needs the same number as a good one. In production tracing helps, for example with OpenTelemetry or Sentry: there a request with 61 short bars one behind the other is easy to recognise."],
      c: ["key","Debug Toolbar while developing, `assertNumQueries` in the tests, always with several rows."], on: ["db"], o: {"mem":{"l":"Counting","c":["the test has one show only","N+1 needs 2 queries, the good way 1 or 2","nobody notices anything"],"hl":[2]}},
      f: [["db","mem","good","N+1 needs 2 queries, the good way 1 or 2"]], note: "with self.assertNumQueries(3): self.client.get(\"/programme/\")", m: ["the test has one show only","N+1 needs 2 queries, the good way 1 or 2","nobody notices anything"] },
    { tag: "THEORY", n: "select_related", h: "How do you fetch the play along with the show?", 
      p: ["`Show.objects.select_related(\"play\", \"room\")` writes a JOIN into the same query. Each row then brings the columns of the play and the room with it, and Django builds all three objects from it. `show.play` is already there and asks nothing. This works for relations with **one** row at the other end: `ForeignKey` and `OneToOneField`, also in the backward direction. With underscores it goes further: `select_related(\"show__play\")`. From 41 queries one is left.",
          "Always name the relations. `select_related()` without arguments followed all foreign keys that may not be NULL; since Django 6.1 this is deprecated, for nobody knows what will be added next year. And a JOIN costs something too: if 20 shows belong to the same play with a text of 5,000 characters, this text is sent 20 times. As long as the rows are small, that is no problem. If they are wide, or if the same few objects come again and again, the other way may be cheaper, a second query."],
      c: ["key","`select_related` = JOIN, for “one” at the other end: ForeignKey and OneToOne. Name the relations."], on: ["load"], o: {"mem":{"l":"select_related","c":["20 shows with play and room","one SELECT with two JOINs","1 query instead of 41"],"hl":[2]}},
      f: [["load","mem","good","one SELECT with two JOINs"]], note: "Show.objects.select_related(\"play\", \"room\")", m: ["20 shows with play and room","one SELECT with two JOINs","1 query instead of 41"] },
    { tag: "THEORY", n: "prefetch_related", h: "And the bookings of each show?", 
      p: ["For “many” at the other end a JOIN would double the shows, as in the last lesson. `prefetch_related(\"bookings\")` therefore sends a **second** query: first the 20 shows, then `SELECT … FROM booking WHERE show_id IN (1, 2, …, 20)`. Django sorts the bookings to their shows in Python, and `show.bookings.all()` answers from memory. It is two queries, whether there are 20 shows or 200. It works for every kind of relation: many-to-many, backwards, and foreign keys too.",
          "Both can be combined and chained: `Play.objects.prefetch_related(\"shows__bookings\")` is three queries, one per level. Every level loads **all** its rows into memory, however. If a show has 5,000 bookings and you only want to know the number, a prefetch is the wrong tool: 100,000 objects for 20 numbers. Then let the database count, with `annotate(n=Count(\"bookings\"))` or a subquery. Prefetch is for rows that you really show."],
      c: ["key","`prefetch_related` = one more query with IN per level, sorted together in Python. For numbers use annotate."], on: ["load"], o: {"mem":{"l":"prefetch_related","c":["20 shows, 60 bookings","SELECT shows, then SELECT bookings WHERE show_id IN (…)","2 queries instead of 21"],"hl":[2]}},
      f: [["load","mem","good","SELECT shows, then SELECT bookings WHERE show_id IN (…)"]], note: "Show.objects.select_related(\"play\").prefetch_related(\"bookings\")", m: ["20 shows, 60 bookings","SELECT shows, then SELECT bookings WHERE show_id IN (…)","2 queries instead of 21"] },
    { tag: "PROBLEM", n: "It asks again", h: "Why does the prefetch not help?", 
      p: ["You have written `prefetch_related(\"bookings\")` and the page still sends 22 queries: two for the prefetch and 20 more. In the loop stands `show.bookings.filter(paid=True)`. The prefetched rows are the answer to exactly one question, `show.bookings.all()`. Every other question, `.filter()`, `.order_by()`, `.first()`, is a new queryset and goes to the database. The prefetch was then not only useless, it made things worse. Allowed are `.all()`, and on it `len`, a loop and `.count()`.",
          "Two remedies. Either filter in Python: `[b for b in show.bookings.all() if b.paid]`, good for few rows. Or say beforehand which rows you want, with a **Prefetch** object: `Prefetch(\"bookings\", queryset=Booking.objects.filter(paid=True), to_attr=\"paid_bookings\")`. Then `show.paid_bookings` is an ordinary list. Always use `to_attr` if you filter, otherwise `show.bookings.all()` suddenly gives only the paid ones, and the next reader falls for it. Since Django 4.2 the queryset may also be a slice: the last three bookings per show."],
      c: ["warn","Only `.all()` uses the prefetched rows. A `.filter()` behind it asks once more per row."], bad: ["load"], o: {"mem":{"l":"It asks again","c":["prefetch_related, then show.bookings.filter(paid=True)","2 + 20","22 queries, more than without the prefetch"],"hl":[2]}},
      f: [["load","mem","bad","2 + 20"]], note: "Prefetch(\"bookings\", queryset=Booking.objects.filter(paid=True), to_attr=\"paid_bookings\")", m: ["prefetch_related, then show.bookings.filter(paid=True)","2 + 20","22 queries, more than without the prefetch"] },
    { tag: "VERSION", n: "Fetch modes", h: "What does Django 6.1 do by itself?", v: "Django 6.1", 
      p: ["Until now Django fetched a missing play for exactly the one show that asked. Django 6.1 lets you choose what happens in that moment. `Show.objects.fetch_mode(FETCH_PEERS)` remembers which objects came **together** from one queryset. If the first show asks for its play, Django fetches the plays of all 20 at once. From 21 queries two are left, and nobody had to foresee which relation the template would use. The mode is handed on: `booking.show.play` is three queries for the whole list.",
          "It also works for columns that were left out with `defer` or `only`. What it does **not** cover are the managers of the other direction: `show.bookings.all()` still sends one query per show, in all modes. There you still need `prefetch_related`. Nor does it replace `select_related`, which needs only one query, where you know what you want. `FETCH_ONE` remains the default. For a whole model you set the mode in the manager, in `get_queryset()`. Take at least 6.1.2, for before that objects from `select_related` were not collected."],
      c: ["key","`FETCH_PEERS`: the first access fetches for all. For foreign keys and deferred columns, not for `show.bookings.all()`."], on: ["mode"], o: {"mem":{"l":"Fetch modes","c":["20 shows, the template asks for show.play","the first access fetches all plays","2 queries instead of 21"],"hl":[2]}},
      f: [["mode","mem","good","the first access fetches all plays"]], note: "from django.db.models import FETCH_PEERS; Show.objects.fetch_mode(FETCH_PEERS)", m: ["20 shows, the template asks for show.play","the first access fetches all plays","2 queries instead of 21"] },
    { tag: "VERSION", n: "Forbidden", h: "How do you make N+1 impossible?", v: "Django 6.1", 
      p: ["`fetch_mode(FETCH_RAISE)` turns the convenience off. If somebody accesses a relation that was not loaded, there is no query but an exception: `FieldFetchBlocked: Fetching of Show.play blocked.` That sounds hard, and in the places where it counts it is just right: the list with 5,000 rows, the export at night, the endpoint of the API that is called a thousand times a minute. Whoever adds a field to the template there learns it at once in the first test, and not in three months from the graph of the response times.",
          "It is best to put it into the queryset itself, right beside the loading: `Show.objects.select_related(\"play\").fetch_mode(FETCH_RAISE)`. Then the line says: this is everything, more is not needed. Before 6.1 packages such as `django-zeal` or `nplusone` did something similar in development. And here too: `show.bookings.all()` is not stopped, since it is an ordinary queryset. So the count in the test stays necessary. Harmless is `show.play_id`: the number stands in the own row."],
      c: ["key","`FETCH_RAISE`: an exception instead of a hidden query. Ideal for lists and exports."], on: ["mode"], o: {"mem":{"l":"Forbidden","c":["a new field {{ show.room.name }} in the template","FieldFetchBlocked in the first test","no N+1 gets into production"],"hl":[2]}},
      f: [["mode","mem","good","FieldFetchBlocked in the first test"]], note: "Show.objects.select_related(\"play\").fetch_mode(FETCH_RAISE)", m: ["a new field {{ show.room.name }} in the template","FieldFetchBlocked in the first test","no N+1 gets into production"] },
    { tag: "CONCEPT", n: "Fewer columns", h: "When are only() and defer() worth it?", 
      p: ["`Play` has a column with the full text of the piece. The list shows only titles, but each query brings all the texts. `Play.objects.defer(\"text\")` leaves it out, `only(\"title\")` loads nothing but the title and the key. You still get model objects. If somebody then touches `play.text`, it is fetched later, by a query of its own for each object, and so out of a saving you get a new N+1. Combine it with a fetch mode, or do not use it at all.",
          "It pays for really wide columns: long texts, JSON, binary data. With ten small columns you will not measure any difference. If you do not need objects at all, `values_list(\"pk\", \"title\")` is cheaper, since no instances are built; for an export with 100,000 rows that is often the larger saving. And be careful with `save()` on such an object: Django then writes only the loaded columns, which is mostly right, but surprising if one of your methods touches the others."],
      c: ["key","Only for wide columns. Whoever touches a deferred column pays a query per object. `values_list` saves the objects too."], on: ["load"], o: {"mem":{"l":"Fewer columns","c":["5 plays with defer(\"text\"), then play.text","one query each","6 queries; with FETCH_PEERS 2"],"hl":[2]}},
      f: [["load","mem","good","one query each"]], note: "Play.objects.defer(\"text\")", m: ["5 plays with defer(\"text\"), then play.text","one query each","6 queries; with FETCH_PEERS 2"] },
    { tag: "CONCEPT", n: "Many rows", h: "How do you read a million bookings?", 
      p: ["A `for` loop over `Booking.objects.all()` keeps every object in its cache until the end. With a million rows the memory fills up. `iterator(chunk_size=2000)` reads from the database in packages and keeps nothing: each object is free as soon as you go on. On PostgreSQL Django uses a cursor on the server for this; behind PgBouncer in transaction mode that does not work, and you switch it off by `DISABLE_SERVER_SIDE_CURSORS`. Together with a prefetch `chunk_size` is compulsory, and each package gets its own second query.",
          "An open cursor for an hour is not good either. For long jobs go along the key: `filter(pk__gt=last).order_by(\"pk\")[:1000]`, again and again. Each package is a short query, can be repeated, and after an interruption you continue at `last`. The same trick is good for pages: `OFFSET 100000` makes the database read 100,000 rows and throw them away, while `pk > last` starts straight in the index. And writing: `bulk_create` and `bulk_update` with `batch_size`, not `save()` in the loop."],
      c: ["key","`iterator()` keeps nothing, packages along the key can be interrupted. No large OFFSET."], on: ["db"], o: {"mem":{"l":"Many rows","c":["1,000,000 rows in a for loop","all in the cache","with iterator(chunk_size=2000) at most 2,000 at a time"],"hl":[2]}},
      f: [["db","mem","good","all in the cache"]], note: "for b in Booking.objects.order_by(\"pk\").iterator(chunk_size=2000): …", m: ["1,000,000 rows in a for loop","all in the cache","with iterator(chunk_size=2000) at most 2,000 at a time"] },
    { tag: "CONCEPT", n: "One slow query", h: "And if it is not the number?", 
      p: ["Then ask the database how it proceeds: `print(qs.explain())`, on PostgreSQL with `explain(analyze=True)`, which really runs the query. Look for a full scan over a large table for few results: “Seq Scan” there, “SCAN” in SQLite. The usual remedy is an index in `Meta.indexes`: `Index(fields=[\"starts\", \"room\"])`. Its first column should be the one you filter by. Foreign keys already have one. A partial index, `condition=Q(state=\"open\")`, stays small if you only ever look for the few open ones.",
          "Every index makes writing slower, so do not create them on suspicion. Some things use none: `icontains` begins with a wildcard and reads everything, unless there is a trigram index; and `starts__date=…` calculates a function for each row, so a range is better, `starts__gte=…, starts__lt=…`. Test with as many rows as in production. With 50 rows a database rightly reads the whole table, and the plan on your laptop tells you nothing about the plan on the server."],
      c: ["key","`explain()` before each index. Index the columns you filter by, and measure with real amounts of data."], on: ["db"], o: {"mem":{"l":"One slow query","c":["filter(evening=3) without an index","SCAN box_show","with an index: SEARCH … USING INDEX"],"hl":[2]}},
      f: [["db","mem","good","SCAN box_show"]], note: "print(Show.objects.filter(evening=3).explain())", m: ["filter(evening=3) without an index","SCAN box_show","with an index: SEARCH … USING INDEX"], hub: [["sql","explain-plans"]] },
    { tag: "TRADE-OFF", n: "In which order?", h: "What do you do first?", 
      p: ["First count the queries. If there are many of the same kind, it is N+1: `select_related` for one, `prefetch_related` for many, `annotate` for numbers. If there are few but one is slow, look at its plan and at the indexes. If both are fine and the page is still slow, it is Python: too many objects, a serializer, a template with 10,000 cells. Only then think about a cache. A cache in front of an N+1 hides it until the hour in which the cache is empty.",
          "Do not load on suspicion either. A `select_related` with six relations in the default manager makes every query of the project wider, also those that need only the title. Load where you know what is shown: in the view, or in a named method, `Show.objects.for_programme()`. There loading, order and fetch mode stand in one place, and the test with `assertNumQueries` beside it. If the template needs more some day, there is one line to change."],
      c: ["key","Count, then the plan, then Python, and a cache last. Loading belongs into one named place."], on: ["page"], o: {"mem":{"l":"In which order?","c":["61 queries behind a cache of 5 minutes","the cache is empty after a deployment","all visitors wait at once"],"hl":[2]}},
      f: [["page","mem","good","the cache is empty after a deployment"]], note: "Show.objects.for_programme()", m: ["61 queries behind a cache of 5 minutes","the cache is empty after a deployment","all visitors wait at once"] },
    { tag: "PROBLEM", n: "Traps in the template", h: "Where do queries hide?", 
      p: ["Some places are easily overlooked. `{{ show }}` calls `__str__`, and if that contains `self.play.title`, each line of a list costs a query, also in the admin and in every dropdown of a form. `{% if show.bookings.all %}` followed by `{% for b in show.bookings.all %}` is two queries, since each `.all` is a new object; `{% with bookings=show.bookings.all %}` helps, or a prefetch. A property such as `show.income` that calculates over its bookings looks like a number and is a query.",
          "In code it is the same: a loop that calls `book.save()`, a signal that fetches the parent, a permission check per object, a serializer with a nested field. The common sign is always a **query within a loop**, however deep it is hidden. A helpful habit: whoever writes a property that asks the database gives it a verb and brackets, `show.calculate_income()`. Then the reader sees that something happens here, and in templates it is noticed too."],
      c: ["warn","`__str__`, properties and `.all` twice: queries that look like attributes. The sign is a query inside a loop."], bad: ["page"], o: {"mem":{"l":"Traps in the template","c":["__str__ uses self.play.title, dropdown with 300 shows","300 additional queries","select_related in the queryset of the form"],"hl":[2]}},
      f: [["page","mem","bad","300 additional queries"]], note: "def __str__(self): return f\"{self.play.title} …\"   # a query per line", m: ["__str__ uses self.play.title, dropdown with 300 shows","300 additional queries","select_related in the queryset of the form"] },
    { tag: "RECAP", n: "From 61 to 3", h: "What do you take along?", 
      p: ["N+1 is a query in a loop that looks like an attribute. Count, with the toolbar and in the test. One at the other end: `select_related`, a JOIN. Many: `prefetch_related`, a second query, and then only `.all()`. Filtered: `Prefetch` with `to_attr`. Only a number: `annotate`. Since 6.1 `FETCH_PEERS` fetches for the whole list at the first access, and `FETCH_RAISE` forbids it; both concern foreign keys and deferred columns, not the managers. Large amounts go through `iterator()` or along the key.",
          "The programme page now needs one query for 20 evenings with play, room and number of bookings: two JOINs and a subquery that counts. The page with the names has two. A test pins both numbers, and the queryset stands under the name `for_programme` in the model. Reading is quick now. At the counter there is another problem: two people press “book” at the same second, and there is one seat left. The next lesson deals with transactions."],
      c: ["key","Count → select_related, prefetch_related or annotate → pin the number in a test."], on: ["db"], o: {"mem":{"l":"From 61 to 3","c":["61 queries","select_related(\"play\", \"room\") + annotate","1 query"],"hl":[2]}},
      f: [["db","mem","good","select_related(\"play\", \"room\") + annotate"]], note: "assertNumQueries(1)", m: ["61 queries","select_related(\"play\", \"room\") + annotate","1 query"],
      table: [["You need per row","Take","Queries"],["the play (one)","select_related(\"play\")","1"],["the bookings (many)","prefetch_related(\"bookings\")","2"],["only the paid ones","Prefetch(…, to_attr=\"paid\")","2"],["only their number","annotate(n=Count(\"bookings\"))","1"],["you do not know yet","fetch_mode(FETCH_PEERS)","1 per relation used"],["nothing more, for certain","fetch_mode(FETCH_RAISE)","an exception"]] },
  ],
  code: { title: 'PYTHON', name: "count_queries.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.core.exceptions import FieldFetchBlocked
from django.db.models import FETCH_PEERS, FETCH_RAISE, Count, Prefetch
from django.test.utils import CaptureQueriesContext

class Room(models.Model): name = models.CharField(max_length=20)
class Play(models.Model):
    title = models.CharField(max_length=80)
    text = models.TextField(default="To be, or not to be …")
class Show(models.Model):
    play = models.ForeignKey(Play, on_delete=models.CASCADE, related_name="shows")
    room = models.ForeignKey(Room, on_delete=models.CASCADE)
    evening = models.IntegerField()
class Booking(models.Model):
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name="bookings")
    name = models.CharField(max_length=20)
    paid = models.BooleanField(default=False)

with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
room = Room.objects.create(name="Great Hall")
plays = Play.objects.bulk_create([Play(title=f"Play {i}") for i in range(5)])
shows = Show.objects.bulk_create([Show(play=plays[i % 5], room=room, evening=i) for i in range(20)])
Booking.objects.bulk_create([Booking(show=s, name=n, paid=n == "Ada") for s in shows for n in ("Ada", "Ben", "Cem")])

def measure(what, action):
    with CaptureQueriesContext(connection) as sent:
        try: result = action()
        except FieldFetchBlocked as e: result = e
    print(f"{len(sent):3} queries  {what:38} {result}")

def S(): return Show.objects.order_by("pk")
def page(qs): return [f"{s.play.title}, {s.room.name}, {s.bookings.count()}" for s in qs][-1]
def titles(qs): return len([s.play.title for s in qs])
def seats(qs): return sum(len(s.bookings.all()) for s in qs)

measure("the page, as written", lambda: page(S()))
good = lambda: [f"{s.play.title}, {s.room.name}, {s.n}" for s in S().select_related("play", "room").annotate(n=Count("bookings"))][-1]
measure("the page, repaired", good)
print("one at the other end")
measure("  show.play", lambda: titles(S()))
measure("  select_related", lambda: titles(S().select_related("play")))
measure("  FETCH_PEERS", lambda: titles(S().fetch_mode(FETCH_PEERS)))
measure("  FETCH_RAISE", lambda: titles(S().fetch_mode(FETCH_RAISE)))
print("many at the other end")
measure("  show.bookings.all()", lambda: seats(S()))
measure("  FETCH_PEERS does not help", lambda: seats(S().fetch_mode(FETCH_PEERS)))
measure("  prefetch_related", lambda: seats(S().prefetch_related("bookings")))
measure("  prefetch, then .filter()", lambda: sum(len(s.bookings.filter(paid=True)) for s in S().prefetch_related("bookings")))
paid = Prefetch("bookings", Booking.objects.filter(paid=True), to_attr="paid_bookings")
measure("  Prefetch(…, to_attr=…)", lambda: sum(len(s.paid_bookings) for s in S().prefetch_related(paid)))
print("columns and levels")
measure("  defer('text'), then play.text", lambda: len([p.text for p in Play.objects.defer("text")]))
measure("  the same with FETCH_PEERS", lambda: len([p.text for p in Play.objects.defer("text").fetch_mode(FETCH_PEERS)]))
measure("  booking.show.play with FETCH_PEERS", lambda: [b.show.play.title for b in Booking.objects.order_by("pk").fetch_mode(FETCH_PEERS)][-1])`, out: ` 61 queries  the page, as written                   Play 4, Great Hall, 3
  1 queries  the page, repaired                     Play 4, Great Hall, 3
one at the other end
 21 queries    show.play                            20
  1 queries    select_related                       20
  2 queries    FETCH_PEERS                          20
  1 queries    FETCH_RAISE                          Fetching of Show.play blocked.
many at the other end
 21 queries    show.bookings.all()                  60
 21 queries    FETCH_PEERS does not help            60
  2 queries    prefetch_related                     60
 22 queries    prefetch, then .filter()             20
  2 queries    Prefetch(…, to_attr=…)               20
columns and levels
  6 queries    defer('text'), then play.text        5
  2 queries    the same with FETCH_PEERS            5
  3 queries    booking.show.play with FETCH_PEERS   Play 4
` },
  codes: [{ title: 'PYTHON', name: "large_amounts.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.test.utils import CaptureQueriesContext

class Booking(models.Model):
    name = models.CharField(max_length=20)
    evening = models.IntegerField()

with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
with CaptureQueriesContext(connection) as sent:
    Booking.objects.bulk_create([Booking(name=f"n{i}", evening=i % 50) for i in range(5000)], batch_size=1000)
print("5,000 rows written with", sum(q["sql"].startswith("INSERT") for q in sent), "INSERT statements")

def packages(size, last=0):
    """Along the key: short queries, and it can go on after an interruption."""
    while rows := list(Booking.objects.filter(pk__gt=last).order_by("pk")[:size]):
        yield rows
        last = rows[-1].pk

seen = 0
for rows in packages(1000):
    seen += len(rows)
    if seen == 2000: break
print("interrupted after", seen, "| last key", rows[-1].pk, "| the rest:", sum(map(len, packages(1000, last=rows[-1].pk))))

qs = Booking.objects.order_by("pk")
print("iterator:", sum(1 for _ in qs.iterator(chunk_size=500)), "rows, kept in the cache:", qs._result_cache)

late = Booking.objects.filter(evening=3)
print("before:", late.explain().split(maxsplit=3)[-1])
with connection.schema_editor() as editor:
    editor.add_index(Booking, models.Index(fields=["evening"], name="booking_evening"))
print("after: ", late.explain().split(maxsplit=3)[-1])`, out: `5,000 rows written with 5 INSERT statements
interrupted after 2000 | last key 2000 | the rest: 3000
iterator: 5000 rows, kept in the cache: None
before: SCAN box_booking
after:  SEARCH box_booking USING INDEX booking_evening (evening=?)
` }, { title: 'PYTHON', name: "mini_prefetch.py", src: `# The three ways to load, by hand (standard library, runs in the browser)
import sqlite3
from collections import defaultdict

db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE play (id INTEGER PRIMARY KEY, title TEXT); CREATE TABLE show (id INTEGER PRIMARY KEY, play_id INTEGER); CREATE TABLE booking (show_id INTEGER, name TEXT);")
db.executemany("INSERT INTO play VALUES (?, ?)", [(i, f"Play {i}") for i in range(1, 4)])
db.executemany("INSERT INTO show VALUES (?, ?)", [(i, i % 3 + 1) for i in range(1, 11)])
db.executemany("INSERT INTO booking VALUES (?, ?)", [(i % 10 + 1, name) for i, name in enumerate(["Ada", "Ben", "Cem"] * 7)])
count = 0
def ask(sql, args=()):
    global count; count += 1
    return db.execute(sql, args).fetchall()
def marks(values): return ", ".join("?" * len(values))

class Show:
    """mode 'one' or 'peers': what happens at the first access to .play"""
    def __init__(self, id, play_id, mode, peers): self.id, self.play_id, self.mode, self.peers, self._play = id, play_id, mode, peers, None
    @property
    def play(self):
        if self._play is None:
            if self.mode == "raise": raise LookupError(f"fetching of show {self.id}.play blocked")
            group = self.peers if self.mode == "peers" else [self]
            ids = sorted({s.play_id for s in group})
            found = dict(ask(f"SELECT id, title FROM play WHERE id IN ({marks(ids)})", ids))
            for s in group: s._play = found[s.play_id]
        return self._play

def shows(mode="one"):
    result = []
    for id, play_id in ask("SELECT id, play_id FROM show ORDER BY id"): result.append(Show(id, play_id, mode, result))
    return result

def report(what, action):
    global count; count = 0
    try: result = action()
    except LookupError as e: result = e
    print(f"{count:2} queries  {what:15} {result}")

def joined():
    return len(ask("SELECT s.id, p.title FROM show s JOIN play p ON p.id = s.play_id"))
def prefetched():
    all_shows, by_show = shows(), defaultdict(list)
    ids = [s.id for s in all_shows]
    for show_id, name in ask(f"SELECT show_id, name FROM booking WHERE show_id IN ({marks(ids)})", ids): by_show[show_id].append(name)
    return [len(by_show[s.id]) for s in all_shows]

report("one by one", lambda: len([s.play for s in shows("one")]))
report("JOIN", joined)
report("peers", lambda: len([s.play for s in shows("peers")]))
report("raise", lambda: len([s.play for s in shows("raise")]))
report("prefetch", prefetched)`, out: `11 queries  one by one      10
 1 queries  JOIN            10
 2 queries  peers           10
 1 queries  raise           fetching of show 1.play blocked
 2 queries  prefetch        [3, 2, 2, 2, 2, 2, 2, 2, 2, 2]
` }, { title: 'PYTHON', name: "programme.py", norun: true, src: `# box_office/models.py: loading has a name
class ShowQuerySet(models.QuerySet):
    def for_programme(self):
        bookings = (Booking.objects.filter(show=OuterRef("pk")).order_by()
                    .values("show").annotate(n=Count("pk")).values("n"))
        return (self.select_related("play", "room")
                    .annotate(booking_count=Coalesce(Subquery(bookings), 0))
                    .order_by("starts", "pk")
                    .fetch_mode(models.FETCH_RAISE))                   # more is not needed, and more is not allowed

# box_office/views.py
def programme(request):
    shows = Show.objects.upcoming().for_programme()[:20]
    return render(request, "box_office/programme.html", {"shows": shows})

# box_office/tests.py: several rows, otherwise N+1 is invisible
class ProgrammeTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        room = Room.objects.create(name="Great Hall", seats=100)
        for i in range(3):
            play = Play.objects.create(title=f"Play {i}", minutes=90)
            Show.objects.create(play=play, room=room, seats=100, price=20, starts=timezone.now() + timedelta(days=i + 1))
    def test_number_of_queries(self):
        with self.assertNumQueries(1):
            self.client.get("/programme/")

# The mode for a whole model (Django 6.1)
class PeersManager(models.Manager):
    def get_queryset(self): return super().get_queryset().fetch_mode(models.FETCH_PEERS)` }],
  quiz: [["20 shows, the loop reads show.bookings.all(). What helps?",["select_related('bookings')","prefetch_related('bookings')","fetch_mode(FETCH_PEERS)"],1,"Many at the other end: a second query with IN. Fetch modes do not cover the managers."],["After a prefetch the loop calls show.bookings.filter(paid=True). What happens?",["It filters the prefetched rows","One more query per show","An exception"],1,"Only .all() uses the prefetched rows. Use Prefetch with to_attr."],["What does FETCH_RAISE do?",["It raises an exception instead of sending a hidden query","It loads everything at once","It raises the speed"],0,"FieldFetchBlocked: so N+1 is noticed in the first test."]],
  cheat: ["N+1 = a query inside a loop that looks like an attribute. Count: Debug Toolbar, `CaptureQueriesContext`, `assertNumQueries`.","`select_related(\"play\")`: JOIN, for ForeignKey and OneToOne. `prefetch_related(\"bookings\")`: second query with IN.","After a prefetch only `.all()`; filtered: `Prefetch(\"bookings\", queryset=…, to_attr=\"paid\")`.","Only a number: `annotate(n=Count(…))`, not a prefetch.","Django 6.1: `fetch_mode(FETCH_PEERS)` fetches for all at the first access, `FETCH_RAISE` forbids; not for `show.bookings.all()`.","`defer`/`only` for wide columns; `values_list` without objects.","Millions: `iterator(chunk_size=…)`, or packages with `pk__gt=last`. No large OFFSET.","`qs.explain()` before each index; test with real amounts and several rows."],
}),
/* == end django-orm-performance == */
/* == django-admin == */
'django-admin': lesson({
  min: 34,
  learn: ["Register models and get lists, forms and a history without your own pages","Shape the list: columns, filters, search, and few queries","Arrange the form with fieldsets, read-only fields and inlines","Write actions that call your services, for many rows or for one","Limit what each member of staff sees and may do","Recognise where the admin ends and a page of your own begins"],
  met: ["Input", "Operation", "Result"],
  boxes: [["office","The office","doc","people who maintain data"],["admin","ModelAdmin","gear","list, form, actions"],["perm","The rights","lock","view, add, change, delete"],["db","The models","db","rows and constraints"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The office wants in", h: "Who enters the new season?", 
      p: ["The Lantern Theatre starts a new season: 30 plays, 200 evenings, two people in the office who enter them, correct typing errors and look for a booking when somebody calls. For each of the four tables you would need a list with search, a form for adding, one for changing, a question before deleting. That is 16 pages, each of them boring, and nobody outside will ever see them. Django has them already.",
          "The **admin** reads your models and builds these pages from them: the fields, their types, the relations and the rules are all there. `admin.site.register(Play)` in `admin.py`, and you have a list, a form, deletion with a warning, and a history of who changed what. You then describe only what should be different. But keep in mind who it is made for: **trusted people** who maintain data. It is not the front door for your visitors, and at the end of the lesson we look at where it stops."],
      c: ["key","The admin builds list, form, deletion and history from your models. For staff, not for visitors."], on: ["office"], o: {"mem":{"l":"The office wants in","c":["4 models × list, add, change, delete","16 pages by hand","4 lines in admin.py"],"hl":[2]}},
      f: [["office","mem","good","16 pages by hand"]], note: "admin.site.register(Play)", m: ["4 models × list, add, change, delete","16 pages by hand","4 lines in admin.py"] },
    { tag: "THEORY", n: "Registering", h: "What do you get for one line?", 
      p: ["The entrance is `path(\"admin/\", admin.site.urls)` in the `urls.py` of the project, and the first account comes from `manage.py createsuperuser`. Then `@admin.register(Show)` above a class `ShowAdmin(admin.ModelAdmin)`. The class describes how the pages for this model look, through attributes: which columns, which filters, which fields. All of it is ordinary configuration, and a system check tells you at the start if a name is wrong, for instance `admin.E108` for an unknown column.",
          "Before you configure anything, give every model a good `__str__`, for this text appears in lists, in dropdowns, in the history and in each message. “Show object (17)” helps nobody. Also `verbose_name` and `ordering` from the `Meta` of the model are used. And each change in the admin goes through the ModelForm and `save()`: so validation, constraints and signals work, but **not** the rules that stand only in your service. We will come back to that."],
      c: ["key","One class per model, described by attributes. A good `__str__` is half the work."], on: ["admin"], o: {"mem":{"l":"Registering","c":["no __str__","the dropdown shows “Show object (17)”","nobody knows which evening it is"],"hl":[2]}},
      f: [["admin","mem","good","the dropdown shows “Show object (17)”"]], note: "@admin.register(Show) class ShowAdmin(admin.ModelAdmin): list_display = [\"play\", \"starts\", \"room\"]", m: ["no __str__","the dropdown shows “Show object (17)”","nobody knows which evening it is"] },
    { tag: "CONCEPT", n: "The list", h: "How does somebody find a booking on the phone?", 
      p: ["`list_display` names the columns: fields, methods of the model, or methods of the admin class. `list_filter` adds a side bar, by state, by date, by room. `search_fields = [\"name\", \"show__play__title\"]` gives the search field, and each word typed must occur in one of the fields. `date_hierarchy = \"starts\"` gives a navigation by year, month and day. `list_editable` turns columns into input fields within the list. For calculated columns you write a method with `@admin.display(description=\"free\", ordering=\"sold\")`, for without `ordering` nobody can sort by it.",
          "The search is by default `icontains`, on every field. That is a full scan, and with a million bookings each search takes seconds. The prefix makes a difference: `\"^name\"` searches at the beginning, `\"=code\"` for the exact value, which an index can use. In a very large table switch off the second count with `show_full_result_count = False`. And filters over a foreign key with 10,000 rows produce a side bar with 10,000 links; take `autocomplete_fields` in the form and no filter there."],
      c: ["key","`list_display`, `list_filter`, `search_fields`. `=code` uses an index, `icontains` reads everything."], on: ["admin"], o: {"mem":{"l":"The list","c":["search_fields = [\"name\"], 1,000,000 bookings","LIKE '%ada%' over all rows","\"=code\" goes through the index"],"hl":[2]}},
      f: [["admin","mem","good","LIKE '%ada%' over all rows"]], note: "search_fields = [\"=code\", \"^name\", \"show__play__title\"]", m: ["search_fields = [\"name\"], 1,000,000 bookings","LIKE '%ada%' over all rows","\"=code\" goes through the index"] },
    { tag: "PROBLEM", n: "N+1 in the list", h: "Why is the list of bookings so slow?", 
      p: ["The list shows `show` and `name`, 100 lines. The admin is clever enough to fetch the foreign keys named in `list_display` with a JOIN. But then it writes the text of the show, and that is its `__str__`: `f\"{self.play.title} {self.evening}\"`. The play is one relation **further**, nobody has loaded it, and so each line asks for it once. A hundred lines, a hundred queries, exactly the trap from the lesson on performance.",
          "The remedy: `list_select_related = [\"show__play\"]`. Name the relations as a list; the value `True` is deprecated since Django 6.1. If a column counts something, override `get_queryset()`, add `.annotate(n=Count(\"bookings\"))` and return `obj.n` in the method. The form has the same problem in its dropdowns: a `ForeignKey` to 5,000 shows writes 5,000 options into the page. `autocomplete_fields = [\"show\"]` replaces it by a search field that fetches as you type; for this the admin of `Show` needs `search_fields`."],
      c: ["warn","`__str__` follows a relation, and the list has 100 lines. `list_select_related` with a list, `autocomplete_fields` in the form."], bad: ["admin"], o: {"mem":{"l":"N+1 in the list","c":["6 bookings, __str__ of the show asks for the play","5 + 6 = 11 queries","with list_select_related 5"],"hl":[2]}},
      f: [["admin","mem","bad","5 + 6 = 11 queries"]], note: "list_select_related = [\"show__play\"]; autocomplete_fields = [\"show\"]", m: ["6 bookings, __str__ of the show asks for the play","5 + 6 = 11 queries","with list_select_related 5"] },
    { tag: "CONCEPT", n: "The form", h: "How do you arrange 15 fields?", 
      p: ["By default all fields stand one below the other. `fieldsets` groups them, with titles, and by `\"classes\": [\"collapse\"]` a group is folded up. `readonly_fields` shows values that nobody should change by hand: the number sold, the time of creation, or a method that calculates something. `prepopulated_fields = {\"slug\": [\"title\"]}` fills in the slug while somebody types. For many-to-many `filter_horizontal` is easier to use than a list in which you must hold down the Ctrl key.",
          "Read-only is also protection. The counter `sold` belongs to `services.book()`; if somebody changes it by hand, it no longer fits the bookings. So everything that a service manages is read-only in the admin. If a field is to be changeable only at the beginning, override `get_readonly_fields(request, obj)`: `obj` is `None` when adding. In the same way there are `get_fieldsets`, `get_list_display` and others: for every attribute there is a method that knows the request."],
      c: ["key","`fieldsets` arrange, `readonly_fields` protect. What a service manages is read-only."], on: ["admin"], o: {"mem":{"l":"The form","c":["sold can be edited, somebody types 80","the counter no longer fits the 92 bookings","readonly_fields = [\"sold\"]"],"hl":[2]}},
      f: [["admin","mem","good","the counter no longer fits the 92 bookings"]], note: "def get_readonly_fields(self, request, obj=None): return [\"play\"] if obj else []", m: ["sold can be edited, somebody types 80","the counter no longer fits the 92 bookings","readonly_fields = [\"sold\"]"] },
    { tag: "CONCEPT", n: "Inlines", h: "Where do the bookings of an evening stand?", 
      p: ["An evening has bookings, and you want to see them on the page of the evening. An **inline** does that: `class BookingInline(admin.TabularInline): model = Booking`, and in `ShowAdmin` stands `inlines = [BookingInline]`. The rows then appear as a table below the form, can be changed there and are saved together with the show, in one transaction. `StackedInline` puts the fields one below the other, which is better when there are many of them. By default three empty rows are added; `extra = 0` switches that off.",
          "Inlines are for a few rows. An evening with 800 bookings becomes a page with 800 small forms, 3,000 input fields, and the save button may fail: Django accepts at most 1,000 fields per request (`DATA_UPLOAD_MAX_NUMBER_FIELDS`) and answers with 400. Then show only a link to the filtered list, `…/booking/?show__id__exact=7`, or a read-only inline with the last ten. And each foreign key in an inline is a dropdown per row, so take `autocomplete_fields` or `raw_id_fields` there too."],
      c: ["key","Inline = the child rows on the page of the parent. `extra = 0`, and only for a few rows."], on: ["admin"], o: {"mem":{"l":"Inlines","c":["800 bookings with 4 fields as an inline","3,200 fields, more than 1,000","error 400 when saving"],"hl":[2]}},
      f: [["admin","mem","good","3,200 fields, more than 1,000"]], note: "class BookingInline(admin.TabularInline): model = Booking; extra = 0; autocomplete_fields = [\"customer\"]", m: ["800 bookings with 4 fields as an inline","3,200 fields, more than 1,000","error 400 when saving"] },
    { tag: "THEORY", n: "Actions", h: "How do you cancel 20 evenings at once?", 
      p: ["An action is a function for the ticked rows: `@admin.action(description=\"Cancel selected shows\", permissions=[\"change\"])`, then `def cancel(self, request, queryset)`. In it you call your **service** for each show, and at the end you report with `self.message_user(request, \"20 shows cancelled\")`. If the function returns a response, this one is shown, for instance a CSV file or a page that asks once more. `permissions` hides the action from everybody who does not have the right.",
          "Two traps. `queryset.update(open=False)` is quick, but goes past `save()`, signals and your service: nobody is refunded, nobody gets a mail. And the built-in action “delete selected” calls `queryset.delete()`, not the `delete()` of your model; override `delete_queryset()` if something must happen there. New in Django 6.1: with `location=[ActionLocation.CHANGE_LIST, ActionLocation.CHANGE_FORM]` an action also appears on the page of a single object. Before that you needed a template of your own for such a button."],
      c: ["key","An action calls the service for the ticked rows. `permissions` belongs to it."], on: ["admin"], o: {"mem":{"l":"Actions","c":["action with queryset.update(cancelled=True)","save() and the service are skipped","nobody gets their money back"],"hl":[2]}},
      f: [["admin","mem","good","save() and the service are skipped"]], note: "@admin.action(description=\"Cancel\", permissions=[\"change\"]) def cancel(self, request, queryset): …", m: ["action with queryset.update(cancelled=True)","save() and the service are skipped","nobody gets their money back"] },
    { tag: "THEORY", n: "Rights", h: "Who may do what?", 
      p: ["Three stages. `is_staff` lets somebody into the admin at all. For each model there are four **permissions**: view, add, change, delete. `is_superuser` skips every check. Give rights to **groups** and not to people: “Box office” may view shows and change bookings, “Direction” may do everything with plays. Whoever has only `view_show` sees the page without input fields, and the actions that need more are not offered. Somebody without any right gets 403.",
          "These permissions hold for the whole **table**. “Only the bookings of my own house” is a question of rows, and you answer it yourself, in two places: `get_queryset(request)` limits what appears in the list and can be opened, and `has_change_permission(request, obj)` decides on one object. Do not forget the dropdowns: `formfield_for_foreignkey` limits the choice, otherwise somebody assigns a booking to a foreign house. And superusers should be rare: two, not everybody who once needed a right quickly."],
      c: ["key","`is_staff` for the door, permissions through groups for the tables, `get_queryset` for the rows."], on: ["perm"], o: {"mem":{"l":"Rights","c":["helper with only view_show","the list yes, “add” 403, action “close” not visible","the right is missing"],"hl":[2]}},
      f: [["perm","mem","good","the list yes, “add” 403, action “close” not visible"]], note: "def get_queryset(self, request): return super().get_queryset(request).filter(house=request.user.house)", m: ["helper with only view_show","the list yes, “add” 403, action “close” not visible","the right is missing"] },
    { tag: "PROBLEM", n: "Past the service", h: "Who sends the ticket now?", 
      p: ["Somebody in the office creates a booking in the admin. The form is valid, `save()` runs, the row is there. But `services.book()` was never called: the counter has not gone up, no ticket was sent, and nobody checked whether a seat was free. The admin writes **straight to the models**. Every rule that stands only in the service is not there for it. This is the most frequent mistake with the admin, and it is noticed only weeks later.",
          "Three ways out. Rules that must always hold go into constraints, so the admin cannot break them either. Models that only a service may write are read-only in the admin: `has_add_permission` returns `False`, and what is needed is offered as an action that calls the service. Or you override `save_model(self, request, obj, form, change)` and call the service there; in it you also have `request.user`. Do not try to rebuild a whole business process in it, though. Then a page of your own is clearer."],
      c: ["warn","The admin does not know your services. Constraints, read-only models, or `save_model`."], bad: ["db"], o: {"mem":{"l":"Past the service","c":["booking created in the admin","save(), not services.book()","sold is wrong, no ticket"],"hl":[2]}},
      f: [["db","mem","bad","save(), not services.book()"]], note: "def has_add_permission(self, request): return False   # bookings come only from the service", m: ["booking created in the admin","save(), not services.book()","sold is wrong, no ticket"] },
    { tag: "CONCEPT", n: "Safe operation", h: "What do you do before it goes online?", 
      p: ["The admin can do everything, so its door must be a good one. Passwords of staff accounts are guessed every day, all over the world, at `/admin/`. A second factor, by a package or by the login of your company, is the most important step. Better still, the admin is not reachable from the public internet at all, only through the VPN or an access proxy. A different address such as `/office/` keeps the simple robots out of the log, but it is no protection. Session time short, HTTPS always.",
          "Look at the history: every change by a form is written to `LogEntry`, who, when, which fields. But changes by actions and by your code are missing there, unless you log them yourself with `log_change`. It is not a complete audit log. Deleting is dangerous: the page shows what goes along by `CASCADE`, and with one click on a play 40 evenings and their bookings are gone. `PROTECT` in the model prevents that, or `has_delete_permission` returns `False`, and things are archived instead."],
      c: ["key","Second factor, not on the public internet, few superusers. The history knows only the forms."], on: ["perm"], o: {"mem":{"l":"Safe operation","c":["delete the play “Hamlet”","CASCADE: 20 shows, 1,800 bookings","PROTECT refuses it"],"hl":[2]}},
      f: [["perm","mem","good","CASCADE: 20 shows, 1,800 bookings"]], note: "def has_delete_permission(self, request, obj=None): return False", m: ["delete the play “Hamlet”","CASCADE: 20 shows, 1,800 bookings","PROTECT refuses it"] },
    { tag: "TRADE-OFF", n: "Where it ends", h: "When do you write a page of your own?", 
      p: ["The admin thinks in **tables**: choose a row, change fields, save. It is excellent for master data, for support, for the first months of a project. It becomes a struggle as soon as somebody thinks in **tasks**: “move all bookings from Friday to Saturday and inform the people”. That goes over three tables, needs a preview and an order of steps. If you override templates, write JavaScript for the admin and change `get_form` for the third time, you are building against it, and each Django version may break it.",
          "A view with a form and a template is written in an hour, is tested like every other page and may look as the work requires. It can use the login and the rights of the admin, by `@staff_member_required` or `permission_required`. A good division: tables in the admin, tasks as pages of their own, and links from one to the other. And never give visitors or customers access to the admin with limited rights. One forgotten permission there shows foreign data."],
      c: ["key","Tables: admin. Tasks over several tables: a page of your own. Customers: never the admin."], on: ["office"], o: {"mem":{"l":"Where it ends","c":["move bookings to another evening, inform people, with a preview","three tables, several steps","a view of its own with a service"],"hl":[2]}},
      f: [["office","mem","good","three tables, several steps"]], note: "@permission_required(\"box_office.change_booking\") def move_bookings(request, pk): …", m: ["move bookings to another evening, inform people, with a preview","three tables, several steps","a view of its own with a service"] },
    { tag: "CONCEPT", n: "Tests", h: "How do you notice that it is broken?", 
      p: ["Admin classes contain code, and nobody looks at the pages in a pull request. The system checks find wrong names, but not a method in `list_display` that fails with an empty value. A small test helps: log in as superuser, fetch the list, the add page and one change page for each registered model, expect 200. In a loop over `admin.site._registry` that is ten lines for the whole project, and it finds most mistakes, also after an update of Django.",
          "In addition, test what is really your own: each action once with the client, and that a member of staff without the right does **not** see it. Let `assertNumQueries` watch the list that people open most often. The rest, whether a form saves or the search finds something, is tested by Django itself. After an update look into the release notes under `django.contrib.admin`, since templates that you have overridden do not get the changes of the new version."],
      c: ["key","One loop over all registered models: list, add, change → 200. And each action of your own."], on: ["admin"], o: {"mem":{"l":"Tests","c":["a method in list_display fails with None","checks find nothing","the loop gets a 500"],"hl":[2]}},
      f: [["admin","mem","good","checks find nothing"]], note: "for model, model_admin in admin.site._registry.items(): self.client.get(reverse(f\"admin:{…}_changelist\"))", m: ["a method in list_display fails with None","checks find nothing","the loop gets a 500"] },
    { tag: "RECAP", n: "The office is ready", h: "What do you take along?", 
      p: ["One class per model describes the admin: columns, filters, search, groups of fields, inlines for a few rows. `__str__` and `list_select_related` decide about the number of queries. Actions call services. Staff status opens the door, groups give rights for tables, `get_queryset` limits rows. The admin writes past your service, so constraints and read-only models protect the rules. Tables belong into the admin, tasks into pages of their own.",
          "With this the first half of Django is complete. You know the architecture, models and migrations, queries and their speed, transactions, views, forms, templates and the admin. The Lantern Theatre can be operated: visitors book, the office maintains the programme, and no seat is sold twice. The second Django module builds on it: users and login, the REST framework for apps and other programs, tasks in the background, tests, settings for production, and operation."],
      c: ["key","Describe instead of programming, call services in actions, and know when to stop."], on: ["office"], o: {"mem":{"l":"The office is ready","c":["30 plays, 200 evenings, 2 people","40 lines of admin.py","a whole back office"],"hl":[2]}},
      f: [["office","mem","good","40 lines of admin.py"]], note: "@admin.register(Show) class ShowAdmin(admin.ModelAdmin): …", m: ["30 plays, 200 evenings, 2 people","40 lines of admin.py","a whole back office"],
      table: [["You want","Take","Pay attention"],["columns, filters, search","list_display, list_filter, search_fields","indexes, \"=code\""],["few queries","list_select_related = […]","__str__ follows relations"],["large choice","autocomplete_fields","search_fields on the other side"],["child rows","TabularInline, extra = 0","only a few rows"],["do something with many rows","@admin.action","call the service"],["only own rows","get_queryset(request)","dropdowns too"],["rows from a service only","has_add_permission → False","offer an action"]] },
  ],
  code: { title: 'PYTHON', name: "office.py", lib: "Django 6.1", src: `# A whole admin in one file: list, search, action, rights, deletion, history
import logging, re, sys
import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
C, T = "django.contrib.", "django.template.context_processors.request"
settings.configure(SECRET_KEY="x", ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], STATIC_URL="/static/", USE_TZ=True,
    DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}},
    INSTALLED_APPS=[C + a for a in ("contenttypes", "auth", "sessions", "messages", "admin")] + [f"{__name__}.Box"],
    MIDDLEWARE=[C + m for m in ("sessions.middleware.SessionMiddleware", "auth.middleware.AuthenticationMiddleware", "messages.middleware.MessageMiddleware")],
    TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates", "APP_DIRS": True,
                "OPTIONS": {"context_processors": [T, C + "auth.context_processors.auth", C + "messages.context_processors.messages"]}}])
django.setup(); logging.disable()
from django.contrib import admin
from django.contrib.admin.models import LogEntry
from django.contrib.auth.management import create_permissions
from django.contrib.auth.models import Permission, User
from django.core.management import call_command
from django.db import connection, models
from django.test import Client
from django.test.utils import CaptureQueriesContext
from django.urls import path

class Play(models.Model):
    title = models.CharField(max_length=20)
    def __str__(self): return self.title
class Show(models.Model):
    play = models.ForeignKey(Play, on_delete=models.CASCADE)
    evening = models.IntegerField()
    open = models.BooleanField(default=True)
    def __str__(self): return f"{self.play.title}, evening {self.evening}"      # follows a relation!
class Booking(models.Model):
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name="bookings")
    name = models.CharField(max_length=20)
    def __str__(self): return self.name

class BookingInline(admin.TabularInline): model, extra = Booking, 0
@admin.register(Show)
class ShowAdmin(admin.ModelAdmin):
    list_display = ["play", "evening", "open"]
    list_filter, search_fields, inlines, actions = ["open"], ["play__title"], [BookingInline], ["close"]
    @admin.action(description="Close selected shows", permissions=["change"])
    def close(self, request, queryset):
        n = queryset.update(open=False)                               # in real life: a service for each show
        self.message_user(request, f"{n} shows closed")
@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin): list_display = ["show", "name"]
admin.site.register(Play)
urlpatterns = [path("admin/", admin.site.urls)]

call_command("migrate", verbosity=0)
with connection.schema_editor() as editor:
    for model in (Play, Show, Booking): editor.create_model(model)
box = apps.get_app_config("box"); box.models_module = sys.modules[__name__]
create_permissions(box, verbosity=0)
plays = Play.objects.bulk_create([Play(title="Hamlet"), Play(title="Faust")])
for i in range(6): Booking.objects.create(name=f"guest {i}", show=Show.objects.create(play=plays[i % 2], evening=i))

client = Client()
def page(url, **data):
    with CaptureQueriesContext(connection) as sent:
        r = client.post(url, data, follow=True) if data else client.get(url)
    return r.status_code, len(sent), r.content.decode()

print("without a login:", page("/admin/")[0], "→", client.get("/admin/").headers["Location"])
client.force_login(User.objects.create_superuser("office"))
print("list, form, history:", [page(f"/admin/box/show/{p}")[0] for p in ("", "add/", "1/change/", "1/history/")])
print("search “ham”:", *re.findall(r"\\d+ results?", page("/admin/box/show/?q=ham")[2])[:1])
print("list of bookings:", page("/admin/box/booking/")[1], "queries")
BookingAdmin.list_select_related = ["show__play"]
print("with list_select_related:", page("/admin/box/booking/")[1], "queries")
html = page("/admin/box/show/", action="close", _selected_action=[1, 2])[2]
print("action:", *re.findall(r'<li class="info">(.*?)</li>', html), "| open:", Show.objects.filter(open=True).count())
print("before deleting Hamlet:", re.findall(r"<li>(\\w+: \\d+)</li>", page("/admin/box/play/1/delete/")[2]))
page("/admin/box/play/1/delete/", post="yes")
print("after:", Show.objects.count(), "shows,", Booking.objects.count(), "bookings")
print("history:", [f"{e.get_action_flag_display()} {e.object_repr}" for e in LogEntry.objects.all()])

helper = User.objects.create_user("helper", is_staff=True)
client.force_login(helper)
print("helper without rights:", page("/admin/box/show/")[0])
helper.user_permissions.add(Permission.objects.get(codename="view_show"))
status, _, html = page("/admin/box/show/")
print("helper with view_show:", status, "| sees the action:", "Close selected" in html, "| may add:", page("/admin/box/show/add/")[0])`, out: `without a login: 302 → /admin/login/?next=/admin/
list, form, history: [200, 200, 200, 200]
search “ham”: 3 results
list of bookings: 11 queries
with list_select_related: 5 queries
action: 2 shows closed | open: 4
before deleting Hamlet: ['Plays: 1', 'Shows: 3', 'Bookings: 3']
after: 3 shows, 3 bookings
history: ['Deletion Hamlet']
helper without rights: 403
helper with view_show: 200 | sees the action: False | may add: 403
` },
  codes: [{ title: 'PYTHON', name: "mini_admin.py", src: `# What the admin does, in small: pages from a description of the model (standard library, runs in the browser)
from html import escape

class Site:
    def __init__(self): self.registry = {}
    def register(self, model):
        def decorator(cls): self.registry[model.__name__] = cls(model); return cls
        return decorator

class ModelAdmin:
    list_display, search_fields, readonly, actions = ("__str__",), (), (), ()
    def __init__(self, model):
        self.model, self.log = model, []
        for name in self.list_display:                                    # like the system check admin.E108
            if name not in model.fields and not hasattr(self, name) and not hasattr(model, name): raise TypeError(f"list_display: {name!r} is unknown")
    def allowed(self, user, right): return user.get("super", False) or f"{right}_{self.model.__name__.lower()}" in user["rights"]
    def rows(self, user): return list(self.model.rows)
    def value(self, row, name): return getattr(self, name)(row) if hasattr(self, name) and name != "__str__" else str(row) if name == "__str__" else getattr(row, name)
    def changelist(self, user, q=""):
        if not self.allowed(user, "view"): return 403
        found = [r for r in self.rows(user) if all(any(w in str(getattr(r, f)).lower() for f in self.search_fields) for w in q.lower().split())]
        return [" | ".join(escape(str(self.value(r, n))) for n in self.list_display) for r in found]
    def change(self, user, row, **data):
        if not self.allowed(user, "change"): return 403
        changed = [k for k, v in data.items() if k not in self.readonly and getattr(row, k) != v]
        for k in changed: setattr(row, k, data[k])
        self.log.append((user["name"], str(row), changed))
        return changed
    def run(self, user, action, rows): return getattr(self, action)(rows) if action in self.actions and self.allowed(user, "change") else 403

class Show:
    fields, rows = ("title", "seats", "sold", "house"), []
    def __init__(self, *values): self.__dict__.update(zip(self.fields, values)); Show.rows.append(self)
    def __str__(self): return f"{self.title} ({self.house})"
for values in (("Hamlet", 100, 92, "north"), ("Faust", 80, 80, "south"), ("Hamlet for Kids", 50, 3, "south")): Show(*values)

site = Site()
@site.register(Show)
class ShowAdmin(ModelAdmin):
    list_display, search_fields, readonly, actions = ("title", "free"), ("title", "house"), ("sold",), ("cancel",)
    def free(self, row): return row.seats - row.sold or "sold out"
    def rows(self, user): return [r for r in Show.rows if user.get("super") or r.house == user["house"]]
    def cancel(self, rows): return f"{len(rows)} cancelled"

shows = site.registry["Show"]
office = {"name": "office", "super": True}
helper = {"name": "helper", "house": "south", "rights": {"view_show"}}
print("office:", shows.changelist(office))
print("search:", shows.changelist(office, "hamlet south"))
print("helper:", shows.changelist(helper), "| change:", shows.change(helper, Show.rows[1], seats=1), "| action:", shows.run(helper, "cancel", Show.rows))
print("changed:", shows.change(office, Show.rows[0], seats=120, sold=0), "| sold is still", Show.rows[0].sold, "|", shows.run(office, "cancel", Show.rows[:2]))
print("history:", shows.log)
try:
    @site.register(Show)
    class Wrong(ModelAdmin): list_display = ("tilte",)
except TypeError as e: print("TypeError:", e)`, out: `office: ['Hamlet | 8', 'Faust | sold out', 'Hamlet for Kids | 47']
search: ['Hamlet for Kids | 47']
helper: ['Faust | sold out', 'Hamlet for Kids | 47'] | change: 403 | action: 403
changed: ['seats'] | sold is still 92 | 2 cancelled
history: [('office', 'Hamlet (north)', ['seats'])]
TypeError: list_display: 'tilte' is unknown
` }, { title: 'PYTHON', name: "admin.py", norun: true, src: `# box_office/admin.py
class BookingInline(admin.TabularInline):
    model, extra, can_delete = Booking, 0, False
    fields = readonly_fields = ["code", "customer", "created"]
    def has_add_permission(self, request, obj): return False              # bookings come from the service

@admin.register(Show)
class ShowAdmin(admin.ModelAdmin):
    list_display = ["play", "starts", "room", "free", "state"]
    list_filter = ["state", "room"]
    search_fields = ["play__title"]
    date_hierarchy = "starts"
    autocomplete_fields = ["play"]                                        # PlayAdmin needs search_fields
    readonly_fields = ["sold"]
    fieldsets = [(None, {"fields": ["play", "room", "starts"]}),
                 ("Sale", {"fields": ["price", "seats", "sold"], "classes": ["collapse"]})]
    inlines = [BookingInline]
    actions = ["cancel"]

    def get_queryset(self, request):
        qs = super().get_queryset(request).annotate(free_seats=F("seats") - F("sold"))
        return qs if request.user.is_superuser else qs.filter(room__house=request.user.house)

    @admin.display(description="free", ordering="free_seats")
    def free(self, show): return show.free_seats

    # Django 6.1: also as a button on the page of one show
    @admin.action(description="Cancel this show", description_plural="Cancel selected shows", permissions=["change"],
                  location=[ActionLocation.CHANGE_LIST, ActionLocation.CHANGE_FORM])
    def cancel(self, request, queryset):
        for show in queryset:
            services.cancel(show.pk, by=request.user)                     # refunds, mails, all of it
            self.log_change(request, show, "cancelled")
        self.message_user(request, f"{len(queryset)} cancelled", messages.SUCCESS)

# box_office/tests.py: one loop for all admin pages
class AdminTest(TestCase):
    def test_all_pages_open(self):
        self.client.force_login(User.objects.create_superuser("office"))
        for model in admin.site._registry:
            name = f"admin:{model._meta.app_label}_{model._meta.model_name}"
            with self.subTest(name):
                self.assertEqual(self.client.get(reverse(f"{name}_changelist")).status_code, 200)` }],
  quiz: [["A booking is created by hand in the admin. What does not run?",["The validation of the form","services.book() with its counter and ticket","save()"],1,"The admin writes to the model directly. Rules that stand only in the service are missing."],["The list of bookings sends one query per line. What is the likely reason?",["list_per_page is too small","__str__ of the show follows a relation that was not loaded","The search is active"],1,"list_select_related = ['show__play'] loads it along."],["How does a member of staff see only the shows of the own house?",["With the permission view_show","By overriding get_queryset(request)","With list_filter"],1,"Permissions hold for whole tables. Rows are limited in get_queryset."]],
  cheat: ["`@admin.register(Show) class ShowAdmin(admin.ModelAdmin):` attributes describe the pages; a good `__str__` first.","List: `list_display`, `list_filter`, `search_fields = [\"=code\", \"^name\"]`, `@admin.display(ordering=…)`.","Speed: `list_select_related = [\"show__play\"]` (a list, `True` is deprecated), `autocomplete_fields`, `get_queryset` + `annotate`.","Form: `fieldsets`, `readonly_fields`, `inlines` with `extra = 0` for a few rows.","Action: `@admin.action(description=…, permissions=[\"change\"])`, call the service, `message_user`. 6.1: `location=` for one object.","Rights: `is_staff`, groups with view/add/change/delete, rows by `get_queryset`, dropdowns by `formfield_for_foreignkey`.","The admin goes past services: constraints, `has_add_permission → False`, `save_model`.","Second factor, not public, few superusers. Tasks over several tables: a page of your own."],
}),
/* == end django-admin == */
/* == django-transactions == */
'django-transactions': lesson({
  min: 36,
  learn: ["Bundle writes that belong together with atomic, and know when it rolls back","Catch exceptions outside the block, and use savepoints on purpose","Send mails and start tasks only after the commit, with on_commit","Prevent the lost update with select_for_update or with one conditional UPDATE","Keep transactions short and avoid deadlocks","Know what signals do not see, and call a service instead"],
  met: ["Input", "Operation", "Result"],
  boxes: [["book","The booking","doc","services.book()"],["tx","The transaction","layers","all or nothing"],["lock","The lock","lock","one after the other"],["after","After the commit","send","mail, task, signal"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One seat left", h: "What can go wrong with three lines?", 
      p: ["Booking a seat is three steps: look whether a seat is free, create the booking, count `show.sold` up by one. On the laptop that works. In the theatre it goes wrong in two ways. The server is restarted between step two and step three, and there is a booking that nobody has counted. Or Ada and Ben press “book” at the same moment. Both read “one seat free”, both get a booking, and on the evening two people stand before one chair.",
          "The first problem is about **all or nothing**: either all steps take effect or none. For that the database has transactions, and Django has `transaction.atomic()`. The second one is about **one after the other**: transactions alone do not solve it, that needs a lock or a clever UPDATE. And there is a third question: when does the confirmation go out by mail? If it leaves before the booking is really stored, Ben gets a ticket for a seat that he does not have."],
      c: ["key","Three questions: does everything take effect together, who may go first, and what happens only afterwards?"], on: ["book"], o: {"mem":{"l":"One seat left","c":["1 seat, Ada and Ben at the same moment","both read “1 free”","2 bookings for one chair"],"hl":[2]}},
      f: [["book","mem","good","both read “1 free”"]], note: "if show.free > 0: Booking.objects.create(…); show.sold += 1; show.save()", m: ["1 seat, Ada and Ben at the same moment","both read “1 free”","2 bookings for one chair"] },
    { tag: "THEORY", n: "atomic", h: "How do three writes become one?", 
      p: ["Without further instructions Django works in **autocommit**: each query is stored at once and for good. `with transaction.atomic():` opens a transaction. Everything you write in the block is visible only to you at first. If the block ends normally, Django sends COMMIT, and all of it takes effect in one moment. If an exception leaves the block, Django sends ROLLBACK, and the database looks as if nothing had happened. The exception goes on to the caller.",
          "It works as a decorator too: `@transaction.atomic` above a service function. What is rolled back is only the database, however. Your Python objects keep their new values: `show.sold` is still 1 higher after the rollback, and a booking that no longer exists still has a number. So throw such objects away, or load them again by `refresh_from_db()`. Files that were written and mails that were sent do not come back either."],
      c: ["key","Leaving normally = COMMIT, leaving with an exception = ROLLBACK. Python objects are not rolled back."], on: ["tx"], o: {"mem":{"l":"atomic","c":["booking created, then an exception","ROLLBACK","0 bookings, but show.sold in memory is still 1"],"hl":[2]}},
      f: [["tx","mem","good","ROLLBACK"]], note: "with transaction.atomic(): …", m: ["booking created, then an exception","ROLLBACK","0 bookings, but show.sold in memory is still 1"], hub: [["sql","acid"]] },
    { tag: "PROBLEM", n: "Catch it outside", h: "Where does the try belong?", 
      p: ["You want to answer politely if the seat is already taken, so you put `try/except IntegrityError` around the `create` **within** the atomic block. The exception never leaves the block, so Django does not know that something went wrong. On PostgreSQL the transaction is broken at this point, though, and refuses each further query. Django notices that itself in most cases and raises `TransactionManagementError: An error occurred in the current transaction. You can't execute queries until the end of the 'atomic' block.`",
          "The rule is simple: put the `try` **around** the `atomic`, not into it. Then the exception leaves the block, everything is rolled back, and you catch it in a clean state. The same mistake happens with other exceptions, only more quietly: if you catch a `ValueError` in the block and go on, Django commits the half of the work that was already done. If you really want to roll back without an exception, there is `transaction.set_rollback(True)`."],
      c: ["warn","An exception caught inside the block does not roll back. `try` outside, `atomic` inside."], bad: ["tx"], o: {"mem":{"l":"Catch it outside","c":["except IntegrityError inside atomic, then another query","TransactionManagementError","the real reason is hidden"],"hl":[2]}},
      f: [["tx","mem","bad","TransactionManagementError"]], note: "try: with transaction.atomic(): … except IntegrityError: …", m: ["except IntegrityError inside atomic, then another query","TransactionManagementError","the real reason is hidden"] },
    { tag: "CONCEPT", n: "Savepoints", h: "What if only one part may fail?", 
      p: ["An import reads 500 bookings, and a few of them are doubles. They are to be skipped, and the rest is to be stored together. For that you nest: an outer `atomic` around everything, an inner one around each row, and the `try` in between. The inner block does not open a second transaction, for there is no such thing. It sets a **savepoint**. If the inner block fails, Django goes back exactly to that point, and the outer transaction remains usable.",
          "Important: the inner block stores nothing for good. If the outer one fails later, everything is gone, also what the inner blocks had finished. If a function must be certain that its work is really stored at the end, write `atomic(durable=True)`. It raises a `RuntimeError` if somebody calls it within another block. And savepoints cost something, two more statements each. For 100,000 rows `bulk_create(ignore_conflicts=True)` is the better way."],
      c: ["key","Nested `atomic` = savepoint: a part may fail. Only the outermost block commits."], on: ["tx"], o: {"mem":{"l":"Savepoints","c":["3 rows, the second one is a double","ROLLBACK TO SAVEPOINT for this one","2 rows are stored"],"hl":[2]}},
      f: [["tx","mem","good","ROLLBACK TO SAVEPOINT for this one"]], note: "with atomic(): for row in rows: try: with atomic(): … except IntegrityError: …", m: ["3 rows, the second one is a double","ROLLBACK TO SAVEPOINT for this one","2 rows are stored"] },
    { tag: "THEORY", n: "on_commit", h: "When does the mail go out?", 
      p: ["Within the transaction nothing is certain yet. If you send the mail there and the block fails afterwards, the mail has gone, and the booking has not. With a task queue it is even trickier: the worker is so quick that it looks for booking 17 before the transaction is stored, and reports `DoesNotExist`. `transaction.on_commit(func)` solves both. Django keeps the function and calls it after the COMMIT of the **outermost** block. If there is a rollback, it is forgotten.",
          "Hand over a number and not an object: `on_commit(partial(send_ticket.delay, booking.pk))`. In a loop `partial` is better than a `lambda`, since a lambda sees only the last value of the variable. If the function itself fails, the booking stays stored, and the functions behind it are not called; with `robust=True` the error is only logged and the next one goes on. If the process dies exactly between COMMIT and mail, the mail is lost. Whoever may not lose it writes it into a table: an outbox."],
      c: ["key","Mails, tasks and webhooks belong into `on_commit`. After a rollback they never happen."], on: ["after"], o: {"mem":{"l":"on_commit","c":["on_commit(send), then an exception in the block","ROLLBACK, the list is emptied","no mail"],"hl":[2]}},
      f: [["after","mem","good","ROLLBACK, the list is emptied"]], note: "transaction.on_commit(partial(send_ticket.delay, booking.pk))", m: ["on_commit(send), then an exception in the block","ROLLBACK, the list is emptied","no mail"], hub: [["sys","sagas-outbox"]] },
    { tag: "PROBLEM", n: "The lost update", h: "Why is atomic not enough for one seat?", 
      p: ["Ada and Ben both have their own transaction, and both are perfectly atomic. Ada reads `sold = 99`, Ben reads `sold = 99`. Ada calculates 100 and saves, Ben calculates 100 and saves. Two bookings, but the counter says 100. This is the **lost update**. In the usual isolation level, READ COMMITTED on PostgreSQL, a transaction does not prevent it: it protects you against half-finished work of others, not against the fact that what you have read is old by now.",
          "The trap has a clear shape: **read, decide in Python, write**. Between reading and writing there is time, and in this time somebody else can do the same. In tests you never see it, for there is only one user. In production it happens on the evening when the sale opens, when hundreds press at once. There are two remedies, and you need both in practice: hold the row while you decide, or let the database decide in one single statement."],
      c: ["warn","Read, decide, write: without a lock somebody else gets in between. `atomic` does not change that."], bad: ["lock"], o: {"mem":{"l":"The lost update","c":["sold = 99; Ada and Ben each read 99","both write 100","101 bookings, the counter says 100"],"hl":[2]}},
      f: [["lock","mem","bad","both write 100"]], note: "show = Show.objects.get(pk=7); show.sold += 1; show.save()", m: ["sold = 99; Ada and Ben each read 99","both write 100","101 bookings, the counter says 100"], hub: [["sys","lost-updates-write-skew"]] },
    { tag: "THEORY", n: "select_for_update", h: "How does Ben wait for Ada?", 
      p: ["`Show.objects.select_for_update().get(pk=7)` reads the row and **locks** it until the end of the transaction. If Ben sends the same query, the database lets him wait. As soon as Ada has committed, Ben gets the row, with the new value: 100 of 100 sold. He decides correctly: sold out. So the sequence is: open `atomic`, fetch the show with a lock, check, write, done. The lock holds only for the one row, and other evenings can be booked at the same time.",
          "It needs a transaction, otherwise Django raises `TransactionManagementError`. Ordinary readers do not wait, on PostgreSQL the programme page goes on working. With `nowait=True` you get an error instead of waiting, with `skip_locked=True` you pass over locked rows, which makes a table into a small job queue. If you add `select_related`, use `of=(\"self\",)`, or the play is locked too. SQLite does not know such locks: Django simply leaves the words out there, so test this with your real database."],
      c: ["key","Lock, then check, then write, all in one `atomic`. Whoever comes second sees the new value."], on: ["lock"], o: {"mem":{"l":"select_for_update","c":["Ada holds show 7, Ben asks for it","he waits until COMMIT","he reads sold = 100: sold out"],"hl":[2]}},
      f: [["lock","mem","good","he waits until COMMIT"]], note: "with atomic(): show = Show.objects.select_for_update().get(pk=pk)", m: ["Ada holds show 7, Ben asks for it","he waits until COMMIT","he reads sold = 100: sold out"], hub: [["sql","locking-deadlocks"]] },
    { tag: "CONCEPT", n: "One UPDATE", h: "Can the database decide by itself?", 
      p: ["Often you need no lock of your own. `Show.objects.filter(pk=7, sold__lt=F(\"seats\")).update(sold=F(\"sold\") + 1)` is a single statement: check and count together, and the database lets nobody in between. The result is the number of rows changed. One: Ada has the seat. Zero: sold out. There is nothing read in Python that could be old. Then create the booking in the same `atomic`. If that fails, the counter goes back too.",
          "Add a constraint as a safety net: `CheckConstraint(condition=Q(sold__lte=F(\"seats\")))`. Then an error in another place cannot oversell either, the database refuses. If the user edits a form for minutes, no lock helps, since a transaction must not wait for a human being. Then use a **version**: a column that goes up with every change, and `filter(pk=…, version=old).update(…)`. Zero rows means: somebody was quicker, please look again. That is called optimistic locking."],
      c: ["key","`filter(condition).update(F(…) + 1)` checks and writes in one step. 0 rows = did not work."], on: ["lock"], o: {"mem":{"l":"One UPDATE","c":["sold = 100, seats = 100","UPDATE … WHERE sold < seats","0 rows: sold out"],"hl":[2]}},
      f: [["lock","mem","good","UPDATE … WHERE sold < seats"]], note: "Show.objects.filter(pk=pk, sold__lt=F(\"seats\")).update(sold=F(\"sold\") + 1)", m: ["sold = 100, seats = 100","UPDATE … WHERE sold < seats","0 rows: sold out"] },
    { tag: "PROBLEM", n: "Short and in order", h: "What makes a transaction dangerous?", 
      p: ["As long as your block is open, its locks hold. If you call the payment service within it, and it takes ten seconds, everybody else waits ten seconds for this show, and each one occupies a connection to the database. After a minute all connections are taken, and the pages that have nothing to do with it fail as well. So: no HTTP request, no mail, no large file within `atomic`. First ask outside, then write quickly, then `on_commit`.",
          "The second danger is the **deadlock**. Ada swaps a ticket from show 3 to show 7 and locks 3, then 7. Ben swaps the other way round and locks 7, then 3. Each waits for the other. The database notices it and throws one of them out with `OperationalError`. It is avoided by always locking in the same order: `filter(pk__in=[7, 3]).order_by(\"pk\").select_for_update()`. And whoever is thrown out may try the whole block again, two or three times."],
      c: ["warn","No network call within `atomic`. Several locks always in the same order."], bad: ["tx"], o: {"mem":{"l":"Short and in order","c":["Ada holds 3 and wants 7, Ben holds 7 and wants 3","both wait for each other","the database aborts one of them"],"hl":[2]}},
      f: [["tx","mem","bad","both wait for each other"]], note: "Show.objects.filter(pk__in=ids).order_by(\"pk\").select_for_update()", m: ["Ada holds 3 and wants 7, Ben holds 7 and wants 3","both wait for each other","the database aborts one of them"] },
    { tag: "TRADE-OFF", n: "How large?", h: "One transaction per request or per service?", 
      p: ["With `\"ATOMIC_REQUESTS\": True` in the settings of the database Django wraps each view in a transaction. That is convenient: if the view raises an exception, everything it wrote is gone. But then each page that only reads has a transaction too, each slow view holds its locks to the end, and `atomic` in a service is only a savepoint. A view that catches its exception and returns an error page commits. And async views do not work with it at all.",
          "Better in most projects: the **service** knows what belongs together, so it opens the block. `services.book()` is atomic, regardless of whether a view, a command or a task calls it. In async code there is still no asynchronous `atomic` in Django 6.1. Put the whole block into a synchronous function and call it with `await sync_to_async(book)(…)`. For tests: `TestCase` wraps each test in a transaction that is rolled back, so on_commit functions run only in `captureOnCommitCallbacks(execute=True)`."],
      c: ["key","The service opens the transaction, not the request. Async: the whole block in `sync_to_async`."], on: ["tx"], o: {"mem":{"l":"How large?","c":["a view catches the error and returns status 400","ATOMIC_REQUESTS sees no exception","the half is committed"],"hl":[2]}},
      f: [["tx","mem","good","ATOMIC_REQUESTS sees no exception"]], note: "with self.captureOnCommitCallbacks(execute=True): services.book(show, \"Ada\")", m: ["a view catches the error and returns status 400","ATOMIC_REQUESTS sees no exception","the half is committed"] },
    { tag: "CONCEPT", n: "Signals", h: "What do signals really do?", 
      p: ["`post_save` and its relatives call your function when a model was saved: `@receiver(post_save, sender=Booking)`. It looks like something that runs “sometime later in the background”. In fact it is an ordinary function call, in the middle of `save()`, in the same thread and the same transaction. If the receiver takes a second, `save()` takes a second. If it raises an exception, `save()` fails, and the block is rolled back. And if the block is rolled back later, the signal has already happened.",
          "The parameters help you: `created` tells new ones from changed ones, `raw=True` comes with `loaddata`, where related rows may still be missing. The receiver must be registered, so import the module in `ready()` of the AppConfig, and give a `dispatch_uid` so that a double import does not connect it twice. If you send something outside in it, again use `on_commit`. Signals are the right tool in one case: you want to react to models of a **foreign** package that you cannot change."],
      c: ["key","A signal is a function call within `save()`: same thread, same transaction, no background."], on: ["after"], o: {"mem":{"l":"Signals","c":["post_save sends a mail, then the block fails","ROLLBACK","a mail about a booking that never existed"],"hl":[2]}},
      f: [["after","mem","good","ROLLBACK"]], note: "@receiver(post_save, sender=Booking, dispatch_uid=\"ticket\")", m: ["post_save sends a mail, then the block fails","ROLLBACK","a mail about a booking that never existed"] },
    { tag: "PROBLEM", n: "What signals miss", h: "Why does the counter drift away?", 
      p: ["Somebody counts `show.sold` in a `post_save` signal. After a month the number is wrong. The reason: `update()`, `bulk_create()` and `bulk_update()` send **no** `save` signals, since they work without `save()`. The importer wrote 300 bookings with `bulk_create`, and nobody counted them. With `F` in the database, with raw SQL and with `DB_CASCADE` it is the same. Deleting through a queryset does send `post_delete`, but it loads all rows for it.",
          "The other price is paid by the reader. In `book()` stands `Booking.objects.create(…)`, and that a counter, a mail and an entry in the log hang on it is written in another file. When a test needs a booking, a mail is sent. So within your own project write it out: `services.book()` creates, counts and sends, three lines one below the other. Whoever wants to know what happens at a booking reads one function. And a number that must be right is counted, or secured by a constraint."],
      c: ["warn","`update`, `bulk_create` and `bulk_update` send no save signals. Your own steps belong into a service."], bad: ["after"], o: {"mem":{"l":"What signals miss","c":["counter in post_save, import with bulk_create","no signal","300 bookings are missing in the counter"],"hl":[2]}},
      f: [["after","mem","bad","no signal"]], note: "Booking.objects.bulk_create(rows)   # no post_save", m: ["counter in post_save, import with bulk_create","no signal","300 bookings are missing in the counter"] },
    { tag: "RECAP", n: "One booking, done right", h: "What do you take along?", 
      p: ["`atomic` makes several writes into one: normal end COMMIT, exception ROLLBACK. The `try` stands outside. Nested blocks are savepoints. What goes outside, mail, task, webhook, waits in `on_commit`. Against two people for one seat a transaction does not help, but a lock with `select_for_update`, or a conditional UPDATE whose number of rows you check. Keep blocks short, lock in a fixed order. And signals are neither background nor complete.",
          "The counter of the theatre now has one function, `services.book()`: one UPDATE that takes the seat, a `create`, an `on_commit` for the ticket. Two people for the last chair get two different answers, and a crash in the middle leaves no trace. What is still missing is the way there: a browser sends a POST, somebody has to receive it, call the service and answer. That is what views do, and they are the next lesson."],
      c: ["key","atomic for all or nothing, a lock or conditional UPDATE for one after the other, on_commit for the outside."], on: ["book"], o: {"mem":{"l":"One booking, done right","c":["Ada and Ben, one seat","UPDATE … WHERE sold < seats: 1 row and 0 rows","one ticket, one “sold out”"],"hl":[2]}},
      f: [["book","mem","good","UPDATE … WHERE sold < seats: 1 row and 0 rows"]], note: "services.book(show_id=7, name=\"Ada\")", m: ["Ada and Ben, one seat","UPDATE … WHERE sold < seats: 1 row and 0 rows","one ticket, one “sold out”"],
      table: [["Problem","Tool","Note"],["all or nothing","transaction.atomic()","try outside"],["one row may fail","atomic within atomic","savepoint"],["mail, task, webhook","on_commit","hand over the pk"],["last seat","filter(…).update(F…)","check the number of rows"],["check in Python","select_for_update()","short, fixed order"],["form open for minutes","version column","0 rows = conflict"],["foreign package","signal","not with update or bulk"]] },
  ],
  code: { title: 'PYTHON', name: "one_booking.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from functools import partial
from django.db import IntegrityError, transaction
from django.db.models import F, Q
from django.test.utils import CaptureQueriesContext

class Show(models.Model):
    title = models.CharField(max_length=20)
    seats = models.PositiveIntegerField()
    sold = models.PositiveIntegerField(default=0)
    class Meta: constraints = [models.CheckConstraint(condition=Q(sold__lte=F("seats")), name="not_oversold")]
class Booking(models.Model):
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name="bookings")
    name = models.CharField(max_length=20)
    class Meta: constraints = [models.UniqueConstraint(fields=["show", "name"], name="once_per_show")]

with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
class SoldOut(Exception): pass
mails = []

@transaction.atomic
def book(show_id, name):
    """Takes the seat, creates the booking, and sends the ticket after the commit."""
    if not Show.objects.filter(pk=show_id, sold__lt=F("seats")).update(sold=F("sold") + 1): raise SoldOut
    booking = Booking.objects.create(show_id=show_id, name=name)
    transaction.on_commit(partial(mails.append, f"ticket for {name}"))
    return booking

def state(show): show.refresh_from_db(); return f"sold {show.sold}, bookings {show.bookings.count()}, mails {mails}"

show = Show.objects.create(title="Hamlet", seats=2)
book(show.pk, "Ada")
print("one booking:  ", state(show))
try: book(show.pk, "Ada")                                             # the UPDATE has already counted …
except IntegrityError as e: print("Ada again:    ", state(show))      # … and is rolled back
book(show.pk, "Ben")
try: book(show.pk, "Cem")
except SoldOut: print("Cem:           sold out |", state(show))

print("\\nthe lost update")
Show.objects.update(sold=0)
ada, ben = Show.objects.get(), Show.objects.get()                     # both read 0
for person in (ada, ben): person.sold += 1; person.save()
print("two sales, the counter says", Show.objects.get().sold)

print("\\nthe object in memory is not rolled back")
try:
    with transaction.atomic(): show.sold = 2; show.save(); raise RuntimeError
except RuntimeError: print("in memory", show.sold, "| in the database", Show.objects.get().sold)

print("\\nan import with savepoints")
big = Show.objects.create(title="Faust", seats=100)
with CaptureQueriesContext(connection) as sent, transaction.atomic():
    for name in ("Ada", "Ada", "Ben"):
        try:
            with transaction.atomic(): Booking.objects.create(show=big, name=name)
        except IntegrityError: print("  a double:", name)
print("  stored:", list(big.bookings.values_list("name", flat=True)))
print("  statements:", [q["sql"].split()[0] for q in sent])`, out: `one booking:   sold 1, bookings 1, mails ['ticket for Ada']
Ada again:     sold 1, bookings 1, mails ['ticket for Ada']
Cem:           sold out | sold 2, bookings 2, mails ['ticket for Ada', 'ticket for Ben']

the lost update
two sales, the counter says 1

the object in memory is not rolled back
in memory 2 | in the database 1

an import with savepoints
  a double: Ada
  stored: ['Ada', 'Ben']
  statements: ['BEGIN', 'SAVEPOINT', 'INSERT', 'RELEASE', 'SAVEPOINT', 'INSERT', 'ROLLBACK', 'RELEASE', 'SAVEPOINT', 'INSERT', 'RELEASE', 'COMMIT']
` },
  codes: [{ title: 'PYTHON', name: "surprises.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.db import IntegrityError, transaction
from django.db.models.signals import post_save

class Booking(models.Model): name = models.CharField(max_length=20, unique=True)

with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
heard = []
def listen(sender, instance, created, **kw): heard.append(f"{instance.name}{'' if created else ' again'}")
post_save.connect(listen, sender=Booking, dispatch_uid="listen")

ada = Booking.objects.create(name="Ada"); ada.save()
Booking.objects.bulk_create([Booking(name="Ben"), Booking(name="Cem")])
Booking.objects.filter(name="Ben").update(name="Bea")
print("the signal heard:", heard, "| rows:", Booking.objects.count())

try:
    with transaction.atomic():
        Booking.objects.create(name="Dora")
        transaction.on_commit(lambda: heard.append("mail to Dora"))
        raise RuntimeError("the server is switched off")
except RuntimeError: pass
print("after a rollback:", heard, "| Dora exists:", Booking.objects.filter(name="Dora").exists())

print("\\ncaught inside")
try:
    with transaction.atomic():
        Booking.objects.create(name="Eva")
        try: Booking.objects.create(name="Ada")                       # a double, caught at the wrong place
        except IntegrityError: pass
        Booking.objects.create(name="Finn")
    print("stored")
except transaction.TransactionManagementError as e: print("TransactionManagementError:", str(e)[:49])
print("Eva exists:", Booking.objects.filter(name="Eva").exists())

print("\\nafter the commit")
with transaction.atomic():
    for name in ("Gil", "Hal"): transaction.on_commit(lambda: print("  with lambda:", name))
print("  the block has ended")
try:
    with transaction.atomic():
        with transaction.atomic(durable=True): pass
except RuntimeError as e: print("durable:", e)`, out: `the signal heard: ['Ada', 'Ada again'] | rows: 3
after a rollback: ['Ada', 'Ada again', 'Dora'] | Dora exists: False

caught inside
TransactionManagementError: An error occurred in the current transaction. You
Eva exists: False

after the commit
  with lambda: Hal
  with lambda: Hal
  the block has ended
durable: A durable atomic block cannot be nested within another atomic block.
` }, { title: 'PYTHON', name: "mini_atomic.py", src: `# atomic, savepoints and on_commit by hand (standard library, runs in the browser)
import sqlite3
from contextlib import contextmanager

class Database:
    def __init__(self):
        self.db = sqlite3.connect(":memory:", isolation_level=None)      # autocommit, as in Django
        self.depth, self.waiting, self.log = 0, [], []
    def run(self, sql, *args):
        self.log.append(" ".join(sql.split()[:3]))
        return self.db.execute(sql, args)
    @contextmanager
    def atomic(self):
        outer, mark, name = self.depth == 0, len(self.waiting), f"s{self.depth}"
        self.run("BEGIN" if outer else f"SAVEPOINT {name}")
        self.depth += 1
        try: yield
        except BaseException:
            self.depth -= 1
            del self.waiting[mark:]                                       # what was waiting never happens
            self.run("ROLLBACK" if outer else f"ROLLBACK TO {name}")
            raise
        self.depth -= 1
        self.run("COMMIT" if outer else f"RELEASE {name}")
        if outer:
            ready, self.waiting = self.waiting, []
            for func in ready: func()
    def on_commit(self, func): self.waiting.append(func) if self.depth else func()

d = Database()
d.run("CREATE TABLE show (id INTEGER PRIMARY KEY, seats INTEGER, sold INTEGER)")
d.run("CREATE TABLE booking (show INTEGER, name TEXT, UNIQUE (show, name))")
d.run("INSERT INTO show VALUES (1, 2, 0)")

def book(name):
    with d.atomic():
        if d.run("UPDATE show SET sold = sold + 1 WHERE id = 1 AND sold < seats").rowcount == 0: raise LookupError("sold out")
        d.run("INSERT INTO booking VALUES (1, ?)", name)
        d.on_commit(lambda: print("    mail to", name))

for name in ("Ada", "Ada", "Ben", "Cem"):
    d.log.clear()
    try: book(name); result = "booked"
    except (LookupError, sqlite3.IntegrityError) as e: result = f"{type(e).__name__}: {e}"
    print(f"{name}: {result:62} {d.log[-1]}")
print("sold", *d.run("SELECT sold FROM show").fetchone(), "| bookings", *d.run("SELECT count(*) FROM booking").fetchone())

d.log.clear()
with d.atomic():                                                         # one part may fail
    try: book("Dora")
    except LookupError: pass
    d.run("UPDATE show SET seats = 3")
print(d.log)`, out: `    mail to Ada
Ada: booked                                                         COMMIT
Ada: IntegrityError: UNIQUE constraint failed: booking.show, booking.name ROLLBACK
    mail to Ben
Ben: booked                                                         COMMIT
Cem: LookupError: sold out                                          ROLLBACK
sold 2 | bookings 2
['BEGIN', 'SAVEPOINT s1', 'UPDATE show SET', 'ROLLBACK TO s1', 'UPDATE show SET', 'COMMIT']
` }, { title: 'PYTHON', name: "services.py", norun: true, src: `# box_office/services.py: everything that happens at a booking, in one place
@transaction.atomic
def swap(booking_id, new_show_id):
    """Checks in Python, therefore with locks (PostgreSQL, MySQL, Oracle)."""
    booking = Booking.objects.select_for_update().get(pk=booking_id)
    ids = [booking.show_id, new_show_id]
    shows = {s.pk: s for s in Show.objects.filter(pk__in=ids).order_by("pk").select_for_update()}   # fixed order
    old, new = shows[booking.show_id], shows[new_show_id]
    if new.sold >= new.seats: raise SoldOut(new)
    if new.starts <= timezone.now(): raise TooLate(new)
    old.sold -= 1; new.sold += 1
    old.save(update_fields=["sold"]); new.save(update_fields=["sold"])
    booking.show = new; booking.save(update_fields=["show"])
    transaction.on_commit(partial(send_ticket.delay, booking.pk))          # the pk, not the object
    return booking

# A table as a small job queue: each worker takes a different row
def next_job():
    with transaction.atomic():
        job = Job.objects.select_for_update(skip_locked=True).filter(done=False).order_by("pk").first()
        if job: job.run(); job.done = True; job.save(update_fields=["done"])
    return job

# async: the whole block in one synchronous function
async def book_view(request, show_id):
    booking = await sync_to_async(services.book)(show_id, request.POST["name"])
    return JsonResponse({"booking": booking.pk}, status=201)

# box_office/tests.py
class BookTest(TestCase):
    def test_ticket_goes_out_after_the_commit(self):
        with self.captureOnCommitCallbacks(execute=True) as callbacks:
            services.book(self.show.pk, "Ada")
        self.assertEqual(len(callbacks), 1)` }],
  quiz: [["Where does try/except IntegrityError belong?",["Inside the atomic block","Around the atomic block","It is not needed"],1,"The exception must leave the block, so that Django rolls back."],["Two people buy the last seat. Which line is safe?",["if show.free > 0: show.sold += 1; show.save()","filter(pk=7, sold__lt=F('seats')).update(sold=F('sold') + 1)","with atomic(): the first line"],1,"One statement checks and writes. The second person gets 0 rows."],["Which call sends no post_save?",["booking.save()","Booking.objects.create(…)","Booking.objects.bulk_create(…)"],2,"bulk_create, bulk_update and update work without save()."]],
  cheat: ["`with transaction.atomic():` normal end = COMMIT, exception = ROLLBACK. `try` outside. Python objects keep their values.","Nested `atomic` = savepoint. `durable=True` = must be the outermost block.","`transaction.on_commit(partial(task.delay, obj.pk))` for mails, tasks and webhooks.","Lost update: `filter(pk=…, sold__lt=F(\"seats\")).update(sold=F(\"sold\") + 1)`, 0 rows = sold out.","Check in Python: `select_for_update()` within `atomic`; `nowait`, `skip_locked`, `of=(\"self\",)`. Not on SQLite.","Short blocks, no HTTP inside, several locks in the order of the pk. Deadlock: repeat the whole block.","Async: no `atomic`; whole block in `sync_to_async`. Tests: `captureOnCommitCallbacks(execute=True)`.","Signals run within `save()`, and not with `update`, `bulk_create`, `bulk_update`. Better a service."],
}),
/* == end django-transactions == */
/* == django-forms-templates == */
'django-forms-templates': lesson({
  min: 35,
  learn: ["Let a form check, convert and report what a visitor types","Derive a form from a model, and name its fields explicitly","Put each rule in the right place: field, clean, model, constraint","Write templates with inheritance, filters and auto-escaping","Use partials for the pieces that are replaced on the page","Avoid the traps: safe, silent errors, logic in the template"],
  met: ["Input", "Operation", "Result"],
  boxes: [["input","The input","doc","text from outside"],["form","The form","gear","checks and converts"],["model","The model","db","rows and constraints"],["tpl","The template","layers","HTML with gaps"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Never trust the input", h: "What does a visitor really type?", 
      p: ["The theatre's booking form has a name and a number of seats. In the view stands `seats = int(request.POST[\"seats\"])`. That works until somebody writes “two”, leaves the field empty, orders −3 tickets, or sends a request without a browser and adds a field `paid=on` that was never on the page. Each of these cases is an error 500 or something worse. And if you check everything by hand, each view gets twenty lines of `if`.",
          "A **form** in Django is a class that describes the allowed input. It does three things: it **checks**, it **converts** text into real Python values, and it **reports** the errors in such a way that the visitor can correct them, with everything still filled in. What comes out of it is `cleaned_data`, and nothing else gets into your service. For the way back there are **templates**: HTML with gaps, in which Django makes foreign text harmless. Both together are this lesson."],
      c: ["key","Everything from outside is text and may be wrong. A form checks, converts and reports."], on: ["input"], o: {"mem":{"l":"Never trust the input","c":["seats = \"two\", int(request.POST[\"seats\"])","ValueError","500 instead of “Enter a whole number.”"],"hl":[2]}},
      f: [["input","mem","good","ValueError"]], note: "form = BookingForm(request.POST); if form.is_valid(): services.book(**form.cleaned_data)", m: ["seats = \"two\", int(request.POST[\"seats\"])","ValueError","500 instead of “Enter a whole number.”"], hub: [["rest","validation"]] },
    { tag: "THEORY", n: "The life of a form", h: "What happens between GET and POST?", 
      p: ["With a GET you create an empty form, `BookingForm()`, and render it. With a POST you hand over the data, `BookingForm(request.POST)`; the form is now **bound**. `form.is_valid()` starts the check. If it is fine, the values stand in `form.cleaned_data`, converted: `seats` is an `int`, a date is a `date`. If not, `form.errors` contains the messages for each field, and you render the same template with the same form. It shows the messages and keeps what was typed.",
          "The whole view is nine lines and always looks alike: bound or empty, `is_valid`, call the service, redirect, otherwise render. The two frequent mistakes: somebody creates a fresh form in the error case, so that the messages are gone; or files are missing, since `request.FILES` was not handed over and `enctype=\"multipart/form-data\"` does not stand in the form tag. And the values come from `cleaned_data`, never from `request.POST` again."],
      c: ["key","Empty at GET, bound at POST. Valid: `cleaned_data` to the service and redirect. Otherwise render the same form."], on: ["form"], o: {"mem":{"l":"The life of a form","c":["seats = \"two\"","is_valid() is False, form.errors[\"seats\"]","the page again, with message and input"],"hl":[2]}},
      f: [["form","mem","good","is_valid() is False, form.errors[\"seats\"]"]], note: "form = BookingForm(request.POST or None)", m: ["seats = \"two\"","is_valid() is False, form.errors[\"seats\"]","the page again, with message and input"] },
    { tag: "CONCEPT", n: "Fields", h: "What does a field check?", 
      p: ["A field is a type with rules: `IntegerField(min_value=1, max_value=10)`, `CharField(max_length=40)`, `EmailField`, `DateField`, `DecimalField`, `ChoiceField(choices=…)`. `ModelChoiceField(queryset=…)` accepts only rows from this queryset, so it is a protection too: limit it to what this visitor may choose. Each field is compulsory unless you write `required=False`. `CharField` cuts off blanks at both ends by itself. The **widget** is only the appearance: a `CharField` with `Textarea`, a date with `DateInput(attrs={\"type\": \"date\"})`.",
          "The browser helps with `required`, `min` and `max`, which Django writes into the HTML. That is comfort, not security: whoever sends the request with a script does not see these attributes. The check on the server is the one that counts. And one trap of HTML: a checkbox that is not ticked is **not sent at all**. `BooleanField` without `required=False` therefore means “must be ticked”, which is right for the terms and wrong for a newsletter."],
      c: ["key","Field = check and conversion, widget = appearance. What the browser checks is only comfort."], on: ["form"], o: {"mem":{"l":"Fields","c":["BooleanField for “newsletter”, not ticked","the field is compulsory","“This field is required.” → required=False"],"hl":[2]}},
      f: [["form","mem","good","the field is compulsory"]], note: "seats = forms.IntegerField(min_value=1, max_value=10)", m: ["BooleanField for “newsletter”, not ticked","the field is compulsory","“This field is required.” → required=False"] },
    { tag: "THEORY", n: "ModelForm", h: "Do you write every field twice?", 
      p: ["The model already knows that the title has at most 80 characters and that the seats are a number. A **ModelForm** takes this over: `class Meta: model = Show; fields = [\"title\", \"seats\"]`. Lengths, types, choices and `unique` are checked, and `form.save()` creates the row, or changes the one you handed over by `instance=show`. With `save(commit=False)` you get the object without a query, add what does not come from the visitor, and save it yourself; then `form.save_m2m()` for many-to-many.",
          "The list `fields` is a safety matter. `fields = \"__all__\"` opens every column, and also each one that will be added next year: `is_staff`, `price`, `paid`. An attacker only has to add the field to the request. That is called **mass assignment**. So name the fields that this visitor may set. `exclude` has the same weakness, since it forgets new columns. What is not in the form is not touched by `save()`, even if it stands in the request."],
      c: ["key","`fields = [explicit names]`. Whatever is not listed cannot be set from outside."], on: ["model"], o: {"mem":{"l":"ModelForm","c":["POST with title, seats and secret=on; fields = [\"title\", \"seats\"]","secret is ignored","the row keeps secret = False"],"hl":[2]}},
      f: [["model","mem","good","secret is ignored"]], note: "class Meta: model = Show; fields = [\"title\", \"seats\", \"starts\"]", m: ["POST with title, seats and secret=on; fields = [\"title\", \"seats\"]","secret is ignored","the row keeps secret = False"] },
    { tag: "CONCEPT", n: "Where does a rule belong?", h: "Field, clean, model or constraint?", 
      p: ["From small to large. A rule about **one value**: `max_length`, a validator, or `clean_title()`, which must return the value. A rule about **several fields**: `clean()`, there you call `super().clean()` and report by `self.add_error(\"ends\", \"…\")`. In it use `cleaned_data.get(\"starts\")`, since a field that has failed is missing. A rule that holds **always**, whoever writes: into the model, as a constraint. A ModelForm checks constraints before saving and shows their `violation_error_message`.",
          "A rule about the **world**, “is a seat free?”, belongs into the service with its lock, and not into the form. Between check and booking somebody else may be quicker. Of course the form may show early that an evening is sold out, but the decision falls in `services.book()`. If it raises `SoldOut`, the view writes the message into the form: `form.add_error(None, \"Sold out.\")`, and renders it once more. For the visitor it looks like any other error."],
      c: ["key","One value: `clean_<field>`. Several: `clean`. Always: a constraint. The world: the service."], on: ["form"], o: {"mem":{"l":"Where does a rule belong?","c":["the form says “2 free”, meanwhile Ben books","services.book raises SoldOut","form.add_error(None, \"Sold out.\")"],"hl":[2]}},
      f: [["form","mem","good","services.book raises SoldOut"]], note: "def clean(self): data = super().clean(); … self.add_error(\"ends\", \"Ends before it starts.\")", m: ["the form says “2 free”, meanwhile Ben books","services.book raises SoldOut","form.add_error(None, \"Sold out.\")"], hub: [["sql","constraints-keys"]] },
    { tag: "THEORY", n: "The template language", h: "What may a template do?", 
      p: ["`{{ show.title }}` puts a value in. The point tries four things in turn: key of a dictionary, attribute, position in a list, and if the result can be called, it is called without arguments. `{% if %}`, `{% for %}` with `{% empty %}`, `{% url %}`, `{% include %}` are tags. Filters change a value: `{{ show.starts|date:\"D, j M, H:i\" }}`, `{{ seats|pluralize }}`, `{{ text|truncatewords:20 }}`, `{{ note|default:\"–\" }}`. That is about all, and it is meant to be little.",
          "Pages share a frame by **inheritance**. `base.html` contains the head, the navigation and gaps: `{% block content %}{% endblock %}`. Each page begins with `{% extends \"base.html\" %}` and fills the blocks. Small pieces that occur in many pages come in by `{% include \"box_office/_seat.html\" with seat=s only %}`. The folder is `templates/box_office/` within the app, with the name of the app twice, because all apps share one space of names. If two apps have a `list.html`, the first one wins."],
      c: ["key","Values, tags, filters. `extends` for the frame, `include` for pieces. The folder contains the name of the app."], on: ["tpl"], o: {"mem":{"l":"The template language","c":["{% for s in shows %} … {% empty %} no evenings {% endfor %}","shows is empty","“no evenings”"],"hl":[2]}},
      f: [["tpl","mem","good","shows is empty"]], note: "{% extends \"base.html\" %}{% block content %} … {% endblock %}", m: ["{% for s in shows %} … {% empty %} no evenings {% endfor %}","shows is empty","“no evenings”"] },
    { tag: "CONCEPT", n: "Escaping", h: "Why is foreign text harmless?", 
      p: ["Ben writes into the field “name”: `<script>steal()</script>`. If this text stood in the page as it is, the browser of every visitor would execute it. That is **cross-site scripting**. Django escapes every value: `<` becomes `&lt;`, and the page shows the text instead of running it. You need to do nothing for this. It ends where you switch it off: `{{ text|safe }}`, `mark_safe(…)` or `{% autoescape off %}`. A text that a human being has typed must never go through there.",
          "If you build HTML in Python, use `format_html(\"<b>{}</b>\", name)`: it escapes the values and leaves the frame. Data for JavaScript go into the page by `{{ data|json_script:\"show-data\" }}`, not by writing `{{ }}` between script tags, since other rules hold there. Attributes always in quotation marks. As a second wall Django 6.0 brings a **Content Security Policy**: `SECURE_CSP` in the settings and a middleware, and the browser runs only scripts that you have allowed."],
      c: ["key","Django escapes everything. `safe` only for text that you have written yourself."], on: ["tpl"], o: {"mem":{"l":"Escaping","c":["name = <script>…, {{ name }}","&lt;script&gt;","the text is shown, not run"],"hl":[2]}},
      f: [["tpl","mem","good","&lt;script&gt;"]], note: "format_html(\"<b>{}</b>\", booking.name)", m: ["name = <script>…, {{ name }}","&lt;script&gt;","the text is shown, not run"], hub: [["rest","injection"]] },
    { tag: "CONCEPT", n: "Rendering a form", h: "How does the form get onto the page?", 
      p: ["`{{ form }}` writes all fields, with label, help text and messages. For the first version that is enough. Later you want to arrange them, and since Django 5.0 a field has a method for it: `{{ form.name.as_field_group }}` writes label, messages, help text and widget of one field together. How that looks is decided by one template, `django/forms/field.html`, which you can replace for the whole project. So the arrangement stands in the page and the appearance in one place. Never write `<input>` by hand: name, value, `maxlength` and the connection to the error message would be missing.",
          "Around it you write yourself: `<form method=\"post\">`, `{% csrf_token %}`, the button. Without the token the answer to a POST is 403, for a foreign page could send the form in the name of your visitor. Errors that belong to no field, from `clean()` or a constraint, are in `form.non_field_errors`; if you arrange the fields yourself, do not forget them, otherwise the page comes back without any explanation. Several equal forms at once, such as five guests, are a **formset**."],
      c: ["key","`as_field_group` per field, one template for the look. `{% csrf_token %}` and `non_field_errors` by hand."], on: ["tpl"], o: {"mem":{"l":"Rendering a form","c":["fields arranged by hand, clean() reports an error","non_field_errors is missing in the template","the page comes back without a word"],"hl":[2]}},
      f: [["tpl","mem","good","non_field_errors is missing in the template"]], note: "<form method=\"post\">{% csrf_token %}{{ form.non_field_errors }}{{ form.name.as_field_group }}…", m: ["fields arranged by hand, clean() reports an error","non_field_errors is missing in the template","the page comes back without a word"] },
    { tag: "VERSION", n: "Partials", h: "How do you replace only one row?", v: "Django 6.0", 
      p: ["Somebody presses “book”, and only the row with the free seats should change, not the whole page. Libraries such as htmx fetch a piece of HTML for this and put it in. Until now this piece needed a file of its own, away from the page it belongs to. Since Django 6.0 there are **partials**: `{% partialdef seats inline %} … {% endpartialdef %}` gives a piece of a template a name. With `inline` it is also shown right there. `{% partial seats %}` shows it once more elsewhere.",
          "The point is the third way: `render(request, \"box_office/show.html#seats\", context)` renders **only** this piece. So the view for the whole page and the view for the row use the same lines, and they cannot drift apart. No separate files, no JSON, no second description of the HTML in JavaScript. For many pages with a little movement that is enough, and a large front end is not needed. Before 6.0 the package django-template-partials did the same."],
      c: ["key","`{% partialdef name %}` names a piece, `\"page.html#name\"` renders it alone."], on: ["tpl"], o: {"mem":{"l":"Partials","c":["hx-post to /shows/7/book/","render(request, \"show.html#seats\", …)","one row of HTML is exchanged"],"hl":[2]}},
      f: [["tpl","mem","good","render(request, \"show.html#seats\", …)"]], note: "{% partialdef seats inline %}<b>{{ show.free }} free</b>{% endpartialdef %}", m: ["hx-post to /shows/7/book/","render(request, \"show.html#seats\", …)","one row of HTML is exchanged"] },
    { tag: "PROBLEM", n: "Silent errors", h: "Why is the place empty?", 
      p: ["You have written `{{ show.tilte }}`, and the page shows nothing. No error, no line in the log. In templates a missing name is an **empty text**. The same with `{% if show.sold_out %}` when the attribute is called `is_sold_out`: the condition is simply false, and the warning never appears. That is meant to keep a page alive, but it hides typing errors for months. `{% include %}` of a missing template, however, does raise an error, and so does an unknown filter.",
          "What helps: tests that look for the important text with `assertContains`, not only for status 200. During development `string_if_invalid` in the options of the templates, for instance `\"!! %s !!\"`, shows the places; not in production, as the admin relies on the silence. Look at the page with an empty list, with one row and with a very long title. And give a value a default only if its absence is normal, otherwise you hide the next error."],
      c: ["warn","A missing name in a template is an empty text, a wrong condition is false. Test for the content."], bad: ["tpl"], o: {"mem":{"l":"Silent errors","c":["{{ show.tilte }}","\"\"","the page has status 200 and no title"],"hl":[2]}},
      f: [["tpl","mem","bad","\"\""]], note: "self.assertContains(response, \"Hamlet\")", m: ["{{ show.tilte }}","\"\"","the page has status 200 and no title"] },
    { tag: "PROBLEM", n: "Logic in the template", h: "How much may stand in there?", 
      p: ["A template can call methods without arguments, loop and compare. So over time things creep in: `{% if user.is_staff or show.customer == user and not show.is_over %}`, in three pages, each a little different. Rules in the template cannot be tested alone, they are easily forgotten, and each `{{ show.bookings.count }}` in a loop is a query. If a rule has a name, it belongs into Python: `show.can_be_changed_by(user)`, calculated in the view and handed over.",
          "For your own small conversions there are **filters** and **tags** in `templatetags/box_office.py`: `@register.filter def euro(value)`, or `@register.simple_tag` with several arguments. Load them by `{% load box_office %}`. They are ordinary functions and easily tested. Methods that change something get `alters_data = True`, then a template cannot call them by accident; `delete` and `save` of the models have it already. And if you prefer more freedom, Django can also use Jinja2, but the admin remains with its own language."],
      c: ["warn","Rules belong into Python, with a name. The template asks only for the result."], bad: ["tpl"], o: {"mem":{"l":"Logic in the template","c":["the same condition in three templates","one is forgotten at the change","show.can_be_changed_by(user) in one place"],"hl":[2]}},
      f: [["tpl","mem","bad","one is forgotten at the change"]], note: "@register.filter def euro(value): return f\"{value:.2f} €\"", m: ["the same condition in three templates","one is forgotten at the change","show.can_be_changed_by(user) in one place"] },
    { tag: "TRADE-OFF", n: "Which tool?", h: "Templates, a form, or a JavaScript front end?", 
      p: ["Take Django **forms** wherever text comes from outside, even without HTML: an import from CSV, the parameters of a search, `SearchForm(request.GET)`. They check and convert just as well there. For JSON with nested data the serializers of the REST framework or Pydantic are better suited, and they come in the second Django module. Take **templates** if the page mostly shows and has a few forms: it is quick, search engines read it, and there is only one application to operate.",
          "With partials and htmx you also get by for lists that filter themselves, for buttons without a reload, for dialogs. A front end in React or Vue is worth it if the page is rather a program: a seating plan that several people draw on, an editor, much state in the browser. The price is a second project with its own checks, its own build and an API between them. Many teams begin there and would have been finished with templates. You can also mix, one page at a time."],
      c: ["key","Forms for every input from outside. Templates by default, a JavaScript front end when the page is a program."], on: ["tpl"], o: {"mem":{"l":"Which tool?","c":["a search with 4 filters","SearchForm(request.GET) + \"list.html#rows\"","no JavaScript project needed"],"hl":[2]}},
      f: [["tpl","mem","good","SearchForm(request.GET) + \"list.html#rows\""]], note: "form = SearchForm(request.GET); if form.is_valid(): shows = shows.filter(…)", m: ["a search with 4 filters","SearchForm(request.GET) + \"list.html#rows\"","no JavaScript project needed"] },
    { tag: "RECAP", n: "From text to row and back", h: "What do you take along?", 
      p: ["A form is bound to the data, `is_valid()` checks, `cleaned_data` contains real values, and in the error case the same form is rendered again. A ModelForm takes types and constraints from the model, with an explicit list of fields. Rules about the world remain in the service. Templates inherit from a frame, escape everything, and swallow typing errors, so tests look for content. Partials render a piece of a page alone.",
          "The visitors of the Lantern Theatre can now book: the form checks name and seats, the service decides, the page answers, and foreign text stays text. What is missing is the other side. Somebody in the office wants to enter new plays, correct a booking and search for a name on the phone. For this you will not write a single form of your own. The admin does it, and the last lesson shows how far it goes and where it ends."],
      c: ["key","Text → form → cleaned_data → service → template. Escaped by default."], on: ["form"], o: {"mem":{"l":"From text to row and back","c":["“ hamlet ”, “10”","strip, int, clean, constraints","Show(title=\"Hamlet\", seats=10)"],"hl":[2]}},
      f: [["form","mem","good","strip, int, clean, constraints"]], note: "form.is_valid() and services.book(show.pk, **form.cleaned_data)", m: ["“ hamlet ”, “10”","strip, int, clean, constraints","Show(title=\"Hamlet\", seats=10)"],
      table: [["A rule about","Belongs into","Example"],["one value","field, clean_<name>","1 to 10 seats"],["several fields","clean()","ends after starts"],["always, whoever writes","constraint of the model","sold ≤ seats"],["the world right now","service","is a seat free?"],["the appearance","widget, field template","date picker"]] },
  ],
  code: { title: 'PYTHON', name: "booking_form.py", lib: "Django 6.1", src: `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates"}])
django.setup()
from django.db import connection, models
from django import forms
from django.core.exceptions import ImproperlyConfigured
from django.db.models import F, Q

class Show(models.Model):
    title = models.CharField(max_length=12)
    seats = models.PositiveIntegerField()
    sold = models.PositiveIntegerField(default=0)
    secret = models.BooleanField(default=False)
    class Meta: constraints = [models.CheckConstraint(condition=Q(sold__lte=F("seats")), name="not_oversold",
                                                      violation_error_message="More sold than there are seats.")]
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
class ShowForm(forms.ModelForm):
    class Meta: model, fields = Show, ["title", "seats", "sold"]      # secret is not in the list
    def clean_title(self):                                            # one value: must return it
        title = self.cleaned_data["title"].title()
        if title == "Macbeth": raise forms.ValidationError("Nobody says this name in a theatre.")
        return title
    def clean(self):                                                  # several fields
        data = super().clean()
        if data.get("title") == "Hamlet" and data.get("seats", 50) < 50: self.add_error("seats", "Hamlet needs at least 50.")
        return data

def send(**data):
    form = ShowForm(data)
    if form.is_valid(): print("valid  ", form.cleaned_data, "→ secret:", form.save().secret)
    else: print("invalid", {k: v[0] for k, v in form.errors.items()})

send(title="  hamlet ", seats="100", sold="0", secret="on")
send(title="", seats="two", sold="0")
send(title="macbeth", seats="-5", sold="0")
send(title="The Tempest in full length", seats="10", sold="0")
send(title="hamlet", seats="10", sold="0")
send(title="faust", seats="10", sold="11")

show = Show.objects.get()
form = ShowForm({"title": "Hamlet", "seats": "120", "sold": "0"}, instance=show)
print("changed:", form.changed_data, "| rows:", (form.save(), Show.objects.count())[1], "| seats:", Show.objects.get().seats)

class GuestForm(forms.Form):                                          # without a model
    name = forms.CharField(max_length=20)
    seats = forms.IntegerField(min_value=1, max_value=10, initial=2)
    day = forms.DateField()
    newsletter = forms.BooleanField(required=False)
form = GuestForm({"name": " Ada ", "seats": "3", "day": "2027-01-15"})
print(form.is_valid(), form.cleaned_data)
print(GuestForm()["seats"])
try:
    class Careless(forms.ModelForm):
        class Meta: model = Show
except ImproperlyConfigured as e: print("ImproperlyConfigured:", str(e)[:52], "…")`, out: `valid   {'title': 'Hamlet', 'seats': 100, 'sold': 0} → secret: False
invalid {'title': 'This field is required.', 'seats': 'Enter a whole number.'}
invalid {'title': 'Nobody says this name in a theatre.', 'seats': 'Ensure this value is greater than or equal to 0.'}
invalid {'title': 'Ensure this value has at most 12 characters (it has 26).'}
invalid {'seats': 'Hamlet needs at least 50.'}
invalid {'__all__': 'More sold than there are seats.'}
changed: ['seats'] | rows: 1 | seats: 120
True {'name': 'Ada', 'seats': 3, 'day': datetime.date(2027, 1, 15), 'newsletter': False}
<input type="number" name="seats" value="2" min="1" max="10" required id="id_seats">
ImproperlyConfigured: Creating a ModelForm without either the 'fields' att …
` },
  codes: [{ title: 'PYTHON', name: "templates.py", lib: "Django 6.1", src: `import django
from types import SimpleNamespace as Obj
from django.conf import settings
from django.template import Library, TemplateDoesNotExist, engines
from django.template.loader import render_to_string
from django.utils.html import format_html

PAGES = {
    "base.html": "<h1>{% block title %}Lantern{% endblock %}</h1>{% block content %}{% endblock %}",
    "show.html": """{% extends "base.html" %}{% load theatre %}{% block title %}{{ block.super }}: {{ show.title }}{% endblock %}
{% block content %}{% partialdef seats inline %}<b id="seats">{{ show.free }} seat{{ show.free|pluralize }} free</b>{% endpartialdef %}
{{ show.price|euro }}, {{ show.note|default:"no note" }}
{% for b in bookings %}{{ forloop.counter }}. {{ b.name }}
{% empty %}no bookings
{% endfor %}{% endblock %}""",
}
register = Library()
@register.filter
def euro(value): return f"{value:.2f} €"

settings.configure(TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates", "OPTIONS": {
    "loaders": [("django.template.loaders.locmem.Loader", PAGES)], "libraries": {"theatre": __name__}}}])
django.setup()

show = Obj(title="Hamlet & Co", free=1, price=20)
print(render_to_string("show.html", {"show": show, "bookings": [{"name": "Ada"}, {"name": "<script>steal()</script>"}]}))
print("only the piece: ", render_to_string("show.html#seats", {"show": Obj(free=0)}))

def quick(text, **values): return engines["django"].from_string(text).render(values)
print("typing error:   ", repr(quick("{{ show.tilte }}{% if show.sold_uot %}sold out{% endif %}", show=show)))
print("dict, list, call:", quick("{{ d.a }} {{ l.1 }} {{ name.upper }}", d={"a": 1}, l=[5, 6], name="ada"))
print("safe is not safe:", quick("{{ name|safe }}", name="<b>Ben</b>"), "| format_html:", format_html("<b>{}</b>", "<Ben>"))
print(quick("{{ d|json_script:'show' }}", d={"title": "</script>"}))
try: render_to_string("shwo.html")
except TemplateDoesNotExist as e: print("TemplateDoesNotExist:", e)`, out: `<h1>Lantern: Hamlet &amp; Co</h1><b id="seats">1 seat free</b>
20.00 €, no note
1. Ada
2. &lt;script&gt;steal()&lt;/script&gt;

only the piece:  <b id="seats">0 seats free</b>
typing error:    ''
dict, list, call: 1 6 ADA
safe is not safe: <b>Ben</b> | format_html: <b>&lt;Ben&gt;</b>
<script id="show" type="application/json">{"title": "\\u003C/script\\u003E"}</script>
TemplateDoesNotExist: shwo.html
` }, { title: 'PYTHON', name: "mini_forms.py", src: `# A form and a template engine by hand (standard library, runs in the browser)
import re
from html import escape

class Error(Exception): pass
class Field:
    def __init__(self, required=True): self.required = required
    def convert(self, text): return text
    def clean(self, text):
        text = (text or "").strip()
        if not text:
            if self.required: raise Error("This field is required.")
            return None
        return self.convert(text)
class Text(Field):
    def __init__(self, longest, **kw): super().__init__(**kw); self.longest = longest
    def convert(self, text):
        if len(text) > self.longest: raise Error(f"At most {self.longest} characters.")
        return text
class Whole(Field):
    def __init__(self, low, high, **kw): super().__init__(**kw); self.low, self.high = low, high
    def convert(self, text):
        try: n = int(text)
        except ValueError: raise Error("Enter a whole number.") from None
        if not self.low <= n <= self.high: raise Error(f"Between {self.low} and {self.high}.")
        return n

class Form:
    def __init_subclass__(cls): cls.fields = {k: v for k, v in vars(cls).items() if isinstance(v, Field)}
    def __init__(self, data): self.data, self.errors, self.cleaned = data, {}, {}
    def is_valid(self):
        for name, field in self.fields.items():
            try:
                self.cleaned[name] = field.clean(self.data.get(name))
                if check := getattr(self, f"clean_{name}", None): self.cleaned[name] = check(self.cleaned[name])
            except Error as e: self.errors[name] = str(e); self.cleaned.pop(name, None)
        return not self.errors

def look_up(path, values):
    for part in path.split("."):                                         # a missing name is an empty text
        values = values.get(part, "") if isinstance(values, dict) else getattr(values, part, "")
    return values
def render(template, **values):
    def loop(m): return "".join(render(m[3], **values, **{m[1]: v}) for v in look_up(m[2], values))
    template = re.sub(r"{% for (\\w+) in ([\\w.]+) %}(.*?){% endfor %}", loop, template, flags=re.S)
    return re.sub(r"{{ ([\\w.]+)(\\|safe)? }}", lambda m: (str if m[2] else escape)(str(look_up(m[1], values))), template)

class Booking(Form):
    name, seats, note = Text(12), Whole(1, 10), Text(40, required=False)
    def clean_name(self, name): return name.title()

for data in ({"name": " ada ", "seats": "2", "paid": "on"}, {"name": "", "seats": "two"}, {"name": "Ben the Magnificent", "seats": "99"}):
    form = Booking(data)
    print("valid" if form.is_valid() else "invalid", form.cleaned, form.errors)
print(render("<ul>{% for b in bookings %}<li>{{ b.name }}: {{ b.seats }}{{ b.tilte }}</li>{% endfor %}</ul>", bookings=[{"name": "<Ada>", "seats": 2}, {"name": "Ben", "seats": 1}]))`, out: `valid {'name': 'Ada', 'seats': 2, 'note': None} {}
invalid {'note': None} {'name': 'This field is required.', 'seats': 'Enter a whole number.'}
invalid {'note': None} {'name': 'At most 12 characters.', 'seats': 'Between 1 and 10.'}
<ul><li>&lt;Ada&gt;: 2</li><li>Ben: 1</li></ul>
` }, { title: 'PYTHON', name: "book_show.py", norun: true, src: `# box_office/forms.py
class BookingForm(forms.Form):
    seats = forms.IntegerField(min_value=1, max_value=10, initial=2)
    note = forms.CharField(max_length=200, required=False, widget=forms.Textarea(attrs={"rows": 2}))

# box_office/views.py: one view for the page and for the piece (htmx sends the header HX-Request)
@login_required
def show_detail(request, pk):
    show = get_object_or_404(Show.objects.for_programme(), pk=pk)
    form = BookingForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        try:
            booking = services.book(show.pk, customer=request.user, **form.cleaned_data)
        except SoldOut:
            form.add_error(None, "Not enough seats are left.")            # looks like any other error
        else:
            return redirect(booking)
    piece = "#booking" if request.headers.get("HX-Request") else ""
    return render(request, f"box_office/show_detail.html{piece}", {"show": show, "form": form})

# templates/box_office/show_detail.html
"""
{% extends "base.html" %}
{% block content %}
  <h1>{{ show.play.title }}</h1>
  <p>{{ show.starts|date:"l, j F, H:i" }}, {{ show.room.name }}</p>
  {% partialdef booking inline %}
    <form method="post" hx-post="{% url 'box_office:show-detail' show.pk %}" hx-swap="outerHTML">
      {% csrf_token %}
      {{ form.non_field_errors }}
      {{ form.seats.as_field_group }}
      {{ form.note.as_field_group }}
      <button>Book</button>
    </form>
  {% endpartialdef %}
{% endblock %}
"""` }],
  quiz: [["is_valid() returned False. What do you render?",["A new, empty form","The same bound form","request.POST"],1,"It contains the messages and what the visitor typed."],["Why not fields = '__all__' in a ModelForm?",["It is slower","Each column, also a future one, can then be set from outside","It does not work with constraints"],1,"Mass assignment: name exactly the fields that this visitor may set."],["{{ show.tilte }} with a typing error. What happens?",["TemplateSyntaxError","An empty text","The name is shown"],1,"Missing names are silent. So test the content of the page."]],
  cheat: ["`form = F(request.POST or None)`; `if form.is_valid():` service with `cleaned_data`, `redirect`; otherwise render the same form.","ModelForm: `Meta.model`, `Meta.fields = [names]`, never `\"__all__\"`; `instance=obj` to change; `save(commit=False)`.","One value: `clean_<field>` (return it!). Several: `clean` + `add_error`. Always: constraint. The world: service.","Checkbox: `BooleanField(required=False)`. Upload: `request.FILES` and `enctype=\"multipart/form-data\"`.","Page: `<form method=\"post\">{% csrf_token %}{{ form.non_field_errors }}{{ form.name.as_field_group }}`.","Templates: `extends`/`block`, `include`, filters; missing names are empty; everything is escaped. `safe` never for foreign text.","Partials (6.0): `{% partialdef x inline %}…{% endpartialdef %}`, `render(request, \"page.html#x\", …)`.","JavaScript data: `{{ data|json_script:\"id\" }}`. HTML in Python: `format_html(\"<b>{}</b>\", name)`."],
}),
/* == end django-forms-templates == */
};
