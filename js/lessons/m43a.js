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
};
