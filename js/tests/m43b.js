export default {
/* == django-auth == */
'django-auth': [
  ["m", "When should a project get a user model of its own?", ["As soon as the first extra field is needed","Only if people log in by e-mail","Before the first `migrate`, even if it is empty","After the first release, by a data migration"], 2, "Later all foreign keys point to `auth_user`, and the change is expensive."],
  ["m", "How do you write a foreign key to the user in a model?", ["`ForeignKey(settings.AUTH_USER_MODEL, …)`","`ForeignKey(User, …)` with `User` from `django.contrib.auth.models`","`ForeignKey(request.user, …)`","`ForeignKey(\"user_id\", …)`"], 0, "The setting is followed. In other code take `get_user_model()`."],
  ["m", "Which base class fits most projects that need one more field?", ["`AbstractBaseUser`","`PermissionsMixin`","`models.Model`","`AbstractUser`"], 3, "It has everything the admin needs. `AbstractBaseUser` brings only password and last_login."],
  ["m", "What does `authenticate()` do?", ["It writes the user into the session","It asks the backends and returns a user or `None`","It checks a permission","It sends the cookie"], 1, "Nothing is stored. Only `login()` writes the session."],
  ["m", "What stands in the cookie `sessionid` with the default session store?", ["The id of the user, signed","The content of the session, encrypted","Only a random key","The hash of the password"], 2, "Everything else is in the row on the server."],
  ["m", "Why does `login()` create a new session key?", ["So that a key planted before the login becomes worthless","Because the content is deleted","So that the cookie gets shorter","Because two users may never have the same key"], 0, "Session fixation. The content of an anonymous session stays."],
  ["m", "What happens to Ada’s other devices when she changes her password?", ["Nothing, until the cookie expires","They are logged out after 14 days","They get the new hash by themselves","They are logged out at their next request"], 3, "The hash in the session no longer fits the user."],
  ["m", "What is `update_session_auth_hash(request, user)` for?", ["It hashes the password with more rounds","It keeps the current device logged in after a change of password","It logs out all other devices","It extends the life of the cookie"], 1, "Without it the user is logged out right after changing the password."],
  ["m", "The text `pbkdf2_sha256$1500000$abc$…` stands in the password column. What is `1500000`?", ["The version of Django","The length of the hash","The date of the change","The number of rounds"], 3, "It is stored, so that old hashes can still be checked."],
  ["m", "When does Django replace a hash with too few rounds?", ["When the server starts","During `migrate`","At the next successful login","Every night with `clearsessions`"], 2, "Only then is the password known for a moment."],
  ["m", "You put Argon2 first in `PASSWORD_HASHERS` and delete PBKDF2 from the list. What happens?", ["People with a PBKDF2 hash can no longer log in","All hashes are converted during `migrate`","Nothing, Django recognises the hash anyway","New accounts get both hashes"], 0, "Old methods stay in the list below, so that they can be read."],
  ["m", "`request.session[\"cart\"].append(8)` is lost after the request. Why?", ["Lists are not allowed in sessions","Django notices only assignments to the session itself","The session is read only","The cookie was too large"], 1, "Assign the list anew, or set `request.session.modified = True`."],
  ["m", "Which session store cannot throw anybody out from the server?", ["`db`","`cached_db`","`signed_cookies`","`cache`"], 2, "The data is in the browser, the server remembers nothing."],
  ["m", "What does `clearsessions` do?", ["It logs out all users","It empties the cache","It deletes blocked accounts","It deletes expired rows from the table of sessions"], 3, "Nobody else does it. Let it run every night."],
  ["m", "A user may `box.view_ticket`. Which question does this **not** answer?", ["Whether ticket 18 belongs to them","Whether they may see tickets at all","Whether a group gave them the right","Whether the button in the template is shown"], 0, "Rights hold for a table. Rows are limited by the query."],
  ["m", "Which line protects foreign tickets best?", ["`Ticket.objects.get(pk=pk)`","`if request.user.is_authenticated: …`","`get_object_or_404(request.user.tickets, pk=pk)`","`permission_required(\"box.view_ticket\")`"], 2, "The query starts from the user, and a foreign ticket is not found."],
  ["m", "What does `has_perm(\"box.no_such_right\")` return for a superuser?", ["`False`","`True`","`None`","It raises `ValueError`"], 1, "Superusers skip the check, so a typing error is not noticed."],
  ["m", "Why `raise_exception=True` in `permission_required`?", ["So that the error appears in the log","So that superusers are checked too","So that the check runs before the login","So that somebody who is logged in gets 403 and not the login page"], 3, "Without it they are sent to a login they have already done."],
  ["m", "You add your own backend and remove `ModelBackend` from the settings. What is lost?", ["The rights of users and groups","The sessions table","Hashing of passwords","The admin templates"], 0, "`ModelBackend` is the one that answers `has_perm`."],
  ["m", "Which of these does Django **not** contain?", ["A list of common passwords","A reset by e-mail","A limit for login attempts","`LoginRequiredMiddleware`"], 2, "Take django-axes or limit in the proxy."],
  ["o", `import hashlib
def make(pw, rounds, salt): return f"pbkdf2:{rounds}:{salt}:" + hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), rounds).hex()[:8]
def check(pw, stored):
    _, rounds, salt, _ = stored.split(":")
    return make(pw, int(rounds), salt) == stored
old, new = make("horse", 10, "a"), make("horse", 20, "a")
print(check("horse", old), check("horse", new), old == new)`, ["True False False","False True False","True True True","True True False"], 3, "Method and rounds stand in the text, so old and new hashes can both be checked."],
  ["o", `class A:
    def authenticate(self, card): return {"A-1": "usher"}.get(card)
class B:
    def authenticate(self, email, password): return "ada" if password == "x" else None
def authenticate(**c):
    for b in (A(), B()):
        try: u = b.authenticate(**c)
        except TypeError: continue
        if u: return u
print(authenticate(card="A-1"), authenticate(email="a", password="x"), authenticate(card="Z"))`, ["usher ada None","usher None None","TypeError: unexpected keyword","usher ada usher"], 0, "A backend that does not know the keywords is skipped."],
  ["o", `class User:
    def __init__(self, groups): self.groups = groups
    def has_perm(self, p):
        if not hasattr(self, "_cache"): self._cache = {x for g in self.groups for x in g}
        return p in self._cache
sellers = {"sell"}
u = User([sellers]); first = u.has_perm("sell"); sellers.clear()
print(first, u.has_perm("sell"), User([sellers]).has_perm("sell"))`, ["True False False","True True False","True True True","False False False"], 1, "Rights are read once per user object. A freshly loaded one sees the change."],
  ["o", `sessions = {"k1": {"cart": [7]}}
def login(user, old):
    data = sessions.pop(old, {})
    sessions["k2"] = {**data, "user": user}
login("ada", "k1")
print(sessions, "k1" in sessions)`, ["{'k1': {'cart': [7]}, 'k2': {'user': 'ada'}} True","{'k2': {'user': 'ada'}} False","{'k2': {'cart': [7], 'user': 'ada'}} False","{'k1': {'cart': [7], 'user': 'ada'}} True"], 2, "The content moves to the new key, the old one is worth nothing."],
  ["o", `class Session(dict):
    modified = False
    def __setitem__(self, k, v): super().__setitem__(k, v); self.modified = True
s = Session(cart=[7])
s["cart"].append(8); a = s.modified
s["cart"] = s["cart"] + [9]
print(a, s.modified, s["cart"])`, ["True True [7, 8, 9]","False False [7, 8, 9]","False True [7, 9]","False True [7, 8, 9]"], 3, "`append` changes the list, not the session. Only the assignment is noticed."],
  ["o", `tickets = {17: "ada", 18: "ben"}
def view(user, pk, own=True):
    rows = {k: v for k, v in tickets.items() if v == user} if own else tickets
    return 200 if pk in rows else 404
print(view("ada", 18, own=False), view("ada", 18), view("ada", 17), view("ada", 99))`, ["200 404 200 404","200 403 200 404","404 404 200 404","200 404 404 404"], 0, "With the narrower query a foreign ticket looks exactly like one that does not exist."],
  ["o", `import hashlib
def mark(pw): return hashlib.sha256(pw.encode()).hexdigest()[:6]
user = {"pw": "one"}
devices = {"laptop": mark("one"), "phone": mark("one")}
user["pw"] = "two"
devices["phone"] = mark(user["pw"])      # update_session_auth_hash
print([d for d, m in devices.items() if m == mark(user["pw"])])`, ["['laptop', 'phone']","[]","['phone']","['laptop']"], 2, "Only the device whose mark was renewed stays logged in."],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=["django.contrib.contenttypes", "django.contrib.auth", f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
User.objects.create_user("ada", password="correct horse")
User.objects.create_user("ben", password="correct horse", is_active=False)
found = [authenticate(username=n, password=p) for n, p in (("ada", "correct horse"), ("ada", "x"), ("ben", "correct horse"), ("eve", "x"))]
print([u and u.username for u in found])`, ["['ada', None, 'ben', None]","['ada', None, None, None]","['ada', False, False, False]","['ada', 'ada', None, None]"], 1, "ModelBackend refuses inactive accounts, and all failures look alike.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=["django.contrib.contenttypes", "django.contrib.auth", f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.contrib.auth.models import User
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
u = User(username="ada"); u.password = "horse"; raw = u.check_password("horse")
u.set_password("horse")
v = User.objects.create_user("guest")
print(raw, u.check_password("horse"), v.has_usable_password(), v.check_password(""))`, ["True True False True","False True True True","False True False False","True True True False"], 2, "A word assigned directly is no hash. An account without a password cannot log in by password.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=["django.contrib.contenttypes", "django.contrib.auth", f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, AUTH_PASSWORD_VALIDATORS=[{"NAME": "django.contrib.auth.password_validation." + v} for v in ("MinimumLengthValidator", "NumericPasswordValidator")])
django.setup()
from django.db import connection, models
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
def count(pw):
    try: validate_password(pw); return 0
    except ValidationError as e: return len(e.messages)
print(count("1234"), count("12345678"), count("horse"), count("horse-battery"))`, ["2 1 1 0","1 1 1 0","2 1 0 0","1 0 1 0"], 0, "All validators run, and all messages are collected. The default minimum is 8 characters.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=["django.contrib.contenttypes", "django.contrib.auth", f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models
from django.contrib.auth.models import AnonymousUser, User
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
a, u = AnonymousUser(), User.objects.create_user("ada")
print(a.is_authenticated, bool(a), a.pk, u.is_authenticated, a.has_perm("box.x"))`, ["False False None True False","False True 0 False False","True True None True False","False True None True False"], 3, "`if request.user:` is always true. Ask for `is_authenticated`.", {"lib":"Django 6.1"}],
  ["o", `def views(user):
    if not user.get("in"): return 302
    if "sell" not in user.get("rights", ()): return 403
    return 200 if user.get("own") else 404
print([views(u) for u in ({}, {"in": 1}, {"in": 1, "rights": ["sell"]}, {"in": 1, "rights": ["sell"], "own": 1})])`, ["[403, 403, 404, 200]","[302, 403, 404, 200]","[302, 302, 403, 200]","[302, 404, 403, 200]"], 1, "Not logged in: to the form. No right: 403. Not your row: 404."],
  ["t", "What happens in Django between the login form and request.user on the next page?", "The view calls authenticate, which asks each backend; ModelBackend finds the account, compares the hash and refuses inactive users. login then writes the user id, the path of the backend and a hash derived from the password into the session, under a new key, and the browser receives this key in the cookie sessionid. On the next request SessionMiddleware reads the key, AuthenticationMiddleware makes request.user a lazy object. At the first access the session row and the user are loaded and the hash is compared."],
  ["t", "Why does the documentation recommend a custom user model for every new project?", "Because it is cheap at the beginning and expensive later. An empty class that inherits from AbstractUser costs one line and one setting. If the project later needs a login by e-mail or an additional column, that is an ordinary migration. Without it all foreign keys, including those of the admin and foreign packages, refer to auth_user, and the change means rewriting migrations and moving data by hand. In the code I refer to settings.AUTH_USER_MODEL and get_user_model."],
  ["t", "How does Django move all users to a stronger password hash?", "The stored text contains method, rounds and salt, so every hash can be checked by itself. The first entry in PASSWORD_HASHERS is used for new hashes, the others can still be read. At a successful login Django knows the password for a moment, sees that method or number of rounds are out of date and stores a new hash. People who never log in keep the old one; if that is too weak, one can wrap the old hashes in the new method by a data migration, or force a reset."],
  ["t", "A user reports that they are logged out after each change of password. Explain and repair.", "The session contains a hash that is derived from the password field. After the change it no longer fits, so at the next request Django empties the session. That is intended for all other devices, because it throws out a thief. For the current one the view must call update_session_auth_hash with the request and the changed user; the built-in PasswordChangeView does that. It also gives the session a new key. I would add a test with two clients: one stays logged in, the other one does not."],
  ["t", "What is session fixation, and how does Django protect against it?", "An attacker gets a session key from the site, plants it in the browser of the victim, for instance through a subdomain, and waits until the victim logs in. If the key stayed the same, the attacker would now be logged in with it. Django’s login function therefore calls cycle_key: the content is moved to a new random key and the old one is deleted. If another account was logged in before, the session is emptied completely. Whoever writes a user id into the session by hand loses this protection."],
  ["t", "How do you make sure that customers see only their own orders?", "Permissions of Django hold for whole tables, so they do not help here. I start every query from the user: request.user.orders in function views, get_queryset in generic views, and get_object_or_404 on this queryset for a single object. Foreign objects then give 404, which does not reveal that they exist. For more complicated rules I write one function or a method of a manager and use it everywhere. For each address with a number there is a test with a second user who must get 404."],
  ["t", "Which session store do you choose, and why?", "The database is the default and good enough for most: one query by primary key per request, and sessions survive a restart. When the load grows I take cached_db, which reads from Redis and writes to both. The pure cache is faster but loses all logins when it is emptied. Signed cookies need no storage, but are limited in size, readable by the user and cannot be withdrawn. In every case the cookie is Secure, HttpOnly and SameSite, and with the database clearsessions runs every night."],
  ["t", "How would you write an additional way to log in, for example with a staff card?", "I write a backend that inherits from BaseBackend with authenticate(self, request, card=None) and get_user. It finds the active user for the card and returns it or None. It is entered in AUTHENTICATION_BACKENDS next to ModelBackend, which must remain, since it also answers the questions about permissions. The view calls authenticate(request, card=…) and login. I test that blocked accounts are refused, and I think about how weak a card number is: limit the attempts, and allow only few rights."],
  ["t", "What does Django’s authentication not cover, and how do you fill the gaps?", "There is no limit for login attempts, so I use django-axes or a rule in the proxy. There is no second factor, no passkeys, no registration with a confirmed address and no login through Google or a company; django-allauth covers these. The validators for passwords are included but must be entered in the settings, and I raise the minimum length. Rights for single objects are also up to me. What is included, hashing, sessions, reset by signed link, I never write myself."],
  ["t", "What is the difference between is_active, is_staff and is_superuser?", "is_active says whether the account may be used at all: ModelBackend refuses inactive users at the login and also when loading them from a session, so blocking takes effect at once, and rows that refer to the user stay. is_staff only opens the door of the admin and gives no rights to any model. is_superuser makes has_perm return True for everything, even for names that do not exist. I block accounts instead of deleting them, give staff their rights through groups, and keep superusers rare."],
  ["c", "Passwords that grow stronger", "Write `make(password, rounds, salt=None)`, which returns `\"pbkdf2$<rounds>$<salt>$<hex>\"` (PBKDF2 with SHA-256, `salt` encoded as UTF-8; without `salt` a random one of 16 hex characters). Write `verify(password, stored, rounds, save)`: return `True` or `False`. Unknown formats give `False`, never an exception: `\"\"`, `\"!abc\"`, a wrong number of parts, another method, rounds that are no positive number. If the password is right and `stored` has **fewer** rounds than `rounds`, call `save(new)` with a new hash (new salt, `rounds`). Hashes with more rounds are left alone. Compare in constant time.", `import hashlib, hmac, secrets

def make(password, rounds, salt=None):
    salt = salt or "salt"
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), rounds).hex()
    return f"pbkdf2\${rounds}\${salt}\${digest}"

def verify(password, stored, rounds, save):
    return make(password, rounds, stored.split("$")[2]) == stored`, `old = make("horse", 10, "abc")
assert old.startswith("pbkdf2$10$abc$") and len(old.split("$")[3]) == 64
a, b = make("horse", 10), make("horse", 10)
assert a != b and len(a.split("$")[2]) == 16, "a new salt each time"
saved = []
assert verify("horse", old, 10, saved.append) is True and saved == []
assert verify("Horse", old, 20, saved.append) is False and saved == []
assert verify("horse", old, 20, saved.append) is True and len(saved) == 1
assert saved[0].split("$")[1] == "20" and saved[0].split("$")[2] != "abc" and verify("horse", saved[0], 20, saved.append) and len(saved) == 1
assert verify("horse", make("horse", 30), 20, saved.append) and len(saved) == 1, "stronger ones stay"
for bad in ("", "!abc", "a$b", "md5$1$a$b", "pbkdf2$x$a$b", "pbkdf2$0$a$b", "pbkdf2$-5$a$b", "pbkdf2$1$a$b$c"):
    assert verify("horse", bad, 20, saved.append) is False, bad
assert verify("naïve ☃", make("naïve ☃", 5), 5, saved.append)`, `import hashlib, hmac, secrets

def make(password, rounds, salt=None):
    salt = salt or secrets.token_hex(8)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), rounds).hex()
    return f"pbkdf2\${rounds}\${salt}\${digest}"

def verify(password, stored, rounds, save):
    parts = stored.split("$")
    if len(parts) != 4 or parts[0] != "pbkdf2" or not parts[1].isdecimal() or int(parts[1]) < 1:
        return False
    used = int(parts[1])
    if not hmac.compare_digest(make(password, used, parts[2]).encode(), stored.encode()):
        return False
    if used < rounds:
        save(make(password, rounds))
    return True`],
  ["c", "Sessions that can be ended", "Write the class `Sessions(new_key, age=100)`. `new_key()` gives a new key. A user is a dict with `id`, `password` and `active`. `start(now)` creates an anonymous session and returns its key. `data(key, now)` returns the dict of the session, or `None` if it is unknown or `age` or more seconds have passed since the last change; expired ones are deleted. `login(key, user, now)` returns a new key: the content of the old session stays, unless **another** user was logged in there, then it is dropped; the old key is invalid; an unknown or expired `key` (also `None`) is no error. `user(key, users, now)` gets a dict id → user and returns the user, or `None` if nobody is logged in, the user is gone or not active, or the password has changed since the login; in the last three cases the session is deleted. Values for your own use must not be visible in `data`. `login` counts as a change, reading does not.", `class Sessions:
    def __init__(self, new_key, age=100): self.new_key, self.age, self.rows = new_key, age, {}
    def start(self, now):
        key = self.new_key(); self.rows[key] = {}; return key
    def data(self, key, now): return self.rows.get(key)
    def login(self, key, user, now):
        self.rows[key]["user"] = user["id"]; return key
    def user(self, key, users, now): return users.get(self.rows[key].get("user"))`, `import itertools
c = itertools.count(1); s = Sessions(lambda: f"k{next(c)}")
ada, ben = {"id": 1, "password": "h1", "active": True}, {"id": 2, "password": "h2", "active": True}
U = {1: ada, 2: ben}
k = s.start(0); s.data(k, 0)["cart"] = [7]
assert s.user(k, U, 1) is None and s.data(k, 1) == {"cart": [7]}
n = s.login(k, ada, 10)
assert n != k and s.data(k, 11) is None and s.data(n, 11) == {"cart": [7]} and s.user(n, U, 11) is ada
again = s.login(n, ada, 20); assert s.data(again, 20) == {"cart": [7]}
other = s.login(again, ben, 30); assert s.data(other, 30) == {} and s.user(other, U, 30) is ben and s.user(again, U, 30) is None
assert s.user(other, U, 129) is ben and s.user(other, U, 130) is None and s.data(other, 31) is None
a, b = s.login(None, ada, 0), s.login("nix", ada, 0)
ada["password"] = "h3"
assert s.user(a, U, 1) is None and s.data(a, 1) is None and s.user(b, U, 1) is None
a = s.login(None, ada, 0); ada["active"] = False
assert s.user(a, U, 1) is None and s.data(a, 1) is None
b = s.login(None, ben, 0); del U[2]
assert s.user(b, U, 1) is None and s.data(b, 1) is None and s.user("nix", U, 1) is None
old = s.start(0); s.data(old, 0)["x"] = 1; assert s.data(s.login(old, ada, 500), 500) == {}`, `class Sessions:
    def __init__(self, new_key, age=100): self.new_key, self.age, self.rows = new_key, age, {}

    def _row(self, key, now):
        row = self.rows.get(key)
        if row and now - row["at"] >= self.age:
            del self.rows[key]
            return None
        return row

    def _add(self, data, who, mark, now):
        key = self.new_key()
        self.rows[key] = {"data": data, "who": who, "mark": mark, "at": now}
        return key

    def start(self, now): return self._add({}, None, None, now)

    def data(self, key, now):
        row = self._row(key, now)
        return row["data"] if row else None

    def login(self, key, user, now):
        row, data = self._row(key, now), {}
        if row and row["who"] in (None, user["id"]):
            data = row["data"]
        self.rows.pop(key, None)
        return self._add(data, user["id"], user["password"], now)

    def user(self, key, users, now):
        row = self._row(key, now)
        if not row or row["who"] is None:
            return None
        user = users.get(row["who"])
        if user is None or not user["active"] or user["password"] != row["mark"]:
            del self.rows[key]
            return None
        return user`],
  ["c", "Backends in a row", "Write the exception `Denied` and `authenticate(backends, **credentials)`. Each backend is an object with a method `authenticate(...)`. A backend is asked only if its method can be called with exactly these keywords (`inspect.signature(...).bind`); a `TypeError` from **inside** a backend must come through. The first user wins and gets the attribute `backend`, the name of the class. `None` means: ask the next one. `Denied` ends the search, and the result is `None`. Also write `has_perm(backends, user, perm)`: not active → `False`; `user.superuser` → `True`; otherwise each backend that has a method `has_perm(user, perm)` is asked, one `True` is enough, `Denied` ends the search with `False`.", `import inspect

class Denied(Exception): pass

def authenticate(backends, **credentials):
    for backend in backends:
        try: user = backend.authenticate(**credentials)
        except TypeError: continue
        if user: return user

def has_perm(backends, user, perm):
    return any(b.has_perm(user, perm) for b in backends)`, `from types import SimpleNamespace as N
ada = N(name="ada", active=True, superuser=False)
log = []
class Card:
    def authenticate(self, card): log.append("card"); return ada if card == "A-1" else None
class Model:
    def authenticate(self, email, password=None): log.append("model"); return ada if password == "x" else None
    def has_perm(self, user, perm): return perm == "sell"
class Block:
    def authenticate(self, email, password):
        if email == "evil": raise Denied()
    def has_perm(self, user, perm):
        if perm == "never": raise Denied()
        return False
class Broken:
    def authenticate(self, broken): return None + 1
class Yes:
    def has_perm(self, user, perm): return True
B = [Card(), Block(), Model()]
assert authenticate(B, card="A-1") is ada and ada.backend == "Card" and log == ["card"]
assert authenticate(B, email="a", password="x") is ada and ada.backend == "Model"
log.clear(); assert authenticate(B, email="evil", password="x") is None and log == []
assert authenticate(B, email="a") is None and log == ["model"] and authenticate(B, nix=1) is None and authenticate([], card="A-1") is None
try: authenticate([Broken()], broken=1)
except TypeError: pass
else: raise AssertionError("an error inside a backend must not be hidden")
assert has_perm(B, ada, "sell") is True and has_perm(B, ada, "fly") is False
assert has_perm([Block(), Yes()], ada, "never") is False and has_perm([Block(), Yes()], ada, "x") is True and has_perm([Card()], ada, "x") is False
assert has_perm([], N(active=True, superuser=True), "x") is True and has_perm([Yes()], N(active=False, superuser=True), "x") is False`, `import inspect

class Denied(Exception): pass

def authenticate(backends, **credentials):
    for backend in backends:
        try:
            inspect.signature(backend.authenticate).bind(**credentials)
        except TypeError:
            continue
        try:
            user = backend.authenticate(**credentials)
        except Denied:
            return None
        if user is not None:
            user.backend = type(backend).__name__
            return user
    return None

def has_perm(backends, user, perm):
    if not user.active:
        return False
    if user.superuser:
        return True
    for backend in backends:
        if not hasattr(backend, "has_perm"):
            continue
        try:
            if backend.has_perm(user, perm):
                return True
        except Denied:
            return False
    return False`],
],
/* == end django-auth == */
/* == django-middleware-security == */
'django-middleware-security': [
  ["m", "In which order does a response pass the middleware?", ["From top to bottom, like the request","From bottom to top","All at the same time","In the order in which they were installed"], 1, "It is an onion: in through all layers, and out again the other way round."],
  ["m", "Why does `SessionMiddleware` stand above `AuthenticationMiddleware`?", ["Because the user is found by means of the session","Because of the alphabet","Because sessions are slower","The order does not matter here"], 0, "Each layer may only use what stands above it."],
  ["m", "A middleware answers with a redirect by itself. What happens to the view?", ["It runs afterwards","It runs, but its response is thrown away","It gets the redirect as its request","It does not run at all"], 3, "Everything below is skipped. The layers above still get the response."],
  ["m", "How often does the outer function of a middleware run?", ["Once for each request","Twice for each request","Once at the start","Once for each view"], 2, "Only the inner function runs per request. Work done once belongs outside."],
  ["m", "What does the CSRF token prove?", ["That the user is logged in","That the form comes from a page of your own","That the data are correct","That the connection is encrypted"], 1, "A foreign page can send, but it cannot read the token."],
  ["m", "Why does the token in the form look different each time?", ["Because the secret changes with each request","Because it contains the time","Because it is encrypted with the password","Because it is masked with a new random value"], 3, "The secret stays the same, only the mask changes. That makes it harder to guess from compressed responses."],
  ["m", "Which requests does the CSRF middleware not check?", ["`GET`, `HEAD`, `OPTIONS`, `TRACE`","`GET` and `POST`","`PUT` and `DELETE`","All requests from JavaScript"], 0, "Therefore a GET must never change anything."],
  ["m", "How does `fetch()` send the token?", ["In the address as `?token=`","It does not need one","In the header `X-CSRFToken`","In the header `Authorization`"], 2, "The value is that of the cookie `csrftoken`."],
  ["m", "Where is `@csrf_exempt` right?", ["In all views that are called by JavaScript","In a webhook that checks a signature and uses no cookie","In the view for the login","In views that change nothing"], 1, "The browser adds nothing by itself there, so nobody can misuse it."],
  ["m", "`CSRF_TRUSTED_ORIGINS = [\"office.lantern.example\"]` gives an error. What is missing?", ["A dot at the beginning","The port","A slash at the end","The scheme, `https://`"], 3, "Since Django 4.0 the scheme belongs to it."],
  ["m", "What does a Content Security Policy do?", ["It tells the browser from which sources scripts and other things may be loaded","It encrypts the scripts","It filters `<script>` out of the input","It forbids requests without a token"], 0, "The server only sends a header. The browser enforces it."],
  ["m", "What is a nonce in a policy?", ["The hash of a script","The key of the session","A random value for one response, which your own scripts carry","The number of allowed scripts"], 2, "A script that was slipped in does not know the value."],
  ["m", "How do you introduce a policy on a running site?", ["Switch it on at the weekend","First `SECURE_CSP_REPORT_ONLY`, sort the reports, then `SECURE_CSP`","First with `'unsafe-inline'`, and leave it that way","Only for logged-in users"], 1, "Report-only blocks nothing, but reports every violation."],
  ["m", "Why is `'unsafe-inline'` in `script-src` a bad idea?", ["It makes the page slow","Browsers no longer know it","It forbids your own scripts","It allows just those scripts against which the policy should protect"], 3, "With it a script slipped into the page runs."],
  ["m", "Which attack does `X-Frame-Options: DENY` stop?", ["Clickjacking: your page invisible in a foreign frame","Forms sent from a foreign page","Reading along in the café","Guessing passwords"], 0, "The browser refuses to show the page in a frame."],
  ["m", "What can happen with `ALLOWED_HOSTS = [\"*\"]`?", ["The site becomes slower","Nobody can log in","A forged Host header gets into the links of your mails","The CSRF check is switched off"], 2, "`build_absolute_uri` takes the name from the request."],
  ["m", "Which condition belongs to `SECURE_PROXY_SSL_HEADER`?", ["HSTS must be off","The proxy must always overwrite this header","The proxy must run on the same computer","DEBUG must be on"], 1, "Otherwise any client can claim to come by HTTPS."],
  ["m", "Why should you start with a short time for HSTS?", ["Because long times cost memory","Because browsers accept at most a week","Because otherwise the cookie expires","Because browsers remember it, and a mistake locks out visitors for as long"], 3, "First an hour, at the end a year."],
  ["m", "What are `SECRET_KEY_FALLBACKS` for?", ["Old signatures stay valid while the key is being changed","Several servers may have different keys","They replace a missing SECRET_KEY","They encrypt the settings"], 0, "After a theft you leave them empty, so that everything old becomes invalid."],
  ["m", "What does `manage.py check --deploy` look at?", ["The headers of the running site","The rights of the files","The settings","The versions of the packages"], 2, "So give it the settings of production, and check the headers separately."],
  ["o", `log = []
def ring(name):
    def factory(nxt):
        def mw(req): log.append(name); r = nxt(req); log.append(name.lower()); return r
        return mw
    return factory
app = lambda req: log.append("*")
for layer in reversed([ring("A"), ring("B")]): app = layer(app)
app(1)
print("".join(log))`, ["AB*ab","BA*ab","AB*ba","Aa*Bb"], 2, "In from outside, out from inside: the last one in is the first one out."],
  ["o", `calls = []
def factory(nxt):
    calls.append("start")
    def mw(req): calls.append("req"); return nxt(req)
    return mw
app = factory(lambda r: r)
app(1); app(2)
print(calls)`, ["['start', 'req', 'req']","['start', 'req', 'start', 'req']","['req', 'req']","['start', 'start', 'req', 'req']"], 0, "The outer function runs once, when the chain is built."],
  ["o", `def stop(nxt): return lambda req: 403 if req == "bad" else nxt(req)
seen = []
def count(nxt):
    def mw(req): r = nxt(req); seen.append(r); return r
    return mw
def view(req): seen.append("view"); return 200
app = count(stop(view))
app("bad"); app("good")
print(seen)`, ["['view', 403, 'view', 200]","[403, 200]","['view', 200]","[403, 'view', 200]"], 3, "The layer that stops spares the view, but the one outside still sees the 403."],
  ["o", `key = [3, 1, 2]
def mask(s, k): return k + [(a + b) % 10 for a, b in zip(s, k)]
def unmask(t): h = len(t) // 2; return [(a - b) % 10 for a, b in zip(t[h:], t[:h])]
a, b = mask([7, 7, 7], [3, 1, 2]), mask([7, 7, 7], [5, 5, 5])
print(a, a == b, unmask(a) == unmask(b))`, ["[3, 1, 2, 0, 8, 9] True True","[3, 1, 2, 0, 8, 9] False True","[7, 7, 7, 3, 1, 2] False True","[3, 1, 2, 10, 8, 9] False False"], 1, "Mask and masked secret stand side by side. Two tokens differ, the secret is the same."],
  ["o", `def allowed(host, patterns):
    return any(p == "*" or host == p or (p[0] == "." and (host == p[1:] or host.endswith(p))) for p in patterns)
P = [".lantern.example"]
print(allowed("lantern.example", P), allowed("a.lantern.example", P), allowed("evil-lantern.example", P))`, ["True True True","False True False","True True False","True False False"], 2, "The dot in front includes the domain itself and its subdomains, but no similar name."],
  ["o", `def check(method, origin, host="https://lantern", trusted=("https://office",)):
    if method in ("GET", "HEAD", "OPTIONS", "TRACE"): return True
    return origin == host or origin in trusted
print(check("GET", "https://cats"), check("POST", "https://cats"), check("POST", "http://lantern"), check("POST", "https://office"))`, ["True False False True","False False True True","True False True True","True True False True"], 0, "GET is not checked. `http` and `https` are two different origins."],
  ["o", `def policy(rules, nonce): return "; ".join(f"{k} {' '.join(v)}" for k, v in rules.items()).replace("NONCE", f"'nonce-{nonce}'")
print(policy({"default-src": ["'self'"], "script-src": ["'self'", "NONCE"]}, "a1"))`, ["default-src self; script-src self nonce-a1","default-src 'self', script-src 'self', 'nonce-a1'","default-src: 'self'; script-src: 'self' 'nonce-a1'","default-src 'self'; script-src 'self' 'nonce-a1'"], 3, "Blanks between the values, a semicolon between the rules, quotes around the keywords."],
  ["o", `import hashlib, hmac
def sign(v, key): return v + ":" + hmac.new(key, v.encode(), hashlib.sha256).hexdigest()[:8]
def read(s, keys): v = s.rsplit(":", 1)[0]; return v if any(hmac.compare_digest(sign(v, k), s) for k in keys) else None
old = sign("user=1", b"old")
print(read(old, [b"new", b"old"]), read(old, [b"new"]), read(old.replace("1:", "2:"), [b"new", b"old"]))`, ["user=1 None None","user=1 user=1 None","None None None","user=1 None user=2"], 0, "With the old key as a fallback the signature still holds. A changed value never does."],
  ["o", `from django.conf import settings
settings.configure()
from django.utils.csp import CSP, build_policy
print(build_policy({"script-src": [CSP.SELF, CSP.NONCE]}, "a1"), "|", build_policy({"script-src": [CSP.SELF, CSP.NONCE], "img-src": None}))`, ["script-src 'self' 'nonce-a1' | script-src 'self'; img-src","script-src self nonce-a1 | script-src self","script-src 'self' 'nonce-a1' | script-src 'self'","script-src 'self' 'nonce-a1' | script-src 'self' 'nonce-None'"], 2, "If the nonce was never used in the page, it is left out. A rule with `None` is dropped.", {"lib":"Django 6.1"}],
  ["o", `import logging, django
from django.conf import settings
settings.configure(ALLOWED_HOSTS=["lantern.example"], ROOT_URLCONF=__name__, MIDDLEWARE=[])
django.setup(); logging.disable()
from django.http import HttpResponse
from django.test import Client
from django.urls import path
urlpatterns = [path("a/", lambda r: HttpResponse("a")), path("b/", lambda r: HttpResponse(r.get_host()))]
get = lambda url, host: Client(headers={"host": host}).get(url).status_code
print(get("/a/", "evil.example"), get("/b/", "evil.example"), get("/b/", "lantern.example"))`, ["400 400 200","200 400 200","200 200 200","400 400 400"], 1, "The host is checked when somebody asks for it. Normally CommonMiddleware does so for each request.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.conf import settings
settings.configure(ALLOWED_HOSTS=["*"], ROOT_URLCONF=__name__, SECURE_PROXY_SSL_HEADER=("HTTP_X_FORWARDED_PROTO", "https"), MIDDLEWARE=[])
django.setup()
from django.http import HttpResponse
from django.test import Client
from django.urls import path
urlpatterns = [path("", lambda r: HttpResponse(r.scheme))]
c = Client()
print(c.get("/").content.decode(), c.get("/", headers={"X-Forwarded-Proto": "https"}).content.decode(), c.get("/", headers={"X-Forwarded-Proto": "http"}).content.decode())`, ["http http http","https https http","http https https","http https http"], 3, "Django believes the header. So the proxy must delete what the client sends.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.conf import settings
D = "django.middleware."
settings.configure(ALLOWED_HOSTS=["*"], ROOT_URLCONF=__name__, MIDDLEWARE=[D + "security.SecurityMiddleware", D + "clickjacking.XFrameOptionsMiddleware"])
django.setup()
from django.http import HttpResponse
from django.test import Client
from django.urls import path
from django.views.decorators.clickjacking import xframe_options_exempt
urlpatterns = [path("a/", lambda r: HttpResponse("")), path("b/", xframe_options_exempt(lambda r: HttpResponse("")))]
a, b = Client().get("/a/"), Client().get("/b/")
print(a.get("X-Frame-Options"), b.get("X-Frame-Options"), b.get("X-Content-Type-Options"), a.get("Strict-Transport-Security"))`, ["DENY None nosniff None","DENY None None None","SAMEORIGIN None nosniff max-age=3600","DENY DENY nosniff None"], 0, "nosniff is on by default, HSTS is not. The decorator frees just one view.", {"lib":"Django 6.1"}],
  ["t", "Explain how Django’s CSRF protection works.", "The browser gets a cookie with a secret, and csrf_token writes the same secret, masked with a random value, into the form. For every method that changes data the middleware takes the mask off and compares both. In addition the Origin header, or the Referer with HTTPS, must be the own host or a trusted origin. A foreign page can send a request with the cookies of the visitor, but it cannot read the secret and so cannot fill the field. That is why GET must not change anything: it is not checked."],
  ["t", "A colleague solves a 403 with csrf_exempt. What do you say in the review?", "That the protection is gone while the cause is still there. I ask how the view is called. From a form the tag csrf_token is missing, or render got no request. From JavaScript the header X-CSRFToken is missing. Behind a proxy often SECURE_PROXY_SSL_HEADER or CSRF_TRUSTED_ORIGINS is not set, and the message in the log names the reason. Exempting is fine only if the view does not rely on cookies at all, for instance a webhook that checks a signature or an API with a token in the header."],
  ["t", "How would you introduce a Content Security Policy in an existing Django project?", "With Django 6.0 or later I add ContentSecurityPolicyMiddleware and first set SECURE_CSP_REPORT_ONLY with default-src self and script-src self plus nonce. Browsers report violations without blocking. Meanwhile I move inline scripts into files or give them the nonce, replace onclick attributes, and list the external sources that are really needed. After one or two quiet weeks the same dict becomes SECURE_CSP. Single pages, such as the payment, get csp_override. I avoid unsafe-inline, and do not cache pages with a nonce as a whole."],
  ["t", "Why is the order in MIDDLEWARE important? Give two examples.", "The request passes the list from top to bottom and the response from bottom to top, so each layer can rely only on those above it. AuthenticationMiddleware reads the session, so SessionMiddleware must stand above it. SecurityMiddleware stands at the top so that an unencrypted request is redirected before any other work is done. GZip must stand high so that it compresses the finished response last. And a layer that answers by itself skips everything below it, but not the ones above."],
  ["t", "What is a Host header attack, and how does Django prevent it?", "The name of the site in absolute links is taken from the Host header, which the client can choose freely. An attacker requests a password reset for somebody else and sends their own domain as the host; the victim gets a genuine mail with a link to the foreign domain, and a click reveals the token. ALLOWED_HOSTS lists the permitted names, everything else gives 400. The star switches this off. X-Forwarded-Host should only be used if the proxy always sets it itself."],
  ["t", "Your site hangs in an endless redirect after moving behind a load balancer. Why?", "The load balancer ends TLS and speaks plain HTTP with Django. SECURE_SSL_REDIRECT sees an insecure request and redirects to https; the browser comes back by https, the balancer again passes on http, and so on. The solution is SECURE_PROXY_SSL_HEADER with X-Forwarded-Proto, so that Django knows how the visitor came. The balancer must overwrite this header on every request, or clients could forge it. Alternatively only the balancer does the redirect and the setting in Django stays off."],
  ["t", "How do you rotate SECRET_KEY without logging everybody out, and when do you not want that?", "I generate a new key, set it as SECRET_KEY and move the old one to SECRET_KEY_FALLBACKS. New signatures use the new key, while sessions, reset links and signed cookies made with the old one are still accepted. After the longest lifetime, usually the two weeks of a session, I remove the old key. If the key has leaked, I leave out the fallback on purpose: everything signed with it must become invalid at once, since an attacker could forge it, and all users have to log in again."],
  ["t", "When do you write a middleware, and when a decorator or mixin?", "Middleware is for things that concern every request: numbers for tracing, language, security headers, a page for maintenance. It costs time at each request, so there should be no query in it. If only some views are concerned, a decorator or a mixin is clearer, since you can see it at the view. I also check whether Django already has such a middleware. If the project runs with ASGI, mine supports sync and async, otherwise each request pays for a change of thread."],
  ["t", "What does check --deploy find, and what does it not find?", "It compares the settings with a list: HSTS, redirect, secure cookies, DEBUG, the strength of the secret key, hosts, and a missing middleware. I run it in the pipeline with the settings of production and let warnings fail the build; exceptions are silenced with a reason. It does not see the code or the infrastructure: csrf_exempt, mark_safe, raw SQL, missing checks of ownership, a proxy that passes on forged headers or old packages. For that I need reviews, a look at the real headers and a scan of the dependencies."],
  ["t", "Which security headers does Django send by default, and which must you switch on?", "With SecurityMiddleware and XFrameOptionsMiddleware, which are in every new project, responses carry X-Content-Type-Options nosniff, Referrer-Policy same-origin, Cross-Origin-Opener-Policy same-origin and X-Frame-Options DENY. Strict-Transport-Security appears only when SECURE_HSTS_SECONDS is greater than zero, and only on secure requests. A Content-Security-Policy needs its own middleware since Django 6.0 and the setting SECURE_CSP. Secure flags for the session and CSRF cookies are off by default as well and belong in the settings for production."],
  ["c", "Build the onion", "Write `build(view, layers)`. Each layer is a factory `layer(get_response)` which returns a function `middleware(request)`; the first in the list is the outermost. If a factory raises `NotUsed`, the layer is left out. An exception in a layer or in the view must not break the chain: every layer sees a response. For this, wrap the view and each layer so that an exception becomes `{\"status\": s, \"error\": text}`: `s` is the attribute `status` of the exception if it has one, otherwise 500, and `text` is `str(exception)`. If a layer or the view returns `None`, that is an error as well: 500 with the text `\"<name> returned None\"`, where `<name>` is the `__name__` of the view or of the **factory**.", `class NotUsed(Exception): pass

def build(view, layers):
    for layer in layers:
        view = layer(view)
    return view`, `log = []
def ring(name):
    def factory(nxt):
        def mw(req): log.append(name); r = nxt(req); log.append((name, r["status"])); return r
        return mw
    return factory
def view(req): log.append("view"); return {"status": 200}
assert build(view, [ring("a"), ring("b")])(1) == {"status": 200}
assert log == ["a", "b", "view", ("b", 200), ("a", 200)], log
def off(nxt): raise NotUsed()
assert build(view, [off])(1) == {"status": 200}
class Missing(Exception): status = 404
def broken(req): raise Missing("no show")
log.clear(); assert build(broken, [ring("a")])(1) == {"status": 404, "error": "no show"} and log == ["a", ("a", 404)]
def crash(nxt):
    def mw(req): raise ValueError("oops")
    return mw
log.clear(); assert build(view, [ring("a"), crash, ring("c")])(1) == {"status": 500, "error": "oops"} and log == ["a", ("a", 500)]
def forgets(nxt): return lambda req: (nxt(req), None)[1]
assert build(view, [forgets])(1) == {"status": 500, "error": "forgets returned None"}
def lazy(req): pass
log.clear(); assert build(lazy, [ring("a")])(1)["error"] == "lazy returned None" and log[-1] == ("a", 500)
made = []
def once(nxt): made.append(1); return nxt
app = build(view, [once]); app(1); app(2); assert made == [1]
try: build(view, [lambda n: 1 / 0])
except ZeroDivisionError: pass
else: raise AssertionError("other errors at the start must be seen")`, `class NotUsed(Exception): pass

def build(view, layers):
    def safe(function, name):
        def call(request):
            try:
                response = function(request)
            except Exception as e:
                return {"status": getattr(e, "status", 500), "error": str(e)}
            if response is None:
                return {"status": 500, "error": f"{name} returned None"}
            return response
        return call

    app = safe(view, view.__name__)
    for factory in reversed(layers):
        try:
            layer = factory(app)
        except NotUsed:
            continue
        app = safe(layer, factory.__name__)
    return app`],
  ["c", "The CSRF check", "Write `new_token(secret)` and `csrf_check(request, trusted=())`. Secrets consist of 32 characters from `CHARS`. `new_token` returns 64 characters: a random mask and the secret moved by it (position of the secret + position of the mask, modulo `len(CHARS)`). `request` is a dict with `method`, `host`, `secure` (bool), `cookie` (or `None`), `form` (dict) and `headers` (dict with names in lower case). Return `None` if everything is right, otherwise a reason. Order: safe methods → `None`. `origin` in the headers: must be scheme + `://` + host or stand in `trusted`, otherwise `\"origin\"`. Without `origin` and with `secure`: `referer` must be there and have the same scheme and host as your own site or as a trusted origin, otherwise `\"referer\"`. No cookie → `\"cookie\"`. The token stands in `form[\"csrfmiddlewaretoken\"]`, or else in the header `x-csrftoken`; it has 64 characters or, unmasked, 32; missing, wrong or with foreign characters → `\"token\"`.", `import secrets, string
from urllib.parse import urlsplit
CHARS = string.ascii_letters + string.digits

def new_token(secret):
    return secret + secret

def csrf_check(request, trusted=()):
    if request["form"].get("csrfmiddlewaretoken") != request["cookie"]:
        return "token"`, `S = "Q7rT2mZk9LwX4bNcQ7rT2mZk9LwX4bNc"
t, u = new_token(S), new_token(S)
assert len(t) == 64 and t != u and set(t) <= set(CHARS)
i = CHARS.index; assert all(CHARS[(i(b) - i(a)) % 62] == s for a, b, s in zip(t[:32], t[32:], S))
def go(form=t, method="POST", secure=True, cookie=S, trusted=(), **headers):
    return csrf_check({"method": method, "host": "lantern", "secure": secure, "cookie": cookie, "form": {"csrfmiddlewaretoken": form} if form else {}, "headers": {k.replace("_", "-"): v for k, v in headers.items()}}, trusted)
own = "https://lantern"
assert go(origin=own) is None and go(u, origin=own) is None and go(None, method="GET", cookie=None) is None
assert go(origin="https://cats") == "origin" and go(origin="http://lantern") == "origin" and go(origin="null") == "origin"
assert go(origin="https://office", trusted=["https://office"]) is None
assert go() == "referer" and go(referer="https://lantern/book/?x=1") is None and go(referer="https://lantern.evil/") == "referer" and go(referer="http://lantern/") == "referer"
assert go(referer="https://office/x", trusted=["https://office"]) is None and go(secure=False) is None
assert go(origin=own, cookie=None) == "cookie"
assert go(None, origin=own) == "token" and go(None, origin=own, x_csrftoken=S) is None and go(None, origin=own, x_csrftoken=u) is None
assert go(S, origin=own) is None and go("a" * 64, origin=own) == "token" and go(S[:-1], origin=own) == "token" and go("ü" * 64, origin=own) == "token" and go("", origin=own, x_csrftoken="x") == "token"`, `import secrets, string
from urllib.parse import urlsplit
CHARS = string.ascii_letters + string.digits
SAFE = {"GET", "HEAD", "OPTIONS", "TRACE"}

def shift(text, key, sign):
    return "".join(CHARS[(CHARS.index(a) + sign * CHARS.index(b)) % len(CHARS)] for a, b in zip(text, key))

def new_token(secret):
    key = "".join(secrets.choice(CHARS) for _ in secret)
    return key + shift(secret, key, 1)

def csrf_check(request, trusted=()):
    if request["method"] in SAFE:
        return None
    own = f"{'https' if request['secure'] else 'http'}://{request['host']}"
    good, headers = {own, *trusted}, request["headers"]
    if "origin" in headers:
        if headers["origin"] not in good:
            return "origin"
    elif request["secure"]:
        parts = urlsplit(headers.get("referer", ""))
        if f"{parts.scheme}://{parts.netloc}" not in good:
            return "referer"
    if not request["cookie"]:
        return "cookie"
    token = request["form"].get("csrfmiddlewaretoken") or headers.get("x-csrftoken", "")
    if len(token) not in (32, 64) or not set(token) <= set(CHARS):
        return "token"
    if len(token) == 64:
        token = shift(token[32:], token[:32], -1)
    return None if secrets.compare_digest(token, request["cookie"]) else "token"`],
  ["c", "Does the policy allow this script?", "Write `parse(header)` and `allows(header, kind, source, own=\"https://lantern.example\", nonce=None)`. `parse` returns a dict directive → list of values; directives are written in lower case, and if one occurs twice, the first counts. `kind` is `\"script\"`, `\"style\"` or `\"img\"`, its directive is `kind + \"-src\"`; if it is missing, `default-src` holds; if that is missing too, everything is allowed. `source` is an address or `None` for code in the middle of the page. An address is allowed if the list contains `*`, `'self'` with the same scheme and host as `own`, exactly this origin (`https://cdn.example`), a scheme (`https:`, `data:`), or a pattern `https://*.cdn.example` (only subdomains). Code in the page is allowed by the right nonce (`'nonce-…'`) or by `'unsafe-inline'`; but as soon as the list contains any nonce, `'unsafe-inline'` does not count. The right nonce also allows an address. `'none'` allows nothing.", `from urllib.parse import urlsplit

def parse(header):
    return {p.split()[0]: p.split()[1:] for p in header.split(";")}

def allows(header, kind, source, own="https://lantern.example", nonce=None):
    values = parse(header)[kind + "-src"]
    return "'self'" in values or source in values`, `H = "Default-Src 'self'; script-src 'self' 'nonce-a1' https://cdn.example; ; img-src https: data:;script-src *;"
assert parse(H) == {"default-src": ["'self'"], "script-src": ["'self'", "'nonce-a1'", "https://cdn.example"], "img-src": ["https:", "data:"]} and parse("") == {}
assert allows(H, "script", "https://lantern.example/a.js") and allows(H, "script", "https://cdn.example/x/y.js") and not allows(H, "script", "https://evil.example/a.js")
assert not allows(H, "script", "http://lantern.example/a.js") and allows(H, "script", "https://evil.example/a.js", nonce="a1")
assert allows(H, "script", None, nonce="a1") and not allows(H, "script", None) and not allows(H, "script", None, nonce="b2")
assert allows(H, "style", "https://lantern.example/a.css") and not allows(H, "style", None)
assert allows(H, "img", "https://any.example/a.png") and allows(H, "img", "data:image/png;base64,xx") and not allows(H, "img", "http://any.example/a.png")
assert allows("script-src 'unsafe-inline'", "script", None) and not allows("script-src 'unsafe-inline' 'nonce-a'", "script", None)
assert not allows("script-src 'unsafe-inline'", "script", "https://x.example/a.js") and allows("script-src *", "script", "https://x.example/a.js") and not allows("script-src *", "script", None)
assert allows("script-src https://*.cdn.example", "script", "https://a.b.cdn.example/x") and not allows("script-src https://*.cdn.example", "script", "https://cdn.example/x")
assert not allows("script-src https://*.cdn.example", "script", "https://evilcdn.example/x")
assert not allows("default-src 'none'", "img", "https://lantern.example/a.png") and allows("img-src 'self'", "script", "https://x.example/") is True and allows("", "script", None) is True`, `from urllib.parse import urlsplit

def parse(header):
    rules = {}
    for part in header.split(";"):
        words = part.split()
        if words:
            rules.setdefault(words[0].lower(), words[1:])
    return rules

def allows(header, kind, source, own="https://lantern.example", nonce=None):
    rules = parse(header)
    values = rules.get(kind + "-src", rules.get("default-src"))
    if values is None:
        return True
    if nonce is not None and f"'nonce-{nonce}'" in values:
        return True
    if source is None:
        return "'unsafe-inline'" in values and not any(v.startswith("'nonce-") for v in values)
    parts = urlsplit(source)
    origin = f"{parts.scheme}://{parts.netloc}"
    for value in values:
        if value == "*" and parts.scheme in ("http", "https"): return True
        if value == "'self'" and origin == own: return True
        if value == origin or value == parts.scheme + ":": return True
        scheme, star, domain = value.partition("://*")
        if star and parts.scheme == scheme and parts.netloc.endswith(domain): return True
    return False`],
],
/* == end django-middleware-security == */
/* == drf-serializers == */
'drf-serializers': [
  ["m", "What is a `ModelSerializer` most similar to?", ["A template","A `ModelForm`","A migration","A middleware"], 1, "Fields from the model, checks, errors by field, `save()`. Only for JSON instead of HTML."],
  ["m", "What should you work with after `is_valid()`?", ["`serializer.validated_data`","`request.data`","`serializer.initial_data`","`request.body`"], 0, "Only this is checked and converted. The others are raw input."],
  ["m", "How do you store who made the booking?", ["By a hidden field in the app","By a field `customer` in `fields`","`serializer.save(customer=request.user)`","In `request.data[\"customer\"]`"], 2, "What does not come from the client is handed over when saving."],
  ["m", "Why is `fields = \"__all__\"` risky?", ["It is slow","It forbids nested serializers","It is deprecated","A new column of the model becomes public without anybody deciding it"], 3, "Write the list. Then it is visible in the review."],
  ["m", "A client sends `\"paid\": true`, and `paid` stands in `read_only_fields`. What happens?", ["Error 400","The value is ignored without an error","The value is saved","Error 403"], 1, "Read-only fields are skipped on the way in."],
  ["m", "When does `validate(self, data)` run?", ["Only if all single fields are fine","Before the fields","Always, also with errors in the fields","Only when changing, not when creating"], 0, "So comparisons can rely on each value being there and correct."],
  ["m", "What must `validate_name(self, value)` do?", ["Return `True` or `False`","Write into `self.errors`","Return the value, or raise `ValidationError`","Save the value"], 2, "If you forget the `return`, `None` lands in `validated_data`."],
  ["m", "Which option allows JSON `null`?", ["`required=False`","`allow_blank=True`","`default=\"\"`","`allow_null=True`"], 3, "`required` concerns the missing key, `allow_blank` the empty text."],
  ["m", "What is different with `partial=True`?", ["Errors are ignored","Fields may be missing, and are then missing in `validated_data` too","Only one field may be sent","The missing fields are set to `None`"], 1, "`validate` must therefore look at `self.instance` for the rest."],
  ["m", "Does a `ModelSerializer` call `clean()` of the model?", ["No","Yes, always","Only with `fields = \"__all__\"`","Only when changing"], 0, "Rules from there do not run in the API. Put them into validators, services or constraints."],
  ["m", "Why does `save()` raise an `AssertionError` with writable nested tickets?", ["The tickets have no `id`","`many=True` is forbidden there","DRF does not know how parent and children are to be written; `create()` is missing","The transaction is missing"], 2, "It asks you for a `create()` of your own."],
  ["m", "Why do parent and children belong in one `transaction.atomic()`?", ["Because it is faster","Because `bulk_create` demands it","So that the ids are in order","So that no half booking remains if a child fails"], 3, "All or nothing: an error in the second child takes the parent back too."],
  ["m", "In a nested update a row `{\"id\": 7}` arrives. What must you check?", ["That 7 is a number","That ticket 7 belongs to this booking","That 7 is the smallest id","Nothing, DRF does so"], 1, "Otherwise foreign tickets can be changed."],
  ["m", "A list with `source=\"show.play.title\"` is slow. Where is the remedy?", ["`select_related(\"show__play\")` in the queryset","`read_only=True` at the field","A longer timeout","`many=False`"], 0, "The serializer gets finished objects. Loading is the task of the queryset."],
  ["m", "What is the disadvantage of a `SerializerMethodField` with `obj.bookings.count()`?", ["It is not possible","It returns a text","One query per row","It changes the object"], 2, "Better `annotate` and a simple read-only field."],
  ["m", "What does a `UniqueTogetherValidator` do under pressure?", ["It locks the table","It repeats the request","It is as safe as the constraint","It only asks beforehand; two requests at once both pass it"], 3, "The constraint decides, and `IntegrityError` must be caught."],
  ["m", "What does `save()` do with `many=True` and 500 rows by default?", ["One `INSERT` with 500 rows","500 single `INSERT`s","It refuses","It writes in the background"], 1, "`create()` is called for each. A `ListSerializer` with `bulk_create` changes that."],
  ["m", "What form do the errors of a list have since DRF 3.18?", ["A dict from the position to the errors, only for bad rows","A list with one entry per row","One text for all","Only the first error"], 0, "Before 3.18 it was a list with empty dicts for the good rows."],
  ["m", "When is a plain `Serializer` better than a `ModelSerializer`?", ["When the table is large","When the data only go out","When the request is an order that looks like no table","When there are foreign keys"], 2, "Fields without a model, then a call to a service."],
  ["m", "Which statement about unknown keys in the input is right?", ["They give a 400","They land in `validated_data`","They are written into the model","They are ignored silently"], 3, "A typing error in an optional field is not noticed by anybody."],
  ["o", `fields = {"name": str, "seats": int}
def check(data):
    good, errors = {}, {}
    for k, f in fields.items():
        if k not in data: errors[k] = "required"; continue
        try: good[k] = f(data[k])
        except ValueError: errors[k] = "invalid"
    return good if not errors else errors
print(check({"name": "Ada", "seats": "2", "x": 1}), check({"seats": "two"}))`, ["{'name': 'Ada', 'seats': '2', 'x': 1} {'name': 'required', 'seats': 'invalid'}","{'name': 'Ada', 'seats': 2} {'seats': 'invalid'}","{'name': 'Ada', 'seats': 2} {'name': 'required', 'seats': 'invalid'}","{'name': 'Ada', 'seats': 2, 'x': 1} {'name': 'required'}"], 2, "Values are converted, unknown keys drop out, and all errors are collected."],
  ["o", `class S:
    def validate_name(self, v): v.strip()
    def validate_town(self, v): return v.strip()
s = S()
data = {"name": " Ada ", "town": " Ulm "}
print({k: getattr(s, "validate_" + k)(v) for k, v in data.items()})`, ["{'name': 'Ada', 'town': 'Ulm'}","{'name': None, 'town': 'Ulm'}","{'name': ' Ada ', 'town': 'Ulm'}","{'town': 'Ulm'}"], 1, "The `return` is missing in the first one, so the value is lost. A classic."],
  ["o", `old = {"start": 5, "end": 9}
def validate(data, instance=None):
    start = data.get("start", (instance or {}).get("start"))
    end = data.get("end", (instance or {}).get("end"))
    return start < end
print(validate({"end": 3}, old), validate({"end": 7}, old), validate({"start": 1, "end": 2}))`, ["False True True","True True True","False False True","KeyError: 'start'"], 0, "With PATCH the missing half comes from the existing object."],
  ["o", `def dig(obj, source):
    for step in source.split("."):
        if obj is None: return None
        obj = obj[step]
    return obj
b = {"show": {"play": {"title": "Hamlet"}}}
print(dig(b, "show.play.title"), dig({"show": None}, "show.play.title"), dig(b, "show.play"))`, ["Hamlet None Hamlet","Hamlet KeyError {'title': 'Hamlet'}","title None {'title': 'Hamlet'}","Hamlet None {'title': 'Hamlet'}"], 3, "`source` with dots follows the relations one after the other."],
  ["o", `queries = 0
def fetch(x):
    global queries; queries += 1; return x
def serialize(rows, prepared):
    for r in rows:
        if not prepared: fetch(r); fetch(r); fetch(r)
fetch("list"); serialize(range(11), False); a = queries
queries = 0; fetch("list, joined"); fetch("tickets"); serialize(range(11), True)
print(a, queries)`, ["33 2","34 2","12 1","34 0"], 1, "One for the list and three for each row. Prepared it is two, however long the list."],
  ["o", `data = {"name": "Ada", "tickets": [{"seat": "A1"}, {"seat": "A2"}]}
def create(data):
    rows = data.pop("tickets")
    parent = dict(data, id=1)
    return parent, [dict(r, booking=parent["id"]) for r in rows]
parent, children = create(data)
print(parent, children[1], "tickets" in data)`, ["{'name': 'Ada', 'tickets': [], 'id': 1} {'seat': 'A2', 'booking': 1} True","{'name': 'Ada', 'id': 1} {'seat': 'A1', 'booking': 1} False","{'name': 'Ada', 'id': 1} {'seat': 'A2', 'booking': 1} False","{'name': 'Ada', 'id': 1} {'seat': 'A2'} False"], 2, "`pop` takes the list out, so that the parent gets only its own columns."],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework import serializers
class S(serializers.Serializer):
    n = serializers.IntegerField()
    t = serializers.CharField(required=False)
    p = serializers.DecimalField(max_digits=5, decimal_places=2)
s = S(data={"n": "5", "p": "1.5", "x": 1})
print(s.is_valid(), dict(s.validated_data), s.data["p"])`, ["True {'n': 5, 't': None, 'p': Decimal('1.50')} 1.5","True {'n': '5', 'p': '1.5', 'x': 1} 1.5","False {} None","True {'n': 5, 'p': Decimal('1.50')} 1.50"], 3, "Converted, without the missing field and without the unknown key. Decimals go out as text.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework import serializers
class T(serializers.Serializer): seat = serializers.CharField(max_length=2)
s = T(data=[{"seat": "A1"}, {"seat": "A111"}, {}], many=True)
print(s.is_valid(), {k: [e.code for e in v["seat"]] for k, v in s.errors.items()})`, ["False {1: ['max_length'], 2: ['required']}","False {0: [], 1: ['max_length'], 2: ['required']}","True {}","False {1: ['max_length']}"], 0, "Since 3.18 the errors of a list are a dict from the position to the messages.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework import serializers
class S(serializers.Serializer):
    a = serializers.CharField(required=False)
    b = serializers.CharField(allow_blank=True)
    c = serializers.CharField(allow_null=True)
def codes(**d): s = S(data=d); s.is_valid(); return {k: v[0].code for k, v in s.errors.items()}
print(codes(b="", c=None), codes(a=None, b=None, c=""))`, ["{} {'b': 'null', 'c': 'blank'}","{} {'a': 'null', 'b': 'null', 'c': 'blank'}","{'a': 'required'} {'a': 'null', 'b': 'null', 'c': 'blank'}","{} {}"], 1, "Missing, null and blank are three things with three options.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework import serializers
class S(serializers.Serializer):
    name = serializers.CharField()
    seats = serializers.IntegerField()
    def validate(self, data):
        if data["seats"] > 3: raise serializers.ValidationError("too many")
        return data
def errors(**d): s = S(data=d); s.is_valid(); return list(s.errors)
print(errors(name="Ada", seats=9), errors(seats=9), errors(name="Ada", seats=2))`, ["['seats'] ['name'] []","['non_field_errors'] ['name', 'non_field_errors'] []","['non_field_errors'] ['name'] []","['too many'] ['name'] []"], 2, "`validate` runs only after all fields are fine, and its text lands under `non_field_errors`.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework import serializers
class Out(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    code = serializers.CharField(write_only=True)
    name = serializers.CharField()
s = Out(data={"id": 5, "code": "x", "name": "Ada"}); s.is_valid()
print(dict(s.validated_data), Out({"id": 1, "code": "x", "name": "Ben"}).data)`, ["{'id': 5, 'code': 'x', 'name': 'Ada'} {'id': 1, 'name': 'Ben'}","{'code': 'x', 'name': 'Ada'} {'id': 1, 'name': 'Ben'}","{'code': 'x', 'name': 'Ada'} {'id': 1, 'code': 'x', 'name': 'Ben'}","{'name': 'Ada'} {'id': 1, 'name': 'Ben'}"], 1, "`read_only` counts only on the way out, `write_only` only on the way in.", {"lib":"Django REST framework 3.18"}],
  ["o", `own = {7: "A1", 8: "A2"}
def update(rows):
    keep, log = set(), []
    for r in rows:
        if "id" not in r: log.append(("new", r["seat"])); continue
        if r["id"] not in own: return "403"
        keep.add(r["id"]); log.append(("change", r["id"]))
    return log + [("delete", i) for i in own if i not in keep]
print(update([{"id": 7, "seat": "A3"}, {"seat": "B1"}]), update([{"id": 9, "seat": "X"}]))`, ["[('change', 7), ('new', 'B1')] 403","[('change', 7), ('new', 'B1'), ('delete', 7)] 403","[('change', 7), ('new', 'B1'), ('delete', 8)] [('change', 9)]","[('change', 7), ('new', 'B1'), ('delete', 8)] 403"], 3, "Known ones are changed, those without an id are new, missing ones go, foreign ones are refused."],
  ["t", "What happens step by step when a serializer gets data?", "The raw data are in initial_data. is_valid goes through the writable fields: each checks whether the value is there, null or blank, converts it, runs its validators and then my method validate_field. Errors are collected by field. Only if there are none does validate run with the whole dict and may compare values. The result is validated_data, or errors. save then calls create, or update if an instance was passed, together with the extra keywords. After that data shows the stored object."],
  ["t", "How do you write nested objects with DRF, and when do you avoid it?", "A nested serializer checks the children at once, but save needs my own create: I pop the list out of validated_data, create the parent and then the children with bulk_create, all in one transaction, or I call a service that does this. For updates I must decide what a missing row means and check that each id belongs to the parent. If children live their own life, are many or are changed individually, I offer an address of their own, such as POST bookings/1/tickets. That is clearer and causes fewer conflicts."],
  ["t", "An endpoint with 100 bookings needs three seconds. How do you proceed?", "First I count the queries, with the Debug Toolbar or CaptureQueriesContext. If the number grows with the rows, each source over a relation, nested serializer or method field is asking the database. I add select_related for foreign keys, prefetch_related for lists and annotate for counts to the queryset, and hold the number with assertNumQueries. If the queries are few, I look at the number of rows and fields: pagination, fewer fields, or values directly into the Response for a pure list."],
  ["t", "Where do you put validation: serializer, model, service or database?", "The form of the input goes into the serializer: types, lengths, single values, simple comparisons, with friendly messages by field. Business rules that must hold for every entrance, also for the admin and for commands, go into the service. What must never be violated, uniqueness or no negative stock, is a constraint in the database, since only it is safe with simultaneous requests. The clean method of the model does not run in the API, so I do not rely on it. Messages from the service are turned into ValidationError or 409."],
  ["t", "How do you handle PATCH correctly in a serializer?", "I pass the instance and partial=True, so all fields become optional and validated_data contains only what was sent. In validate I must not read keys directly; I take the value from the data and otherwise from self.instance. Otherwise there is a KeyError and a 500, or, worse, a comparison is left out. I test PATCH with each field alone. In the update method I set only the fields that arrived and save with update_fields, so that a parallel change to another column is not overwritten."],
  ["t", "Why do many teams use separate serializers for reading and writing?", "Both sides want different things. When writing, a client sends ids and few fields, often with a code or voucher that must never be shown. When reading it wants titles, nested objects and calculated values. One class with read_only, write_only and special cases in to_representation becomes hard to understand, and the generated documentation is imprecise. Two classes are short, each can be tested alone, and the viewset chooses in get_serializer_class. After creating I answer with the reading serializer."],
  ["t", "What is dangerous about fields = \"__all__\" and depth?", "With __all__ every column of the model is public at once, including those that somebody adds later: internal notes, flags, hashes. In the other direction clients can set columns that were not meant for them, for example paid. With depth relations are expanded completely, again with all their columns, for instance the user with the hash of the password, and it causes many queries. I always write the list of fields and a serializer of its own for each relation, so that the review shows what goes out."],
  ["t", "How do uniqueness checks in DRF work, and why are they not enough?", "From unique fields and constraints the ModelSerializer builds validators that ask the database before saving and give a message for the field or for the pair. Between this question and the INSERT another request can write the same value. Then the constraint in the database raises an IntegrityError, which DRF does not catch, so the client sees a 500. I keep the constraint, catch the error in the service and answer with 400 or 409. Within one list the validators find duplicates just as little."],
  ["t", "How do you import thousands of rows through an API?", "I limit the length of a request and prefer an upload of a file that is processed in the background, with an address to ask for the state. For medium amounts I use many=True with a ListSerializer whose create calls bulk_create, because by default each row is one INSERT. Errors come back by position. I decide whether one bad row stops everything, which is simple with a transaction, or whether good ones are saved and the bad ones reported. Repeating the request must not create duplicates."],
  ["t", "Compare DRF serializers with Pydantic models.", "Both check and convert input and produce JSON. Serializers know the Django model: fields, relations, uniqueness, saving; they fit into viewsets, permissions and the browsable API. But validated_data is a dict without types, and they are slow for large amounts. Pydantic uses annotations, so editor and type checker know the fields, and its core in Rust is much faster; it knows nothing of the database. With Django Ninja one can use it in Django. In existing DRF projects I put a dataclass behind the serializer if I want types."],
  ["c", "A small serializer", "Write `check(fields, data, partial=False)`. `fields` is a dict name → dict with `type` (function that converts and raises `ValueError` or `TypeError`), and optionally `required` (default `True`), `null` (default `False`), `blank` (default `False`), `default`, `read_only`, `validate` (function: returns the value or raises `ValueError(text)`). Return `(values, errors)`; with errors `values` is `None`, otherwise `errors` is `{}`. `errors` is a dict name → text. Rules: `data` is no dict → `{\"\": \"expected an object\"}`. Read-only fields are skipped. Missing: with `partial` skipped; with a `default` that one is taken (not converted); required → `\"required\"`; otherwise left out. `None`: allowed → `None` without conversion, otherwise `\"null\"`. Texts are stripped before anything else; an empty one is allowed as `\"\"` only with `blank`, otherwise `\"blank\"`. Conversion fails → `\"invalid\"`. Then `validate`. For `type` int, `True` and `2.5` are invalid. All errors are collected.", `def check(fields, data, partial=False):
    values, errors = {}, {}
    for name, f in fields.items():
        if name not in data: errors[name] = "required"
        else: values[name] = f["type"](data[name])
    return values, errors`, `def cap(v):
    if not v.istitle(): raise ValueError("capital")
    return v + "!"
F = {"id": {"type": int, "read_only": True}, "name": {"type": str, "validate": cap}, "seats": {"type": int, "default": 1},
     "note": {"type": str, "required": False, "null": True, "blank": True}}
assert check(F, {"name": " Ada ", "id": 5, "x": 1}) == ({"name": "Ada!", "seats": 1}, {})
assert check(F, {"name": "Ada", "seats": "2", "note": None}) == ({"name": "Ada!", "seats": 2, "note": None}, {})
assert check(F, {"name": "Ada", "note": "  "})[0]["note"] == ""
assert check(F, {"name": "ada", "seats": "x"}) == (None, {"name": "capital", "seats": "invalid"})
assert check(F, {"seats": None}) == (None, {"name": "required", "seats": "null"})
assert check(F, {"name": "  ", "seats": True}) == (None, {"name": "blank", "seats": "invalid"})
assert check(F, {"name": "Ada", "seats": 2.5})[1] == {"seats": "invalid"} and check(F, {"name": "Ada", "seats": []})[1] == {"seats": "invalid"}
assert check(F, {}, partial=True) == ({}, {}) and check(F, {"name": "x"}, partial=True) == (None, {"name": "capital"})
assert check(F, [1]) == (None, {"": "expected an object"}) and check(F, {"name": "Ada", "seats": ""})[1] == {"seats": "blank"}`, `def check(fields, data, partial=False):
    if not isinstance(data, dict):
        return None, {"": "expected an object"}
    values, errors = {}, {}
    for name, f in fields.items():
        if f.get("read_only"):
            continue
        if name not in data:
            if partial: continue
            if "default" in f: values[name] = f["default"]
            elif f.get("required", True): errors[name] = "required"
            continue
        value = data[name]
        if value is None:
            if f.get("null"): values[name] = None
            else: errors[name] = "null"
            continue
        if isinstance(value, str):
            value = value.strip()
            if value == "":
                if f.get("blank"): values[name] = ""
                else: errors[name] = "blank"
                continue
        try:
            if f["type"] is int and (isinstance(value, bool) or isinstance(value, float) and value % 1):
                raise ValueError
            value = f["type"](value)
        except (ValueError, TypeError):
            errors[name] = "invalid"
            continue
        try:
            values[name] = f["validate"](value) if "validate" in f else value
        except ValueError as e:
            errors[name] = str(e)
    return (None, errors) if errors else (values, {})`],
  ["c", "Update a list of children", "Write `plan(existing, rows, key=\"id\")`. `existing` is a list of dicts (the children of this parent), `rows` the list from the client. Return `(create, update, delete)`: `create` are the rows without `key` (or with `None` there), without this key; `update` is a list of `(id, changes)`, where `changes` contains only the values that really differ, in the order of `rows`, and rows without changes are left out; `delete` is the sorted list of ids that no longer occur. An unknown id raises `ValueError(f\"row {i}: unknown id {id}\")`, an id that occurs twice `ValueError(f\"row {i}: id {id} twice\")`, with `i` as the position in `rows`. Nothing that was passed in may be changed.", `def plan(existing, rows, key="id"):
    create = [r for r in rows if key not in r]
    update = [(r.pop(key), r) for r in rows if key in r]
    delete = [e[key] for e in existing if e[key] not in [u[0] for u in update]]
    return create, update, delete`, `import copy
E = [{"id": 8, "seat": "A2", "price": 10}, {"id": 7, "seat": "A1", "price": 10}, {"id": 9, "seat": "A3", "price": 5}]
R = [{"id": 7, "seat": "A9", "price": 10}, {"seat": "B1"}, {"id": 9, "seat": "A3"}, {"id": None, "seat": "B2"}]
e, r = copy.deepcopy(E), copy.deepcopy(R)
assert plan(E, R) == ([{"seat": "B1"}, {"seat": "B2"}], [(7, {"seat": "A9"})], [8]), plan(E, R)
assert E == e and R == r, "nothing passed in may be changed"
assert plan(E, []) == ([], [], [7, 8, 9]) and plan([], [{"seat": "X"}]) == ([{"seat": "X"}], [], [])
for bad, text in (([{"seat": "x"}, {"id": 3}], "row 1: unknown id 3"), ([{"id": 7}, {"id": 7}], "row 1: id 7 twice")):
    try: plan(E, bad)
    except ValueError as x: assert str(x) == text, x
    else: raise AssertionError(text)
assert plan([{"nr": 1, "a": 1}], [{"nr": 1, "a": 2, "b": None}], key="nr") == ([], [(1, {"a": 2, "b": None})], [])`, `def plan(existing, rows, key="id"):
    own = {e[key]: e for e in existing}
    create, update, seen = [], [], set()
    for i, row in enumerate(rows):
        values = {k: v for k, v in row.items() if k != key}
        id = row.get(key)
        if id is None:
            create.append(values)
            continue
        if id not in own:
            raise ValueError(f"row {i}: unknown id {id}")
        if id in seen:
            raise ValueError(f"row {i}: id {id} twice")
        seen.add(id)
        old = own[id]
        changes = {k: v for k, v in values.items() if k not in old or old[k] != v}
        if changes:
            update.append((id, changes))
    return create, update, sorted(set(own) - seen)`],
  ["c", "Load along what the fields need", "Write `needs(fields, relations)`. `fields` is a list of sources such as `\"show.play.title\"`, `\"name\"` or `\"tickets.seat\"`. `relations` is a dict (model, name) → `(kind, target model)` with the kinds `\"one\"` (foreign key) and `\"many\"`; start at the model `\"Booking\"`. Return `(select, prefetch)`, two sorted lists with paths in the spelling of Django (`show__play`). A path that consists only of `\"one\"` goes into `select`. As soon as a `\"many\"` occurs, the path up to and including it goes into `prefetch`, and so does each longer relation behind it. What is contained in a longer path of the same list is left out (`show` if `show__play` is there). A last step that is itself a relation counts as well. Steps that are no relation end the path.", `def needs(fields, relations):
    paths = {f.rsplit(".", 1)[0].replace(".", "__") for f in fields if "." in f}
    return sorted(paths), []`, `R = {("Booking", "show"): ("one", "Show"), ("Show", "play"): ("one", "Play"), ("Booking", "tickets"): ("many", "Ticket"), ("Ticket", "seat"): ("one", "Seat"),
     ("Seat", "row"): ("one", "Row"), ("Show", "actors"): ("many", "Actor"), ("Booking", "customer"): ("one", "User")}
assert needs(["name", "id"], R) == ([], [])
assert needs(["show.play.title", "show.evening", "customer.email"], R) == (["customer", "show__play"], [])
assert needs(["tickets.code"], R) == ([], ["tickets"])
assert needs(["tickets.seat.number", "tickets.code"], R) == ([], ["tickets__seat"])
assert needs(["tickets.seat.row.name"], R) == ([], ["tickets__seat__row"])
assert needs(["show.actors.name", "show.evening"], R) == (["show"], ["show__actors"])
assert needs(["show.actors.name"], R) == (["show"], ["show__actors"]), "the way to the list is a JOIN"
assert needs(["show", "tickets"], R) == (["show"], ["tickets"])
assert needs(["show.title.upper"], R) == (["show"], []) and needs([], R) == ([], [])
R2 = {("Booking", "show"): ("one", "S"), ("Booking", "show_type"): ("one", "T")}
assert needs(["show.x", "show_type.x"], R2) == (["show", "show_type"], [])`, `def needs(fields, relations):
    select, prefetch = set(), set()
    for field in fields:
        model, path, many = "Booking", [], False
        for step in field.split("."):
            if (model, step) not in relations:
                break
            kind, model = relations[model, step]
            path.append(step)
            many = many or kind == "many"
            (prefetch if many else select).add("__".join(path))
    def longest(paths):
        return sorted(p for p in paths if not any(q.startswith(p + "__") for q in paths))
    return longest(select), longest(prefetch)`],
],
/* == end drf-serializers == */
};
