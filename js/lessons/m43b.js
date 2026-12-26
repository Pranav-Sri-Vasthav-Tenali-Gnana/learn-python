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
/* == django-middleware-security == */
'django-middleware-security': lesson({
  min: 36,
  learn: ["Put the middleware in the right order and say what breaks in the wrong one","Write a middleware of your own that works for sync and async","Explain how the CSRF token works, and repair a 403 without switching it off","Introduce a Content Security Policy in two stages, with nonces","Set hosts, HTTPS and the proxy header without opening a hole","Read the output of check --deploy and decide about each line"],
  met: ["Input", "Operation", "Result"],
  boxes: [["stack","Middleware","layers","one ring around the next"],["csrf","CSRF check","shield","cookie + field + origin"],["head","Headers","lock","CSP, HSTS, frames"],["conf","Settings","gear","hosts, https, secrets"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The page of a stranger", h: "Who sends a request in Ada’s name?", 
      p: ["Ada is logged in at the Lantern Theatre, and in another tab she reads a page with funny cats. In this page hides a form that nobody sees, and a script sends it off: `POST https://lantern.example/bookings/17/cancel/`. The browser sends the request to the theatre, and depending on the settings Ada’s cookie goes along. For the server it looks as if Ada had clicked. No password was stolen, no line of your code was wrong.",
          "Such attacks do not hit a single view but the **whole site**: foreign forms, foreign scripts, foreign frames, forged host names, unencrypted connections. That is why the defence does not stand in the views either. It stands in the middleware, through which every request passes, and in headers that tell the browser what it should refuse. Django brings nearly everything along. You have to know what each part does, in which order it stands, and what you must switch on yourself."],
      c: ["key","Attacks on the whole site are stopped in the middleware and in headers, not in single views."], on: ["csrf"], o: {"mem":{"l":"The page of a stranger","c":["hidden form on cats.example","POST /bookings/17/cancel/ with Ada’s cookie","CsrfViewMiddleware: 403"],"hl":[2]}},
      f: [["csrf","mem","good","POST /bookings/17/cancel/ with Ada’s cookie"]], note: "MIDDLEWARE = […]   # every request passes here, from top to bottom", m: ["hidden form on cats.example","POST /bookings/17/cancel/ with Ada’s cookie","CsrfViewMiddleware: 403"] },
    { tag: "THEORY", n: "The order", h: "Why is it not just a list?", 
      p: ["Each middleware wraps the next one, like the skins of an onion: requests go from top to bottom, responses from bottom to top. So a part may only use what stands **above** it. `AuthenticationMiddleware` needs the session, so `SessionMiddleware` stands before it. `SecurityMiddleware` stands right at the top, since a request without encryption should be redirected before anybody opens a session or asks the database.",
          "On the way back it is the other way round. The one at the top sees the finished response, after all others have worked on it. That is why `GZipMiddleware` stands high up: it must compress last, when nobody changes the text any more. `UpdateCacheMiddleware` stands at the very top and `FetchFromCacheMiddleware` at the very bottom. If a middleware answers by itself, for instance with a redirect or a 403, everything below it, and your view, never runs. The ones above it still get the response."],
      c: ["key","Down with the request, up with the response. Each may rely on what stands above it."], on: ["stack"], o: {"mem":{"l":"The order","c":["AuthenticationMiddleware above SessionMiddleware","request.session does not exist yet","ImproperlyConfigured"],"hl":[2]}},
      f: [["stack","mem","good","request.session does not exist yet"]], note: "Security → Session → Common → Csrf → Authentication → Messages → XFrameOptions", m: ["AuthenticationMiddleware above SessionMiddleware","request.session does not exist yet","ImproperlyConfigured"] },
    { tag: "CONCEPT", n: "One of your own", h: "What does a middleware consist of?", 
      p: ["A function that takes `get_response` and returns a function which takes `request`. The outer part runs **once** at the start, the inner one for each request: before `get_response(request)` you work on the request, after it on the response. A good example is a number for each request: read `X-Request-ID` or make one, hang it on the request, write it into the log and into the response. Then you find all lines that belong together.",
          "Keep it short, since it runs for every request, also for the health check: one query in it is one query everywhere. And think of async. If the server runs with ASGI and your middleware is only synchronous, Django moves the chain to a thread and back, and that costs time at each change. With `@sync_and_async_middleware` you write both variants and choose by `iscoroutinefunction(get_response)`. Exceptions from the view do not arrive as exceptions: Django has already turned them into a response with 404 or 500."],
      c: ["key","Outside once, inside for each request. No queries in it, and both variants for async."], on: ["stack"], o: {"mem":{"l":"One of your own","c":["def number(get_response): … return middleware","before get_response: read, after it: write","X-Request-ID in log and response"],"hl":[2]}},
      f: [["stack","mem","good","before get_response: read, after it: write"]], note: "def number(get_response):  →  def middleware(request): …; response = get_response(request); …; return response", m: ["def number(get_response): … return middleware","before get_response: read, after it: write","X-Request-ID in log and response"] },
    { tag: "THEORY", n: "The CSRF token", h: "How does the server notice the foreign form?", 
      p: ["The foreign page can **send** to the theatre, but it cannot **read** from it. That is what Django uses. The browser has a cookie `csrftoken` with a secret. `{% csrf_token %}` writes the same secret into the form, masked differently each time: 64 characters, half of it a random mask. With a `POST` the middleware takes the mask off and compares form and cookie. The cat page does not know the secret, so it cannot fill in the field, and gets a 403.",
          "In addition Django checks the origin: if the header `Origin` is there, it must be your own host or stand in `CSRF_TRUSTED_ORIGINS`; if it is missing, then with HTTPS the `Referer` must fit. `GET`, `HEAD`, `OPTIONS` and `TRACE` are not checked. From this follows a rule for you: **a GET must never change anything**. A link such as `/bookings/17/cancel/`, called by `<img src=…>`, passes every protection. And `SameSite=Lax` in the session cookie is the second line of defence, not a replacement."],
      c: ["key","The secret is in the cookie and in the form. Foreign pages can send, but not read."], on: ["csrf"], o: {"mem":{"l":"The CSRF token","c":["cookie 32 characters, field 64 characters","take off the mask, compare","equal → on to the view"],"hl":[2]}},
      f: [["csrf","mem","good","take off the mask, compare"]], note: "<form method=\"post\">{% csrf_token %} … </form>", m: ["cookie 32 characters, field 64 characters","take off the mask, compare","equal → on to the view"], hub: [["rest","owasp-api"]] },
    { tag: "PROBLEM", n: "403 again", h: "What do you do instead of @csrf_exempt?", 
      p: ["“CSRF verification failed.” Many then write `@csrf_exempt` above the view, the message is gone, and so is the protection. Look for the cause instead. Token missing in the form: `{% csrf_token %}` forgotten, or `render` called without `request`. `fetch` from JavaScript: send the header `X-CSRFToken` with the value of the cookie. After the login the old token no longer holds, so a form in a second tab fails once; that is intended.",
          "“Origin checking failed” after moving behind a proxy: the browser says `https://`, but Django believes it is `http`, because the proxy speaks to it without encryption. Then `SECURE_PROXY_SSL_HEADER` is missing. For a front end on another domain, enter it in `CSRF_TRUSTED_ORIGINS`, **with** the scheme. `csrf_exempt` is right in just one case: when nobody logs in by cookie there. Webhooks with a signature or an API with tokens in the header are not attackable in this way, since the browser adds nothing by itself."],
      c: ["warn","`csrf_exempt` removes the protection, not the mistake. It is right only where no cookie logs anybody in."], bad: ["csrf"], o: {"mem":{"l":"403 again","c":["fetch(\"/book/\", {method: \"POST\"}) → 403","headers: {\"X-CSRFToken\": value of the cookie}","200"],"hl":[2]}},
      f: [["csrf","mem","bad","headers: {\"X-CSRFToken\": value of the cookie}"]], note: "CSRF_TRUSTED_ORIGINS = [\"https://office.lantern.example\"]", m: ["fetch(\"/book/\", {method: \"POST\"}) → 403","headers: {\"X-CSRFToken\": value of the cookie}","200"] },
    { tag: "THEORY", n: "Content Security Policy", h: "Who says which scripts may run?", v: "Django 6.0", 
      p: ["Suppose a comment with `<script>` gets into your page after all, by a wrong `|safe`. The browser cannot know that this script is not from you. With a **Content Security Policy** you tell it: `script-src 'self'` means that only files from your own domain run. Scripts in the middle of the page and `onclick=\"…\"` are refused. So a hole in the escaping remains a flaw, but no longer becomes a stolen session.",
          "Since version 6.0 this is built in. Enter `ContentSecurityPolicyMiddleware`, and in the settings a dict `SECURE_CSP` with constants from `django.utils.csp.CSP`, since the quotes in `'self'` are part of the value and are easily forgotten. A script of your own in the page needs a **nonce**, a random value per response: `CSP.NONCE` in the policy, the context processor `csp` in the template settings, and `<script {% csp_nonce_attr %}>` in the template (the tag is new in 6.1; in 6.0 you write `nonce=\"{{ csp_nonce }}\"`). A copied-in script does not know the value and stays silent."],
      c: ["key","The policy tells the browser which sources may run. Your own scripts in the page carry a nonce."], on: ["head"], o: {"mem":{"l":"Content Security Policy","c":["SECURE_CSP = {\"script-src\": [CSP.SELF, CSP.NONCE]}","header with 'nonce-FpxaXES…'","a foreign script does not run"],"hl":[2]}},
      f: [["head","mem","good","header with 'nonce-FpxaXES…'"]], note: "from django.utils.csp import CSP", m: ["SECURE_CSP = {\"script-src\": [CSP.SELF, CSP.NONCE]}","header with 'nonce-FpxaXES…'","a foreign script does not run"] },
    { tag: "CASE", n: "In two stages", h: "How do you introduce it without breaking the site?", 
      p: ["If you switch on a strict policy at once, the map, the payment window and the statistics are gone, and you hear of it from customers. Therefore there is a second setting, `SECURE_CSP_REPORT_ONLY`: the browser blocks nothing, but reports every violation, in the console and to an address that you name with `report-uri`. Let it run for one or two weeks, sort the reports, enter the sources that are really needed. Browser extensions cause noise too, that is normal.",
          "Then the policy moves to `SECURE_CSP`. If one page needs more, for instance the one with the payment provider, `@csp_override({...})` replaces the policy for just this view, completely, not only one line of it. Avoid `'unsafe-inline'` for scripts: with it the policy is hardly worth anything. And mind the cache: a nonce holds for one response. If you store the whole page for ten minutes, everybody gets the same nonce, and it is no secret any more."],
      c: ["key","First report only, then enforce. No `unsafe-inline`, and no nonce in cached pages."], on: ["head"], o: {"mem":{"l":"In two stages","c":["strict policy on Monday","the payment window stays empty","first two weeks of SECURE_CSP_REPORT_ONLY"],"hl":[2]}},
      f: [["head","mem","good","the payment window stays empty"]], note: "@csp_override({\"default-src\": [CSP.SELF], \"frame-src\": [\"https://pay.example\"]})", m: ["strict policy on Monday","the payment window stays empty","first two weeks of SECURE_CSP_REPORT_ONLY"] },
    { tag: "CONCEPT", n: "Frames and types", h: "What else do headers forbid?", 
      p: ["**Clickjacking**: a foreign page loads your site into an invisible frame and puts a button below it, “Win a prize”. The visitor clicks the prize and hits “Cancel booking”. `XFrameOptionsMiddleware` sends `X-Frame-Options: DENY`, and the browser refuses to show the page in a frame. If one page is to be embedded, for example a small calendar, `@xframe_options_exempt` stands above just this view. The modern form is `frame-ancestors` in the policy, which can also name single sites.",
          "`SecurityMiddleware` adds three more. `X-Content-Type-Options: nosniff`: the browser must not guess that an uploaded “picture” is really a script. `Referrer-Policy: same-origin`: foreign sites do not learn from which address somebody comes, and in it there may be a token. `Cross-Origin-Opener-Policy: same-origin`: a page opened by a foreign one gets no connection to it. All three are active by default, as long as the middleware is entered. You only have to know them when something does not work because of them."],
      c: ["key","DENY against foreign frames, nosniff against guessing, and few details to foreign sites."], on: ["head"], o: {"mem":{"l":"Frames and types","c":["<iframe src=\"https://lantern.example/…\"> on prize.example","X-Frame-Options: DENY","the frame stays empty"],"hl":[2]}},
      f: [["head","mem","good","X-Frame-Options: DENY"]], note: "@xframe_options_exempt def calendar(request): …", m: ["<iframe src=\"https://lantern.example/…\"> on prize.example","X-Frame-Options: DENY","the frame stays empty"] },
    { tag: "PROBLEM", n: "The Host header", h: "Where does your own address come from?", 
      p: ["`request.build_absolute_uri()` and the reset mail for passwords need the name of your site, and it comes from the header `Host`, thus from the client. An attacker asks for a new password for Ada and sends `Host: evil.example` along. Without a check Ada gets a genuine mail from the theatre with a link to `evil.example`. One click, and the attacker has the token.",
          "`ALLOWED_HOSTS = [\"lantern.example\"]` prevents that: every other name gets 400, as soon as the host is asked for. With a dot in front, `.lantern.example`, all subdomains are included. `[\"*\"]` switches the protection off, and people like to write it when the health check of the load balancer fails, because it calls the server by its IP address. Better set the right `Host` in the health check. Django reads `X-Forwarded-Host` only if you allow it by `USE_X_FORWARDED_HOST`, and then the proxy must overwrite it each time."],
      c: ["warn","The host comes from the client. `ALLOWED_HOSTS = [\"*\"]` lets strangers write your links."], bad: ["conf"], o: {"mem":{"l":"The Host header","c":["Host: evil.example","build_absolute_uri() → https://evil.example/reset/…","with ALLOWED_HOSTS: 400"],"hl":[2]}},
      f: [["conf","mem","bad","build_absolute_uri() → https://evil.example/reset/…"]], note: "ALLOWED_HOSTS = [\"lantern.example\", \"www.lantern.example\"]", m: ["Host: evil.example","build_absolute_uri() → https://evil.example/reset/…","with ALLOWED_HOSTS: 400"] },
    { tag: "CONCEPT", n: "HTTPS everywhere", h: "What is behind the proxy header?", 
      p: ["Four settings belong together. `SECURE_SSL_REDIRECT` sends plain requests to `https`. `SESSION_COOKIE_SECURE` and `CSRF_COOKIE_SECURE` make sure that cookies never travel unencrypted. `SECURE_HSTS_SECONDS` tells the browser: for this long do not even try without encryption. Start with an hour, then a week, then a year. Whoever sets a year at once and then has trouble with the certificate has locked out their visitors, for the browser does not forget it.",
          "Usually the proxy ends the encryption, and Django gets plain HTTP. Then it believes every request is insecure and redirects for ever: the famous loop. `SECURE_PROXY_SSL_HEADER = (\"HTTP_X_FORWARDED_PROTO\", \"https\")` tells it which header to believe. But only if the proxy **always** sets this header itself and deletes one sent by the client. Otherwise anybody can claim to come by HTTPS. If your proxy already redirects, you can leave the redirect to it."],
      c: ["key","Redirect, Secure cookies, HSTS in stages. Trust a proxy header only if the proxy overwrites it."], on: ["conf"], o: {"mem":{"l":"HTTPS everywhere","c":["proxy → Django by http, SECURE_SSL_REDIRECT = True","redirect to https, and again, and again","X-Forwarded-Proto solves it"],"hl":[2]}},
      f: [["conf","mem","good","redirect to https, and again, and again"]], note: "SECURE_PROXY_SSL_HEADER = (\"HTTP_X_FORWARDED_PROTO\", \"https\")", m: ["proxy → Django by http, SECURE_SSL_REDIRECT = True","redirect to https, and again, and again","X-Forwarded-Proto solves it"] },
    { tag: "CONCEPT", n: "The secrets", h: "What hangs on SECRET_KEY?", 
      p: ["With `SECRET_KEY` Django signs: the links for a new password, messages, signed cookies, and the hash in each session. Whoever knows it can forge all of these. If it was ever in Git, it is no longer secret, even if you delete the line. The key comes from the environment or a secret store, and each installation has its own. `DEBUG = True` in production is just as bad: the error page shows source code, settings and SQL to everybody.",
          "How do you change the key without logging everybody out? Put the old one into `SECRET_KEY_FALLBACKS`. New signatures are made with the new key, old ones are still accepted. After the lifetime of the longest signature, for most sites that is the 14 days of the session, take the old one out. If the key was stolen, do **not** do that: then all old signatures must become invalid at once, and everybody logs in again. That is unpleasant, but the only right thing."],
      c: ["key","The key signs links, cookies and sessions. Change it with fallbacks, after a theft without them."], on: ["conf"], o: {"mem":{"l":"The secrets","c":["new SECRET_KEY, old one in SECRET_KEY_FALLBACKS","sessions are checked with both","nobody is logged out"],"hl":[2]}},
      f: [["conf","mem","good","sessions are checked with both"]], note: "SECRET_KEY = os.environ[\"SECRET_KEY\"]; SECRET_KEY_FALLBACKS = [old] if (old := os.environ.get(\"OLD_KEY\")) else []", m: ["new SECRET_KEY, old one in SECRET_KEY_FALLBACKS","sessions are checked with both","nobody is logged out"] },
    { tag: "CASE", n: "check --deploy", h: "What does Django say about your settings?", 
      p: ["`python manage.py check --deploy --settings=config.settings.production` goes through the list by itself: `security.W004` no HSTS, `W008` no redirect, `W009` a weak key, `W012` session cookie without Secure, `W018` DEBUG on, `W020` no hosts. Run it in the pipeline with `--fail-level WARNING`, against the settings of production and not your own. Decide about each line: repair it, or enter it in `SILENCED_SYSTEM_CHECKS` with a comment that says why.",
          "The check reads settings, it does not test the site. It does not see whether the proxy overwrites the header, whether an old view has `csrf_exempt`, or whether `|safe` stands in a template. So search the code for `csrf_exempt`, `mark_safe`, `|safe`, `.raw(` and `.extra(`, look at the real headers with `curl -I`, and keep dependencies up to date. Django publishes security fixes nearly every month; subscribe to the list `django-announce`, and install such a version within days."],
      c: ["key","`check --deploy` in the pipeline, with the settings of production. Give a reason for each silenced line."], on: ["conf"], o: {"mem":{"l":"check --deploy","c":["startproject settings, unchanged","check --deploy","W004, W008, W009, W012, W016, W018, W020"],"hl":[2]}},
      f: [["conf","mem","good","check --deploy"]], note: "python manage.py check --deploy --fail-level WARNING", m: ["startproject settings, unchanged","check --deploy","W004, W008, W009, W012, W016, W018, W020"] },
    { tag: "RECAP", n: "Protected all round", h: "What do you take along?", 
      p: ["The middleware is an onion: down with the request, up with the response, and each part relies on those above it. The CSRF token proves that a form comes from your own page. The Content Security Policy tells the browser which scripts may run, first reported, then enforced. Further headers forbid frames and guessing. Hosts, HTTPS, proxy and key are settings that you decide once and check on every deployment.",
          "Remember for each protection **whom** it stops. CSRF stops foreign forms, escaping and the policy stop foreign scripts, `ALLOWED_HOSTS` stops forged links, HSTS stops the listener in the café. None of them stops a logged-in user who changes a number in the address. That stays the task of your queries, as in the last lesson. The next lesson opens a second door to the theatre: an API, and first of all its serializers."],
      c: ["key","Know whom each protection stops. Order, token, policy, hosts, HTTPS, key, and a check on each deployment."], on: ["stack"], o: {"mem":{"l":"Protected all round","c":["foreign form · foreign script · foreign frame · forged host","CSRF · CSP · DENY · ALLOWED_HOSTS","403 · blocked · empty · 400"],"hl":[2]}},
      f: [["stack","mem","good","CSRF · CSP · DENY · ALLOWED_HOSTS"]], note: "curl -I https://lantern.example/", m: ["foreign form · foreign script · foreign frame · forged host","CSRF · CSP · DENY · ALLOWED_HOSTS","403 · blocked · empty · 400"],
      table: [["Attack","Protection","Typical mistake"],["foreign form","CsrfViewMiddleware + {% csrf_token %}","csrf_exempt, GET that changes data"],["script slipped in","escaping + SECURE_CSP with nonce","'unsafe-inline'"],["invisible frame","X-Frame-Options: DENY","exempt for the whole site"],["forged host in links","ALLOWED_HOSTS","[\"*\"]"],["listening in","redirect, Secure cookies, HSTS","a year of HSTS on the first day"],["“I came by HTTPS”","SECURE_PROXY_SSL_HEADER","proxy does not overwrite it"],["forged signatures","SECRET_KEY from the environment","key in Git"]] },
  ],
  code: { title: 'PYTHON', name: "rings.py", lib: "Django 6.1", src: `# All protections of one site at work: headers, nonce, CSRF token, origin, host, and what check --deploy says
import logging, re
import django
from django.conf import settings
from django.utils.csp import CSP
D = "django.middleware."
settings.configure(SECRET_KEY="k3Zq8vN1xW7bT5mR2cY9pL4hJ6gF0dSa" * 2, ROOT_URLCONF=__name__, ALLOWED_HOSTS=[".lantern.example"],
    MIDDLEWARE=[D + "security.SecurityMiddleware", f"{__name__}.number", D + "csp.ContentSecurityPolicyMiddleware",
                D + "common.CommonMiddleware", D + "csrf.CsrfViewMiddleware", D + "clickjacking.XFrameOptionsMiddleware"],
    SECURE_SSL_REDIRECT=True, SECURE_PROXY_SSL_HEADER=("HTTP_X_FORWARDED_PROTO", "https"), SECURE_HSTS_SECONDS=3600,
    SECURE_CSP={"default-src": [CSP.SELF], "script-src": [CSP.SELF, CSP.NONCE]}, CSRF_TRUSTED_ORIGINS=["https://office.lantern.example"],
    TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates", "OPTIONS": {"context_processors": ["django.template.context_processors.csp"]}}])
def number(get_response):                                             # a middleware of our own
    def middleware(request):
        request.number = request.headers.get("X-Request-ID", "new")
        response = get_response(request)
        response["X-Request-ID"] = request.number
        return response
    return middleware
django.setup(); logging.disable()
from django.core.checks import run_checks
from django.http import HttpResponse
from django.template import engines
from django.test import Client
from django.urls import path

def page(request):
    text = '<script {% csp_nonce_attr %}>seats()</script><form method="post">{% csrf_token %}</form>'
    return HttpResponse(engines["django"].from_string(text).render({}, request))
def book(request): return HttpResponse("booked")
urlpatterns = [path("", page), path("book/", book)]

browser = Client(enforce_csrf_checks=True, headers={"host": "lantern.example"})
r = browser.get("/")
print("http:", r.status_code, r["Location"], "| our middleware ran:", "X-Request-ID" in r)
r = browser.get("/", secure=True, headers={"X-Request-ID": "a7"})
print("https:", r.status_code, "| request", r["X-Request-ID"])
for name in ("Strict-Transport-Security", "X-Frame-Options", "X-Content-Type-Options", "Referrer-Policy"): print("  ", name + ":", r[name])
html, nonce = r.content.decode(), re.search(r"nonce-([\\w-]+)", r["Content-Security-Policy"])[1]
print("   policy:", r["Content-Security-Policy"].replace(nonce, "…"), "| same nonce in the page:", f'nonce="{nonce}"' in html)
print("   next page, same nonce:", nonce in browser.get("/", secure=True)["Content-Security-Policy"])

field, cookie = re.search(r'value="(\\w+)"', html)[1], browser.cookies["csrftoken"].value
print("token: field", len(field), "characters, cookie", len(cookie))
def post(title, data=None, **headers): print(f"   {title}:", browser.post("/book/", data or {}, secure=True, headers=headers).status_code)
own, token = "https://lantern.example", {"csrfmiddlewaretoken": field}
post("own form", token, origin=own)
post("fetch with header", {"seats": 2}, **{"origin": own, "x-csrftoken": cookie})
post("without token", {"seats": 2}, origin=own)
post("from cats.example", token, origin="https://cats.example")
post("trusted origin", token, origin="https://office.lantern.example")
print("host evil.example:", browser.get("/", secure=True, headers={"host": "evil.example"}).status_code)
print("proxy says https:", browser.get("/", headers={"x-forwarded-proto": "https"}).status_code)
print("check --deploy:", [m.id for m in run_checks(tags=["security"], include_deployment_checks=True)])`, out: `http: 301 https://lantern.example/ | our middleware ran: False
https: 200 | request a7
   Strict-Transport-Security: max-age=3600
   X-Frame-Options: DENY
   X-Content-Type-Options: nosniff
   Referrer-Policy: same-origin
   policy: default-src 'self'; script-src 'self' 'nonce-…' | same nonce in the page: True
   next page, same nonce: False
token: field 64 characters, cookie 32
   own form: 200
   fetch with header: 200
   without token: 403
   from cats.example: 403
   trusted origin: 200
host evil.example: 400
proxy says https: 200
check --deploy: ['security.W005', 'security.W021', 'security.W016']
` },
  codes: [{ title: 'PYTHON', name: "mini_rings.py", src: `# An onion of functions, a masked token and a policy (standard library)
import secrets, string
CHARS = string.ascii_letters + string.digits

def shift(text, key, sign): return "".join(CHARS[(CHARS.index(a) + sign * CHARS.index(b)) % len(CHARS)] for a, b in zip(text, key))
def mask(secret):                                                     # looks different each time
    key = "".join(secrets.choice(CHARS) for _ in secret); return key + shift(secret, key, 1)
def unmask(token): half = len(token) // 2; return shift(token[half:], token[:half], -1)

log = []
def trace(name):
    def factory(get_response):
        def middleware(request):
            log.append("↓" + name); response = get_response(request); log.append("↑" + name); return response
        return middleware
    return factory
def hosts(*allowed):
    def factory(get_response): return lambda request: get_response(request) if request["host"] in allowed else {"status": 400}
    return factory
def csrf(get_response):
    def middleware(request):
        if request["method"] not in ("GET", "HEAD", "OPTIONS", "TRACE"):
            if request.get("origin", request["host"]) != request["host"]: return {"status": 403, "why": "origin"}
            token = request.get("token", "")
            if len(token) != 32 or not secrets.compare_digest(unmask(token), request["cookie"]): return {"status": 403, "why": "token"}
        return get_response(request)
    return middleware
def policy(rules):
    def factory(get_response):
        def middleware(request):
            nonce = request["nonce"] = secrets.token_urlsafe(8)
            response = get_response(request)
            response["csp"] = "; ".join(f"{k} {' '.join(v)}" for k, v in rules.items()).replace("NONCE", f"'nonce-{nonce}'")
            return response
        return middleware
    return factory
def build(view, *layers):
    for layer in reversed(layers): view = layer(view)                 # the last one is wrapped first
    return view

def view(request): log.append("view"); return {"status": 200, "nonce": request["nonce"]}
app = build(view, trace("outer"), hosts("lantern"), policy({"script-src": ["'self'", "NONCE"]}), csrf, trace("inner"))
secret = "Q7rT2mZk9LwX4bNc"
get = app({"method": "GET", "host": "lantern"})
print("GET:", get["status"], "|", *log, "| nonce fits:", get["nonce"] in get["csp"]); log.clear()
a, b = mask(secret), mask(secret)
print("two tokens equal:", a == b, "| same secret:", unmask(a) == unmask(b) == secret)
def post(**more): log.clear(); r = app({"method": "POST", "host": "lantern", "cookie": secret, **more}); return r["status"], r.get("why", "ok"), "view" in log
print("own form:", post(token=a))
print("no token:", post())
print("foreign page:", post(token=a, origin="cats"))
print("forged host:", app({"method": "GET", "host": "evil"}), "| log:", *log[-2:])`, out: `GET: 200 | ↓outer ↓inner view ↑inner ↑outer | nonce fits: True
two tokens equal: False | same secret: True
own form: (200, 'ok', True)
no token: (403, 'token', False)
foreign page: (403, 'origin', False)
forged host: {'status': 400} | log: ↓outer ↑outer
` }, { title: 'PYTHON', name: "security_settings.py", norun: true, src: `# config/settings/production.py
import os
from django.utils.csp import CSP

DEBUG = False
SECRET_KEY = os.environ["SECRET_KEY"]
SECRET_KEY_FALLBACKS = [k for k in os.environ.get("OLD_SECRET_KEYS", "").split(",") if k]
ALLOWED_HOSTS = ["lantern.example", "www.lantern.example"]
CSRF_TRUSTED_ORIGINS = ["https://office.lantern.example"]             # with the scheme

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.csp.ContentSecurityPolicyMiddleware",          # Django 6.0
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
SECURE_SSL_REDIRECT = SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = True
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")         # the proxy overwrites this header
SECURE_HSTS_SECONDS = 60 * 60                                         # an hour first, a year at the end
SECURE_CSP_REPORT_ONLY = {                                            # after two weeks: SECURE_CSP
    "default-src": [CSP.SELF],
    "script-src": [CSP.SELF, CSP.NONCE],
    "frame-ancestors": [CSP.NONE],
    "report-uri": "/csp-reports/",
}

# a middleware for sync and async
@sync_and_async_middleware
def number(get_response):
    def begin(request): request.number = request.headers.get("X-Request-ID") or uuid.uuid4().hex
    def end(request, response): response["X-Request-ID"] = request.number; return response
    if iscoroutinefunction(get_response):
        async def middleware(request):
            begin(request); return end(request, await get_response(request))
    else:
        def middleware(request):
            begin(request); return end(request, get_response(request))
    return middleware

# a webhook: no cookie, but a signature, so csrf_exempt is right here
@csrf_exempt
@require_POST
def payment_webhook(request):
    if not valid_signature(request.body, request.headers.get("X-Signature", "")):
        return HttpResponse(status=401)
    ...` }],
  quiz: [["A fetch() with POST gets a 403 from the CSRF check. What do you do?",["@csrf_exempt above the view","Send the value of the cookie csrftoken as the header X-CSRFToken","Turn the POST into a GET"],1,"The token is missing in the request. Exempting the view would remove the protection."],["Behind a proxy the site redirects to https for ever. What is missing?",["SECURE_PROXY_SSL_HEADER","ALLOWED_HOSTS","SECURE_HSTS_SECONDS"],0,"Django sees plain HTTP from the proxy and does not know that the visitor came by HTTPS."],["Why should a page with a CSP nonce not be stored in the cache as a whole?",["Because the header gets too long","Because everybody would get the same nonce, and it would no longer be a secret","Because the browser does not cache scripts"],1,"A nonce holds for exactly one response."]],
  cheat: ["Order: Security, CSP, Session, Common, Csrf, Authentication, Messages, XFrame. Request down, response up.","Own middleware: `def m(get_response): def middleware(request): …; return get_response(request)`. No queries; `@sync_and_async_middleware`.","CSRF: `{% csrf_token %}`, in JavaScript the header `X-CSRFToken`. `CSRF_TRUSTED_ORIGINS` with the scheme. GET never changes anything.","`@csrf_exempt` only where no cookie logs anybody in: webhooks with a signature, APIs with tokens.","CSP (6.0): middleware, `SECURE_CSP = {\"script-src\": [CSP.SELF, CSP.NONCE]}`, context processor `csp`; first `SECURE_CSP_REPORT_ONLY`.","`ALLOWED_HOSTS` never `[\"*\"]`: the host stands in the links of your mails.","HTTPS: `SECURE_SSL_REDIRECT`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`, HSTS in stages, `SECURE_PROXY_SSL_HEADER` only if the proxy overwrites it.","`SECRET_KEY` from the environment, change with `SECRET_KEY_FALLBACKS`. `manage.py check --deploy --fail-level WARNING` in the pipeline."],
}),
/* == end django-middleware-security == */
};
