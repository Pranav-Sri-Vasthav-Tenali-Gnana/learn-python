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
};
