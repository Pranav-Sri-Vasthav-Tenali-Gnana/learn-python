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
};
