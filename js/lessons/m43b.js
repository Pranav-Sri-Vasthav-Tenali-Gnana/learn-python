import { lesson } from '../mk.js';

export default {
/* == django-auth == */
'django-auth': lesson({
  min: 36,
  learn: ["Start a project with a user model of your own, and know why this cannot wait","Explain what authenticate, login and the session do on each request","Read a stored password and let old hashes grow stronger by themselves","Write an authentication backend, and know what a missing one costs","Check rights through groups, for tables and for single objects","End sessions on purpose: logout, new password, blocked account"],
  met: ["Input", "Operation", "Result"],
  boxes: [["user","User model","user","e-mail, password, flags"],["back","Backends","shield","who are you? may you?"],["sess","Session","db","a row, found by the cookie"],["perm","Groups & rights","lock","app.action_model"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Ada comes back", h: "How does the theatre know who is asking?", 
      p: ["Ada wants to see her tickets at the Lantern Theatre. She types her e-mail address and her password, and from then on each page greets her by name. But HTTP has no memory: every request arrives alone, without a past. Something must connect the click at ten past eight with the password typed at eight. Django brings all the parts for this in `django.contrib.auth`, and they are among the best tested parts of the framework.",
          "Four parts work together. The **user model** is a table with one row per account. A **backend** answers two questions: who is this, and what may they do? The **session** is a row on the server, and the browser only holds its random key in a cookie. **Permissions** belong to a user or a group. In this lesson we follow one login through all four, first from the inside, then to the places where projects go wrong."],
      c: ["key","User, backend, session, permissions: four parts, one login."], on: ["sess"], o: {"mem":{"l":"Ada comes back","c":["cookie sessionid=bpg44z…","session row → user id 1","request.user is Ada"],"hl":[2]}},
      f: [["sess","mem","good","session row → user id 1"]], note: "request.user   # set by AuthenticationMiddleware, loaded when first used", m: ["cookie sessionid=bpg44z…","session row → user id 1","request.user is Ada"] },
    { tag: "CONCEPT", n: "Your own user model", h: "Why on the very first day?", 
      p: ["Django ships a `User` with `username`, `first_name`, `last_name` and `email`. It fits almost nobody: the theatre wants to log in by e-mail address, and the address must be unique, which it is not in the built-in model. Therefore the documentation advises every new project to have a model of its own, even if it is empty at first: `class User(AbstractUser): pass`, and in the settings `AUTH_USER_MODEL = \"accounts.User\"`. Later you add fields by an ordinary migration.",
          "What if you do it later? Then foreign keys all over the database point to `auth_user`: the history of the admin, the bookings, tables of foreign packages. Changing them means rewriting migrations and copying rows by hand, and that costs days. So: a class of your own **before the first** `migrate`. In your code never import the built-in `User`. Take `settings.AUTH_USER_MODEL` in foreign keys and `get_user_model()` everywhere else, so that both follow the setting."],
      c: ["key","A user model of your own before the first migration, even an empty one."], on: ["user"], o: {"mem":{"l":"Your own user model","c":["class User(AbstractUser): pass on day one","later: one normal migration per field","without it: days of work"],"hl":[2]}},
      f: [["user","mem","good","later: one normal migration per field"]], note: "customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)", m: ["class User(AbstractUser): pass on day one","later: one normal migration per field","without it: days of work"] },
    { tag: "THEORY", n: "Two base classes", h: "AbstractUser or AbstractBaseUser?", 
      p: ["`AbstractUser` is the complete user, only not yet a table: name, e-mail, `is_staff`, `is_active`, groups, everything the admin needs. You add what is missing, and if you want to log in by e-mail you set `username = None`, `email = EmailField(unique=True)`, `USERNAME_FIELD = \"email\"` and `REQUIRED_FIELDS = []`. The manager must then be your own, since `create_user` of the original asks for a username.",
          "`AbstractBaseUser` has only `password` and `last_login`. Everything else is up to you: the field for the login, `is_active`, the manager, and with `PermissionsMixin` the groups and rights. That is more freedom and more work, and the admin needs an adapted `UserAdmin`. For most projects `AbstractUser` is right. And do not load the user table with everything: address, newsletter, preferred seat belong into a **profile** with a `OneToOneField`, because the user row is read on nearly every request."],
      c: ["key","`AbstractUser` for most. `AbstractBaseUser` if hardly anything fits. Profile data in a table of its own."], on: ["user"], o: {"mem":{"l":"Two base classes","c":["log in by e-mail","USERNAME_FIELD = \"email\", unique=True","a manager that needs no username"],"hl":[2]}},
      f: [["user","mem","good","USERNAME_FIELD = \"email\", unique=True"]], note: "class User(AbstractUser): username = None; email = models.EmailField(unique=True); USERNAME_FIELD = \"email\"", m: ["log in by e-mail","USERNAME_FIELD = \"email\", unique=True","a manager that needs no username"] },
    { tag: "THEORY", n: "The stored password", h: "What is in the column password?", 
      p: ["`user.set_password(\"correct horse\")` never stores the word itself. In the column stands a text of four parts, separated by dollar signs: `pbkdf2_sha256$1500000$salt$hash`. The method, the number of rounds, a random salt, the result. Django 6.1 makes 1.5 million rounds, and each version raises the number. `check_password` reads method and rounds out of the text, calculates again and compares in constant time. So old and new hashes can live side by side.",
          "That is also how hashes grow stronger **by themselves**. At a successful login Django has the password in its hands for a moment. If the stored method is not the first one in `PASSWORD_HASHERS`, or has fewer rounds than today, it is hashed anew and saved. You can move to Argon2 in the same way: put `Argon2PasswordHasher` first in the list, install `argon2-cffi`, and leave the old ones below it. If you remove an old one, nobody with such a hash can log in any more."],
      c: ["key","`method$rounds$salt$hash`. A login brings old hashes up to date."], on: ["user"], o: {"mem":{"l":"The stored password","c":["pbkdf2_sha256$1000$… in the table, today 2000 rounds","Ada logs in","pbkdf2_sha256$2000$…"],"hl":[2]}},
      f: [["user","mem","good","Ada logs in"]], note: "PASSWORD_HASHERS = [\".Argon2PasswordHasher\", \".PBKDF2PasswordHasher\"]   # first = new ones, others = still readable", m: ["pbkdf2_sha256$1000$… in the table, today 2000 rounds","Ada logs in","pbkdf2_sha256$2000$…"], hub: [["fast","password-hashing"]] },
    { tag: "CONCEPT", n: "authenticate", h: "What happens before somebody is logged in?", 
      p: ["`authenticate(request, username=…, password=…)` only asks: does this fit? It goes through `AUTHENTICATION_BACKENDS` from top to bottom, and the first backend that returns a user wins. If a backend returns `None`, the next one is asked; if it raises `PermissionDenied`, the search ends at once. The result is a user or `None`, and nothing is stored yet. The keyword is called `username` even if you log in by e-mail, because the form means the `USERNAME_FIELD`.",
          "Two details of `ModelBackend` are worth knowing. If the account does not exist, it still hashes the password once, so that an unknown address takes as long as a wrong password and the clock does not tell who is a customer. And inactive users, `is_active=False`, get `None` as well. Say the same sentence in both cases: “E-mail or password is wrong.” What Django does **not** do is count the attempts. A limit for them you have to add yourself."],
      c: ["key","`authenticate` checks, and stores nothing. It returns a user or `None`."], on: ["back"], o: {"mem":{"l":"authenticate","c":["unknown address, wrong password, blocked account","authenticate(…) → None","one and the same answer"],"hl":[2]}},
      f: [["back","mem","good","authenticate(…) → None"]], note: "user = authenticate(request, username=email, password=password)", m: ["unknown address, wrong password, blocked account","authenticate(…) → None","one and the same answer"] },
    { tag: "THEORY", n: "login and session", h: "What does login() write?", 
      p: ["`login(request, user)` makes the session: a row in `django_session` with a random key, and in it three entries, the id of the user, the path of the backend, and a hash that depends on the password. The browser gets only the key, as the cookie `sessionid`, with `HttpOnly` and `SameSite=Lax`. On the next request the middleware finds the row by the key, and the first access to `request.user` loads the account. If you never touch `request.user`, there is no query.",
          "At the login the key **changes**. What was in the session before, for instance Ada’s basket, stays, but under a new key. Otherwise somebody could plant a session key of their own in Ada’s browser and wait until she logs in: session fixation. If a different account was logged in, the session is emptied completely. The CSRF token is changed too. All this is in `login()`, so never write a user id into the session with your own hands."],
      c: ["key","Three entries on the server, one random key in the browser, and a new key at each login."], on: ["sess"], o: {"mem":{"l":"login and session","c":["anonymous session with cart = [7]","login(request, ada)","new key, cart still there"],"hl":[2]}},
      f: [["sess","mem","good","login(request, ada)"]], note: "request.session → {\"cart\": [7], \"_auth_user_id\": \"1\", \"_auth_user_backend\": \"…\", \"_auth_user_hash\": \"…\"}", m: ["anonymous session with cart = [7]","login(request, ada)","new key, cart still there"] },
    { tag: "CONCEPT", n: "Which store?", h: "Where do the sessions live?", 
      p: ["By default they are in the database, one query per request that uses the session. `cached_db` writes to both and reads from the cache, which suits most larger sites. `cache` alone is the fastest, but if Redis is emptied, everybody is logged out. `signed_cookies` stores everything in the browser: no query, but the content is readable for the user, limited to about 4 KB, and you cannot take it back, since the server remembers nothing.",
          "A session lives for 14 days (`SESSION_COOKIE_AGE`), counted from the last time it was **changed**. Merely reading does not extend it, unless you set `SESSION_SAVE_EVERY_REQUEST`, which writes at every click. If you alter a list inside, as in `request.session[\"cart\"].append(8)`, Django does not notice: assign it anew, or set `request.session.modified = True`. And old rows stay in the table for ever until `manage.py clearsessions` runs, best every night."],
      c: ["key","Database first, `cached_db` when it grows. `clearsessions` every night."], on: ["sess"], o: {"mem":{"l":"Which store?","c":["request.session[\"cart\"].append(8)","nothing was assigned","not saved"],"hl":[2]}},
      f: [["sess","mem","good","nothing was assigned"]], note: "request.session[\"cart\"] = [*request.session.get(\"cart\", []), 8]", m: ["request.session[\"cart\"].append(8)","nothing was assigned","not saved"] },
    { tag: "PROBLEM", n: "The stolen laptop", h: "How do you throw somebody out?", 
      p: ["Ada’s laptop is stolen, and it is still logged in. She changes her password at home. What happens to the thief? With Django: their next request finds the session, but the hash in it no longer fits the new password. The session is emptied, the thief is anonymous. That is the reason for the third entry. It works for every device at once, **including** the one where she has just typed the new password.",
          "For this one device there is `update_session_auth_hash(request, user)`; the built-in view for changing passwords calls it. If you forget it in a view of your own, people are logged out right after changing. A blocked account, `is_active = False`, works at once too, because the backend loads the user on every request and refuses inactive ones. But “log out everywhere” without a new password does not exist: for that you need a table which notes the session keys of each user."],
      c: ["warn","A new password ends all other sessions. Without `update_session_auth_hash` also your own."], bad: ["sess"], o: {"mem":{"l":"The stolen laptop","c":["two devices logged in, ada.set_password(\"…\"); ada.save()","hash in the session ≠ hash of the user","both are anonymous"],"hl":[2]}},
      f: [["sess","mem","bad","hash in the session ≠ hash of the user"]], note: "form.save(); update_session_auth_hash(request, form.user)", m: ["two devices logged in, ada.set_password(\"…\"); ada.save()","hash in the session ≠ hash of the user","both are anonymous"] },
    { tag: "THEORY", n: "Rights and groups", h: "What exactly is a permission?", 
      p: ["A permission is a row: a name such as `box.change_show`, that is app, action, model. For each model `migrate` creates four of them: add, change, delete, view. Your own come into the `Meta` of the model: `permissions = [(\"sell_ticket\", \"Can sell tickets\")]`. A user has those given directly, plus those of all their groups. `user.has_perm(\"box.sell_ticket\")` asks every backend, and one yes is enough. A superuser always gets a yes, even for rights that do not exist, so a typing error is not noticed there.",
          "In views: `@permission_required(\"box.sell_ticket\", raise_exception=True)` or the `PermissionRequiredMixin`; without `raise_exception` somebody who is logged in is sent to the login page again, which is confusing. In templates `{% if perms.box.sell_ticket %}`. Give rights to **groups**, not to people. And note the cache: the rights are read once per user object. If you change them and ask the same object again, it still gives the old answer."],
      c: ["key","`app.action_model`, given to groups. Read once per user object."], on: ["perm"], o: {"mem":{"l":"Rights and groups","c":["user.has_perm(…) → True, then group.permissions.clear()","same object: still True","freshly loaded: False"],"hl":[2]}},
      f: [["perm","mem","good","same object: still True"]], note: "@permission_required(\"box.sell_ticket\", raise_exception=True)", m: ["user.has_perm(…) → True, then group.permissions.clear()","same object: still True","freshly loaded: False"], hub: [["rest","authorization"]] },
    { tag: "PROBLEM", n: "Somebody else’s ticket", h: "What does has_perm not tell you?", 
      p: ["`/tickets/17/` shows ticket 17. Ada changes the address to 18 and sees the ticket of Ben. She is logged in, she may view tickets, all checks were green. A permission holds for the **table**, not for the row. This hole, access to foreign objects by a changed number, is the most frequent one in web applications, and no setting of Django closes it for you.",
          "The best remedy is not a check but a narrower question: `get_object_or_404(request.user.tickets, pk=pk)`. A foreign ticket is then simply not found, and 404 does not reveal that it exists. In generic views it stands in `get_queryset()`. For more complicated rules write a function `can_edit(user, show)` and use it everywhere. `has_perm(perm, obj)` exists, but `ModelBackend` answers `False` for every object; packages such as django-guardian or django-rules fill in this place."],
      c: ["warn","Rights hold for tables. For rows, always start from the user: `request.user.tickets`."], bad: ["perm"], o: {"mem":{"l":"Somebody else’s ticket","c":["/tickets/18/ belongs to Ben","Ticket.objects.get(pk=18): 200","request.user.tickets.get(pk=18): 404"],"hl":[2]}},
      f: [["perm","mem","bad","Ticket.objects.get(pk=18): 200"]], note: "ticket = get_object_or_404(request.user.tickets, pk=pk)", m: ["/tickets/18/ belongs to Ben","Ticket.objects.get(pk=18): 200","request.user.tickets.get(pk=18): 404"] },
    { tag: "CASE", n: "A backend of your own", h: "How do the ushers log in with a code?", 
      p: ["The ushers have no e-mail address but a card with a number. For this you write a class with two methods: `authenticate(self, request, card=None)` returns the user or `None`, and `get_user(self, user_id)` loads them on each later request. Inherit from `BaseBackend`, add it to `AUTHENTICATION_BACKENDS`, and call `authenticate(request, card=\"…\")`. Django passes a call only to those backends whose signature fits the keywords, so the two ways do not disturb one another.",
          "Mistakes that hurt: the backend forgets `is_active`, and blocked people come in by the side door. Or `ModelBackend` is no longer in the list, and suddenly all rights are gone, since it answers `has_perm`. If you remove a backend from the settings, everybody who logged in through it is logged out. For Google, Microsoft or the login of a company do not write anything yourself: django-allauth or mozilla-django-oidc know the protocols, and also bring the second factor."],
      c: ["key","Two methods: `authenticate` and `get_user`. Check `is_active`, and keep `ModelBackend` for the rights."], on: ["back"], o: {"mem":{"l":"A backend of your own","c":["authenticate(request, card=\"A-17\")","ModelBackend does not know card and is skipped","CardBackend → usher"],"hl":[2]}},
      f: [["back","mem","good","ModelBackend does not know card and is skipped"]], note: "AUTHENTICATION_BACKENDS = [\"accounts.backends.CardBackend\", \"django.contrib.auth.backends.ModelBackend\"]", m: ["authenticate(request, card=\"A-17\")","ModelBackend does not know card and is skipped","CardBackend → usher"] },
    { tag: "TRADE-OFF", n: "What to add", h: "What does Django not do for you?", 
      p: ["Django checks new passwords against a list of 20,000 common ones, for length and for similarity with the name, but only if `AUTH_PASSWORD_VALIDATORS` is filled; `startproject` does this with a minimum of 8 characters. Raise it to 12. The reset by e-mail is included: the link is signed, valid for three days, and dies as soon as the password changes. `LoginRequiredMiddleware` turns the rule round: every page needs a login, and exceptions are marked with `@login_not_required`.",
          "Missing are: a limit for attempts (django-axes, or your proxy), a **second factor**, passkeys, registration with a confirmed address, login through others. django-allauth covers the last four. Do not build these yourself, for each has traps that only show up when somebody is looking for them. And decide early whether an app needs tokens instead of cookies. For a website on the same domain the session is simpler and can be withdrawn at any time."],
      c: ["key","Built in: hashing, sessions, reset, validators. To be added: a limit for attempts, second factor, login through others."], on: ["back"], o: {"mem":{"l":"What to add","c":["10,000 guesses for ada@…","Django answers each of them","django-axes blocks after 3"],"hl":[2]}},
      f: [["back","mem","good","Django answers each of them"]], note: "MIDDLEWARE += [\"django.contrib.auth.middleware.LoginRequiredMiddleware\"]   # since Django 5.1", m: ["10,000 guesses for ada@…","Django answers each of them","django-axes blocks after 3"], hub: [["rest","jwt"]] },
    { tag: "RECAP", n: "One login, four parts", h: "What do you take along?", 
      p: ["Start with a user model of your own. The password is stored as method, rounds, salt and hash, and grows stronger at the login. `authenticate` asks the backends, `login` writes the session under a new key, the browser holds only this key. A new password ends all sessions, a blocked account takes effect at once. Rights are given to groups and hold for tables. Rows you limit yourself, by starting from `request.user`.",
          "In an interview you can tell all of this along one request: cookie, session row, hash compared, user loaded, right checked, query limited to the user. Whoever then mentions session fixation, `update_session_auth_hash` and the changed number in the address has shown that they have run it, not only read it. The next lesson looks at the layers around it: the middleware that protects every page, and the headers with which the browser helps."],
      c: ["key","Who are you: backend and session. What may you do: groups. Which rows: your query."], on: ["sess"], o: {"mem":{"l":"One login, four parts","c":["cookie → session → user → right → own rows","each step can say no","302, 403 or 404"],"hl":[2]}},
      f: [["sess","mem","good","each step can say no"]], note: "login: 302 to the form · right missing: 403 · foreign row: 404", m: ["cookie → session → user → right → own rows","each step can say no","302, 403 or 404"],
      table: [["You want","Take","Pay attention"],["log in by e-mail","own User, USERNAME_FIELD = \"email\"","before the first migrate"],["check a password","authenticate(…)","one answer for all failures"],["keep somebody logged in","login(request, user)","never write the id yourself"],["change a password","set_password + update_session_auth_hash","other devices are logged out"],["give rights","groups, permission_required(…, raise_exception=True)","cached per user object"],["protect rows","request.user.tickets","404 instead of 403"],["another way to log in","BaseBackend with two methods","is_active, keep ModelBackend"]] },
  ],
  code: { title: 'PYTHON', name: "box_office_login.py", lib: "Django 6.1", src: `# One login from the inside: own user model, hash upgrade, new session key, rights, thrown out by a new password
import logging
import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig):                                                 # this file is the app
    name, label, path = __name__, "box", "."
    def import_models(self):                                          # in a project: the file models.py
        super().import_models(); global User
        from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
        from django.contrib.auth.models import PermissionsMixin
        from django.db import models
        class UserManager(BaseUserManager):
            def create_user(self, email, password=None, **extra):
                user = self.model(email=self.normalize_email(email).lower(), **extra)
                user.set_password(password); user.save(using=self._db); return user
        class User(AbstractBaseUser, PermissionsMixin):
            email = models.EmailField(unique=True)
            is_active = models.BooleanField(default=True)
            USERNAME_FIELD, objects = "email", UserManager()
C = "django.contrib."
settings.configure(SECRET_KEY="x" * 50, ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], USE_TZ=True, AUTH_USER_MODEL="box.User",
    DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}},
    INSTALLED_APPS=[C + "contenttypes", C + "auth", C + "sessions", f"{__name__}.Box"],
    MIDDLEWARE=[C + "sessions.middleware.SessionMiddleware", C + "auth.middleware.AuthenticationMiddleware"],
    PASSWORD_HASHERS=[C + "auth.hashers.PBKDF2PasswordHasher"])
django.setup(); logging.disable()
from django.contrib.auth import authenticate, login
from django.contrib.auth.decorators import login_required, permission_required
from django.contrib.auth.hashers import PBKDF2PasswordHasher
from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType
from django.db import connection
from django.http import HttpResponse
from django.test import Client
from django.urls import path

def enter(request):
    user = authenticate(request, username=request.POST["email"], password=request.POST["password"])
    if user is None: return HttpResponse("e-mail or password is wrong", status=400)
    login(request, user); return HttpResponse("welcome")
@login_required
def me(request): return HttpResponse(request.user.email)
@permission_required("box.sell_ticket", raise_exception=True)
def sell(request): return HttpResponse("sold")
urlpatterns = [path("login/", enter), path("me/", me), path("sell/", sell)]
with connection.schema_editor() as editor:                            # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)

stored = lambda: User.objects.get(pk=1).password.split("$")[:2]
PBKDF2PasswordHasher.iterations = 1000                                # small numbers for the demo, 6.1 takes 1,500,000
ada = User.objects.create_user("Ada@Lantern.EXAMPLE", "correct horse")
print("account:", ada.email, stored())

laptop, phone = Client(), Client()
form = {"email": "ada@lantern.example", "password": "correct horse"}
print("anonymous:", laptop.get("/me/").status_code, laptop.get("/me/").headers["Location"])
session = laptop.session; session["cart"] = [7]; session.save(); old_key = session.session_key
print("wrong:", laptop.post("/login/", {**form, "password": "nope"}).status_code)
PBKDF2PasswordHasher.iterations = 2000                                # a new version of Django raises the rounds
print("login:", laptop.post("/login/", form).status_code, "| new key:", laptop.session.session_key != old_key, "| cart:", laptop.session["cart"])
print("in the session:", sorted(k for k in laptop.session.keys() if k[0] == "_"))
print("hash after the login:", stored())
phone.post("/login/", form)

print("sell without the right:", laptop.get("/sell/").status_code)
right = Permission.objects.create(codename="sell_ticket", name="Can sell tickets", content_type=ContentType.objects.get_for_model(User))
group = Group.objects.create(name="Box office"); group.permissions.add(right)
ada = User.objects.get(pk=1); ada.groups.add(group)
print("in the group:", laptop.get("/sell/").status_code, ada.has_perm("box.sell_ticket"))
group.permissions.clear()
print("right removed:", laptop.get("/sell/").status_code, "| same object still says", ada.has_perm("box.sell_ticket"))

ada.set_password("new battery staple"); ada.save()
print("after a new password:", laptop.get("/me/").status_code, phone.get("/me/").status_code)
ada.is_active = False; ada.save()
print("blocked:", authenticate(username=ada.email, password="new battery staple"))`, out: `account: ada@lantern.example ['pbkdf2_sha256', '1000']
anonymous: 302 /accounts/login/?next=/me/
wrong: 400
login: 200 | new key: True | cart: [7]
in the session: ['_auth_user_backend', '_auth_user_hash', '_auth_user_id']
hash after the login: ['pbkdf2_sha256', '2000']
sell without the right: 403
in the group: 200 True
right removed: 403 | same object still says True
after a new password: 302 302
blocked: None
` },
  codes: [{ title: 'PYTHON', name: "mini_auth.py", src: `# The same ideas in small: hashes with rounds, backends in a row, sessions that die with the password (standard library)
import hashlib, hmac, secrets

ROUNDS, users, sessions = 1000, {}, {}
def make(password, rounds=None, salt=None):
    rounds, salt = rounds or ROUNDS, salt or secrets.token_hex(8)
    return f"pbkdf2\${rounds}\${salt}\${hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), rounds).hex()}"
def check(password, stored):
    _, rounds, salt, _ = stored.split("$")
    return hmac.compare_digest(make(password, int(rounds), salt), stored)
def fingerprint(user): return hashlib.sha256(user["password"].encode()).hexdigest()

class ModelBackend:
    def authenticate(self, email, password):
        user = users.get(email)
        if user is None: make(password); return None                  # same amount of work for an unknown address
        if not check(password, user["password"]) or not user["active"]: return None
        if int(user["password"].split("$")[1]) < ROUNDS: user["password"] = make(password)      # stronger from now on
        return user
class CardBackend:
    def authenticate(self, card): return next((u for u in users.values() if u.get("card") == card and u["active"]), None)

def authenticate(**credentials):
    for backend in (CardBackend(), ModelBackend()):
        try: user = backend.authenticate(**credentials)
        except TypeError: continue                                    # this backend does not know these keywords
        if user: return user, type(backend).__name__
    return None, None
def login(user, old_key=None):
    data = sessions.pop(old_key, {})                                  # content stays, the key changes
    key = secrets.token_urlsafe(16)
    sessions[key] = {**data, "user": user["email"], "hash": fingerprint(user)}
    return key
def request_user(key):
    data = sessions.get(key, {}); user = users.get(data.get("user"))
    if user and user["active"] and hmac.compare_digest(data["hash"], fingerprint(user)): return user["email"]
    sessions.pop(key, None); return "anonymous"

users["ada"] = {"email": "ada", "password": make("correct horse"), "active": True}
users["usher"] = {"email": "usher", "password": "", "active": True, "card": "A-17"}
sessions["guest"] = {"cart": [7]}
ROUNDS = 3000
user, by = authenticate(email="ada", password="correct horse")
print("found by", by, "| rounds now", user["password"].split("$")[1])
key = login(user, "guest")
print("new key:", key != "guest", "| old one:", request_user("guest"), "| cart:", sessions[key]["cart"])
print("card:", authenticate(card="A-17")[1], "| wrong card:", authenticate(card="B-1"))
print("unknown:", authenticate(email="eve", password="x"), "| wrong:", authenticate(email="ada", password="x"))
phone = login(user)
print("before:", request_user(key), request_user(phone))
users["ada"]["password"] = make("new battery staple")
print("after a new password:", request_user(key), request_user(phone), "| sessions left:", len(sessions))`, out: `found by ModelBackend | rounds now 3000
new key: True | old one: anonymous | cart: [7]
card: CardBackend | wrong card: (None, None)
unknown: (None, None) | wrong: (None, None)
before: ada ada
after a new password: anonymous anonymous | sessions left: 0
` }, { title: 'PYTHON', name: "accounts.py", norun: true, src: `# accounts/models.py: before the first migrate
class UserManager(BaseUserManager):
    use_in_migrations = True
    def create_user(self, email, password=None, **extra):
        user = self.model(email=self.normalize_email(email).lower(), **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user
    def create_superuser(self, email, password=None, **extra):
        return self.create_user(email, password, is_staff=True, is_superuser=True, **extra)

class User(AbstractUser):
    username = None
    email = models.EmailField(unique=True)
    USERNAME_FIELD, REQUIRED_FIELDS = "email", []
    objects = UserManager()

# accounts/backends.py
class CardBackend(BaseBackend):
    def authenticate(self, request, card=None):
        return User.objects.filter(usher__card=card, is_active=True).first() if card else None
    def get_user(self, user_id):
        return User.objects.filter(pk=user_id, is_active=True).first()

# settings.py
AUTH_USER_MODEL = "accounts.User"
AUTHENTICATION_BACKENDS = ["accounts.backends.CardBackend", "django.contrib.auth.backends.ModelBackend"]
SESSION_ENGINE = "django.contrib.sessions.backends.cached_db"
SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = True
P = "django.contrib.auth.password_validation."
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": P + "MinimumLengthValidator", "OPTIONS": {"min_length": 12}},
    {"NAME": P + "CommonPasswordValidator"},
    {"NAME": P + "UserAttributeSimilarityValidator", "OPTIONS": {"user_attributes": ["email"]}}]

# tickets/views.py
@login_required
def ticket(request, pk):
    ticket = get_object_or_404(request.user.tickets.select_related("show__play"), pk=pk)   # foreign ones: 404
    return render(request, "tickets/detail.html", {"ticket": ticket})` }],
  quiz: [["Ada changes her password in a view of yours and is logged out at once. What is missing?",["login_required","update_session_auth_hash(request, user)","SESSION_SAVE_EVERY_REQUEST"],1,"The session contains a hash that depends on the password. It must be renewed for this device."],["Ben opens /tickets/18/, which belongs to Ada, and sees it. Which change is best?",["permission_required('box.view_ticket')","get_object_or_404(request.user.tickets, pk=pk)","A longer number in the address"],1,"A permission holds for the whole table. The query must start from the user."],["Why does login() change the session key?",["So that the row is found faster","Because the old one has expired","So that a key planted before the login is worth nothing"],2,"That is protection against session fixation. The content of the session stays."]],
  cheat: ["First day: `class User(AbstractUser)`, `AUTH_USER_MODEL = \"accounts.User\"`; foreign keys to `settings.AUTH_USER_MODEL`, elsewhere `get_user_model()`.","Password column: `method$rounds$salt$hash`. `set_password` + `save`, never assign it. First hasher in the list = new hashes, upgrade at the login.","`authenticate(request, username=…, password=…)` → user or `None`, stores nothing. `login(request, user)` writes the session under a new key.","Session: `_auth_user_id`, `_auth_user_backend`, `_auth_user_hash`. 14 days, `clearsessions` every night. Lists inside: assign anew.","New password → all sessions end; `update_session_auth_hash(request, user)` keeps this one. `is_active=False` takes effect at once.","Rights: `app.action_model`, to groups, `permission_required(…, raise_exception=True)`; cached per user object; superuser: always yes.","Rows: `get_object_or_404(request.user.tickets, pk=pk)`. Permissions hold only for tables.","Backend: `authenticate` + `get_user`, check `is_active`, keep `ModelBackend`. To add: a limit for attempts, second factor (allauth, axes)."],
}),
/* == end django-auth == */
};
